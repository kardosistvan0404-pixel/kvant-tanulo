/* CFA Level I · Economics · Reading 13: Understanding Business Cycles
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, table, band, root } = KT.tools;
  const W = 2 * Math.PI / 8;

  function vizCycle(root_) {
    const f = frame(root_, 'Three ways to look at the same cycle', 'Trend growth is 2.5% a year. Move along the 12 years. The amber marker shows where you are.');
    const t = slider(f.ctr, { label: 'Time', min: 0, max: 12, step: 0.25, value: 4, format: v => n2(v) + ' years' }, upd);
    const a = slider(f.ctr, { label: 'Strength of the cycle', min: 0.01, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const A = a.value, x = t.value, gap = u => A * Math.sin(W * u), y = u => 100 * Math.exp(0.025 * u + gap(u)), tr = u => 100 * Math.exp(0.025 * u), g = u => 0.025 + A * W * Math.cos(W * u), d1 = document.createElement('div'), d2 = document.createElement('div'), ts = linspace(0, 12, 200), gv = g(x), acc = -A * W * W * Math.sin(W * x);
      f.plot.innerHTML = ''; f.plot.append(d1, d2);
      draw(d1, { height: 250, autoFit: false, x: { domain: [0, 12], label: 'Years', format: an, ticks: 7 }, y: { domain: [90, 140], label: 'Real GDP', format: an }, legend: [{ label: 'Real GDP (classical cycle)', color: C1 }, { label: 'Long-term trend', color: MUTED }], series: [{ type: 'line', data: ts.map(u => [u, y(u)]), color: C1, width: 3 }, { type: 'line', data: ts.map(u => [u, tr(u)]), color: MUTED, width: 1.5, dash: '6 4', hover: false }, { type: 'points', data: [[x, y(x)]], color: C4, r: 8 }] });
      draw(d2, { height: 240, autoFit: false, x: { domain: [0, 12], label: 'Years', format: an, ticks: 7 }, y: { domain: [-0.09, 0.1], label: 'Percent', format: ap }, legend: [{ label: 'Distance from the trend (growth cycle)', color: C3 }, { label: 'Growth rate (growth rate cycle)', color: C5 }], series: [{ type: 'hline', value: 0 }, { type: 'vline', value: x, color: C4 }, { type: 'line', data: ts.map(u => [u, Math.exp(gap(u)) - 1]), color: C3, width: 2.5 }, { type: 'line', data: ts.map(u => [u, g(u)]), color: C5, width: 2.5 }] });
      const ph = Math.abs(gv) < 0.004 ? (acc < 0 ? 'Peak' : 'Trough') : gv > 0 ? 'Expansion' : 'Contraction';
      f.out.innerHTML = `<span>Phase: <b>${ph}</b></span><span>Growth rate: <b>${p1(gv)}</b></span><span>Distance from the trend: <b>${p1(Math.exp(gap(x)) - 1)}</b></span>`;
      explain(f.calc, [
        ['Distance of GDP from its trend (output gap):', T`\frac{${F(y(x), 1)} - ${F(tr(x), 1)}}{${F(tr(x), 1)}} = ${P(Math.exp(gap(x)) - 1, 1)}`],
        ['The growth rate is positive in an expansion and negative in a contraction:', T`${P(gv, 1)}`],
        ['The growth rate reaches its highest point long before the level does. When it starts to fall, GDP is still rising. This is why the growth rate cycle shows the turning points earliest.', null],
      ]);
    }
    upd();
  }

  function vizInv(root_) {
    const f = frame(root_, 'Why do inventories swing?', 'Firms want inventories worth 1.4 months of sales, but they notice changes in sales only after a delay.');
    const l = slider(f.ctr, { label: 'Delay in noticing', min: 0, max: 6, step: 1, value: 3, format: v => v + ' months' }, upd);
    function upd() {
      const Lg = l.value, S = m => 100 + 8 * Math.sin(2 * Math.PI * m / 48), pr = [], ra = [], sa = []; let I = 140;
      for (let m = -48; m <= 96; m++) { const e = S(m - Lg), p = e + (1.4 * e - I) / 4; I += p - S(m); if (m >= 0) { pr.push([m, p]); sa.push([m, S(m)]); ra.push([m, I / S(m)]); } }
      const d1 = document.createElement('div'), d2 = document.createElement('div'), mx = ra.reduce((a, b) => b[1] > a[1] ? b : a), mn = ra.reduce((a, b) => b[1] < a[1] ? b : a); f.plot.innerHTML = ''; f.plot.append(d1, d2);
      draw(d1, { height: 250, autoFit: false, x: { domain: [0, 96], label: 'Months', format: n0, ticks: [0, 12, 24, 36, 48, 60, 72, 84, 96] }, y: { domain: [84, 116], label: 'Index', format: an }, legend: [{ label: 'Sales', color: C1 }, { label: 'Production', color: C4 }], series: [{ type: 'line', data: sa, color: C1, width: 2.5 }, { type: 'line', data: pr, color: C4, width: 2.5 }] });
      draw(d2, { height: 230, autoFit: false, x: { domain: [0, 96], label: 'Months', format: n0, ticks: [0, 12, 24, 36, 48, 60, 72, 84, 96] }, y: { domain: [Math.min(1.2, mn[1] - 0.02), Math.max(1.6, mx[1] + 0.02)], label: 'Inventory–sales ratio', format: n2, ticks: 5 }, legend: [{ label: 'Actual ratio', color: C2 }, { label: 'Normal level', color: MUTED }], series: [{ type: 'hline', value: 1.4 }, { type: 'line', data: ra, color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Highest ratio: <b>${n2(mx[1])}</b></span><span>Lowest ratio: <b>${n2(mn[1])}</b></span><span>Production swings between <b>${n1(Math.min(...pr.map(p => p[1])))}</b> and <b>${n1(Math.max(...pr.map(p => p[1])))}</b></span>`;
      explain(f.calc, [
        ['Sales start to slow, but production still follows the earlier, higher sales. Unsold goods pile up:', T`\text{ratio} = 1.4 \;\to\; ${F(mx[1])}`],
        ['Firms notice it, cut production below sales, and by doing so deepen the downturn. When sales recover, shelves empty faster than expected:', T`\text{ratio} = 1.4 \;\to\; ${F(mn[1])}`],
        [Lg ? 'Compare the two curves in the upper chart: production swings more strongly than sales. The longer the delay, the larger the difference.' : 'Without any delay the ratio hardly moves, and production follows sales almost exactly.', null],
      ]);
    }
    upd();
  }

  const SEC = [['Housing', 2.6, C2, 0.7], ['Durable goods', 2, C4, 0.3], ['Services', 0.7, C1, 0], ['Non-durable goods', 0.25, C3, 0]];
  function vizSec(root_) {
    const f = frame(root_, 'Which spending falls first, and how far?', 'Spending compared with its own trend. The slider sets the depth of the recession. The numbers are an illustration of typical behaviour.');
    const d = slider(f.ctr, { label: 'Fall of GDP below its trend', min: 1, max: 8, step: 0.5, value: 4, format: v => n1(v) + '%' }, upd);
    function upd() {
      const D = d.value, y = (s, u) => 100 + D * s[1] * Math.sin(W * (u + s[3]));
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 10], label: 'Years', format: an, ticks: 6 }, y: { domain: [76, 124], label: 'Trend = 100', format: an }, legend: [...SEC.map(s => ({ label: s[0], color: s[2] }))], series: [{ type: 'hline', value: 100 }, ...SEC.map(s => ({ type: 'line', data: linspace(0, 10, 160).map(u => [u, y(s, u)]), color: s[2], width: 2.5, name: s[0] }))] });
      f.out.innerHTML = SEC.map(s => `<span>${s[0]}: <b>−${n1(D * s[1])}%</b></span>`).join('');
      explain(f.calc, [
        ['In this example the lowest point compared with the trend is, in the order housing, durable goods, services, non-durable goods:', T`${SEC.map(s => F(-D * s[1], 1) + '\\%').join(',\\quad ')}`],
        ['A new car or kitchen can be put off for two years. Food, medicine and electricity cannot. This is why durable goods are highly cyclical, and non-durable ones stable.', null],
        ['Housing usually turns first, because it reacts to interest rates.', null],
      ]);
    }
    upd();
  }

  function vizCred(root_) {
    const f = frame(root_, 'When the credit cycle and the business cycle meet', 'Business cycle: 8 years. Credit cycle: 16 years. The slider sets how strongly credit influences the economy.');
    const k = slider(f.ctr, { label: 'Influence of credit', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const K = k.value, b = u => 2.5 * Math.sin(W * u), c = u => 3.5 * K * Math.sin(W / 2 * u - 0.55), s = u => b(u) + c(u), ts = linspace(0, 16, 260), lo = ts.reduce((a, u) => s(u) < s(a) ? u : a, 0), hi = ts.reduce((a, u) => s(u) > s(a) ? u : a, 0), neg = ts.filter(u => s(u) < -1).length * 16 / 261;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 16], label: 'Years', format: an, ticks: 9 }, y: { domain: [-7, 7], label: 'Distance of GDP from trend (%)', format: an }, legend: [{ label: 'Business cycle alone', color: MUTED }, { label: 'Credit cycle', color: C2 }, { label: 'Together', color: C1 }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: ts.map(u => [u, b(u)]), color: MUTED, width: 1.8, dash: '6 4' }, { type: 'line', data: ts.map(u => [u, c(u)]), color: C2, width: 2 }, { type: 'line', data: ts.map(u => [u, s(u)]), color: C1, width: 3 }, { type: 'points', data: [[lo, s(lo)], [hi, s(hi)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Highest point: <b>+${n1(s(hi))}%</b></span><span>Lowest point: <b>${n1(s(lo))}%</b></span><span>More than 1% below trend: <b>${n1(neg)} years</b></span>`;
      explain(f.calc, [
        ['The deepest point is the sum of the two cycles at the same moment:', T`${F(b(lo), 1)}\% + (${F(c(lo), 1)}\%) = ${F(s(lo), 1)}\%`],
        ['When both turn down together, the recession is deeper and lasts longer. When they move in opposite directions, the business cycle becomes milder. This is why the two recessions in the chart are so different.', null],
      ]);
    }
    upd();
  }

  function vizInd(root_) {
    const f = frame(root_, 'Leading, coincident and lagging indicators', 'The peak of the economy is in month 24. The same wave appears earlier in one indicator and later in another.');
    const l = slider(f.ctr, { label: 'Lead of the first indicator', min: 0, max: 14, step: 1, value: 8, format: v => v + ' months' }, upd);
    const g = slider(f.ctr, { label: 'Lag of the last indicator', min: 0, max: 14, step: 1, value: 7, format: v => v + ' months' }, upd);
    function upd() {
      const y = (m, s) => 100 + 6 * Math.cos(2 * Math.PI * (m - 24 - s) / 72), ms = linspace(0, 72, 200);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 72], label: 'Months', format: n0, ticks: [0, 12, 24, 36, 48, 60, 72] }, y: { domain: [92, 109], label: 'Index', format: an }, legend: [{ label: 'Leading', color: C3 }, { label: 'Coincident', color: C1 }, { label: 'Lagging', color: C2 }], series: [{ type: 'line', data: ms.map(m => [m, y(m, -l.value)]), color: C3, width: 2.5 }, { type: 'line', data: ms.map(m => [m, y(m, 0)]), color: C1, width: 3 }, { type: 'line', data: ms.map(m => [m, y(m, g.value)]), color: C2, width: 2.5 }, { type: 'points', data: [[24 - l.value, 106]], color: C3, r: 7 }, { type: 'points', data: [[24, 106]], color: C1, r: 7 }, { type: 'points', data: [[24 + g.value, 106]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Peak of the leading indicator: <b>month ${24 - l.value}</b></span><span>Economy: <b>month 24</b></span><span>Lagging: <b>month ${24 + g.value}</b></span>`;
      explain(f.calc, [
        ['The leading indicator turned this many months before the economy:', T`24 - ${24 - l.value} = ${l.value}`],
        ['The lagging indicator turned later. What is it good for? It confirms that the turn has really happened, and was not a false alarm:', T`${24 + g.value} - 24 = ${g.value}`],
        ['In reality the lead changes from cycle to cycle, and leading indicators sometimes signal recessions that never come.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/cycles',
    kicker: 'CFA Level I · Economics · Reading 13',
    title: 'Understanding Business Cycles',
    lead: 'Economies do not grow evenly. Good years make people bold, warehouses fill up, credit becomes cheap, and then the mood turns. For an investor the question is always the same: where are we now, and what usually comes next? This chapter describes the phases, the behaviour of firms, households and banks, and the indicators that show the turning points.',
    tex: T`\htmlClass{c-beta}{\text{trough}} \to \text{expansion} \to \htmlClass{c-prem}{\text{peak}} \to \text{contraction} \to \htmlClass{c-beta}{\text{trough}}`,
    legend: [['c-beta', 'growth turns positive'], ['c-prem', 'growth turns negative']],
    story: [
      ['bc-ph', '<path d="M6 46 C24 46 28 14 46 14 C64 14 68 44 84 40 C98 36 102 18 114 10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="46" cy="14" r="5" fill="var(--hero-accent)"/>', 'Four phases', 'From trough to trough'],
      ['bc-cred', '<rect x="24" y="22" width="72" height="34" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 22 L60 4 L102 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 30 V50 M60 30 V50 M78 30 V50" stroke="var(--hero-accent)" stroke-width="4"/>', 'Credit cycle', 'Easy and tight money'],
      ['bc-act', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="14" y="36" width="22" height="20"/><rect x="38" y="36" width="22" height="20"/><rect x="26" y="14" width="22" height="20"/></g><path d="M78 50 V16 M70 24 L78 14 L86 24" stroke="var(--hero-accent)" stroke-width="3" fill="none"/>', 'Who does what?', 'Firms, homes, trade'],
      ['bc-ind', '<path d="M6 44 C20 44 24 14 36 14 C48 14 52 44 66 44" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M30 44 C44 44 48 14 60 14 C72 14 76 44 90 44" fill="none" stroke="currentColor" stroke-width="3"/>', 'Indicators', 'Early, on time, late'],
    ],
    secs: [
      ['bc-theory', 'Theory', 'Theory: why does the economy move in waves?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Real GDP</b><p>The value of all goods and services produced in a country in a period, without the effect of price changes.</p></div>
<div><b>Potential GDP</b><p>What the economy could produce with normal use of its labour and machines. The long-term trend.</p></div>
<div><b>Output gap</b><p>The difference between actual and potential GDP, usually in percent.</p></div>
<div><b>Recession</b><p>A period of falling real GDP. A common rule of thumb: two consecutive quarters.</p></div>
<div><b>Inflation</b><p>A lasting increase in the general price level.</p></div>
<div><b>Unemployment rate</b><p>Those looking for work as a percentage of the labour force.</p></div>
<div><b>Durable goods</b><p>Goods that serve for years: cars, furniture, washing machines.</p></div>
<div><b>Inventories</b><p>Goods that have been produced but not yet sold.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The French doctor <b>Clément Juglar</b> noticed around 1860 that crises return again and again, like an illness. <b>Wesley Mitchell</b> and <b>Arthur Burns</b> of the National Bureau of Economic Research in the United States worked out how to date cycles from hundreds of data series. To this day a committee of the NBER decides, often a year later, when a recession began. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: everybody’s spending is somebody’s income</h3>
<p>If a firm lays off workers, they spend less. Shops then sell less, order less, and other firms lay off workers too. Upwards it works in the same way. This is why small changes grow into waves. The turn comes when something no longer goes on: warehouses are full, wages are too high, credit is too dear, or in a downturn the old machines and cars really have to be replaced.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Cycles recur, but not regularly.</b> There have been cycles of a year and others of more than ten years. The smooth waves in the charts of this chapter are for learning, and nobody can tell from the calendar when the next recession will come.</p>
<p><b>2. The economy consists mainly of businesses.</b> In a country of small farmers, or one directed by a central plan, output fluctuates too, but this is not a business cycle in our sense.</p>
<p><b>3. The trend is known.</b> In reality potential GDP can only be estimated, and it is often revised years later. So the output gap is uncertain exactly when it is needed.</p>
<p><b>4. The data are final.</b> First GDP figures are based on incomplete information, and are often corrected considerably.</p>
</div>`],
      ['bc-ph', 'Phases', 'The four phases of the business cycle', T`
<viz cycle>
<div class="fgrid">
<div class="fcard"><span class="flabel">Classical cycle</span><p>The level of real GDP, compared with a starting value. Simple, but with strong trend growth there are hardly any recessions in it.</p></div>
<div class="fcard"><span class="flabel">Growth cycle</span><p>The percentage distance of GDP from its long-term trend.</p></div>
<div class="fcard"><span class="flabel">Growth rate cycle</span><p>The changes in the growth rate itself. It shows the turning points earliest, and economists prefer it.</p></div>
</div>
<div style="overflow-x:auto"><table class="t"><tr><th></th><th>Trough</th><th>Expansion</th><th>Peak</th><th>Contraction</th></tr>
<tr><td><b>GDP growth</b></td><td>turns from negative to positive</td><td>rising</td><td>slowing down</td><td>negative</td></tr>
<tr><td><b>Labour market</b></td><td>high unemployment, more overtime and temporary work</td><td>hiring accelerates, unemployment falls</td><td>unemployment still falls, but hiring slows</td><td>shorter hours, then unemployment rises</td></tr>
<tr><td><b>Spending</b></td><td>durable goods and housing may begin to rise</td><td>investment in equipment and housing grows</td><td>grows more slowly</td><td>falls</td></tr>
<tr><td><b>Inflation</b></td><td>moderate or falling</td><td>may begin to rise</td><td>rising</td><td>falls, but with a delay</td></tr>
<tr><td><b>Imports</b></td><td>low</td><td>rising with income</td><td>high</td><td>falling</td></tr></table></div>
<div class="box warn"><p><b>Two things that often surprise people.</b> Unemployment stays high at the beginning of an expansion, because firms first let their existing workers work longer. And inflation continues for a while after a recession has started. Both follow the cycle with a delay.</p></div>`],
      ['bc-cred', 'Credit cycle', 'The credit cycle', T`
<p>In good times banks lend willingly and cheaply: defaults are rare, collateral is worth more and more. In bad times they lend little, and at high rates. The fluctuation of interest rates and of the availability of loans is the <b>credit cycle</b>.</p>
<viz cred>
<ol class="steps">
<li><b>Loose credit strengthens the expansion</b><p>More loans, more purchases, higher prices, more valuable collateral, still more loans.</p></li>
<li><b>Bubbles may form</b><p>Prices rest on expectations that cannot come true. This happened to houses in the years before the crisis of 2007–2009.</p></li>
<li><b>The turn is painful</b><p>When prices fall, the collateral is no longer worth the loan. Banks stop lending even to healthy firms.</p></li>
</ol>
<p>Experience shows that expansions are stronger, and contractions deeper and longer, if they coincide with the credit cycle. But they do not always coincide: credit cycles have on average been <b>longer</b> than business cycles.</p>`],
      ['bc-act', 'Activity by sector', 'Firms, households, housing and foreign trade', T`
<h3>Inventories: an early sign</h3>
$$\text{inventory–sales ratio} = \frac{\text{inventories}}{\text{sales}}$$
<viz inv>
<div class="compare">
<div><b>Near the peak</b><p>Sales grow more slowly than expected, unsold goods pile up, and the ratio rises <b>above</b> its normal level. Then firms cut production.</p></div>
<div><b>Near the trough</b><p>Production has already been reduced. Sales recover, shelves empty quickly, and the ratio falls <b>below</b> its normal level. Then firms produce more.</p></div>
</div>
<div class="box warn"><p><b>A trap in the GDP figures.</b> Growth in inventories counts as output in GDP, even if nobody wants the goods. So GDP may look strong just when the trouble begins. Look at the ratio as well.</p></div>
<h3>Labour and machines: first the hours, then the people</h3>
<ol class="steps">
<li><b>First reaction: use what is there differently</b><p>Overtime or shorter hours, machines running more or less. Hiring, firing and buying machines is expensive, and dismissals damage morale.</p></li>
<li><b>If the change seems lasting: change the capacity</b><p>In an expansion firms hire and invest. In a contraction they dismiss people. They rarely sell machines, but they save on maintenance and put off replacements.</p></li>
</ol>
<h3>Households</h3>
<p>Consumption is the largest part of GDP. It depends on current income and on the income people <i>expect</i>.</p>
<viz sec>
<h3>Housing</h3>
<p>Housing is a smaller part of the economy, but it swings so strongly that it often decides the cycle. Four factors:</p>
<div class="tiles"><div class="tile"><b>Mortgage rates</b><p>Low rates bring more buyers and more building.</p></div><div class="tile"><b>Prices compared with income</b><p>If prices rise faster than incomes, activity falls even in good times. Typical late in an expansion.</p></div><div class="tile"><b>Speculation</b><p>People buy because they expect prices to rise. Then too much is built.</p></div><div class="tile"><b>Demography</b><p>The share of 25–40-year-olds, and migration to the cities.</p></div></div>
<h3>Foreign trade</h3>
<table class="t"><tr><th>If this rises…</th><th>Imports</th><th>Exports</th><th>How fast?</th></tr>
<tr><td>domestic GDP growth</td><td>rise</td><td>–</td><td>directly</td></tr>
<tr><td>trading partners’ GDP growth</td><td>–</td><td>rise</td><td>directly</td></tr>
<tr><td>value of the domestic currency</td><td>rise</td><td>fall</td><td>slowly, only for lasting changes</td></tr></table>`],
      ['bc-ind', 'Indicators', 'Economic indicators', T`
<viz ind>
<table class="t"><tr><th>Type</th><th>When does it turn?</th><th>Typical examples</th><th>Why?</th></tr>
<tr><td><b>Leading</b></td><td>before the economy</td><td>building permits, new orders, share prices, weekly working hours, slope of the yield curve, consumer expectations</td><td>they are about plans and expectations, or react quickly</td></tr>
<tr><td><b>Coincident</b></td><td>at the same time</td><td>industrial production, real personal income, employment, sales of industry and trade</td><td>they <i>are</i> the current activity</td></tr>
<tr><td><b>Lagging</b></td><td>after it</td><td>average duration of unemployment, inventory–sales ratio, unit labour cost, banks’ base lending rate, inflation of services</td><td>contracts, habits and decisions change slowly</td></tr></table>
<p>Statistical offices combine several of them into an index, because a single one often gives a false signal. The exact composition differs from country to country, so for the exam it is enough to understand the logic.</p>
<div class="box key"><p><b>A question to help you decide.</b> Is the figure about the future (an order, a permit, a price), about the present (production, income), or about the consequence of past events (long unemployment, debt)?</p></div>`],
      ['bc-prac', 'In practice', 'How does an investor use the cycle?', T`
<ol class="steps">
<li><b>Where are we now?</b><span class="who">economist</span><p>Coincident indicators and the growth rate. Not from a single figure: at least from output, employment and inflation together.</p></li>
<li><b>What may come next?</b><span class="who">economist</span><p>Leading indicators and the inventory–sales ratio. For example: orders have been falling for four months, and the ratio has risen from 1.35 to 1.48.</p></li>
<li><b>How is credit?</b><span class="who">credit analyst</span><p>Are banks tightening their conditions? Are debts growing faster than incomes?</p></li>
<li><b>Which industries are sensitive?</b><span class="who">equity analyst</span><p>Car makers, builders and luxury goods suffer in a recession. Food, medicine and utilities hardly do.</p></li>
<li><b>The decision in proportion to the uncertainty</b><span class="who">portfolio manager</span><p>A small shift towards defensive industries, and not everything on one card. By the time a recession is official, markets have often already turned upwards.</p></li>
</ol>`],
    ],
    viz: { cycle: vizCycle, inv: vizInv, sec: vizSec, cred: vizCred, ind: vizInd },
    qa: [
      ['Describe the four phases of the business cycle.', 'In the <b>expansion</b> real GDP grows, firms hire and invest, and inflation may begin to rise. At the <b>peak</b> growth stops: spending and hiring still increase, but more and more slowly, while inflation accelerates. In the <b>contraction</b> real GDP falls, first working hours and then employment decrease, spending falls, and inflation declines with a delay. At the <b>trough</b> the fall ends and growth turns positive. Unemployment is still high, and firms first use overtime and temporary workers. The phases recur, but their length varies greatly.', ['expansion, peak, contraction, trough', 'employment lags', 'inflation lags', 'recurring but irregular']],
      ['What is the difference between the classical, the growth and the growth rate cycle?', 'The <b>classical cycle</b> looks at the level of real GDP. The <b>growth cycle</b> looks at the percentage difference between GDP and its long-term trend or potential. The <b>growth rate cycle</b> looks at changes in the annualized growth rate. The last one shows peaks and troughs earliest, because the growth rate begins to fall while the level is still rising. Economists prefer it, partly because it does not require an estimate of the trend level.', ['level', 'distance from trend', 'growth rate', 'earliest turning points']],
      ['What is a credit cycle, and how is it related to the business cycle?', 'The credit cycle is the cyclical fluctuation of interest rates and of the availability of loans. In good times lenders are generous and in bad times they are strict. If the two cycles coincide, loose credit strengthens the expansion and may lead to bubbles, and the sudden lack of credit makes the contraction deeper and longer. They do not always coincide: credit cycles have on average been longer. An analyst therefore watches credit separately, and does not only look at GDP.', ['availability and price of loans', 'amplifies the business cycle', 'bubbles', 'longer on average']],
      ['How does the inventory–sales ratio behave around the turning points, and why?', 'Firms plan their production from expected sales. Near the peak sales grow more slowly than expected, so unsold goods accumulate and the ratio rises above normal. Firms then reduce production, which contributes to the contraction. Near the trough sales increase unexpectedly while production is still low, so inventories fall and the ratio drops below normal. Firms then increase production, which strengthens the recovery. It is important that inventory growth increases GDP even when it is unplanned, so GDP alone can be misleading at the peak.', ['production follows expected sales', 'above normal at the peak', 'below normal at the trough', 'GDP can mislead']],
      ['How do firms adjust their labour and capital over the cycle?', 'In two steps. First they use the existing resources more or less intensively: overtime or shorter hours, more or fewer shifts. Changing the number of employees and machines costs money, and dismissals damage morale and loyalty. Only if the change seems lasting do they change the capacity itself, by hiring and investing, or by laying off workers. Physical capital is seldom sold in a recession. Firms reduce it by saving on maintenance and by delaying the replacement of old equipment. This is why working hours are a leading indicator, while employment follows later.', ['intensity first', 'capacity later', 'costs of change', 'less maintenance']],
      ['Explain leading, coincident and lagging indicators with examples.', '<b>Leading</b> indicators turn before the economy, because they reflect plans and expectations: building permits, new orders, share prices. <b>Coincident</b> ones turn at the same time, because they measure current activity: industrial production, personal income. <b>Lagging</b> ones turn later, because they react slowly: average duration of unemployment, the ratio of inventories to sales. The leading ones help in forecasting but can give false signals. The lagging ones confirm that a turn has really taken place. Several are usually combined into an index.', ['before, with, after', 'plans and expectations', 'current activity', 'confirmation']],
    ],
    probs: [
      ['Which phase is it?', 'Real GDP growth in the last six quarters (annualized): 3.4, 3.1, 2.2, 0.9, −0.6 and −1.3%. Inflation rose from 2.8 to 3.6%, and unemployment from 4.1 to 4.3%. Which phase is the economy in?', [
        ['Growth', 'It has been falling since the first quarter, and has been negative for two consecutive quarters. By the rule of thumb a contraction has begun.'],
        ['Inflation', 'It is still rising. This does not contradict it, since inflation follows with a delay.'],
        ['Unemployment', 'It has hardly begun to rise. Firms first cut working hours.'],
        ['When was the turning point?', 'In the classical cycle at the end of the 4th quarter. In the growth rate cycle already in the 1st, more than a year ago as we look at it now.']]],
      ['Inventory–sales ratio', 'Monthly sales of a wholesale trade are 250 billion and inventories 335 billion. A year later sales are 255, inventories 372. The normal level is 1.35. What does this tell us?', [
        ['A year ago', T`$$\frac{335}{250} = 1.34$$<p>About normal.</p>`],
        ['Now', T`$$\frac{372}{255} = 1.46$$`],
        ['Excess inventories', T`$$372 - 1.35\cdot 255 = 27.8\ \text{billion}$$`],
        ['Interpretation', 'Sales grew by 2%, inventories by 11%. The increase in inventories even raised GDP, but firms will probably cut production. This may be a sign that the expansion is ending.']]],
      ['Output gap', 'Potential GDP is 520 billion and grows by 2% a year. Actual GDP is 535 billion this year and grows by 0.5% next year. What is the gap in the two years?', [
        ['This year', T`$$\frac{535 - 520}{520} = 2.9\%$$`],
        ['Next year', T`$$535\cdot 1.005 = 537.7, \qquad 520\cdot 1.02 = 530.4$$$$\frac{537.7 - 530.4}{530.4} = 1.4\%$$`],
        ['Interpretation', 'GDP is still growing (classical cycle: expansion), but more slowly than its potential, so in the growth cycle the downturn has already begun.']]],
      ['Classify the indicators', 'Leading, coincident or lagging? (a) new orders for machines, (b) industrial production, (c) the average duration of unemployment, (d) a share index, (e) unit labour cost in industry.', [
        ['Leading', '(a) and (d). An order is about future production, a share price about future profit.'],
        ['Coincident', '(b). It measures current activity directly.'],
        ['Lagging', '(c) and (e). The duration of unemployment is still high when hiring has begun again. Wages keep rising after output has started to fall, so the cost per unit increases for a while.']]],
    ],
    mcq: [
      ['Real GDP stops falling and begins to rise. This turning point is the:', ['peak', 'trough', 'contraction'], 1, 'The lowest point of the cycle.'],
      ['Which cycle measures the percentage difference between real GDP and its long-term trend?', ['The classical cycle', 'The growth cycle', 'The growth rate cycle'], 1, 'The classical one looks at the level, the growth rate cycle at the rate of change.'],
      ['Compared with the other two measures, the growth rate cycle shows turning points:', ['earlier', 'at the same time', 'later'], 0, 'The growth rate falls first, and only then the level.'],
      ['Early in an expansion the inventory–sales ratio is most likely to:', ['rise because sales are unexpectedly low', 'fall because sales are unexpectedly high', 'remain at its normal level'], 1, 'Sales pick up while production is still low.'],
      ['When demand begins to weaken, firms usually first:', ['dismiss workers', 'reduce working hours', 'sell machines'], 1, 'Dismissals and sales of machines are expensive and hard to reverse.'],
      ['Which kind of spending is the most sensitive to the business cycle?', ['Food', 'Medical services', 'New cars'], 2, 'Durable goods are expensive, and their purchase can be postponed.'],
      ['Compared with business cycles, credit cycles have on average been:', ['shorter', 'longer', 'of the same length'], 1, 'Therefore the two do not always coincide.'],
      ['In a contraction inflation typically:', ['falls immediately', 'falls with a delay', 'accelerates throughout'], 1, 'Prices and wages adapt slowly.'],
      ['Domestic GDP grows quickly, while the growth of trading partners is unchanged. Most likely:', ['imports rise', 'exports rise', 'both fall'], 0, 'Higher domestic income raises purchases of foreign goods too.'],
      ['A lasting strengthening of the domestic currency tends to:', ['increase exports and imports', 'decrease exports and increase imports', 'increase exports and decrease imports'], 1, 'Our goods become dearer abroad, and foreign goods cheaper at home.'],
      ['Building permits are a:', ['leading indicator', 'coincident indicator', 'lagging indicator'], 0, 'A permit precedes the building work.'],
      ['House prices rise faster than incomes in a late phase of the expansion. Housing activity will most likely:', ['increase because incomes are rising', 'decrease', 'not be affected'], 1, 'Homes become less affordable, even though incomes are higher.'],
    ],
    sum: {
      formulas: [
        ['output gap', T`$\dfrac{\text{actual GDP} - \text{potential GDP}}{\text{potential GDP}}$`, 'potential GDP is only an estimate'],
        ['inventory–sales ratio', T`$\dfrac{\text{inventories}}{\text{sales}}$`, 'compare with the normal level of the industry'],
        ['rule of thumb for a recession', 'two consecutive quarters of falling real GDP', 'official dating uses more data'],
      ],
      mistakes: [['“The peak is when growth is highest.”', 'The peak is the highest <i>level</i>. The growth rate is highest earlier.'], ['“Unemployment falls as soon as the recovery begins.”', 'It follows with a delay.'], ['“GDP growth from inventories is good news.”', 'It may consist of goods that nobody buys.'], ['“Cycles are regular.”', 'They recur, but their length varies greatly.']],
      terms: [['expansion', 'a period of rising real GDP'], ['contraction, recession', 'a period of falling real GDP'], ['peak, trough', 'the upper and lower turning points'], ['growth cycle', 'distance of GDP from its trend'], ['credit cycle', 'fluctuation of interest rates and loan availability'], ['bubble', 'prices based on implausible expectations'], ['durable goods', 'goods used for years'], ['leading indicator', 'turns before the economy'], ['coincident indicator', 'turns together with it'], ['lagging indicator', 'turns after it']],
      goals: [['Describe the business cycle and its phases', '<a href="#bc-ph">Part 1</a>, T1, T2, P1, P3'], ['Describe credit cycles', '<a href="#bc-cred">Part 2</a>, T3'], ['Describe how activity varies over the cycle, and its measurement by indicators', '<a href="#bc-act">Parts 3 and 4</a>, T4, T5, T6, P2, P4']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['output gap', 'The difference between actual and potential GDP, in percent.'], ['collateral', 'Property that secures a loan.'], ['bubble', 'Prices far above any reasonable value, based on the expectation of further rises.'], ['yield curve', 'Interest rates by maturity. If short rates are above long ones, it often precedes a recession.'], ['unit labour cost', 'Wage cost per unit of output.'], ['defensive', 'Defensive industry', 'Its sales hardly depend on the business cycle.'], ['mortgage', 'A long-term loan secured by a home.'], ['consumer expectations', 'Survey of how households see their future situation.'], ['overtime', 'Work beyond the normal hours.'], ['annualized', 'Converted to a yearly rate.'], ['utilities', 'Suppliers of electricity, gas and water.']],
  });
})();
