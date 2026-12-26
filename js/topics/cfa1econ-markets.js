/* CFA Level I · Economics · Reading 12: The Firm and Market Structures
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, n3, big, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, band, root } = KT.tools;
  const L = (f, a, b, n = 160) => linspace(a, b, n).map(x => [x, f(x)]);

  const AVC = q => 20 - 1.2 * q + 0.04 * q * q, ATC = q => AVC(q) + 160 / q, MC = q => 20 - 2.4 * q + 0.12 * q * q;
  function vizShut(root_) {
    const f = frame(root_, 'Stay open or close? The price decides', 'A small producer under perfect competition. Fixed cost 160 per day. The slider sets the market price.');
    const p = slider(f.ctr, { label: 'Market price', min: 6, max: 34, step: 0.5, value: 16, format: n1 }, upd);
    function upd() {
      const Pm = p.value, open = Pm >= 11, disc = 5.76 - 0.48 * (20 - Pm), q = disc > 0 ? (2.4 + Math.sqrt(disc)) / 0.24 : 0, prof = (Pm - ATC(q)) * q, s = [{ type: 'line', data: L(ATC, 5, 30), color: C1, width: 2.5, name: 'Average total cost' }, { type: 'line', data: L(AVC, 1, 30), color: C5, width: 2.5, name: 'Average variable cost' }, { type: 'line', data: L(MC, 1, 27), color: C3, width: 2.5, name: 'Marginal cost' }, { type: 'hline', value: Pm, color: C4, width: 2.5, dash: '8 4' }];
      if (open && Math.abs(prof) > 1) s.unshift(band([0, q], () => Math.min(Pm, ATC(q)), () => Math.max(Pm, ATC(q)), prof > 0 ? C3 : C2, 0.22));
      s.push({ type: 'points', data: [[20, 20]], color: C1, r: 6, name: 'Breakeven' }, { type: 'points', data: [[15, 11]], color: C5, r: 6, name: 'Shutdown' }); if (open) s.push({ type: 'points', data: [[q, Pm]], color: C4, r: 8, name: 'Chosen output' });
      draw(f.plot, { height: 350, autoFit: false, x: { domain: [0, 30], label: 'Output per day', format: an, ticks: 7 }, y: { domain: [0, 40], label: 'Price and cost per unit', format: an }, legend: [{ label: 'Average total cost', color: C1 }, { label: 'Average variable cost', color: C5 }, { label: 'Marginal cost', color: C3 }, { label: 'Price = marginal revenue', color: C4 }], series: s });
      f.out.innerHTML = `<span>Best output: <b>${open ? n1(q) : '0'}</b></span><span>Economic profit: <b>${open ? n1(prof) : '−160.0'}</b></span><span><b>${Pm > 20 ? 'Profit' : Pm === 20 ? 'Breakeven' : open ? 'Stay open in the short run, leave in the long run' : 'Shut down at once'}</b></span>`;
      explain(f.calc, open ? [
        ['The firm produces as long as one more unit brings in at least what it costs. Price equals marginal cost at:', T`q = ${F(q, 1)}`],
        ['Cost per unit at this output:', T`\text{ATC} = ${F(ATC(q))}, \qquad \text{AVC} = ${F(AVC(q))}`],
        ['Economic profit:', T`(${F(Pm, 1)} - ${F(ATC(q))})\cdot ${F(q, 1)} = ${F(prof, 1)}`],
        [prof > 0.5 ? 'The profit attracts new firms. Supply grows, and the price falls towards 20.' : prof > -0.5 ? 'All costs are covered, including the normal return on capital. Economic profit is zero.' : 'If it closed, it would still lose the fixed cost of 160. Staying open loses less, because the price covers the variable cost and a part of the fixed cost.', null],
      ] : [
        ['Even at the best output the price does not cover the average variable cost, whose minimum is 11:', T`${F(Pm, 1)} < 11`],
        ['With every unit sold the firm would lose more than by closing. It shuts down and loses only the fixed cost:', T`-160`],
      ]);
    }
    upd();
  }

  const LR = x => 30 + (x < 40 ? 0.012 * (x - 40) ** 2 : x > 60 ? 0.012 * (x - 60) ** 2 : 0), LRd = x => x < 40 ? 0.024 * (x - 40) : x > 60 ? 0.024 * (x - 60) : 0;
  function vizScale(root_) {
    const f = frame(root_, 'How big should the plant be?', 'Blue: the lowest possible average cost if the size can be chosen freely. Pink: the cost curve of the plant you have built.');
    const s = slider(f.ctr, { label: 'Plant size', min: 10, max: 95, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const S = s.value, sr = q => LR(S) + LRd(S) * (q - S) + 0.045 * (q - S) ** 2, a = Math.max(2, S - 22), b = Math.min(100, S + 22);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 100], label: 'Output (thousand)', format: an, ticks: 10 }, y: { domain: [20, 65], label: 'Average total cost', format: an }, legend: [{ label: 'Long-run average total cost', color: C1 }, { label: 'Short-run curve of this plant', color: C2 }], series: [band([40, 60], () => 20, () => 65, C3, 0.08), { type: 'line', data: L(LR, 2, 100), color: C1, width: 3, name: 'Long run' }, { type: 'line', data: L(sr, a, b), color: C2, width: 2.5, name: 'This plant' }, { type: 'points', data: [[S, LR(S)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Average cost: <b>${n1(LR(S))}</b></span><span><b>${S < 40 ? 'Economies of scale' : S > 60 ? 'Diseconomies of scale' : 'Constant returns to scale'}</b></span>`;
      const g = S * 1.1, e = LR(g);
      explain(f.calc, [
        ['What happens to the average cost if the plant becomes 10% larger?', T`${F(LR(S))} \;\to\; ${F(e)}`],
        [S < 40 ? 'It falls: specialization, mass production, better machines, cheaper purchasing. It is worth growing.' : S > 60 ? 'It rises: slow decisions, bureaucracy, poor motivation. It is better to become smaller or to split.' : 'It hardly changes. In the green band the size makes no difference. Its beginning, 40, is the minimum efficient scale.', null],
      ]);
    }
    upd();
  }

  function vizMono(root_) {
    const f = frame(root_, 'Monopolistic competition: profit attracts rivals', 'One bakery among many. Every new competitor takes away customers, so the demand curve shifts to the left.');
    const n = slider(f.ctr, { label: 'New competitors', min: 0, max: 20, step: 1, value: 0, format: n0 }, upd);
    const mc = q => 4 + 2 * q, atc = q => 100 / q + 4 + q;
    function upd() {
      const A = 60 - 0.8 * n.value, q = (A - 4) / 8, Pr = A - 3 * q, c = atc(q), pr = (Pr - c) * q;
      draw(f.plot, { height: 340, autoFit: false, x: { domain: [0, 16], label: 'Output', format: an, ticks: 8 }, y: { domain: [0, 62], label: 'Price and cost', format: an }, legend: [{ label: 'Demand', color: C1 }, { label: 'Marginal revenue', color: C5 }, { label: 'Marginal cost', color: C3 }, { label: 'Average total cost', color: C2 }],
        series: [...(Math.abs(pr) > 0.5 ? [band([0, q], () => Math.min(Pr, c), () => Math.max(Pr, c), pr > 0 ? C3 : C2, 0.22)] : []), { type: 'line', data: [[0, A], [A / 3, 0]], color: C1, width: 2.5, name: 'Demand' }, { type: 'line', data: [[0, A], [A / 6, 0]], color: C5, width: 2, name: 'Marginal revenue' }, { type: 'line', data: L(mc, 0, 16), color: C3, width: 2.5, name: 'Marginal cost' }, { type: 'line', data: L(atc, 1.6, 16), color: C2, width: 2.5, name: 'Average total cost' }, { type: 'segment', from: [q, 0], to: [q, Pr], color: MUTED, dash: '4 4' }, { type: 'points', data: [[q, Pr]], color: C4, r: 7, name: 'Chosen price' }, { type: 'points', data: [[10, 24]], color: C2, r: 5, name: 'Lowest average cost' }] });
      f.out.innerHTML = `<span>Output: <b>${n2(q)}</b></span><span>Price: <b>${n1(Pr)}</b></span><span>Average cost: <b>${n1(c)}</b></span><span>Economic profit: <b>${n1(pr)}</b></span>`;
      explain(f.calc, [
        ['The bakery’s demand curve and the marginal revenue, which falls twice as fast:', T`P = ${F(A, 1)} - 3q, \qquad \text{MR} = ${F(A, 1)} - 6q`],
        ['The best output, where marginal revenue equals marginal cost:', T`${F(A, 1)} - 6q = 4 + 2q \;\Rightarrow\; q = ${F(q)}`],
        ['The price is read from the demand curve:', T`P = ${F(A, 1)} - 3\cdot ${F(q)} = ${F(Pr)}`],
        ['Economic profit:', T`(${F(Pr)} - ${F(c)})\cdot ${F(q)} = ${F(pr, 1)}`],
        [n.value === 20 ? 'Long-run equilibrium: price 29 = average cost 29, so no more rivals come. Output is only 5, although the average cost would be lowest (24) at 10. This is excess capacity.' : 'There is still a profit, so more bakeries will open.', null],
      ]);
    }
    upd();
  }

  function vizKink(root_) {
    const f = frame(root_, 'The kinked demand curve: why does the price not move?', 'The market price is 50. If we raise our price, the rivals do not follow. If we lower it, they do.');
    const c = slider(f.ctr, { label: 'Marginal cost', min: 0, max: 48, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const M = c.value, up = M > 38, q = up ? (62 - M) / 0.4 : 60, Pr = up ? 62 - 0.2 * q : 50;
      draw(f.plot, { height: 340, autoFit: false, x: { domain: [0, 100], label: 'Output', format: an, ticks: 10 }, y: { domain: [-15, 70], label: 'Price and marginal cost', format: an }, legend: [{ label: 'Demand', color: C1 }, { label: 'Marginal revenue', color: C5 }, { label: 'Marginal cost', color: C3 }],
        series: [{ type: 'line', data: [[0, 62], [60, 50], [100, 10]], color: C1, width: 3, hover: false }, { type: 'line', data: [[0, 62], [60, 38]], color: C5, width: 2.5, hover: false }, { type: 'line', data: [[60, -10], [62.5, -15]], color: C5, width: 2.5, hover: false }, { type: 'segment', from: [60, 38], to: [60, -10], color: C5, dash: '4 4', width: 2 }, { type: 'hline', value: M, color: C3, width: 2.5, dash: '0' }, { type: 'points', data: [[q, Pr]], color: C4, r: 8, name: 'Best choice' }] });
      f.out.innerHTML = `<span>Best price: <b>${n1(Pr)}</b></span><span>Best output: <b>${n0(q)}</b></span>`;
      explain(f.calc, [
        ['Above 50 the demand is flat (elastic), below it is steep. So marginal revenue jumps at an output of 60:', T`38 \;\to\; -10`],
        [up ? 'Marginal cost is above 38, so it cuts the upper part of the marginal revenue curve, and the price rises:' : 'Marginal cost passes through the gap, so the best choice is the kink:', up ? T`62 - 0.4q = ${M} \;\Rightarrow\; q = ${F(q, 1)}, \quad P = ${F(Pr, 1)}` : T`-10 < ${M} < 38 \;\Rightarrow\; q = 60, \quad P = 50`],
        ['The cost may change a great deal without any change in price. The model explains why prices are rigid, but not how the price of 50 came about in the first place. This is its weak point.', null],
      ]);
    }
    upd();
  }

  function vizCour(root_) {
    const f = frame(root_, 'From monopoly to competition', 'Market demand P = 100 − Q, marginal cost 10. The firms choose their output at the same time (Cournot).');
    const n = slider(f.ctr, { label: 'Number of firms', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    const pr = k => (100 + 10 * k) / (k + 1);
    function upd() {
      const N = n.value, q = 90 / (N + 1), Pm = pr(N), pi = q * q;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 21], label: 'Number of firms', format: an, ticks: [1, 5, 10, 15, 20] }, y: { domain: [0, 62], label: 'Market price', format: an }, legend: [{ label: 'Cournot price', color: C1 }, { label: 'Price under perfect collusion', color: C2 }, { label: 'Price under perfect competition', color: C3 }], series: [{ type: 'hline', value: 55, color: C2, width: 2 }, { type: 'hline', value: 10, color: C3, width: 2 }, { type: 'line', data: linspace(1, 20, 19).map(k => [k, pr(k)]), color: C1, width: 2.5 }, { type: 'points', data: linspace(1, 20, 19).map(k => [k, pr(k)]), color: C1, r: 4 }, { type: 'points', data: [[N, Pm]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Output of one firm: <b>${n1(q)}</b></span><span>Market price: <b>${n1(Pm)}</b></span><span>Profit of one firm: <b>${n0(pi)}</b></span><span>All firms: <b>${n0(pi * N)}</b></span>`;
      explain(f.calc, [
        ['Each firm takes the output of the others as given. In equilibrium everyone produces the same amount:', T`q = \frac{100 - 10}{${N} + 1} = ${F(q)}`],
        ['The market price:', T`P = 100 - ${N}\cdot ${F(q)} = ${F(Pm)}`],
        ['The profit of one firm and of all of them:', T`(${F(Pm)} - 10)\cdot ${F(q)} = ${F(pi, 0)}, \qquad ${N}\cdot ${F(pi, 0)} = ${F(pi * N, 0)}`],
        [N === 1 ? 'With one firm this is a monopoly. The largest total profit is 2,025.' : 'Together the firms earn less than a single monopolist would (2,025). This is the temptation to collude.', null],
      ]);
    }
    upd();
  }

  function vizNash(root_) {
    const f = frame(root_, 'Keep the agreement or cheat?', 'Two firms agree to divide the monopoly output. Each cell shows the profit of A and then of B. Rows: A’s choice, columns: B’s choice.');
    const p = slider(f.ctr, { label: 'Punishment for cheating', min: 0, max: 300, step: 10, value: 0, format: n0 }, upd);
    function upd() {
      const X = p.value, cc = 1013, ch = 1139 - X, lo = 759, dd = 900 - X, okC = cc >= ch, okD = dd >= lo, cell = (a, b, nash) => `<span style="${nash ? 'color:var(--neon-amber);font-weight:700' : ''}">${n0(a)} / ${n0(b)}${nash ? ' ◀ Nash' : ''}</span>`;
      f.plot.innerHTML = table(['', 'B keeps to it', 'B cheats'], [['<b>A keeps to it</b>', cell(cc, cc, okC), cell(lo, ch, false)], ['<b>A cheats</b>', cell(ch, lo, false), cell(dd, dd, okD)]]) + bars([{ label: 'If B keeps to it: A keeps', w: cc / 13, color: C1, text: n0(cc) }, { label: 'If B keeps to it: A cheats', w: Math.max(0, ch) / 13, color: C2, text: n0(ch) }, { label: 'If B cheats: A keeps', w: lo / 13, color: C1, text: n0(lo) }, { label: 'If B cheats: A cheats', w: Math.max(0, dd) / 13, color: C2, text: n0(dd) }]);
      f.out.innerHTML = `<span>Equilibrium: <b>${okC && okD ? 'both keep to it, or both cheat' : okC ? 'both keep to it' : 'both cheat'}</b></span>`;
      explain(f.calc, [
        ['If B keeps to the agreement, what is better for A?', T`\text{keep: } ${cc}, \qquad \text{cheat: } 1139 - ${X} = ${ch}`],
        ['If B cheats, what is better for A?', T`\text{keep: } ${lo}, \qquad \text{cheat: } 900 - ${X} = ${dd}`],
        ['B’s situation is the same. A pair of choices is a Nash equilibrium if neither of them can gain by changing only their own choice.', null],
        [!okC ? 'Cheating is better in both cases, so both cheat, and both earn less (900) than if they had kept the agreement (1,013).' : okD ? 'With this punishment there are two equilibria. Whether the cartel holds depends on trust.' : 'The punishment is large enough: keeping the agreement is better in every case.', null],
      ]);
    }
    upd();
  }

  function vizHhi(root_) {
    const f = frame(root_, 'Measuring concentration, before and after a merger', 'Firms C, D and E have 15%, 10% and 5%. The rest of the market consists of tiny firms.');
    const a = slider(f.ctr, { label: 'Share of firm A', min: 5, max: 40, step: 1, value: 25, format: v => v + '%' }, upd);
    const b = slider(f.ctr, { label: 'Share of firm B', min: 5, max: 30, step: 1, value: 15, format: v => v + '%' }, upd);
    function upd() {
      const S = [a.value, b.value, 15, 10, 5], top = v => [...v].sort((x, y) => y - x).slice(0, 4), M = [a.value + b.value, 15, 10, 5], t0 = top(S), t1 = top(M), cr = v => v.reduce((x, y) => x + y, 0), h = v => v.reduce((x, y) => x + y * y, 0) / 1e4, tx = v => v.map(x => T`${F(x / 100)}^2`).join('+');
      f.plot.innerHTML = '<b>Before</b>' + bars(['A', 'B', 'C', 'D', 'E'].map((l, i) => ({ label: 'Firm ' + l, w: S[i] * 1.4, color: i < 2 ? C1 : MUTED, text: S[i] + '%' }))) + '<b>After the merger of A and B</b>' + bars(['A + B', 'C', 'D', 'E'].map((l, i) => ({ label: 'Firm ' + l, w: M[i] * 1.4, color: i ? MUTED : C2, text: M[i] + '%' })));
      f.out.innerHTML = `<span>Four-firm ratio: <b>${cr(t0)}% → ${cr(t1)}%</b></span><span>Four-firm HHI: <b>${n3(h(t0))} → ${n3(h(t1))}</b></span>`;
      explain(f.calc, [
        ['Four-firm concentration ratio, before and after:', T`${t0.join('+')} = ${cr(t0)}\%, \qquad ${t1.join('+')} = ${cr(t1)}\%`],
        ['Herfindahl–Hirschman index before:', T`${tx(t0)} = ${F(h(t0), 4)}`],
        ['After:', T`${tx(t1)} = ${F(h(t1), 4)}`],
        ['Relative change of the two measures:', T`\frac{${cr(t1)}}{${cr(t0)}} - 1 = ${P(cr(t1) / cr(t0) - 1, 0)}, \qquad \frac{${F(h(t1), 4)}}{${F(h(t0), 4)}} - 1 = ${P(h(t1) / h(t0) - 1, 0)}`],
        ['Squaring gives large firms more weight, so the HHI reacts to a merger much more strongly.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/markets',
    kicker: 'CFA Level I · Economics · Reading 12',
    title: 'The Firm and Market Structures',
    lead: 'Why does a farmer have to accept the market price, while a drug company can set its own? When should a loss-making shop stay open? This chapter shows how costs and competition together determine prices, output and profit. For an analyst it answers one of the most important questions about a company: does it have pricing power, and for how long?',
    tex: T`\htmlClass{c-beta}{\text{MR}} = \htmlClass{c-prem}{\text{MC}} \qquad \text{for the largest profit, in every market}`,
    legend: [['c-beta', 'what one more unit brings in'], ['c-prem', 'what one more unit costs']],
    story: [
      ['mk-shut', '<path d="M10 10 C22 62 44 58 60 40 C76 22 90 14 110 10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 36 H114" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Shut down or not', 'Costs in the short and long run'],
      ['mk-types', '<g fill="currentColor"><circle cx="14" cy="16" r="4"/><circle cx="28" cy="30" r="4"/><circle cx="14" cy="44" r="4"/><circle cx="28" cy="12" r="4"/><circle cx="30" cy="48" r="4"/><circle cx="60" cy="20" r="9"/><circle cx="60" cy="44" r="9"/></g><circle cx="98" cy="32" r="18" fill="var(--hero-accent)"/>', 'Four structures', 'From many to one'],
      ['mk-oli', '<circle cx="34" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="32" r="14" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M50 26 H70 M64 20 L71 26 L64 32 M70 40 H50 M56 34 L49 40 L56 46" stroke="currentColor" stroke-width="2.5" fill="none"/>', 'Oligopoly', 'What will the rival do?'],
      ['mk-hhi', '<rect x="14" y="10" width="34" height="46" fill="var(--hero-accent)"/><rect x="54" y="26" width="24" height="30" fill="currentColor"/><rect x="84" y="40" width="16" height="16" fill="currentColor"/>', 'Concentration', 'Ratios and the HHI'],
    ],
    secs: [
      ['mk-theory', 'Theory', 'Theory: who sets the price?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fixed cost</b><p>Must be paid even if nothing is produced: rent, insurance. Exists only in the short run.</p></div>
<div><b>Variable cost</b><p>Changes with output: raw materials, energy, hourly wages.</p></div>
<div><b>Average total cost, average variable cost</b><i>ATC, AVC</i><p>Total cost and variable cost per unit.</p></div>
<div><b>Marginal cost and revenue</b><i>MC, MR</i><p>The extra cost and extra revenue of <i>one more</i> unit.</p></div>
<div><b>Short run and long run</b><p>Short run: the size of the plant is given. Long run: everything can be changed, so no cost is fixed.</p></div>
<div><b>Economic profit</b><p>Revenue minus <i>all</i> costs, including the return the owners could earn elsewhere (opportunity cost). Zero economic profit is therefore a normal, acceptable result.</p></div>
<div><b>Price elasticity of demand</b><p>By how many percent the quantity changes for a 1% change in price. Elastic: buyers react strongly.</p></div>
<div><b>Price taker and price searcher</b><p>A price taker accepts the market price. A price searcher has a downward-sloping demand curve and looks for the best price on it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Antoine Augustin Cournot</b> analysed two owners of mineral springs in 1838 and found the first equilibrium of rivals. His book sold hardly any copies. <b>Edward Chamberlin</b> and <b>Joan Robinson</b> filled the space between competition and monopoly in 1933, independently of each other. <b>John Nash</b> gave the general concept of equilibrium in 1950, in a doctoral thesis of 28 pages. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: profit attracts, barriers protect</h3>
<p>If firms in an industry earn an economic profit, others want to share in it. Supply grows, the price falls, and the profit disappears. This process has only one obstacle: <b>barriers to entry</b>. So the question about a company’s future profit is really a question about its barriers: patents, licences, scale, brand.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Firms want the largest profit.</b> Real managers may also want size, prestige or security. Then output is larger than the model says.</p>
<p><b>2. Firms know their cost and demand curves.</b> In reality they estimate them. The models show the direction of a change more reliably than the exact price.</p>
<p><b>3. Products are identical (perfect competition).</b> The smallest difference, even one that exists only in the buyer’s mind, already gives some pricing power.</p>
<p><b>4. Rivals behave according to a fixed rule (oligopoly).</b> Each model assumes a different reaction, and gets a different result. This is why there is no single theory of oligopoly.</p>
</div>`],
      ['mk-shut', 'Shutdown and scale', 'Breakeven, shutdown and economies of scale', T`
<p>A shop is losing money. Should it close today? The intuitive answer is yes, the right answer is: <b>it depends on whether the revenue covers the variable costs</b>. The rent has to be paid until the end of the contract anyway.</p>
<viz shut>
<table class="t"><tr><th>Situation</th><th>Price taker</th><th>Any firm (totals)</th><th>Short run</th><th>Long run</th></tr>
<tr><td>Breakeven or better</td><td>P ≥ ATC</td><td>TR ≥ TC</td><td>stay</td><td>stay</td></tr>
<tr><td>Partial cover of fixed costs</td><td>AVC ≤ P &lt; ATC</td><td>TVC ≤ TR &lt; TC</td><td><b>stay</b></td><td><b>leave</b></td></tr>
<tr><td>Not even variable costs</td><td>P &lt; AVC</td><td>TR &lt; TVC</td><td>shut down</td><td>leave</td></tr></table>
<p>The third column works in imperfect competition too, where price and marginal revenue differ. It is therefore the safer rule.</p>
<p><b>Example.</b> A language school has revenue of 500,000, variable costs of 420,000 and fixed costs of 150,000 a year.</p>
<ol class="steps">
<li><b>If it stays open</b><p>$500{,}000 - 420{,}000 - 150{,}000 = -70{,}000$</p></li>
<li><b>If it closes now</b><p>$-150{,}000$, because the rent still has to be paid.</p></li>
<li><b>Decision</b><p>Stay open in the short run, since revenue exceeds the variable costs. If nothing changes, do not renew the rental contract: in the long run leave the market.</p></li>
</ol>
<h3>The right size in the long run</h3>
<viz scale>
<div class="fgrid">
<div class="fcard"><span class="flabel">Economies of scale</span><p>Growing makes each unit cheaper: specialized labour, mass production, better machines, cheaper purchasing. The long-run average cost curve falls.</p></div>
<div class="fcard"><span class="flabel">Diseconomies of scale</span><p>Growing makes each unit dearer: bureaucracy, slow decisions, weaker motivation, less innovation. The curve rises.</p></div>
<div class="fcard"><span class="flabel">Minimum efficient scale</span><p>The smallest size at which the average cost is lowest. Under perfect competition only firms of this size survive in the long run, and the price equals this cost.</p></div>
</div>`],
      ['mk-types', 'Four structures', 'The four market structures', T`
<div style="overflow-x:auto"><table class="t"><tr><th></th><th>Perfect competition</th><th>Monopolistic competition</th><th>Oligopoly</th><th>Monopoly</th></tr>
<tr><td><b>Number of sellers</b></td><td>many small ones</td><td>many</td><td>few</td><td>one</td></tr>
<tr><td><b>Barriers to entry</b></td><td>very low</td><td>low</td><td>high</td><td>very high</td></tr>
<tr><td><b>Product</b></td><td>identical</td><td>differentiated, close substitutes</td><td>very similar or differentiated</td><td>no good substitute</td></tr>
<tr><td><b>Competition by</b></td><td>price only</td><td>price, features, marketing</td><td>price, features, marketing</td><td>advertising against distant substitutes</td></tr>
<tr><td><b>Pricing power</b></td><td>none</td><td>some</td><td>some to significant</td><td>significant</td></tr>
<tr><td><b>Demand curve of the firm</b></td><td>horizontal</td><td>falling, rather elastic</td><td>falling, in between</td><td>falling, the whole market’s</td></tr>
<tr><td><b>Long-run economic profit</b></td><td>zero</td><td>zero</td><td>possible</td><td>possible</td></tr>
<tr><td><b>Example</b></td><td>wheat</td><td>toothpaste, restaurants</td><td>cars, aircraft</td><td>local water supply</td></tr></table></div>
<div class="fgrid">
<div class="fcard"><span class="flabel">Horizontal demand: P = MR</span><p>A wheat farmer can sell any amount at the market price, but nothing above it. One more tonne brings in exactly the price.</p></div>
<div class="fcard"><span class="flabel">Falling demand: P &gt; MR</span><p>To sell one more, the price has to be reduced <i>for all units</i>. So the extra revenue is less than the price. With $P = a - bq$ the marginal revenue is $a - 2bq$: it falls twice as fast.</p></div>
</div>
<div class="box key"><p><b>The common rule.</b> In all four structures the profit is largest at the output where $\text{MR} = \text{MC}$. The difference is only whether the price is equal to MR (perfect competition) or above it (all the others).</p></div>
<p><b>Where does monopoly power come from?</b> Patents and copyrights, control of a key raw material, or a law or licence, as with local electricity networks.</p>
<details class="derive"><summary>Why does marginal revenue fall twice as fast as the price?</summary>
<p>With $P = a - bq$ the total revenue is $\text{TR} = aq - bq^2$. Its derivative is $\text{MR} = a - 2bq$. The start is the same, but the slope is double. In words: one more unit brings in the price $P$, but we lose $b$ on each of the $q$ units sold so far.</p>
$$\text{MR} = P - bq$$</details>`],
      ['mk-mono', 'Monopolistic competition', 'Monopolistic competition: small monopolies among many', T`
<p>Every toothpaste is a little different, so its maker can raise the price a little without losing everybody. But many others are ready to take its place. Characteristics: a large number of independent sellers with small market shares, differentiated products, low barriers, and agreements among so many firms are impossible.</p>
<viz mono>
<ol class="steps">
<li><b>Short run</b><p>The firm produces where MR = MC and reads the price from the demand curve. If this price is above the average cost, it earns an economic profit.</p></li>
<li><b>Entry</b><p>Barriers are low, so new firms come. Each firm’s demand curve shifts to the left.</p></li>
<li><b>Long run</b><p>Price equals average total cost, and economic profit is zero. The same happens without new firms if everyone spends more and more on marketing to defend their share: then the cost curve rises to the price.</p></li>
</ol>
<div class="compare">
<div><b>Compared with perfect competition</b><p>The price is higher than marginal cost. Output is smaller than the one with the lowest average cost (excess capacity), and the price is somewhat higher.</p></div>
<div><b>Is this waste?</b><p>Partly it is the price of variety. With a single kind of medicine for high blood pressure production would be cheaper, but many patients would be worse off.</p></div>
</div>`],
      ['mk-oli', 'Oligopoly', 'Oligopoly: a game of a few', T`
<p>If there are only a few firms, everyone’s decision depends on what the others will do. They are <b>interdependent</b>. The models differ in what they assume about the rivals’ reaction.</p>
<h3>1. The kinked demand curve</h3>
<viz kink>
<h3>2. Cournot and Stackelberg</h3>
<viz cour>
<div style="overflow-x:auto"><table class="t"><tr><th>Two firms, P = 100 − Q, MC = 10</th><th>Output</th><th>Price</th><th>Profits</th></tr>
<tr><td><b>Collusion</b> (as one monopoly)</td><td>22.5 + 22.5</td><td>55.0</td><td>1,012.5 + 1,012.5</td></tr>
<tr><td><b>Cournot</b>: both decide at the same time</td><td>30 + 30</td><td>40.0</td><td>900 + 900</td></tr>
<tr><td><b>Stackelberg</b>: the leader decides first</td><td>45 + 22.5</td><td>32.5</td><td>1,012.5 + 506</td></tr>
<tr><td><b>Perfect competition</b></td><td>90 in total</td><td>10.0</td><td>0</td></tr></table></div>
<p>In <b>Cournot</b>’s model identical firms share the market equally. The price lies between the monopoly and the competitive price, and with more firms it comes closer to the latter. In the <b>Stackelberg</b> model the leader moves first and the follower reacts, so the leader gets the larger share of the profit. Moving first is an advantage.</p>
<details class="derive"><summary>Where do these numbers come from?</summary>
<p><b>Cournot.</b> If firm 2 produces $q_2$, the demand left for firm 1 is $P = (100 - q_2) - q_1$, so its marginal revenue is $100 - q_2 - 2q_1$. Setting it equal to 10:</p>
$$q_1 = \frac{90 - q_2}{2}$$
<p>By symmetry $q_1 = q_2 = q$, so $2q = 90 - q$ and $q = 30$.</p>
<p><b>Stackelberg.</b> The leader knows that the follower will choose $q_2 = (90 - q_1)/2$. The price is then</p>
$$P = 100 - q_1 - \frac{90 - q_1}{2} = 55 - \frac{q_1}{2}$$
<p>and the marginal revenue is $55 - q_1$. Setting it equal to 10: $q_1 = 45$, $q_2 = 22.5$.</p></details>
<h3>3. Nash equilibrium and the cartel</h3>
<p>We have a <b>Nash equilibrium</b> if no firm can improve its own result by changing only its own decision. This does not mean that it is the best for them together.</p>
<viz nash>
<p>An agreement on prices or output is called <b>collusion</b>, and in most countries it is forbidden. A well-known example outside the reach of competition law is the OPEC cartel of oil-producing countries. A cartel holds together more easily if</p>
<div class="tiles"><div class="tile"><b>few</b><p>firms take part</p></div><div class="tile"><b>similar</b><p>products and costs</p></div><div class="tile"><b>small, frequent</b><p>purchases, so cheating is noticed</p></div><div class="tile"><b>certain, severe</b><p>retaliation for cheating</p></div><div class="tile"><b>little</b><p>competition from outside</p></div></div>
<h3>4. The dominant firm</h3>
<p>One firm has a much larger scale and lower costs. It practically sets the price, and the small firms (the competitive fringe) accept it. If one of the small ones undercuts it, the dominant firm lowers its price too. In the long run this drives out the weak ones, and the dominant firm’s share grows.</p>
<div class="box key"><p><b>What the models have in common.</b> The price in an oligopoly lies between two limits: the monopoly price of perfect collusion and the price of perfect competition. And except in perfect competition there is no well-defined supply curve: the quantity depends on demand, not only on the price.</p></div>`],
      ['mk-hhi', 'Concentration', 'Identifying the structure and measuring concentration', T`
<p>What an analyst really wants to know is the elasticity of the firm’s demand: how much it can raise its price. Measuring this directly is difficult and uncertain. So we look at the characteristics (number of firms, barriers, substitutes, kind of competition), and at simple measures of concentration.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">N-firm concentration ratio</span>$$CR_N = \sum_{i=1}^{N} s_i$$<p>The sum of the market shares of the N largest firms. Simple, but hardly sensitive to mergers.</p></div>
<div class="fcard"><span class="flabel">Herfindahl–Hirschman index</span>$$\text{HHI} = \sum_{i=1}^{N} s_i^2$$<p>The sum of the squared shares. Reacts strongly to mergers of large firms.</p></div>
</div>
<viz hhi>
<div class="box warn"><p><b>The common weakness.</b> Neither of them shows the barriers to entry. A firm with a share of 60% has little pricing power if a new competitor can appear at any time. And neither shows elasticity. High concentration is a sign, not a proof, of market power.</p></div>`],
      ['mk-prac', 'In practice', 'How does an analyst use this?', T`
<p>The question: can a maker of hearing aids keep its 30% margin?</p>
<ol class="steps">
<li><b>Define the market</b><span class="who">analyst</span><p>Premium devices in Europe, or all hearing aids in the world? A too narrow market shows a monopoly everywhere.</p></li>
<li><b>Count the firms and calculate the measures</b><span class="who">analyst</span><p>Five manufacturers have 90%: oligopoly.</p></li>
<li><b>Examine the barriers</b><span class="who">analyst, industry expert</span><p>Patents, approval by the authorities, a network of specialist shops. High.</p></li>
<li><b>Look at the behaviour</b><span class="who">analyst</span><p>Is the competition about price or about features? Has any firm cut its prices recently?</p></li>
<li><b>Look for danger</b><span class="who">analyst</span><p>The largest threat comes from outside: cheap devices sold directly in shops without a prescription.</p></li>
<li><b>Put it into the valuation</b><span class="who">portfolio team</span><p>Margin 30% for five years, then slowly falling, because no barrier is eternal.</p></li>
</ol>`],
    ],
    viz: { shut: vizShut, scale: vizScale, mono: vizMono, kink: vizKink, cour: vizCour, nash: vizNash, hhi: vizHhi },
    qa: [
      ['When should a loss-making firm continue to operate? Distinguish the short run and the long run.', T`In the short run the fixed costs have to be paid anyway, so they do not matter for the decision. The firm should stay open as long as its revenue covers its variable costs ($\text{TR} \ge \text{TVC}$, for a price taker $P \ge \text{AVC}$), because then it also covers a part of the fixed costs, and its loss is smaller than if it closed. If the revenue is below the variable costs, it should shut down at once. In the long run every cost is variable. The firm stays in the market only if the revenue covers all its costs ($P \ge \text{ATC}$).`, ['fixed costs are sunk in the short run', T`$P \ge \text{AVC}$: stay`, T`$P \lt \text{ATC}$: leave in the long run`, 'all costs variable in the long run']],
      ['What are economies and diseconomies of scale, and what causes them?', 'We speak of <b>economies of scale</b> when the long-run average total cost falls as the firm grows. Causes: specialization of labour, mass production, more efficient machines and stronger bargaining power towards suppliers. <b>Diseconomies of scale</b> mean that the average cost rises with size, because of bureaucracy, difficult coordination, weaker motivation and less innovation. The size with the lowest average cost is the minimum efficient scale. Under perfect competition firms of a different size have losses in the long run, so they must adapt or leave.', ['falling long-run average cost', 'specialization, purchasing power', 'bureaucracy, motivation', 'minimum efficient scale']],
      ['Compare the four market structures.', '<b>Perfect competition</b>: many sellers, identical products, very low barriers, no pricing power, horizontal demand curve for the firm. <b>Monopolistic competition</b>: many sellers and low barriers too, but differentiated products, so there is some pricing power, and marketing is important. <b>Oligopoly</b>: few sellers, high barriers, interdependent decisions, possibly significant pricing power. <b>Monopoly</b>: one seller, no good substitute, very high barriers. In the first two economic profit disappears in the long run, because new firms enter. In the last two it can persist behind the barriers.', ['number of sellers', 'barriers', 'product differentiation', 'long-run profit']],
      ['Describe the short-run and long-run equilibrium of a firm in monopolistic competition.', 'In the short run the firm chooses the output at which marginal revenue equals marginal cost, and reads the price from its demand curve. If this is above average total cost, it earns an economic profit. Because the barriers are low, new firms enter, and the demand curve of each firm shifts to the left until price equals average total cost. In the long run economic profit is zero, but the price is still above marginal cost, and output is below the level with the lowest average cost. This excess capacity can be seen as the cost of variety.', ['MR = MC', 'entry shifts demand', 'P = ATC', 'excess capacity']],
      ['Compare four models of oligopoly.', 'The <b>kinked demand curve</b> assumes that rivals follow a price cut but not a price increase. It explains rigid prices, but not how the price came about. In the <b>Cournot</b> model identical firms decide at the same time, taking the other’s choice as given. They share the market equally, at a price between monopoly and competition. In the <b>Stackelberg</b> model the decisions follow each other, and the leader gets a larger share of the profit. In the <b>dominant firm</b> model a firm with much lower costs sets the price, and the small ones accept it. Cournot’s solution is an example of a Nash equilibrium.', ['asymmetric reaction', 'simultaneous decisions', 'first-mover advantage', 'price leadership']],
      ['What is a Nash equilibrium, and why are cartels unstable?', 'In a Nash equilibrium no participant can improve their own result by changing only their own decision. In a cartel the firms would earn the most together if they all kept to the agreed output. But if the others keep to it, each of them can earn more by secretly producing more at the high price. If everyone thinks this way, all of them cheat, and all of them earn less than with the agreement. Cartels hold better with few firms, similar products and costs, small and frequent purchases, certain and severe retaliation, and little competition from outside.', ['no one-sided improvement', 'incentive to cheat', 'worse for all', 'conditions of stability']],
      ['What are the advantages and limitations of concentration measures?', 'The N-firm concentration ratio adds up the shares of the largest firms. It is easy to understand, but it may hardly change when two large firms merge. The Herfindahl–Hirschman index adds up the squares of the shares, so it gives more weight to large firms and reacts to mergers. The common limitation is that neither considers barriers to entry or the elasticity of demand. In a market that is easy to enter, potential competition keeps prices low even at high concentration. The definition of the market also influences the result greatly.', ['simple sum', 'squares, sensitive to mergers', 'no barriers', 'no elasticity']],
    ],
    probs: [
      ['Shutdown decision', 'A factory has revenue of 900,000, variable costs of 750,000 and fixed costs of 300,000 a year. What should it do in the short run and in the long run? What if the revenue falls to 700,000?', [
        ['Revenue 900,000', T`$$\text{stay: } 900 - 750 - 300 = -150$$$$\text{close: } -300$$<p>(thousand) Stay open in the short run. In the long run leave, because total costs of 1,050 are not covered.</p>`],
        ['Revenue 700,000', T`$$\text{stay: } 700 - 750 - 300 = -350$$$$\text{close: } -300$$<p>Shut down at once: the revenue does not even cover the variable costs.</p>`]]],
      ['Breakeven and shutdown price', T`A price taker’s daily costs: $\text{TC} = 100 + 6q + q^2$. What are the breakeven and the shutdown price? What does it produce at a price of 20, and what is its profit?`, [
        ['Average costs', T`$$\text{ATC} = \frac{100}{q} + 6 + q, \qquad \text{AVC} = 6 + q$$`],
        ['Breakeven price', T`<p>The minimum of ATC is where it equals $\text{MC} = 6 + 2q$:</p>$$\frac{100}{q} = q \;\Rightarrow\; q = 10, \qquad \text{ATC} = 26$$`],
        ['Shutdown price', T`<p>AVC is lowest near $q = 0$, at 6. Below a price of 6 it produces nothing.</p>`],
        ['At a price of 20', T`$$6 + 2q = 20 \;\Rightarrow\; q = 7$$$$\text{profit} = 140 - (100 + 42 + 49) = -51$$<p>The loss is smaller than the fixed cost of 100, so it continues in the short run.</p>`]]],
      ['Monopoly price', T`A monopolist faces the demand $P = 80 - 2q$. Marginal cost is constant at 20, fixed cost is 300. Find the best output, the price and the profit.`, [
        ['Marginal revenue', T`$$\text{MR} = 80 - 4q$$`],
        ['Best output', T`$$80 - 4q = 20 \;\Rightarrow\; q = 15$$`],
        ['Price', T`$$P = 80 - 2\cdot 15 = 50$$`],
        ['Profit', T`$$(50 - 20)\cdot 15 - 300 = 150$$`],
        ['Comparison', 'Under perfect competition the price would be 20 and the output 30. The monopolist sells half as much, at a much higher price.']]],
      ['Cournot duopoly', T`Two identical firms, market demand $P = 130 - Q$, marginal cost 10, no fixed cost. Find the Cournot equilibrium and compare it with collusion.`, [
        ['Best response of a firm', T`$$130 - q_2 - 2q_1 = 10 \;\Rightarrow\; q_1 = \frac{120 - q_2}{2}$$`],
        ['Equilibrium', T`$$q = \frac{120}{3} = 40, \qquad P = 130 - 80 = 50$$$$\text{profit of each} = 40\cdot 40 = 1{,}600$$`],
        ['Collusion', T`$$130 - 2Q = 10 \;\Rightarrow\; Q = 60, \quad P = 70$$$$\text{profit of each} = \frac{60\cdot 60}{2} = 1{,}800$$`],
        ['Interpretation', 'Together they could earn 200 more each, but both have a reason to break the agreement.']]],
      ['The dominant firm', T`Market demand is $Q = 100 - P$. The small firms together supply $P - 10$. The dominant firm’s marginal cost is 10. What price does it set, and what is its market share?`, [
        ['Demand left for the dominant firm', T`$$(100 - P) - (P - 10) = 110 - 2P$$$$P = 55 - \frac{Q_D}{2}$$`],
        ['Marginal revenue = marginal cost', T`$$55 - Q_D = 10 \;\Rightarrow\; Q_D = 45$$`],
        ['Price', T`$$P = 55 - 22.5 = 32.5$$`],
        ['Market share', T`<p>The small firms supply 22.5, so the share is</p>$$\frac{45}{67.5} = 66.7\%$$`]]],
      ['Concentration measures', 'Market shares: 28, 22, 18, 12, 8 and 4%, the rest are tiny. The second and the fourth firm merge. How do the four-firm ratio and the four-firm HHI change?', [
        ['Before', T`$$CR_4 = 28 + 22 + 18 + 12 = 80\%$$$$0.28^2 + 0.22^2 + 0.18^2 + 0.12^2 = 0.1736$$`],
        ['After', T`<p>Shares: 34, 28, 18, 8.</p>$$CR_4 = 88\%$$$$0.34^2 + 0.28^2 + 0.18^2 + 0.08^2 = 0.2328$$`],
        ['Interpretation', 'The ratio rises by 10%, the HHI by 34%. For the competition authority the second number is the more telling one.']]],
    ],
    mcq: [
      ['A firm’s price is above its average variable cost but below its average total cost, and this is expected to last. The firm should:', ['shut down immediately', 'operate in the short run and leave in the long run', 'operate in the short run and in the long run'], 1, 'In the short run it covers a part of the fixed costs. In the long run it need not bear losses.'],
      ['Total revenue is 400, total variable cost 420, total fixed cost 100. The loss is smallest if the firm:', ['continues to operate', 'shuts down', 'raises its output'], 1, 'Operating: −120. Shutting down: −100.'],
      ['A firm doubles its size and its average total cost falls. This is an example of:', ['economies of scale', 'diseconomies of scale', 'constant returns to scale'], 0, 'The long-run average cost curve is falling here.'],
      ['Under perfect competition the demand curve of a single firm is:', ['horizontal', 'vertical', 'falling'], 0, 'It can sell any amount at the market price.'],
      ['Which characteristic is common to perfect and monopolistic competition?', ['Identical products', 'Low barriers to entry', 'No pricing power'], 1, 'This is why economic profit disappears in both in the long run.'],
      ['Every firm achieves the largest profit at the output where:', ['price equals average total cost', 'marginal revenue equals marginal cost', 'price equals marginal cost'], 1, 'Price = MC holds only for price takers.'],
      ['In the long-run equilibrium of monopolistic competition:', ['price equals marginal cost', 'price equals average total cost', 'economic profit is positive'], 1, 'Economic profit is zero, but the price is above marginal cost.'],
      ['The kinked demand curve model assumes that rivals:', ['follow price increases but not price cuts', 'follow price cuts but not price increases', 'never react'], 1, 'So demand is more elastic above the current price than below it.'],
      ['In the Cournot model the equilibrium price with two firms is:', ['equal to the monopoly price', 'between the monopoly and the competitive price', 'equal to the competitive price'], 1, 'With more firms it moves towards the competitive price.'],
      ['In the Stackelberg model, compared with the follower, the leader has:', ['a larger share of the profit', 'an equal share', 'a smaller share'], 0, 'It has the advantage of the first move.'],
      ['A cartel is most likely to hold if:', ['there are many firms with different products', 'purchases are large and rare', 'retaliation for cheating is certain and severe'], 2, 'Few firms, similar products and small, frequent purchases also help.'],
      ['Compared with the N-firm concentration ratio, the Herfindahl–Hirschman index:', ['takes barriers to entry into account', 'is more sensitive to mergers', 'measures the elasticity of demand'], 1, 'Because of the squares. Neither measure deals with barriers or elasticity.'],
    ],
    sum: {
      formulas: [
        ['largest profit', T`$\text{MR} = \text{MC}$`, 'in every market structure'],
        ['breakeven', T`$P = \text{ATC}$, $\text{TR} = \text{TC}$`, 'economic profit is zero'],
        ['short-run shutdown', T`$P \lt \text{AVC}$, $\text{TR} \lt \text{TVC}$`, 'fixed costs do not count'],
        ['marginal revenue of a linear demand', T`$P = a - bq \Rightarrow \text{MR} = a - 2bq$`, 'twice as steep'],
        ['concentration ratio', T`$CR_N = \sum s_i$`, 'the N largest firms'],
        ['Herfindahl–Hirschman index', T`$\sum s_i^2$`, 'with shares as decimals'],
      ],
      mistakes: [['“A loss-making firm must close.”', 'Not in the short run, if it covers its variable costs.'], ['Reading the price from the MR curve.', 'The output comes from MR = MC, the price from the demand curve.'], ['“Zero economic profit is bad.”', 'It includes a normal return on capital.'], ['“A Nash equilibrium is the best outcome.”', 'Only that nobody can improve alone.'], ['“High concentration means market power.”', 'Not if entry is easy.']],
      terms: [['economic profit', 'revenue minus all costs, including opportunity cost'], ['economies of scale', 'falling long-run average cost with size'], ['minimum efficient scale', 'the size with the lowest average cost'], ['price taker', 'a firm that accepts the market price'], ['product differentiation', 'making a product different in the buyer’s eyes'], ['oligopoly', 'a market with a few interdependent sellers'], ['collusion', 'an agreement of rivals on price or output'], ['Nash equilibrium', 'nobody can improve by changing only their own choice'], ['concentration ratio', 'total share of the largest N firms'], ['HHI', 'sum of squared market shares']],
      goals: [['Determine breakeven and shutdown points, and explain economies of scale', '<a href="#mk-shut">Part 1</a>, T1, T2, P1, P2'], ['Describe the characteristics of the four market structures', '<a href="#mk-types">Part 2</a>, T3, P3'], ['Explain price and output in monopolistic competition', '<a href="#mk-mono">Part 3</a>, T4'], ['Explain price and output in an oligopoly', '<a href="#mk-oli">Part 4</a>, T5, T6, P4, P5'], ['Identify the structure, use concentration measures and know their limits', '<a href="#mk-hhi">Part 5</a>, T7, P6']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: { MR: ['Marginal revenue (MR)', 'The extra revenue from one more unit.'], MC: ['Marginal cost (MC)', 'The extra cost of one more unit.'], ATC: ['Average total cost (ATC)', 'Fixed and variable cost per unit.'], AVC: ['Average variable cost (AVC)', 'Variable cost per unit.'], TR: ['Total revenue (TR)', 'Price times quantity.'], TC: ['Total cost (TC)', 'Fixed plus variable cost.'], TVC: ['Total variable cost (TVC)', 'All costs that change with output.'], s: ['Market share', 'The share of firm i in the sales of the market.'], CR: ['Concentration ratio', 'The total share of the N largest firms.'], q1: ['Output of firm 1', 'In the Stackelberg model, the leader.'], q2: ['Output of firm 2', 'In the Stackelberg model, the follower.'] },
    symbols: [[T`\text{MR}`, 'MR'], [T`\text{MC}`, 'MC'], [T`\text{ATC}`, 'ATC'], [T`\text{AVC}`, 'AVC'], [T`\text{TR}`, 'TR'], [T`\text{TC}`, 'TC'], [T`\text{TVC}`, 'TVC'], ['s_i^2', 's'], ['s_i', 's'], [/CR_[N4]/, 'CR'], ['q_1', 'q1'], ['q_2', 'q2']],
    terms: [['opportunity cost', 'The value of the best alternative that we give up.'], ['barriers to entry', 'Everything that makes it difficult for new firms to enter: patents, licences, scale, brand.'], ['pricing power', 'The ability to raise the price without losing most of the customers.'], ['economic profit', 'Revenue minus all costs, including the normal return on the owners’ capital.'], ['excess capacity', 'Output below the level at which average cost is lowest.'], ['elasticity', 'Percentage change in quantity for a 1% change in price.'], ['substitute', 'A product that can replace another one.'], ['cartel', 'A group of producers that agree on price or output.'], ['competitive fringe', 'The small firms beside a dominant firm. They accept its price.'], ['margin', 'Profit as a percentage of revenue.'], ['patent', 'The exclusive right to use an invention for a limited time.']],
  });
})();
