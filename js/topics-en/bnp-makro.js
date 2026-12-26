/* English version of js/topics/bnp-makro.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const Fd = v => F(v, Number.isInteger(v) ? 0 : 1), FPd = v => v < 0 ? `(${Fd(v)})` : Fd(v);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2);
  const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1(Math.abs(v)).replace(/,0$/, '');

  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (me, other, edges, caption) => ({ w: 500, h: 160, minScale: 0.7,
    nodes: { H: party(80, 75, 'Domestic exporter', me, 'me', 145), R: party(420, 75, 'Foreign buyer', other, '', 145) }, edges, caption });
  const DEALS = {
    world: { w: 820, h: 220, aria: 'The home country and the rest of the world',
      nodes: { H: party(150, 95, 'Home country (H)', 'S − I = X − IM', 'me', 210), R: party(670, 95, 'Rest of the world (RoW)', 'S − I = IM − X', '', 220) },
      edges: [{ from: 'H', to: 'R', label: 'exports: goods and services (X)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'import (IM)', color: 'c2', lane: 1 }],
      notes: [{ x: 410, y: 200, text: 'if X > IM, the home country receives the difference as a claim (FA, RES) or as a reduction of its debt (FL)' }] },
    'ex-pay': mini('ΔRES = +1', 'pays in euros', [{ from: 'H', to: 'R', label: 'goods (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: '€1 to the bank account', color: 'c3', lane: 1 }],
      'Immediate payment: the home country\'s foreign currency (reserves) increases.'),
    'ex-prom': mini('ΔFA = +1', 'pays later', [{ from: 'H', to: 'R', label: 'goods (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'promise to pay (€1)', color: 'c4', dash: '6 4', lane: 1 }],
      'Promise to pay (supplier credit, bill of exchange): the home country\'s foreign claims increase.'),
    'ex-forg': mini('ΔFL = −1', 'was a creditor', [{ from: 'H', to: 'R', label: 'goods (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'cancels €1 of debt', color: 'c3', dash: '6 4', lane: 1 }],
      'Cancellation of debt (offsetting): the home country\'s foreign debt decreases.'),
    'ex-barter': mini('IM = 1', 'pays in goods', [{ from: 'H', to: 'R', label: 'goods (X = 1)', color: 'c1', lane: 1 }, { from: 'R', to: 'H', label: 'other goods (IM = 1)', color: 'c2', lane: 1 }],
      'Payment in kind (barter): X − IM = 0, no financial claim arises.'),
    em: { w: 900, h: 300, aria: 'Foreign-currency financing of investment in an emerging economy',
      nodes: { VH: party(95, 70, 'Domestic company', 'buys a machine', 'me', 160), BB: party(95, 230, 'Domestic bank', 'forint loan, FX debt', 'bank', 200),
        NB: party(790, 230, 'International bank', 'grants an FX loan', 'bank', 180), KV: party(790, 70, 'Foreign machine maker', 'receives foreign currency', '', 180) },
      edges: [{ from: 'KV', to: 'VH', label: '② machine (import)', color: 'c2' }, { from: 'BB', to: 'VH', label: '① forint loan (new money)', color: 'c3', side: 1 },
        { from: 'BB', to: 'KV', label: '② price of the machine in foreign currency (from the bank\'s reserves)', color: 'c1', at: 0.42 },
        { from: 'NB', to: 'BB', label: '③ FX loan: replenishing the reserves', color: 'c4' }],
      notes: [{ x: 450, y: 292, text: 'result: the bank\'s asset is in forints and its debt in foreign currency, so it now has an open FX position' }] },
    interv: { w: 860, h: 210, aria: 'Central bank intervention in the FX market',
      nodes: { J: party(110, 95, 'Central bank', 'sells FX reserves', 'ccp', 170), B: party(430, 95, 'Commercial bank', 'market-making partner', 'bank', 170), P: party(750, 95, 'Market', 'wants to sell forints', 'mkt', 160) },
      edges: [{ from: 'J', to: 'B', label: 'euros (−ΔRES)', color: 'c1', lane: 1 }, { from: 'B', to: 'J', label: 'forints (central bank money)', color: 'c2', lane: 1 },
        { from: 'B', to: 'P', label: 'euros', color: 'c1', lane: 1 }, { from: 'P', to: 'B', label: 'forints', color: 'c2', lane: 1 }],
      notes: [{ x: 430, y: 196, text: 'when the currency weakens the central bank sells foreign currency and withdraws forints; when it strengthens, the reverse' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Macro-financial background</p>
  <h1>Macro basics: saving, investment, financing</h1>
  <p class="hero-lead">An economy can invest only as much as someone saves: either itself or the rest of the world. This chapter shows why this is always true after the fact, what mechanisms make it true, how the rest of the world finances a country's excess investment, what risks this carries in emerging economies, and why a fixed exchange rate, free capital flows and an independent monetary policy are not possible at the same time.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{S - I} \;=\; \htmlClass{c-prem}{X - IM} \;=\; \htmlClass{c-prem}{\Delta NFA + \Delta RES}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>internal balance: saving minus investment</span><span><i class="c-prem-bg"></i>external balance and its financial side</span></div>
  </div>
  <ol class="story">
    <li><a href="#mk-zart"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M12 56 L108 8" stroke="currentColor" stroke-width="2.5"/><path d="M12 44 L108 20" stroke="var(--hero-accent)" stroke-width="2.5"/><circle cx="72" cy="26" r="6" fill="var(--hero-accent)"/></svg><b>1. Closed economy</b><span>I = S</span></a></li>
    <li><a href="#mk-nyitott"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="20" width="40" height="28" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="72" y="20" width="40" height="28" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M50 28 H70 M70 40 H50" stroke="currentColor" stroke-width="2"/></svg><b>2. Open economy</b><span>S − I = X − IM</span></a></li>
    <li><a href="#mk-finansz"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="12" width="92" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60 12 V52" stroke="currentColor" stroke-width="2"/><rect x="20" y="18" width="34" height="10" fill="var(--hero-accent)"/></svg><b>3. Financing</b><span>ΔNFA + ΔRES</span></a></li>
    <li><a href="#mk-felt"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L40 34 L64 42 L110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="110" cy="10" r="5" fill="currentColor"/></svg><b>4. Emerging markets</b><span>Foreign-currency debt</span></a></li>
    <li><a href="#mk-trilemma"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 6 L108 58 H12 Z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 58 H108" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>5. Trilemma</b><span>You can choose two</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#mk-hatter">Theory</a><a href="#mk-zart">Closed economy</a><a href="#mk-nyitott">Open economy</a><a href="#mk-finansz">International financing</a> <a href="#mk-felt">Emerging economies</a><a href="#mk-paritas">Interest rate parity</a><a href="#mk-trilemma">Trilemma</a><a href="#mk-hibak">Mistakes</a><a href="#mk-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="mk-hatter">
<h2><span class="num">0</span>Theoretical background: what does macroeconomic accounting measure?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>GDP (gross domestic product)</b><i>output and income</i><p>The market value of the final goods and services produced in the territory of a country in a period (typically a year). The word “final” means that we do not count components twice: only what goes to consumption, investment or export. Its symbol is $Y$, because the value produced is at the same time someone's income (wages, profits, taxes).</p></div>
  <div><b>Consumption</b><i>C</i><p>The value of the goods and services used up by households (and, as a simplification, the government) in a period: food, rent, public services. The part of income that does not go to consumption is saving.</p></div>
  <div><b>Investment</b><i>I</i><p>The expansion of the stock of physical capital (machines, buildings, roads), <em>plus the change in inventories</em>. The latter is important: if a company puts products it has made but not sold into the warehouse, the statistics count this as investment too. Here investment does not mean buying securities, as it does in everyday language.</p></div>
  <div><b>Saving</b><i>S</i><p>The part of income that is not consumed: $S = Y - C$. It is a flow (how much in a year), not a stock. Someone saves if they spend less on consumption than their income.</p></div>
  <div><b>Exports and imports</b><i>X, IM</i><p>Exports are products made at home but sold abroad; imports are products made abroad but used at home. Their difference, $X - IM$, is the <em>trade balance</em>, which in this chapter approximates the current account balance.</p></div>
  <div><b>Current account</b><i>non-financial transactions</i><p>The balance of the non-financial transactions between a country and the rest of the world in a period: goods and services, plus income flowing across the border (interest, dividends, wages) and transfers. If it is positive, the country sold more than it bought and received the difference as a claim.</p></div>
  <div><b>Foreign assets and liabilities</b><i>FA, FL, NFA</i><p>$FA$ (foreign assets) are the foreign claims of domestic residents (foreign bonds, deposits, equity stakes); $FL$ (foreign liabilities) are the claims of foreigners on us (loans, shares and government bonds bought here). The difference is net foreign assets: $NFA = FA - FL$.</p></div>
  <div><b>Foreign exchange reserves</b><i>RES</i><p>The immediately usable foreign-currency assets of the central bank (more broadly, of the banking system): foreign deposits, foreign government securities, gold. The economy pays from these when other sources dry up, and the central bank can use them to intervene in the FX market. This is why they are the last resort.</p></div>
  <div><b>Identity and equilibrium</b><i>true by definition vs. reached</i><p>An <em>identity</em> is always true by definition (for example $S = Y - C$). An <em>equilibrium</em> is a state that the economy reaches through some mechanism (for example planned saving equals planned investment). One of the main questions of this chapter is how the two are related.</p></div>
  <div><b>Ex ante and ex post</b><i>planned and realised</i><p>Latin expressions: <em>ex ante</em>, “beforehand”, means the plans of the participants at the start of the period; <em>ex post</em>, “afterwards”, means the values actually measured in the statistics. Plans do not necessarily match, but because of the identities the facts always do.</p></div>
  <div><b>Exchange rate regime</b><i>fixed, floating, in between</i><p>The rule by which the exchange rate between the domestic currency and foreign currency is set. <em>Fixed</em>: the central bank defends a level or a narrow band. <em>Floating</em>: the market sets it. In-between forms: a band, a crawling peg, a currency board (the domestic currency is fully backed by foreign exchange reserves).</p></div>
  <div><b>Convertibility and capital flows</b><i>free or restricted</i><p>With full convertibility the domestic currency can be exchanged for foreign currency and back for any purpose, without restriction; capital then flows in and out freely. In a restricted case foreign currency can be bought, for example, only for importing goods or only with a permit.</p></div>
  <div><b>Monetary policy</b><i>interest rate and quantity of money</i><p>The decisions of the central bank that influence the price (interest rate) and quantity of money. Today it is typically <em>inflation targeting</em>: the central bank tries to reach an inflation target (3% in Hungary) by changing the policy rate. It is independent if it can set the interest rate according to the domestic target.</p></div>
  <div><b>Open FX position</b><i>currency mismatch</i><p>If the foreign-currency assets and liabilities of a participant do not match, a change in the exchange rate causes a gain or a loss. Short position: foreign-currency liabilities are larger; then a depreciation of the domestic currency is a loss.</p></div>
</div>

<h3>A little history</h3>
<p>The system of national accounts was developed in the 1930s and 40s: in the United States by <b>Simon Kuznets</b> (Nobel prize 1971), in Great Britain by <b>Richard Stone</b> (Nobel prize 1984), whose work led in 1953 to the uniform system of the United Nations (SNA). Its basic identity is $Y = C + I$, or in an open economy $Y = C + I + (X - IM)$.</p>
<p>The great debate about the relationship between saving and investment was started by the <i>General Theory</i> of <b>John Maynard Keynes</b> in 1936. Keynes pointed out that saving and investment are decided by <em>different people for different reasons</em>: households put money aside out of caution and for old age, companies build factories on the basis of expected profit. Nothing guarantees that the plans match. The distinction between <i>ex ante</i> and <i>ex post</i> was made popular at the same time by the Swedish school (Gunnar Myrdal, Bertil Ohlin). Keynes's famous conclusion is the <b>paradox of thrift</b>: if everyone wants to save more at the same time, incomes fall, and in the end total saving does not rise (the idea goes back to Bernard Mandeville's <i>Fable of the Bees</i> of 1714).</p>
<p>The theory of the open economy took shape in the 1960s with the model of <b>Robert Mundell</b> (Nobel prize 1999) and <b>Marcus Fleming</b>; the <b>monetary trilemma</b> follows from it, and its present name and empirical measurement were spread by the work of Maurice Obstfeld, Jay Shambaugh and Alan Taylor (2005). History has tried all three corners of the trilemma: the gold standard (before 1914) gave fixed exchange rates and free capital flows but gave up independent interest rate policy; the Bretton Woods system (1944–1971) restricted capital alongside fixed exchange rates and independent policy; most of today's developed countries float. Two empirical puzzles are also connected with this topic: <b>Feldstein and Horioka</b> (1980) observed that the investment of countries closely follows their own saving (capital is less mobile than we would think), and <b>Lucas</b> (1990) that much less capital flows from rich to poor countries than expected.</p>
<p>The dangers of the foreign-currency debt of emerging economies were taught by crises: the Latin American debt crisis of the 1980s, the Asian crisis of 1997 (Thailand gave up the peg of the baht on 2 July), Russia in 1998, and in Hungary the foreign-currency loan crisis after 2008. In October 2008 Hungary received an international loan package of about 20 billion euros (IMF, European Union, World Bank), and household foreign-currency loans were converted into forints in 2015 (Swiss franc loans at HUF 256.47 per franc).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Always true after the fact</strong><p>Realised investment is always equal to realised saving (in a closed economy), or to the sum of domestic and foreign saving (in an open economy). This is an accounting identity.</p></div>
  <div class="tile t2"><strong>Not beforehand</strong><p>Plans may differ. The difference is eliminated by changes in prices, interest rates, inventories, incomes, taxes and subsidies. The interesting part of economics is the description of these mechanisms.</p></div>
  <div class="tile t3"><strong>The difference is financed by the rest of the world</strong><p>If a country invests more than it saves, it receives the difference in the form of an import surplus, and in exchange the rest of the world acquires a claim on it, or the country runs down its reserves.</p></div>
</div>

<details class="derive"><summary>Derivation: the identities one after the other</summary>
<p><b>Closed economy.</b> The goods produced are either consumed or invested (unsold goods are investment, as an increase in inventories): $Y = C + I$. Income is either consumed or saved: $Y = C + S$. Subtracting one from the other:</p>
$$I = S$$
<p><b>Open economy.</b> Foreign trade comes between production and domestic use: part of the goods produced goes abroad, and foreign goods also enter domestic use:</p>
$$Y - X + IM = C + I \quad\Longrightarrow\quad (Y - C) - I = X - IM \quad\Longrightarrow\quad S - I = X - IM$$
<p><b>The world as a whole.</b> The only truly closed economy is the world economy, so $I_W = S_W$. Split into two parts (home country $H$, rest of the world $RoW$), $I_H + I_{RoW} = S_H + S_{RoW}$, and rearranged:</p>
$$I_H - S_H = -(I_{RoW} - S_{RoW})$$
<p>The saving deficit of one side is exactly the surplus of the other: this is the origin of international financing flows.</p>
<p><b>The financial side.</b> If the home country sells more than it buys ($X > IM$), it receives the difference in some form of claim: its foreign assets increase ($\Delta FA$), its foreign debt decreases ($\Delta FL$ is negative), or its foreign exchange reserves increase ($\Delta RES$):</p>
$$X - IM + \Delta FL = \Delta FA + \Delta RES \quad\Longrightarrow\quad X - IM = \Delta NFA + \Delta RES$$
<p>Finally, the financing of investment: $I = S - (X - IM) = S - (\Delta NFA + \Delta RES)$. Investment is covered by domestic saving, an increase in foreign debt (or a decrease in foreign assets) and running down the reserves.</p>
<p><b>Extension: with a government.</b> If we treat the government separately ($G$ government purchases, $T$ net taxes), private saving is $Y - T - C$, government saving is $T - G$, and the identity is: $(S_p - I) + (T - G) = X - IM$. If the balance of the private sector does not change, a budget deficit comes with a current account deficit: this is the idea of the <em>twin deficit</em>.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. The identities refer to realised (ex post) values.</b> $I = S$ and $S - I = X - IM$ follow from definitions, so they say nothing about what causes what. If we forget this, it is easy to make false causal claims (“increasing saving automatically brings investment”).</p>
<p><b>2. Every product made is either sold or added to inventories.</b> Unsold goods count as investment, as an increase in inventories. This makes it possible for production (GDP) always to equal use, and this channel is also one of the mechanisms that bring plans into line.</p>
<p><b>3. We approximate the current account by the trade balance ($X - IM$).</b> In reality income flowing across the border (the profits of foreign-owned companies, interest, the wages of people working abroad) and transfers (for example part of EU funds) also belong here. In Hungary these are substantial: because of the profits of foreign-owned companies the current account is regularly worse than the trade balance.</p>
<p><b>4. We do not separate the government (in the basic model).</b> $S$ is the total saving of the national economy, $C$ is all consumption. Separating the government (see the extension in the derivation) does not change the logic; it only adds another sector to the calculation.</p>
<p><b>5. We calculate in a single currency, without revaluation.</b> In reality the stock of foreign assets and liabilities also moves with changes in the exchange rate and in prices (shares, bonds), so the change in the stock of $NFA$ does not equal the transactions. The identity holds for flows (transactions).</p>
<p><b>6. There is no measurement error.</b> In balance of payments statistics the two sides (current and financial) do not match exactly because of the difficulties of measurement; the difference is shown in the line “net errors and omissions”. In theory this is zero.</p>
</div>
</section>

<section class="sec" id="mk-zart">
<h2><span class="num">1</span>Closed economy: why is I = S always true?</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">From the production side</span>$$Y = C + I$$<p>GDP is sold: either for consumption or for investment.</p></div>
  <div class="fcard"><span class="flabel">From the income side</span>$$Y = C + S$$<p>Income is either spent or saved.</p></div>
  <div class="fcard"><span class="flabel">From these</span>$$I = S$$<p>A simple accounting identity... or is it?</p></div>
</div>
<p>The identity always holds after the fact ($I^{ex\,post} = S^{ex\,post}$). Beforehand, however, plans can differ: $I^{ex\,ante} \gtreqless S^{ex\,ante}$. The micro-level example from the lecture: at the start of the period “X” wants to save money, and “Y” wants to make and sell cars. If X spends less, Y's cars stay in the warehouse. Y did not plan this, but still “invested” (accumulated inventories), exactly as much as X did not spend. So after the fact $I = S$, but Y did not want this: in the next period Y makes fewer cars, asks a lower price, or takes out a loan.</p>
<div class="tiles">
  <div class="tile t1"><strong>There must be mechanisms</strong><p>that turn the ex ante imbalance into an ex post balance. The list from the lecture: marketing, psychology, prices, interest rates, taxes, subsidies, and the change in production (income).</p></div>
  <div class="tile t2"><strong>The classical answer: the interest rate</strong><p>If people want to save more than they want to invest, the interest rate on loans falls; this makes investment cheaper and saving less attractive, until the plans match.</p></div>
  <div class="tile t3"><strong>Keynes's answer: income</strong><p>In the short run production adjusts: if sales fall short, companies produce less, incomes fall, and with them saving, until planned saving equals planned investment.</p></div>
</div>
<p>The interactive chart below shows Keynes's mechanism with a simple model (this model is the textbook Keynesian cross, an illustration that goes beyond the course lecture). Household consumption depends on income: $C = c_0 + c_1 Y$, where $c_0$ is autonomous consumption (independent of income) and $c_1$ is the marginal propensity to consume (how much of every extra HUF 1 of income is spent). Companies plan investment $I$. If production is $Y_0$, planned demand is $C(Y_0) + I$; the difference is the unplanned change in inventories.</p>
<div class="viz" id="viz-keynes"></div>
<div class="callout"><b>The paradox of thrift:</b> reduce the $c_0$ slider (everyone wants to save more). Equilibrium income falls, but equilibrium saving stays the same, equal to planned investment. A decision that is reasonable for the individual does not raise saving for the community, it only reduces income.</div>
</section>

<section class="sec" id="mk-nyitott">
<h2><span class="num">2</span>From the closed economy to the open economy</h2>
<p>We know of a single closed economy: the world economy. If we separate one country from the “rest of the world”, the definition of GDP does not change, but international trade comes between production and final use. The definition of saving does not change either. Domestic investment therefore no longer has to equal domestic saving: the difference comes from abroad, in the form of goods.</p>
<div class="deal" data-deal="world"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Production and use</span>$$Y = C + I + (X - IM)$$</div>
  <div class="fcard"><span class="flabel">Internal and external balance</span>$$S - I = X - IM$$</div>
  <div class="fcard"><span class="flabel">The two halves of the world</span>$$I_H - S_H = -(I_{RoW} - S_{RoW})$$</div>
</div>
<p>The financing balance of an open economy can therefore be derived in two ways: as the difference between domestic saving and investment, and as the difference between current international inflows and outflows of money (exports and imports). The two approaches must give the same result. According to the lecture, <b>developed economies</b> are characterised by $I &lt; S$ (they invest part of their saving abroad), and <b>emerging economies</b> by $I &gt; S$ (they use foreign saving for the investment needed to catch up). Reality is more mixed: the United States is developed and yet has a persistent deficit, China is emerging and yet has a surplus; this is what Ben Bernanke in 2005 called the “global saving glut”.</p>
<div class="viz" id="viz-open"></div>
</section>

<section class="sec" id="mk-finansz">
<h2><span class="num">3</span>Financing international transactions</h2>
<p>The balance sheet of the national economy contains everything from the stock of physical capital ($K$) to foreign assets. Output comes from capital and labour ($L$): $Y = F(K, L)$. The two sides of the balance sheet:</p>
<div class="tacc-grid" style="max-width:560px">
  <div class="tacc"><h5>Balance sheet of an open economy</h5><div class="hd"><span>Assets</span><span>Liabilities</span></div>
  <div class="cols"><div><div class="it"><span>Physical capital stock</span><b>K</b></div><div class="it"><span>Foreign assets</span><b>FA</b></div><div class="it"><span>Foreign exchange reserves</span><b>RES</b></div></div>
  <div><div class="it"><span>Foreign liabilities</span><b>FL</b></div><div class="it"><span>Internal financing</span><b>(own)</b></div></div></div></div>
</div>
<p>A detour: a domestic company sells goods worth 1 euro abroad. What can it receive for them? The lecture lists four possibilities, and any combination of them:</p>
<div class="deal-grid" style="grid-template-columns:repeat(auto-fit,minmax(360px,1fr))">
  <div class="deal" data-deal="ex-pay"></div><div class="deal" data-deal="ex-prom"></div>
  <div class="deal" data-deal="ex-forg"></div><div class="deal" data-deal="ex-barter"></div>
</div>
<p>In all four cases $X - IM = \Delta FA - \Delta FL + \Delta RES$ holds. With immediate payment $1 - 0 = 0 - 0 + 1$; with a promise to pay $1 - 0 = 1 - 0 + 0$; with cancellation of debt $1 - 0 = 0 - (-1) + 0$; with barter $1 - 1 = 0$. Try the combinations as well:</p>
<div class="viz" id="viz-fin"></div>
<h3>Financing investment (growth)</h3>
<p>Combining the two identities: $I = S + \big(-(X - IM)\big) = S - (\Delta NFA + \Delta RES)$. So investment can be covered by three kinds of source: domestic saving, an increase in net foreign debt (or the sale of foreign assets), and running down foreign exchange reserves. In the change of the national balance sheet this appears as an increase in the capital stock on the asset side ($+I$), an increase in internal financing on the liability side ($+S$), and the foreign position closes the difference.</p>
<div class="viz" id="viz-bs"></div>
</section>

<section class="sec" id="mk-felt">
<h2><span class="num">4</span>Emerging economies: the mechanics of foreign-currency financing</h2>
<p>According to the lecture, the typical features of the balance sheets of emerging economies are: <b>external debt</b> (part of investment is covered by foreign funds), <b>foreign-currency debt</b> (the foreign funds are in foreign currency), an <b>open FX position</b> (one of the domestic sectors owes foreign currency but has its income in forints), and <b>bank intermediation</b> (the foreign funds arrive through domestic banks).</p>
<div class="tiles">
  <div class="tile t1"><strong>“Debt” in the legal and in the economic sense</strong><p>Foreign equity capital (for example the purchase of a factory) is not debt legally, but economically it can be regarded as debt: the investor expects a return, and withdraws if it is not achieved. The withdrawal can lead to default in the legal sense as well: the value of collateral falls, the domestic currency depreciates, interest rates rise.</p></div>
  <div class="tile t2"><strong>The return is expected in foreign currency</strong><p>International investors expect their return in foreign currency, and this foreign currency has to be earned by the asset side of the balance sheet. New investments therefore have to produce for export. Foreign exchange reserves can cover this only temporarily, as a last resort; if there are none, an IMF or World Bank loan is needed.</p></div>
  <div class="tile t3"><strong>Someone's position is certainly open</strong><p>Who should bear it is a question of economic strategy: exporting companies have a natural hedge, and the risk can also be left to speculative dealers. But there is no free lunch: the difference between the domestic and the foreign interest rate expresses the expected change in the exchange rate.</p></div>
</div>
<p>Let us follow step by step how the international banking system finances the investment of a domestic company. It is worth understanding this mechanism thoroughly: this is how the foreign-currency debt of Central and Eastern Europe built up in the 2000s.</p>
<div class="deal" data-deal="em"></div>
<div class="viz" id="viz-em"></div>
<h3>Who should bear the exchange rate risk?</h3>
<p>In the chain above the domestic bank has a claim in forints and a debt in foreign currency. If the forint depreciates, its debt grows in forint terms but its claim does not: its own equity bears the difference. The bank cannot leave this position open, so it either passes it on to someone or hedges it. The chart below compares four possibilities on a loan of 100 units, where the bank's equity is 10.</p>
<div class="viz" id="viz-fxrisk"></div>
<h3>Managing financial risks at three levels</h3>
<div class="tiles">
  <div class="tile t1"><strong>Makroszint</strong><p>Investment should build export capacity: the incoming export revenues cover the debt burden and provide a natural hedge for the foreign-currency exposure. Short-term liquidity problems may still occur, but with a healthy structure they can be handled from foreign exchange reserves, available credit lines and bridging loans.</p></div>
  <div class="tile t2"><strong>At the level of the banking system</strong><p>Maturity mismatch (short-term funding, long-term loans) is natural within certain limits. An open FX position, however, must not remain: it has to be managed with derivatives (FX swaps, forwards). It is bad practice to shift the exchange rate risk to private borrowers through foreign-currency loans.</p></div>
  <div class="tile t3"><strong>At the level of economic policy</strong><p>Three questions have to be decided: a fixed or flexible exchange rate, free or restricted capital flows, an independent or a non-independent (for example common) monetary policy. These cannot be chosen freely of each other: this is the monetary trilemma.</p></div>
</div>
</section>

<section class="sec" id="mk-paritas">
<h2><span class="num">5</span>No free lunch: interest rate parity and foreign-currency loans</h2>
<p>Why was it attractive to borrow in Swiss francs in the 2000s? Because the interest rate on the franc (2–3%) was far lower than on the forint (7–10%). Why was it dangerous? Because the interest differential is not a gift: the market prices the expected exchange rate change into it. According to <b>uncovered interest rate parity</b>, if investors are risk neutral, the difference between the domestic ($i_H$) and the foreign interest rate ($i_F$) is the expected depreciation of the domestic currency:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Uncovered interest rate parity</span>$$1 + i_H = (1 + i_F)\,\frac{E(e_{t+1})}{e_t} \quad\Longrightarrow\quad \delta^{*} = \frac{1 + i_H}{1 + i_F} - 1 \approx i_H - i_F$$</div>
  <div class="fcard"><span class="flabel">Covered interest rate parity (the forward rate)</span>$$F = e\,\frac{1 + i_H}{1 + i_F}$$<p>Here $e$ is the spot exchange rate (HUF/foreign currency) and $F$ the forward rate. In a frictionless market this always holds because of arbitrage; see the arbitrage chart in the Payoff functions chapter.</p></div>
</div>
<p>If the forint weakens by exactly $\delta^{*}$ every year, the two loans cost the same. If it weakens less, the foreign-currency loan is cheaper; if it weakens more (or is hit by a sudden shock), dearer. The foreign-currency borrower took this risk, often without knowing it. The franc–forint exchange rate was around HUF 160 in 2007 and HUF 256.47 at the conversion: a depreciation of roughly 6% a year, more than the interest differential. And on 15 January 2015 the Swiss central bank abolished the franc's floor against the euro, and the franc strengthened sharply in a single day: fortunately this did not affect Hungarian borrowers, whose exchange rate had already been fixed, but it did affect the franc borrowers of other countries (for example Poland and Croatia).</p>
<div class="viz" id="viz-carry"></div>
</section>

<section class="sec" id="mk-trilemma">
<h2><span class="num">6</span>The monetary trilemma</h2>
<p>Three goals, each attractive on its own:</p>
<div class="tiles">
  <div class="tile t1"><strong>Fixed exchange rate regime</strong><p>A predictable exchange rate for trade and investment. In practice a band, preferably with a narrow range of movement. The central bank manages the exchange rate as a market participant: <em>directly</em> by buying and selling foreign exchange reserves (intervention), <em>indirectly</em> by changing the interest rate.</p></div>
  <div class="tile t2"><strong>Free capital flows</strong><p>Full convertibility: the domestic currency can be exchanged for foreign currency and back regardless of the economic purpose. This brings in foreign capital and financial integration. It can be restricted by regulation, but international treaties (for example EU membership) set limits to this, and the capital market is hard to regulate.</p></div>
  <div class="tile t3"><strong>Independent monetary policy</strong><p>Goal and instrument independence, not (only) in the political sense: the central bank can set the interest rate, its operational instrument, according to the domestic situation (today typically the inflation target).</p></div>
</div>
<p><b>All three cannot be achieved at the same time, at most two.</b> Why? With free capital flows investors take their money where the return (adjusted for the expected exchange rate change) is higher; this is why interest rate parity holds: $i_H = i_F + \delta^{e}$. If the exchange rate is credibly fixed, the expected depreciation is $\delta^{e} = 0$, so $i_H = i_F$: the domestic interest rate cannot differ from the foreign one, that is, there is no independent monetary policy. If it differs nevertheless, capital flows out or in on a massive scale, and the central bank would have to defend the exchange rate with unlimited intervention. In the case of outflows the reserves are finite: sooner or later they run out (a speculative attack, for example on the pound in 1992 or the Thai baht in 1997).</p>
<div class="viz" id="viz-tri"></div>
<h3>How does an intervention in the FX market take place?</h3>
<div class="deal" data-deal="interv"></div>
<ol class="steps">
  <li><span class="who">Central bank</span><b>The edge of the band or a breach of the target.</b> The forint reaches the weak edge of the announced band (or deviates from parity in a fixed regime). The central bank intervenes according to a rule announced in advance; in a band regime this is compulsory at the edge of the band.</li>
  <li><span class="who">Central bank, market-making banks</span><b>Request for quotes.</b> The central bank asks its FX market partners (designated market-making banks) for quotes, or itself announces a price at which it sells foreign currency without limit.</li>
  <li><span class="who">Parties</span><b>Conclusion of the deal.</b> The central bank sells euros, and the bank pays forints for them. The deal is a spot FX transaction, typically settled two business days after the trade (T+2).</li>
  <li><span class="who">Settlement</span><b>Delivery.</b> The foreign exchange reserves of the central bank fall ($\Delta RES &lt; 0$); the bank's (forint) account at the central bank is debited, so central bank money disappears from the economy. The bank passes the euros on to its clients who wanted to sell forints.</li>
  <li><span class="who">Central bank</span><b>Sterilisation (if needed).</b> The fall in central bank money would raise the interbank interest rate. If the central bank does not want this, it carries out an offsetting operation (for example it leaves more liquidity in the system through its deposit facility), so that the interest rate stays at the target level.</li>
  <li><span class="who">Central bank</span><b>Disclosure.</b> Many central banks announce the size of the intervention afterwards; the credibility of this itself affects the exchange rate.</li>
</ol>
<h3>Examples of the three choices</h3>
<table class="t"><tr><th>Choice</th><th>Gives up</th><th>Examples</th></tr>
<tr><td>Fixed exchange rate + free capital flows</td><td>independent monetary policy</td><td>the members of the euro area (towards each other); Bulgaria, which operated a currency board from 1997 and has been a member of the euro area since 1 January 2026; Denmark (ERM II); Hong Kong (currency board)</td></tr>
<tr><td>Independent monetary policy + free capital flows</td><td>fixed exchange rate (it floats)</td><td>Hungary (floating forint since February 2008, inflation targeting), the Czech Republic, Poland, the United States, the United Kingdom</td></tr>
<tr><td>Fixed exchange rate + independent monetary policy</td><td>free capital flows</td><td>China (managed exchange rate, capital controls); historically the Bretton Woods system (1944–1971)</td></tr>
</table>
<p>In reality many countries choose an in-between solution: Hungary used a crawling peg between 1995 and 2001 and a ±15% band between 2001 and 2008. In 2013 Hélène Rey warned that because of the global financial cycle even a floating exchange rate does not give full independence when capital flows freely: in practice the trilemma may narrow to a “dilemma”.</p>
</section>

<section class="sec" id="mk-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “If I = S is always true, then increasing saving automatically increases investment.”</b><p class="ok">✓ The identity is true ex post and says nothing about cause and effect. An increase in the desire to save can also reduce income (paradox of thrift).</p></div>
  <div class="bad"><b>✗ “Investment here means buying shares or bonds.”</b><p class="ok">✓ Macroeconomic investment is the expansion of physical capital and inventories. Buying securities is the placement of savings (a portfolio decision).</p></div>
  <div class="bad"><b>✗ “A current account deficit means that the country is badly managed.”</b><p class="ok">✓ It means that $I &gt; S$: the rest of the world finances part of investment. In a country that is catching up this can even be reasonable, if the investment builds export capacity.</p></div>
  <div class="bad"><b>✗ Sign error: “If X − IM &gt; 0, foreign debt increases.”</b><p class="ok">✓ With an export surplus the home country acquires a claim: $FA$ or $RES$ increases, or $FL$ decreases.</p></div>
  <div class="bad"><b>✗ “A foreign-currency loan is cheaper because its interest rate is lower.”</b><p class="ok">✓ The interest differential is the price of the expected depreciation. In an unhedged position the total cost depends on the exchange rate, and the risk is not symmetric for a household.</p></div>
  <div class="bad"><b>✗ “According to the trilemma one goal can be achieved, two cannot.”</b><p class="ok">✓ The other way round: two can be achieved, and the third has to be given up.</p></div>
</div>
</section>

<section class="sec" id="mk-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>In a closed economy GDP is 500, consumption 380 and planned investment 140. What are saving and the unplanned change in inventories?</summary>
<div class="ans">$S = Y - C = 500 - 380 = 120$. Planned demand is $C + I^{terv} = 380 + 140 = 520 &gt; 500$, so companies <b>sold 20 units more than they produced</b>: their inventories fell by 20. Realised investment is $140 - 20 = 120 = S$. In the next period they are expected to produce more.</div></details>
<details><summary>In an open economy C = 70, I = 30, X = 50, IM = 60. What are GDP and saving, and who finances part of the investment?</summary>
<div class="ans">$Y = 70 + 30 + 50 - 60 = 90$, $S = 90 - 70 = 20$. $S - I = -10 = X - IM$: the rest of the world finances 10 units of the investment; net foreign debt increases by this much, or foreign exchange reserves fall ($\Delta NFA + \Delta RES = -10$).</div></details>
<details><summary>A domestic company exports goods worth 1 million euros; the buyer pays half immediately and gives a promise to pay for the other half. How does this appear in the identity?</summary>
<div class="ans">$X = 1$, $IM = 0$, $\Delta RES = +0.5$ (if we count it as foreign currency of the banking system), $\Delta FA = +0.5$, $\Delta FL = 0$. Check: $1 - 0 = 0.5 - 0 + 0.5$.</div></details>
<details><summary>In the emerging economy example, why does the domestic bank have an open FX position, and how can it close it?</summary>
<div class="ans">Because it granted a forint loan (forint asset), but had to pay the price of the machine in foreign currency, and replenished its reserves from an FX loan (foreign-currency liability). It can close the position with an FX swap or a forward purchase of foreign currency (the risk goes to a dealer, the cost is the interest differential), or it can lend in foreign currency to an exporting company that has foreign-currency revenue. A bad solution is to give a foreign-currency loan to a household with forint income: the exchange rate risk returns as credit risk.</div></details>
<details><summary>The forint interest rate is 8%, the franc rate 3%. At what annual depreciation do the two loans cost the same? What happens if the forint weakens by 6% a year?</summary>
<div class="ans">$\delta^{*} = 1.08/1.03 - 1 = 4.85\%$. With an annual weakening of 6% the franc loan is dearer: in 10 years the debt of the forint loan grows to $1.08^{10} = 2.16$ times, that of the franc loan in forints to $(1.03 \cdot 1.06)^{10} = 2.40$ times the original amount.</div></details>
<details><summary>Which goal of the trilemma have Bulgaria, Hungary and China given up?</summary>
<div class="ans">Bulgaria (currency board, then the euro): independent monetary policy. Hungary (floating forint, inflation targeting): a fixed exchange rate. China (managed exchange rate, own interest rate policy): free capital flows.</div></details>
<details><summary>Why can the central bank not defend a fixed exchange rate without limit if the domestic interest rate is lower than the foreign one?</summary>
<div class="ans">Because with free capital flows investors move their money into the higher-yielding foreign currency, and buy foreign currency from the central bank to do so. Foreign exchange reserves are finite, so if the interest differential remains, the reserves run out and the peg has to be given up. The central bank either raises the interest rate (gives up independent policy), or restricts capital, or lets the currency float.</div></details>
</div>
</section>
`;

  // ---------- 1. Keynes-kereszt ----------
  function vizKeynes(root) {
    const f = frame(root, 'Planned and realised: the Keynesian cross', 'Blue: planned demand C(Y) + I. Dashed: the 45° line, where demand equals production. The point is the current level of production.');
    const c0 = slider(f.ctr, { label: 'Autonomous consumption c₀', min: 0, max: 120, step: 5, value: 40, format: n0 }, upd);
    const c1 = slider(f.ctr, { label: 'Marginal propensity to consume c₁', min: 0.5, max: 0.9, step: 0.01, value: 0.75, format: n2 }, upd);
    const I = slider(f.ctr, { label: 'Planned investment I', min: 0, max: 120, step: 5, value: 60, format: n0 }, upd);
    const Y0 = slider(f.ctr, { label: 'Current production Y₀', min: 100, max: 800, step: 10, value: 300, format: n0 }, upd);
    const bars = document.createElement('div'); bars.className = 'dbars'; f.out.before(bars);
    function upd() {
      const a = c0.value, b = c1.value, inv = I.value, y = Y0.value;
      const AE = Y => a + b * Y + inv, Ys = (a + inv) / (1 - b), C = a + b * y, S = y - C, inv_u = y - AE(y), Iex = inv + inv_u;
      const top = Math.max(800, Ys * 1.1);
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, top], label: 'Production, income Y', format: n0 },
        y: { domain: [0, top], label: 'Demand, production', format: n0 },
        legend: [{ label: 'Planned demand C + I', color: C1 }, { label: '45°: demand = production', color: MUTED }],
        series: [
          { type: 'line', data: [[0, 0], [top, top]], color: MUTED, width: 1.5, dash: '5 5', name: '45°' },
          { type: 'line', data: [[0, AE(0)], [top, AE(top)]], color: C1, width: 2.5, name: 'C + I' },
          { type: 'segment', from: [y, y], to: [y, AE(y)], color: inv_u >= 0 ? C2 : C3, width: 3 },
          { type: 'points', data: [[Ys, Ys]], color: C3, r: 6, name: 'Equilibrium' },
          { type: 'points', data: [[y, AE(y)]], color: C1, r: 6, name: 'Planned demand at Y₀' },
          { type: 'points', data: [[y, y]], color: C2, r: 5, name: 'Production Y₀' },
        ],
        labels: [{ x: Ys, y: Ys, text: `equilibrium: Y* = ${n0(Ys)}`, bold: true }, { x: y, y: (y + AE(y)) / 2, text: inv_u >= 0 ? `inventories +${n0(inv_u)}` : `inventories −${n0(-inv_u)}` }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Y = ${n0(p[0])}<br>${n0(p[1])}`,
      });
      const mx = Math.max(10, Math.abs(S), inv, Math.abs(inv_u), Math.abs(Iex));
      bars.innerHTML = [['Planned saving S = Y₀ − C', S], ['Planned investment I', inv], ['Unplanned change in inventories', inv_u], ['Realised investment (ex post)', Iex]]
        .map(([l, v], k) => dbar(l, v, mx, sg(v), k === 3)).join('');
      f.out.innerHTML = `<span>Ex post: I = S = <b>${n0(Iex)}</b> ✓</span><span>Equilibrium income: <b>${n0(Ys)}</b></span><span>Multiplier 1/(1 − c₁) = <b>${n2(1 / (1 - b))}</b></span><span>${Math.abs(inv_u) < 0.5 ? 'The plans match: this is the equilibrium.' : inv_u > 0 ? 'Inventories are accumulating: production will fall.' : 'Inventories are running down: production will rise.'}</span>`;
      explain(f.calc, null, [
        ['Household consumption at the current income:', String.raw`C = c_0 + c_1 Y_0 = ${F(a, 0)} + ${F(b)} \cdot ${F(y, 0)} = ${F(C, 1)}`],
        ['Saving is the part of income that is not consumed (this is the plan of households):', String.raw`S = Y_0 - C = ${F(y, 0)} - ${F(C, 1)} = ${F(S, 1)}`],
        ['The difference between production and planned demand (consumption + planned investment) is the unplanned change in inventories:', String.raw`Y_0 - (C + I) = ${F(y, 0)} - (${F(C, 1)} + ${F(inv, 0)}) = ${F(inv_u, 1)}`],
        ['The statistics also count the change in inventories as investment, so after the fact investment is exactly equal to saving, whatever the level of production:', String.raw`I^{ex\,post} = I + \Delta\text{inventories} = ${F(inv, 0)} + ${FP(inv_u, 1)} = ${F(Iex, 1)} = S`],
        ['The equilibrium is where planned demand equals production; there inventories do not change, and planned saving equals planned investment:', String.raw`Y^{*} = c_0 + c_1 Y^{*} + I \;\Rightarrow\; Y^{*} = \frac{c_0 + I}{1 - c_1} = \frac{${F(a, 0)} + ${F(inv, 0)}}{1 - ${F(b)}} = ${F(Ys, 1)}`],
        ['In equilibrium saving always equals planned investment, whatever \\(c_0\\) is: this is why saving does not rise if everyone becomes thriftier.', String.raw`S^{*} = Y^{*} - c_0 - c_1 Y^{*} = (1 - c_1)Y^{*} - c_0 = I = ${F(inv, 0)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Nyitott gazdaság ----------
  function vizOpen(root) {
    const f = frame(root, 'Internal and external balance', 'Set the elements of use; GDP and saving follow from these. The preset cases are illustrative numbers, not actual data.');
    const PRE = [[55, 20, 50, 45], [60, 30, 40, 50], [60, 25, 45, 45]];
    const C = slider(f.ctr, { label: 'Consumption C', min: 20, max: 120, step: 1, value: 60, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Investment I', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const X = slider(f.ctr, { label: 'Exports X', min: 0, max: 100, step: 1, value: 40, format: n0 }, upd);
    const IM = slider(f.ctr, { label: 'Import IM', min: 0, max: 100, step: 1, value: 50, format: n0 }, upd);
    modeButtons(f, ['Developed, surplus', 'Emerging, deficit', 'Balanced'], k => { [C, I, X, IM].forEach((s, j) => { s.value = PRE[k][j]; }); upd(); }, 1);
    function upd() {
      const Y = C.value + I.value + X.value - IM.value, S = Y - C.value, gap = S - I.value, nx = X.value - IM.value;
      const mx = Math.max(10, Math.abs(S), I.value, Math.abs(gap));
      f.plot.innerHTML = `<div class="dbars">${[['GDP: Y = C + I + X − IM', Y], ['Saving S = Y − C', S], ['Investment I', I.value], ['Internal balance S − I', gap], ['External balance X − IM', nx], ['Rest of the world: S − I = IM − X', -nx]]
        .map(([l, v], k) => dbar(l, v, Math.max(mx, Math.abs(Y)), sg(v), k === 3 || k === 4)).join('')}</div>`;
      const verdict = Math.abs(gap) < 0.5 ? 'The home country saves as much as it invests.' : gap > 0 ? `The home country saves ${n0(gap)} units more than it invests: it invests this much abroad (capital exporter, developed pattern).` : `The home country invests ${n0(-gap)} units more than it saves: the rest of the world finances this (capital importer, emerging pattern).`;
      f.out.innerHTML = `<span>S − I = X − IM = <b>${sg(gap)}</b> ✓</span><span>${verdict}</span>`;
      explain(f.calc, null, [
        ['GDP from the use side: what has been produced is domestic consumption, investment or net exports.', String.raw`Y = C + I + X - IM = ${F(C.value, 0)} + ${F(I.value, 0)} + ${F(X.value, 0)} - ${F(IM.value, 0)} = ${F(Y, 0)}`],
        ['Saving is the part of income that is not consumed:', String.raw`S = Y - C = ${F(Y, 0)} - ${F(C.value, 0)} = ${F(S, 0)}`],
        ['The internal balance is the difference between saving and investment, the external balance is the difference between exports and imports. The two are equal by definition:', String.raw`S - I = ${F(S, 0)} - ${F(I.value, 0)} = ${F(gap, 0)} \qquad X - IM = ${F(X.value, 0)} - ${F(IM.value, 0)} = ${F(nx, 0)}`],
        ['The balance of the rest of the world is the mirror image: by as much as the home country uses more than it produces, the rest of the world uses less.', String.raw`S_{RoW} - I_{RoW} = -(S_H - I_H) = ${F(-gap, 0)}`],
        ['Notice: if you increase only imports, GDP falls (part of domestic use is produced abroad), and saving falls with it; investment is unchanged, so the financing need grows.', null],
      ]);
    }
    upd();
  }

  // ---------- 3a. 1 euró export ellenértéke ----------
  function vizFin(root) {
    const f = frame(root, 'What does the home country receive for its exports?', 'A domestic exporter sells goods worth 1 euro. Choose the payment; the identity always holds.');
    const OPT = [
      { n: 'Immediate payment', X: 1, IM: 0, FA: 0, FL: 0, RES: 1, d: 'The buyer pays in euros; the euro goes to the domestic banking system (in the statistics the foreign exchange reserves or the foreign-currency assets of banks increase).' },
      { n: 'Promise to pay', X: 1, IM: 0, FA: 1, FL: 0, RES: 0, d: 'The buyer pays later (supplier credit, bill of exchange). The home country acquires a claim on the rest of the world: its foreign assets increase.' },
      { n: 'Cancellation of debt', X: 1, IM: 0, FA: 0, FL: -1, RES: 0, d: 'The home country owed money to the buyer; the buyer cancels the debt in return for the goods. The home country\'s foreign debt falls.' },
      { n: 'In kind', X: 1, IM: 1, FA: 0, FL: 0, RES: 0, d: 'The buyer pays with other goods (barter). This is also an import, so the trade balance is zero and no financial claim arises.' },
      { n: 'Combination', X: 1, IM: 0.1, FA: 0.3, FL: -0.2, RES: 0.4, d: 'In reality these are mixed: here 0.4 euros of cash, 0.3 euros of promise to pay, 0.2 euros of debt cancellation and 0.1 euros of goods.' },
    ];
    let k = 0;
    modeButtons(f, OPT.map(o => o.n), i => { k = i; upd(); });
    function upd() {
      const o = OPT[k], lhs = o.X - o.IM, rhs = o.FA - o.FL + o.RES;
      f.plot.innerHTML = `<div class="steptext"><b>${o.n}.</b> ${o.d}</div><div class="dbars">${[['Exports X', o.X], ['Import IM', -o.IM], ['ΔFA (foreign assets)', o.FA], ['ΔFL (foreign liabilities)', o.FL], ['ΔRES (reserves)', o.RES], ['X − IM', lhs]]
        .map(([l, v], j) => dbar(l, v, 1, sg(v), j === 5)).join('')}</div>`;
      f.out.innerHTML = `<span>X − IM = <b>${sg(lhs)}</b></span><span>ΔFA − ΔFL + ΔRES = <b>${sg(rhs)}</b></span><span>${Math.abs(lhs - rhs) < 1e-9 ? 'Equal ✓' : '!'}</span>`;
      explain(f.calc, null, [
        ['The left-hand side is trade in goods: how much more the home country sold than it bought.', String.raw`X - IM = ${Fd(o.X)} - ${Fd(o.IM)} = ${Fd(Math.round(lhs * 10) / 10)}`],
        ['The right-hand side is the financial payment: the increase in foreign assets, minus the increase in foreign liabilities, plus the increase in reserves. A decrease in liabilities (\\(\\Delta FL < 0\\)) appears as a plus.', String.raw`\Delta FA - \Delta FL + \Delta RES = ${Fd(o.FA)} - ${FPd(o.FL)} + ${Fd(o.RES)} = ${Fd(Math.round(rhs * 10) / 10)}`],
        ['The two are always equal, because every good is paid for in some form. It follows that a country with an export surplus necessarily accumulates foreign claims (or repays debt), and one with an import surplus gets into debt or runs down its reserves.', null],
      ]);
    }
    upd();
  }

  // ---------- 3b. A nemzetgazdaság mérlegének változása ----------
  function vizBS(root) {
    const f = frame(root, 'The financing of investment in the balance sheet of the national economy', 'ΔFL (the change in foreign liabilities) follows from the identity: what domestic saving does not cover is closed by foreign funds.');
    const S = slider(f.ctr, { label: 'Domestic saving S', min: 0, max: 60, step: 1, value: 20, format: n0 }, upd);
    const I = slider(f.ctr, { label: 'Investment I', min: 0, max: 60, step: 1, value: 30, format: n0 }, upd);
    const RES = slider(f.ctr, { label: 'Change in reserves ΔRES', min: -20, max: 20, step: 1, value: 2, format: n0 }, upd);
    const FA = slider(f.ctr, { label: 'Purchase of foreign assets ΔFA', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const s = S.value, i = I.value, r = RES.value, fa = FA.value, fl = fa + r - (s - i), nfa = fa - fl;
      const it = (l, v) => `<div class="it${v !== 0 ? ' chg' : ' zero'}"><span>${l}</span><b>${sg(v) || '0'}</b></div>`;
      const mx = Math.max(10, Math.abs(s - i), Math.abs(nfa), Math.abs(r));
      f.plot.innerHTML = `<div class="split"><div class="tacc-grid"><div class="tacc"><h5>Change in the balance sheet of the national economy</h5><div class="hd"><span>Assets</span><span>Liabilities</span></div>
        <div class="cols"><div>${it('Capital stock (+I)', i)}${it('Foreign assets ΔFA', fa)}${it('Foreign exchange reserves ΔRES', r)}</div><div>${it('Foreign liabilities ΔFL', fl)}${it('Internal financing (+S)', s)}</div></div>
        <div class="sum"><span>${sg(i + fa + r) || '0'}</span><span>${sg(fl + s) || '0'}</span></div></div></div>
        <div class="dbars">${[['Internal balance S − I', s - i], ['ΔNFA = ΔFA − ΔFL', nfa], ['ΔRES', r], ['ΔNFA + ΔRES (= X − IM)', nfa + r]].map(([l, v], k) => dbar(l, v, mx, sg(v) || '0', k === 3)).join('')}</div></div>`;
      f.out.innerHTML = `<span>Foreign funds needed: ΔFL = <b>${sg(fl) || '0'}</b>${fl < 0 ? ' (the home country repays)' : ''}</span><span>${i > s ? `The rest of the world finances ${n0(i - s)} units of the investment.` : i < s ? `The home country finances the rest of the world with ${n0(s - i)} units.` : 'Investment is fully covered by domestic saving.'}</span>`;
      explain(f.calc, null, [
        ['On the asset side of the balance sheet the capital stock increases by investment, foreign assets by \\(\\Delta FA\\) and reserves by \\(\\Delta RES\\); on the liability side internal financing increases by saving. What is missing is foreign funds:', String.raw`\Delta FL = I + \Delta FA + \Delta RES - S = ${F(i, 0)} + ${F(fa, 0)} + ${FP(r, 0)} - ${F(s, 0)} = ${F(fl, 0)}`],
        ['The change in net foreign assets:', String.raw`\Delta NFA = \Delta FA - \Delta FL = ${F(fa, 0)} - ${FP(fl, 0)} = ${F(nfa, 0)}`],
        ['Check with the identity: the internal balance equals the financial side of the external balance.', String.raw`S - I = ${F(s - i, 0)} \qquad \Delta NFA + \Delta RES = ${FP(nfa, 0)} + ${FP(r, 0)} = ${F(nfa + r, 0)}`],
        ['The formula for the financing of investment says the same thing in a different order:', String.raw`I = S - (\Delta NFA + \Delta RES) = ${F(s, 0)} - (${F(nfa + r, 0)}) = ${F(i, 0)}`],
        ['If you increase the reserves (for example the central bank buys foreign currency), the same investment needs more foreign funds: accumulating reserves has a price.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Feltörekvő gazdaság: T-számlák ----------
  const EM_ENT = [
    { id: 'VH', name: 'Domestic company', cls: '', A: { 'Money (forint deposit)': 0, 'Machine (investment)': 0, 'Other assets': 20 }, L: { 'Loan (HUF)': 0, 'Equity': 20 } },
    { id: 'BB', name: 'Domestic bank', cls: 'bank', A: { 'FX reserves': 30, 'Loan (HUF)': 0, 'Other forint assets': 70 }, L: { 'Deposit (HUF)': 0, 'Debt (FX)': 0, 'Old FX funding': 30, 'Forint funding': 60, 'Equity': 10 } },
    { id: 'NB', name: 'International bank', cls: 'cb', A: { 'FX liquidity': 50, 'Claim (FX)': 0 }, L: { 'FX account (IB)': 0, 'Other funding': 50 } },
    { id: 'KV', name: 'Foreign machine maker', cls: '', A: { 'Goods (machine)': 50, 'FX account': 0 }, L: { 'Equity': 50 } },
  ];
  const EM_STEPS = [
    { t: 'Initial position', d: 'The domestic bank has foreign exchange reserves of 30, financed earlier from foreign-currency funding, so its net FX position is zero. The foreign manufacturer has machines worth 50 units.', m: [] },
    { t: '1. The domestic bank grants a forint loan of 20 units to the company', d: 'Money creation: the loan and the deposit arise at the same time (see the Money and banking chapter). The company now has forints, but wants to buy a machine from abroad.',
      m: [['VH', 'A', 'Money (forint deposit)', 20], ['VH', 'L', 'Loan (HUF)', 20], ['BB', 'A', 'Loan (HUF)', 20], ['BB', 'L', 'Deposit (HUF)', 20]] },
    { t: '2. The company buys the machine, the bank pays in foreign currency', d: 'The company\'s forint deposit falls, and the machine becomes one of its assets (import and investment). The bank converts the forints into foreign currency: it pays the manufacturer\'s international bank from its own FX reserves. The manufacturer\'s machine is gone, and its foreign-currency account grows.',
      m: [['VH', 'A', 'Money (forint deposit)', -20], ['VH', 'A', 'Machine (investment)', 20], ['BB', 'L', 'Deposit (HUF)', -20], ['BB', 'A', 'FX reserves', -20],
        ['NB', 'A', 'FX liquidity', 20], ['NB', 'L', 'FX account (IB)', 20], ['KV', 'A', 'Goods (machine)', -20], ['KV', 'A', 'FX account', 20]] },
    { t: '3. The domestic bank replenishes its reserves from an FX loan', d: 'The bank\'s reserves have fallen to 10, which is too little for further payments. It borrows 20 units of foreign currency from the international bank. The reserves are restored, but the bank has a claim in forints and a debt in foreign currency.',
      m: [['BB', 'A', 'FX reserves', 20], ['BB', 'L', 'Debt (FX)', 20], ['NB', 'A', 'Claim (FX)', 20], ['NB', 'A', 'FX liquidity', -20]] },
  ];
  function vizEM(root) {
    const f = frame(root, 'Four balance sheets step by step: where does the price of the machine come from?', 'The highlighted items changed in the given step. At the bottom is the net FX position of the domestic bank: foreign-currency assets minus foreign-currency liabilities.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Previous';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Next ▶';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < EM_STEPS.length - 1) { k++; upd(); } });
    const sum = o => Object.values(o).reduce((a, v) => a + v, 0);
    function state(upto) {
      const st = EM_ENT.map(e => ({ ...e, A: { ...e.A }, L: { ...e.L } }));
      for (let i = 1; i <= upto; i++) EM_STEPS[i].m.forEach(([id, side, item, v]) => { st.find(e => e.id === id)[side][item] += v; });
      return st;
    }
    function upd() {
      const st = state(k), chg = new Set(EM_STEPS[k].m.map(([id, side, item]) => id + side + item));
      const col = (e, side) => Object.entries(e[side]).map(([it, v]) => `<div class="it${chg.has(e.id + side + it) ? ' chg' : ''}${v === 0 && !chg.has(e.id + side + it) ? ' zero' : ''}"><span>${it}</span><b>${v}</b></div>`).join('');
      f.plot.innerHTML = `<div class="steptext"><b>${EM_STEPS[k].t}.</b> ${EM_STEPS[k].d}</div><div class="tacc-grid">${st.map(e => `<div class="tacc ${e.cls}"><h5>${e.name}</h5><div class="hd"><span>Assets</span><span>Liabilities</span></div><div class="cols"><div>${col(e, 'A')}</div><div>${col(e, 'L')}</div></div><div class="sum"><span>${sum(e.A)}</span><span>${sum(e.L)}</span></div></div>`).join('')}</div>`;
      const B = st[1], pos = B.A['FX reserves'] - B.L['Debt (FX)'] - B.L['Old FX funding'];
      lab.textContent = `Step ${k}. / ${EM_STEPS.length - 1}`;
      f.out.innerHTML = `<span>Net FX position of the bank: <b>${pos === 0 ? '0' : sg(pos)}</b>${pos < 0 ? ' (short: a weakening of the forint is a loss)' : ''}</span><span>${st.every(e => sum(e.A) === sum(e.L)) ? 'Every balance sheet balances ✓' : 'One of the balance sheets does not balance!'}</span>`;
      const fmt = v => (v > 0 ? '+' : '−') + Math.abs(v);
      const byEnt = {}; EM_STEPS[k].m.forEach(([id, side, item, v]) => { (byEnt[id] = byEnt[id] || []).push(`${item} ${fmt(v)} (${side === 'A' ? 'asset' : 'liability'})`); });
      explain(f.calc, 'The accounting entries of the step', k === 0 ? [['Click “Next” to go to the first transaction.', null]] :
        Object.entries(byEnt).map(([id, l]) => [`<b>${EM_ENT.find(e => e.id === id).name}:</b> ${l.join('; ')}`, null]).concat(k === EM_STEPS.length - 1 ? [
          ['<b>Result.</b> The company has a machine and a forint loan; the domestic bank has a forint loan (asset) and foreign-currency debt (liability); the international bank has a foreign-currency claim and the manufacturer\'s foreign-currency deposit; the manufacturer sold a machine for foreign currency. At the macro level: the investment (+20) was realised from imports and is financed by foreign debt (ΔFL = +20), exactly as \\(I = S - (\\Delta NFA + \\Delta RES)\\) says.', null],
          [`<b>Risks.</b> Credit risk (the company does not pay), liquidity risk (the FX loan matures and is not renewed), exchange rate risk (the net FX position of the bank is ${sg(pos)}).`, null]] : []));
      prev.disabled = k === 0; next.disabled = k === EM_STEPS.length - 1;
    }
    upd();
  }

  // ---------- 4b. Ki viseli az árfolyamkockázatot? ----------
  function vizFX(root) {
    const f = frame(root, 'Who loses if the forint weakens?', 'A loan of 100 units, the bank\'s equity is 10. The curves show how large a forint loss each participant suffers, as a function of the depreciation.');
    const d = slider(f.ctr, { label: 'Depreciation of the forint', min: -0.2, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Annual cost of hedging (interest differential)', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const ds = (lo, hi) => Array.from({ length: 41 }, (_, i) => lo + i * (hi - lo) / 40);
    function upd() {
      const D = d.value, xs = ds(-0.2, 0.6), E0 = 10, burden0 = 0.3;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [-0.2, 0.6], label: 'Depreciation of the forint since the loan was taken out', format: p0 },
        y: { domain: [-25, 65], label: 'Loss (units, on a loan of 100)', format: n0 },
        legend: [{ label: 'Open bank position: the bank loses', color: C2 }, { label: 'FX loan to a borrower with forint income', color: C4 }, { label: 'Hedged position (swap)', color: C1 }, { label: 'FX loan to an exporter', color: C3 }],
        series: [
          { type: 'area', data: [[-0.2, E0], [0.6, E0]], base: 65, color: C2, opacity: 0.08 },
          { type: 'line', data: xs.map(x => [x, 100 * x]), color: C2, width: 2.5, name: 'Bank (open position)' },
          { type: 'line', data: xs.map(x => [x, 100 * x + 0.6]), color: C4, width: 2.5, dash: '7 4', name: 'Borrower (FX loan)' },
          { type: 'line', data: xs.map(x => [x, 100 * h.value]), color: C1, width: 2.5, name: 'Hedged (swap)' },
          { type: 'line', data: xs.map(x => [x, 0]), color: C3, width: 2.5, name: 'Exporter' },
          { type: 'hline', value: E0, color: C2, dash: '3 3' },
          { type: 'vline', value: D, color: MUTED },
          { type: 'points', data: [[D, 100 * D]], color: C2, r: 6, name: 'Now' },
        ],
        labels: [{ x: 0.42, y: E0, text: 'the bank\'s equity (10)', dy: -8 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>depreciation ${p0(p[0])}<br>loss ${n1(p[1])}`,
      });
      const bankLeft = E0 - 100 * D, burden = burden0 * (1 + D);
      f.out.innerHTML = `<span>The bank's equity with an open position: <b>${n1(bankLeft)}</b>${bankLeft < 0 ? ' — insolvent!' : ''}</span><span>FX borrower's payment relative to income: <b>${p0(burden)}</b> (originally 30%)</span><span>Cost of hedging: <b>${n1(100 * h.value)}</b>/year</span>`;
      explain(f.calc, null, [
        ['<b>Open bank position.</b> The bank\'s forint loan stays at 100, while its foreign-currency debt becomes \\(100(1 + d)\\) in forints, where \\(d\\) is the size of the depreciation. The loss reduces equity:', String.raw`\text{loss} = 100\,d = 100 \cdot ${F(D)} = ${F(100 * D, 1)} \qquad \text{equity} = 10 - ${F(100 * D, 1)} = ${F(bankLeft, 1)}`],
        ['<b>FX loan to a borrower with forint income</b> (the curve is slightly shifted for better visibility). The bank\'s position is closed, but the loss goes to the borrower: their debt in forints grows by \\(100\\,d\\) in the same way, but their income does not. If the loan payment was originally 30% of their income:', String.raw`0.30 \cdot (1 + d) = 0.30 \cdot ${F(1 + D)} = ${Pc(burden, 0)}`],
        ['If the borrower cannot bear this, they do not pay: the exchange rate risk becomes <b>credit risk</b>, and the loss returns to the bank. This is why the lecture called it bad practice.', null],
        ['<b>Hedged position.</b> The bank fixes the exchange rate in advance with an FX swap or a forward. Whatever happens, its cost is the annual interest differential (covered interest rate parity):', String.raw`100 \cdot (i_H - i_F) \approx 100 \cdot ${F(h.value, 3)} = ${F(100 * h.value, 1)} \text{ units a year}`],
        ['<b>FX loan to an exporter.</b> The company\'s revenue is in foreign currency: if the forint weakens, its debt grows in forints, but so does its revenue, by the same proportion. This is a natural hedge, with no net loss (as long as the exports remain).', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Kamatparitás: forint- vagy devizahitel ----------
  function vizCarry(root) {
    const f = frame(root, 'Forint loan or foreign-currency loan?', 'A single loan of 100 units, repaid in one amount at maturity (interest is capitalised). The debt of the foreign-currency loan is shown in forints, converted at the exchange rate.');
    const iH = slider(f.ctr, { label: 'Forint interest rate i_H', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const iF = slider(f.ctr, { label: 'Foreign interest rate i_F', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const dl = slider(f.ctr, { label: 'Annual depreciation of the forint δ', min: -0.05, max: 0.15, step: 0.0025, value: 0.03, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    let shock = false;
    const sb = document.createElement('button'); sb.className = 'btn'; sb.textContent = 'One-off exchange rate shock of +20% in year 5';
    sb.addEventListener('click', () => { shock = !shock; sb.classList.toggle('on', shock); upd(); });
    const box = document.createElement('div'); box.className = 'controls'; box.appendChild(sb);
    const be = document.createElement('button'); be.className = 'btn'; be.textContent = 'δ = δ* (parity holds)';
    be.addEventListener('click', () => { dl.value = Math.round(((1 + iH.value) / (1 + iF.value) - 1) / 0.0025) * 0.0025; upd(); });
    const hist = document.createElement('button'); hist.className = 'btn'; hist.textContent = 'The franc in 2007–2014, roughly';
    hist.addEventListener('click', () => { iH.value = 0.08; iF.value = 0.03; dl.value = 0.0675; T.value = 7; shock = false; sb.classList.remove('on'); upd(); });
    box.append(be, hist); f.ctr.after(box);
    function upd() {
      const N = T.value, ts = Array.from({ length: N * 4 + 1 }, (_, i) => i / 4);
      const sh = t => (shock && t >= 5 ? 1.2 : 1);
      const dom = t => 100 * Math.pow(1 + iH.value, t), fx = t => 100 * Math.pow(1 + iF.value, t) * Math.pow(1 + dl.value, t) * sh(t);
      const bes = (1 + iH.value) / (1 + iF.value) - 1, DT = dom(N), FT = fx(N);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, N], label: 'Year', format: n0 },
        y: { domain: [90, Math.max(DT, FT) * 1.08], label: 'Debt in forints', format: n0 },
        legend: [{ label: 'Forint loan', color: C1 }, { label: 'FX loan in forints', color: C2 }],
        series: [{ type: 'line', data: ts.map(t => [t, dom(t)]), color: C1, width: 2.5, name: 'Forint loan' }, { type: 'line', data: ts.map(t => [t, fx(t)]), color: C2, width: 2.5, name: 'FX loan' },
          { type: 'points', data: [[N, DT]], color: C1, r: 5, name: 'Forint loan at the end' }, { type: 'points', data: [[N, FT]], color: C2, r: 5, name: 'FX loan at the end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Year ${n1(p[0])}.<br>${n1(p[1])}`,
      });
      f.out.innerHTML = `<span>Break-even depreciation δ* = <b>${p2(bes)}</b>/year</span><span>At the end: forint <b>${n1(DT)}</b>, FX <b>${n1(FT)}</b></span><span>${Math.abs(FT - DT) < 0.05 ? 'The same.' : FT < DT ? `The FX loan is ${n1(DT - FT)} cheaper.` : `The FX loan is ${n1(FT - DT)} dearer.`}</span>`;
      explain(f.calc, null, [
        ['The debt of the forint loan at maturity (with compound interest):', String.raw`100\,(1 + i_H)^{T} = 100 \cdot ${F(1 + iH.value, 4)}^{${N}} = ${F(DT, 1)}`],
        ['The FX loan grows in the same way in foreign currency, but in forints we also have to multiply by the exchange rate, which grows by a factor of \\((1 + \\delta)\\) every year' + (shock ? ', and from year 5 by a one-off factor of 1.2' : '') + ':', String.raw`100\,(1 + i_F)^{T}(1 + \delta)^{T}${shock && N >= 5 ? String.raw`\cdot 1.2` : ''} = 100 \cdot ${F(1 + iF.value, 4)}^{${N}} \cdot ${F(1 + dl.value, 4)}^{${N}}${shock && N >= 5 ? String.raw`\cdot 1.2` : ''} = ${F(FT, 1)}`],
        ['The two loans cost the same if \\((1+i_H) = (1+i_F)(1+\\delta)\\) holds every year. This gives the break-even depreciation, which uncovered interest rate parity interprets as the expectation of the market:', String.raw`\delta^{*} = \frac{1 + i_H}{1 + i_F} - 1 = \frac{${F(1 + iH.value, 4)}}{${F(1 + iF.value, 4)}} - 1 = ${Pc(bes)} \approx i_H - i_F = ${Pc(iH.value - iF.value)}`],
        ['In effect the FX borrower bet that the forint would weaken by less than the interest differential. If parity holds, this is not a winning bet on average, and the risk is not symmetric: the household\'s income is in forints, so a large depreciation can make it insolvent, while a large appreciation brings only a small gain.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Trilemma ----------
  function vizTri(root) {
    const f = frame(root, 'Choose two!', 'The sides of the triangle are the feasible pairs. The chart shows a simple interest parity model: what happens if the domestic interest rate differs from the foreign one.');
    const REG = [
      { n: 'Fixed exchange rate + free capital', side: [1, 2], lost: 0, ex: 'Euro area, Bulgaria, Denmark, Hong Kong',
        txt: 'It gives up independent monetary policy. The interest rate is tied to the foreign one; if it differs, capital flows out or in, and the central bank intervenes from (or into) its reserves.' },
      { n: 'Independent policy + free capital', side: [0, 2], lost: 1, ex: 'Hungary, Czech Republic, Poland, USA',
        txt: 'It gives up the fixed exchange rate. The exchange rate offsets the interest differential: with a higher domestic rate the forint appreciates immediately and then weakens at the pace of the interest differential, so the expected return is the same.' },
      { n: 'Fixed exchange rate + independent policy', side: [0, 1], lost: 2, ex: 'China; Bretton Woods (1944–1971)',
        txt: 'It gives up free capital flows. The interest differential can persist, because investors cannot freely take their money out (or in); the price is financial isolation and attempts at evasion.' },
    ];
    let k = 0;
    modeButtons(f, REG.map(r => r.n), i => { k = i; upd(); });
    const dif = slider(f.ctr, { label: 'Interest differential i_H − i_F (percentage points/period)', min: -4, max: 4, step: 0.5, value: -2, format: v => (v > 0 ? '+' : '') + n1(v) }, upd);
    f.plot.innerHTML = '<div class="trigrid"><div class="tri"></div><div class="tri-chart"></div></div>';
    const triEl = f.plot.querySelector('.tri'), chartEl = f.plot.querySelector('.tri-chart');
    const P = [[210, 44, 'Independent', 'monetary policy'], [70, 262, 'Fixed', 'exchange rate'], [350, 262, 'Free', 'capital flows']];
    function tri() {
      const r = REG[k], on = (a, b) => (r.side.includes(a) && r.side.includes(b));
      const edges = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => (on(a, b) ? `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="var(--series-1)" stroke-opacity="0.25" stroke-width="16" stroke-linecap="round"/>` : '')
        + `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${on(a, b) ? 'var(--series-1)' : 'var(--border)'}" stroke-width="${on(a, b) ? 6 : 2}" stroke-linecap="round"/>`).join('');
      const nodes = P.map(([x, y, l1, l2], i) => {
        const lost = i === r.lost;
        return `<g opacity="${lost ? 0.45 : 1}"><circle cx="${x}" cy="${y}" r="15" fill="${lost ? 'var(--surface-2)' : 'var(--series-1)'}" stroke="var(--surface-1)" stroke-width="3"/>${lost ? `<path d="M${x - 8} ${y - 8} L${x + 8} ${y + 8} M${x + 8} ${y - 8} L${x - 8} ${y + 8}" stroke="var(--series-2)" stroke-width="3"/>` : ''}
          <text x="${x}" y="${i === 0 ? y - 26 : y + 36}" text-anchor="middle" class="tri-l">${l1}</text><text x="${x}" y="${i === 0 ? y - 10 : y + 52}" text-anchor="middle" class="tri-s">${l2}</text></g>`;
      }).join('');
      triEl.innerHTML = `<svg viewBox="0 -12 420 345" role="img" aria-label="Monetary trilemma: ${r.n}">${edges}${nodes}</svg><p class="tri-ex"><b>Examples:</b> ${r.ex}</p><p class="small">${r.txt}</p>`;
    }
    function upd() {
      tri();
      const dv = dif.value / 100, ts = Array.from({ length: 13 }, (_, t) => t);
      let series, ylab, y, labels = [], out;
      if (k === 1) {
        const N = 8, Sbar = 400, path = t => t < 0 ? Sbar : t <= N ? Sbar / Math.pow(1 + dv, N - t) : Sbar;
        const tt = [-1, -0.001].concat(ts);
        series = [{ type: 'line', data: tt.map(t => [t, path(t)]), color: C1, width: 2.5, name: 'Exchange rate (HUF/€)' }, { type: 'hline', value: Sbar, color: MUTED }];
        ylab = 'Exchange rate (HUF/€)'; const vals = tt.map(path); y = [Math.min(...vals) * 0.97, Math.max(...vals) * 1.03];
        out = `<span>Exchange rate at the announcement: HUF <b>${n1(path(0))}</b>/€ (400 before)</span><span>Afterwards it ${dif.value > 0 ? 'weakens' : dif.value < 0 ? 'strengthens' : 'does not change'} by ${n1(Math.abs(dif.value))}% per period</span>`;
        labels = [{ x: 0, y: path(0), text: dif.value > 0 ? 'immediate appreciation' : dif.value < 0 ? 'immediate depreciation' : 'no change' }];
      } else {
        const R0 = 100, kf = 8, flow = k === 0 ? kf * dif.value : 0;
        let dead = null; const pts = [];
        for (const t of ts) { const v = R0 + flow * t; if (v <= 0 && dead === null) { dead = t - 1 + (R0 + flow * (t - 1)) / -flow; pts.push([dead, 0]); break; } pts.push([t, v]); }
        series = [{ type: 'line', data: pts, color: C1, width: 2.5, name: 'FX reserves' }];
        if (k === 2) series.push({ type: 'line', data: ts.map(t => [t, Math.max(0, R0 + kf * dif.value * t)]), color: MUTED, width: 1.5, dash: '5 5', name: 'Without capital controls' });
        if (dead !== null) series.push({ type: 'points', data: [[dead, 0]], color: C2, r: 6, name: 'The reserves have run out' });
        ylab = 'FX reserves'; y = [0, Math.max(120, R0 + Math.max(0, kf * dif.value) * 12 + 10)];
        if (dead !== null) labels = [{ x: dead, y: 0, text: 'attack: the end of the peg', dy: -10 }];
        out = k === 0 ? (dif.value < 0 ? `<span>Capital outflow: <b>${n0(-flow)}</b> of reserves lost per period</span><span>${dead !== null ? `The reserves run out in about period ${n1(dead)}.` : ''}</span>` : dif.value > 0 ? `<span>Capital inflow: <b>${n0(flow)}</b> of reserves gained per period</span><span>The central bank issues forints for it: it has to sterilise, otherwise the interest rate falls.</span>` : '<span>i_H = i_F: no capital movement, the peg can be maintained.</span>')
          : '<span>Because of capital controls there is no capital movement: the reserves do not change, the interest differential can be maintained.</span>';
      }
      draw(chartEl, { width: 520, height: 300, x: { domain: [k === 1 ? -1 : 0, 12], label: 'Period', format: n0 }, y: { domain: y, label: ylab, format: n0 }, series, labels,
        tooltip: (p, s) => `<b>${s.name}</b><br>Period ${n1(p[0])}.<br>${n1(p[1])}` });
      f.out.innerHTML = out;
      const items = [['Uncovered interest rate parity: with free capital flows the expected returns of the two countries are equal, so the interest differential is the expected depreciation:', String.raw`i_H = i_F + \delta^{e} \qquad i_H - i_F = ${F(dif.value, 1)}\%`]];
      if (k === 0) items.push(['With a credibly fixed exchange rate \\(\\delta^{e} = 0\\), so parity holds only if \\(i_H = i_F\\). If the domestic interest rate is lower, investors buy foreign currency, and the central bank sells it to them from its reserves (in the model 8 units per percentage point in each period):', String.raw`\Delta RES_t = 8 \cdot (i_H - i_F) = 8 \cdot ${FP(dif.value, 1)} = ${F(8 * dif.value, 0)}`],
        ['The central bank can choose: it raises the interest rate to the foreign level (gives up independent policy), restricts capital, or lets the exchange rate go. If it does none of these, the reserves run out.', null]);
      if (k === 1) items.push(['With a floating exchange rate the central bank freely maintains the interest differential (here for 8 periods), and the exchange rate adjusts. According to parity the forint has to weaken at the pace of the interest differential so that the expected return is the same; because in the long run the exchange rate is around 400, it jumps at the announcement:', String.raw`e_0 = \frac{400}{(1 + ${F(dv, 3)})^{8}} = ${F(400 / Math.pow(1 + dv, 8), 1)}`],
        ['This is the simplest version of Dornbusch\'s (1976) idea of “overshooting”: an interest rate rise causes an immediate appreciation, followed by a gradual weakening.', null]);
      if (k === 2) items.push(['With capital controls parity does not apply, because investors cannot exploit the interest differential. The reserves do not change; the dashed line shows what would happen without the controls.', null]);
      explain(f.calc, null, items);
    }
    upd();
  }

  KT.topicsEn['bnp/makro'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        Y: ['Y', 'GDP, which is also the income of the national economy: the value of the final goods produced.'], C: ['C', 'Consumption.'], I: ['I', 'Investment: the expansion of physical capital plus the change in inventories.'],
        S: ['S', 'Saving: the part of income that is not consumed, S = Y − C.'], X: ['X', 'Exports.'], IM: ['IM', 'Import.'],
        FA: ['FA', 'Foreign assets: the claims of domestic residents on the rest of the world.'], FL: ['FL', 'Foreign liabilities: the claims of foreigners on us.'],
        NFA: ['NFA', 'Net foreign assets: FA − FL.'], RES: ['RES', 'Foreign exchange reserves.'], K: ['K', 'Stock of physical capital.'], L: ['L', 'Munka.'],
        G: ['G', 'Government purchases.'], T: ['T', 'Net taxes (taxes minus transfers).'],
        c0: ['c₀', 'Autonomous consumption: consumption that does not depend on income.'], c1: ['c₁', 'Marginal propensity to consume: how much of an extra HUF 1 of income is consumed.'],
        iH: ['i_H', 'Domestic (forint) interest rate.'], iF: ['i_F', 'Foreign interest rate.'], delta: ['δ', 'The annual depreciation of the domestic currency (the growth rate of the exchange rate HUF/foreign currency).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{])NFA(?![A-Za-z])`, 'NFA'], [String.raw`(?<![A-Za-z\\{N])FA(?![A-Za-z])`, 'FA'], [String.raw`(?<![A-Za-z\\{])FL(?![A-Za-z])`, 'FL'],
        [String.raw`(?<![A-Za-z\\{])RES(?![A-Za-z])`, 'RES'], [String.raw`(?<![A-Za-z\\{])IM(?![A-Za-z])`, 'IM'],
        [String.raw`(?<![A-Za-z\\{])Y(?![A-Za-z])`, 'Y'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z])`, 'C'], [String.raw`(?<![A-Za-z\\{])I(?![A-Za-z])`, 'I'],
        [String.raw`(?<![A-Za-z\\{])S(?![A-Za-z])`, 'S'], [String.raw`(?<![A-Za-z\\{])X(?![A-Za-z])`, 'X'], [String.raw`(?<![A-Za-z\\{])K(?![A-Za-z])`, 'K'],
        [String.raw`(?<![A-Za-z\\{,(])L(?![A-Za-z])`, 'L'], [String.raw`(?<![A-Za-z\\{])G(?![A-Za-z])`, 'G'], [String.raw`(?<![A-Za-z\\{])T(?![A-Za-z])`, 'T'],
        [String.raw`c_0`, 'c0'], [String.raw`c_1`, 'c1'], [String.raw`i_H`, 'iH'], [String.raw`i_F`, 'iF'], [String.raw`\\delta(?![A-Za-z])`, 'delta'],
      ],
      terms: [
        ['current account', 'Current account', 'The balance of goods, services, income and transfers with the rest of the world; approximated in this chapter by X − IM.'],
        ['foreign exchange reserves', 'FX reserves', 'The immediately usable foreign-currency assets of the central bank (banking system); the last resort.'],
        ['open FX position', 'Open FX position', 'The difference between foreign-currency assets and liabilities is not zero, so a change in the exchange rate causes a gain or a loss.'],
        ['FX position', 'FX position', 'Foreign-currency assets minus foreign-currency liabilities.'],
        ['trilemma', 'Monetary trilemma', 'Of a fixed exchange rate, free capital flows and an independent monetary policy, at most two can be achieved at the same time.'],
        ['convertibility', 'Convertibility', 'The free exchange of the domestic currency for foreign currency and back.'],
        ['inflation targeting', 'Inflation targeting', 'A monetary regime in which the central bank follows a public inflation target by changing the interest rate.'],
        ['interest rate parity', 'Interest rate parity', 'The difference between the domestic and the foreign interest rate equals the (expected or forward) change in the exchange rate.'],
        ['currency board', 'Currency board', 'A fixed exchange rate regime in which the domestic currency is fully backed by foreign exchange reserves; there is no independent monetary policy.'],
        ['sterilis', 'Sterilisation', 'Offsetting the effect of an intervention on central bank money with another operation, so that the interest rate does not change.'],
        ['natural hedge', 'Natural hedge', 'If a participant has income in the same currency as its debt, the effect of the exchange rate change cancels out.'],
        ['intervention', 'FX market intervention', 'The central bank buys or sells foreign currency in the market to influence the exchange rate.'],
        ['paradox of thrift', 'Paradox of thrift', 'If everyone wants to save more, income falls and total saving does not rise.'],
        ['twin deficit', 'Twin deficit', 'A simultaneous deficit of the budget and the current account, linked by the identity (S_p − I) + (T − G) = X − IM.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizKeynes(c.querySelector('#viz-keynes')); vizOpen(c.querySelector('#viz-open')); vizFin(c.querySelector('#viz-fin')); vizBS(c.querySelector('#viz-bs'));
      vizEM(c.querySelector('#viz-em')); vizFX(c.querySelector('#viz-fxrisk')); vizCarry(c.querySelector('#viz-carry')); vizTri(c.querySelector('#viz-tri'));
      wireJumps(c);
    },
  };
})();
