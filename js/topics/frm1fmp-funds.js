/* FRM Part I · Financial Markets and Products · Fund Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizNav(root) {
    const f = frame(root, 'Late trading and stale prices', 'Fund with 100 million and one million units. At 4 pm the net asset value is fixed. Then positive news arrives; tomorrow all prices rise.');
    const r = slider(f.ctr, { label: 'Rise tomorrow because of the news', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Illegal order after 4 pm at today’s price (million)', min: 0, max: 50, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Redemption fee', min: 0, max: 0.03, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const u = m.value / 100, V = 100 * (1 + r.value) + m.value, nv = V / (1 + u), g = u * nv * (1 - c.value) - m.value, o = 100 * (1 + r.value) - (nv + u * nv * c.value);
      f.plot.innerHTML = table(['', 'Without the late order', 'With it'], [['Units (million)', '1.00', n2(1 + u)], ['Fund assets tomorrow', n2(100 * (1 + r.value)), n2(V)], ['Net asset value per unit', n2(100 * (1 + r.value)), n2(nv)], ['Gain of the late trader (million)', '', s2(g)], ['Loss of the other investors (million)', '', n2(o)]], [2]);
      f.out.innerHTML = `<span>Late trader: <b>${s2(g)}</b> million overnight</span><span>Cost per loyal investor: <b>${p2(o / 100)}</b></span>`;
      explain(f.calc, [
        ['New units at the old price of 100:', T`\frac{${F(m.value, 0)}}{100} = ${F(u, 2)}\ \text{million}`],
        ['Diluted value tomorrow:', T`\frac{100\cdot ${F(1 + r.value, 4)} + ${F(m.value, 0)}}{1 + ${F(u, 2)}} = ${F(nv, 2)}`],
        ['The cash of the newcomer earns nothing overnight, but receives a share of the rise. The gain comes one-to-one from the other investors. Late trading is illegal; market timing (using stale prices of foreign shares) is a borderline case that funds combat with fees and fair value prices.', null],
      ]);
    }
    upd();
  }

  function vizEtf(root) {
    const f = frame(root, 'How an ETF stays close to its value', 'Value of the basket per ETF share: 50. Demand moves the market price; the authorised participant intervenes.');
    const p = slider(f.ctr, { label: 'Market price of the ETF', min: 48, max: 52, step: 0.05, value: 50.6, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Cost of the exchange per share', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    function upd() {
      const d = p.value - 50, g = Math.abs(d) - k.value, X = linspace(48, 52, 80);
      draw(f.plot, { height: 180, x: { domain: [48, 52], label: 'Market price', format: n0 }, y: { domain: [0, 2.1], label: 'Profit per share', format: n1 }, legend: [{ label: 'arbitrage profit', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, Math.max(0, Math.abs(x - 50) - k.value)]), color: C1, width: 3 }, { type: 'vline', value: 50, color: C4 }, { type: 'points', data: [[p.value, Math.max(0, g)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>${d > 0 ? 'Premium' : d < 0 ? 'Discount' : 'Equality'}: <b>${h1(d / 50)}</b></span><span><b>${g <= 0 ? 'No action: within the cost band' : d > 0 ? 'Buy the basket, create ETF shares, sell them' : 'Buy ETF shares, redeem them for the basket, sell it'}</b></span>`;
      explain(f.calc, [
        ['Profit per share:', T`|${F(p.value, 2)} - 50.00| - ${F(k.value, 2)} = ${F(g, 2)}`],
        ['For a block of 50,000 shares:', T`50{,}000\cdot ${F(Math.max(0, g), 2)} = ${F(50000 * Math.max(0, g), 0)}`],
        ['A closed-end fund does not have this mechanism; its price is frequently 10% or more below the net asset value.', null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'Hedge fund fees', '“2 and 20” with hurdle rate and high-water mark. Three years.');
    const R = [0.25, -0.2, 0.2].map((v, i) => slider(f.ctr, { label: `Gross return in year ${i + 1}`, min: -0.5, max: 0.6, step: 0.01, value: v, format: h0 }, upd));
    const hd = slider(f.ctr, { label: 'Hurdle rate', min: 0, max: 0.1, step: 0.01, value: 0.04, format: p0 }, upd);
    let hwm = true; button(f, 'High-water mark on or off', () => { hwm = !hwm; upd(); });
    function upd() {
      let v = 100, mark = 100, g = 100, tot = 0; const rows = R.map((r, i) => { const s = v, a = v * (1 + r.value), mf = 0.02 * v, b = a - mf, base = (hwm ? Math.max(mark, s) : s) * (1 + hd.value), pf = 0.2 * Math.max(0, b - base); v = b - pf; g *= 1 + r.value; if (v > mark) mark = v; tot += mf + pf; return [`${i + 1}`, n1(s), n1(a), n2(mf), n1(base), n2(pf), n1(v), h1(v / s - 1)]; });
      f.plot.innerHTML = table(['Year', 'Start', 'Before fees', 'Management fee', 'Threshold', 'Incentive fee', 'End', 'Net'], rows, []);
      f.out.innerHTML = `<span>Gross: <b>${n1(g)}</b>, net: <b>${n1(v)}</b></span><span>Fees in total: <b>${n1(tot)}</b></span>`;
      explain(f.calc, [
        ['Year 1:', T`100\cdot ${F(1 + R[0].value, 2)} - 2 = ${F(100 * (1 + R[0].value) - 2, 1)};\quad 0.2\cdot\max(${F(100 * (1 + R[0].value) - 2, 1)} - ${F(100 * (1 + hd.value), 1)},\,0) = ${F(0.2 * Math.max(0, 100 * (1 + R[0].value) - 2 - 100 * (1 + hd.value)), 2)}`],
        ['High-water mark: no incentive fee until the previous peak has been exceeded. A clawback goes further: part of earlier incentive fees flows back after losses.', null],
        ['Convention used here: 2% on the value at the beginning; hurdle on the initial value or the mark. Actual contracts differ.', null],
      ]);
    }
    upd();
  }

  function vizMerge(root) {
    const f = frame(root, 'Merger arbitrage', 'Company A offers for company B. Price of B before the offer 30.');
    const o = slider(f.ctr, { label: 'Offer price', min: 31, max: 60, step: 1, value: 45, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Price of B now', min: 31, max: 60, step: 0.5, value: 41, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Your probability of success', min: 0, max: 1, step: 0.01, value: 0.85, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Months until completion', min: 1, max: 18, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const up = o.value - s.value, dn = 30 - s.value, e = p.value * up + (1 - p.value) * dn, q = (s.value - 30) / (o.value - 30);
      f.plot.innerHTML = bars([{ label: 'Success', off: 50 + Math.min(0, up) * 1.6, w: Math.abs(up) * 1.6, color: up < 0 ? C2 : C1, text: s1(up) }, { label: 'Failure', off: 50 + dn * 1.6, w: Math.abs(dn) * 1.6, color: C2, text: s1(dn) }, { label: 'Expected', off: 50 + Math.min(0, e) * 1.6, w: Math.abs(e) * 1.6, color: e < 0 ? C2 : C4, text: s2(e) }]);
      f.out.innerHTML = `<span>Expected return: <b>${h1(e / s.value)}</b>, annualised about <b>${h1(e / s.value * 12 / t.value)}</b></span><span>Probability implied by the market: <b>${q <= 1 ? p0(q) : 'above 100%: a higher bid is expected'}</b></span>`;
      explain(f.calc, [
        ['Expected profit:', T`${F(p.value, 2)}\cdot ${FP(up, 1)} + ${F(1 - p.value, 2)}\cdot ${FP(dn, 1)} = ${F(e, 2)}`],
        ['Break-even probability:', T`\frac{${F(s.value, 1)} - 30}{${F(o.value, 0)} - 30} = ${P(q, 0)}`],
        ['Many small gains, rare large losses. If payment is in shares of A, these are sold short, so that only the risk of the deal remains.', null],
      ]);
    }
    upd();
  }

  function vizBias(root) {
    const f = frame(root, 'How databases embellish hedge fund returns', '400 simulated funds over 5 years, true average return after fees as chosen.');
    const m = slider(f.ctr, { label: 'True mean return a year', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Scatter of annual returns', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'A fund disappears after a loss of', min: 0.1, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const R = rng(38), all = [], sv = [], bf = []; let dead = 0;
      for (let i = 0; i < 400; i++) { let v = 1, pk = 1, al = true; const o = []; for (let t = 0; t < 5; t++) { const r = m.value + s.value * normal(R); all.push(r); if (!al) continue; o.push(r); v *= 1 + r; pk = Math.max(pk, v); if (v < pk * (1 - x.value)) { al = false; dead++; } } if (al) { sv.push(...o); if (o[0] > 0.05 && o[1] > 0.05) bf.push(...o); } }
      const a = mean(all), b = sv.length ? mean(sv) : 0, c = bf.length ? mean(bf) : 0, k = 100 / Math.max(0.05, a, b, c);
      f.plot.innerHTML = bars([{ label: 'All funds, all years', w: Math.max(0, a) * k, color: MUTED, text: p1(a) }, { label: 'Survivors only', w: Math.max(0, b) * k, color: C2, text: p1(b) }, { label: 'Survivors that began reporting after a good start', w: Math.max(0, c) * k, color: C4, text: p1(c) }]);
      f.out.innerHTML = `<span>Funds that disappeared: <b>${dead}</b> of 400</span><span>Survivorship bias: <b>${h1(b - a)}</b></span><span>With backfill bias: <b>${h1(c - a)}</b></span>`;
      explain(f.calc, [
        ['Difference:', T`${P(b, 1)} - ${P(a, 1)} = ${P(b - a, 1)}\ \text{a year}`],
        ['Reporting is voluntary: successful funds begin and unsuccessful ones stop. Whoever starts late may fill in the good early years afterwards (backfill).', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which hedge fund strategy?', 'Recognise it by the trade.', [
    ['Buys cheap shares and sells expensive ones in the same industry short; net market exposure 20%.', 0, 'Part 3', ''],
    ['Buys bonds of an insolvent airline at 25% of face value and takes part in the restructuring.', 1, 'Part 3', ''],
    ['Buys a convertible bond and sells the share short.', 2, 'Part 3', ''],
    ['Bets on a falling currency and rising interest rates of a country.', 3, 'Part 3', ''],
    ['Buys the target of a takeover offer.', 2, 'Part 3', ''],
    ['Follows price trends in 80 futures markets by computer.', 3, 'Part 3', 'Managed futures.'],
    ['Buys a 29-year and sells a 30-year government bond with great leverage.', 2, 'Part 3', ''],
  ], ['Long-short equity', 'Distressed', 'Arbitrage', 'Macro, managed futures']);

  KT.chapter({
    id: 'frm1fmp/funds', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 3',
    title: 'Fund Management',
    lead: 'Most people do not invest in securities, but in funds. An ordinary mutual fund, an exchange-traded fund and a hedge fund differ in who may invest, when you get your money back, what the manager may do and what the manager earns. And a performance table looks better than it was.',
    tex: T`NAV = \frac{\htmlClass{c-beta}{\text{assets}} - \text{liabilities}}{\htmlClass{c-prem}{\text{units}}}`,
    legend: [['c-beta', 'valued once a day'], ['c-prem', 'number changes with every purchase']],
    story: [
      ['fd-mut', '<path d="M24 20 H96 L88 56 H32 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="44" cy="12" r="6" fill="var(--hero-accent)"/><circle cx="62" cy="8" r="6" fill="var(--hero-accent)"/><circle cx="78" cy="14" r="6" fill="var(--hero-accent)"/><path d="M36 38 H84" stroke="currentColor" stroke-width="4"/>', 'Mutual funds', 'One pot for many'],
      ['fd-etf', '<rect x="14" y="20" width="34" height="26" fill="none" stroke="currentColor" stroke-width="5"/><rect x="74" y="20" width="34" height="26" fill="var(--hero-accent)"/><path d="M50 26 H72 M72 40 H50" stroke="currentColor" stroke-width="4"/>', 'ETFs', 'Exchangeable for the basket'],
      ['fd-hf', '<path d="M10 40 C24 40 24 16 40 16 S56 48 72 48 S90 12 110 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 32 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Hedge funds', 'Few rules, high fees'],
      ['fd-perf', '<rect x="16" y="30" width="16" height="26" fill="currentColor" opacity=".4"/><rect x="42" y="20" width="16" height="36" fill="currentColor" opacity=".7"/><rect x="68" y="8" width="16" height="48" fill="var(--hero-accent)"/><path d="M94 14 L108 28 M108 14 L94 28" stroke="currentColor" stroke-width="4"/>', 'Performance and bias', 'Only survivors tell the tale'],
    ],
    secs: [
      ['fd-theory', '0. Theory', 'Investing together', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Net asset value (NAV)</b><p>Value of the fund’s assets per unit.</p></div>
<div><b>Open-end</b><p>Units are issued and taken back every day.</p></div>
<div><b>Closed-end</b><p>Fixed number of shares, traded on the exchange.</p></div>
<div><b>ETF</b><p>Exchange-traded fund with exchange against the basket of securities.</p></div>
<div><b>Hedge fund</b><p>Lightly regulated fund for wealthy investors; short selling and leverage allowed.</p></div>
<div><b>Hurdle rate</b><p>Return above which an incentive fee is due.</p></div>
<div><b>High-water mark</b><p>Former peak which must first be exceeded.</p></div>
<div><b>Lock-up</b><p>Period during which money cannot be withdrawn.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Dutch merchant Abraham van Ketwich founded a fund in 1774 under the motto “unity creates strength”. The first open-end fund opened in Boston in 1924. The sociologist and journalist Alfred Winslow Jones bought and sold short simultaneously in 1949 and took 20% of the gains: the first hedge fund. In 1993 the first American ETF on the S&amp;P 500 was launched, nicknamed “Spider”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whose risk, whose option?</h3>
<p>In a fund strangers share a pot. Any purchase or sale at a wrong price takes money from the others: this is why the NAV and its timing are important. And whoever gets 20% of profits, but 0% of losses, has an <b>option</b>, the value of which rises with risk.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prices are up to date.</b> With illiquid securities the NAV is an estimate, and early leavers benefit.</p>
<p><b>2. Investors can assess the manager.</b> Hedge funds therefore admit only wealthy or professional investors.</p>
<p><b>3. Databases are representative.</b> They are not.</p>
<p><b>4. Creation and redemption work.</b> In turbulent markets even ETFs may deviate considerably from their value.</p>
</div>`],
      ['fd-mut', '1. Mutual funds', 'One pot for many', T`
<table class="t"><thead><tr><th></th><th>Open-end</th><th>Closed-end</th><th>ETF</th></tr></thead><tbody>
<tr><td>Number of units</td><td>varies daily</td><td>fixed</td><td>varies through creation</td></tr>
<tr><td>Price</td><td>NAV, once a day (4 pm in the USA)</td><td>market price, often below NAV</td><td>market price, close to NAV</td></tr>
<tr><td>Trading during the day, short sale, stop orders</td><td>no</td><td>yes</td><td>yes</td></tr>
<tr><td>Published holdings</td><td>rarely</td><td>rarely</td><td>daily (index ETFs)</td></tr>
</tbody></table>
<p>Costs: front-end load (when buying), back-end load (when selling), and the annual <b>expense ratio</b>. Index funds are cheap; their <b>tracking error</b> shows how well they follow the index.</p>
<viz vizNav>
<p>Other forbidden or harmful practices: <b>market timing</b> (rapid trading on stale prices), <b>front running</b> (the trader buys before a large order of the fund), <b>directed brokerage</b> (orders in return for sales of the fund).</p>`],
      ['fd-etf', '2. ETFs', 'Exchangeable for the basket', T`
<deal det>
<viz vizEtf>`],
      ['fd-hf', '3. Hedge funds', 'Few rules, high fees', T`
<p>Differences from mutual funds: no daily redemption (lock-up, notice period), no daily NAV, hardly any restrictions on leverage and short selling, no obligation to disclose the strategy, incentive fees.</p>
<viz vizFee>
<table class="t"><thead><tr><th>Strategy</th><th>In one sentence</th></tr></thead><tbody>
<tr><td>Long-short equity</td><td>undervalued bought, overvalued sold short; dollar-, beta- or factor-neutral</td></tr>
<tr><td>Dedicated short</td><td>only overvalued shares, sold short</td></tr>
<tr><td>Distressed securities</td><td>bonds of companies in crisis</td></tr>
<tr><td>Merger arbitrage</td><td>profit from the difference between price and offer</td></tr>
<tr><td>Convertible arbitrage</td><td>convertible bought, share sold short according to delta</td></tr>
<tr><td>Fixed income arbitrage</td><td>small price differences between similar bonds, great leverage</td></tr>
<tr><td>Emerging markets</td><td>shares and debt of developing countries</td></tr>
<tr><td>Global macro</td><td>large bets on economic imbalances</td></tr>
<tr><td>Managed futures</td><td>rules, often trend following, in futures</td></tr>
</tbody></table>
<viz vizMerge>
<viz vizCase>
<p>Each strategy in depth: <a href="#/caia1hf/industry">CAIA hedge fund chapters</a>.</p>`],
      ['fd-perf', '4. Performance and bias', 'Only survivors tell the tale', T`
<p>Research since Jensen (1969) shows: the average actively managed fund does not beat the market after costs, and past success hardly predicts future success. Hedge funds outperformed in the 1990s, but since about 2009 have mostly lagged behind a rising share market, with lower volatility.</p>
<viz vizBias>`],
      ['fd-prac', 'In practice', 'Selecting a hedge fund', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">investment committee</span><p>Diversification, crisis protection or return? A 20% net long fund does not replace shares.</p></li>
<li><b>Preselection</b><span class="who">analyst</span><p>Database, mentally deducting two to four percentage points of bias.</p></li>
<li><b>Understand the strategy</b><span class="who">analyst</span><p>Who loses the money that the fund earns?</p></li>
<li><b>Recalculate fees</b><span class="who">analyst</span><p>Hurdle, high-water mark, frequency of settlement.</p></li>
<li><b>Operations</b><span class="who">due diligence</span><p>Independent administrator, known auditor, custody of the securities.</p></li>
<li><b>Liquidity</b><span class="who">risk</span><p>Does the notice period fit the assets of the fund, and our needs?</p></li>
<li><b>References</b><span class="who">due diligence</span><p>Former employees, other investors.</p></li>
<li><b>Monitor</b><span class="who">monthly</span><p>Returns against factor exposure; change of style, growth, departures.</p></li>
</ol>`],
    ],
    deals: {
      det: { w: 740, h: 270, aria: 'Creation and redemption of an ETF', nodes: { F: { x: 100, y: 65, label: 'ETF provider', sub: 'holds the basket', kind: 'bank', w: 130 }, A: { x: 400, y: 65, label: 'Authorised participant', sub: 'large trader', kind: 'me', w: 170 }, M: { x: 400, y: 205, label: 'Stock market', sub: 'single shares', kind: 'mkt', w: 140 }, I: { x: 650, y: 65, label: 'Investors', sub: 'on the exchange', kind: 'mkt', w: 120 } }, edges: [{ from: 'A', to: 'F', label: 'basket', color: 'c1', lane: 1 }, { from: 'F', to: 'A', label: 'ETF shares', color: 'c2', lane: 1 }, { from: 'M', to: 'A', label: 'buys shares', color: 'c1' }, { from: 'A', to: 'I', label: '', color: 'c2' }], caption: 'If the ETF is dearer than its basket, the participant buys the basket, exchanges it for new ETF shares and sells these. If it is cheaper, everything runs in reverse.' },
    },
    viz: { vizNav, vizEtf, vizFee, vizMerge, vizCase, vizBias },
    qa: [
      ['Compare open-end funds, closed-end funds and ETFs.', 'Open-end funds issue and redeem units daily at NAV; the number of units changes. Closed-end funds have a fixed number of shares, which trade on the exchange, often at a discount. ETFs also trade continuously, but large market participants can exchange shares for the basket of securities and vice versa, so that the price stays close to the NAV. ETFs can be sold short and are usually transparent and cheap.', ['daily at NAV', 'discount', 'creation and redemption']],
      ['Explain late trading and market timing. Whom do they harm?', 'Late trading: orders after 4 pm are carried out illegally at the NAV of the same day, although new information is available. Market timing: frequent trading that exploits stale prices, for example of Asian shares, in the NAV; not always illegal but harmful. In both cases the trader gains at the expense of the remaining investors, whose share is diluted. Countermeasures: controls, redemption fees, fair value pricing.', ['after the deadline', 'stale prices', 'dilution']],
      ['Which rules govern the incentive fee of a hedge fund?', 'The fee is usually a management fee of about 2% plus 20% of the gains. The hurdle rate stipulates that gains count only above a minimum return. The high-water mark demands that former losses be recovered first. With a clawback, part of earlier incentive fees is returned after losses. The fee resembles a call option, giving the manager an incentive to take risks; own money in the fund counteracts this.', ['2 and 20', 'hurdle, high-water mark, clawback', 'option character']],
      ['Describe three hedge fund strategies with their main risk.', 'Merger arbitrage: buying the target, possibly short selling the bidder; risk: the deal fails. Convertible arbitrage: convertible long, share short in line with delta; risk: credit and liquidity. Fixed income arbitrage: exploiting small price differences between similar bonds with great leverage; risk: differences widen first and force liquidation, as at LTCM in 1998.', ['deal fails', 'credit, liquidity', 'leverage']],
      ['Which biases distort hedge fund indices?', 'Survivorship bias: failed funds are missing from the database, so averages are too high. Backfill bias: a fund starts reporting after good years, which are entered retroactively. Self-selection: reporting is voluntary. In addition, smoothed prices of illiquid holdings understate volatility and correlation. Studies estimate the distortion at several percentage points a year.', ['survivors', 'backfill', 'voluntary, smoothing']],
    ],
    probs: [
      ['Late order (3 points)', 'Fund 100 million, 1 million units. A late order for 20 million at the old price of 100; prices rise by 2% tomorrow. NAV tomorrow, gain of the trader?', [
        ['NAV', T`$$(102 + 20)/1.2 = 101.67$$`],
        ['Gain', T`$$0.2\cdot 1.67 = 0.33\ \text{million}$$`],
        ['Others', T`$$102 - 101.67 = 0.33\ \text{million lost}$$`]]],
      ['Fee (3 points)', 'Start 100, gross +25%, management fee 2% on the initial value, incentive fee 20% above a hurdle of 4% (after management fee). Final value and net return?', [
        ['Before incentive', T`$$125 - 2 = 123$$`],
        ['Incentive', T`$$0.2(123 - 104) = 3.8$$`],
        ['Net', T`$$119.2:\ +19.2\%$$`]]],
      ['High-water mark (3 points)', 'Continuation: gross −20% in year 2, then +20% in year 3 (2% fee each). Is an incentive fee due in year 3? High-water mark 119.2 plus 4% hurdle.', [
        ['Year 2', T`$$119.2\cdot 0.78 = 92.98$$`],
        ['Year 3', T`$$92.98\cdot 1.18 = 109.7$$`],
        ['Fee', T`$$109.7 \lt 119.2\cdot 1.04:\ \text{none}$$`]]],
      ['Merger arbitrage (3 points)', 'Offer 45, price 41, before 30. Implied probability? Expected return if you believe in 85%?', [
        ['Implied', T`$$11/15 = 73\%$$`],
        ['Expected', T`$$0.85\cdot 4 - 0.15\cdot 11 = 1.75 = 4.3\%$$`]]],
      ['Expected value for the manager (2 points)', 'A fund earns +40% or −30% with 50% each; fee 2 + 20 without hurdle on 100. Expected fee of the manager, expected net return of the investor?', [
        ['Manager', T`$$2 + 0.5\cdot 0.2\cdot 38 = 5.8$$`],
        ['Investor', T`$$5 - 5.8 = -0.8\%$$`]]],
    ],
    mcq: [
      ['The price at which open-end fund units are bought is:', ['the next NAV calculated after the order', 'the NAV of the previous day', 'the market price on the exchange', 'the price at the time of the order'], 0, 'Nobody knows in advance at what price they buy. This prevents trading on old prices.'],
      ['Closed-end funds frequently trade:', ['below their NAV', 'exactly at NAV', 'only once a day', 'without a price'], 0, 'Shares are not redeemed, so price and NAV may drift apart. Costs and illiquid holdings explain most discounts.'],
      ['An ETF trades above the value of its basket. The authorised participant:', ['buys the basket and creates ETF shares', 'redeems ETF shares', 'waits until the evening', 'sells the basket short and buys ETF shares'], 0, 'It buys the cheap and sells the dear version. The additional ETF shares push the price back to its value.'],
      ['Assets 250 million, liabilities 10 million, 8 million units. NAV:', ['30.00', '31.25', '32.50', '24.00'], 0, '(250 − 10)/8 = 30.'],
      ['Orders accepted after 4 pm at today’s NAV are called:', ['late trading', 'front running', 'market timing', 'directed brokerage'], 0, 'News from the evening is traded at the price of the afternoon. This is illegal. Market timing uses stale prices, but before the deadline.'],
      ['A high-water mark ensures that:', ['incentive fees are paid only on new peaks', 'management fees are repaid', 'the fund cannot lose', 'the hurdle rate is zero'], 0, 'Whoever has lost 20% and regained it has not earned anything for investors.'],
      ['Returning part of earlier incentive fees after losses is called:', ['clawback', 'hurdle', 'lock-up', 'load'], 0, 'The high-water mark concerns only future fees, whereas here fees already received are paid back.'],
      ['Buying a convertible bond and selling the share short is:', ['convertible arbitrage', 'merger arbitrage', 'global macro', 'distressed investing'], 0, 'The bond contains a call on the share, and the short sale removes the share risk.'],
      ['Which feature is typical of hedge funds but not of mutual funds?', ['lock-up periods', 'daily NAV', 'daily redemption', 'access for everybody'], 0, 'They need stability of capital for illiquid or leveraged positions. Mutual funds must redeem daily.'],
      ['Survivorship bias makes the average return in a database:', ['too high', 'too low', 'unchanged', 'more volatile'], 0, 'Failed funds no longer report, and their bad results disappear with them.'],
      ['An incentive fee of 20% of gains without participation in losses resembles:', ['a call option held by the manager', 'a put option of the investor', 'a bond', 'a forward contract'], 0, 'The manager gains in the event of success and loses nothing otherwise. The value of this option rises with risk.'],
      ['A front-end load is charged:', ['on purchase', 'on sale', 'annually', 'only on gains'], 0, 'It is deducted from the amount before it is invested. A back-end load is charged on leaving.'],
    ],
    sum: {
      formulas: [['NAV', T`$(A - L)/n$`, 'daily'], ['net return', T`$R - 2\% - 20\%\cdot\max(R - 2\% - h, 0)$`, 'typical'], ['implied probability', T`$\frac{S - S_0}{O - S_0}$`, 'merger arbitrage'], ['dilution', T`$\frac{V(1+r) + m}{n + m/NAV}$`, 'late order']],
      mistakes: [['ETF = open-end fund.', 'Traded continuously, exchange in kind.'], ['Fee on every gain after a loss.', 'Not with a high-water mark.'], ['The index of hedge funds shows what investors earned.', 'Survivors and backfill distort it.'], ['Hedge funds are always hedged.', 'Many are not.']],
      terms: [['load', 'one-off sales charge'], ['authorised participant', 'may create and redeem ETF shares'], ['lock-up', 'withdrawal blocked'], ['clawback', 'return of earlier fees'], ['backfill bias', 'good years entered afterwards']],
      goals: [['Types of funds, NAV', '<a href="#fd-mut">Parts 1</a> and 2, T1'], ['Undesirable trading behaviour', 'Part 1, T2, P1'], ['Hedge funds: differences, strategies', '<a href="#fd-hf">Part 3</a>, T4, P4'], ['Fees, hurdle, high-water mark, clawback', 'Part 3, T3, P2, P3, P5'], ['Performance and biases', '<a href="#fd-perf">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/insurance">Insurance Companies and Pension Plans</a>. Next: <a href="#/frm1fmp/derivatives">Introduction to Derivatives</a>.',
    },
    defs: { NAV: ['Net asset value per unit', ''], n: ['Number of units', ''], h: ['Hurdle rate', ''], S: ['Current price of the target', ''], S0: ['Price before the offer', ''], O: ['Offer price', ''], R: ['Gross return', ''] },
    symbols: [['NAV', 'NAV'], ['n', 'n'], ['h', 'h'], ['S', 'S'], ['S_0', 'S0'], ['O', 'O'], ['R', 'R']],
    terms: [['tracking error', 'Scatter of the difference in return from the index.'], ['front running', 'Trading before a large order known from the job.'], ['expense ratio', 'Annual costs in relation to the fund’s assets.'], ['administrator', 'Independent company that values and books the fund.']],
  });
})();
