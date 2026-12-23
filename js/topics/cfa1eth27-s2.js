/* CFA 2027 · Ethics · Standard II: Integrity of Capital Markets
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizSpread(root) {
    const f = frame(root, 'Who pays for the insider?', 'A share is worth 90 or 110 with equal chance. Insiders know which. The market maker does not know who is asking, therefore protects itself with a wider spread.');
    const m = slider(f.ctr, { label: 'Part of orders from insiders', min: 0, max: 0.6, step: 0.01, value: 0.1, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly turnover of ordinary investors, million', min: 10, max: 1000, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const a = 100 + 10 * m.value, b = 100 - 10 * m.value, G = linspace(0, 0.6, 30);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 0.6], label: 'Part of insiders among those trading', format: p0 }, y: { domain: [92, 108], label: 'Price', format: n0 }, legend: [{ label: 'ask price', color: C2 }, { label: 'bid price', color: C1 }], series: [KT.tools.band(G, x => 100 - 10 * x, x => 100 + 10 * x, C4, 0.15), { type: 'line', data: G.map(x => [x, 100 + 10 * x]), color: C2, width: 3 }, { type: 'line', data: G.map(x => [x, 100 - 10 * x]), color: C1, width: 3 }, { type: 'segment', from: [m.value, b], to: [m.value, a], color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Bid: <b>${n1(b)}</b></span><span>Ask: <b>${n1(a)}</b></span><span>Spread: <b>${p1((a - b) / 100)}</b></span><span>Cost to ordinary investors: <b>${n1(g.value * (a - b) / 200)} million</b></span>`;
      explain(f.calc, [
        ['Value of the share if somebody wants to buy: insiders only buy if it is worth 110:', T`100 + 10\cdot ${F(m.value, 2)} = ${F(a, 1)}`],
        ['If somebody wants to sell:', T`100 - 10\cdot ${F(m.value, 2)} = ${F(b, 1)}`],
        ['Half of the spread is paid by everyone on each trade:', T`${g.value}\cdot\frac{${F((a - b) / 2, 1)}}{100} = ${F(g.value * (a - b) / 200, 1)}\text{ million}`],
        ['The insider’s gain is not taken from the market maker, but from pensioners and savers who trade honestly. If there are too many insiders, others leave, and the market dries up.', null],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'How material is it?', 'Three questions decide: how reliable is the source, how large is the effect on the price, and how clear is its direction? The scoring is only a tool for thinking, not an official one.');
    const s = slider(f.ctr, { label: 'Reliability of the source', min: 0, max: 10, step: 1, value: 9, format: v => v <= 2 ? `${v}: taxi driver` : v <= 5 ? `${v}: former employee` : v <= 8 ? `${v}: supplier` : `${v}: finance director` }, upd);
    const e = slider(f.ctr, { label: 'Expected effect on the price', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Clarity of the direction', min: 0, max: 10, step: 1, value: 8, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Public?', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'yes' : 'no' }, upd);
    function upd() {
      const x = s.value / 10 * d.value / 10 * e.value, L = 0.02, big = x >= L, bad = big && !u.value;
      f.plot.innerHTML = bars([{ label: 'Source', w: s.value * 10, color: C1, text: n0(s.value) }, { label: 'Direction', w: d.value * 10, color: C1, text: n0(d.value) }, { label: 'Price effect', w: e.value * 250, color: C1, text: p0(e.value) }, { label: 'Weight together', w: Math.min(100, x * 250), color: bad ? C2 : C3, text: p1(x) }]);
      f.out.innerHTML = `<span>${big ? 'Probably <b>material</b>' : 'Probably <b>not material</b>'}</span><span>${u.value ? '<b>Public</b>: may be used' : '<b>Nonpublic</b>'}</span><span>Decision: <b>${bad ? 'do not trade, compliance' : 'may be used, with a record'}</b></span>`;
      explain(f.calc, [
        ['The effect counts only as much as we may believe it:', T`${F(e.value, 2)}\cdot ${F(s.value / 10, 1)}\cdot ${F(d.value / 10, 1)} = ${P(x, 1)}`],
        ['Would a reasonable investor want to know this before trading? If yes, it is material.', null],
        ['If in doubt, treat it as material. A missed trade costs less than a proceeding.', null],
      ]);
    }
    upd();
  }

  function vizClose(root) {
    const f = frame(root, 'The last ten minutes of the quarter', 'A fund holds 200,000 shares of a small company at 1,000 each. It buys a few more just before the close. The price jumps, and the whole holding is valued at the new price.');
    const n = slider(f.ctr, { label: 'Bought at the close, shares', min: 0, max: 20000, step: 500, value: 8000, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Effect of 1,000 shares on the price', min: 0, max: 0.02, step: 0.0005, value: 0.006, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Fee on the value of the fund', min: 0, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    function upd() {
      const j = k.value * n.value / 1000, V = 200 * (1 + j), g = 200 * j, c = n.value * 1000 * (1 + j / 2) / 1e6, X = [];
      for (let t = 0; t <= 60; t++) X.push([t, 1000 * (t < 50 ? 1 + 0.002 * Math.sin(t / 4) : t < 60 ? 1 + j * (t - 50) / 10 : 1 + j)]);
      for (let t = 61; t <= 90; t++) X.push([t, 1000 * (1 + j * Math.exp(-(t - 60) / 6))]);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 90], label: 'Minutes (close of the quarter at 60)', format: n0, ticks: [0, 15, 30, 45, 60, 75, 90] }, y: { domain: [980, Math.max(1060, 1000 * (1 + j) * 1.01)], label: 'Price', format: n0 }, legend: [{ label: 'price', color: C1 }, { label: 'closing price, valuation', color: C2 }], series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'vline', value: 60, color: C4 }, { type: 'points', data: [[60, 1000 * (1 + j)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>+${p1(j)}</b></span><span>“Profit” on paper: <b>${n1(g)} million</b></span><span>Cost of the shares: <b>${n1(c)} million</b></span><span>Extra yearly fee: <b>${n0(1000 * g * h.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Rise of the price:', T`${F(n.value / 1000, 1)}\cdot ${P(k.value, 2)} = ${P(j, 1)}`],
        ['Reported value of the old holding:', T`200\cdot(1 + ${F(j, 3)}) = ${F(V, 1)}\text{ million}`],
        ['Extra fee, if the higher value remained:', T`${F(g, 1)}\cdot ${P(h.value, 1)} = ${F(1000 * g * h.value, 0)}\text{ thousand}`],
        ['The amount is small, the violation is not: the return in the brochure, the price of new units and the ranking are all false. After the weekend the price returns, but nobody sends a new letter about it.', null],
      ]);
    }
    upd();
  }

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard II: twelve new cases', 'Decide, then read the reason.', [
    ['On a factory visit Judith sees that the car park is empty and the warehouse is full, visible from the street too. Together with public data of suppliers she recommends selling.', 1, 'II(A).', 'Mosaic: what she saw was open to anyone, or not material in itself.'],
    ['At the golf club a finance director says the quarter will be weak. Mark does not sell, but tells his sister: “I would not hold it now.”', 0, 'II(A).', 'Causing others to act is also forbidden.'],
    ['An intern of a ministry reveals tomorrow’s tax change. The trader sells shares of tobacco companies.', 0, 'II(A).', 'It does not matter that the information did not come from a company.'],
    ['An analyst pays an engineer through an expert network to explain how battery production works in general.', 1, 'II(A).', 'Knowledge of the industry may be bought.'],
    ['The engineer continues: “At our plant the new line has been standing still since Tuesday, nobody knows about it yet.” The analyst listens, then sells.', 0, 'II(A).', 'The conversation should have been stopped and compliance notified. The network’s declaration is no excuse.'],
    ['An analyst finds with three months of work that a company’s profit cannot be true. The conclusion would shake the market. They publish it to their clients, and the fund sells.', 1, 'II(A).', 'The conclusion may be material: it was made from public pieces.'],
    ['A rumour that everybody knows is confirmed by the head of the board in the lift. The trader buys.', 0, 'II(A).', 'The confirmation is new, material and nonpublic information.'],
    ['Two brokers buy and sell the same share to each other a hundred times a day, so that it looks lively.', 0, 'II(B).', 'Wash trades: false picture of trading volume.'],
    ['A manager sells losing shares in December for tax reasons.', 1, 'II(B).', 'A real transaction with a legitimate aim.'],
    ['A trader enters large buy orders, cancels them before execution, and sells meanwhile at the higher price.', 0, 'II(B).', 'Spoofing: the order was only there to mislead.'],
    ['A fund sells short, then publishes a detailed report based on facts, disclosing its position.', 1, 'II(B).', 'Allowed. With invented statements it would be manipulation.'],
    ['An exchange pays brokers for trading a new product to increase liquidity, and publishes the programme.', 1, 'II(B).', 'Allowed if disclosed. Without disclosure it would mislead.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s2',
    kicker: 'CFA 2027 · All levels · Ethics · Standard II',
    title: 'Standard II: Integrity of Capital Markets',
    lead: 'A market works if whoever sits down to play believes that the cards are not marked. The second Standard has only two rules: do not trade on what others cannot know, and do not mislead them about price or volume. In this module we look at who pays for the insider, where the border of diligent work lies, and why intent matters more than the effect.',
    story: [
      ['s2-why', '<path d="M12 50 L44 38 L72 42 L108 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 56 H112" stroke="currentColor" stroke-width="3"/><circle cx="72" cy="42" r="7" fill="var(--hero-accent)"/>', 'Why is it forbidden?', 'Who pays for it?'],
      ['s2-mnpi', '<rect x="34" y="28" width="52" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 28 V20 C44 4 76 4 76 20 V28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'II(A) Information', 'Material and nonpublic'],
      ['s2-mos', '<g stroke="currentColor" stroke-width="3" fill="none"><rect x="30" y="8" width="18" height="18"/><rect x="51" y="8" width="18" height="18"/><rect x="72" y="8" width="18" height="18"/><rect x="30" y="29" width="18" height="18"/><rect x="72" y="29" width="18" height="18"/></g><rect x="51" y="29" width="18" height="18" fill="var(--hero-accent)"/>', 'Mosaic, expert network', 'Diligent work is allowed'],
      ['s2-man', '<path d="M8 44 H70 L78 14 H92 L98 42 H112" fill="none" stroke="currentColor" stroke-width="4"/><path d="M85 58 V48" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="85" cy="14" r="6" fill="var(--hero-accent)"/>', 'II(B) Manipulation', 'Intent decides'],
    ],
    secs: [
      ['s2-theory', 'Theory', 'Theory: a fair market is common property', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Material</b><p>Its publication would probably move the price, or a reasonable investor would want to know it.</p></div>
<div><b>Nonpublic</b><p>Not yet available to the market as a whole.</p></div>
<div><b>Mosaic</b><p>Conclusion from many small pieces, harmless one by one.</p></div>
<div><b>Expert network</b><p>Firm that puts investors in touch with experts for a fee.</p></div>
<div><b>Firewall</b><p>Separation of departments so that information does not flow.</p></div>
<div><b>Watch list</b><p>Silent monitoring of trading in certain companies.</p></div>
<div><b>Restricted list</b><p>No own trading or recommendation in these.</p></div>
<div><b>Manipulation</b><p>Distorting price or volume in order to mislead others.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1814 a man in uniform galloped into London with the news that Napoleon was dead. Government bonds jumped; those who had organised the story sold. When the truth came out, eight people were convicted, although no law on stock market manipulation existed yet: the court found that everybody trading that day had been deceived. Insider trading remained legal much longer; in the USA it was seriously prosecuted only from the 1960s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one question for each rule</h3>
<table class="t"><tr><th>Rule</th><th>Question</th></tr>
<tr><td><b>II(A)</b></td><td>Would the other party trade with me if they knew what I know, and have no chance of knowing?</td></tr>
<tr><td><b>II(B)</b></td><td>Do I want to trade, or do I want others to believe something false?</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Materiality is judged with the knowledge of that moment.</b> Afterwards it is easy to see it from the price.</p>
<p><b>2. “Everybody suspects it” is not public.</b> Confirmation of a rumour by an insider is new information.</p>
<p><b>3. Our own trading plan is our own information.</b> But a client’s order is confidential, and may be material (VI(B) and II(A)).</p>
<p><b>4. The effect alone proves nothing.</b> A large honest order also moves the price.</p>
</div>`],
      ['s2-why', 'Why is it forbidden?', 'Who pays for insider trading?', T`
<p>Some say that insiders help prices to be right sooner. This is true, but the price is paid by others: the market maker and small investors have to reckon with the fact that the other party may know more. The more insiders, the wider the spread, the more expensive everybody’s trading, and the fewer take part. The prohibition protects the <b>liquidity</b> of the market.</p>
<viz spread>`],
      ['s2-mnpi', 'II(A) Information', 'II(A) Material nonpublic information', T`
<table class="t"><tr><th></th><th>Public</th><th>Nonpublic</th></tr>
<tr><td><b>Material</b></td><td>may be used</td><td><b>FORBIDDEN</b></td></tr>
<tr><td><b>Not material</b></td><td>may be used</td><td>may be used (mosaic)</td></tr></table>
<p><b>Public</b> after a press release or an official filing. Not public after a closed conference call or a dinner for ten analysts. The prohibition applies to trading <b>and to causing others to trade</b>.</p>
<viz mat>
<h3>If it reaches us anyway</h3>
<ol class="steps">
<li><b>We do not trade, and do not recommend</b></li>
<li><b>Compliance department</b><p>We do not tell our colleagues at the next desk either.</p></li>
<li><b>We ask the issuer to publish it</b></li>
<li><b>Restricted list until then</b></li>
</ol>
<h3>What does a firm do?</h3>
<deal wall>
<p>If the firm stops all own trading at once, that may be a signal as well. This is why a market maker may remain passively present.</p>`],
      ['s2-mos', 'Mosaic, expert network', 'Where is the border of diligent work?', T`
<div class="compare">
<div><h4>Mosaic: allowed</h4><p>Every nonpublic piece is not material in itself. The surplus comes from the analyst’s work. The conclusion may be a surprise.</p></div>
<div><h4>Inside information: forbidden</h4><p>One decisive piece is material and nonpublic. It does not matter how much own work stands beside it.</p></div>
</div>
<p>It has to be <b>documented</b> what followed from what: this is the analyst’s best protection.</p>
<h3>Expert networks</h3>
<table class="t"><tr><th>May be asked</th><th>May not</th></tr>
<tr><td>How does the technology work?</td><td>How many did your company sell this month?</td></tr>
<tr><td>What do customers look at?</td><td>Which supplier will win the tender?</td></tr>
<tr><td>What would an entrant need?</td><td>What did the board decide?</td></tr></table>
<p>The declaration of the network is not an exemption: the analyst has to stop the conversation.</p>`],
      ['s2-man', 'II(B) Manipulation', 'II(B) Market manipulation', T`
<table class="t"><tr><th>Type</th><th>Examples</th></tr>
<tr><td><b>Transaction-based</b></td><td>wash trades, purchases near the close, cornering a commodity to dictate on the futures market, cancelled fake orders (spoofing)</td></tr>
<tr><td><b>Information-based</b></td><td>false news, exaggerated report and then selling (“pump and dump”)</td></tr></table>
<h3>The decisive question: intent</h3>
<table class="t"><tr><th>Act</th><th>Allowed?</th></tr>
<tr><td>large purchase that raises the price, because the manager wants to hold the share</td><td>yes</td></tr>
<tr><td>the same so that the quarterly closing price looks better</td><td>no</td></tr>
<tr><td>realising a loss for tax reasons</td><td>yes</td></tr>
<tr><td>arbitrage between two markets</td><td>yes</td></tr></table>
<viz close>
<viz cases>`],
      ['s2-prac', 'In practice', 'How is it done in practice? A sentence too many', T`
<ol class="steps">
<li><b>10:00</b><span class="who">analyst</span><p>Talks to the sales manager of a chip maker about trends in the industry.</p></li>
<li><b>10:20</b><span class="who">sales manager</span><p>“Between us: our largest customer halved its orders yesterday.”</p></li>
<li><b>10:21</b><p>“Please do not go on. I must report this.” Ends the call, writes down the time and the sentence.</p></li>
<li><b>10:30</b><span class="who">compliance</span><p>Puts the share on the restricted list. The reason is known only to three people.</p></li>
<li><b>11:00</b><p>Lawyers ask the chip maker to publish it.</p></li>
<li><b>In two days</b><p>Press release. The share falls by 14%.</p></li>
<li><b>Afterwards</b><p>The fund lost on it as well. “It hurts,” says the portfolio manager, “but we may work tomorrow too.”</p></li>
</ol>`],
    ],
    deals: {
      wall: { w: 740, h: 300, aria: 'Firewall between departments', nodes: { B: { x: 120, y: 70, label: 'Investment bank', sub: 'knows about the takeover', kind: 'bank', w: 180 }, C: { x: 370, y: 215, label: 'Compliance', sub: 'watch and restricted lists', kind: 'me', w: 190 }, T: { x: 620, y: 70, label: 'Trading, research', sub: 'must not know', kind: 'mkt', w: 180 } }, edges: [{ from: 'B', to: 'T', label: 'FORBIDDEN', color: 'c2', dash: true }, { from: 'B', to: 'C', label: 'report', color: 'c1' }, { from: 'C', to: 'T', label: 'only: “restricted”', color: 'c4' }], caption: 'The trader learns that a share may not be traded, but not why. In addition: control of employees’ own trades.' },
    },
    viz: { spread: vizSpread, mat: vizMat, close: vizClose, cases: vizCases },
    qa: [
      ['What is the difference between a mosaic and insider trading?', 'Not how valuable the final conclusion is, but what it was made of. In a mosaic every nonpublic piece is not material in itself, and the surplus comes from the analyst’s work. If even one decisive piece is material and nonpublic, the conclusion may not be used, however much own work there is beside it.', ['the ingredients count', 'conclusion may be material', 'one decisive piece is enough']],
      ['How do you decide whether information is material?', 'I ask whether a reasonable investor would want to know it before deciding, and whether its publication would move the price. I consider the reliability of the source, the size of the expected effect, and how clear its direction is. The less certain the effect, the less material it is. In doubt I treat it as material and turn to compliance.', ['reasonable investor', 'source, size, direction', 'in doubt: material']],
      ['Why does intent decide in the case of manipulation?', 'Every large transaction moves the price, so effect alone cannot be a measure: that would forbid honest trading too. Manipulation is when the aim of the transaction or statement is to mislead others about price or volume. Intent can be inferred from circumstances: timing at the close, illiquid share, small amounts, immediate resale, cancelled orders.', ['effect is not enough', 'aim to mislead', 'signs of intent']],
      ['Why is the prohibition good for the whole market, if insiders make prices more accurate?', 'The accuracy gained is small and short-lived, but the cost is lasting: market makers widen the spread, savers trade with a loss against better informed ones, and withdraw. Liquidity falls, the cost of capital rises. In addition insiders would be interested in delaying news, instead of publishing it quickly.', ['wider spread', 'withdrawal, cost of capital', 'delayed news']],
      ['What are the elements of a good firm-level procedure?', 'Firewall between departments, one place where information passes through (compliance), watch and restricted lists, control of employees’ own trades, training, documentation. The two lists have different aims: the watch list is silent monitoring, the restricted list a prohibition. In small firms the same principles apply in a simpler form.', ['firewall', 'watch vs restricted', 'own trades']],
    ],
    probs: [
      ['Spread and insiders', 'The share is worth 90 or 110 with equal chance. 10% of orders come from insiders. Bid and ask? What does this cost ordinary investors who trade 200 million a year?', [
        ['Ask', T`$$100 + 10\cdot 0.1 = 101$$`],
        ['Bid', T`$$100 - 10\cdot 0.1 = 99$$`],
        ['Cost', T`$$200\cdot 1\% = 2\text{ million a year}$$`]]],
      ['Closing price', 'A fund holds 200,000 shares at 1,000. Buying 8,000 more at the close raises the price by 5%. How much “profit” appears? What do the shares cost? Extra fee at 1.5%?', [
        ['Value', T`$$200\to 210\text{ million}$$ 10 million on paper.`],
        ['Cost', T`$$8000\cdot 1025 = 8.2\text{ million}$$`],
        ['Fee', T`$$10\cdot 1.5\% = 150\text{ thousand}$$ Small, but the return shown is false: II(B), III(D), I(C).`]]],
      ['He had recommended selling before', 'Mark published a documented sell recommendation last week. Today an insider tells him that results will be bad. May he sell the rest?', [
        ['Before', 'The earlier recommendation is his own work, it remains valid.'],
        ['Now', 'He possesses material nonpublic information. Further steps need a decision of compliance.'],
        ['Evidence', 'The date and the documentation of the earlier analysis protect him.']]],
      ['Closed call', 'A company tells ten analysts on a closed call that it lowers its profit forecast. What should they do?', [
        ['Is it public?', 'No: the market as a whole has not learned it.'],
        ['Material?', 'Yes.'],
        ['What to do', 'Do not trade, notify compliance, ask the company to publish it.']]],
      ['Supplier', 'An analyst regularly talks to a supplier. It mentions that a car maker’s order has fallen by half. Mosaic or not?', [
        ['Source', 'Reliable: it sees the orders itself.'],
        ['Effect', 'Large and clear.'],
        ['Judgement', 'Probably material and nonpublic: not a piece of a mosaic, but the picture itself.']]],
    ],
    mcq: [
      ['A new profit range is announced on a closed call for ten analysts. This is:', ['public', 'nonpublic', 'not material'], 1, 'Ten analysts are not the market. Information is public only once it has been made available to investors in general, for example through a press release.'],
      ['What proves manipulation the most?', ['effect on the price', 'intent', 'large volume'], 1, 'Large orders also move prices without any bad purpose. Manipulation is distinguished by the intention to mislead others through price or volume.'],
      ['A supplier says the order has fallen by half. What to do?', ['sell', 'compliance', 'use it as a mosaic'], 1, 'Probably material.'],
      ['Mosaic theory allows the use of:', ['material nonpublic information', 'nonmaterial nonpublic information', 'only public information'], 1, 'Together with public pieces.'],
      ['The more insiders, the spread is:', ['wider', 'narrower', 'unchanged'], 0, 'The market maker protects itself.'],
      ['On the watch list there are companies:', ['whose trading is silently monitored', 'which may not be traded', 'which are recommended'], 0, 'A watch list is known only to compliance, which uses it to monitor trading without giving anything away. A restricted list openly blocks trading.'],
      ['Which is allowed?', ['a wash trade', 'a tax-motivated sale', 'spoofing'], 1, 'The sale realises a real loss and transfers real risk, so nobody is deceived. Wash trades and spoofing create a false picture of trading.'],
      ['An insider tells you something material. You do not trade, but tell a friend, who does. You:', ['violated II(A)', 'did not violate it', 'violated only III(E)'], 0, 'Causing others to act.'],
      ['The confirmation of a widespread rumour by the finance director is:', ['public', 'material nonpublic information', 'a mosaic'], 1, 'As long as it is a rumour, nobody knows whether it is true. Confirmation by the finance director removes the doubt, is important for the price and is not yet public.'],
      ['“Pump and dump” is:', ['transaction-based', 'information-based manipulation', 'arbitrage'], 1, 'False or exaggerated statements.'],
      ['The first step when we receive material nonpublic information:', ['trade quickly', 'do not trade and notify compliance', 'tell the clients'], 1, 'Trading is forbidden until the information is public. Compliance can then arrange disclosure, or place the company on a restricted list.'],
      ['A fund buys a large block for long-term holding, and the price rises by 6%. This is:', ['II(B)', 'II(A)', 'not a violation'], 2, 'No intent to mislead.'],
    ],
    sum: {
      formTitle: 'Which question when?',
      formHead: ['Question', 'If yes', 'Rule'],
      formulas: [['Would a reasonable investor want to know it?', 'Material', 'II(A)'], ['Has the whole market learned it?', 'Public, may be used', 'II(A)'], ['Is every nonpublic piece unimportant in itself?', 'Mosaic, may be used', 'II(A)'], ['Is the aim to mislead others?', 'Manipulation', 'II(B)'], ['Is it a real transaction with a legitimate aim?', 'Allowed, even if the price moves', 'II(B)']],
      mistakes: [['Ten analysts know it = public.', 'The market as a whole counts.'], ['Large price effect = manipulation.', 'Intent decides.'], ['“I did not trade, only told them.”', 'Also forbidden.'], ['The expert network checked it.', 'The responsibility is ours.']],
      terms: [['material nonpublic information', 'would move the price, and is not known yet'], ['mosaic theory', 'conclusion from unimportant pieces'], ['market manipulation', 'misleading others on price or volume'], ['firewall', 'separation of departments'], ['watch / restricted list', 'monitoring / prohibition']],
      goals: [['Applying the Standard to cases', '<a href="#s2-man">Case collection</a>, P1–P5'], ['Recommending procedures', '<a href="#s2-mnpi">Part 2</a>, <a href="#s2-prac">In practice</a>, T5'], ['Complying and violating conduct', '<a href="#s2-mos">Part 3</a>, <a href="#s2-man">Part 4</a>, T1–T3']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide1">Guidance for Standards I to III</a>. Next: <a href="#/cfa1eth27/s3">Standard III</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['market maker', 'Trader who continuously quotes prices for buying and selling.'], ['liquidity', 'How easily one can trade without moving the price.'], ['spoofing', 'Entering orders only to mislead, then cancelling them.'], ['wash trades', 'Trades without a real change of owner.'], ['cornering', 'Buying up most of the supply in order to dictate the price.'], ['arbitrage', 'Profit from different prices of the same thing.'], ['press release', 'Announcement of a company to the public.']],
  });
})();
