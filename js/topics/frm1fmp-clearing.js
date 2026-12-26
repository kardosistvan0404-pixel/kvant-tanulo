/* FRM Part I · Financial Markets and Products · Central Clearing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMulti(root) {
    const f = frame(root, 'Bilateral or multilateral?', 'Three dealers. Values between them (million): A owes B, B owes C, C owes A.');
    const V = [['A owes B', 60], ['B owes C', 90], ['C owes A', 80]].map(([l, v]) => slider(f.ctr, { label: l, min: 0, max: 120, step: 5, value: v, format: n0 }, upd));
    function upd() {
      const [a, b, c] = V.map(s => s.value), N = [c - a, a - b, b - c], bi = a + b + c, mu = N.reduce((u, x) => u + Math.max(0, x), 0);
      f.plot.innerHTML = table(['', 'Claims bilaterally', 'Net against the CCP'], [['A', n0(c), s0(N[0])], ['B', n0(a), s0(N[1])], ['C', n0(b), s0(N[2])], ['Sum of all claims', n0(bi), n0(mu)]], [3]);
      f.out.innerHTML = `<span>Reduction by multilateral netting: <b>${bi ? p0(1 - mu / bi) : '0%'}</b></span>`;
      explain(f.calc, [
        ['Dealer A: receives from C, owes B:', T`${c} - ${a} = ${F(N[0], 0)}`],
        ['The CCP’s own position is always balanced:', T`${N.map(x => FP(x, 0)).join(' + ')} = 0`],
        ['Bilaterally these claims cannot be offset, because each is against a different partner.', null],
      ]);
    }
    upd();
  }

  function vizFrag(root) {
    const f = frame(root, 'When clearing increases exposure', 'Two dealers trade several classes of derivatives with each other and with others. Only one class moves to the CCP. (Average exposure, normally distributed values.)');
    const k = slider(f.ctr, { label: 'Number of classes netted bilaterally', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of dealers', min: 3, max: 40, step: 1, value: 12, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'CCPs clearing the same class', min: 1, max: 4, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const phi = 0.3989, E0 = m => (m - 1) * phi * Math.sqrt(k.value), E1 = m => (m - 1) * phi * Math.sqrt(k.value - 1) + c.value * phi * Math.sqrt((m - 1) / c.value), X = linspace(3, 40, 74), a = E0(n.value), b = E1(n.value); let be = null; for (let m = 3; m <= 40; m++) if (E1(m) < E0(m)) { be = m; break; }
      draw(f.plot, { height: 210, x: { domain: [3, 40], label: 'Dealers', format: n0 }, y: { domain: [0, Math.max(E0(40), E1(40)) * 1.05], label: 'Expected exposure per dealer', format: n0 }, legend: [{ label: 'all bilateral', color: C1 }, { label: 'one class at the CCP', color: C2 }], series: [{ type: 'line', data: X.map(m => [m, E0(m)]), color: C1, width: 3 }, { type: 'line', data: X.map(m => [m, E1(m)]), color: C2, width: 3 }, { type: 'vline', value: n.value, color: C4 }] });
      f.out.innerHTML = `<span>Bilateral: <b>${n1(a)}</b>, with CCP: <b>${n1(b)}</b></span><span>${be ? `Clearing pays from <b>${be}</b> dealers` : 'Clearing does not pay with up to 40 dealers'}</span>`;
      explain(f.calc, [
        ['Bilateral, netted over k classes with each of the N − 1 partners:', T`(N-1)\,0.40\sqrt{k} = ${n.value - 1}\cdot 0.40\cdot ${F(Math.sqrt(k.value), 2)} = ${F(a, 1)}`],
        ['With one CCP for one class:', T`(N-1)\,0.40\sqrt{k-1} + 0.40\sqrt{N-1}${c.value > 1 ? T`\sqrt{${c.value}}` : ''} = ${F(b, 1)}`],
        ['Moving a class to the CCP tears it out of bilateral netting. With few participants or several CCPs, exposure may rise (result of Duffie and Zhu).', null],
      ]);
    }
    upd();
  }

  function vizFall(root) {
    const f = frame(root, 'The default waterfall', 'A member fails; its positions are auctioned at a loss (million). Who pays?');
    const L = slider(f.ctr, { label: 'Loss on closing the positions', min: 0, max: 1000, step: 10, value: 320, format: n0 }, upd);
    const im = slider(f.ctr, { label: 'Initial margin of the defaulter', min: 50, max: 400, step: 10, value: 200, format: n0 }, upd);
    const df = slider(f.ctr, { label: 'Default fund contribution per member (20 members)', min: 2, max: 30, step: 1, value: 15, format: n0 }, upd);
    const eq = slider(f.ctr, { label: 'Own money of the CCP in advance', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const S = [['Initial margin of the defaulter', im.value], ['Its default fund contribution', df.value], ['CCP’s own money (skin in the game)', eq.value], ['Default fund of the others', 19 * df.value], ['Additional calls on members', 19 * df.value], ['Remaining equity, loss allocation, resolution', 1e9]]; let r = L.value; const rows = S.map(([n, c]) => { const u = Math.min(r, c); r -= u; return [n, c > 1e8 ? 'rest' : n0(c), n0(u), n0(r)]; }), last = rows.reduce((u, x, i) => (+x[2].replace(',', '') > 0 ? i : u), -1);
      f.plot.innerHTML = table(['Level', 'Available', 'Used', 'Still open'], rows, last >= 0 ? [last] : []);
      f.out.innerHTML = `<span>Reached level: <b>${last + 1}</b></span><span><b>${last <= 1 ? 'The defaulter pays alone' : last === 2 ? 'The CCP pays too' : last <= 4 ? 'Innocent members pay' : 'The CCP itself is in danger'}</b></span>`;
      explain(f.calc, [
        ['Paid by the defaulter:', T`\min(${L.value},\ ${im.value} + ${df.value}) = ${Math.min(L.value, im.value + df.value)}`],
        ['The order creates incentives: the CCP loses its own money before the innocent members do, so it sets margins carefully.', null],
        ['Further instruments at the end: variation margin gains haircutting (winners receive less) and partial tear-up of contracts.', null],
      ]);
    }
    upd();
  }

  function vizIm(root) {
    const f = frame(root, 'How large must initial margin be?', 'Position of 500 million with the daily volatility chosen. The CCP needs some days to close it out.');
    const s = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Days for closing out', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.95, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    function upd() {
      const im = 500 * s.value * Math.sqrt(h.value) * normInv(c.value), X = linspace(1, 15, 60), g = d => 500 * s.value * Math.sqrt(d) * normInv(c.value);
      draw(f.plot, { height: 190, x: { domain: [1, 15], label: 'Days for closing out', format: n0 }, y: { domain: [0, g(15) * 1.08], label: 'Initial margin (million)', format: n0 }, series: [{ type: 'line', data: X.map(d => [d, g(d)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, im]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Initial margin: <b>${n1(im)}</b> million (${p1(im / 500)})</span><span>If volatility doubles: <b>${n1(2 * im)}</b>, an additional payment of ${n1(im)} in the middle of the crisis</span>`;
      explain(f.calc, [
        ['Margin:', T`500\cdot ${P(s.value, 1)}\cdot\sqrt{${h.value}}\cdot ${F(normInv(c.value), 2)} = ${F(im, 1)}`],
        ['Customary: futures one to two days, cleared OTC contracts five days, bilateral ones ten days at 99%.', null],
        ['The dilemma: margins that follow volatility rise precisely when money is scarce (procyclicality).', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Cleared or bilateral?', 'Which statement fits which world?', [
    ['Losses beyond the defaulter’s margin are shared by all members.', 0, 'Part 2', ''],
    ['Initial margin covers ten days at 99%.', 1, 'Part 4', ''],
    ['Contract with an individual repayment profile for a project.', 1, 'Part 1', 'Not standardisable.'],
    ['Position can be closed with any member, not only with the original partner.', 0, 'Part 3', ''],
    ['Netting across all classes of derivatives with one partner.', 1, 'Part 1', ''],
    ['Default leads to an auction among the remaining members.', 0, 'Part 2', ''],
  ], ['Centrally cleared', 'Bilateral']);

  KT.chapter({
    id: 'frm1fmp/clearing', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 6',
    title: 'Central Clearing',
    lead: 'Instead of trusting a hundred partners, everybody trusts one: the central counterparty steps between buyer and seller. This makes markets calmer, more transparent, and dependent on a few institutions which must never fail. Since 2009 it has been mandatory for standardised OTC derivatives.',
    tex: T`\sum_i \htmlClass{c-beta}{V_i^{member}} = \htmlClass{c-prem}{0}`,
    legend: [['c-beta', 'net value against each member'], ['c-prem', 'the CCP always has a balanced book']],
    story: [
      ['cp-ccp', '<circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><g fill="currentColor"><circle cx="16" cy="32" r="7"/><circle cx="104" cy="32" r="7"/><circle cx="34" cy="9" r="7"/><circle cx="86" cy="9" r="7"/><circle cx="34" cy="55" r="7"/><circle cx="86" cy="55" r="7"/></g><path d="M24 32 H48 M72 32 H96 M39 14 L52 24 M81 14 L68 24 M39 50 L52 40 M81 50 L68 40" stroke="currentColor" stroke-width="3"/>', 'CCP', 'In the middle of everything'],
      ['cp-wf', '<path d="M12 10 H40 V24 H66 V38 H92 V54 H110" fill="none" stroke="currentColor" stroke-width="6"/><path d="M18 14 V58" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="4 4"/>', 'Default waterfall', 'Who pays first?'],
      ['cp-adv', '<path d="M60 10 V54 M36 54 H84 M24 18 H96" stroke="currentColor" stroke-width="5"/><path d="M12 36 L24 18 L36 36 Z" fill="var(--hero-accent)"/><path d="M84 36 L96 18 L108 36 Z" fill="currentColor" opacity=".5"/>', 'Advantages', 'And their price'],
      ['cp-risk', '<path d="M60 6 L112 58 H8 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 24 V42 M60 48 V52" stroke="currentColor" stroke-width="6"/>', 'Risks', 'If the pillar cracks'],
    ],
    secs: [
      ['cp-theory', '0. Theory', 'One partner for everybody', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CCP</b><p>Central counterparty, usually a clearing house.</p></div>
<div><b>Novation</b><p>Replacing one contract by two, each with the CCP.</p></div>
<div><b>Clearing member</b><p>Bank or dealer with direct access to the CCP.</p></div>
<div><b>Client clearing</b><p>Others clear through a member.</p></div>
<div><b>Default fund</b><p>Joint fund of the members for extreme losses.</p></div>
<div><b>Waterfall</b><p>Order in which funds are used.</p></div>
<div><b>Multilateral netting</b><p>Offsetting across all partners.</p></div>
<div><b>Procyclicality</b><p>Requirements rise in bad times.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Coffee dealers in Le Havre founded the first modern clearing house in 1882. In the crash of October 1987 margin calls exceeded anything known, and the Hong Kong Futures Guarantee Corporation had to be rescued. When Lehman fell in 2008, LCH in London closed out Lehman’s swap portfolio of 9 trillion dollars within three weeks, using only a third of the margin deposited. This success became the model for new rules. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: does risk disappear?</h3>
<p>No. A CCP bears no market risk, since every purchase is matched by a sale. It becomes vulnerable only if a member fails: then the book is no longer balanced. Clearing <b>transforms</b> and <b>distributes</b> risk: many small counterparty risks turn into one large, well-secured one.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Contracts are standardised and liquid.</b> Otherwise there is no reliable daily price and no auction.</p>
<p><b>2. Enough members.</b> Losses must be spread and positions taken over.</p>
<p><b>3. Default is independent of prices.</b> If the fall in prices itself causes the default, margins are too small (wrong-way risk).</p>
<p><b>4. The CCP is well managed.</b> It competes with others and must not win customers through low margins.</p>
</div>`],
      ['cp-ccp', '1. CCP', 'In the middle of everything', T`
<deal dnov>
<viz vizMulti>
<viz vizFrag>
<table class="t"><thead><tr><th></th><th>Bilateral</th><th>Central</th></tr></thead><tbody>
<tr><td>Counterparty</td><td>original partner</td><td>CCP</td></tr>
<tr><td>Contracts</td><td>all</td><td>standardised, liquid</td></tr>
<tr><td>Netting</td><td>all products, one partner</td><td>one product class, all partners</td></tr>
<tr><td>Margin</td><td>by contract; for large parties compulsory</td><td>always, set by the CCP</td></tr>
<tr><td>In a default</td><td>everyone for oneself</td><td>coordinated: auction, shared losses</td></tr>
</tbody></table>`],
      ['cp-wf', '2. Default waterfall', 'Who pays first?', T`
<viz vizFall>
<p>Example from practice: in 2018 a single private energy trader at Nasdaq Clearing in Stockholm lost more than the margin and wiped out two thirds of the default fund within a day.</p>`],
      ['cp-adv', '3. Advantages', 'And their price', T`
<table class="t"><thead><tr><th>Advantages</th><th>Disadvantages</th></tr></thead><tbody>
<tr><td>transparency: one institution knows all positions</td><td>moral hazard: members no longer check each other</td></tr>
<tr><td>multilateral netting, less exposure</td><td>adverse selection: those who know more about risk bring the poor contracts to the CCP</td></tr>
<tr><td>loss mutualisation spreads shocks</td><td>bifurcation: hedge and hedged item may be cleared separately</td></tr>
<tr><td>legal and operational efficiency</td><td>procyclical margins</td></tr>
<tr><td>liquidity: easy to close out positions</td><td>costs: margin and default fund tie up money</td></tr>
<tr><td>orderly default management</td><td>concentration in a few institutions</td></tr>
</tbody></table>
<viz vizCase>`],
      ['cp-risk', '4. Risks', 'If the pillar cracks', T`
<viz vizIm>
<table class="t"><thead><tr><th>Risk of the CCP</th><th>Explanation</th></tr></thead><tbody>
<tr><td>Default risk</td><td>several members fail together; auction fails because nobody bids</td></tr>
<tr><td>Model risk</td><td>margins based on wrong volatility or prices</td></tr>
<tr><td>Liquidity risk</td><td>payments are due to the minute, collateral has to be converted into cash</td></tr>
<tr><td>Operational and legal risk</td><td>IT failure, disputes over netting or segregation</td></tr>
<tr><td>Investment and custody risk</td><td>margin money invested is lost</td></tr>
</tbody></table>
<p>For <b>members</b>: loss of default fund contributions, further calls, forced participation in auctions. For <b>non-members</b>: failure of their clearing member; protection depends on whether their margins are held separately and their positions can be transferred. A more detailed treatment in Part II: <a href="#/frm2cr/ccp">Central Clearing</a>.</p>`],
      ['cp-prac', 'In practice', 'A swap is cleared', T`
<ol class="steps">
<li><b>Trade</b><span class="who">two banks</span><p>On a platform, five years, fixed against floating.</p></li>
<li><b>Report</b><span class="who">platform</span><p>To the CCP and to the trade repository.</p></li>
<li><b>Check</b><span class="who">CCP</span><p>Is the contract eligible, are limits sufficient?</p></li>
<li><b>Novation</b><span class="who">CCP</span><p>Two new contracts; the banks no longer have anything to do with one another.</p></li>
<li><b>Initial margin</b><span class="who">members</span><p>For the change in the whole portfolio, not for the single trade.</p></li>
<li><b>Variation margin</b><span class="who">daily</span><p>In cash, often several times a day.</p></li>
<li><b>Compression</b><span class="who">quarterly</span><p>Offsetting swaps disappear.</p></li>
<li><b>Fire drill</b><span class="who">CCP, members</span><p>Default auctions are rehearsed.</p></li>
</ol>`],
    ],
    deals: {
      dnov: { w: 740, h: 270, aria: 'Novation', nodes: { A: { x: 90, y: 65, label: 'Bank A', sub: 'pays fixed', kind: 'mkt', w: 120 }, B: { x: 370, y: 65, label: 'Bank B', sub: 'receives fixed', kind: 'mkt', w: 130 }, A2: { x: 90, y: 205, label: 'Bank A', sub: 'pays fixed', kind: 'mkt', w: 120 }, C: { x: 370, y: 205, label: 'CCP', sub: 'balanced book', kind: 'me', w: 120 }, B2: { x: 650, y: 205, label: 'Bank B', sub: 'receives fixed', kind: 'mkt', w: 120 } }, edges: [{ from: 'A', to: 'B', label: 'one contract', color: 'muted', both: true }, { from: 'A2', to: 'C', label: 'contract 1', color: 'c1', both: true }, { from: 'C', to: 'B2', label: 'contract 2', color: 'c1', both: true }], caption: 'Above: before. Below: after novation. If B fails, A does not notice.' },
    },
    viz: { vizMulti, vizFrag, vizFall, vizCase, vizIm },
    qa: [
      ['Explain novation and multilateral netting.', 'In novation the original contract is replaced by two contracts, one between each party and the CCP; the direct relationship ends. As a result all positions of a member in this product class are with the same partner and can be offset, regardless of with whom they were traded. A chain of claims A to B to C to A thereby shrinks to small net amounts.', ['two contracts', 'same partner', 'net amounts']],
      ['Describe the default waterfall of a CCP.', 'First the variation and initial margin of the defaulter are used, then its contribution to the default fund, then a portion of the CCP’s own funds. Only after this are the default fund contributions of the other members used, followed by additional calls. If this is insufficient, remaining equity, haircuts on gains, tear-up of contracts or a resolution follow. The order encourages care on the part of all.', ['defaulter pays first', 'skin in the game', 'mutualisation']],
      ['Name advantages and disadvantages of central clearing.', 'Advantages: multilateral netting, transparency, spreading of losses, uniform margins, orderly default procedures, better liquidity. Disadvantages: less incentive to monitor partners (moral hazard), CCPs attract badly assessable contracts (adverse selection), separation of cleared and uncleared positions (bifurcation), procyclical margin calls, costs and the concentration of risk.', ['netting, spreading', 'moral hazard, bifurcation', 'procyclicality']],
      ['Why may the introduction of a CCP for one product class increase exposure?', 'Between two dealers all product classes are netted bilaterally. If one class is moved to the CCP, it is no longer available for offsetting there. The gain through multilateral netting within this class must outweigh this loss. This is the case with many participants and one CCP, but not with few participants or several CCPs for the same class.', ['loss of bilateral netting', 'gain multilaterally', 'number of dealers and CCPs']],
      ['Which risks does a CCP face, and which do non-members face?', 'The CCP: simultaneous default of several members, failed auctions, wrong margin models, liquidity squeeze, operational, legal and investment risk. Non-members depend on their clearing member: if it fails, positions have to be transferred to another, and margins must be protected from access by its creditors, for example through segregated accounts. In addition margin calls pass through to them.', ['default, model, liquidity', 'dependence on the member', 'segregation, transfer']],
    ],
    probs: [
      ['Multilateral netting (3 points)', 'A owes B 60, B owes C 90, C owes A 80. Net positions against a CCP, total exposure before and after?', [
        ['Net', T`$$A:\ +20;\quad B:\ -30;\quad C:\ +10$$`],
        ['Exposure', T`$$230 \to 30$$`]]],
      ['Waterfall (3 points)', 'Loss 320; margin 200, contribution 15, own money of the CCP 30, contributions of the others 285. Who pays how much?', [
        ['Defaulter', T`$$215$$`],
        ['CCP', T`$$30$$`],
        ['Others', T`$$75\ \text{(26% of their fund)}$$`.replace('26%', '26\\%')]]],
      ['Initial margin (3 points)', 'Position 500 million, daily volatility 0.8%, 99%. Margin for 5 and for 10 days?', [
        ['5 days', T`$$500\cdot 0.008\cdot 2.236\cdot 2.326 = 20.8$$`],
        ['10 days', T`$$20.8\sqrt 2 = 29.4$$`]]],
      ['Fragmentation (3 points)', '4 dealers, 2 classes, exposure formula 0.4·√ per partner. Bilateral exposure per dealer; with one class at a CCP?', [
        ['Bilateral', T`$$3\cdot 0.4\sqrt 2 = 1.70$$`],
        ['With CCP', T`$$3\cdot 0.4\cdot 1 + 0.4\sqrt 3 = 1.89:\ \text{higher}$$`]]],
      ['Costs (2 points)', 'Initial margin 20.8 million over five years, financing costs 1.5% above the interest received. Annual costs and in basis points of 500 million?', [
        ['Costs', T`$$0.312\ \text{million}$$`],
        ['Relative', T`$$6.2\ \text{basis points}$$`]]],
    ],
    mcq: [
      ['Replacing a contract by two contracts with the CCP is called:', ['novation', 'compression', 'bifurcation', 'segregation'], 0, 'The original contract is dissolved, and the CCP becomes buyer to every seller and seller to every buyer.'],
      ['Which funds are used first after a member’s default?', ['the initial margin of the defaulter', 'the default fund of the others', 'the equity of the CCP', 'taxes'], 0, 'Whoever causes the damage pays first. Only after that come the default fund contribution, the CCP’s equity and the others.'],
      ['A CCP normally has market risk that is:', ['zero, as its book is balanced', 'very high', 'borne by the exchange', 'hedged with options'], 0, 'For every purchase there is an equal sale. Only when a member fails does the CCP hold an open position.'],
      ['Procyclicality of margins means:', ['they rise when markets are under stress', 'they are constant', 'they fall in crises', 'they are paid monthly'], 0, 'Models see higher volatility and demand more money, just when it is scarce.'],
      ['Which contract is best suited to central clearing?', ['a standard five-year interest rate swap', 'an individually structured weather option', 'a swap with a project company', 'an exotic basket option'], 0, 'It is standardised, traded a lot and can be valued daily. The others would be hard to auction after a default.'],
      ['Moral hazard in clearing arises because:', ['members no longer have an incentive to check their partners', 'margins are too high', 'contracts are standardised', 'the CCP is a bank'], 0, 'The CCP stands in between, so it no longer matters who the other side is. The members bear the consequences together.'],
      ['Bilateral netting has the advantage over a CCP that:', ['different product classes can be offset with the same partner', 'all partners are offset', 'losses are shared', 'no contract is needed'], 0, 'A CCP mostly clears only one class. Two banks can offset interest rate swaps against credit derivatives.'],
      ['“Skin in the game” refers to:', ['the CCP’s own money in the waterfall', 'the margin of the clients', 'the salaries of traders', 'the default fund of the members'], 0, 'The CCP should lose as well if its margins were too low. This gives it a reason to be careful.'],
      ['Bilateral initial margin for large market participants is based on:', ['10 days at 99%', '1 day at 95%', '5 days at 99.9%', 'one year at 99.96%'], 0, 'Without a CCP it takes longer to replace a position, so ten days are assumed. For cleared swaps it is usually five.'],
      ['Several CCPs for the same product class:', ['reduce the netting benefit', 'increase the netting benefit', 'have no influence', 'eliminate margins'], 0, 'Contracts are scattered, and what offsets each other at one CCP remains open at two.'],
      ['Non-members of a CCP are primarily exposed to the risk of:', ['their clearing member’s failure', 'contributing to the default fund', 'the auction of positions', 'novation'], 0, 'Clients access the CCP only through a member. If it fails, positions must be transferred to another one.'],
      ['After the crisis, uncleared OTC derivatives are subject to:', ['margin requirements and higher capital charges', 'a general ban', 'no rules', 'clearing at central banks'], 0, 'They remain allowed, but are to be less attractive than standardised contracts that can be cleared.'],
    ],
    sum: {
      formulas: [['net against the CCP', T`$\sum_j V_{ij}$`, 'over all partners j'], ['initial margin', T`$V\sigma\sqrt h\,z$`, '5 days cleared, 10 bilateral'], ['bilateral exposure', T`$(N-1)\,0.4\sqrt k$`, 'k classes'], ['with CCP', T`$(N-1)\,0.4\sqrt{k-1} + 0.4\sqrt{N-1}$`, 'one class cleared']],
      mistakes: [['A CCP abolishes risk.', 'It redistributes and secures it.'], ['The CCP pays first.', 'First the defaulter.'], ['Clearing always reduces exposure.', 'Not with few dealers or many CCPs.'], ['Clients are members.', 'They depend on a member.']],
      terms: [['novation', 'two contracts instead of one'], ['default fund', 'joint reserve'], ['bifurcation', 'separation of cleared and uncleared'], ['segregation', 'separate custody of client money'], ['trade repository', 'register of trades']],
      goals: [['CCP, netting, bilateral against central', '<a href="#cp-ccp">Part 1</a>, T1, T4, P1, P4'], ['Default management', '<a href="#cp-wf">Part 2</a>, T2, P2'], ['Advantages and disadvantages', '<a href="#cp-adv">Part 3</a>, T3'], ['Risks, margin', '<a href="#cp-risk">Part 4</a>, T5, P3, P5'], ['Regulation', 'Part 0, <a href="#/frm1fmp/otc">previous chapter</a>']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/otc">Exchanges and OTC Markets</a>. Next: <a href="#/frm1fmp/futures">Futures Markets</a>.',
    },
    defs: { V: ['Net value of the positions of a member', ''], N: ['Number of dealers', ''], k: ['Number of product classes', ''], s: ['Daily volatility', ''], h: ['Days until closing out', ''], z: ['Quantile of the normal distribution', ''] },
    symbols: [['V_i^{member}', 'V'], ['N', 'N'], ['k', 'k'], [T`\sigma`, 's'], ['h', 'h'], ['z', 'z']],
    terms: [['wrong-way risk', 'The claim grows precisely when the partner becomes weaker.'], ['mutualisation', 'Joint bearing of losses.'], ['tear-up', 'Compulsory termination of contracts at a fixed price.'], ['closed out', 'Ended or replaced by opposite trades.']],
  });
})();
