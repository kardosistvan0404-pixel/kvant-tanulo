/* CAIA Level II · Risk and Risk Management · Measuring Private Equity Risk (topic of the earlier edition)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, hist, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  const vizTyp = root => caseLab(root, 'Which of the four risks?', '', [
    ['Comparable listed companies are now valued 30% lower; the fund has written down its stakes.', 0, '', 'Market risk: value fluctuates before realisation.'],
    ['We need money and find a buyer for our stake only at a 35% discount.', 1, '', 'Liquidity risk.'],
    ['Four funds call capital in the same month, and distributions fail to come.', 2, '', 'Funding (commitment) risk.'],
    ['After twelve years the fund has returned 0.8 of what was paid in.', 3, '', 'Capital (realisation) risk.'],
    ['An investor in default loses half of their stake.', 2, '', 'The consequence of funding risk.'],
    ['The IPO window closes, and a company bought dearly must be sold cheaply.', 3, '', 'Loss on realisation.'],
  ], ['Market risk', 'Liquidity risk', 'Funding risk', 'Capital risk']);

  function vizExp(root) {
    const f = frame(root, 'How much private equity do we have?', 'Total assets of 1,000. Three definitions of the exposure.');
    const n = slider(f.ctr, { label: 'Net asset value of the funds', min: 0, max: 400, step: 10, value: 120, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Undrawn commitments', min: 0, max: 500, step: 10, value: 180, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Resources reserved for calls', min: 0, max: 500, step: 10, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Share of commitments typically called', min: 0.5, max: 1, step: 0.05, value: 0.85, format: p0 }, upd);
    function upd() {
      const a = [n.value, n.value + u.value * c.value, n.value + u.value], g = u.value * c.value - r.value, k = 0.1;
      f.plot.innerHTML = bars([['Net asset value', a[0], C1], ['+ expected calls', a[1], C4], ['+ all commitments', a[2], C2], ['Reserved resources', r.value, C3]].map(([l, v, q]) => ({ label: l, off: 0, w: v * k, color: q, text: `${n0(v)} = ${p0(v / 1000)}` })));
      f.out.innerHTML = `<span>${g > 0 ? `Overcommitted by <b>${n0(g)}</b>: must come from distributions or other assets` : 'Expected calls are covered'}</span>`;
      explain(f.calc, [
        ['Expected calls:', T`${F(c.value, 2)}\cdot ${u.value} = ${F(u.value * c.value, 0)}`],
        ['Funding test:', T`\frac{\text{resources}}{\text{commitments}} = \frac{${r.value}}{${u.value}} = ${u.value > 0 ? P(r.value / u.value, 0) : T`\infty`}`],
        ['Net asset value alone shows a young programme as harmless. One view in the literature: the commitment is the exposure from the first day, and the undrawn part is like debt to the fund.', null],
      ]);
    }
    upd();
  }

  function vizTv(root) {
    const f = frame(root, 'Value at risk from the final results of funds', 'Drawing at random from multiples of mature funds (skewed distribution); 4,000 portfolios.');
    const n = slider(f.ctr, { label: 'Number of funds', min: 1, max: 30, step: 1, value: 8, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Average multiple', min: 1, max: 2.4, step: 0.05, value: 1.6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Dispersion', min: 0.2, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const R = rng(31), Q = []; for (let i = 0; i < 4000; i++) { const z = normal(R); let w = 0; for (let j = 0; j < n.value; j++) w += m.value * Math.exp(s.value * (0.35 * z + 0.9367 * normal(R)) - s.value ** 2 / 2); Q.push(w / n.value); }
      Q.sort((a, b) => a - b); const q = Q[Math.floor((1 - c.value) * 4000)], hi = Math.min(6, Q[3960]), B = 40, C = Array(B).fill(0); Q.forEach(x => { const k = Math.floor(x / hi * B); if (k < B) C[k]++; });
      const L = C.flatMap((y, i) => [[i * hi / B, y / 4000], [(i + 1) * hi / B, y / 4000]]);
      draw(f.plot, { height: 200, x: { domain: [0, hi], label: 'Multiple of money paid in', format: n1 }, y: { domain: [0, Math.max(...C) / 4000 * 1.1], label: 'Share', format: p0 }, series: [{ type: 'area', data: L, color: C1, base: 0 }, { type: 'vline', value: 1, color: MUTED, dash: true }, { type: 'vline', value: q, color: C2 }] });
      f.out.innerHTML = `<span>Multiple in the worst ${p0(1 - c.value)}: <b>${n2(q)}</b></span><span>Probability of losing money: <b>${p1(Q.filter(x => x < 1).length / 4000)}</b></span>`;
      explain(f.calc, [
        [q < 1 ? 'Capital lost with this confidence:' : 'Even in this case capital is returned:', T`1 - ${F(q, 2)} = ${P(1 - q, 0)}`],
        ['A single fund often loses money; a portfolio of 15–20 rarely does, provided that the investor can hold on to the end. This assumption is decisive: whoever has to sell earlier has a completely different risk.', null],
      ]);
    }
    upd();
  }

  function vizGro(root) {
    const f = frame(root, 'Fund growth method', 'Three equally likely cash flow scenarios of one fund, discounted; value after one year by linear growth.');
    const a = slider(f.ctr, { label: 'Scenario 1: present value', min: 40, max: 300, step: 5, value: 150, format: n0 }, upd);
    const A = slider(f.ctr, { label: 'remaining life (years)', min: 2, max: 14, step: 0.5, value: 9, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Scenario 2: present value', min: 40, max: 300, step: 5, value: 190, format: n0 }, upd);
    const B = slider(f.ctr, { label: 'remaining life (years)', min: 2, max: 14, step: 0.5, value: 7.5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Scenario 3: present value', min: 40, max: 300, step: 5, value: 80, format: n0 }, upd);
    const C = slider(f.ctr, { label: 'remaining life (years)', min: 2, max: 14, step: 0.5, value: 8, format: n1 }, upd);
    function upd() {
      const V = [a, b, c].map(x => x.value), L = [A, B, C].map(x => x.value), fv = mean(V), g = V.map((v, i) => (v - fv) / L[i]);
      f.plot.innerHTML = table(['Scenario', 'Present value', 'Life', 'Gain a year', 'Value after one year'], V.map((v, i) => [String(i + 1), n0(v), n1(L[i]), s1(g[i]), n1(fv + g[i])]), g.map((x, i) => x === Math.min(...g) ? i : -1).filter(i => i >= 0));
      f.out.innerHTML = `<span>Fair value today: <b>${n1(fv)}</b></span><span>Largest loss within a year: <b>${n1(Math.max(0, -Math.min(...g)))}</b> = ${p1(Math.max(0, -Math.min(...g)) / fv)}</span>`;
      const k = g.indexOf(Math.min(...g));
      explain(f.calc, [
        ['Fair value:', T`\frac{${V.join(' + ')}}{3} = ${F(fv, 1)}`],
        [`Scenario ${k + 1}:`, T`\frac{${V[k]} - ${F(fv, 1)}}{${F(L[k], 1)}} = ${F(g[k], 1)}\ \text{a year}`],
        ['With thousands of scenarios instead of three, a distribution of values after one year results, from which VaR can be read. The linear path removes the J-curve on purpose, as otherwise each young fund would show a loss.', null],
      ]);
    }
    upd();
  }

  function vizCf(root) {
    const f = frame(root, 'Cash flow at risk', 'Portfolio of funds next year: calls and distributions both uncertain and connected with the market. 4,000 scenarios.');
    const e = slider(f.ctr, { label: 'Expected calls', min: 20, max: 200, step: 5, value: 90, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Expected distributions', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Uncertainty of distributions', min: 0.05, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Free cash of the investor', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const R = rng(12), Q = []; for (let i = 0; i < 4000; i++) { const z = normal(R); Q.push(d.value * Math.exp(v.value * z - v.value ** 2 / 2) - e.value * Math.exp(0.2 * normal(R) - 0.02)); }
      Q.sort((x, y) => x - y); const q = Q[200], lo = Q[20], hi = Q[3960], m = mean(Q), N = 36, C = Array(N).fill(0); Q.forEach(x => { const k = Math.floor((x - lo) / (hi - lo) * N); if (k >= 0 && k < N) C[k]++; });
      draw(f.plot, { height: 200, x: { domain: [lo, hi], label: 'Net cash flow', format: n0 }, y: { domain: [0, Math.max(...C) / 4000 * 1.1], label: 'Share', format: p0 }, series: [{ type: 'area', data: C.flatMap((y, i) => [[lo + (hi - lo) * i / N, y / 4000], [lo + (hi - lo) * (i + 1) / N, y / 4000]]), color: C1, base: 0 }, { type: 'vline', value: Math.max(lo, Math.min(hi, q)), color: C2 }, { type: 'vline', value: Math.max(lo, Math.min(hi, m)), color: C3 }] });
      f.out.innerHTML = `<span>Expected: <b>${s0(m)}</b></span><span>Worst 5%: <b>${s0(q)}</b></span><span>Cash flow at risk: <b>${n0(m - q)}</b></span><span>Probability of a shortage: <b>${p1(Q.filter(x => x < -b.value).length / 4000)}</b></span>`;
      explain(f.calc, [
        ['Deviation from the plan:', T`${pr(m, 0)} - ${pr(q, 0)} = ${F(m - q, 0)}`],
        ['Reserve needed at 95%:', T`\max(0,\,${F(-q, 0)}) = ${F(Math.max(0, -q), 0)}`],
        ['The investor does not go bankrupt because a net asset value falls, but because a call cannot be paid. For illiquid assets this number is therefore more important than VaR.', null],
      ]);
    }
    upd();
  }

  function vizSell(root) {
    const f = frame(root, 'Capital risk depends on being able to wait', 'Portfolio of funds with an expected multiple of 1.7 and probability of loss of 4% if held to the end.');
    const p = slider(f.ctr, { label: 'Probability of being forced to sell', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Discount on the secondary market then', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Value at that moment (multiple of money paid in)', min: 0.6, max: 1.6, step: 0.05, value: 1.05, format: n2 }, upd);
    function upd() {
      const s = v.value * (1 - d.value), e = (1 - p.value) * 1.7 + p.value * s, l = (1 - p.value) * 0.04 + p.value * (s < 1 ? 1 : 0);
      f.plot.innerHTML = bars([['Held to the end', 1.7, C3], ['Forced sale', s, C2], ['Expected', e, C1]].map(([a, x, q]) => ({ label: a, off: 0, w: x * 50, color: q, text: n2(x) })));
      f.out.innerHTML = `<span>Probability of losing capital: <b>${p1(l)}</b> instead of 4%</span><span>Expected multiple: <b>${n2(e)}</b></span>`;
      explain(f.calc, [
        ['Forced sale:', T`${F(v.value, 2)}\cdot(1 - ${F(d.value, 2)}) = ${F(s, 2)}`],
        ['Probability of a loss:', T`${F(1 - p.value, 2)}\cdot 4\% + ${F(p.value, 2)}\cdot ${s < 1 ? '100' : '0'}\% = ${P(l, 1)}`],
        ['Whether the premium for illiquidity is earned is decided by one’s own balance sheet, not by the fund.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2rm/perisk', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · Earlier edition',
    title: 'Measuring Private Equity Risk',
    lead: 'The regulator demands a figure: how much can you lose in a year at 99.5%? But there is no market, prices are opinions, and the fund will tell the truth only in ten years. How to calculate value at risk for something that has no daily price, and which question would be a better one?',
    tex: T`\text{risk} = \htmlClass{c-beta}{\text{loss of value}} + \htmlClass{c-prem}{\text{lack of cash}}`,
    legend: [['c-beta', 'capital and market risk'], ['c-prem', 'funding and liquidity risk']],
    story: [
      ['pk-typ', '<rect x="14" y="8" width="42" height="21" fill="currentColor"/><rect x="64" y="8" width="42" height="21" fill="var(--hero-accent)"/><rect x="14" y="35" width="42" height="21" fill="var(--hero-accent)" opacity=".6"/><rect x="64" y="35" width="42" height="21" fill="currentColor" opacity=".5"/>', 'Types of risk', 'Four of them'],
      ['pk-val', '<path d="M8 30 Q24 58 44 48 T112 8" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 30 H112" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Value and cash flow', 'What is a fund worth?'],
      ['pk-var', '<path d="M8 56 Q30 56 40 28 Q50 4 62 28 Q76 54 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 56 Q24 56 34 42 V56 Z" fill="var(--hero-accent)"/>', 'VaR', 'Two methods'],
      ['pk-cf', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><path d="M24 32 V52 M44 32 V56 M64 32 V44" stroke="var(--hero-accent)" stroke-width="9"/><path d="M84 32 V20 M102 32 V12" stroke="currentColor" stroke-width="9"/>', 'Cash flow at risk', 'The better question'],
    ],
    secs: [
      ['pk-theory', 'Theory', 'Theory: risk without a market', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Net asset value (NAV)</b><p>Estimated value of the fund’s holdings, less debts.</p></div>
<div><b>Undrawn commitment</b><p>Part promised but not yet called.</p></div>
<div><b>Blind pool</b><p>At commitment the later investments are unknown.</p></div>
<div><b>Buy-to-sell</b><p>Purchase with a plan and date for selling.</p></div>
<div><b>Buy-to-keep</b><p>Purchase for the long term, without exit planned.</p></div>
<div><b>TVPI</b><p>(Distributions + NAV) / money paid in.</p></div>
<div><b>Economic capital</b><p>Capital needed to absorb unexpected losses.</p></div>
<div><b>Cash flow at risk (CFaR)</b><p>Adverse deviation of cash flow from plan with a given probability.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Cash flow at risk was devised for people with factories rather than trading rooms. In the 1990s the pharmaceutical group Merck had to decide how much of its foreign revenue to hedge. The daily value of a laboratory interested nobody; but if the dollar became strong, there would be too little cash for research. So they simulated not values but yearly cash flows, and asked: how probable is it that the research plan cannot be financed? An investor in private funds is closer to Merck than to a bond trader. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: risk is a question of whether we can wait</h3>
<p>For listed assets one number is enough: how much can the price fall before we get out? With private equity we do not get out. For someone who can hold on, only the final result counts, and with a diversified portfolio of funds it is seldom below the amount paid in. For someone who runs out of cash, the same portfolio is highly risky.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The investor holds the fund to the end.</b> The most important, and the most often tacit, assumption.</p>
<p><b>2. Funds of the past are typical of the future.</b> Heroic: strategies, prices and debt levels change.</p>
<p><b>3. Mature funds have reliable values.</b> Therefore the sample is limited to funds over a minimum age (e.g. five years).</p>
<p><b>4. The correlation between funds is captured.</b> By drawing within the same vintages or strategies.</p>
</div>`],
      ['pk-typ', 'Types of risk', 'Four types of risk', T`
<table class="t"><tr><th>Risk</th><th>What is it?</th><th>How is it measured, reduced?</th></tr>
<tr><td><b>Market</b></td><td>value estimate changes</td><td>NAV, comparison with listed companies</td></tr>
<tr><td><b>Liquidity</b></td><td>sale only with delay and discount</td><td>secondary prices; reserve</td></tr>
<tr><td><b>Funding (commitment)</b></td><td>calls cannot be paid</td><td>cash flow model, funding test</td></tr>
<tr><td><b>Capital (realisation)</b></td><td>final result below the money paid in</td><td>distribution of multiples; diversification</td></tr></table>
<viz typ>
<p>Both mistakes are expensive: whoever <b>underestimates</b> risk commits too much and may have to sell cheaply; whoever <b>overestimates</b> it (for instance by mechanical capital charges) gives up a sensible investment.</p>
<viz sell>
<p><b>Why might private equity be less risky than thought?</b> Funds diversify; managers shield companies from the market’s moods and give them follow-on money; and they invest where they have an information advantage. The argument holds only for those with access, patience and diversification. High debt in buyouts argues against it.</p>`],
      ['pk-val', 'Value and cash flow', 'What is a stake in a fund worth?', T`
<p><b>Price and value</b> are different: price is a fact of a transaction, value an opinion based on a model. For the investor (LP) three complications are added:</p>
<ol><li>They own a share in the <i>fund</i>, not in the companies: they cannot decide on sales.</li>
<li>The change in the companies’ value reaches them only later as a distribution, reduced by fees and carry.</li>
<li>They also have <b>undrawn commitments</b>, which do not appear in the net asset value.</li></ol>
<viz exp>
<p>How should commitments be treated? <b>As irrelevant</b> (as many large investors did before 2008, until calls hit them); <b>as money lying in reserve</b>, whose low return must be charged to the programme; or <b>as leverage</b>: the investor owes the money to the fund. The last view is the most cautious, but not generally accepted.</p>`],
      ['pk-var', 'VaR', 'Value at risk for funds', T`
<p>The simple way, taking the volatility of quarterly net asset values, is misleading: values are smoothed, lag behind, and follow a J-curve in young funds. Two better methods use cash flows over the entire life.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Method 1: distribution of final results</span><p class="small">Draw multiples and lives of mature funds at random (Monte Carlo), generate cash flows, add up over the portfolio, discount; the quantile gives VaR.</p></div>
<div class="fcard"><span class="flabel">Method 2: fund growth</span>$$\Delta V_i = \frac{PV_i - \overline{PV}}{T_i}$$</div></div>
<viz tv>
<viz gro>
<p><b>Caution:</b> confidence levels of 99% or 99.5% demanded by regulators (Basel, Solvency II) mean little with a few hundred funds in the database. VaR should therefore be supplemented by stress tests; its main use is to make illiquid and listed assets comparable in one report.</p>`],
      ['pk-cf', 'Cash flow at risk', 'Cash flow at risk', T`
<table class="t"><tr><th></th><th>VaR</th><th>CFaR</th></tr>
<tr><td>Question</td><td>how much value may be lost?</td><td>how much cash may be lacking?</td></tr>
<tr><td>Horizon</td><td>days, for funds one year</td><td>quarters, years</td></tr>
<tr><td>Suited to</td><td>tradable assets</td><td>companies, investors in illiquid assets</td></tr>
<tr><td>Data</td><td>prices</td><td>calls and distributions</td></tr></table>
<viz cf>
<p>Both directions count: fewer distributions and more or earlier calls. In a crisis both usually occur together. Consistent models obtain VaR and CFaR from the <i>same</i> simulated cash flows. The planning based on this: <a href="#/caia2rm/peliq">Private Equity Liquidity Management</a>.</p>`],
      ['pk-prac', 'In practice', 'How is it done in practice? An insurer convinces its supervisor', T`
<ol class="steps">
<li><b>Problem</b><span class="who">insurance company</span><p>520 million in 23 funds; the standard formula demands capital of about half the value.</p></li>
<li><b>Data</b><span class="who">risk team</span><p>1,100 European funds over six years old; own cash flows since 2004.</p></li>
<li><b>Model</b><p>20,000 scenarios; drawing in blocks by vintage, so that bad years affect all funds.</p></li>
<li><b>Result</b><p>Loss in the worst 0.5% of years: 31–38%, depending on the discount rate. They report the range.</p></li>
<li><b>Backtest</b><p>2008 was within the 1% range for value, but outside it for cash flow.</p></li>
<li><b>Correction</b><p>Stress scenario: distributions −75% for two years. Reserve +60 million.</p></li>
<li><b>Discussion</b><span class="who">supervisor</span><p>The first question is not on VaR but: “What would you sell in week three?”</p></li>
<li><b>Outcome</b><p>Internal model approved with a surcharge; quarterly CFaR report becomes compulsory.</p></li>
</ol>`],
    ],
    viz: { typ: vizTyp, exp: vizExp, tv: vizTv, gro: vizGro, cf: vizCf, sell: vizSell },
    qa: [
      ['Distinguish the four types of financial risk of an investor in private equity funds.', 'Market risk: the estimated value changes. Liquidity risk: the stake can be sold only with delay or at a discount. Funding risk: calls cannot be paid on time. Capital risk: at the end less comes back than was paid in. The first three can turn into the fourth, if the investor has to sell or defaults.', ['value estimate', 'sale', 'calls', 'final result']],
      ['Why is the volatility of net asset values an unsuitable measure of risk?', 'Values are estimated quarterly by the manager, smoothed and delayed. In young funds they reflect fees and the J-curve rather than risk. Undrawn commitments are missing. Moreover, the investor cannot sell at this value. The measure suits portfolios held indefinitely better than those bought to be sold.', ['smoothed', 'J-curve', 'commitments missing']],
      ['Describe how VaR can be derived from terminal results of mature funds.', 'Multiples and lifetimes are drawn at random from a database of mature funds, restricted to comparable vintages and strategies to capture correlation. Cash flows are generated for each fund, added up and discounted. Many repetitions give a distribution of values, from which the quantile is read. It assumes that the investor holds on to the end.', ['random draw', 'aggregation', 'quantile, assumption']],
      ['Compare VaR and CFaR.', 'VaR measures the loss of value not exceeded with a given probability; it requires prices and is suited to tradable assets over short periods. CFaR measures the shortfall of cash flows relative to plan over quarters or years. For illiquid funds lack of cash is the more relevant danger; both should come from the same simulation.', ['value vs cash', 'horizon', 'same model']],
      ['How should undrawn commitments be taken into account?', 'They are obligations: legally binding, with uncertain dates. In exposure reports net asset value plus commitments should be shown; the funding test relates them to resources. One view treats them as debt to the fund, so overcommitment is leverage. Ignoring them led to emergencies in 2008.', ['obligation', 'funding test', 'leverage']],
    ],
    probs: [
      ['Exposure (3 points)', 'Net asset value 210, undrawn commitments 260, of which 80% are expected to be called; resources 150. Assets 1,500. Exposure by three definitions? Funding test and gap?', [
        ['Exposure', T`$$14\%;\quad \frac{210 + 208}{1500} = 27.9\%;\quad \frac{470}{1500} = 31.3\%$$`],
        ['Test', T`$$150/260 = 58\%$$`],
        ['Gap', T`$$208 - 150 = 58$$`]]],
      ['Fund growth (4 points)', 'Scenarios: present value 130 with 10 years, 170 with 8, 60 with 6 years. Fair value, yearly gains, worst value after one year?', [
        ['Fair value', T`$$(130 + 170 + 60)/3 = 120$$`],
        ['Gains', T`$$+1.0;\quad +6.25;\quad -10.0$$`],
        ['Worst', T`$$110:\ -8.3\%$$`]]],
      ['Forced sale (3 points)', 'Held to the end: multiple 1.8, probability of loss 3%. With probability of 15% it must be sold at a value of 1.1 with a 35% discount. Expected multiple, probability of loss?', [
        ['Sale', T`$$1.1\cdot 0.65 = 0.715$$`],
        ['Expected', T`$$0.85\cdot 1.8 + 0.15\cdot 0.715 = 1.64$$`],
        ['Loss', T`$$0.85\cdot 3\% + 15\% = 17.6\%$$`]]],
      ['Cash flow at risk (3 points)', 'Expected net cash flow +15, volatility 40 (normal approximation), 95%. CFaR? Reserve needed?', [
        ['Worst 5%', T`$$15 - 1.645\cdot 40 = -50.8$$`],
        ['CFaR', T`$$15 - (-50.8) = 65.8$$`],
        ['Reserve', '50.8']]],
      ['Evaluate (3 points)', '“Our funds’ quarterly volatility is 3%, that is 6% a year; so VaR at 99% is 14%.” Evaluate.', [
        ['Smoothing', 'Autocorrelation makes the square root rule wrong; true volatility is much higher.'],
        ['Distribution', 'Not normal; few data for 99%.'],
        ['Missing', 'Commitments, forced sale and discount.']]],
    ],
    vignette: '<p><b>Case.</b> Pension fund Aurelian (2.4 billion) has private equity funds with a net asset value of 190 million and undrawn commitments of 320 million. Risk officer Desta Whitcombe reports: “Exposure 7.9%; the yearly volatility of values is 7%.” Resources held for calls: 120 million; “the rest will come from distributions”.</p><p>Consultant Ruben Achterberg simulates with a database of mature funds: with 16 funds held to the end the probability of loss is 5%. Next year he expects a net cash flow of −10 million, in the worst 5% −95 million. A forced sale of stakes would be possible at a discount of 40%.</p>',
    mcq: [
      ['Exposure including all commitments:', ['21.3%', '7.9%', '13.3%', '29.2%'], 0, '510 / 2,400.'],
      ['Funding test (resources / commitments):', ['37.5%', '63.2%', '266.7%', '23.5%'], 0, '120 / 320.'],
      ['The statement “the rest will come from distributions” is a hidden:', ['overcommitment with funding risk', 'hedge', 'measure of capital risk', 'arbitrage'], 0, 'Commitments of 320 face resources of 120. If distributions fail to appear, the money is missing.'],
      ['The volatility of 7% is:', ['understated by smoothing', 'overstated by daily prices', 'exact', 'equal to CFaR'], 0, 'Values are estimated each quarter and adapt slowly. Their fluctuation says little about the risk.'],
      ['Cash flow at risk (deviation from the plan):', ['85 million', '95 million', '105 million', '10 million'], 0, '−10 − (−95).'],
      ['Is the reserve sufficient in the worst 5%?', ['yes: 120 against 95 million', 'no: 120 against 320', 'no: 95 against 190', 'cannot be determined, as VaR is unknown'], 0, 'Cash flow at risk of 95 is below 120. That commitments are 320 is only relevant if everything were called at the same time.'],
      ['The probability of loss of 5% holds only if:', ['the fund can hold on to the end', 'markets rise', 'commitments are ignored', 'values are published daily'], 0, 'Losses in between disappear in this figure. Whoever has to sell early gets the price of the day.'],
      ['A stake with a net asset value of 100 brings in a forced sale:', ['60', '40', '100', '140'], 0, '100 · (1 − 40%) = 60. The danger comes from the need to sell, not from the fund itself.'],
      ['Correlation between funds is included in the simulation by:', ['drawing within the same vintages or strategies', 'a higher number of runs', 'a lower discount rate', 'longer lives'], 0, 'Funds from the same years experienced the same crisis. Drawing them jointly preserves this relationship.'],
      ['Why are only mature funds used in the sample?', ['their results depend less on estimated values', 'they have more commitments', 'young ones have no fees', 'the law requires it'], 0, 'Almost everything has been paid out already. In young funds, a large part consists of the manager’s estimates.'],
      ['In the fund growth method the yearly gain is:', ['(present value of the scenario − average) / remaining life', 'net asset value · volatility', 'TVPI − 1', 'IRR · remaining life'], 0, 'The gain compared with the average is spread over the remaining years, which gives a figure comparable with yearly losses.'],
      ['Buy-to-keep differs from buy-to-sell in that it has:', ['no planned exit', 'more debt', 'no risk', 'daily prices'], 0, 'One wants to keep the stake for good. What counts is the income, not the price of a sale.'],
    ],
    sum: {
      formulas: [['exposure', '(NAV + undrawn) / assets', ''], ['funding test', 'resources / undrawn', ''], ['growth in scenario i', T`$(PV_i-\overline{PV})/T_i$`, ''], ['CFaR', 'expected − quantile of the cash flow', '']],
      mistakes: [['NAV = risk exposure.', 'Commitments are part of it.'], ['Low volatility of NAV.', 'Smoothing.'], ['99.5% from 200 funds.', 'Report ranges, use stress tests.'], ['VaR is enough.', 'Lack of cash comes first.']],
      terms: [['Solvency II', 'EU rules on insurers’ capital'], ['Monte Carlo', 'simulation with random draws'], ['terminal wealth dispersion', 'spread of final results'], ['carry', 'manager’s share of profit'], ['economic capital', 'buffer against unexpected loss'], ['backtest', 'checking a model against the past']],
      goals: [['Types of risk', '<a href="#pk-typ">Part 1</a>, T1, P3'], ['Value and cash flow', '<a href="#pk-val">Part 2</a>, T5, P1'], ['VaR', '<a href="#pk-var">Part 3</a>, T2–T3, P2, P5'], ['Cash flow at risk', '<a href="#pk-cf">Part 4</a>, T4, P4']],
      note: 'This topic had its own chapter in the 3rd edition. Previous: <a href="#/caia2rm/pepf">Private Equity Portfolio Design</a>. Next: <a href="#/caia2rm/peliq">Private Equity Liquidity Management</a>.',
    },
    defs: { PV: ['Present value of scenario i', ''], PVb: ['Average present value', 'fair value'], T: ['Remaining life in scenario i', ''], dV: ['Yearly gain in scenario i', ''] },
    symbols: [['PV_i', 'PV'], [T`\overline{PV}`, 'PVb'], ['T_i', 'T'], [T`\Delta V_i`, 'dV']],
    terms: [['secondary market', 'Market for existing fund stakes.'], ['carry', 'The manager’s share of the profit.'], ['J-curve', 'First negative, later positive course of a fund’s results.'], ['overcommitment', 'Committing more than the resources available.'], ['stress tests', 'Calculation of losses in assumed extreme situations.'], ['discount rate', 'Rate for converting future amounts to present value.'], ['quantile', 'Value below which a given share of results lies.']],
  });
})();
