/* CFA Level I · Alternative Investments · Reading 76: Alternative Investment Features, Methods, and Structures
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, an } = KT.tools;

  function vizHurdle(root) {
    const f = frame(root, 'How much is the performance fee?', 'The same return, four agreements. Management fee is left out here. All in percent of the investment.');
    const r = slider(f.ctr, { label: 'Return of the fund', min: -0.05, max: 0.3, step: 0.005, value: 0.14, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Hurdle rate', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Performance fee', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const H = h.value, q = p.value, no = x => q * Math.max(0, x), soft = x => x >= H - 1e-12 ? q * Math.max(0, x) : 0, hard = x => q * Math.max(0, x - H), cu = x => x <= H ? 0 : Math.min(x - H, q * x), X = linspace(-0.05, 0.3, 351), S = [['No hurdle', no, MUTED], ['Soft hurdle', soft, C2], ['Hard hurdle', hard, C3], ['Catch-up', cu, C4]];
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.05, 0.3], label: 'Return of the fund', format: p0 }, y: { domain: [0, 0.3 * q * 1.1], label: 'Performance fee', format: p1 }, legend: S.map(([l, , c]) => ({ label: l, color: c })), series: [{ type: 'vline', value: H, color: MUTED }, ...S.map(([, g, c], i) => ({ type: 'line', data: X.map(x => [x, g(x)]), color: c, width: i ? 3 : 2, dash: i ? null : '5 4' })), { type: 'points', data: S.map(([, g]) => [r.value, g(r.value)]), color: C1, r: 5 }] });
      f.out.innerHTML = S.map(([l, g]) => `<span>${l}: <b>${p2(g(r.value))}</b></span>`).join('');
      const x = r.value;
      explain(f.calc, [
        [x >= H ? 'Soft hurdle: it has been reached, so the fee is due on the entire return.' : 'Soft hurdle: not reached, there is no fee.', x >= H ? T`${P(q, 0)}\cdot ${P(x, 1)} = ${P(soft(x), 2)}` : null],
        ['Hard hurdle: the fee is due only on the part above it.', T`${P(q, 0)}\cdot\max(0;\ ${P(x, 1)} - ${P(H, 0)}) = ${P(hard(x), 2)}`],
        [`Catch-up: the first ${p0(H)} goes to investors. Then the manager gets everything until they have ${p0(q)} of the whole. This is reached at:`, T`\frac{${P(H, 0)}}{1 - ${P(q, 0)}} = ${P(H / (1 - q), 1)}`],
        [x <= H ? 'The return has not reached the hurdle.' : x < H / (1 - q) ? 'We are in the catch-up phase:' : 'The catch-up is complete, so the fee is the same as with a soft hurdle:', x <= H ? null : x < H / (1 - q) ? T`${P(x, 1)} - ${P(H, 0)} = ${P(cu(x), 2)}` : T`${P(q, 0)}\cdot ${P(x, 1)} = ${P(cu(x), 2)}`],
      ]);
    }
    upd();
  }

  function vizHwm(root) {
    const f = frame(root, 'High-water mark', 'An investment of 100, four years. Performance fee: 20% of the gain, no management fee.');
    const R = [0.2, -0.15, 0.1, 0.18].map((v, i) => slider(f.ctr, { label: `Return in year ${i + 1}`, min: -0.3, max: 0.4, step: 0.01, value: v, format: p0 }, upd));
    function run(hwm) { let v = 100, m = 100, sum = 0; const V = [100], A = []; R.forEach(r => { const g = v * (1 + r.value), base = hwm ? m : v, fee = 0.2 * Math.max(0, g - base); A.push([v, g, base, fee]); v = g - fee; sum += fee; if (v > m) m = v; V.push(v); }); return { V, A, sum }; }
    function upd() {
      const a = run(true), b = run(false), all = [...a.V, ...b.V], hw = a.A.map(x => x[2]);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 4], label: 'Year', format: n0, ticks: [0, 1, 2, 3, 4] }, y: { domain: [Math.min(...all) - 8, Math.max(...all, ...hw) + 8], label: 'Value after fees', format: n0 }, legend: [{ label: 'with a high-water mark', color: C3 }, { label: 'without', color: C2 }, { label: 'high-water mark', color: C4 }], series: [...hw.map((h, i) => ({ type: 'segment', from: [i, h], to: [i + 1, h], color: C4, width: 2 })), { type: 'line', data: b.V.map((v, i) => [i, v]), color: C2, width: 2.5, dash: '5 4' }, { type: 'line', data: a.V.map((v, i) => [i, v]), color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Fees with it: <b>${n2(a.sum)}</b></span><span>without: <b>${n2(b.sum)}</b></span><span>Saved: <b>${n2(b.sum - a.sum)}</b></span>`;
      explain(f.calc, a.A.map(([v, g, m, fee], i) => [`Year ${i + 1}: value before the fee ${n2(g)}, high-water mark ${n2(m)}. ${fee > 0 ? 'Fee:' : 'It has not been exceeded, so there is no fee.'}`, fee > 0 ? T`20\%\cdot(${F(g)} - ${F(m)}) = ${F(fee)},\qquad ${F(g)} - ${F(fee)} = ${F(g - fee)}` : null]));
    }
    upd();
  }

  function vizFall(root) {
    const f = frame(root, 'American or European waterfall?', 'Two investments of 100 each. The first is sold in year 3, the second in year 6. Carried interest: 20%, no hurdle.');
    const a = slider(f.ctr, { label: 'First is sold for', min: 0, max: 300, step: 10, value: 180, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Second is sold for', min: 0, max: 300, step: 10, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Clawback', min: 0, max: 1, step: 1, value: 0, format: x => ['no', 'yes'][x] }, upd);
    function upd() {
      const g1 = 0.2 * Math.max(0, a.value - 100), g2 = 0.2 * Math.max(0, b.value - 100), eu = 0.2 * Math.max(0, a.value + b.value - 200), am = g1 + g2, back = c.value ? Math.max(0, am - eu) : 0, k = 80 / Math.max(am, eu, 1);
      f.plot.innerHTML = bars([{ label: 'American: after sale 1', w: g1 * k, color: C2, text: n1(g1) }, { label: 'American: after sale 2', off: g1 * k, w: g2 * k, color: C2, text: n1(g2) }, { label: 'Clawback', off: (am - back) * k, w: back * k, color: C4, text: back ? '−' + n1(back) : '0' }, { label: 'American in total', w: (am - back) * k, color: C5, text: n1(am - back) }, { label: 'European in total', w: eu * k, color: C3, text: n1(eu) }]);
      f.out.innerHTML = `<span>Investors get: <b>${n1(a.value + b.value - am + back)}</b> (American), <b>${n1(a.value + b.value - eu)}</b> (European)</span>`;
      explain(f.calc, [
        ['Deal by deal: each sale is judged on its own.', T`20\%\cdot\max(0;\ ${a.value} - 100) + 20\%\cdot\max(0;\ ${b.value} - 100) = ${F(g1, 1)} + ${F(g2, 1)} = ${F(am, 1)}`],
        ['Whole of fund: only the total gain counts, and it is paid only after investors have got back everything.', T`20\%\cdot\max(0;\ ${a.value + b.value} - 200) = ${F(eu, 1)}`],
        [am > eu + 1e-9 ? c.value ? 'With a clawback the manager has to pay back the excess:' : 'Without a clawback the manager keeps the fee received earlier, although the second deal was a loss.' : 'If neither is a loss, the total is the same, but the manager gets it earlier with the American one.', c.value && am > eu ? T`${F(am, 1)} - ${F(eu, 1)} = ${F(back, 1)}` : null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/structures',
    kicker: 'CFA Level I · Alternative Investments · Reading 76',
    title: 'Alternative Investments: Features, Methods and Structures',
    lead: 'Forests, start-ups, motorways, loans to companies in trouble, paintings. What do they have in common? That none of them is a listed share, a bond or cash. They can be bought only through special channels, with a lot of money and patience, and usually someone else manages them in return for high fees. This chapter maps this world, and shows how the manager gets paid.',
    story: [
      ['as-cat', '<path d="M14 54 V32 H40 V54 M54 54 L68 26 L82 54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M92 54 V14 L108 26 V54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Categories', 'Capital, real assets, hedge'],
      ['as-way', '<circle cx="22" cy="32" r="9" fill="var(--hero-accent)"/><path d="M34 32 H60 M34 24 L60 12 M34 40 L60 52" stroke="currentColor" stroke-width="3"/><rect x="64" y="22" width="44" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/>', 'Three ways', 'Fund, co-invest, direct'],
      ['as-gp', '<circle cx="60" cy="16" r="9" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 26 V36 M22 36 H98 M22 36 V44 M60 36 V44 M98 36 V44" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 52 H30 M52 52 H68 M90 52 H106" stroke="currentColor" stroke-width="7"/>', 'Partnership', 'GP and LPs'],
      ['as-fee', '<path d="M16 16 H48 V28 H66 V40 H86 V52 H108" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="56" cy="16" r="6" fill="var(--hero-accent)"/>', 'Fees', 'Hurdle, waterfall, clawback'],
    ],
    secs: [
      ['as-theory', 'Theory', 'Theory: what is alternative about them?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Traditional investment</b><p>Long position in cash, listed shares or bonds.</p></div>
<div><b>General partner (GP)</b><p>The manager. Decides, and is liable for the debts of the fund.</p></div>
<div><b>Limited partner (LP)</b><p>The investor. Provides the money, and can lose only this.</p></div>
<div><b>Committed capital</b><p>What the investor has promised.</p></div>
<div><b>Dry powder</b><p>Promised, but not yet called and invested.</p></div>
<div><b>Management fee</b><p>Paid whatever the result is, typically 1–2%.</p></div>
<div><b>Carried interest</b><p>Performance fee: the manager’s share of the gain, typically 20%.</p></div>
<div><b>Hurdle rate</b><p>Return up to which there is no performance fee.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Whaling ships of the 19th century, sailing from <b>New Bedford</b>, were financed like today’s venture funds. An agent collected money from rich families, chose the captain and the crew, and got a share of the profit. The voyage lasted three or four years, and the money could not be withdrawn meanwhile. A third of the ships brought a loss, a few brought a fortune. Even the word is said to come from the sea: the captain received a part of the cargo he <i>carried</i>, which is why we call it <b>carried interest</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an agreement has to replace the market</h3>
<p>With a listed share the market tells the price every second, and whoever is dissatisfied sells. Here there is no market price, and no way out for years, while the manager knows far more than the investor. This is <b>information asymmetry</b>. So the interests of the two have to be tied together with a contract: performance fee, own money of the manager, hurdle, clawback. Almost everything in this chapter serves this purpose.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation with shares is low.</b> On average, in quiet times. In a crisis it may rise abruptly, just when diversification would be needed.</p>
<p><b>2. Illiquidity pays a premium.</b> Whoever can wait is rewarded. But only if they are really not forced to sell.</p>
<p><b>3. The manager has skill.</b> Differences between good and bad managers are much larger here than with share funds.</p>
<p><b>4. The incentive works in the right direction.</b> A badly designed fee encourages excessive risk: the gain is shared, the loss is not.</p>
</div>`],
      ['as-cat', 'Categories', 'Features and categories', T`
<table class="t"><tr><th>Feature</th><th>Consequence</th></tr>
<tr><td>Special knowledge needed</td><td>the choice of manager decides a lot</td></tr>
<tr><td>Low correlation with shares and bonds</td><td>diversification, but not guaranteed in a crisis</td></tr>
<tr><td>Illiquid assets</td><td>higher expected return, difficult exit</td></tr>
<tr><td>Long horizon, large amounts</td><td>mostly for institutions and wealthy people</td></tr>
<tr><td>Few and uncertain data</td><td>performance is difficult to judge</td></tr></table>
<h3>Three large groups</h3>
<table class="t"><tr><th>Group</th><th>What belongs here?</th></tr>
<tr><td><b>Private capital</b></td><td><b>private equity:</b> leveraged buyout of mature companies, venture capital for young ones; <b>private debt:</b> direct loans, venture debt, debt of companies in distress</td></tr>
<tr><td><b>Real assets</b></td><td><b>real estate, infrastructure</b> (economic: roads, airports, networks; social: schools, hospitals), <b>natural resources</b> (commodities, farmland, timberland), and also art, patents, digital assets</td></tr>
<tr><td><b>Hedge funds</b></td><td>what counts is not what they buy, but how: long and short positions, leverage, derivatives. In spite of the name they do not necessarily hedge</td></tr></table>`],
      ['as-way', 'Three ways', 'Fund investment, co-investment, direct investment', T`
<deal ways>
<table class="t"><tr><th></th><th>Fund</th><th>Co-investment</th><th>Direct</th></tr>
<tr><td>Who decides?</td><td>the manager</td><td>the manager; we may join certain deals</td><td>we do</td></tr>
<tr><td>Fees</td><td>highest</td><td>lower</td><td>none to an outside manager</td></tr>
<tr><td>Knowledge needed</td><td>choosing a manager</td><td>assessing deals quickly</td><td>an entire own team</td></tr>
<tr><td>Diversification</td><td>good</td><td>medium</td><td>weaker</td></tr>
<tr><td>Amount needed</td><td>smallest of the three</td><td>larger</td><td>largest</td></tr>
<tr><td>Typical user</td><td>smaller pension fund</td><td>larger one, learning the trade</td><td>sovereign wealth fund</td></tr></table>
<p>Co-investment is also good for the manager: more capital is available, so larger deals can be done, and the fund remains diversified.</p>`],
      ['as-gp', 'Partnership', 'Limited partnership', T`
<deal lp>
<table class="t"><tr><th>Document, term</th><th>What is it?</th></tr>
<tr><td><b>Limited partnership agreement</b></td><td>the rules of the fund: strategy, fees, distribution</td></tr>
<tr><td><b>Side letter</b></td><td>special terms for one investor</td></tr>
<tr><td><b>Excusal right</b></td><td>the investor may stay out of certain investments</td></tr>
<tr><td><b>Most-favoured-nation clause</b></td><td>if somebody else gets better terms, we get them as well</td></tr>
<tr><td><b>Accredited investor</b></td><td>has enough wealth and knowledge to bear the risk; usually only they may join</td></tr>
<tr><td><b>Master limited partnership (MLP)</b></td><td>a partnership traded on an exchange, mostly in natural resources and real estate</td></tr></table>
<h3>From promise to money</h3>
<ol class="steps">
<li><b>Commitment</b><span class="who">LP</span><p>“I promise 10 million.”</p></li>
<li><b>Capital call</b><span class="who">GP</span><p>As it finds investments, it draws down the money in parts, usually over 3–5 years.</p></li>
<li><b>Dry powder</b><p>What has not been called yet. The LP must have it at hand.</p></li>
<li><b>Distribution</b><p>After the sale of the investments.</p></li>
</ol>`],
      ['as-fee', 'Fees', 'Fee structures', T`
<div class="compare">
<div><b>Management fee</b><p>Hedge fund: on the assets managed (net asset value). <br>Private equity: on <b>committed</b> capital, even if it has not been called. Thus the manager is not encouraged to buy something quickly at any price.</p></div>
<div><b>Performance fee</b><p>A share of the gain, usually above a hurdle, at the end of the year (hedge fund) or after the sale (private equity).</p></div>
</div>
<viz hurdle>
<viz hwm>
<h3>Waterfall: in what order is the money distributed?</h3>
<table class="t"><tr><th></th><th>American (deal by deal)</th><th>European (whole of fund)</th></tr>
<tr><td>When is there carried interest?</td><td>after every successful sale</td><td>only when investors have got back all their capital plus the hurdle</td></tr>
<tr><td>For whom is it better?</td><td>GP</td><td>LP</td></tr>
<tr><td>Danger</td><td>early winners, later losers: too much fee has been paid</td><td>the manager waits long for the money</td></tr>
<tr><td>Remedy</td><td><b>clawback</b>: the excess has to be paid back</td><td>rarely needed</td></tr></table>
<viz fall>`],
      ['as-prac', 'In practice', 'How is it done in practice? A pension fund negotiates', T`
<p>A pension fund would like to commit 50 million to the third fund of “Larch Capital”. The first draft of the agreement arrives.</p>
<ol class="steps">
<li><b>First offer</b><span class="who">GP</span><p>2% management fee on commitment, 20% carried interest, 8% hurdle with full catch-up, American waterfall, no clawback.</p></li>
<li><b>Calculation</b><span class="who">investment committee</span><p>Management fee alone: 1 million a year, 10 million in ten years. This is a fifth of the commitment.</p></li>
<li><b>Counteroffer</b><p>1.6% during the investment period, then on invested capital only; European waterfall.</p></li>
<li><b>Agreement</b><p>1.75%, stepping down after the fifth year; the American waterfall stays, but with a clawback secured on an account.</p></li>
<li><b>Side letter</b><p>Excusal right for tobacco companies, and a most-favoured-nation clause.</p></li>
<li><b>Co-investment</b><p>Right to join deals above 100 million without carried interest.</p></li>
<li><b>Signature and preparation</b><p>The 50 million will be called over four years. Until then it is kept in short-term government securities, so that it is available within ten days.</p></li>
</ol>`],
    ],
    deals: {
      ways: { w: 720, h: 270, aria: 'Three ways of investing', nodes: { I: { x: 95, y: 130, label: 'Investor', sub: 'pension fund', kind: 'me', w: 130 }, F: { x: 360, y: 50, label: 'Fund', sub: 'manager chooses', kind: 'bank', w: 150 }, A: { x: 625, y: 50, label: 'Company A', sub: '', kind: 'mkt', w: 130 }, B: { x: 625, y: 130, label: 'Company B', sub: '', kind: 'mkt', w: 130 }, C: { x: 625, y: 215, label: 'Property C', sub: '', kind: 'mkt', w: 130 } }, edges: [{ from: 'I', to: 'F', label: 'fund investment', color: 'c1' }, { from: 'F', to: 'A', color: 'c1' }, { from: 'F', to: 'B', color: 'c1' }, { from: 'I', to: 'B', label: 'co-investment', color: 'c4', dash: true }, { from: 'I', to: 'C', label: 'direct investment', color: 'c3' }], caption: 'With co-investment we are in company B twice: through the fund, and also directly, with lower fees.' },
      lp: { w: 720, h: 270, aria: 'Limited partnership', nodes: { L: { x: 110, y: 60, label: 'Limited partners', sub: 'money, limited liability', kind: 'mkt', w: 180 }, G: { x: 610, y: 60, label: 'General partner', sub: 'decisions, unlimited liability', kind: 'me', w: 200 }, F: { x: 360, y: 200, label: 'Fund', sub: 'owns the investments', kind: 'bank', w: 160 } }, edges: [{ from: 'L', to: 'F', label: 'capital', color: 'c1' }, { from: 'G', to: 'F', label: 'management', color: 'c4' }, { from: 'L', to: 'G', label: 'fees', color: 'c2', dash: true }], caption: 'Limited partners have no say in decisions. If they did, they could lose their limited liability.' },
    },
    viz: { hurdle: vizHurdle, hwm: vizHwm, fall: vizFall },
    qa: [
      ['What are the typical features of alternative investments, and what follows from them for the investor?', 'They need specialized knowledge, their assets are illiquid, the horizon is long and the amounts are large. Their correlation with traditional investments is low on average. Therefore they may improve diversification and offer an illiquidity premium. On the other hand it is difficult to judge performance, managers know more than investors, fees are high, and in stressed periods correlations may rise.', ['specialized', 'illiquid, long', 'low correlation', 'appraisal difficulties']],
      ['Compare fund investing, co-investing and direct investing.', 'With fund investing a manager selects and manages the assets for a management and a performance fee, the investor has no control, but is diversified and needs less knowledge. In co-investing the investor also has the right to invest directly beside the fund in certain deals, so fees are lower and experience is gained. In direct investing there is no outside manager and no fee to them, and the investor controls everything, but needs expertise, more capital, and is less diversified.', ['who decides', 'fees', 'expertise', 'diversification']],
      ['Describe the roles in a limited partnership.', 'The general partner manages the fund, makes all decisions, and is liable for the debts of the partnership. Limited partners provide the capital, have no say in the management, and may lose only their investment. They commit an amount, which is called over several years. The rules are contained in the limited partnership agreement, individual exceptions in side letters.', ['GP decides', 'LP limited liability', 'commitment and calls', 'agreement and side letters']],
      ['What is the difference between a soft hurdle, a hard hurdle and a catch-up clause?', 'With a soft hurdle, if the return reaches the hurdle, the performance fee is due on the entire gain. With a hard hurdle only on the part above it, which is better for investors. With a catch-up clause investors first receive the hurdle, then the manager gets all further gains until they have their full percentage of the total, after which gains are divided in the usual proportion. If the return is high enough, the result is the same as with a soft hurdle.', ['soft: entire gain', 'hard: only above', 'catch-up: GP first gets all', 'equal to soft at high returns']],
      ['Why is a clawback important with an American waterfall?', 'Because with a deal-by-deal waterfall the manager receives carried interest after every successful sale. If the good investments are sold first, and the losses come later, more has been paid than the agreed percentage of the total gain. The clawback gives investors the right to recover the excess. With a European waterfall this is hardly needed, since the manager gets a share only after investors have got back all their capital and the hurdle.', ['deal by deal', 'early winners', 'recover excess', 'European alternative']],
      ['Why is the management fee of a private equity fund based on committed capital?', 'If it were based on invested capital, the manager would earn more by spending the money quickly, even on weaker investments. With committed capital as the basis there is no such pressure, so they can be selective. The disadvantage for the investor is that they also pay for money that has not been called yet.', ['incentive to rush', 'selectivity', 'pays on uncalled capital']],
    ],
    probs: [
      ['Hurdle rates', 'A fund earns 15%. Hurdle: 6%, performance fee: 20%. How much is the fee with a soft hurdle, a hard hurdle, and with full catch-up?', [
        ['Soft', T`$$20\%\cdot 15\% = 3.0\%$$`],
        ['Hard', T`$$20\%\cdot(15\% - 6\%) = 1.8\%$$`],
        ['Catch-up is complete at', T`$$\frac{6\%}{1 - 0.2} = 7.5\%\ \lt\ 15\%$$`],
        ['So the fee', T`$$1.5\% + 20\%\cdot(15\% - 7.5\%) = 3.0\%$$`]]],
      ['Within the catch-up', 'Same agreement, but the return is only 7%. How much goes to the manager?', [
        ['First 6%', 'To investors.'],
        ['The rest is in the catch-up zone', T`$$7\% - 6\% = 1\%$$`],
        ['Comparison', T`With a soft hurdle: $20\%\cdot 7\% = 1.4\%$. With a hard one: $0.2\%$.`]]],
      ['High-water mark', 'An investment of 80 grows to 100 (year 1), falls to 90 (year 2), then rises to 112 (year 3); all values before the performance fee of the given year, and ignore how the fee paid earlier changes the later values. The fee is 20%. How much is it each year with a high-water mark? How much without?', [
        ['Year 1', T`$$20\%\cdot(100 - 80) = 4$$ The new high-water mark after the fee: 96.`],
        ['Year 2', 'No fee.'],
        ['Year 3 with the mark', T`$$20\%\cdot(112 - 96) = 3.2$$`],
        ['Year 3 without', T`$$20\%\cdot(112 - 90) = 4.4$$`]]],
      ['Waterfall and clawback', 'A fund invests in three companies, 40 million each. They are sold for 100, 45 and 10, in this order. Carried interest is 20%, no hurdle. How much does the GP get with the American waterfall, with the European one, and how much is the clawback?', [
        ['American', T`$$20\%\cdot 60 + 20\%\cdot 5 + 0 = 13$$`],
        ['European', T`$$20\%\cdot(155 - 120) = 7$$`],
        ['Clawback', T`$$13 - 7 = 6$$`]]],
    ],
    mcq: [
      ['Which one is a traditional investment?', ['A long position in listed bonds', 'A stake in a toll road', 'A hedge fund that owns shares'], 0, 'Long-only, publicly traded.'],
      ['The benefit of alternatives in a portfolio comes mainly from:', ['low fees', 'low average correlation with traditional assets', 'daily liquidity'], 1, 'Diversification.'],
      ['Leveraged buyouts belong to:', ['private capital', 'real assets', 'hedge funds'], 0, 'Within it private equity.'],
      ['The right to invest directly alongside a fund in some deals is:', ['fund investing', 'co-investing', 'direct investing'], 1, 'With lower fees.'],
      ['Which method needs the most expertise from the investor?', ['Fund', 'Co-investment', 'Direct'], 2, 'There is no outside manager.'],
      ['Who is liable for the debts of a limited partnership?', ['Limited partners', 'General partner', 'Nobody'], 1, 'LPs lose only what they invested.'],
      ['Dry powder means:', ['losses not yet recognized', 'committed but uncalled capital', 'fees due'], 1, 'Capital waiting to be invested.'],
      ['The management fee of private equity funds is usually based on:', ['committed capital', 'the gain', 'the market price'], 0, 'So there is no incentive to rush.'],
      ['Return 11%, hurdle 7% (hard), performance fee 20%. The fee:', ['0.8%', '1.4%', '2.2%'], 0, '20% · 4%.'],
      ['A high-water mark protects investors from:', ['paying a fee twice on the same gain', 'losses', 'capital calls'], 0, 'Recovery of a loss is not a new gain.'],
      ['Which waterfall is more favourable to limited partners?', ['Deal by deal', 'Whole of fund', 'They are equal'], 1, 'They get back all their capital first.'],
      ['Special terms for a single investor are laid down in:', ['the prospectus', 'a side letter', 'the clawback'], 1, 'For example an excusal right.'],
    ],
    sum: {
      formulas: [
        ['soft hurdle', T`$p\cdot r$ if $r \ge h$, otherwise 0`, ''],
        ['hard hurdle', T`$p\cdot\max(0;\ r - h)$`, ''],
        ['end of the catch-up', T`$\dfrac{h}{1 - p}$`, 'above it the fee is the same as with a soft hurdle'],
        ['with a high-water mark', T`$p\cdot\max(0;\ V - HWM)$`, ''],
        ['clawback', T`$\text{fees paid} - p\cdot\text{total gain}$`, 'if positive'],
      ],
      mistakes: [['Mixing up soft and hard hurdles.', 'Soft: on everything. Hard: only above it.'], ['Thinking hedge funds always hedge.', 'The name refers to the origin.'], ['Calculating the private equity management fee on invested capital.', 'On committed capital.'], ['Thinking the American waterfall favours investors.', 'It favours the manager.']],
      terms: [['GP / LP', 'manager / investor'], ['capital call', 'drawdown of committed capital'], ['dry powder', 'not yet invested'], ['carried interest', 'performance fee of the GP'], ['hurdle rate', 'preferred return'], ['waterfall', 'order of distribution'], ['clawback', 'recovery of excess fees'], ['side letter', 'individual terms']],
      goals: [['Features and categories', '<a href="#as-cat">Part 1</a>, T1'], ['Direct, co-investment, fund', '<a href="#as-way">Part 2</a>, T2'], ['Ownership and compensation structures', '<a href="#as-gp">Part 3</a>, <a href="#as-fee">Part 4</a>, T3, T4, T5, T6, P1, P2, P3, P4']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { p: ['Performance fee', 'As a share of the gain, for example 20%.'], h: ['Hurdle rate', 'Return below which no performance fee is due.'], r: ['Return of the fund', ''], HWM: ['High-water mark', 'Highest value so far after fees.'], V: ['Value before the performance fee', ''] },
    symbols: [['HWM', 'HWM']],
    terms: [['information asymmetry', 'One party knows more than the other.'], ['net asset value', 'Value of the assets minus debts.'], ['illiquidity premium', 'Extra return for not being able to sell at any time.'], ['Leveraged buyout', 'Purchase of a company mostly from borrowed money.'], ['leveraged buyout', 'Purchase of a company mostly from borrowed money.'], ['venture capital', 'Capital for young, unproven companies.'], ['sovereign wealth fund', 'Investment fund owned by a state.'], ['preferred return', 'Another name for the hurdle rate.']],
  });
})();
