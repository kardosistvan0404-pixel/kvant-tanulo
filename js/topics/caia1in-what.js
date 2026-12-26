/* CAIA Level I · Introduction and Tools · What Is an Alternative Investment?
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), yr = v => n0(v) + ' years', mo = v => n0(v) + ' months';

  const vizCat = root => caseLab(root, 'Which of the four families does it belong to?', 'Real assets, hedge funds, private equity (with private debt), structured products.', [
    ['A fund buys a pine forest, and decides each year whether to cut or to let the trees grow.', 0, '', 'Timberland: a real asset with regular management decisions.'],
    ['A fund buys 100% of a listed packaging company, financing 60% of the price with loans secured on the company.', 2, '', 'Leveraged buyout, that is private equity.'],
    ['A security pays only if at most 7% of a loan pool is lost; others bear the first losses.', 3, '', 'A tranche: cash flows of a pool divided by seniority.'],
    ['A lightly regulated private pool goes long one oil company and short another, with threefold leverage.', 1, '', 'Hedge fund: private vehicle, freedom in leverage and short selling.'],
    ['A lender gives subordinated debt with warrants to a medium-sized company.', 2, '', 'Mezzanine financing, treated together with private equity because of its equity-like risk.'],
    ['An investor owns the royalty rights to a film library.', 0, '', 'Intellectual property is intangible, but it is still a real asset, not a financial claim.'],
    ['A bank note repays the capital in full, and pays 70% of the rise of an index.', 3, '', 'Equity-linked structured product.'],
  ], ['Real assets', 'Hedge funds', 'Private equity', 'Structured products']);

  function vizDiv(root) {
    const f = frame(root, 'Why hold something that is risky in itself?', 'Portfolio of shares and bonds: 6% return, 10% volatility. We replace part of it with an alternative.');
    const v = slider(f.ctr, { label: 'Volatility of the alternative', min: 0.04, max: 0.3, step: 0.01, value: 0.16, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation with the portfolio', min: -0.5, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Weight', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const s = x => Math.sqrt(((1 - x) * 0.1) ** 2 + (x * v.value) ** 2 + 2 * x * (1 - x) * 0.1 * v.value * r.value), X = linspace(0, 1, 60), d = 0.01 + v.value ** 2 - 2 * 0.1 * v.value * r.value, m = d < 1e-9 ? 0 : Math.min(1, Math.max(0, (0.01 - 0.1 * v.value * r.value) / d));
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Weight of the alternative', format: p0 }, y: { domain: [0, Math.max(0.11, v.value) * 1.08], label: 'Volatility', format: p0 }, series: [{ type: 'hline', value: 0.1, color: MUTED }, { type: 'line', data: X.map(x => [x, s(x)]), color: C1, width: 3 }, { type: 'points', data: [[m, s(m)]], color: C4, r: 6 }, { type: 'points', data: [[w.value, s(w.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(s(w.value))}</b> (alone the alternative has ${p0(v.value)})</span><span>Lowest risk at a weight of <b>${p0(m)}</b></span>`;
      explain(f.calc, [
        ['Variance of the mix:', T`\small ${F(1 - w.value, 2)}^2\cdot 0.10^2 + ${F(w.value, 2)}^2\cdot ${F(v.value, 2)}^2 + 2\cdot ${F(1 - w.value, 2)}\cdot ${F(w.value, 2)}\cdot 0.10\cdot ${F(v.value, 2)}\cdot(${F(r.value, 2)}) = ${F(s(w.value) ** 2, 5)}`],
        ['Its square root:', T`\sqrt{${F(s(w.value) ** 2, 5)}} = ${P(s(w.value), 1)}`],
        ['The first small amount reduces risk whenever correlation is below σ(portfolio)/σ(alternative):', T`\frac{0.10}{${F(v.value, 2)}} = ${F(0.1 / v.value, 2)}`],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'What does it cost to sell an illiquid asset in a hurry?', 'Value 100. The expected price approaches the value as the search for buyers continues; waiting has a cost, too.');
    const d = slider(f.ctr, { label: 'Discount on an immediate sale', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Discount halves in', min: 0.5, max: 12, step: 0.5, value: 3, format: v => n1(v) + ' months' }, upd);
    const c = slider(f.ctr, { label: 'Cost of waiting a year', min: 0, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'We sell after', min: 0, max: 36, step: 1, value: 2, format: mo }, upd);
    function upd() {
      const g = x => 100 * (1 - d.value * 0.5 ** (x / k.value)) * (1 + c.value) ** (-x / 12), X = linspace(0, 36, 72), Y = X.map(x => [x, g(x)]), b = Y.reduce((a, q) => q[1] > a[1] ? q : a);
      draw(f.plot, { height: 200, x: { domain: [0, 36], label: 'Months of searching', format: n0 }, y: { domain: [Math.min(...Y.map(q => q[1])) - 3, 101], label: 'Value today of the proceeds', format: n0 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [b], color: C4, r: 6 }, { type: 'points', data: [[t.value, g(t.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Sale after ${n0(t.value)} months: <b>${n1(g(t.value))}</b></span><span>Best time: <b>${n1(b[0])} months</b>, ${n1(b[1])}</span>`;
      explain(f.calc, [
        ['Expected price:', T`100\cdot\left(1 - ${F(d.value, 2)}\cdot 0.5^{${n0(t.value)}/${F(k.value, 1)}}\right) = ${F(100 * (1 - d.value * 0.5 ** (t.value / k.value)), 1)}`],
        ['Discounted with the cost of waiting:', T`\frac{${F(100 * (1 - d.value * 0.5 ** (t.value / k.value)), 1)}}{${F(1 + c.value, 2)}^{${n0(t.value)}/12}} = ${F(g(t.value), 1)}`],
        ['Whoever never has to sell in a hurry can earn an illiquidity premium. Whoever may have to should not count on it.', null],
      ]);
    }
    upd();
  }

  function vizShape(root) {
    const f = frame(root, 'Same mean, same volatility, different danger', 'Returns of a fund which earns a small steady gain in most months and a large loss in a few, against a normal distribution.');
    const p = slider(f.ctr, { label: 'Probability of a bad month', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gain in a usual month', min: 0.002, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in a bad month', min: -0.2, max: -0.01, step: 0.01, value: -0.08, format: p0 }, upd);
    function upd() {
      const s0 = 0.006, q = p.value, m = (1 - q) * g.value + q * l.value, V = (1 - q) * (s0 ** 2 + (g.value - m) ** 2) + q * ((2 * s0) ** 2 + (l.value - m) ** 2), s = Math.sqrt(V), th = (a, sd) => (a - m) ** 3 + 3 * (a - m) * sd ** 2, fo = (a, sd) => (a - m) ** 4 + 6 * (a - m) ** 2 * sd ** 2 + 3 * sd ** 4, sk = ((1 - q) * th(g.value, s0) + q * th(l.value, 2 * s0)) / s ** 3, ku = ((1 - q) * fo(g.value, s0) + q * fo(l.value, 2 * s0)) / s ** 4 - 3;
      const pd = x => (1 - q) * normPdf((x - g.value) / s0) / s0 + q * normPdf((x - l.value) / (2 * s0)) / (2 * s0), X = linspace(-0.24, 0.06, 300), M = Math.max(...X.map(pd)), cut = m - 3 * s, P3 = (1 - q) * normCdf((cut - g.value) / s0) + q * normCdf((cut - l.value) / (2 * s0));
      draw(f.plot, { height: 210, x: { domain: [-0.24, 0.06], label: 'Monthly return', format: p0 }, y: { domain: [0, M * 1.08], label: 'Density', format: n0 }, legend: [{ label: 'fund', color: C1 }, { label: 'normal with the same mean and volatility', color: C4 }], series: [{ type: 'vline', value: cut, color: C2 }, { type: 'line', data: X.map(x => [x, normPdf((x - m) / s) / s]), color: C4, width: 2.5 }, { type: 'line', data: X.map(x => [x, pd(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Mean <b>${h1(m)}</b>, volatility <b>${p1(s)}</b></span><span>Skewness <b>${n2(sk)}</b>, excess kurtosis <b>${n1(ku)}</b></span><span>Loss beyond 3σ: <b>${p1(P3)}</b> instead of 0.1%</span>`;
      explain(f.calc, [
        ['Mean:', T`${F(1 - q, 2)}\cdot ${P(g.value, 1)} + ${F(q, 2)}\cdot(${P(l.value, 0)}) = ${P(m, 2)}`],
        ['Three standard deviations below it:', T`${P(m, 2)} - 3\cdot ${P(s, 2)} = ${P(cut, 1)}`],
        ['Mean and volatility say nothing about the hidden bump on the left. That is why skewness, kurtosis and tail measures are needed for alternatives.', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Appraised values: calm on the surface', 'Reported return = part of the true return + part of last quarter’s reported return. Forty quarters.');
    const a = slider(f.ctr, { label: 'Weight of the latest true return', min: 0.1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    let seed = 7; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), z = () => normal(R), tr = Array.from({ length: 41 }, () => 0.02 + 0.07 * z()), re = [tr[0]]; for (let i = 1; i <= 40; i++) re.push(a.value * tr[i] + (1 - a.value) * re[i - 1]);
      const cum = r => { let v = 100; return r.map((x, i) => [i, i ? v *= 1 + x : v]); }, A = cum(tr), B = cum(re), Y = [...A, ...B].map(q => q[1]), th = Math.sqrt(a.value / (2 - a.value));
      draw(f.plot, { height: 210, x: { domain: [0, 40], label: 'Quarters', format: n0 }, y: { domain: [Math.min(...Y) * 0.92, Math.max(...Y) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'true', color: C4 }, { label: 'appraised', color: C1 }], series: [{ type: 'line', data: A, color: C4, width: 2 }, { type: 'line', data: B, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>True volatility a quarter: <b>7.0%</b></span><span>Reported: <b>${p1(0.07 * th)}</b></span><span>Autocorrelation of reported returns: <b>${n2(1 - a.value)}</b></span>`;
      explain(f.calc, [
        ['Reported volatility in the long run:', T`7\%\cdot\sqrt{\frac{${F(a.value, 2)}}{2 - ${F(a.value, 2)}}} = ${P(0.07 * th, 1)}`],
        ['The asset has not become safer; only its measurement is slow. Correlation with shares is understated for the same reason.', null],
      ]);
    }
    upd();
  }

  function vizStd(root) {
    const f = frame(root, 'Absolute or relative return: against what do we judge?', 'Riskless rate 3%. Market-neutral fund: 3% + alpha. Long-only fund: beta 1 + alpha.');
    const m = slider(f.ctr, { label: 'Return of the share market', min: -0.4, max: 0.4, step: 0.01, value: -0.18, format: h0 }, upd);
    const a = slider(f.ctr, { label: 'Alpha of the market-neutral fund', min: -0.05, max: 0.1, step: 0.005, value: 0.03, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Alpha of the long-only fund', min: -0.05, max: 0.1, step: 0.005, value: 0.04, format: h1 }, upd);
    function upd() {
      const A = 0.03 + a.value, B = m.value + b.value;
      f.plot.innerHTML = table(['Fund', 'Return', 'Its standard', 'Active return', 'Verdict'], [['Market neutral', h1(A), 'absolute: riskless 3%', h1(a.value), a.value > 0 ? 'successful' : 'not successful'], ['Long-only global shares', h1(B), `relative: market ${h1(m.value)}`, h1(b.value), b.value > 0 ? 'successful' : 'not successful']]);
      f.out.innerHTML = `<span>${B < 0 && b.value > 0 ? 'The long-only fund <b>lost money and still beat its benchmark</b>' : 'Each fund is judged only against its own standard'}</span>`;
      explain(f.calc, [
        ['Active return of the market-neutral fund:', T`${P(A, 1)} - 3.0\% = ${P(a.value, 1)}`],
        ['Of the long-only fund:', T`${P(B, 1)} - (${P(m.value, 1)}) = ${P(b.value, 1)}`],
        ['If one mixed up the standards, the market-neutral manager would look brilliant in a crash and lazy in a boom, with the same skill.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'From pure arbitrage to a bet: what if prices do not converge?', 'We buy at 98 and sell a similar asset short at 100. They converge with a given probability; otherwise the gap widens. Ten times leveraged.');
    const p = slider(f.ctr, { label: 'Probability of convergence', min: 0.5, max: 1, step: 0.01, value: 0.93, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gap if they do not converge', min: 2, max: 30, step: 1, value: 14, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage', min: 1, max: 20, step: 1, value: 10, format: v => n0(v) + '×' }, upd);
    function upd() {
      const w = 2, x = -(g.value - 2), E = p.value * w + (1 - p.value) * x, e = l.value / 98;
      f.plot.innerHTML = bars([['Converges', w * e, C3], ['Gap widens', x * e, C2], ['Expected', E * e, C4]].map(([t, v, c]) => ({ label: t, off: v < 0 ? Math.max(0, 50 + v * 40) : 50, w: Math.min(50, Math.abs(v) * 40), color: c, text: h0(v) })));
      f.out.innerHTML = `<span>Expected return on own capital: <b>${h1(E * e)}</b></span><span>${p.value === 1 ? '<b>Pure arbitrage</b>: no loss is possible' : x * e <= -1 ? '<b>Own capital may be lost entirely</b>' : 'Risk arbitrage: a small gain often, a large loss rarely'}</span>`;
      explain(f.calc, [
        ['Expected gain per pair:', T`${F(p.value, 2)}\cdot 2 + ${F(1 - p.value, 2)}\cdot(${F(x, 0)}) = ${F(E, 2)}`],
        ['On own capital:', T`\frac{${F(E, 2)}}{98}\cdot ${l.value} = ${P(E * e, 1)}`],
        ['Identical assets and simultaneous trades: pure arbitrage. Merely similar assets, or a time gap: the word arbitrage is used loosely, and risk remains.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/what', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'What Is an Alternative Investment?',
    lead: 'There is no official border between traditional and alternative. In this chapter we approach it from four sides: what the asset is, how it is structured, how its returns behave, and with what tools it has to be analysed.',
    tex: T`R_p - R_B = \htmlClass{c-beta}{\text{active return}}`,
    legend: [['c-beta', 'what we pay the manager for']],
    story: [
      ['wh-types', '<rect x="10" y="10" width="44" height="20" fill="none" stroke="currentColor" stroke-width="4"/><rect x="66" y="10" width="44" height="20" fill="none" stroke="currentColor" stroke-width="4"/><rect x="10" y="38" width="44" height="20" fill="none" stroke="currentColor" stroke-width="4"/><rect x="66" y="38" width="44" height="20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Four families', 'Real assets, hedge funds, private equity, structured products'],
      ['wh-struct', '<path d="M60 8 V22 M24 40 V28 H96 V40 M60 22 V40" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="7" fill="var(--hero-accent)"/><circle cx="24" cy="48" r="7" fill="currentColor"/><circle cx="60" cy="48" r="7" fill="currentColor"/><circle cx="96" cy="48" r="7" fill="currentColor"/>', 'Structures', 'Eight distinguishing features'],
      ['wh-return', '<path d="M8 56 C40 56 46 10 66 10 C84 10 88 56 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 52 C22 40 26 40 36 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Returns and methods', 'Diversifying, illiquid, inefficient, not normal'],
      ['wh-goals', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="4" fill="var(--hero-accent)"/>', 'Goals', 'Active management, standards, arbitrage'],
    ],
    secs: [
      ['wh-theory', 'Theory', 'Theory: a family without a common surname', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment</b><p>Consumption postponed in the hope of later benefit.</p></div>
<div><b>Institutional quality</b><p>What a pension fund could sensibly hold.</p></div>
<div><b>Real asset</b><p>Direct ownership of something used in production or consumption.</p></div>
<div><b>Diversifier</b><p>Held mainly because it moves differently.</p></div>
<div><b>Illiquid</b><p>Traded rarely or in small volume.</p></div>
<div><b>Lumpy asset</b><p>Can be bought only in large, indivisible units.</p></div>
<div><b>Active return / risk</b><p>Deviation from the benchmark / its fluctuation.</p></div>
<div><b>Pure arbitrage</b><p>Riskless profit from two prices of the same thing.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>What counts as traditional changes from century to century. For a landowner around 1800 it was shares that were a strange gamble, and land was the normal investment. In 1949 <b>Alfred Winslow Jones</b>, a sociologist and journalist, set up the partnership usually regarded as the first hedge fund; three years earlier <b>Georges Doriot</b> had founded the American Research and Development Corporation, an early venture capital company. The great turn came with <b>David Swensen</b>, who from 1985 rebuilt the Yale endowment around alternatives. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>An investment is alternative if <b>the usual tools are clearly not enough for it</b>. If price is not quoted daily, if returns are not close to normal, if the manager’s decision matters more than the asset, then the methods made for listed shares and bonds mislead. The name is less important than the question: which of the usual assumptions fails here?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The category tells us about the risk.</b> Only roughly: a listed property company behaves partly like a share, partly like a building.</p>
<p><b>2. Low measured correlation is genuine.</b> With appraised values it may come only from slow measurement.</p>
<p><b>3. Illiquidity is rewarded.</b> Only if we pay a lower price for the asset, and do not have to sell in a hurry.</p>
<p><b>4. Inefficiency can be exploited.</b> In a less competitive market it is easier to win, but only for the better informed.</p>
</div>`],
      ['wh-types', 'Families', 'Four families of alternatives', T`
<p>“Everything that is not a listed share, bond or cash” is too broad a definition: a stamp collection would also fit. The CAIA curriculum deals with investments of institutional quality, in four families.</p>
<table class="t"><tr><th>Family</th><th>Members</th><th>Where does the return come from?</th></tr>
<tr><td>Real assets</td><td>natural resources, commodities, land, timber, property, infrastructure, intellectual property</td><td>use, rent, price</td></tr>
<tr><td>Hedge funds</td><td>macro, managed futures, event-driven, relative value, equity</td><td>skill, risk premia</td></tr>
<tr><td>Private equity and debt</td><td>venture, growth, buyout; mezzanine, distressed, direct lending</td><td>control, financing, illiquidity</td></tr>
<tr><td>Structured products</td><td>tranches, credit derivatives, equity-linked notes</td><td>division and reshaping of cash flows</td></tr></table>
<viz cat>
<p><b>Natural resources or commodities?</b> Oil in the ground is a natural resource, oil in the barrel is a commodity. <b>Operationally focused</b> real assets (property, farmland, infrastructure, intellectual property) depend heavily on managers’ decisions. A patent is intangible, yet it is a real asset, because it helps production directly; a share is a financial claim on the results.</p>
<table class="t"><tr><th>Alternative</th><th>Borderline</th><th>Traditional</th></tr>
<tr><td>private equity</td><td>listed companies of private equity type</td><td>listed shares</td></tr>
<tr><td>directly owned property</td><td>listed property trusts (REITs)</td><td>shares of a hotel operator</td></tr>
<tr><td>hedge fund</td><td>liquid alternative mutual fund</td><td>share fund</td></tr>
<tr><td>CDO tranche</td><td>simple credit default swap</td><td>corporate bond</td></tr></table>
<p><b>History:</b> in the nineteenth century institutions held government bonds, mortgages and property; shares became accepted from the 1920s, private equity and hedge funds from the 1980s, when the law began to examine the risk of the <b>whole portfolio</b> rather than that of each asset alone. That is the point where a risky but independent asset became acceptable.</p>`],
      ['wh-struct', 'Structures', 'Structures: eight distinguishing features', T`
<deal cuts>
<table class="t"><tr><th>Feature</th><th>What does it change?</th><th>Example</th></tr>
<tr><td>1. Regulation and tax</td><td>which products come into being at all</td><td>private pool with few investors</td></tr>
<tr><td>2. Structuring</td><td>divides cash flows by risk and time</td><td>senior and junior tranche</td></tr>
<tr><td>3. Trading strategy</td><td>changes the return of the underlying</td><td>rapid switching between long and short</td></tr>
<tr><td>4. Compensation</td><td>incentives of the manager</td><td>performance fee</td></tr>
<tr><td>5. Institutions</td><td>listed or not, who may hold it</td><td>hotel through a share or directly</td></tr>
<tr><td>6. Information asymmetry</td><td>who knows more?</td><td>private placement without prospectus</td></tr>
<tr><td>7. Incomplete markets</td><td>what we want cannot be bought exactly</td><td>large minimum investment, no hedge</td></tr>
<tr><td>8. Innovation</td><td>no past data</td><td>start-up, new contract type</td></tr></table>
<p>Structures shape the returns of the investment just as the material shapes a statue: the same building is a calm, rarely valued asset in a private fund, and a daily fluctuating share when listed.</p>`],
      ['wh-return', 'Returns', 'Return characteristics and methods of analysis', T`
<h3>1. Diversifying</h3>
<viz dvs>
<p>An <b>absolute return product</b> is hardly correlated with traditional markets. But many alternatives are: private equity and shares ultimately depend on the same economy, so low correlation is a frequent feature, not a definition.</p>
<h3>2. Illiquid</h3>
<viz liq>
<h3>3. Inefficient</h3>
<p>Where there are few well-informed traders and short selling is expensive, price may be far from value. This is an opportunity for those who know more, and a danger for the rest: somebody has to be on the other side.</p>
<h3>4. Not normal</h3>
<viz shape>
<p>Why? Returns are measured over longer intervals because of rare trading, there are option-like payoffs and leverage inside, and active trading changes exposure all the time.</p>
<h3>Methods which follow</h3>
<table class="t"><tr><th>Traditional</th><th>Alternative</th></tr>
<tr><td>return from daily prices</td><td>internal rate of return, multiples, notional principal</td></tr>
<tr><td>mean and variance</td><td>skewness, kurtosis, tail measures</td></tr>
<tr><td>valuation from financial statements</td><td>options, appraisal, cash flows of a contract</td></tr>
<tr><td>choice of securities</td><td>choice of managers, due diligence</td></tr>
<tr><td>continuous rebalancing</td><td>commitments, pacing, long-term plan</td></tr></table>
<viz smooth>`],
      ['wh-goals', 'Goals', 'Goals of alternative investing', T`
<p><b>Active management:</b> almost every alternative is actively managed, so the main question is whether the manager adds value. <b>Active risk</b> is the fluctuation around the benchmark, <b>active return</b> the average deviation.</p>
<viz std>
<p><b>Arbitrage and return enhancement</b></p>
<viz arb>
<p>A <b>return enhancer</b> is included for higher return, a <b>return diversifier</b> for lower risk. The same asset may play both roles: what matters is what we expect from it in <i>our</i> portfolio. Other goals: protection against inflation, stable income, and avoiding regulation or tax, which is a legitimate motive but not in itself a source of value.</p>`],
      ['wh-prac', 'In practice', 'How is it done in practice? A first alternative allocation', T`
<ol class="steps">
<li><b>Question</b><span class="who">board</span><p>A foundation with 400 million has only shares and bonds. Why change?</p></li>
<li><b>Role</b><span class="who">CIO</span><p>Two roles are named: diversifier (10%) and return enhancer (10%).</p></li>
<li><b>Which assumption fails?</b><p>Private equity: no daily price. Merger arbitrage: negative skewness.</p></li>
<li><b>True risk</b><span class="who">analyst</span><p>Reported property volatility of 4% is unsmoothed to 11%.</p></li>
<li><b>Liquidity</b><p>Yearly spending is 18 million; at least three years of it stays liquid.</p></li>
<li><b>Standard</b><p>Diversifiers: cash + 3%. Private equity: listed shares + 3% over ten years.</p></li>
<li><b>Access</b><p>Fund of funds first, then direct selection with own staff.</p></li>
<li><b>Review</b><p>Yearly: does it still do what it was bought for?</p></li>
</ol>`],
    ],
    deals: {
      cuts: { w: 740, h: 270, aria: 'Partition of the cash flows of an asset', nodes: { A: { x: 105, y: 130, label: 'Asset pool', sub: 'cash flows', kind: 'bank', w: 130 }, S: { x: 370, y: 130, label: 'Structure', sub: 'rules of division', kind: 'mkt', w: 140 }, X: { x: 640, y: 50, label: 'Senior', sub: 'paid first', kind: 'me', w: 120 }, Y: { x: 640, y: 210, label: 'Junior', sub: 'what is left', kind: 'me', w: 120 } }, edges: [{ from: 'A', to: 'S', label: 'all income', color: 'c1' }, { from: 'S', to: 'X', label: 'safer', color: 'c3' }, { from: 'S', to: 'Y', label: 'riskier', color: 'c2' }], caption: 'Even an ordinary company is a structured product: bonds are the senior and shares the junior claim on the same assets.' },
    },
    viz: { cat: vizCat, dvs: vizDiv, liq: vizLiq, shape: vizShape, smooth: vizSmooth, std: vizStd, arb: vizArb },
    qa: [
      ['Why is “everything except shares, bonds and cash” a poor definition of alternative investments?', 'It is too broad: it would include education, collections, or planting a tree. It says only what alternatives are not, and gives no help in analysing them. The curriculum restricts itself to institutional-quality investments, lists four families, and adds characteristics of structure, return and method.', ['too broad', 'institutional quality', 'four families']],
      ['Which return characteristics distinguish alternatives from traditional investments?', 'They diversify, are often illiquid, are traded in less efficient markets, and their returns are not normally distributed. None of these is present in every alternative: a managed futures fund is liquid, and private equity is correlated with shares. They are typical features, not conditions.', ['diversifying', 'illiquid, inefficient', 'non-normal']],
      ['How does structure change the return of the same underlying asset?', 'By dividing cash flows (senior and junior), by leverage, by trading strategy, by fees, and by being listed or private. A hotel owned through a listed share fluctuates daily with the market; in a private fund its value is appraised quarterly, so it seems calmer. The economic asset is the same.', ['division of cash flows', 'fees and leverage', 'listed or private']],
      ['What is the difference between an absolute and a relative return standard?', 'Absolute: performance is compared with zero, a fixed or the riskless rate, independently of markets, for example with a market-neutral fund. Relative: with a changing benchmark, as with a long-only share fund. A fund with a relative standard may be successful in a year of losses.', ['riskless rate', 'benchmark', 'loss but success']],
      ['Why is the word “arbitrage” misleading in the name of hedge fund strategies?', 'Pure arbitrage is riskless: simultaneous purchase and sale of identical positions at different prices. In strategies the two sides are only similar, or are closed at different times, so the gap may widen. Return is a reward for risk and skill, often with many small gains and rare large losses, magnified by leverage.', ['identical and simultaneous', 'similar only', 'leverage, tail risk']],
    ],
    probs: [
      ['Does a risky asset reduce risk?', 'A portfolio has 9% volatility. 15% of it is replaced by an alternative with 20% volatility and a correlation of 0.05. New volatility? Up to what correlation does the first small amount reduce risk?', [
        ['Variance', T`$$0.85^2\cdot 0.09^2 + 0.15^2\cdot 0.20^2 + 2\cdot 0.85\cdot 0.15\cdot 0.09\cdot 0.20\cdot 0.05 = 0.00698$$`],
        ['Volatility', T`$$\sqrt{0.00698} = 8.4\%$$`],
        ['Limit', T`$$\rho \lt 0.09/0.20 = 0.45$$`]]],
      ['Active return', 'Fund A (global shares) earns −7%, its benchmark −11%. Fund B (market neutral) earns 4.5%, the riskless rate is 3%. Which was more successful?', [
        ['A', T`$$-7\% - (-11\%) = +4\%$$`],
        ['B', T`$$4.5\% - 3\% = +1.5\%$$`],
        ['Assessment', 'Both were successful by their own standard. The two active returns can only be compared with their active risks: 4% with 10% active risk is less than 1.5% with 2%.']]],
      ['Risk arbitrage', 'A spread position gains 1.5 with a probability of 95%, and loses 20 with 5%. Expected gain? With what probability of success is it zero?', [
        ['Expected', T`$$0.95\cdot 1.5 - 0.05\cdot 20 = 0.425$$`],
        ['Break-even', T`$$p\cdot 1.5 = (1 - p)\cdot 20 \;\Rightarrow\; p = \frac{20}{21.5} = 93.0\%$$`],
        ['Meaning', 'An error of two percentage points in the estimated probability is enough to make the strategy a losing one.']]],
      ['Smoothed volatility', 'Appraised quarterly volatility of a property fund is 2.5%; the weight of the latest true return in the appraisal is 0.35. Estimated true volatility, also per year?', [
        ['Factor', T`$$\sqrt{\frac{0.35}{2 - 0.35}} = 0.461$$`],
        ['True, quarterly', T`$$2.5\%/0.461 = 5.4\%$$`],
        ['Yearly', T`$$5.4\%\cdot\sqrt{4} = 10.9\%$$`]]],
      ['Forced sale', 'An asset worth 80 million could be sold for 95% of its value in nine months, or at once for 78%. The cost of capital is 10% a year. Which is better, and what is the cost of haste?', [
        ['Later, in today’s value', T`$$\frac{0.95\cdot 80}{1.10^{0.75}} = 70.8$$`],
        ['At once', T`$$0.78\cdot 80 = 62.4$$`],
        ['Cost of haste', T`$$70.8 - 62.4 = 8.4\ \text{million}$$`]]],
    ],
    mcq: [
      ['Which one is NOT among the four families of the curriculum?', ['rare stamps and coins', 'real assets', 'structured products', 'hedge funds'], 0, 'Collectibles are generally not of institutional quality.'],
      ['Oil in the ground, before extraction, is:', ['a natural resource', 'a commodity', 'a financial asset', 'a structured product'], 0, 'After extraction it becomes a commodity.'],
      ['A patent is:', ['a real, intangible asset', 'a financial asset', 'a tangible asset', 'not an investment at all'], 0, 'It helps to produce something and is therefore real, although it cannot be touched.'],
      ['What distinguishes a real asset from a financial one?', ['it serves production or consumption directly', 'it can always be touched', 'it is always more liquid', 'it has no risk'], 0, 'Land, machines or patents create goods and services themselves. A financial asset is a claim on their income.'],
      ['Lumpy assets are:', ['tradable only in large units', 'always overvalued', 'homogeneous goods', 'derivatives'], 0, 'One cannot buy a hundredth of an office tower. This makes diversification more difficult.'],
      ['Which is typical of illiquid assets?', ['a quick sale brings a discount', 'their price can be observed daily', 'their volatility is overstated', 'they are always worthless in the end'], 0, 'Whoever has to sell immediately finds few buyers. Because prices are rarely observed, volatility looks understated.'],
      ['The absolute return standard compares performance with:', ['the riskless rate or zero', 'a share index', 'the median of rival funds', 'the inflation of property prices'], 0, 'The target does not depend on how the market did. Comparing with an index or rivals would be the relative standard.'],
      ['A long-only fund returns −5%, its index −9%. Its active return:', ['+4%', '−5%', '−14%', '+9%'], 0, '−5 − (−9).'],
      ['Merger arbitrage is not pure arbitrage because:', ['the merger may fail', 'it uses only one market', 'it is prohibited', 'it can never lose'], 0, 'A gain without any risk would be pure arbitrage. Here one bears the danger that the deal fails.'],
      ['An asset held mainly to lower portfolio risk is a:', ['return diversifier', 'return enhancer', 'relative return product', 'pass-through'], 0, 'It is held because of its low correlation, even with a moderate return. A return enhancer is held for its higher return.'],
      ['Appraisal-based returns typically have:', ['understated volatility', 'overstated volatility', 'negative autocorrelation', 'normal distribution'], 0, 'Smoothing lowers measured volatility.'],
      ['Markets are incomplete if:', ['not every desired exposure can be bought', 'there are too many products', 'prices are correct', 'the law forbids leverage'], 0, 'Some risks can neither be bought nor sold. New alternative products partly close such gaps.'],
    ],
    sum: {
      formulas: [['active return', T`$R_p - R_B$`, 'benchmark: own standard'], ['mix of two assets', T`$\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2$`, ''], ['first unit reduces risk, if', T`$\rho \lt \sigma_1/\sigma_2$`, '1: existing portfolio'], ['smoothed volatility', T`$\sigma\sqrt{\frac{a}{2 - a}}$`, 'a: weight of the latest return']],
      mistakes: [['Every alternative is illiquid.', 'Managed futures are among the most liquid.'], ['Low reported volatility = low risk.', 'It may be the result of appraisal.'], ['Intangible = financial asset.', 'A patent or copyright is a real asset.'], ['Arbitrage is always riskless.', 'Only pure arbitrage is.']],
      terms: [['securitisation', 'turning ownership of assets into tradable units'], ['pass-through', 'everyone receives the same proportion'], ['mezzanine', 'claim between senior debt and equity'], ['equity kicker', 'right to a share of success in a loan'], ['liquid alternative', 'alternative strategy in a regulated fund with frequent redemption'], ['incomplete market', 'not every risk can be traded']],
      goals: [['Definition and families', '<a href="#wh-types">Part 1</a>, T1'], ['Structures', '<a href="#wh-struct">Part 2</a>, T3'], ['Returns and methods', '<a href="#wh-return">Part 3</a>, T2, P1, P4–P5'], ['Goals', '<a href="#wh-goals">Part 4</a>, T4–T5, P2–P3']],
      note: 'Belongs to the introductory topic of CAIA Level I, in 2026 and 2027 alike. The CFA view of the same: <a href="#/cfa1alt/structures">Alternative Investment Features, Methods, and Structures</a>. Next: <a href="#/caia1in/environment">The Environment of Alternative Investments</a>.',
    },
    defs: { Rp: ['Return of the portfolio', ''], RB: ['Return of the benchmark', 'Or of the riskless asset for an absolute standard.'], s: ['Volatility', 'Standard deviation of returns.'], w: ['Weight in the portfolio', ''], rho: ['Correlation', 'Between −1 and 1.'], a: ['Weight of the latest true return', 'In the appraised value.'], p: ['Probability of success', ''] },
    symbols: [['R_p', 'Rp'], ['R_B', 'RB'], ['\\sigma_p^2', 's'], ['\\sigma_1^2', 's'], ['\\sigma_2^2', 's'], ['\\sigma_1', 's'], ['\\sigma_2', 's'], ['\\sigma', 's'], ['w_1', 'w'], ['w_2', 'w'], ['\\rho', 'rho'], ['a', 'a'], ['p', 'p']],
    terms: [['tranche', 'Slice of cash flows with a given place in the order of payment.'], ['warrants', 'Rights to buy shares at a fixed price, issued by the company.'], ['due diligence', 'Thorough examination before an investment.'], ['unsmoothed', 'Corrected for the delay in appraised values.'], ['Merger arbitrage', 'Buying the target, often selling the acquirer, until the deal closes.'], ['autocorrelation', 'Correlation of a series with its own past values.']],
  });
})();
