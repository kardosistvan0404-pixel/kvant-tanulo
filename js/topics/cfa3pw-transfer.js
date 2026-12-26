/* CFA Level III pathway · Private Wealth · Transferring the Wealth
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), g2 = sp(n2), th = v => n0(v) + ' thousand', mi = v => n1(v) + ' million', yr = v => n0(v) + ' years';
  const fva = (r, n) => r ? ((1 + r) ** n - 1) / r : n, pva = (r, n) => r ? (1 - (1 + r) ** -n) / r : n;

  function vizExcl(root) {
    const f = frame(root, 'Small gifts every year: how much estate tax do they save?', 'A tax-free amount is given at the start of each year. Both giver and recipient invest at the same after-tax return.');
    const g = slider(f.ctr, { label: 'Tax-free amount per person', min: 2, max: 40, step: 1, value: 15, format: th }, upd);
    const k = slider(f.ctr, { label: 'Givers × recipients', min: 1, max: 12, step: 1, value: 4, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 18, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real after-tax return', min: 0, max: 0.07, step: 0.0025, value: 0.03, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.6, step: 0.01, value: 0.4, format: p0 }, upd);
    function upd() {
      const c = g.value * k.value, V = m => c * fva(r.value, m) * (1 + r.value), X = linspace(0, 40, 40), A = V(n.value);
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Years', format: n0 }, y: { domain: [0, V(40) * 1.05], label: 'Reaches the heirs, thousand', format: n0 }, legend: [{ label: 'given yearly', color: C1 }, { label: 'left in the estate', color: C4 }], series: [{ type: 'line', data: X.map(m => [m, V(m)]), color: C1, width: 3 }, { type: 'line', data: X.map(m => [m, V(m) * (1 - e.value)]), color: C4, width: 2.5 }, { type: 'points', data: [[n.value, A]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Given in a year: <b>${n0(c)} thousand</b></span><span>At the end: <b>${n0(A)}</b> instead of ${n0(A * (1 - e.value))}</span><span>Tax saved: <b>${n0(A * e.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Value of the gifts at the end (payments at the start of the year):', T`${n0(c)}\cdot\frac{${F(1 + r.value, 4)}^{${n.value}} - 1}{${F(Math.max(r.value, 1e-9), 4)}}\cdot ${F(1 + r.value, 4)} = ${F(A, 0)}`],
        ['Estate tax saved:', T`${F(e.value, 2)}\cdot ${F(A, 0)} = ${F(A * e.value, 0)}`],
        ['An unused yearly exemption is lost in most countries, so starting early matters. The giver must keep enough for a long life.', null],
      ]);
    }
    upd();
  }

  function vizDisc(root) {
    const f = frame(root, 'Valuation discounts are multiplied, not added', 'Minority stake in an unlisted family company.');
    const v = slider(f.ctr, { label: 'Value without discounts', min: 0.5, max: 20, step: 0.5, value: 6, format: mi }, upd);
    const l = slider(f.ctr, { label: 'Illiquidity', min: 0, max: 0.4, step: 0.01, value: 0.22, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Lack of control', min: 0, max: 0.4, step: 0.01, value: 0.28, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Gift tax', min: 0, max: 0.5, step: 0.01, value: 0.4, format: p0 }, upd);
    function upd() {
      const A = v.value * (1 - l.value), B = A * (1 - c.value), k = 100 / v.value;
      f.plot.innerHTML = bars([{ label: 'Without discounts', off: 0, w: 100, color: MUTED, text: n2(v.value) }, { label: 'After illiquidity', off: 0, w: A * k, color: C4, text: n2(A) }, { label: 'After both', off: 0, w: B * k, color: C1, text: n2(B) }, { label: 'Tax without / with discounts', off: 0, w: v.value * t.value * k, color: C2, text: n2(v.value * t.value) }, { label: '', off: 0, w: B * t.value * k, color: C3, text: n2(B * t.value) }]);
      f.out.innerHTML = `<span>Combined discount: <b>${p1(1 - B / v.value)}</b> (not ${p0(l.value + c.value)})</span><span>Tax saved: <b>${n2((v.value - B) * t.value)} million</b></span>`;
      explain(f.calc, [
        ['Taxable value:', T`${F(v.value, 1)}\cdot(1 - ${F(l.value, 2)})\cdot(1 - ${F(c.value, 2)}) = ${F(B, 2)}`],
        ['Combined discount:', T`1 - ${F(1 - l.value, 2)}\cdot ${F(1 - c.value, 2)} = ${P(1 - B / v.value, 1)}`],
        ['For this reason families like to contribute assets to a limited partnership, and give minority units. Tax offices examine whether it has a real business purpose.', null],
      ]);
    }
    upd();
  }

  function vizSkip(root) {
    const f = frame(root, 'Straight to the grandchildren: skipping a generation', '10 million is given now. In the first case the children receive it, and pass it on later.');
    const t1 = slider(f.ctr, { label: 'Tax on the first transfer', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const t2 = slider(f.ctr, { label: 'Tax on the second', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Special tax on skipping', min: 0, max: 0.5, step: 0.01, value: 0, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years between the generations', min: 5, max: 40, step: 1, value: 25, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: 0, max: 0.07, step: 0.0025, value: 0.035, format: p2 }, upd);
    function upd() {
      const G = (1 + r.value) ** n.value, A = 10 * (1 - t1.value) * G * (1 - t2.value), B = 10 * (1 - t2.value) * (1 - s.value) * G, M = Math.max(A, B, 1);
      f.plot.innerHTML = bars([{ label: 'Through the children', off: 0, w: 100 * A / M, color: C4, text: n1(A) }, { label: 'Directly', off: 0, w: 100 * B / M, color: C1, text: n1(B) }]);
      f.out.innerHTML = `<span>Direct transfer gives <b>${n2(B / A)} times</b> as much</span>`;
      explain(f.calc, [
        ['Two transfers, two taxes:', T`10\cdot(1 - ${F(t1.value, 2)})\cdot ${F(1 + r.value, 4)}^{${n.value}}\cdot(1 - ${F(t2.value, 2)}) = ${F(A, 2)}`],
        ['One transfer' + (s.value ? ' and the special tax:' : ':'), T`10\cdot(1 - ${F(t2.value, 2)})${s.value ? T`\cdot(1 - ${F(s.value, 2)})` : ''}\cdot ${F(1 + r.value, 4)}^{${n.value}} = ${F(B, 2)}`],
        ['Without a special tax the advantage is exactly this, independently of time and return:', T`\frac{1}{1 - T_1} = ${F(1 / (1 - t1.value), 2)}`],
        ['The USA levies a generation-skipping transfer tax for this reason, but it also has an exemption.', null],
      ]);
    }
    upd();
  }

  const vizTrust = root => caseLab(root, 'Which trust would you choose?', '', [
    ['The founder wants to be able to cancel the trust at any time, and does not mind paying the tax.', 0, '', 'Revocable trust: control remains, but there is neither creditor nor estate tax protection.', ['Revocable', 'Irrevocable, fixed', 'Irrevocable, discretionary']],
    ['The son has debts. The family wants to support him without his creditors getting the money.', 2, '', 'The beneficiary has no right to a given amount, so neither do his creditors.', ['Revocable', 'Irrevocable, fixed', 'Irrevocable, discretionary']],
    ['The daughter is to receive exactly 40 thousand each year until she is 30.', 1, '', 'Fixed trust: amount and time are in the document.', ['Revocable', 'Irrevocable, fixed', 'Irrevocable, discretionary']],
    ['The trust should be created by the will.', 1, '', 'Testamentary trust; one funded in life is an inter vivos trust.', ['Inter vivos', 'Testamentary', 'Dynasty']],
    ['The founder wants the assets out of the estate, but would pay income tax for the trust.', 0, '', 'Intentionally defective grantor trust: tax payments themselves are a further tax-free transfer.', ['Intentionally defective grantor trust', 'Revocable trust', 'Charitable remainder trust']],
    ['The family wants to preserve wealth for many generations in a jurisdiction without a time limit.', 2, '', 'Dynasty trust.', ['Fixed trust', 'Grantor retained annuity trust', 'Dynasty trust']],
  ], ['', '', '']);

  function vizIdgt(root) {
    const f = frame(root, 'Who should pay the trust’s income tax?', 'The family has 30 million; 10 million of it goes into a trust now, within the exemption. What do the heirs receive at the end?');
    const r = slider(f.ctr, { label: 'Return', min: 0.01, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Income tax', min: 0, max: 0.5, step: 0.01, value: 0.35, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.6, step: 0.01, value: 0.4, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 35, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const q = 1 + r.value * (1 - t.value), K = q ** n.value; let W = 20, D = 10; for (let i = 0; i < n.value; i++) { const tax = D * r.value * t.value; W = W * q - tax; D *= 1 + r.value; }
      const R = [['No trust', 0, 30 * K * (1 - e.value)], ['Trust pays its own tax', 10 * K, 20 * K * (1 - e.value)], ['The founder pays the tax', D, W * (1 - e.value)]], M = Math.max(...R.map(x => x[1] + x[2]));
      f.plot.innerHTML = bars(R.flatMap(([l, a, b]) => [{ label: l + ': in trust', off: 0, w: 100 * a / M, color: C1, text: n1(a) }, { label: 'from the estate', off: 100 * a / M, w: 100 * Math.max(0, b) / M, color: C4, text: n1(b) }]));
      f.out.innerHTML = `<span>Together: <b>${R.map(x => n1(x[1] + x[2])).join('</b> / <b>')}</b> million</span>`;
      explain(f.calc, [
        ['Without a trust:', T`30\cdot ${F(q, 4)}^{${n.value}}\cdot(1 - ${F(e.value, 2)}) = ${F(R[0][2], 1)}`],
        ['The trust pays: 10 million grows outside the estate, after tax:', T`10\cdot ${F(q, 4)}^{${n.value}} = ${F(10 * K, 1)}`],
        ['The founder pays: the trust grows without tax, while the estate decreases by the tax paid:', T`10\cdot ${F(1 + r.value, 3)}^{${n.value}} = ${F(D, 1)}`],
        ['The tax paid is in fact a gift which is not subject to gift tax. The structure is called “intentionally defective” because for income tax the trust still counts as the founder’s, on purpose.', null],
      ]);
    }
    upd();
  }

  function vizCouple(root) {
    const f = frame(root, 'Estate of a couple: do both exemptions get used?', 'The first spouse dies now, the second later. Transfers between spouses are tax-free. Values at the second death.');
    const E = slider(f.ctr, { label: 'Wealth', min: 4, max: 60, step: 1, value: 24, format: mi }, upd);
    const X = slider(f.ctr, { label: 'Exemption per person', min: 0, max: 14, step: 0.5, value: 6, format: mi }, upd);
    const g = slider(f.ctr, { label: 'Growth', min: -0.02, max: 0.08, step: 0.005, value: 0.04, format: h1 }, upd);
    const n = slider(f.ctr, { label: 'Years between the deaths', min: 0, max: 30, step: 1, value: 12, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.6, step: 0.01, value: 0.4, format: p0 }, upd);
    function upd() {
      const G = (1 + g.value) ** n.value, tr = Math.min(X.value, E.value), a = t.value * Math.max(0, E.value * G - X.value), b = t.value * Math.max(0, E.value * G - 2 * X.value), c = t.value * Math.max(0, (E.value - tr) * G - X.value), M = Math.max(a, b, c, 0.01);
      f.plot.innerHTML = bars([['Everything to the spouse', a, C2], ['Unused exemption is inherited too', b, C4], ['Exemption trust', c, C1]].map(([l, v, col]) => ({ label: l, off: 0, w: 100 * v / M, color: col, text: n2(v) })));
      f.out.innerHTML = `<span>Exemption trust saves <b>${n2(a - c)} million</b> of tax compared with the first, <b>${n2(b - c)}</b> with the second</span>`;
      explain(f.calc, [
        ['Wealth at the second death:', T`${E.value}\cdot ${F(1 + g.value, 3)}^{${n.value}} = ${F(E.value * G, 2)}`],
        ['Everything to the spouse, one exemption lost:', T`${F(t.value, 2)}\cdot\max(0;\ ${F(E.value * G, 2)} - ${F(X.value, 1)}) = ${F(a, 2)}`],
        ['Portable exemption:', T`${F(t.value, 2)}\cdot\max(0;\ ${F(E.value * G, 2)} - 2\cdot ${F(X.value, 1)}) = ${F(b, 2)}`],
        ['Trust: the exempt amount grows outside the taxable estate.', T`\small ${F(t.value, 2)}\cdot\max(0;\ (${E.value} - ${F(tr, 1)})\cdot ${F(G, 3)} - ${F(X.value, 1)}) = ${F(c, 2)}`],
        ['The advantage over portability is precisely tax on the growth, so it is worth something only if the assets appreciate.', null],
      ]);
    }
    upd();
  }

  function vizForced(root) {
    const f = frame(root, 'How far does freedom of will go?', 'A widow or widower with two children. By will everything would go to a friend; the law gives children a compulsory share. Lifetime gifts are clawed back into the calculation.');
    const e = slider(f.ctr, { label: 'Estate', min: 1, max: 20, step: 0.5, value: 6, format: mi }, upd);
    const g = slider(f.ctr, { label: 'Given to the friend while alive', min: 0, max: 20, step: 0.5, value: 3, format: mi }, upd);
    const s = slider(f.ctr, { label: 'Compulsory share of the children together', min: 0, max: 0.75, step: 0.05, value: 0.5, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Clawback of gifts', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'yes' : 'no' }, upd);
    function upd() {
      const base = e.value + c.value * g.value, need = s.value * base, ch = Math.min(need, e.value + c.value * g.value), fr = e.value + g.value - ch, M = e.value + g.value;
      f.plot.innerHTML = bars([{ label: 'Common law: friend', off: 0, w: 100, color: C4, text: n1(M) }, { label: 'Forced heirship: children', off: 0, w: 100 * ch / M, color: C1, text: n1(ch) }, { label: 'Forced heirship: friend', off: 100 * ch / M, w: 100 * fr / M, color: C4, text: n1(fr) }]);
      f.out.innerHTML = `<span>Each child is entitled to <b>${n2(ch / 2)} million</b></span>${ch > e.value ? '<span>The estate is not enough: <b>part of the gift must be returned</b></span>' : ''}`;
      explain(f.calc, [
        ['Base of calculation:', T`${F(e.value, 1)} ${c.value ? T`+ ${F(g.value, 1)}` : ''} = ${F(base, 1)}`],
        ['Compulsory share:', T`${F(s.value, 2)}\cdot ${F(base, 1)} = ${F(need, 2)}`],
        ['In common law countries the testator is mostly free, but the spouse may have marital rights. An offshore trust may avoid forced heirship, if the courts accept it.', null],
      ]);
    }
    upd();
  }

  function vizGrat(root) {
    const f = frame(root, 'Trust with a retained annuity: only the excess return passes on', '10 million goes into the trust; the founder receives an annuity whose present value at the official rate equals the whole contribution, so the taxable gift is zero.');
    const h = slider(f.ctr, { label: 'Official rate', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Actual return', min: -0.05, max: 0.2, step: 0.005, value: 0.1, format: h1 }, upd);
    const n = slider(f.ctr, { label: 'Term', min: 2, max: 15, step: 1, value: 5, format: yr }, upd);
    function upd() {
      const A = 10 / pva(h.value, n.value), R = x => Math.max(0, 10 * (1 + x) ** n.value - A * fva(x, n.value)), X = linspace(-0.05, 0.2, 50), v = R(r.value);
      draw(f.plot, { height: 200, x: { domain: [-0.05, 0.2], label: 'Actual return', format: p0 }, y: { domain: [0, R(0.2) * 1.05 + 0.1], label: 'To the heirs tax-free, million', format: n0 }, series: [{ type: 'vline', value: h.value, color: C4 }, { type: 'line', data: X.map(x => [x, R(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Annuity: <b>${n2(A)} million</b> a year</span><span>Remains for the heirs: <b>${n2(v)} million</b></span>${r.value <= h.value ? '<span>The return does not exceed the official rate: only the costs were lost</span>' : ''}`;
      explain(f.calc, [
        ['Annuity:', T`\frac{10\cdot ${F(h.value, 4)}}{1 - ${F(1 + h.value, 4)}^{-${n.value}}} = ${F(A, 3)}`],
        ['At the end:', T`10\cdot ${F(1 + r.value, 3)}^{${n.value}} - ${F(A, 3)}\cdot ${F(fva(r.value, n.value), 3)} = ${F(10 * (1 + r.value) ** n.value - A * fva(r.value, n.value), 2)}`],
        ['It is like a free option on excess return. If the founder dies during the term, assets usually fall back into the estate. The charitable lead trust works by the same logic, with a charity receiving the annuity.', null],
      ]);
    }
    upd();
  }

  function vizChar(root) {
    const f = frame(root, 'Gift to charity or taxable bequest?', 'The charity pays no tax on its return, and the giver may deduct the donation from income.');
    const r = slider(f.ctr, { label: 'Real return', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Income tax', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.6, step: 0.01, value: 0.4, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const a = (1 + r.value) ** n.value, q = (1 + r.value * (1 - t.value)) ** n.value, b = t.value * q * (1 - e.value), d = q * (1 - e.value), M = a + b;
      f.plot.innerHTML = bars([{ label: 'At the charity', off: 0, w: 100 * a / M, color: C1, text: n2(a) }, { label: 'Tax deduction, for the heirs', off: 100 * a / M, w: 100 * b / M, color: C3, text: n2(b) }, { label: 'Taxable bequest', off: 0, w: 100 * d / M, color: C4, text: n2(d) }]);
      f.out.innerHTML = `<span>Relative value: <b>${n2((a + b) / d)}</b></span><span>Cost to the heirs of 1 given: <b>${n2(d - b)}</b></span>`;
      explain(f.calc, [
        ['Charity, tax-free growth:', T`${F(1 + r.value, 4)}^{${n.value}} = ${F(a, 3)}`],
        ['Tax deduction invested, then inherited:', T`${F(t.value, 2)}\cdot ${F(1 + r.value * (1 - t.value), 4)}^{${n.value}}\cdot(1 - ${F(e.value, 2)}) = ${F(b, 3)}`],
        ['Relative value:', T`\frac{${F(a, 3)} + ${F(b, 3)}}{${F(d, 3)}} = ${F((a + b) / d, 2)}`],
        ['Three advantages: deduction, tax-free growth, no estate tax. For the heirs it still costs money: generosity is supported by the state, not financed.', null],
      ]);
    }
    upd();
  }

  function vizSplit(root) {
    const f = frame(root, 'Income first, or charity first?', 'Trust of 5 million. Remainder trust: income to the family, the rest to charity. Lead trust: the other way round.');
    const p = slider(f.ctr, { label: 'Yearly payment, part of current assets', min: 0.02, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Return', min: 0, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Term', min: 5, max: 30, step: 1, value: 20, format: yr }, upd);
    const d = slider(f.ctr, { label: 'Discount rate', min: 0.01, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      let W = 5, pv = 0; const S = [[0, 5]]; for (let i = 1; i <= n.value; i++) { W *= 1 + r.value; const x = W * p.value; W -= x; pv += x / (1 + d.value) ** i; S.push([i, W]); }
      const R = W / (1 + d.value) ** n.value;
      draw(f.plot, { height: 190, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...S.map(q => q[1])) * 1.1], label: 'Assets of the trust, million', format: n1 }, series: [{ type: 'area', data: S, base: 0, color: C1 }, { type: 'line', data: S, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Present value of payments: <b>${n2(pv)} million</b></span><span>Of the remainder: <b>${n2(R)} million</b></span><span>Remainder trust: charity gets ${n2(R)}; lead trust: charity gets ${n2(pv)}</span>`;
      explain(f.calc, [
        ['Payment in the first year:', T`5\cdot ${F(1 + r.value, 3)}\cdot ${F(p.value, 3)} = ${F(5 * (1 + r.value) * p.value, 3)}`],
        ['At the end of the term:', T`5\cdot(${F(1 + r.value, 3)}\cdot ${F(1 - p.value, 3)})^{${n.value}} = ${F(W, 2)}`],
        ['The tax benefit depends on the charity’s part. A fixed amount (annuity trust) is certain, a proportion (unitrust) follows the market. Both trusts are irrevocable.', null],
      ]);
    }
    upd();
  }

  function vizFound(root) {
    const f = frame(root, 'Does the foundation last for ever?', 'Assets of 20 million; the smallest yearly payout may be laid down by law (5% in the USA).');
    const p = slider(f.ctr, { label: 'Payout', min: 0.02, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Nominal return', min: 0, max: 0.12, step: 0.0025, value: 0.065, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Costs', min: 0, max: 0.03, step: 0.0025, value: 0.0075, format: p2 }, upd);
    function upd() {
      const g = (1 + r.value) * (1 - p.value - c.value) / (1 + i.value) - 1, X = linspace(0, 50, 50), Y = X.map(x => [x, 20 * (1 + g) ** x]), need = (1 + i.value) / (1 - p.value - c.value) - 1;
      draw(f.plot, { height: 200, x: { domain: [0, 50], label: 'Years', format: n0 }, y: { domain: [0, Math.max(22, Math.min(120, Y[50][1] * 1.05))], label: 'Real assets, million', format: n0 }, series: [{ type: 'hline', value: 20, color: MUTED }, { type: 'line', data: Y.filter(q => q[1] <= 126), color: g >= 0 ? C3 : C2, width: 3 }] });
      f.out.innerHTML = `<span>Real growth: <b>${h1(g)}</b> a year</span><span>Real value after 50 years: <b>${n1(20 * (1 + g) ** 50)} million</b></span><span>Return needed to preserve it: <b>${p2(need)}</b></span>`;
      explain(f.calc, [
        ['Real growth:', T`\frac{${F(1 + r.value, 4)}\cdot(1 - ${F(p.value, 4)} - ${F(c.value, 4)})}{${F(1 + i.value, 4)}} - 1 = ${P(g, 2)}`],
        ['Return needed:', T`\frac{${F(1 + i.value, 4)}}{1 - ${F(p.value + c.value, 4)}} - 1 = ${P(need, 2)}`],
        ['With a 5% payout this requires a portfolio rich in shares and alternatives; or the family decides that the foundation may be used up over a limited time.', null],
      ]);
    }
    upd();
  }

  const vizVeh = root => caseLab(root, 'Which vehicle fits the donor?', '', [
    ['Wants a tax deduction this year, simple administration, and to decide later which charities get the money.', 0, '', 'Donor-advised fund: deduction now, recommendations later; legal control lies with the sponsoring organisation.', ['Donor-advised fund', 'Private foundation', 'Remainder trust']],
    ['A family wants a board of its own, staff and lasting influence, and accepts reporting duties.', 1, '', 'Private grant-making foundation: control, with costs and compulsory payout.', ['Donor-advised fund', 'Private foundation', 'Direct gift']],
    ['Would like lifelong income, with the rest going to a university.', 2, '', 'Charitable remainder trust: income first.', ['Donor-advised fund', 'Charitable lead trust', 'Charitable remainder trust']],
    ['Would like to support a hospital for 15 years, then leave the assets to grandchildren.', 1, '', 'Charitable lead trust: charity first.', ['Donor-advised fund', 'Charitable lead trust', 'Charitable remainder trust']],
    ['Wants to run a museum rather than give grants.', 0, '', 'An operating foundation carries on the activity itself.', ['Private operating foundation', 'Private grant-making foundation', 'Community foundation']],
    ['Values privacy and flexibility over a tax deduction at the start.', 2, '', 'A limited liability company has no public report and no compulsory payout, but no deduction on funding either.', ['Private foundation', 'Public charity', 'Limited liability company']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa3pw/transfer', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Transferring the Wealth',
    lead: 'What happens to wealth when its owner no longer needs it? During life it may be given away, after death inherited, and it may serve strangers. The three ways differ greatly in tax, control and family peace.',
    tex: T`RV = \frac{\htmlClass{c-beta}{(1 + r)^n} + t\,q^n(1 - T_e)}{\htmlClass{c-prem}{q^n\,(1 - T_e)}}`,
    legend: [['c-beta', 'tax-free growth at the charity'], ['c-prem', 'taxable bequest']],
    story: [
      ['tr-gift', '<rect x="34" y="24" width="52" height="32" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 24 V56 M34 38 H86" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 24 C44 6 36 20 60 24 C84 20 76 6 60 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Lifetime gifts', 'Exemption, discount, trust'],
      ['tr-estate', '<path d="M32 8 H78 L90 20 V58 H32 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 28 H78 M42 38 H78" stroke="currentColor" stroke-width="3"/><path d="M42 50 C52 42 58 56 76 48" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Estate and inheritance', 'Will, probate, estate tax'],
      ['tr-tools', '<path d="M60 10 V26 M28 50 V36 H92 V50 M60 26 V36" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="7" fill="var(--hero-accent)"/><circle cx="28" cy="54" r="6" fill="var(--hero-accent)"/><circle cx="92" cy="54" r="6" fill="var(--hero-accent)"/>', 'Tools of transfer', 'Exemption trust, annuity trust'],
      ['tr-phil', '<path d="M60 54 C20 32 32 6 60 22 C88 6 100 32 60 54 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Philanthropy', 'Fund, foundation, trust'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: to whom, when, and in what form?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Donor / donee</b><p>The one who gives / the one who receives.</p></div>
<div><b>Inter vivos / testamentary</b><p>Transfer in life / by will.</p></div>
<div><b>Estate tax / inheritance tax</b><p>Paid by the estate / by the heir.</p></div>
<div><b>Trust</b><p>The trustee is the legal owner, for the beneficiaries.</p></div>
<div><b>Probate</b><p>Court procedure validating the will.</p></div>
<div><b>Intestacy</b><p>Death without a valid will.</p></div>
<div><b>Forced heirship</b><p>Shares guaranteed by law to certain heirs.</p></div>
<div><b>Donor-advised fund</b><p>Donation now, recommendations later.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The trust is often traced to medieval England: a knight leaving on a crusade transferred his land to a friend, who was to manage it for the family. When the friend did not give it back, the common law could not help, but the Lord Chancellor’s court recognised the obligation based on conscience. That is how one thing came to have two owners, a legal and a beneficial one, which continental law still finds hard to accept. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every transfer is a trade-off between three things: <b>tax</b> (the earlier and the more often tax-free, the better), <b>control</b> (the later, the better) and <b>protection</b> (what is no longer ours cannot be taken from us). A revocable solution preserves control, but gives neither tax advantage nor protection. An irrevocable one is the opposite.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The giver has enough left.</b> Longevity and care costs have to be planned first.</p>
<p><b>2. Tax rules stay.</b> Exemptions change frequently, irrevocable structures do not.</p>
<p><b>3. The assets grow.</b> Taking growth out of the estate is worth something only then.</p>
<p><b>4. Countries recognise the structure.</b> Civil law countries often do not recognise a trust.</p>
</div>`],
      ['tr-gift', 'Gifts', 'Transfers during lifetime', T`
<viz excl>
<viz disc>
<viz skip>
<h3>The trust</h3>
<deal trust>
<table class="t"><tr><th></th><th>Revocable</th><th>Irrevocable</th></tr>
<tr><td>Control by the founder</td><td>remains</td><td>given up</td></tr>
<tr><td>Who pays income tax?</td><td>founder</td><td>usually the trust or the beneficiary</td></tr>
<tr><td>Part of the estate?</td><td>yes</td><td>usually no</td></tr>
<tr><td>Protection from creditors</td><td>none</td><td>strong, above all if discretionary</td></tr></table>
<viz trust>
<viz idgt>
<p>The trustee invests by the <b>prudent investor rule</b>: goals, term and distributions of the trust, economy, tax, inflation, liquidity, other resources of the beneficiaries, and the role of each asset in the portfolio. An <b>offshore trust</b> offers protection and wider choice, but is costly and closely watched by tax offices. In civil law countries the <b>Stiftung</b>, <b>Anstalt</b> or <b>fondation</b> is used instead.</p>`],
      ['tr-estate', 'Estate', 'Estate and inheritance', T`
<p><b>What is not decided by the will:</b> joint property with right of survivorship passes automatically to the other owner; pension accounts and life insurance go to the named beneficiary; the assets of a trust follow the trust document. All of these avoid <b>probate</b>, which is slow, costly and public. Without a will the law decides.</p>
<viz forced>
<table class="t"><tr><th></th><th>Common law</th><th>Civil law, Sharia</th></tr>
<tr><td>Freedom of will</td><td>large</td><td>limited: compulsory shares</td></tr>
<tr><td>Trust</td><td>natural</td><td>often not recognised</td></tr>
<tr><td>Early gifts</td><td>final</td><td>may be clawed back</td></tr></table>
<viz couple>
<p><b>Community and separate property:</b> what was inherited or received as a gift normally belongs to one spouse alone, as long as it is not mixed with joint money, or increased by the work of the other.</p>`],
      ['tr-tools', 'Tools', 'Combining the tools', T`
<table class="t"><tr><th>Goal</th><th>Tool</th></tr>
<tr><td>Use every exemption</td><td>yearly gifts, exemption trust, portability</td></tr>
<tr><td>Take future growth out of the estate</td><td>annuity trust, grantor trust, estate freeze</td></tr>
<tr><td>Lower taxable value</td><td>discounts, family limited partnership</td></tr>
<tr><td>Fewer transfers</td><td>generation skipping, dynasty trust</td></tr>
<tr><td>Protection from creditors and divorce</td><td>irrevocable discretionary trust</td></tr>
<tr><td>Liquidity for tax</td><td>life insurance owned by a trust</td></tr>
<tr><td>Company stays in the family</td><td>voting and non-voting shares, buy–sell agreement</td></tr></table>
<viz grat>
<p><b>Family peace:</b> the elder generation explains its decisions, the rising generation learns to manage money. A <b>no-contest clause</b> disinherits those who attack the will. In blended families it has to be written down what the stepchildren receive.</p>
<deal flow>`],
      ['tr-phil', 'Philanthropy', 'Philanthropy over generations', T`
<p><b>First questions:</b> what moves the donor? what change would they like to see? for how long? how much involvement and publicity do they want? From the answers comes a <b>mission statement</b>, then the vehicle, and finally measurement of results.</p>
<viz char>
<viz veh>
<viz split>
<table class="t"><tr><th>Vehicle</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Direct gift</td><td>simple, immediate</td><td>little influence later</td></tr>
<tr><td>Donor-advised fund</td><td>cheap, deduction at once</td><td>only recommendations</td></tr>
<tr><td>Private foundation</td><td>control, family project</td><td>cost, reporting, minimum payout</td></tr>
<tr><td>Limited liability company</td><td>privacy, flexibility</td><td>no deduction on funding</td></tr>
<tr><td>Remainder trust</td><td>income for life, then charity</td><td>irrevocable</td></tr>
<tr><td>Lead trust</td><td>charity first, then heirs</td><td>complex, costly</td></tr></table>
<p>Giving <b>appreciated shares</b> directly is better than selling them first: capital gains tax is avoided.</p>
<viz found>
<p><b>Across borders:</b> is the foreign organisation equivalent to a domestic charity? Is there written agreement, report, and control over spending? Money laundering and terrorist financing must be excluded, and local culture respected; an international intermediary often helps. <b>Cooperation</b> with others: joint funds, community foundations, coordinated grants.</p>`],
      ['tr-prac', 'In practice', 'How is it done in practice? One family, three generations', T`
<ol class="steps">
<li><b>Family meeting</b><span class="who">facilitator</span><p>Grandparents (76, 74), 40 million; three children, seven grandchildren.</p></li>
<li><b>What do they need?</b><p>14 million covers life to 100 and care, with 95% certainty.</p></li>
<li><b>Yearly gifts</b><p>Two givers, ten recipients: 340 thousand a year tax-free.</p></li>
<li><b>Trust for grandchildren</b><span class="who">tax lawyer</span><p>8 million, discretionary, the founder pays income tax.</p></li>
<li><b>Company shares</b><p>Non-voting minority stake to the children; discount 40%, supported by an expert opinion.</p></li>
<li><b>Will</b><p>Exemption trust, letters of wishes, stepchildren named.</p></li>
<li><b>Philanthropy</b><p>Donor-advised fund with 2 million; the grandchildren propose the grants.</p></li>
<li><b>Review</b><p>Every two years, and after every birth, divorce and change of law.</p></li>
</ol>`],
    ],
    deals: {
      trust: { w: 740, h: 230, aria: 'Parties of a trust', nodes: { S: { x: 100, y: 55, label: 'Founder', sub: 'settlor', kind: 'me', w: 120 }, T: { x: 375, y: 55, label: 'Trustee', sub: 'legal owner', kind: 'bank', w: 130 }, B: { x: 640, y: 55, label: 'Beneficiaries', sub: 'enjoy the benefit', kind: 'me', w: 150 }, D: { x: 375, y: 165, label: 'Trust document', kind: 'mkt', w: 150 } }, edges: [{ from: 'S', to: 'T', label: 'assets', color: 'c1' }, { from: 'T', to: 'B', label: 'income', color: 'c3' }, { from: 'D', to: 'T', label: 'rules', color: 'muted', dash: true }], caption: 'Ownership is divided: the trustee decides, the beneficiaries enjoy. With a discretionary trust they have no right to a given amount.' },
      flow: { type: 'cf', n: 5, ticks: ['now', 'years 1–5', 'years 6–15', '1st death', '2nd death', 'later'], rowH: 74, left: 150, right: 60, aria: 'Timing of transfers in an estate plan', rows: [{ name: 'To the heirs', sub: 'tax-free', flows: [{ t: 1, v: 1, text: 'yearly gifts', color: 'c3' }, { t: 2, v: 1, text: 'annuity trust', color: 'c3' }, { t: 3, v: 1, text: 'exemption trust', color: 'c3' }, { t: 5, v: 1, text: 'trust remainder', color: 'c3' }] }, { name: 'To the state', sub: 'estate tax', flows: [{ t: 4, v: -1, text: 'on the rest', color: 'c2' }] }, { name: 'To charity', sub: 'fund, foundation', flows: [{ t: 0, v: 1, text: 'fund', color: 'c1' }, { t: 4, v: 1, text: 'by will', color: 'c1' }] }], caption: 'A good plan does not wait for the last moment: every arrow before the second death reduces tax.' },
    },
    viz: { excl: vizExcl, disc: vizDisc, skip: vizSkip, trust: vizTrust, idgt: vizIdgt, couple: vizCouple, forced: vizForced, grat: vizGrat, char: vizChar, split: vizSplit, found: vizFound, veh: vizVeh },
    qa: [
      ['Compare revocable, fixed and discretionary irrevocable trusts.', 'Revocable: the founder keeps control, pays the tax, and the assets are within reach of creditors and part of the estate; its advantage is avoiding probate. Irrevocable fixed: out of the estate, but beneficiaries have a right to their share, so their creditors too can reach it. Irrevocable discretionary: the trustee decides, so protection is the strongest.', ['control', 'estate and tax', 'creditors']],
      ['Why is an exemption trust useful for a couple?', 'If everything passes to the spouse, there is no tax now, but the exemption of the first to die may be lost. The trust receives exactly the exempt amount; the spouse may enjoy its income, but its value and growth will not belong to the second estate. If the exemption is portable, the advantage is only the tax on growth.', ['marital deduction only defers', 'uses the first exemption', 'growth outside the estate']],
      ['What is the logic of the grantor retained annuity trust?', 'The founder contributes assets, and keeps an annuity whose present value, at an officially prescribed rate, is nearly the full contribution. The taxable gift is thus close to zero. If the real return exceeds the official rate, the excess passes to the heirs tax-free; if not, hardly anything is lost. Risk: death during the term.', ['retained annuity', 'official rate as hurdle', 'excess passes on']],
      ['Estate tax or inheritance tax: who pays, and what does it imply for planning?', 'Estate tax is paid by the estate before distribution, usually with one exemption per giver. Inheritance tax is paid by the recipient, often with exemptions and rates depending on kinship. In the second case it is worth dividing wealth among many recipients; in the first the size of the estate has to be reduced.', ['estate / heir', 'exemption per giver or recipient', 'different strategy']],
      ['Donor-advised fund or private foundation?', 'Fund: cheap, immediate deduction, no compulsory payout or reporting by the donor, but the sponsoring organisation has legal control. Foundation: own board, employment of family members, lasting name, freedom of programmes; in return cost, publicity, minimum payout, and stricter rules. Below some millions the fund is usually sensible.', ['cost and simplicity', 'control', 'minimum payout']],
    ],
    probs: [
      ['Valuation discounts (3 points)', 'A 15% stake in a family company would be worth 3 million proportionally. Discounts: illiquidity 20%, lack of control 30%. Taxable value, combined discount, and tax saved at 40%?', [
        ['Value', T`$$3\cdot 0.8\cdot 0.7 = 1.68$$`],
        ['Combined', T`$$1 - 0.56 = 44\%$$`],
        ['Tax saved', T`$$(3 - 1.68)\cdot 0.4 = 0.528$$`]]],
      ['Progressive estate tax (4 points)', 'Wealth of a couple: 21 million; exemption of 7 million each, both usable. Tax on the excess: first 2 million 25%, above 40%. Estate tax, and its proportion of the whole?', [
        ['Taxable', T`$$21 - 14 = 7$$`],
        ['Tax', T`$$2\cdot 0.25 + 5\cdot 0.4 = 2.5$$`],
        ['Proportion', T`$$2.5/21 = 11.9\%$$`]]],
      ['Skipping a generation (4 points)', '6 million is given. Transfer tax 40%, real return 4%, 20 years between the two transfers. What do the grandchildren receive through the children, and directly?', [
        ['Through the children', T`$$6\cdot 0.6\cdot 1.04^{20}\cdot 0.6 = 4.73$$`],
        ['Directly', T`$$6\cdot 0.6\cdot 1.04^{20} = 7.89$$`],
        ['Ratio', T`$$\frac{1}{1 - 0.4} = 1.67$$`]]],
      ['Charity (4 points)', 'Real return 4%, 10 years, income tax 25%, estate tax 35%. Relative value of a charitable gift against a taxable bequest?', [
        ['After-tax growth', T`$$1.03^{10} = 1.344$$`],
        ['Numerator', T`$$1.04^{10} + 0.25\cdot 1.344\cdot 0.65 = 1.480 + 0.218 = 1.699$$`],
        ['Relative value', T`$$\frac{1.699}{1.344\cdot 0.65} = 1.94$$`]]],
      ['Foundation (4 points)', 'Payout 5%, costs 1% (both at year-end), inflation 2%. What nominal return preserves the real value? The expected return is 7%: what will be 30 million worth in real terms after 20 years?', [
        ['Needed', T`$$\frac{1.02}{0.94} - 1 = 8.51\%$$`],
        ['Real growth', T`$$\frac{1.07\cdot 0.94}{1.02} - 1 = -1.39\%$$`],
        ['After 20 years', T`$$30\cdot 0.98608^{20} = 22.7$$`],
        ['Recommendation', 'Lower costs, or accept a limited life; the 5% minimum may be compulsory.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Walter and Ruth Amsel</b> have 28 million. In their country the estate tax is 40%, the exemption 8 million per person, transfers between spouses are free, but an unused exemption is lost. Walter is seriously ill; Ruth is expected to live another 10 years. Wealth grows by 3% a year.</p><p>Their son <b>Emil</b> is a doctor being sued for damages. They would like to support him with a trust. They would also give a 10% stake in the family company, proportionally worth 2 million; discounts: illiquidity 25%, lack of control 20%.</p><p>Ruth would like to support a music school for ever, with the grandchildren taking part in the decisions, but without much administration.</p>',
    mcq: [
      ['Taxable value of the company stake, million:', ['1.20', '1.10', '2.00'], 0, '2·0.75·0.8.'],
      ['If Walter leaves everything to Ruth, tax at his death is:', ['zero', '8 million', '4.8 million'], 0, 'Marital deduction.'],
      ['In that case tax at Ruth’s death, million:', ['11.9', '8.7', '4.8'], 0, '0.4·(28·1.344 − 8).'],
      ['Tax at Ruth’s death if 8 million goes into an exemption trust, million:', ['7.6', '11.9', '8.7'], 0, '0.4·(20·1.344 − 8).'],
      ['The most suitable trust for Emil:', ['irrevocable, discretionary', 'revocable', 'irrevocable, fixed'], 0, 'His creditors have no right to it.'],
      ['Which statement is true of a revocable trust?', ['the founder’s creditors can reach its assets', 'its assets are out of the estate', 'it cannot be changed'], 0, 'The founder may take the assets back at any time, so they are legally still regarded as the founder’s. For the same reason they remain in the estate.'],
      ['For Ruth’s charitable goal the best vehicle is:', ['a donor-advised fund', 'a private foundation with own staff', 'a charitable remainder trust'], 0, 'Little administration, recommendations by the grandchildren.'],
      ['A house held jointly with right of survivorship passes on death to:', ['the surviving owner, without probate', 'the heirs named in the will', 'the state'], 0, 'Ownership passes automatically by law, so neither will nor court is involved.'],
      ['With transfer tax of 40%, direct transfer to grandchildren is worth how many times as much as through the children?', ['1.67', '1.40', '2.50'], 0, '1/(1 − 0.4).'],
      ['Inheritance tax is paid by:', ['the heir', 'the estate', 'the trustee’s bank'], 0, 'Inheritance tax is levied on the recipient, often graduated by relationship. Estate tax is paid by the estate before distribution.'],
      ['The income goes first to charity, the rest to heirs:', ['charitable lead trust', 'charitable remainder trust', 'revocable trust'], 0, '“Lead” means that charity comes first. In a remainder trust the family receives the income first and charity the rest.'],
      ['With a trust with a retained annuity, heirs receive something if:', ['the return exceeds the official rate', 'the founder dies during the term', 'the return equals zero'], 0, 'The annuity is calculated using the official rate. Only the return above it remains for the heirs, and the founder must survive the term.'],
    ],
    sum: {
      formulas: [['combined discount', T`$1 - (1 - d_1)(1 - d_2)$`, 'multiplied'], ['skipping a generation', T`$\frac{1}{1 - T_1}$`, 'ratio of values'], ['estate tax', T`$T_e\cdot\max(0;\ E - X)$`, 'X: exemption'], ['charity against bequest', T`$\frac{(1 + r)^n + t\,q^n(1 - T_e)}{q^n(1 - T_e)}$`, T`$q = 1 + r(1 - t)$`], ['annuity of the retained trust', T`$A = \frac{V\cdot h}{1 - (1 + h)^{-n}}$`, 'h: official rate'], ['foundation for ever', T`$r \ge \frac{1 + i}{1 - p - c} - 1$`, '']],
      mistakes: [['Discounts of 20% and 30% make 50%.', '44%, because they are multiplied.'], ['Everything is governed by the will.', 'Joint property, insurance, trust and pension are not.'], ['A revocable trust protects from creditors.', 'It does not, since the founder can take it back.'], ['The marital deduction cancels the tax.', 'It only defers it to the second death.']],
      terms: [['settlor / trustee / beneficiary', 'founder / manager / one who benefits'], ['probate', 'court procedure validating a will'], ['clawback', 'counting earlier gifts back into the estate'], ['portability', 'the spouse may use the remaining exemption'], ['Stiftung', 'foundation in German-speaking countries'], ['unitrust', 'trust paying a proportion of its assets']],
      goals: [['Transfers during lifetime', '<a href="#tr-gift">Part 1</a>, T1, P1, P3'], ['Transfers at death', '<a href="#tr-estate">Part 2</a> and <a href="#tr-tools">Part 3</a>, T2–T4, P2'], ['Philanthropy', '<a href="#tr-phil">Part 4</a>, T5, P4–P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/advising">Advising the Wealthy</a>. This was the last chapter of the Private Wealth pathway.',
    },
    defs: { RV: ['Relative value', 'Above 1 the charitable gift is worth more.'], r: ['Return', 'In the charity it is free of tax.'], n: ['Number of years', ''], t: ['Income tax rate', ''], q: ['Yearly growth factor after tax', ''], Te: ['Estate tax rate', ''], T1: ['Tax on the first transfer', ''], d1: ['Discount for illiquidity', ''], d2: ['Discount for lack of control', ''], E: ['Estate', ''], X: ['Exemption', ''], A: ['Yearly annuity', ''], V: ['Contribution to the trust', ''], h: ['Official rate', 'Prescribed by the tax office.'], i: ['Inflation', ''], p: ['Payout rate', ''], c: ['Cost rate', ''] },
    symbols: [['RV', 'RV'], ['r', 'r'], ['n', 'n'], ['t', 't'], ['q^n', 'q'], ['q', 'q'], ['T_e', 'Te'], ['T_1', 'T1'], ['d_1', 'd1'], ['d_2', 'd2'], ['E', 'E'], ['X', 'X'], ['A', 'A'], ['V', 'V'], ['h', 'h'], ['i', 'i'], ['p', 'p'], ['c', 'c']],
    terms: [['clawed back', 'Earlier gifts are counted back into the estate.'], ['family limited partnership', 'Partnership holding family assets, whose units can be given away.'], ['marital deduction', 'Tax-free transfer between spouses.'], ['buy–sell agreement', 'Contract on who may buy a departing owner’s share, and at what price.'], ['letters of wishes', 'Non-binding explanation for the trustee and heirs.'], ['estate freeze', 'The present value is fixed; growth goes to the heirs.'], ['mission statement', 'Short written aim of giving.'], ['no-contest clause', 'Whoever attacks the will loses their share.']],
  });
})();
