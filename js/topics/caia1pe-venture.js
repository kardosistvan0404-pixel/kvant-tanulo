/* CAIA Level I · Private Equity · Venture and Growth Capital (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, mean, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0);

  function vizPrice(root) {
    const f = frame(root, 'Pre-money, post-money, price of a share', 'The company has 8 million shares before the round.');
    const p = slider(f.ctr, { label: 'Pre-money value (million)', min: 2, max: 60, step: 1, value: 16, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'New investment (million)', min: 0.5, max: 30, step: 0.5, value: 4, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Option pool after the round', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const post = p.value + i.value, s = i.value / post, tot = 8 / (1 - s - o.value), price = post / tot, eff = price * 8;
      if (s + o.value >= 0.97) { f.plot.innerHTML = ''; f.out.innerHTML = '<span>Nothing would be left for the founders with these numbers.</span>'; explain(f.calc, [['Stake of the investor:', T`\frac{${F(i.value, 1)}}{${F(post, 1)}} = ${P(s, 1)}`]]); return; }
      f.plot.innerHTML = bars([['Founders', 1 - s - o.value, C1], ['Option pool', o.value, C4], ['New investor', s, C3]].map(([x, v, c]) => ({ label: x, off: 0, w: 100 * v, color: c, text: p1(v) })));
      f.out.innerHTML = `<span>Post-money: <b>${n1(post)} million</b></span><span>Price: <b>${n2(price)}</b></span><span>Effective value of the founders’ shares: <b>${n1(eff)} million</b></span>`;
      explain(f.calc, [
        ['Post-money value:', T`${p.value} + ${F(i.value, 1)} = ${F(post, 1)}`],
        ['Stake of the investor:', T`\frac{${F(i.value, 1)}}{${F(post, 1)}} = ${P(s, 1)}`],
        ['Shares after the round:', T`\frac{8}{1 - ${F(s, 3)} - ${F(o.value, 2)}} = ${F(tot, 2)}\text{ million}`],
        ['Price of a share:', T`\frac{${F(post, 1)}}{${F(tot, 2)}} = ${F(price, 2)}`],
        ['If the option pool is created “before the money”, only the founders pay for it: their shares are worth less than the agreed pre-money value. This is the “option pool shuffle”.', null],
      ]);
    }
    upd();
  }

  function vizVC(root) {
    const f = frame(root, 'The venture capital method', 'We calculate back from the hoped-for exit value.');
    const I = slider(f.ctr, { label: 'Investment (million)', min: 1, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.15, max: 0.8, step: 0.05, value: 0.45, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years until exit', min: 2, max: 9, step: 1, value: 5, format: n0 }, upd);
    const V = slider(f.ctr, { label: 'Exit value (million)', min: 50, max: 600, step: 10, value: 250, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Retention (after later dilution)', min: 0.4, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const need = I.value * (1 + r.value) ** t.value, s = need / V.value, a = s / m.value, post = I.value / a, q = ((1.12) / (1 + r.value)) ** t.value;
      f.plot.innerHTML = bars([['Needed at the exit', s, C4], ['Needed now', a, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 100 * v), color: c, text: p1(v) })));
      f.out.innerHTML = a >= 1 ? '<span>More than 100% would be needed: <b>there is no deal at this return.</b></span>' : `<span>Post-money: <b>${n1(post)} million</b></span><span>Pre-money: <b>${n1(post - I.value)} million</b></span><span>Implied probability of success: <b>${p0(q)}</b></span>`;
      explain(f.calc, [
        ['Required amount at the exit:', T`${F(I.value, 1)}\cdot ${F(1 + r.value, 2)}^{${t.value}} = ${F(need, 1)}\text{ million}`],
        ['Stake at the exit:', T`\frac{${F(need, 1)}}{${V.value}} = ${P(s, 1)}`],
        ['Stake now:', T`\frac{${P(s, 1)}}{${P(m.value, 0)}} = ${P(a, 1)}`],
        ['Post-money value:', T`\frac{${F(I.value, 1)}}{${F(a, 3)}} = ${F(post, 1)}`],
        ['If the fair expected return is 12%, and failure means a total loss:', T`q = \left(\frac{1.12}{${F(1 + r.value, 2)}}\right)^{${t.value}} = ${P(q, 0)}`],
        ['So a 45% requirement is not greed: it is a hidden probability of failure, because the exit value is that of the success scenario.', null],
      ]);
    }
    upd();
  }

  function vizDil(root) {
    const f = frame(root, 'Dilution round by round', 'Founders own 100% at the start. Each round sells a given share of the company. The seed investor either uses its pro rata right or does not.');
    const a = slider(f.ctr, { label: 'Seed round', min: 0.05, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Series A', min: 0, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Series B', min: 0, max: 0.35, step: 0.01, value: 0.15, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Series C', min: 0, max: 0.35, step: 0.01, value: 0.1, format: p0 }, upd);
    const pr = slider(f.ctr, { label: 'Pro rata right used', min: 0, max: 1, step: 0.5, value: 0, format: p0 }, upd);
    function upd() {
      const R = [a.value, b.value, c.value, d.value], fo = [1], se = [0]; R.forEach((x, i) => { fo.push(fo[i] * (1 - x)); se.push(i === 0 ? x : se[i] * (1 - x) + pr.value * se[i] * x); });
      const keep = R.slice(1).reduce((s, x) => s * (1 - x), 1);
      draw(f.plot, { height: 210, x: { domain: [0, 4], label: '', format: v => ['Start', 'Seed', 'A', 'B', 'C'][v] || '' }, y: { domain: [0, 1.04], label: 'Stake', format: p0 }, legend: [{ label: 'founders', color: C1 }, { label: 'seed investor', color: C3 }], series: [{ type: 'line', data: fo.map((v, i) => [i, v]), color: C1, width: 3 }, { type: 'points', data: fo.map((v, i) => [i, v]), color: C1, r: 5 }, { type: 'line', data: se.map((v, i) => [i, v]), color: C3, width: 3 }, { type: 'points', data: se.map((v, i) => [i, v]), color: C3, r: 5 }] });
      f.out.innerHTML = `<span>Founders: <b>${p1(fo[4])}</b></span><span>Seed investor: <b>${p1(se[4])}</b></span>`;
      explain(f.calc, [
        ['Founders:', T`${R.map(x => F(1 - x, 2)).join(T`\cdot `)} = ${P(fo[4], 1)}`],
        ['Retention ratio after the seed round:', T`${R.slice(1).map(x => F(1 - x, 2)).join(T`\cdot `)} = ${P(keep, 1)}`],
        ['Seed investor without new money:', T`${P(a.value, 0)}\cdot ${F(keep, 3)} = ${P(a.value * keep, 1)}`],
        ['A smaller share is no loss if the company is worth more: 13.6% of 200 million is more than 20% of 10 million. Pro rata right: may buy as much of the next round as is needed to keep its stake.', null],
      ]);
    }
    upd();
  }

  function vizSafe(root) {
    const f = frame(root, 'SAFE: a stake whose size becomes known later', '1 million invested now with a post-money valuation cap; series A sells 20% of the company.');
    const c = slider(f.ctr, { label: 'Valuation cap (million)', min: 2, max: 30, step: 1, value: 8, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Pre-money value in series A (million)', min: 2, max: 60, step: 1, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Discount', min: 0, max: 0.3, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const byCap = 1 / c.value, byD = 1 / (v.value * (1 - d.value)), s = Math.min(0.95, Math.max(byCap, byD)), after = s * 0.8, post = v.value / 0.8;
      const X = linspace(2, 60, 116), g = x => Math.min(1, Math.max(byCap, 1 / (x * (1 - d.value)))) * 0.8 * x / 0.8;
      draw(f.plot, { height: 200, x: { domain: [2, 60], label: 'Pre-money value in series A (million)', format: n0 }, y: { domain: [0, Math.max(1.5, g(60)) * 1.06], label: 'Value of the SAFE (million)', format: n1 }, series: [{ type: 'hline', value: 1, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[v.value, after * post]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Stake before series A: <b>${p1(s)}</b></span><span>After: <b>${p1(after)}</b></span><span>Worth: <b>${n2(after * post)} million</b></span>`;
      explain(f.calc, [
        ['Stake by the cap:', T`\frac{1}{${c.value}} = ${P(byCap, 1)}`],
        ['Stake by the discount:', T`\frac{1}{${v.value}\cdot ${F(1 - d.value, 2)}} = ${P(byD, 1)}`],
        ['The better one for the investor applies; then series A dilutes it by 20%:', T`${P(s, 1)}\cdot 0.80 = ${P(after, 1)}`],
        ['Value:', T`${P(after, 1)}\cdot ${F(post, 1)} = ${F(after * post, 2)}`],
        ['A SAFE has no interest and no maturity; a convertible note has both, so it is debt until conversion.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Liquidation preference: who gets what at the exit?', 'The investor put in 10 million for the given stake, through preferred shares.');
    const s = slider(f.ctr, { label: 'Investor’s stake', min: 0.1, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Preference multiple', min: 1, max: 3, step: 0.5, value: 1, format: v => n1(v) + '×' }, upd);
    const x = slider(f.ctr, { label: 'Exit value (million)', min: 0, max: 200, step: 2, value: 30, format: n0 }, upd);
    function upd() {
      const L = 10 * k.value, non = v => Math.max(Math.min(v, L), s.value * v), par = v => Math.min(v, L) + s.value * Math.max(0, v - L), X = linspace(0, 200, 200), be = L / s.value;
      draw(f.plot, { height: 220, x: { domain: [0, 200], label: 'Exit value (million)', format: n0 }, y: { domain: [0, par(200) * 1.06], label: 'Investor receives (million)', format: n0 }, legend: [{ label: 'non-participating', color: C1 }, { label: 'participating', color: C2 }, { label: 'common shares', color: MUTED }], series: [{ type: 'line', data: X.map(v => [v, s.value * v]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(v => [v, par(v)]), color: C2, width: 2 }, { type: 'line', data: X.map(v => [v, non(v)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, non(x.value)]], color: C1, r: 6 }, { type: 'points', data: [[x.value, par(x.value)]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Non-participating: <b>${n1(non(x.value))}</b></span><span>Participating: <b>${n1(par(x.value))}</b></span><span>Common: ${n1(s.value * x.value)}</span><span>Converts above <b>${n0(be)} million</b></span>`;
      explain(f.calc, [
        ['Preference:', T`${F(k.value, 1)}\cdot 10 = ${F(L, 0)}`],
        ['Non-participating: the better of two:', T`\max(${F(Math.min(x.value, L), 1)};\ ${F(s.value, 2)}\cdot ${x.value}) = ${F(non(x.value), 1)}`],
        ['Participating: both:', T`${F(Math.min(x.value, L), 1)} + ${F(s.value, 2)}\cdot ${F(Math.max(0, x.value - L), 1)} = ${F(par(x.value), 1)}`],
        ['Converting is worthwhile above:', T`\frac{${F(L, 0)}}{${F(s.value, 2)}} = ${F(be, 0)}\text{ million}`],
        ['The flat section is a bond, the rising one is a call option. Therefore the “post-money value” calculated with a uniform price overstates the value of ordinary shares.', null],
      ]);
    }
    upd();
  }

  function vizAnti(root) {
    const f = frame(root, 'Down round: anti-dilution protection', 'Earlier investor: 2 million preferred shares at 5 each. Founders: 8 million shares. New round of 6 million at a lower price.');
    const p = slider(f.ctr, { label: 'New share price', min: 0.5, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'New money (million)', min: 1, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const N = m.value / p.value, wa = 5 * (10 + m.value / 5) / (10 + N), cp = [5, wa, p.value], nm = ['No protection', 'Weighted average', 'Full ratchet'], sh = cp.map(c => 10 / c), rows = sh.map((x, i) => { const t = x + 8 + N; return [nm[i], n2(cp[i]), n2(x), p1(x / t), p1(8 / t), p1(N / t)]; });
      f.plot.innerHTML = table(['Protection', 'Conversion price', 'Shares (million)', 'Old investor', 'Founders', 'New investor'], rows, [1]) + bars(nm.map((x, i) => ({ label: 'Founders: ' + x.toLowerCase(), off: 0, w: 100 * 8 / (sh[i] + 8 + N), color: [C3, C1, C2][i], text: rows[i][4] })));
      f.out.innerHTML = `<span>Founders lose through full ratchet, compared with no protection: <b>${n1(100 * (8 / (sh[0] + 8 + N) - 8 / (sh[2] + 8 + N)))} percentage points</b></span>`;
      explain(f.calc, [
        ['New shares:', T`\frac{${F(m.value, 1)}}{${F(p.value, 1)}} = ${F(N, 2)}\text{ million}`],
        ['Weighted average conversion price:', T`5\cdot\frac{10 + ${F(m.value, 1)}/5}{10 + ${F(N, 2)}} = ${F(wa, 2)}`],
        ['Shares of the earlier investor:', T`\frac{10}{${F(wa, 2)}} = ${F(sh[1], 2)}\text{ million}`],
        ['With full ratchet the conversion price falls to the new price even if only a single share was sold at it. The weighted average also takes the size of the round into account: this is the market standard.', null],
      ]);
    }
    upd();
  }

  function vizPow(root) {
    let seed = 5;
    const f = frame(root, 'Power law: a few winners carry the fund', 'Each company returns a random multiple: a given share fails completely, the rest follow a Pareto distribution starting at 1×.');
    const n = slider(f.ctr, { label: 'Number of companies', min: 5, max: 100, step: 5, value: 25, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Share of total failures', min: 0.2, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Tail exponent (smaller: more extreme)', min: 1.1, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    button(f, 'New fund', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed * 97), one = (q) => q() < z.value ? 0 : Math.min(200, (1 - q()) ** (-1 / a.value)), M = Array.from({ length: n.value }, () => one(R)).sort((x, y) => y - x), tot = M.reduce((s, x) => s + x, 0), k = tot / n.value;
      const Q = rng(4242), funds = Array.from({ length: 600 }, () => { let s = 0; for (let i = 0; i < n.value; i++) s += one(Q); return s / n.value; }), good = funds.filter(x => x >= 2.5).length / 600, lose = funds.filter(x => x < 1).length / 600, half = mean(funds);
      f.plot.innerHTML = bars(M.slice(0, 8).map((x, i) => ({ label: '#' + (i + 1), off: 0, w: 100 * x / Math.max(M[0], 1), color: i === 0 ? C3 : C1, text: n1(x) + '×' })));
      f.out.innerHTML = `<span>Multiple of the fund: <b>${n2(k)}×</b></span><span>Share of the best company: <b>${tot > 0 ? p0(M[0] / tot) : '–'}</b></span><span>Chance of ≥ 2.5×: <b>${p0(good)}</b></span><span>Chance of &lt; 1×: <b>${p0(lose)}</b></span>`;
      explain(f.calc, [
        ['Multiple of the fund:', T`\frac{\sum m_i}{n} = \frac{${F(tot, 1)}}{${n.value}} = ${F(k, 2)}`],
        ['Without the best company:', T`\frac{${F(tot - M[0], 1)}}{${n.value}} = ${F((tot - M[0]) / n.value, 2)}`],
        ['Average and probabilities (600 simulated funds):', T`\text{average}\approx ${F(half, 2)}`],
        ['Missing the one winner costs more than ten failures. That is why investors ask “how large can it become?” rather than “how certain is it?”, and why they keep reserves for winners.', null],
      ]);
    }
    upd();
  }

  function vizGrowth(root) {
    const f = frame(root, 'Growth equity: revenue growth against a falling multiple', 'Company with revenue of 20 million, without debt. The investor buys a minority stake.');
    const m = slider(f.ctr, { label: 'Value / revenue at entry', min: 2, max: 15, step: 0.5, value: 8, format: v => n1(v) + '×' }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of revenue', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Value / revenue at exit', min: 1, max: 15, step: 0.5, value: 5, format: v => n1(v) + '×' }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 2, max: 7, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const V = 20 * m.value, R = 20 * (1 + g.value) ** t.value, W = R * q.value, M = W / V, r = M ** (1 / t.value) - 1, gb = (m.value / q.value) ** (1 / t.value) - 1;
      f.plot.innerHTML = bars([['Growth of revenue', R / 20, C3], ['Change in multiple', q.value / m.value, C2], ['Together', M, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 12 * v), color: c, text: n2(v) + '×' })));
      f.out.innerHTML = `<span>IRR: <b>${h1(r)}</b></span><span>Growth needed not to lose: <b>${h1(gb)}</b></span>`;
      explain(f.calc, [
        ['Entry value:', T`20\cdot ${F(m.value, 1)} = ${F(V, 0)}`],
        ['Revenue at the exit:', T`20\cdot ${F(1 + g.value, 2)}^{${t.value}} = ${F(R, 1)}`],
        ['Exit value:', T`${F(R, 1)}\cdot ${F(q.value, 1)} = ${F(W, 0)}`],
        ['Return:', T`\left(\frac{${F(W, 0)}}{${F(V, 0)}}\right)^{1/${t.value}} - 1 = ${P(r, 1)}`],
        ['The multiple usually falls as growth slows down: assuming the same exit multiple is the most common mistake.', null],
      ]);
    }
    upd();
  }

  const vizTerm = root => caseLab(root, 'Which clause of the term sheet?', '', [
    ['The founder must sell as well if the majority sells the whole company.', 0, '', 'Drag-along: brings the minority into the sale.'],
    ['If the founder sells shares, the investor can sell proportionally on the same terms.', 1, '', 'Tag-along (co-sale).'],
    ['A quarter of the founder’s shares becomes theirs after one year, the rest monthly over three years.', 2, '', 'Vesting with a one-year cliff.'],
    ['The company cannot take a loan or issue senior shares without the investor’s consent.', 3, '', 'Protective provisions: veto, even with a minority stake.'],
    ['The investor may take part in the next round to keep its share.', 4, '', 'Pro rata right.'],
    ['After six years the investor may demand its money back from the company.', 5, '', 'Redemption right: important for growth equity, where the exit is not controlled by the investor.'],
  ], ['Drag-along', 'Tag-along', 'Vesting', 'Protective provision', 'Pro rata right', 'Redemption right']);

  KT.chapter({
    id: 'caia1pe/venture', level: 'C1',
    kicker: 'CAIA Level I · Private Equity · New chapter',
    title: 'Venture and Growth Capital',
    lead: 'Two people with an idea and a company with 50 million in revenue: both need capital, but not the same kind. We calculate valuation, dilution, SAFE and liquidation preference step by step, and see why half of a good venture fund’s companies are allowed to fail.',
    tex: T`\text{stake} = \frac{I\,(1 + \htmlClass{c-beta}{r})^T}{V_T\cdot \htmlClass{c-prem}{m}}`,
    legend: [['c-beta', 'required return'], ['c-prem', 'share kept after later dilution']],
    story: [
      ['vg-round', '<circle cx="22" cy="44" r="8" fill="currentColor"/><circle cx="52" cy="38" r="14" fill="currentColor" opacity=".6"/><circle cx="94" cy="32" r="22" fill="var(--hero-accent)"/>', 'Rounds and valuation', 'Pre-money, venture capital method'],
      ['vg-dil', '<path d="M10 10 V54 H34 V10 Z M46 22 V54 H70 V22 Z M82 34 V54 H106 V34 Z" fill="currentColor"/><path d="M46 10 H70 V20 H46 Z M82 10 H106 V32 H82 Z" fill="var(--hero-accent)"/>', 'Dilution', 'Rounds, SAFE, convertible note'],
      ['vg-term', '<path d="M8 56 L34 34 H66 L112 6" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Term sheet', 'Liquidation preference, protection'],
      ['vg-pow', '<path d="M10 56 H110" stroke="currentColor" stroke-width="3"/><rect x="14" y="6" width="12" height="50" fill="var(--hero-accent)"/><rect x="32" y="38" width="12" height="18" fill="currentColor"/><rect x="50" y="46" width="12" height="10" fill="currentColor"/><rect x="68" y="51" width="12" height="5" fill="currentColor"/><rect x="86" y="53" width="12" height="3" fill="currentColor"/>', 'Power law and growth capital', 'Few winners, and later stage'],
    ],
    secs: [
      ['vg-theory', 'Theory', 'Theory: financing under extreme uncertainty', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pre-money value</b><p>Agreed value before the new money.</p></div>
<div><b>Post-money value</b><p>Pre-money + new money.</p></div>
<div><b>Round</b><p>Pre-seed, seed, series A, B, C: financing in stages.</p></div>
<div><b>Burn rate</b><p>Cash spent each month.</p></div>
<div><b>Runway</b><p>Months until the money runs out.</p></div>
<div><b>Convertible preferred share</b><p>Typical security: preference or conversion into common shares.</p></div>
<div><b>Down round</b><p>Round at a lower price than the previous one.</p></div>
<div><b>Growth equity</b><p>Minority capital for proven, growing companies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1946 Georges Doriot, a professor at Harvard, founded American Research and Development, one of the first institutional venture capital firms. In 1957 it invested about 70,000 dollars in two engineers of MIT; the company, Digital Equipment, was worth more than 350 million at the end of the sixties. This one investment produced the larger part of the firm’s entire result over 25 years. The power law was thus there at the birth of the profession. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For a new company there are neither profits nor comparable data; the founder knows more than the investor and is more optimistic. Three devices answer this. <b>Staging:</b> give money only until the next milestone, then decide again (a chain of real options). <b>Convertible preferred shares:</b> bad result: the investor is first; good result: it shares in the profit. <b>Portfolio:</b> as we do not know who will win, we need many attempts and a large potential for each.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A success scenario can be defined.</b> The whole valuation rests on an exit value estimated for years ahead.</p>
<p><b>2. There will be a next round.</b> When the market dries up, sound companies may fail, too.</p>
<p><b>3. Every share is worth the same.</b> This is assumed by the published post-money value, but it is not true: preferences differ.</p>
<p><b>4. Past winners tell something about future ones.</b> The estimate of the tail of a power law from a few data points is extremely uncertain.</p>
</div>`],
      ['vg-round', 'Rounds, valuation', 'Rounds and valuation', T`
<deal rounds>
<table class="t"><tr><th>Stage</th><th>What is proven?</th><th>What is the main question?</th></tr>
<tr><td>Pre-seed, seed</td><td>team, idea, prototype</td><td>does anybody need it?</td></tr>
<tr><td>Series A</td><td>product that customers want</td><td>can it be sold repeatedly?</td></tr>
<tr><td>Series B, C</td><td>working sales</td><td>how fast can it be scaled?</td></tr>
<tr><td>Growth, late stage</td><td>revenue, unit economics</td><td>when will it be profitable, how does one exit?</td></tr></table>
<viz price>
<viz vc>
<p><b>Further approaches:</b> <i>market size</i> (total addressable market · share · margin · multiple); comparable rounds; <i>scenarios with probabilities</i> (first Chicago method); real options. All give a range, not a value: at the seed stage price is mostly the result of how much money is needed and how large a stake can be sold (usually 15–25%).</p>`],
      ['vg-dil', 'Dilution', 'Dilution, SAFE, convertible note', T`
<viz dil>
<div class="fgrid"><div class="fcard"><span class="flabel">Stake after k rounds</span>$$s_0\prod_{i=1}^{k}(1 - d_i)$$</div><div class="fcard"><span class="flabel">Investor’s stake</span>$$\frac{I}{\text{pre} + I}$$</div></div>
<viz safe>
<table class="t"><tr><th>Security</th><th>What is it?</th></tr>
<tr><td>Convertible preferred</td><td>preference and conversion; standard from series A</td></tr>
<tr><td>SAFE</td><td>right to future shares; no interest, no maturity, no debt</td></tr>
<tr><td>Convertible note</td><td>loan with interest and maturity, converted in the next round (cap, discount)</td></tr>
<tr><td>Warrant</td><td>right to buy shares, e.g. for a lender (venture debt)</td></tr></table>`],
      ['vg-term', 'Term sheet', 'The term sheet', T`
<p>The <b>term sheet</b> is a short agreement in principle: mostly not binding, but the later contracts follow it. It has two groups of clauses: <i>economics</i> (price, preference, option pool, anti-dilution) and <i>control</i> (board seats, vetoes, drag-along).</p>
<viz liq>
<viz anti>
<viz term>`],
      ['vg-pow', 'Power law, growth', 'Power law, reserves and growth capital', T`
<viz pow>
<p><b>Consequences for the portfolio:</b> many attempts (usually 20–40 companies); only opportunities that could return the whole fund; <b>reserves</b>: about a third to a half of the capital is kept for later rounds of the best ones; and for the LP: access to the best managers matters more than the average.</p>
<h3>Growth equity</h3>
<table class="t"><tr><th></th><th>Venture capital</th><th>Growth equity</th><th>Buyout</th></tr>
<tr><td>Company</td><td>without proven business</td><td>growing revenue</td><td>mature, cash flow</td></tr>
<tr><td>Stake</td><td>minority</td><td>usually minority</td><td>majority</td></tr>
<tr><td>Debt</td><td>none</td><td>little or none</td><td>considerable</td></tr>
<tr><td>Risk</td><td>product, market</td><td>execution, valuation</td><td>financial, operational</td></tr>
<tr><td>Distribution of results</td><td>power law</td><td>few total losses, few tenfold gains</td><td>concentrated</td></tr></table>
<viz growth>
<p>The growth investor has a minority stake, so it protects itself in the contract: <b>protective provisions</b> (vetoes) and a <b>redemption right</b> (the company must buy it out after a time). The latter is worth only as much as the cash of the company.</p>
<p><b>Why are there more private companies of large size?</b> Late-stage private money is abundant, listing is expensive, so companies stay private longer: much of the growth takes place before the exchange. This increases the significance of growth equity, but also competition and entry prices.</p>
<p>Related: <a href="#/caia1pe/assets">Private Equity Assets</a>, <a href="#/cfa3mp/equity">Private Equity (CFA III)</a>.</p>`],
      ['vg-prac', 'In practice', 'How is it done in practice? One investment from pitch to exit', T`
<ol class="steps">
<li><b>Deal flow</b><span class="who">associate</span><p>1,200 companies seen in a year, 60 examined in detail, 6 investments.</p></li>
<li><b>Choice</b><span class="who">partner</span><p>Diagnostic software; two founders, pilot in three hospitals, market of 4 billion.</p></li>
<li><b>Valuation</b><p>Target: 10× in seven years. Exit value of 300 million, retention 60%: 20% for 4 million, i.e. post-money 20 million.</p></li>
<li><b>Term sheet</b><span class="who">lawyers</span><p>1× non-participating preference, weighted average protection, board seat, 10% option pool, vesting of four years.</p></li>
<li><b>Milestones</b><p>Runway of 18 months; goals: licence and 10 paying hospitals.</p></li>
<li><b>Trouble</b><p>The licence is half a year late. A bridge note of 1 million from existing investors.</p></li>
<li><b>Series B, C</b><p>Pro rata right used in B from the reserves; C at a post-money of 180 million led by a growth fund.</p></li>
<li><b>Exit</b><span class="who">strategic buyer</span><p>Year eight, 340 million. The fund’s 13% is worth 44 million. This alone returns more than half of the fund of 80 million; four other companies have closed in the meantime.</p></li>
</ol>`],
    ],
    deals: {
      rounds: { type: 'cf', n: 5, ticks: ['Seed', 'A', 'B', 'C', 'Growth', 'Exit'], rowH: 74, left: 150, right: 60, aria: 'Rounds and post-money values', rows: [{ name: 'New money', sub: 'million', flows: [{ t: 0, v: 0.35, text: '2', color: 'c1' }, { t: 1, v: 0.45, text: '8', color: 'c1' }, { t: 2, v: 0.6, text: '25', color: 'c1' }, { t: 3, v: 0.75, text: '50', color: 'c1' }, { t: 4, v: 0.9, text: '100', color: 'c1' }] }, { name: 'Post-money', sub: 'million', flows: [{ t: 0, v: 0.2, text: '10', color: 'c3' }, { t: 1, v: 0.3, text: '40', color: 'c3' }, { t: 2, v: 0.5, text: '140', color: 'c3' }, { t: 3, v: 0.7, text: '400', color: 'c3' }, { t: 4, v: 0.85, text: '900', color: 'c3' }, { t: 5, v: 1, text: '1,500', color: 'c3' }] }], caption: 'Path of a successful company (heights are only illustrative). Most companies do not reach the second or third round.' },
    },
    viz: { price: vizPrice, vc: vizVC, dil: vizDil, safe: vizSafe, liq: vizLiq, anti: vizAnti, term: vizTerm, pow: vizPow, growth: vizGrowth },
    qa: [
      ['Why do venture capitalists require returns of 40–60% when the average return of funds is far lower?', 'The required return is applied to the exit value of the success scenario, not to the expected one. The high rate thus contains the probability of failure, further dilution, illiquidity and the investor’s work. If failure is a total loss, a rate of 45% over five years with a fair 12% corresponds to a probability of success of about 27%.', ['success scenario', 'probability of failure', 'dilution, illiquidity']],
      ['What does a convertible preferred share offer to the investor and what does it signal?', 'In a weak outcome the investor receives its preference before the common shares; in a good one it converts and shares in the gains. It thus combines a bond-like and an option-like position. A founder who accepts it signals confidence, as they lose with it only if the result is poor; this reduces the information problem.', ['downside protection', 'upside by conversion', 'signal']],
      ['Compare full ratchet and weighted average protection.', 'In a down round both lower the conversion price of earlier preferred shares. Full ratchet lowers it to the new price, irrespective of the size of the round, which dilutes founders severely and may scare off new investors. The weighted average also takes the number of new shares into account, so its effect is proportionate; this is customary.', ['lower conversion price', 'size of the round', 'effect on founders']],
      ['What does the power law mean for constructing a venture portfolio?', 'Most investments lose or return little, and a few winners give nearly the whole result. So sufficient diversification is needed not to miss the winners; each investment must have a potential of returning the fund; and reserves are kept to support winners. The averages of small samples and past data are unreliable.', ['few winners', 'many attempts', 'reserves']],
      ['How does growth equity differ from venture capital and from buyouts?', 'It invests in companies with proven products and rapidly growing revenue, usually as a minority and without substantial debt. Compared with venture capital there is less product risk and fewer total losses; compared with buyouts there is no control and leverage, so return comes from growth, and protection from contractual rights such as vetoes and redemption.', ['proven business', 'minority, little debt', 'contractual protection']],
    ],
    probs: [
      ['Pre- and post-money', 'An investor gives 5 million for 25%. There were 6 million shares. Post-money, pre-money, price?', [
        ['Post-money', T`$$5/0.25 = 20$$`],
        ['Pre-money', T`$$20 - 5 = 15$$`],
        ['Price', T`$$15/6 = 2.50;\quad 2\text{ million new shares}$$`]]],
      ['Venture capital method', '3 million invested, required return 50%, 6 years, exit value 200 million, retention 60%. Stake and pre-money?', [
        ['At the exit', T`$$3\cdot 1.5^6 = 34.17;\quad 34.17/200 = 17.1\%$$`],
        ['Now', T`$$17.1\%/0.6 = 28.5\%$$`],
        ['Values', T`$$3/0.2848 = 10.53,\quad \text{pre: } 7.53\text{ million}$$`]]],
      ['Liquidation preference', '8 million invested for 20%, 1.5× preference, non-participating. Exit at 30, 50 and 100 million. What does the investor get, and when does it convert?', [
        ['Preference', T`$$1.5\cdot 8 = 12$$`],
        ['Three exits', T`$$\max(12;6) = 12,\quad \max(12;10) = 12,\quad \max(12;20) = 20$$`],
        ['Conversion above', T`$$12/0.2 = 60\text{ million}$$`]]],
      ['Weighted average protection', '5 million shares outstanding; conversion price 4. New round: 6 million at a price of 2. New conversion price?', [
        ['New shares', T`$$6/2 = 3\text{ million}$$`],
        ['At the old price it would be', T`$$6/4 = 1.5\text{ million}$$`],
        ['New price', T`$$4\cdot\frac{5 + 1.5}{5 + 3} = 3.25$$`]]],
      ['Portfolio', '20 equal investments: 10 return 0, 6 return 1×, 3 return 4×, one 30×. Multiple of the fund? And without the best?', [
        ['Total', T`$$6 + 12 + 30 = 48$$`],
        ['Multiple', T`$$48/20 = 2.4\times$$`],
        ['Without the best', T`$$18/20 = 0.9\times$$`]]],
    ],
    mcq: [
      ['Pre-money 18 million, investment 6 million. Stake:', ['25%', '33%', '18%', '30%'], 0, '6/24.'],
      ['Which document has neither interest nor maturity?', ['SAFE', 'convertible note', 'venture debt', 'mezzanine loan'], 0, 'The simple agreement for future equity is a right to later shares. A convertible note is a loan with interest and maturity.'],
      ['Stake 20%, dilution of 25% and 10% follows. Remaining stake:', ['13.5%', '15%', '13%', '18%'], 0, '0.2 · 0.75 · 0.9.'],
      ['An investor holds 25% with a 1× preference of 10 million (non-participating). It converts above an exit value of:', ['40 million', '10 million', '25 million', '250 million'], 0, '10/0.25.'],
      ['Participating preferred shares:', ['receive the preference and also a share of the rest', 'receive either one or the other', 'never convert and receive interest', 'have no priority'], 0, 'They take part twice: first the preference, then a share like common shareholders. Without participation one has to choose.'],
      ['Staging of investment is best viewed as:', ['a series of real options', 'a tax advantage', 'a form of leverage', 'a hedge of currency risk'], 0, 'Each round is a right to continue, not an obligation. This is worth most when uncertainty is great.'],
      ['Full ratchet sets the conversion price to:', ['the price of the new round', 'the average of the old and new prices', 'zero', 'the original price'], 0, 'The early investor is treated as if they had bought at the new low price. The weighted average would adjust less.'],
      ['An option pool created in the pre-money value is paid for by:', ['existing shareholders', 'only the new investor', 'the state', 'customers'], 0, 'It is included in the number of shares before the investment and thus lowers the price per share. New investors enter after that.'],
      ['According to the power law:', ['a few investments give most of the result', 'every investment gives a similar result', 'returns follow a normal distribution', 'losses are impossible'], 0, 'Most investments bring little or nothing, a few multiply many times. Missing these means missing the result.'],
      ['Growth equity typically takes:', ['a minority stake with little debt', 'a majority with high debt', 'senior loans', 'only listed shares'], 0, 'The company already earns money and needs capital for expansion. Control and high debt are typical of buyouts.'],
      ['Redemption right means that:', ['the investor may demand its money back after a time', 'the founder may withdraw the idea', 'the fund’s LP may redeem monthly', 'bonds are repaid early'], 0, 'It forces an exit if the company neither goes public nor is sold. It is often weak in practice because the money is missing.'],
      ['The value of a company calculated from the price of the latest preferred share:', ['tends to overstate, because other share classes have weaker rights', 'is always exact', 'tends to understate', 'equals book value'], 0, 'Applying the price of the best class to all shares ignores that common shares have no preference.'],
    ],
    sum: {
      formulas: [['investor’s stake', T`$I/(\text{pre}+I)$`, ''], ['venture capital method', T`$I(1+r)^T/(V_T m)$`, 'm: retention ratio'], ['dilution', T`$s_0\prod(1-d_i)$`, ''], ['non-participating payoff', T`$\max(\min(V,L), sV)$`, T`converts above $L/s$`], ['weighted average', T`$CP\cdot\frac{A + I/CP}{A + N}$`, 'A: shares before, N: new shares']],
      mistakes: [['Pre-money and post-money mixed up.', 'Stake is always calculated on post-money.'], ['A smaller stake is a loss.', 'What matters is stake · value.'], ['Unicorn value = value of the shares.', 'Preferences differ.'], ['Exit multiple = entry multiple.', 'It falls with slowing growth.']],
      terms: [['milestone', 'goal on which the next tranche of financing depends'], ['cap', 'highest value at which a SAFE or note converts'], ['cliff', 'first date of vesting'], ['lead investor', 'sets the price and terms of the round'], ['bridge round', 'temporary financing until the next round'], ['unicorn', 'private company worth over one billion']],
      goals: [['Valuation of rounds', '<a href="#vg-round">Part 1</a>, T1, P1–P2'], ['Dilution, SAFE', '<a href="#vg-dil">Part 2</a>'], ['Clauses of the term sheet', '<a href="#vg-term">Part 3</a>, T2–T3, P3–P4'], ['Power law, growth equity', '<a href="#vg-pow">Part 4</a>, T4–T5, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1pe/funds">Private Equity Funds</a>. Next: <a href="#/caia1pe/buyout">Buyouts: Fees, Long Holds, Value Creation</a>.',
    },
    defs: { I: ['Investment', ''], r: ['Required return', ''], T: ['Years until exit', ''], V: ['Exit value', ''], m: ['Retention ratio', 'Part of the stake that remains after later rounds.'], s: ['Stake', ''], d: ['Share sold in a round', ''], L: ['Liquidation preference', ''], CP: ['Conversion price', ''] },
    symbols: [['I', 'I'], ['r', 'r'], ['T', 'T'], ['V_T', 'V'], ['V', 'V'], ['m', 'm'], ['s_0', 's'], ['s', 's'], ['d_i', 'd'], ['L', 'L'], ['CP', 'CP']],
    terms: [['vesting', 'Shares become the holder’s gradually, on condition of staying.'], ['option pool', 'Shares set aside for employees.'], ['anti-dilution', 'Improves the conversion ratio of earlier investors if the price falls.'], ['unit economics', 'Profit and cost per customer.'], ['total addressable market', 'Revenue if everybody bought who could.'], ['drag-along', 'Majority can force the minority to sell as well.']],
  });
})();
