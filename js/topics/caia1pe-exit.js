/* CAIA Level I · Private Equity · Exits: IPO, Direct Listing, SPAC (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizRoute = root => caseLab(root, 'Which exit?', '', [
    ['A chemical group buys the company, because its two plants complement its own.', 0, '', 'Strategic buyer: pays for synergies.'],
    ['Another private equity fund buys it: it wants to take it to three further countries.', 1, '', 'Secondary buyout.'],
    ['New shares are sold through a syndicate of banks with bookbuilding.', 2, '', 'IPO.'],
    ['A well-known music service starts trading, without banks underwriting, without new shares.', 3, '', 'Direct listing.'],
    ['A listed shell company with 300 million in trust merges with the company.', 4, '', 'SPAC (de-SPAC).'],
    ['The fund expires, but the manager still sees two good years: it sells to its own new vehicle.', 5, '', 'Continuation fund.'],
  ], ['Strategic buyer', 'Secondary buyout', 'IPO', 'Direct listing', 'SPAC', 'Continuation fund']);

  function vizBuyer(root) {
    const f = frame(root, 'How much can a strategic and a financial buyer pay?', 'EBITDA of the company 50 million. The financial buyer needs a 20% return over 5 years; the strategic buyer has synergies.');
    const s = slider(f.ctr, { label: 'Yearly synergy (million)', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Share of synergy given to the seller', min: 0, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of EBITDA', min: 0, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Debt / EBITDA', min: 0, max: 7, step: 0.5, value: 4, format: v => n1(v) + '×' }, upd);
    function upd() {
      const X = 50 * (1 + g.value) ** 5, D = 50 * d.value, L = D * 0.75, E = Math.max(0, X * 9 - L) / 1.2 ** 5, fin = E + D, str = 450 + 9 * s.value * k.value;
      f.plot.innerHTML = bars([['Financial buyer', fin, C4], ['Strategic buyer', str, C1]].map(([l, v, c]) => ({ label: l, off: 0, w: 90 * v / Math.max(fin, str), color: c, text: n0(v) + ' m' })));
      f.out.innerHTML = `<span>Multiples: <b>${n1(fin / 50)}×</b> and <b>${n1(str / 50)}×</b></span><span>Higher bid: <b>${str > fin ? 'strategic' : 'financial'}</b></span>`;
      explain(f.calc, [
        ['Financial: exit value at 9× in year 5:', T`50\cdot ${F(1 + g.value, 2)}^5\cdot 9 = ${F(X * 9, 0)}`],
        ['Equity it can afford (a quarter of the debt repaid by then):', T`\frac{${F(X * 9, 0)} - ${F(L, 0)}}{1.2^5} = ${F(E, 0)}`],
        ['Maximum price:', T`${F(E, 0)} + ${F(D, 0)} = ${F(fin, 0)}`],
        ['Strategic: stand-alone value + part of synergies:', T`50\cdot 9 + ${F(k.value, 1)}\cdot ${s.value}\cdot 9 = ${F(str, 0)}`],
        ['With cheap and plentiful credit financial buyers often outbid industry; when credit is scarce the strategic buyer remains.', null],
      ]);
    }
    upd();
  }

  function vizLeft(root) {
    const f = frame(root, 'Money left on the table', '20 million shares sold in an IPO. Fee of the banks 6% of the proceeds.');
    const p = slider(f.ctr, { label: 'Offer price', min: 10, max: 60, step: 1, value: 24, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'First-day closing price', min: 10, max: 90, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const G = 20 * p.value, fee = 0.06 * G, left = 20 * (q.value - p.value);
      f.plot.innerHTML = bars([['Net proceeds', G - fee, C3], ['Fee', fee, C4], ['Left on the table', Math.max(0, left), C2]].map(([l, v, c]) => ({ label: l, off: 0, w: 85 * v / Math.max(G, Math.abs(left)), color: c, text: n1(v) + ' m' })));
      f.out.innerHTML = `<span>First-day return: <b>${h1(q.value / p.value - 1)}</b></span><span>Total cost: <b>${p1((fee + left) / G)}</b> of the proceeds</span>`;
      explain(f.calc, [
        ['Gross proceeds:', T`20\cdot ${p.value} = ${G}\text{ million}`],
        ['Left on the table:', T`20\cdot(${q.value} - ${p.value}) = ${F(left, 0)}\text{ million}`],
        ['Together with the fee:', T`\frac{${F(fee, 1)} + ${left < 0 ? '(' + F(left, 0) + ')' : F(left, 0)}}{${G}} = ${P((fee + left) / G, 1)}`],
        ['This assumes that the first closing price is the “right” one. In a heated market it exaggerates the loss.', null],
      ]);
    }
    upd();
  }

  function vizCurse(root) {
    let seed = 3;
    const f = frame(root, 'Winner’s curse: why must uninformed investors be compensated?', '200 IPOs. Informed investors apply only for good ones; everyone is scaled down in proportion.');
    const u = slider(f.ctr, { label: 'Average underpricing', min: 0, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Dispersion of true value', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Demand of the informed (× offer)', min: 0, max: 5, step: 0.5, value: 2, format: n1 }, upd);
    button(f, 'Resample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed * 37), D = Array.from({ length: 200 }, () => { const r = u.value + s.value * normal(R); return { r, a: r > 0 ? 1 / (1 + w.value) : 1 }; });
      const avg = mean(D.map(d => d.r)), got = D.reduce((x, d) => x + d.r * d.a, 0) / D.reduce((x, d) => x + d.a, 0), g = D.filter(d => d.r > 0), b = D.filter(d => d.r <= 0), mg = mean(g.map(d => d.r)), mb = b.length ? mean(b.map(d => d.r)) : 0;
      f.plot.innerHTML = bars([['Average IPO', avg, C4], ['What the uninformed get', got, C1], ['Good ones', mg, C3], ['Bad ones', mb, C2]].map(([l, v, c]) => ({ label: l, ...mid(v, 150), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Allocation: good <b>${p0(1 / (1 + w.value))}</b>, bad <b>100%</b></span><span>Return of the uninformed: <b>${h1(got)}</b></span>`;
      explain(f.calc, [
        ['Allocation in a good IPO:', T`\frac{1}{1 + ${F(w.value, 1)}} = ${P(1 / (1 + w.value), 0)}`],
        ['Weighted average:', T`\frac{${g.length}\cdot ${F(1 / (1 + w.value), 2)}\cdot ${P(mg, 1)} + ${b.length}\cdot(${P(mb, 1)})}{${g.length}\cdot ${F(1 / (1 + w.value), 2)} + ${b.length}} = ${P(got, 1)}`],
        ['At zero underpricing the uninformed lose on average, thus they stay away. Average underpricing keeps them in the market.', null],
      ]);
    }
    upd();
  }

  function vizGreen(root) {
    const f = frame(root, 'Greenshoe: how does the bank support the price?', 'Offer of 100 shares at 20; the bank sells 115, so it is short 15. It has an option to buy 15 more from the company at 20 (fee ignored).');
    const S = slider(f.ctr, { label: 'Market price after the IPO', min: 10, max: 32, step: 0.5, value: 17, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Over-allotment', min: 0, max: 0.15, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const n = 100 * g.value, X = linspace(10, 32, 44), pi = s => n * Math.max(20 - s, 0), up = S.value > 20;
      draw(f.plot, { height: 210, x: { domain: [10, 32], label: 'Market price', format: n0 }, y: { domain: [-190, 190], label: 'Profit of the bank', format: n0 }, legend: [{ label: 'short position', color: C2 }, { label: 'option', color: C3 }, { label: 'together', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(s => [s, n * (20 - s)]), color: C2, width: 2, dash: true }, { type: 'line', data: X.map(s => [s, n * Math.max(s - 20, 0)]), color: C3, width: 2, dash: true }, { type: 'line', data: X.map(s => [s, pi(s)]), color: C1, width: 3 }, { type: 'points', data: [[S.value, pi(S.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>The bank <b>${up ? 'exercises the option' : 'buys in the market'}</b></span><span>New shares altogether: <b>${n0(up ? 100 + n : 100)}</b></span>`;
      explain(f.calc, [
        ['Short position:', T`${F(n, 0)}\cdot(20 - ${F(S.value, 1)}) = ${F(n * (20 - S.value), 1)}`],
        ['Option:', T`${F(n, 0)}\cdot\max(${F(S.value, 1)} - 20;\ 0) = ${F(n * Math.max(S.value - 20, 0), 1)}`],
        [up ? 'The price is above the offer: the shares come from the company, which receives more capital.' : 'The price is below the offer: the purchase in the market supports the price, and the option is not exercised.', null],
      ]);
    }
    upd();
  }

  function vizLock(root) {
    const f = frame(root, 'An IPO is not yet an exit', 'The fund has a stake worth 300 million at the offer price. It sells a part in the IPO, the rest in equal parts, half-yearly, after the lock-up.');
    const a = slider(f.ctr, { label: 'Sold in the IPO', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Number of later sales', min: 1, max: 6, step: 1, value: 4, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly change of the share price', min: -0.4, max: 0.4, step: 0.05, value: 0, format: h0 }, upd);
    const d = slider(f.ctr, { label: 'Discount of block sales', min: 0, max: 0.1, step: 0.01, value: 0.04, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Offer from a buyer today (million)', min: 180, max: 360, step: 5, value: 270, format: n0 }, upd);
    function upd() {
      const r = 0.15; let pv = 300 * a.value * 0.94, cash = pv; const L = [[0, cash]];
      for (let i = 1; i <= k.value; i++) { const c = 300 * (1 - a.value) / k.value * (1 + g.value) ** (i / 2) * (1 - d.value); cash += c; pv += c / (1 + r) ** (i / 2); L.push([i / 2, cash]); }
      const X = []; L.forEach((q, i) => { if (i) X.push([q[0], L[i - 1][1]]); X.push(q); });
      draw(f.plot, { height: 190, x: { domain: [0, Math.max(0.5, k.value / 2)], label: 'Years after the IPO', format: n1 }, y: { domain: [0, Math.max(cash, o.value) * 1.1], label: 'Money received (million)', format: n0 }, legend: [{ label: 'IPO', color: C1 }, { label: 'sale today', color: C3 }], series: [{ type: 'hline', value: o.value, color: C3, dash: true }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: L, color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Total from the IPO: <b>${n0(cash)} million</b></span><span>Present value at 15%: <b>${n0(pv)} million</b></span><span>Better: <b>${pv > o.value ? 'IPO' : 'sale today'}</b></span>`;
      explain(f.calc, [
        ['Sold immediately, after a 6% fee:', T`300\cdot ${F(a.value, 2)}\cdot 0.94 = ${F(300 * a.value * 0.94, 1)}`],
        ['One later tranche, before price changes:', T`\frac{300\cdot ${F(1 - a.value, 2)}}{${k.value}}\cdot ${F(1 - d.value, 2)} = ${F(300 * (1 - a.value) / k.value * (1 - d.value), 1)}`],
        ['Present value of all of them, at the 15% return expected by LPs:', T`${F(pv, 0)}\text{ million}`],
        ['The IPO price is usually higher than a buyer’s bid, but the money comes later and with market risk.', null],
      ]);
    }
    upd();
  }

  function vizDL(root) {
    const f = frame(root, 'IPO or direct listing: what does it cost?', 'Value of the company 5 billion. Costs for the existing owners.');
    const n = slider(f.ctr, { label: 'Share of the company sold', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Expected underpricing', min: 0, max: 0.5, step: 0.01, value: 0.18, format: p0 }, upd);
    const fee = slider(f.ctr, { label: 'IPO fee', min: 0.02, max: 0.07, step: 0.005, value: 0.04, format: p1 }, upd);
    const adv = slider(f.ctr, { label: 'Advisers’ fee in a direct listing (million)', min: 5, max: 80, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const V = 5000 * n.value, off = V / (1 + u.value), A = off * fee.value, B = V - off, tot = A + B;
      f.plot.innerHTML = bars([['IPO: fee', A, C4], ['IPO: underpricing', B, C2], ['Direct listing: advisers', adv.value, C1]].map(([l, v, c]) => ({ label: l, off: 0, w: 85 * v / Math.max(A, B, adv.value), color: c, text: n0(v) + ' m' })));
      f.out.innerHTML = `<span>IPO: <b>${n0(tot)} million</b></span><span>Direct listing: <b>${n0(adv.value)} million</b></span>`;
      explain(f.calc, [
        ['Market value of the shares sold:', T`5000\cdot ${F(n.value, 2)} = ${F(V, 0)}`],
        ['Offer price is lower:', T`\frac{${F(V, 0)}}{${F(1 + u.value, 2)}} = ${F(off, 0)}`],
        ['Underpricing and fee:', T`${F(B, 0)} + ${F(fee.value, 3)}\cdot ${F(off, 0)} = ${F(tot, 0)}`],
        ['In return, the direct listing has no underwriter: no guarantee, no price support, and traditionally no new capital. Only well-known companies can do without them.', null],
      ]);
    }
    upd();
  }

  function vizSpac(root) {
    const f = frame(root, 'SPAC: how much money is behind a share?', '20 million public shares at 10. Founder shares are free (as a share of all shares, before redemption). Costs and warrants in one amount.');
    const r = slider(f.ctr, { label: 'Redemption rate', min: 0, max: 0.95, step: 0.05, value: 0.5, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Founder shares (promote)', min: 0, max: 0.25, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Costs and warrants (million)', min: 0, max: 30, step: 1, value: 14, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'PIPE at 10 a share (million)', min: 0, max: 200, step: 10, value: 0, format: n0 }, upd);
    function upd() {
      const fs = 20 * p.value / (1 - p.value), g = R => { const cash = 200 * (1 - R) - c.value + q.value, sh = 20 * (1 - R) + fs + q.value / 10; return cash / sh; }, X = linspace(0, 0.95, 60), v = g(r.value);
      draw(f.plot, { height: 210, x: { domain: [0, 0.95], label: 'Redemption rate', format: p0 }, y: { domain: [Math.min(0, g(0.95)) * 1.1, 10.8], label: 'Net cash per share', format: n0 }, series: [{ type: 'hline', value: 10, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, g(x)]), color: C2, width: 3 }, { type: 'points', data: [[r.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Net cash per share: <b>${n2(v)}</b></span><span>Missing from the 10 paid: <b>${n2(10 - v)}</b></span>`;
      explain(f.calc, [
        ['Founder shares:', T`20\cdot\frac{${F(p.value, 2)}}{1 - ${F(p.value, 2)}} = ${F(fs, 2)}\text{ million}`],
        ['Cash:', T`200\cdot(1 - ${F(r.value, 2)}) - ${c.value} + ${q.value} = ${F(200 * (1 - r.value) - c.value + q.value, 1)}`],
        ['Shares:', T`${F(20 * (1 - r.value), 1)} + ${F(fs, 2)} + ${F(q.value / 10, 1)} = ${F(20 * (1 - r.value) + fs + q.value / 10, 2)}`],
        ['Per share:', T`${F(v, 2)}`],
        ['The more people redeem, the worse for those who remain, because the promote and the costs do not fall. The company has to be worth more than its price by the missing part.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'SPAC share before the merger: a bond with an option', 'Trust value 10 per share, plus interest. At the merger the holder takes the money or keeps the share.');
    const b = slider(f.ctr, { label: 'Purchase price', min: 9.4, max: 10.6, step: 0.05, value: 9.8, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Months until the decision', min: 3, max: 24, step: 1, value: 12, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the trust', min: 0, max: 0.06, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share price at the decision', min: 5, max: 18, step: 0.5, value: 8, format: n1 }, upd);
    function upd() {
      const K = 10 * (1 + i.value) ** (t.value / 12), v = Math.max(K, s.value), y = (K / b.value) ** (12 / t.value) - 1, X = linspace(5, 18, 80);
      draw(f.plot, { height: 200, x: { domain: [5, 18], label: 'Share price at the decision', format: n0 }, y: { domain: [4, 19], label: 'Received', format: n0 }, legend: [{ label: 'with redemption right', color: C1 }, { label: 'without', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, Math.max(K, x)]), color: C1, width: 3 }, { type: 'hline', value: b.value, color: C2, dash: true }, { type: 'points', data: [[s.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Decision: <b>${K >= s.value ? 'redeem' : 'keep'}</b></span><span>Minimum yearly return: <b>${h1(y)}</b></span><span>Now: <b>${h1(v / b.value - 1)}</b></span>`;
      explain(f.calc, [
        ['Value of the trust:', T`10\cdot ${F(1 + i.value, 3)}^{${t.value}/12} = ${F(K, 2)}`],
        ['Received:', T`\max(${F(K, 2)};\ ${F(s.value, 1)}) = ${F(v, 2)}`],
        ['Yield to redemption:', T`\left(\frac{${F(K, 2)}}{${F(b.value, 2)}}\right)^{12/${t.value}} - 1 = ${P(y, 1)}`],
        ['This is what hedge funds buy: and this is why redemption rates are often above 50%, sometimes 90%. The risk starts when someone does not redeem.', null],
      ]);
    }
    upd();
  }

  function vizPre(root) {
    const f = frame(root, 'Pre-IPO investment: discount against waiting', 'A purchase before the planned IPO, at a discount to the expected offer price. If the IPO fails, the share is sold later at a lower price.');
    const d = slider(f.ctr, { label: 'Discount', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Probability of the IPO', min: 0.1, max: 1, step: 0.05, value: 0.65, format: p0 }, upd);
    const L = slider(f.ctr, { label: 'Price without an IPO (% of the planned price)', min: 0.2, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years until sale (with lock-up)', min: 0.5, max: 3, step: 0.5, value: 1.5, format: n1 }, upd);
    function upd() {
      const b = 100 * (1 - d.value), e = q.value * 100 + (1 - q.value) * 100 * L.value, r = (e / b) ** (1 / t.value) - 1, be = Math.max(0, (b - 100 * L.value) / (100 - 100 * L.value || 1));
      f.plot.innerHTML = bars([['With IPO', 100 / b - 1, C3], ['Without IPO', 100 * L.value / b - 1, C2], ['Expected', e / b - 1, C1]].map(([l, v, c]) => ({ label: l, ...mid(v, 70), color: c, text: h1(v) })));
      f.out.innerHTML = `<span>Expected yearly return: <b>${h1(r)}</b></span><span>Break-even probability: <b>${L.value < 1 ? p0(Math.min(1, be)) : '0%'}</b></span>`;
      explain(f.calc, [
        ['Purchase price (offer price = 100):', T`100\cdot(1 - ${F(d.value, 2)}) = ${F(b, 0)}`],
        ['Expected value:', T`${F(q.value, 2)}\cdot 100 + ${F(1 - q.value, 2)}\cdot ${F(100 * L.value, 0)} = ${F(e, 0)}`],
        ['Yearly:', T`\left(\frac{${F(e, 0)}}{${F(b, 0)}}\right)^{1/${F(t.value, 1)}} - 1 = ${P(r, 1)}`],
        ['Protection that investors ask for: IPO ratchet (extra shares if the offer price is low), redemption right, priority over common shares.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1pe/exit', level: 'C1',
    kicker: 'CAIA Level I · Private Equity · New chapter',
    title: 'Exits: IPO, Direct Listing, SPAC',
    lead: 'Private equity returns are paper until the exit. Who is the best buyer, why does the bank price an IPO too low, when can one do without a bank, and why is a SPAC share a bond before the merger, and a very expensive share afterwards?',
    tex: T`\frac{\text{cash}}{\text{share}} = \frac{10\,N(1 - \htmlClass{c-beta}{\rho}) - K}{N(1 - \htmlClass{c-beta}{\rho}) + \htmlClass{c-prem}{N_f}}`,
    legend: [['c-beta', 'redemption rate'], ['c-prem', 'free founder shares']],
    story: [
      ['ex-route', '<path d="M14 32 H50 M50 32 L104 8 M50 32 H108 M50 32 L104 56" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="32" r="9" fill="var(--hero-accent)"/>', 'Exit routes', 'Industry, another fund, exchange'],
      ['ex-ipo', '<path d="M8 50 H50 V20 L112 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M50 50 H112" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'IPO', 'Bookbuilding, underpricing, greenshoe'],
      ['ex-dl', '<path d="M12 56 V26 H40 V56 M80 56 V26 H108 V56" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 40 H72 L64 32 M72 40 L64 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Direct listing', 'Without underwriters'],
      ['ex-spac', '<rect x="10" y="12" width="44" height="40" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 4"/><rect x="66" y="12" width="44" height="40" fill="var(--hero-accent)"/><path d="M50 32 H72" stroke="currentColor" stroke-width="5"/>', 'SPAC and pre-IPO', 'Empty company looks for content'],
    ],
    secs: [
      ['ex-theory', 'Theory', 'Theory: the price of information', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>IPO</b><p>Initial public offering: first public sale of shares.</p></div>
<div><b>Primary and secondary shares</b><p>New ones (money goes to the company) and existing ones (money goes to the owners).</p></div>
<div><b>Underwriter</b><p>Bank that organises and guarantees the sale.</p></div>
<div><b>Bookbuilding</b><p>Collecting investors’ orders before pricing.</p></div>
<div><b>Lock-up</b><p>Period in which insiders may not sell, usually 180 days.</p></div>
<div><b>SPAC</b><p>Special purpose acquisition company: a listed shell looking for a target.</p></div>
<div><b>Promote</b><p>Founder shares received almost for free by the sponsor.</p></div>
<div><b>Trade sale</b><p>Sale to a company of the industry.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first widely known public offering was that of the Dutch East India Company in 1602: over a thousand citizens subscribed in Amsterdam, including even maids. The ancestor of SPACs also exists: in the South Sea Bubble of 1720 there is said to have been a company “for carrying on an undertaking of great advantage, but nobody to know what it is”. The modern version keeps the money in a trust and gives it back upon request: this is the difference learnt from three hundred years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>At an exit the seller knows the company better than the buyer. Every route is a different answer to this problem. A strategic buyer examines the company thoroughly, and pays for synergies. In an IPO the bank’s reputation and a lower price persuade investors. In a direct listing public information is sufficient. In a SPAC one negotiating partner sets the price, and investors have a right to get their money back. <b>What we pay in one place as a fee, we pay in the other as a discount, dilution or uncertainty.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The closing price of the first day is the right price.</b> We measure “money left on the table” by it.</p>
<p><b>2. The market window is open.</b> In a falling market IPOs vanish for years.</p>
<p><b>3. The trust is safe and investors redeem in time.</b> Only so is a SPAC share nearly riskless.</p>
<p><b>4. The manager chooses the best exit for investors.</b> Interests can differ: fundraising, expiry of the fund, own continuation vehicle.</p>
</div>`],
      ['ex-route', 'Exit routes', 'Exit routes', T`
<viz route>
<table class="t"><tr><th>Route</th><th>For</th><th>Against</th></tr>
<tr><td>Strategic buyer</td><td>high price, immediate cash, complete exit</td><td>antitrust review, secrets revealed to a competitor, managers may oppose</td></tr>
<tr><td>Secondary buyout</td><td>quick, experienced buyer</td><td>LP may be present in both funds; what is left to improve?</td></tr>
<tr><td>IPO</td><td>high value in a good market, prestige, capital</td><td>gradual exit, costs, market risk</td></tr>
<tr><td>Direct listing</td><td>no underwriting fee, no lock-up necessarily</td><td>uncertain opening price, only for known companies</td></tr>
<tr><td>SPAC</td><td>negotiated price, quicker, forecasts possible</td><td>dilution, redemptions, reputation</td></tr>
<tr><td>Continuation fund</td><td>time for a good company</td><td>conflict of interest</td></tr>
<tr><td>Recapitalisation</td><td>money without a sale</td><td>more debt; not a real exit</td></tr>
<tr><td>Write-off</td><td colspan="2">most frequent end in venture capital</td></tr></table>
<viz buyer>`],
      ['ex-ipo', 'IPO', 'IPO: process, underpricing, stabilisation', T`
<deal ipo>
<ol><li>Choice of lead banks; audited statements, governance.</li><li>Prospectus; review by the supervisor.</li><li>Roadshow and bookbuilding.</li><li>Pricing the evening before, allocation.</li><li>First trading day, stabilisation (greenshoe).</li><li>End of the lock-up, gradual sale.</li></ol>
<viz left>
<h3>Why are IPOs underpriced?</h3>
<ul><li><b>Winner’s curse:</b> the uninformed get all of the bad and little of the good.</li><li><b>Payment for information:</b> large investors reveal what they would pay only in return for cheap shares.</li><li><b>Agency problem:</b> a low price is convenient for the bank: easy to sell, pleases its clients.</li><li><b>Legal risk and signalling:</b> fewer lawsuits; good companies can afford it.</li></ul>
<viz curse>
<viz green>
<viz lock>
<p>Long-term returns after an IPO are on average weaker than those of comparable listed companies, particularly for young, loss-making firms sold in hot markets. More about issuance: <a href="#/cfa1eq27/issuance">Equity Issuance (CFA)</a>.</p>`],
      ['ex-dl', 'Direct listing', 'Direct listing', T`
<p>The existing shares are admitted to trading; the price is set by an <b>opening auction</b> from the orders of the first day. The exchange publishes only a <i>reference price</i>. Traditionally no new shares are sold; some exchanges now also allow raising capital in the auction.</p>
<viz dl>
<table class="t"><tr><th></th><th>IPO</th><th>Direct listing</th><th>SPAC</th></tr>
<tr><td>New capital</td><td>yes</td><td>traditionally no</td><td>yes</td></tr>
<tr><td>Price setting</td><td>bookbuilding</td><td>auction</td><td>negotiation</td></tr>
<tr><td>Main cost</td><td>fee + underpricing</td><td>advisers</td><td>promote, warrants, fees</td></tr>
<tr><td>Main uncertainty</td><td>market window</td><td>opening price</td><td>redemptions</td></tr>
<tr><td>Lock-up</td><td>usual</td><td>not necessary</td><td>for the sponsor and target</td></tr>
<tr><td>Suits</td><td>companies seeking capital</td><td>known brand, enough cash</td><td>hard to value, in a hurry</td></tr></table>`],
      ['ex-spac', 'SPAC, pre-IPO', 'SPAC and pre-IPO investment', T`
<deal spac>
<p><b>Life of a SPAC:</b> foundation (sponsor’s promote, usually 20% of shares) → IPO of <i>units</i> (share + part of a <b>warrant</b>) at 10, money into trust → 18–24 months for the search → announcement, often with a PIPE → vote and <b>separate decision on redemption</b> → merger (<b>de-SPAC</b>), or return of the money.</p>
<viz arb>
<viz spac>
<div class="fgrid"><div class="fcard"><span class="flabel">Net cash per share</span>$$\frac{10N(1-\rho) - K}{N(1-\rho) + N_f}$$</div><div class="fcard"><span class="flabel">Founder shares</span>$$N_f = N\cdot\frac{f}{1-f}$$</div></div>
<p><b>Distorted incentive:</b> if there is no merger, the sponsor’s shares are worth nothing. Near the deadline even a poor target is better for it than liquidation. Remedies: promote tied to the share price, sponsor’s own investment, stricter disclosure (the US supervisor tightened the rules in 2024 and brought them closer to those of IPOs).</p>
<h3>Pre-IPO investment</h3>
<p>Late-stage purchase of shares one or two years before the planned listing: from the company, or from employees and early investors on a private secondary market. Attraction: discount and a nearby exit. Risks: the IPO is delayed or cancelled, stale information, transfer restrictions, junior share class, lock-up.</p>
<viz pre>`],
      ['ex-prac', 'In practice', 'How is it done in practice? A dual-track exit', T`
<ol class="steps">
<li><b>18 months before</b><span class="who">fund and CFO</span><p>Three years of audited accounts, new board members, sale of a loss-making division.</p></li>
<li><b>Two tracks at once</b><p>IPO preparations and discussions with buyers go in parallel: each strengthens the bargaining position in the other.</p></li>
<li><b>Vendor due diligence</b><span class="who">adviser</span><p>One report for all buyers; saves two months.</p></li>
<li><b>Offers</b><p>Strategic: 640 million, with antitrust review; fund: 610 million, immediately; IPO estimate: 620–720 million.</p></li>
<li><b>Comparison</b><p>In an IPO only 25% can be sold at once; present value of the rest calculated with a 15% return: 590 million.</p></li>
<li><b>Decision</b><span class="who">investment committee</span><p>Strategic buyer; termination fee of 25 million if the authority prohibits it.</p></li>
<li><b>Closing</b><p>Five months later; 5% remains in escrow for a year against warranties.</p></li>
<li><b>Distribution</b><p>Along the waterfall; LPs receive the money within ten days.</p></li>
</ol>`],
    ],
    deals: {
      ipo: { w: 740, h: 165, aria: 'IPO with underwriter', nodes: { C: { x: 100, y: 65, label: 'Company, fund', sub: 'sells shares', kind: 'me', w: 150 }, B: { x: 370, y: 65, label: 'Underwriters', sub: 'price, guarantee', kind: 'bank', w: 150 }, I: { x: 640, y: 65, label: 'Investors', sub: 'funds, public', kind: 'mkt', w: 150 } }, edges: [{ from: 'C', to: 'B', label: 'shares', color: 'c1', lane: 1 }, { from: 'B', to: 'C', label: 'price − fee', color: 'c3', lane: 1 }, { from: 'B', to: 'I', label: 'shares', color: 'c1', lane: 1 }, { from: 'I', to: 'B', label: 'offer price', color: 'c3', lane: 1 }], caption: 'Firm commitment: the bank buys all the shares and sells them on; the risk of unsold ones is its own.' },
      spac: { w: 740, h: 270, aria: 'Structure of a SPAC', nodes: { S: { x: 95, y: 60, label: 'Sponsor', sub: 'founder shares', kind: 'bank', w: 150 }, I: { x: 95, y: 200, label: 'Investors', sub: 'units at 10', kind: 'mkt', w: 150 }, P: { x: 380, y: 130, label: 'SPAC', sub: 'money in trust', kind: 'me', w: 150 }, T: { x: 650, y: 130, label: 'Target', sub: 'private company', kind: 'mkt', w: 150 } }, edges: [{ from: 'S', to: 'P', label: 'costs, search', color: 'c4' }, { from: 'I', to: 'P', label: '10 a unit', color: 'c3', lane: 1 }, { from: 'P', to: 'I', label: 'redemption', color: 'c2', lane: 1 }, { from: 'P', to: 'T', label: 'merger', color: 'c1' }], caption: 'Investors decide twice: whether they agree with the merger, and whether they want their money back.' },
    },
    viz: { route: vizRoute, buyer: vizBuyer, left: vizLeft, curse: vizCurse, green: vizGreen, lock: vizLock, dl: vizDL, spac: vizSpac, arb: vizArb, pre: vizPre },
    qa: [
      ['Give three explanations of IPO underpricing.', 'The winner’s curse: uninformed investors receive full allocations mainly of poor issues, so they take part only at an average discount. Payment for information: investors who reveal their valuation in bookbuilding are rewarded with cheap shares. Agency conflict: for the underwriter a low price makes the sale easier and favours its regular clients. (Also legal risk, signalling.)', ['winner’s curse', 'information', 'agency']],
      ['When should a company choose a direct listing?', 'When it does not need new capital, is well known to investors, and wants to provide liquidity for existing owners. It saves the underwriting fee and underpricing, and a lock-up is not necessary. In return there is no guaranteed sale or stabilisation, and the opening price is uncertain.', ['no capital needed', 'well known', 'no price support']],
      ['Why does a SPAC share resemble a convertible bond before the merger, and what changes afterwards?', 'Until the merger the holder may reclaim its proportional part of the trust, which is the bond part; if the target is good, it keeps the share, which is the option part. After the redemption deadline the protection ends: the share bears the risk of the company, and the dilution caused by founder shares, warrants and costs.', ['redemption = bond floor', 'upside = option', 'dilution afterwards']],
      ['Explain how the greenshoe works.', 'The underwriter sells up to 15% more shares than the offer, so it is short. If the price falls below the offer price, it buys back in the market, supporting the price and closing its short position. If the price rises, it exercises its option to buy additional shares from the issuer at the offer price, so it does not lose on the short position.', ['over-allotment, short', 'price falls: market purchase', 'price rises: option']],
      ['Why is it not indifferent for an LP whether the company is sold to a strategic buyer or to another fund?', 'The strategic buyer may pay more because of synergies, and for the LP the exit is final. If another fund buys, the LP may be an investor in both: it then owns the same company further, but has paid transaction costs and carried interest. One also has to ask what room for improvement is left.', ['synergies', 'LP in both funds', 'costs and carry']],
    ],
    probs: [
      ['Cost of an IPO', '12 million shares sold at 18, first closing price 22.50, fee 7%. Money left on the table and total cost?', [
        ['Left on the table', T`$$12\cdot 4.5 = 54\text{ million}$$`],
        ['Fee', T`$$0.07\cdot 216 = 15.1$$`],
        ['Total', T`$$69.1/216 = 32\%$$`]]],
      ['Winner’s curse', 'Half of IPOs return +20%, half −10%. An uninformed investor gets 25% of the desired amount in good ones, and all of it in bad ones. Average return of IPOs and of the investor?', [
        ['IPOs', T`$$0.5\cdot 20\% - 0.5\cdot 10\% = +5\%$$`],
        ['Investor', T`$$\frac{0.25\cdot 20\% - 1\cdot 10\%}{1.25} = -4\%$$`]]],
      ['SPAC dilution', '30 million public shares at 10, 20% founder shares, costs of 18 million, 70% redemption. Net cash per share?', [
        ['Founder shares', T`$$30\cdot 0.2/0.8 = 7.5\text{ million}$$`],
        ['Cash', T`$$300\cdot 0.3 - 18 = 72$$`],
        ['Per share', T`$$72/(9 + 7.5) = 4.36$$`]]],
      ['Yield to redemption', 'SPAC share at 9.85, redemption at 10.20 in 9 months. Yearly yield?', [
        ['Period', T`$$10.20/9.85 = 1.0355$$`],
        ['Yearly', T`$$1.0355^{12/9} - 1 = 4.8\%$$`]]],
      ['Pre-IPO', 'Purchase at 25% discount. With 60% probability there is an IPO at the planned price in 2 years, otherwise the share is worth 50% of it. Expected yearly return?', [
        ['Expected value', T`$$0.6\cdot 100 + 0.4\cdot 50 = 80$$`],
        ['Yearly', T`$$(80/75)^{1/2} - 1 = 3.3\%$$`],
        ['Verdict', 'The large discount hardly compensates for the 40% probability of failure.']]],
    ],
    mcq: [
      ['Traditionally raises no new capital:', ['direct listing', 'IPO', 'SPAC', 'PIPE'], 0, 'Only existing shares are admitted to trading, without underwriters. In an IPO new shares are normally sold.'],
      ['8 million shares at 30, closing price 36. Money left on the table:', ['48 million', '240 million', '6 million', '288 million'], 0, '8 · 6.'],
      ['The usual size of the over-allotment option is at most:', ['15%', '50%', '1%', '100%'], 0, 'The greenshoe allows underwriters to place 15% more than planned.'],
      ['After an IPO, if the price falls below the offer price, the stabilising bank:', ['buys shares in the market', 'exercises the greenshoe', 'issues new shares', 'raises the offer price'], 0, 'It has sold 15% more than was issued and covers this short position in the market, which supports the price. The greenshoe is used if the price rises.'],
      ['Usual length of a lock-up:', ['180 days', '5 days', '10 years', '3 years'], 0, 'Existing owners may not sell for about half a year, so that the market is not flooded immediately.'],
      ['The sponsor of a SPAC typically receives about:', ['20% of the shares', '2% of the shares', '50% of the shares', 'only interest'], 0, 'This “promote” is the reward for founding the shell and searching for a target, and it dilutes the other investors.'],
      ['If the redemption rate rises, net cash per remaining share:', ['falls', 'rises', 'does not change', 'becomes exactly 10'], 0, 'Founder shares and costs are divided among fewer shares.'],
      ['The secondary buyout is a sale to:', ['another private equity fund', 'the public', 'managers only', 'the state'], 0, 'One fund sells to the next. The managers may remain, but are not the main buyer.'],
      ['A strategic buyer can usually pay more because of:', ['synergies', 'cheaper lawyers', 'the lock-up', 'the promote'], 0, 'Savings and additional sales are worth something only to a company of the same field, which can pay part of it.'],
      ['A dual-track process means:', ['IPO and sale prepared in parallel', 'two IPOs in two countries', 'two banks', 'two share classes'], 0, 'The seller keeps both routes open and strengthens its bargaining position. The price is double effort.'],
      ['Before the merger the main protection of SPAC investors is:', ['redemption right on the trust', 'guarantee by the exchange', 'deposit insurance', 'dividends'], 0, 'Anyone who does not like the target gets the money in trust back, with interest.'],
      ['An IPO for the private equity fund usually means:', ['the beginning of a gradual exit', 'immediate complete exit', 'liquidation of the company', 'repayment of all debt'], 0, 'Because of the lock-up and so as not to depress the price, the fund sells its shares in several steps.'],
    ],
    sum: {
      formulas: [['money left on the table', T`$N(P_1 - P_0)$`, ''], ['allocation-weighted return', T`$\sum a_i r_i/\sum a_i$`, 'winner’s curse'], ['net cash of a SPAC share', T`$\frac{10N(1-\rho)-K}{N(1-\rho)+N_f}$`, ''], ['yield to redemption', T`$(V/P)^{12/m} - 1$`, 'm: months']],
      mistakes: [['IPO = exit.', 'Usually only the first part is sold.'], ['Direct listing is cheap for everyone.', 'Unknown companies find no buyers.'], ['SPAC: 10 paid = 10 behind the share.', 'Promote, warrants, costs, redemption.'], ['High first-day return = successful IPO.', 'For the seller it is a cost.']],
      terms: [['roadshow', 'presentation to investors before the IPO'], ['book', 'list of orders received'], ['de-SPAC', 'merger of the SPAC with the target'], ['reference price', 'indicative price published before a direct listing'], ['dual track', 'parallel preparation of an IPO and a sale'], ['block sale', 'sale of a large package at once']],
      goals: [['Exit routes', '<a href="#ex-route">Part 1</a>, T5'], ['IPO', '<a href="#ex-ipo">Part 2</a>, T1, T4, P1–P2'], ['Direct listing', '<a href="#ex-dl">Part 3</a>, T2'], ['SPAC and pre-IPO', '<a href="#ex-spac">Part 4</a>, T3, P3–P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from general literature; the official text may differ in emphasis. Previous: <a href="#/caia1pe/buyout">Buyouts</a>. Next: <a href="#/caia1pd/credit">Private Credit and Distressed Debt</a>.',
    },
    defs: { rho: ['Redemption rate', 'Share of public holders who take their money back.'], N: ['Number of public shares', ''], K: ['Costs and warrants', ''], Nf: ['Founder shares', ''], f: ['Promote', 'Share of founder shares among all shares.'], P1: ['First closing price', ''], P0: ['Offer price', ''], a: ['Allocation', 'Part of the order that is filled.'], ri: ['Return of the i-th IPO', ''], V: ['Value of the trust per share', ''], P: ['Purchase price', ''], m: ['Months', ''] },
    symbols: [[T`\rho`, 'rho'], ['N_f', 'Nf'], ['N', 'N'], ['K', 'K'], ['f', 'f'], ['P_1', 'P1'], ['P_0', 'P0'], ['a_i', 'a'], ['r_i', 'ri'], ['V', 'V'], ['P', 'P'], ['m', 'm']],
    terms: [['warrant', 'Right to buy a share later at a fixed price from the company.'], ['PIPE', 'Private sale of shares by a listed company.'], ['greenshoe', 'Option of the bank for additional shares, named after the first company to use it.'], ['antitrust', 'Competition supervision.'], ['escrow', 'Money held by a third party as security.'], ['IPO ratchet', 'Extra shares for the earlier investor if the offer price is low.']],
  });
})();
