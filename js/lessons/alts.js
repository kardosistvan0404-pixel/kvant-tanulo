/* Vezetett leckék az alternatív befektetések moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('alts', {
    overview: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A house whose value nobody looks at **does not fluctuate**. And yet it can burn down. A fund with forests, toll roads and private companies promises "**9% a year with hardly any fluctuation**". **Is this a gift, or are you simply not looking?**`,
      like: R`**The bathroom scales in the cupboard.** You step on them every morning: 71.2, 70.8, 71.5. Nervous, isn't it? Your neighbour keeps the scales in the cupboard and weighs in *once a year*. "My weight never fluctuates," they say. They have the same body, the same Christmas, the same sweets. **They merely do not look.**

Forests, companies and buildings are such neighbours. Decide how often you want to look:

<viz ovLook>`,
      steps: R`### Step 1. What does "alternative" mean?
Not exotic. Land and trade are thousands of years older than shares. It means *outside the usual channel*, and usually differs in one or more of four things:
| What is different? | Example |
|---|---|
| The **asset** | a bridge instead of a share |
| The **strategy** | selling something one does not own, borrowing |
| The **structure** | ten years in a partnership instead of selling daily |
| The **information** | no price in the newspaper |

### Step 2. Three honest reasons
1. **Another source**: trees grow even in a recession. A hurricane does not care about share prices.
2. **Payment for patience**: whoever can wait ten years is paid by those who cannot.
3. **Room for skill**: thousands of analysts look at Nestlé, two people at a sawmill in Finland.

If somebody can name *none* of the three, they are selling you shares at a higher price.

### Step 3. What it costs
%% From 12% to 9%
12\% || Earned by the investments themselves.
-2.0\% || Fixed fee.
-1.0\%\text{ to }-2.4\% || Share of profit.
\approx 8\text{ to }9\% || What reaches you.
%%
Shares have earned about as much over long periods. So "alternative" is not better by itself. On average, after costs, it is about as good as a simple mixture. **The spread between good and bad managers is much larger than with share funds**: often 10 percentage points and more between the best and the worst quarter.

### Step 4. The optical illusion
An appraiser looks at the forest once a year. In between the curve is straight. That is not calm but silence. If you correct for it, the fluctuation is often *twice* as large: [smoothed returns](@alts:smooth).

<viz alSilent>

### Step 5. Five families
| Family | Earns from | Typical danger |
|---|---|---|
| [Private equity](@pe:basics) | improving and selling companies | debt, patience |
| [Private credit](@pe:credit) | interest | defaults that show up late |
| [Property and infrastructure](@real:property) | rent, tolls | interest rates, tenants |
| [Hedge funds](@hf:industry) | differences in prices | leverage, running for the exit |
| [Raw materials](@derivs:commodity), digital assets | scarcity, premiums | no income of its own |

### Step 6. Three ways in
**Funds** (easy, expensive), **co-investment** (join in on a single deal), **direct** (cheap, needs a team of your own). More on this: [access](@alts:access).

### Step 7. Seven questions, for whatever you are offered
1. Where does the return *come from*? 2. Why does nobody else take it? 3. How do I get out, and what does that cost in a crisis? 4. Who determines the value? 5. What do *they* earn if things go badly for me? 6. What happens in a year like 2008? 7. What would I have had with something simple?`,
      map: R`| At the bathroom scales | Alternative investments | Our number |
|---|---|---|
| Weighing in once a year | appraised instead of traded | one value a year |
| "My weight never fluctuates" | small reported risk | a line with few steps |
| The body | the true value | moves every day |
| Trainer, membership, shoes | fees | from 12% down to 9% |

**The guesthouse without a bus stop.** The rooms are cheaper because nobody gets there easily. Whoever has a car (time, patience, no need to sell tomorrow) has a good holiday at a low price. Whoever has to take the bus pays for the same rooms with their nerves. *The discount is only a gift for those who do not need the bus.*

> Where the picture stops being true: your weight comes back after Christmas. A forest that burns down does not. What nobody measured has happened nevertheless.`,
      check: R`?? A timber fund has a correlation of 0.05 with shares. What do you ask first?
- How much can I buy?
+ How often is it valued?
= With yearly valuations a low correlation arises by itself. The truth is usually higher.
??
?? Which statement is a real reason for an investment?
- "It has risen by 20% in each of the last three years"
+ "The seller must sell within four weeks, and there are only three buyers"
- "Rich families invest in it"
= The second names a source of the return: payment for liquidity.
??
?? Why is choosing a manager more important here than with share funds?
+ Because the gap between good and bad is much larger
- Because there are fewer
= And because you cannot buy the average.
??`,
      traps: R`Low fluctuation means low risk :: It may mean that nobody has looked.
Alternative investments earn more :: Some do. After costs the average is similar to a mixture of shares and bonds.
More kinds of investment mean more diversification :: Private equity, private credit and high-yield bonds all suffer from the same recession.`,
      try: R`A fund earns 14% before costs. 2% fixed fee, 20% of what remains, 0.5% other costs. (a) Net? (b) Shares bring 9%. What are you paid for ten years without exit?
++ Solution
1. $14-2=12$; $-2.4$; $-0.5$: **9.1%**.
2. 0.1 percentage points. That is not much.
++`,
      sum: R`1. Alternative means outside the usual channel: in the asset, the strategy, the structure or the information.
2. Honest reasons are another source of return, payment for patience, and room for skill.
3. High costs mean that the average is hardly better than a simple mixture.
4. Calm figures often only show that nobody has measured.
5. Ask where the return comes from, how you get out, and who determines the value.`,
      viz: { ovLook: root => (() => { const P = (() => { const r = KTPlot.rng(11), a = [100]; for (let i = 0; i < 60; i++) a.push(a[i] * Math.exp(.006 + .045 * KTPlot.normal(r))); return a; })();
      Z.base(root, { title: 'The same forest, looked at less often', note: 'Five years, sixty months. The grey line is what the forest could have been sold for. The amber line is what is reported.', sliders: [['k', 'Looked at every … months', 1, 12, 1, 12, f(0)]],
        draw(v, W) { const k = Math.round(v.k), h = 220, lo = Math.min(...P), hi = Math.max(...P), X = i => 12 + (W - 24) * i / 60, y = p => 14 + 170 * (hi - p) / (hi - lo), R = P.map((_, i) => P[Math.floor(i / k) * k]);
          const path = a => a.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${y(p).toFixed(1)}`).join(''), move = R.slice(1).filter((p, i) => p !== R[i]).length;
          return { svg: `<path d="${path(P)}" fill="none" stroke="${C.soft}" stroke-width="1.5"/><path d="${path(R)}" fill="none" stroke="${C.hot}" stroke-width="2.6"/>` + Z.T(12, 212, 'today', { a: 'start', c: C.soft }) + Z.T(W - 12, 212, 'after five years', { a: 'end', c: C.soft }), h, out: `<span>In <b>${60 - move}</b> of 60 months "nothing happened". The forest did not know that.</span>` }; } }); })(), alSilent: root => { const f = t => 100 + 1.5 * t + 9 * Math.sin(t * 1.9) - 16 * Math.exp(-((t - 5.4) ** 2) / .5); G(root, 'The same forest, seen twice', 'Schematic: value over ten years', { x: [0, 10, 'Years'], y: [75, 130, 'Value'], zero: false }, [
        ['Valued once every two years', t => { const a = Math.floor(t / 2) * 2, w = (t - a) / 2, v = u => 100 + 1.5 * u + (u === 6 ? -4 : 0); return v(a) * (1 - w) + v(a + 2) * w; }, 'What the report shows', 'An almost straight line. Volatility: tiny.'],
        ['If it were traded daily', f, 'What a buyer would pay', 'Good and bad years, and a deep hole in year five. The report shows only a small dent. The risk was always there.']]); } }
    },
    fees: {
      before: R`- What a limited partner and a manager are: [what alternative investments are](@alts:overview).`,
      ask: R`Investors give **100 million**. After **six years** the fund returns **250**. The contract says: "preferred return 8%, 20% for the manager, full catch-up". **Who gets how much?** And why does this clause make the manager like risk?`,
      like: R`**A champagne fountain with four bowls.** The bottle holds 250. The first bowl belongs to the investors and holds exactly their 100. Only when it is full does it run over into the second, also theirs: 58.7. The third belongs to the manager and is small, but **everything** flows into it while it fills: 14.7. Whatever then still runs is shared, four drops here, one drop there.

Pour in more or less, and watch from when on the manager is thirsty no longer:

<viz feBowls>`,
      steps: R`### Step 1. The gardener
You have an apple tree. *A fixed 100 a year*: the gardener does what is needed not to be dismissed. *A fifth of the apples*: the gardener works harder, but also tries daring things. If the harvest doubles, both gain. If the tree dies, you lose the tree, and the gardener loses nothing.

### Step 2. The fixed part
2% of 100 million is 2 million: rent, salaries, travel. Appropriate. 2% of 10 billion is 200 million, *whatever happens*. Some get richer by being large than by being good.

### Step 3. The waterfall: 250 flow down four steps
%% Who drinks first?
100 || **1. Return of capital**: all to the investors.
100\cdot(1.08^6-1)=58.7 || **2. Preferred return**: 8% a year, all to the investors. 91.3 are left.
58.7\cdot\frac{0.2}{0.8}=14.7 || **3. Catch-up**: now everything goes to the manager until they have 20% of the profit so far. 76.6 are left.
76.6=61.3+15.3 || **4. Split 80 to 20.**
14.7+15.3=30=20\%\cdot150 || The manager: exactly a fifth of the *entire* profit.
%%

<viz alFall>

With full catch-up, therefore, the 8% is only a *threshold*. If the fund does well, the manager gets 20% of everything. Without catch-up it would be $0.2\cdot91.3=18.3$. **One word in the contract, 11.7 million.**

### Step 4. When is it paid out?
A sells first with a profit of 70, B later with a loss of 40.
| | After A | At the end | Entitled to |
|---|---|---|---|
| **American** (deal by deal) | 14 | 14 | 6 |
| **European** (whole fund) | 0 | 6 | 6 |

In the American case 8 must be returned (**clawback**), provided that the manager still has them.

### Step 5. The hidden option
The manager gets 20% of the gain and 0% of the loss. This is an option on your money, and it costs you something even if nothing has happened yet.
%% What is it worth?
20\%\cdot0.4\cdot\sigma\cdot100 || Rule of thumb for one year (see [Black–Scholes](@options:bsm)).
\sigma=10\%:\;0.8\qquad\sigma=30\%:\;2.4 || **If risk triples, the option triples in value.** Whoever decides on the risk is the one who owns the option.
%%

### Step 6. Four clauses that restore the balance
| Clause | What it does |
|---|---|
| **Hurdle** | only what is above 8% counts |
| **High-water mark** | first make up the loss, no payment twice |
| **Clawback** | what was paid too early comes back |
| **Own money** | the manager loses too. The strongest of all. |

The high-water mark has a side effect. After −30% the manager must earn +43% first. At 10% a year this takes almost four years without a share of the profit. Many close the fund and open a new one, with the counter at zero.

### Step 7. What is left after ten years?
%% 2 and 20 at 10% a year before costs
100\cdot1.1^{10}=259 || Without costs.
186 || With 2% and 20%: **6.4%** a year. Almost half of the profit has gone.
%%`,
      sym: R`\sigma | Volatility | How strongly the value of the fund fluctuates in a year.`,
      map: R`| At the fountain | Contract | Our number |
|---|---|---|
| First bowl | return of capital | 100 |
| Second bowl | preferred return | 58.7 |
| Small bowl, whole stream | catch-up | 14.7 |
| Rest shared four to one | split 80 to 20 | 61.3 and 15.3 |
| Bottle nearly empty | no share of profit | only the fixed fee |

**The taxi driver with a share of the time saved.** Pay a fixed price, and he drives calmly. Promise him a fifth of all time saved, and he overtakes before bends. If it goes well, you both win. If it goes wrong, *you* are sitting in the car as well, but the car is yours. A share in gains without a share in losses is a **call option**, and options become more valuable the wilder the ride.

> Where the picture stops being true: a taxi driver who has an accident is out of work for a long time, and he feels the crash himself. Good managers therefore have a noticeable part of their own money in the same car.`,
      check: R`?? A fund has a hurdle of 8% *without* catch-up. It earns 10%. Carry 20%. Manager's share?
- 2%
+ 0.4%
= Only the 2 points above the hurdle count. With full catch-up it would be 2%.
??
?? A hedge fund stands 25% below its high-water mark. What is the manager tempted to do?
+ Take large risks, or start again with a new fund
- Be cautious
= The option is far out of the money. Only a big movement helps, and somebody else pays for the attempt.
??
?? Which question about the fixed fee matters most?
- Whether it is 1.9 or 2.0%
+ On what amount it is calculated, and whether it falls with size
= 2% on *committed* money in year one, when only 25% has been invested, is 8% on the money that works.
??`,
      traps: R`20% of profit is fair because both have the same interest :: Only upwards. Downwards the manager has nothing to lose except reputation.
A preferred return is a guarantee :: It is only an order of payment. If there is nothing, there is nothing.
Low fees are always better :: 1% for a disguised index is expensive, 2% for real skill can be cheap.`,
      try: R`Capital 100, four years, proceeds 160, preference 7%, carry 20%, full catch-up. (a) Preference? (b) Catch-up? (c) Total for the manager?
++ Solution
1. $100(1.07^4-1)=31.1$.
2. $31.1/4=7.8$. Rest: $160-131.1-7.8=21.1$.
3. $7.8+4.2=12.0=20\%\cdot60$.
++`,
      sum: R`1. The fixed fee pays for work, but with large funds it becomes the actual source of income.
2. Money flows in the order capital, preferred return, catch-up, split.
3. With full catch-up the manager gets the share of the entire profit, not only of what exceeds the hurdle.
4. A share of profits without a share of losses is an option, and its value rises with risk.
5. Hurdle, high-water mark, clawback and above all the manager's own money restore the balance.`,
      viz: { feBowls: root => Z.bars(root, { title: 'Who drinks from the bottle?', note: '100 paid in, six years, preferred return 8%, a fifth for the manager.', max: 160, sliders: [['x', 'In the bottle', 60, 400, 5, 250, f(0)], ['c', 'Catch-up', 0, 100, 10, 100, v => f(0)(v) + '%']],
        rows: v => { const pr = 100 * (1.08 ** 6 - 1); let r = v.x; const a = Math.min(r, 100); r -= a; const b = Math.min(r, pr); r -= b; const cu = v.c / 100, need = cu > .2 ? .2 * pr / (cu - .2) : 0, tot = Math.min(r, need), g = tot * cu; r -= tot; v._g = g + .2 * r; v._i = v.x - v._g; return [['1. Own money back', a, f(1)(a), C.water], ['2. Preferred return', b, f(1)(b), C.water], ['3. Catch-up for the manager', g, f(1)(g), C.hot], ['4. Shared: investors', .8 * r + tot - g, f(1)(.8 * r + tot - g), C.water], ['4. Shared: manager', .2 * r, f(1)(.2 * r), C.hot]]; },
        out: v => { const p = v.x - 100; return `<span>Manager: <b>${f(1)(v._g)}</b>${p > 0 ? `, that is ${f(0)(100 * v._g / p)}% of the profit` : ''}. Investors: <b>${f(1)(v._i)}</b>.</span>`; } }), alFall: root => W(root, 'The waterfall', '250 million from top to bottom', [
        ['Capital', 'First everything back that was paid in.', 'Investors', '100.0', 100],
        ['Preferred return', '8% a year for six years.', 'Investors', '58.7', 59],
        ['Catch-up', 'Now it is the manager’s turn alone, up to a fifth of the profit so far.', 'Manager', '14.7', 15],
        ['Split 80', 'What remains is divided.', 'Investors', '61.3', 61],
        ['Split 20', 'Together the manager has 30.0, the investors have 220.0.', 'Manager', '15.3', 15]]) }
    },
    perf: {
      before: R`- Internal rate of return: [investment decisions](@corp:capex).`,
      ask: R`A fund buys a company for **100** and sells it after four years for **160**. That is **12.5%** a year. Another fund does *exactly the same*, but pays for the purchase in the first year with a **loan at 6%** and only then calls the investors' money. Its brochure says **14.7%**. **Who earned more?** The first one.`,
      like: R`**The stopwatch and the medal.** Two runners do the same distance. One starts the watch at the shot. The other lets a friend carry them for the first 100 metres and *then* presses the button. Their average speed is better. They have not run faster. **They have started measuring later**, and besides, the friend wants to be paid.

Decide when the clock starts:

<viz pfWatch>`,
      steps: R`### Step 1. Why not the usual measure?
With a share fund *you* decide when money comes in, so one removes the timing. In private equity the *manager* decides when to call and when to return. This decision belongs to the performance. So one takes the **IRR**: the rate at which the present value of all payments is zero.

### Step 2. The trick from the question
%% The same business, two clocks
-100\;\to\;+160\text{ after 4 years}:\quad 1.6^{1/4}-1=12.5\% || The first fund.
-106\text{ after 1 year}\;\to\;+160\text{ after 4}:\quad\left(\tfrac{160}{106}\right)^{1/3}-1=14.7\% || The second: the clock starts later, but interest had to be paid.
1.60\text{ against }1.51 || Euros returned per euro paid in. **The second has less.**
%%
> Always look at *both*: **IRR** (how fast) and **multiple** (how much).

### Step 3. The second trick: an early success
A fund returns 90 of 100 after one year and another 30 after five. IRR 8.4%, multiple 1.20. Another returns 150 after five: IRR 8.4% as well, multiple **1.50**. The same IRR, and more than twice the profit. Why? The IRR assumes that the 90 went on earning 8.4% elsewhere. Did they?

### Step 4. Three letters for how much
%% Multiples
DPI=\frac{\text{returned}}{\text{paid in}} || Real money. In the end only this counts.
RVPI=\frac{\text{estimated remaining value}}{\text{paid in}} || Hope, estimated by the manager.
TVPI=DPI+RVPI || Together.
%%
TVPI 1.8 with DPI 0.2 after nine years: be careful. Somebody is having trouble selling.

### Step 5. The J
In the first years *every* fund looks poor: fees run from day one, failures show early, successes take time. −8% after two years is not bad, it is young.

<viz alJ>

### Step 6. The fairest question
*What would have become of the same money on the same days in the stock index?*
%% Public market equivalent
PME=\frac{\text{all distributions, carried forward with the index}}{\text{all calls, carried forward with the index}} ||
\frac{198.6}{164.7}=1.21 || A fund with calls of 40, 30, 20, 10 and distributions of 165 in total. 21% more wealth than with the index.
%%
Above 1: better than the exchange. This number cannot be embellished with timing. The choice of index can: small companies with debt are a fairer comparison than the largest ones.

### Step 7. Compare with whom?
Only with funds of the **same vintage**. 2006 bought dear, 2009 cheap. A fund from 2009 with 14% can be below average, one from 2006 with 8% can be excellent.

### And hedge funds?
They have regular returns, so volatility, Sharpe ratio and **maximum drawdown** can be used. With caution, if prices are [smoothed](@alts:smooth) or if the strategy sells insurance.`,
      map: R`| On the running track | Private equity | Our number |
|---|---|---|
| Speed | IRR | 12.5% against 14.7% |
| Distance covered | multiple | 1.60 against 1.51 |
| The friend who carries you | credit line | 6% interest |
| Pressing the button later | calling the money later | after one year |

**Fishermen's tales.** *DPI* is the fish lying in the kitchen. *RVPI* is the fish that is "definitely on the hook, a huge one". *TVPI* is the sum of the two that is told in the pub. In the first years everyone talks about the hook, and that is quite normal. After nine years one should ask for the kitchen.

> Where the picture stops being true: on a track, the time decides alone. With money both matter: a doubling in two years *is* better than in ten. Only do not look at one number without the other.`,
      check: R`?? Fund A: IRR 35%, TVPI 1.15. Fund B: IRR 14%, TVPI 2.1. Which one made investors richer?
- A
+ B
= A had a quick little success. One cannot eat an IRR.
??
?? A fund shows TVPI 1.9 in year 11, of which RVPI 1.3. What do you think?
+ Most is an estimate, and the easy sales are over
- Excellent
= Ask at what price similar companies are really being sold.
??
?? PME 0.95, IRR 11%. Good?
- Yes, 11%
+ No, the index would have brought more in the same period
= In a strong market 11% is little.
??`,
      traps: R`An IRR of 20% means that my money grew by 20% a year :: Only the money that was actually working, and only as long as it was working.
A negative figure after two years is a warning :: It is the normal J-curve.
IRRs of different funds can be averaged :: Not without knowing amounts and periods.`,
      try: R`Paid in 100 (year 0). 40 back in year 3, 110 in year 6. Index: 100, 125, 170. (a) TVPI? (b) PME?
++ Solution
1. $150/100=1.5$.
2. Distributions: $40\cdot170/125+110=164.4$. Calls: $100\cdot170/100=170$. **PME 0.97**: less than the index, in spite of 1.5.
++`,
      sum: R`1. The IRR suits private funds, because the manager decides on the timing.
2. It can be raised by credit lines and early sales without anyone earning more.
3. So one also needs the multiple, and above all the part that has really been paid out.
4. In the first years every fund looks poor.
5. The public market equivalent asks what the same money would have done on the exchange.`,
      viz: { pfWatch: root => Z.bars(root, { title: 'When does the clock start?', note: 'Bought for 100, sold after four years for 160. Until the investors pay in, a bank lends the money.', max: 34, sliders: [['t', 'Investors pay after', 0, 3, .25, 1, v => f(2)(v) + ' years'], ['r', 'Interest of the bank', 0, 14, .5, 6, v => f(1)(v) + '%']],
        rows: v => { const p = 100 * (1 + v.r / 100 * v.t), i = ((160 / p) ** (1 / (4 - v.t)) - 1) * 100, m = 160 / p; return [['How fast: IRR', i, f(1)(i) + '%', C.hot], ['How much: money back per 1 paid in', m * 10, f(2)(m), C.water]]; },
        out: v => { const p = 100 * (1 + v.r / 100 * v.t); return `<span>Paid in: ${f(0)(p)}. Profit left: <b>${f(0)(160 - p)}</b> instead of 60.${v.t ? ' The brochure shows the upper bar.' : ''}</span>`; } }), alJ: root => G(root, 'Why the curve looks like a J', 'Schematic: money returned minus money paid in, per 100 promised', { x: [0, 12, 'Year'], y: [-80, 80, 'Net'] }, [
        ['Cash of the investor', t => -72 * Math.exp(-((t - 4) ** 2) / 7) * 1 + 60 / (1 + Math.exp(-1.1 * (t - 8.5))), 'The purse', 'For four years money only goes out. Around year seven it breaks even, after that comes the profit.'],
        ['The index, same dates', t => -72 * Math.exp(-((t - 4) ** 2) / 7) + 42 / (1 + Math.exp(-1.1 * (t - 8.5))), 'The comparison', 'The same calls, invested in the index. Whoever lies above it at the end has a PME above 1.']]) }
    },
    smooth: {
      before: R`- Correlation and volatility: [describing data](@quant:moments).`,
      ask: R`The true value of a building falls by **20%** in one quarter, and then nothing more happens. The appraiser reports **−10%, −5%, −2.5%** … **Who is right? And why does a computer that is fed these reports recommend putting 60% of everything into buildings?**`,
      sym: R`R^{rep} | Reported return | What the appraiser writes.
R^{true} | True return | What a buyer would really have paid.
\rho | Smoothing | Weight of the old figure in the new report; also the autocorrelation of the reports.
\sigma_{rep} | Reported volatility | Calculated from the reports.
\sigma_{true} | True volatility | After removing the smoothing.`,
      like: R`**The lazy lift.** A lift that answers slowly: you press "20 floors down", and it goes down by 10. A moment later by 5 more, then 2.5. Whoever watches only the display thinks: "a gentle ride, and it keeps on going down". In truth **everything happened in the first second**, and the display is still telling the story.

Set how lazy the display is:

<viz smLift>`,
      steps: R`### Step 1. A slow thermometer
An appraiser asks: "What did comparable houses cost?" The answers are months old. And if unsure, they stay near the last figure, because it can be justified. So the report is a mixture of today and yesterday.
%% The model
R^{rep}_t=(1-\rho)\,R^{true}_t+\rho\,R^{rep}_{t-1} || With ρ = 0.5: half new, half old.
0.5\cdot(-20)+0.5\cdot0=-10 || First quarter.
0.5\cdot0+0.5\cdot(-10)=-5 || Second: nothing has happened any more, but the report still falls.
%%
Nobody is lying. The thermometer is slow.

<viz alSlow>

### Step 2. Three illusions at once
| What the figures show | Truth |
|---|---|
| **Fluctuation**: small | about twice as large |
| **Correlation with shares**: small, since the report falls only in March for what happened in October | considerable |
| **Sharpe ratio**: fantastic | ordinary |

A computer that looks for the best mixture sees: high return, no risk, no connection. Of course it recommends 60%.

### Step 3. How do you notice?
In a proper market yesterday says nothing about today. If a good quarter is *regularly* followed by a good one (**autocorrelation**), then prices are smoothed.

### Step 4. Calculate backwards
%% Unsmoothing
R^{true}_t=\frac{R^{rep}_t-\rho\,R^{rep}_{t-1}}{1-\rho} || The first formula, solved.
\frac{-10-0.5\cdot0}{0.5}=-20 || First quarter: found again.
\frac{-5-0.5\cdot(-10)}{0.5}=0 || Second: correct as well.
%%

### Step 5. How much risk was hidden?
%% Correction of volatility
\sigma_{true}=\sigma_{rep}\cdot\sqrt{\frac{1+\rho}{1-\rho}} || Follows from the model.
\rho=0.5:\quad 6\%\cdot\sqrt{3}=10.4\% || Reported 6, true 10.4.
%%
| ρ | Factor |
|---|---|
| 0.2 | 1.22 |
| 0.4 | 1.53 |
| 0.6 | 2.00 |

### Step 6. And beta?
Shares fall today, the fund reports it over the next three quarters. So measure against today's *and* earlier share returns, and add up: $0.10+0.15+0.12+0.08=0.45$ instead of 0.10.

### Step 7. "But that is just what I like!"
Some say: "I sleep better if I do not see it, and I do not sell in a panic." There is something in it. Smoothing protects against *your own mistakes*. But it does not protect against having to sell. Whoever needs the money in a crisis learns the real temperature at the secondary market: 60 to 80% of the reported value.
> Smoothing hides risk. It does not remove it.`,
      map: R`| In the lift | Appraisal | Our number |
|---|---|---|
| Laziness of the display | $\rho$ | 0.5 |
| What it shows | $R^{rep}_t$ | −10, −5, −2.5 |
| What really happened | $R^{true}_t$ | −20, then 0 |
| Calculating back from two displays | unsmoothing | $\frac{-10-0.5\cdot0}{0.5}=-20$ |

**The photograph with a long exposure.** A waterfall photographed for ten seconds looks like soft cotton wool. No drop, no foam. Would you go under it because the picture is so gentle? A computer that only knows the photograph recommends exactly this: 60% cotton wool.

> Where the picture stops being true: a lift display is equally lazy every day. Appraisers are quick when prices rise and slow when they fall. The true $\rho$ is larger in just those years in which one needs it.`,
      check: R`?? A credit hedge fund has a Sharpe ratio of 2.5 and an autocorrelation of 0.6 in monthly returns. A realistic figure?
- 2.5
+ about 1.25
= The volatility doubles (factor 2.0), so the ratio halves. And even then one should ask what happens in a crash.
??
?? Reported: +4%, then +1%. ρ = 0.5. True second return?
- +1%
+ −2%
= (1 − 0.5 · 4)/0.5 = −2.
??
?? Two property funds: one listed (18% fluctuation), one appraised (7%). They own similar buildings. Which is riskier?
- The listed one
+ Hardly any difference
= The same buildings. One has a fast, somewhat nervous thermometer, the other a slow one.
??`,
      traps: R`Smoothing is manipulation :: Usually it is honest caution. But managers who may estimate values themselves can use it.
Smoothing changes the average return :: Over long periods it does not. It changes fluctuation, beta and correlation.
If I do not sell, I need not care :: Your plan is based on false figures: how much risk you have and how much you can still bear.`,
      try: R`Reported: −3%, −4%, ρ = 0.4, reported volatility 8%. (a) True second return? (b) True volatility?
++ Solution
1. $(-4-0.4\cdot(-3))/0.6=-4.7\%$.
2. $8\cdot1.53=12.2\%$.
++`,
      sum: R`1. Appraised values are a mixture of today's and earlier values.
2. Because of this fluctuation, correlation and beta look too small and the Sharpe ratio too large.
3. Smoothing can be recognised from the fact that one report predicts the next.
4. With one formula the true returns can be calculated back, and volatility rises by a factor of 1.2 to 2.
5. Not seeing the fluctuation protects against panic but not against having to sell.`,
      viz: { smLift: root => Z.base(root, { title: 'The jolt and the display', note: 'The true value falls by 20% in the first quarter, then nothing more happens.', sliders: [['r', 'Laziness ρ', 0, .9, .05, .5, f(2)]],
        draw(v, W) { const R = []; let p = 0; for (let i = 0; i < 8; i++) { p = (1 - v.r) * (i ? 0 : -20) + v.r * p; R.push(p); } const h = 236, bw = (W - 24) / 8, y = z => 40 + 7.6 * -z; let q = Z.L(12, 40, W - 12, 40, C.soft, 1.5);
          R.forEach((z, i) => { const x = 12 + i * bw; if (!i) q += Z.B(x + 4, 40, bw - 8, 152, C.bad, .18, 3, C.bad); q += Z.B(x + 9, 40, bw - 18, y(z) - 40, C.hot, .85, 3) + Z.T(x + bw / 2, 30, f(1)(z), { s: 12, b: 1, c: C.hot }) + Z.T(x + bw / 2, 212, 'Q' + (i + 1), { c: C.soft, s: 12 }); });
          const k = Math.sqrt((1 + v.r) / (1 - v.r)); return { svg: q + Z.T(W / 2, 232, 'pink frame: what really happened, amber: what is reported', { c: C.soft, s: 11 }), h, out: `<span>True fluctuation = reported fluctuation × <b>${f(2)(k)}</b>.</span><span>${v.r ? 'Each report still repeats ' + f(0)(v.r * 100) + '% of the previous one.' : 'An honest display: nothing is left for tomorrow.'}</span>` }; } }), alSlow: root => W(root, 'One shock, five reports', 'True change: −20% in quarter 1, then nothing', [
        ['Quarter 1', 'Truth: −20. The report believes half of it.', 'Report', '−10.0%', 100],
        ['Quarter 2', 'Truth: 0. The report catches up.', 'Report', '−5.0%', 50],
        ['Quarter 3', 'Truth: 0.', 'Report', '−2.5%', 25],
        ['Quarter 4', 'Truth: 0.', 'Report', '−1.3%', 13],
        ['Quarter 5', 'After more than a year almost all of the −20 has arrived. But no single report ever showed it.', 'Report', '−0.6%', 6]]) }
    },
    bench: {
      before: R`- PME and vintage: [measuring performance](@alts:perf).`,
      ask: R`A buyout fund earned **12%** a year. Its peers earned **9%**. The stock exchange **13%**. A mixture of small listed companies with debt: **14%**. The manager writes: "**33% better than the average!**" **Was it a good investment?**`,
      like: R`**The fastest in the wrong race.** At the school sports day your child runs in the slowest heat and wins by 3 seconds. Hurray! In the overall ranking it is one second behind the average. And compared with children of the same age, who also train, two seconds. *All three statements are true.* **The question is what you wanted to know.**

Choose the results:

<viz beRace>`,
      steps: R`### Step 1. Three questions, three yardsticks
| Question | Compare with | Here | Verdict |
|---|---|---|---|
| Is the **manager** good? | others doing the same (peers) | 9% | yes, +3 |
| Was the **asset class** the right decision? | what I would otherwise have had | 13% | no, −1 |
| Was the **risk** rewarded? | something listed with the same risk | 14% | no, −2 |

A good manager in a bad class. All three verdicts are correct at the same time. **One yardstick cannot answer three questions.**

<viz alThree>

### Step 2. Why the average of peers is too high
Funds report *voluntarily*. Who does that?
- Those who are successful. The others remain silent (**selection bias**).
- Whoever is dying stops beforehand (**survivorship bias**).
- When a new fund is added, its beautiful past is added too (**backfill bias**).
Together 2 to 5 points a year with hedge funds. So "slightly below average" may be quite normal. And you cannot buy the average.

### Step 3. What a good benchmark must be able to do
Known *in advance*, investable, measurable, unambiguous, appropriate, accepted by the manager, and with the name of someone responsible for it. For an index of world shares all seven are true. For a forest in Finland perhaps three.

### Step 4. The practical compromise
- **Long-term target**: "shares + 3%" or "inflation + 5%".
- **Manager**: peers of the same vintage.
- **Risk**: a mixture of listed things.

With "inflation + 5%" be aware: it says nothing about individual years. In 2008 nobody achieved it, in 2013 everybody did. It is a wish, not a yardstick.

### Step 5. A mixture instead of an index
%% What would the same risk have earned?
R=0.3\%+0.8\cdot R_{\text{shares}}+0.4\cdot R_{\text{credit}} || Regression of a hedge fund on two factors.
0.8\cdot9+0.4\cdot5=9.2\% || One could have had this for almost nothing. If the fund earned 9.5, **0.3** is skill, not 9.5.
%%
This way one also sees what one actually has: 80% shares in disguise.

### Step 6. Two levels at large investors
1. **Reference portfolio**: 70% shares, 30% bonds, for next to nothing. *Did all our cleverness bring more?*
2. **Benchmark for each part**: did each team do its job?
Only the first question is uncomfortable, and that is why it is so rarely asked.

### Step 7. The temptation
Whoever chooses their own yardstick chooses a low one. So: the committee decides, *before* the investment, and nobody changes it after a bad year. A change of benchmark in the small print is one of the most reliable warning signs.`,
      sym: R`R | Return of the fund | Per year.
R_{\text{shares}} | Return of shares | Per year.
R_{\text{credit}} | Extra return of corporate bonds | Per year.`,
      map: R`| At the sports day | Benchmark | Our number |
|---|---|---|
| Your heat | peers | +3 |
| All heats | stock exchange | −1 |
| Those who train as hard | listed with the same risk | −2 |
| Choosing the race after the finish | benchmark not fixed in advance | everyone wins |

**The restaurant guide written by restaurants.** Only those that are proud send in their marks. Those that have closed are no longer in it. New ones may enter their best three evenings from the past. The average is excellent, and *nowhere can you eat the average*. This is how averages of hedge funds arise, 2 to 5 points too high.

> Where the picture stops being true: a running track is equally long for all. Funds of different vintages ran in different weather. Therefore compare only those that started in the same year.`,
      check: R`?? A pension fund wants to know whether it should have invested in infrastructure at all. Yardstick?
- Average of infrastructure funds
+ The return of what was sold to pay for it
= The opportunity cost. The peer group answers a different question.
??
?? A hedge fund "beats cash + 4%" in ten good share years. What does this prove?
+ Very little, if it holds mainly shares
- Skill
= Cash contains no share risk. The yardstick must contain the same risk as the fund.
??
?? In the third bad year a fund changes from "S&P 500" to "global value index". You …
- find it reasonable
+ calculate the old comparison yourself
= If the strategy has really changed, you should have been asked beforehand.
??`,
      traps: R`Better than the average means good :: Better than *which* average? And could one have bought it?
An absolute target needs no comparison :: It only postpones the comparison.
There is one right benchmark :: There is one for each question.`,
      try: R`Fund 10%, peers 11%, shares 7%, listed companies with the same risk 8%. Three verdicts?
++ Solution
Manager: weak (−1). Asset class: a good decision (+3). Risk: rewarded (+2). The next step: the same class, another manager.
++`,
      sum: R`1. Judge the manager, the asset class and the risk with three different comparisons.
2. Averages of fund databases are too high, since only the successful report.
3. Absolute targets are wishes and say nothing about single years.
4. A mixture of factors shows what part of the return one could have had cheaply.
5. The benchmark must be fixed beforehand by someone other than the manager.`,
      viz: { beRace: root => Z.bars(root, { title: 'One result, three races', note: 'Each bar shows the lead over one yardstick, in percentage points a year.', signed: true, max: 9, sliders: [['f', 'The fund', 4, 18, .5, 12, v => f(1)(v) + '%'], ['p', 'Its peers', 4, 18, .5, 9, v => f(1)(v) + '%'], ['m', 'Stock exchange', 4, 18, .5, 13, v => f(1)(v) + '%'], ['r', 'Listed, same risk', 4, 18, .5, 14, v => f(1)(v) + '%']],
        rows: v => [['Is the manager good?', v.p], ['Was this class the right decision?', v.m], ['Was the risk rewarded?', v.r]].map(r => { const d = v.f - r[1]; return [r[0], d, sg(1)(d), d < 0 ? C.bad : C.ok]; }),
        out: v => `<span>${v.f > v.p && v.f < v.m ? 'A good runner in a slow heat.' : v.f < v.p && v.f > v.m ? 'A weak runner in a fast heat: luck with the class, not with the manager.' : v.f >= Math.max(v.p, v.m, v.r) ? 'Three times first. Rare.' : 'Look at each question separately.'}</span>` }), alThree: root => W(root, 'Is 12% good?', 'Return per year', [
        ['The fund', 'As such the number says nothing.', 'Fund', '12%', 86],
        ['Its peers', 'The manager chose better companies than others.', 'Buyout funds', '9%', 64],
        ['The alternative', 'But without private equity you would have had more, and could have sold every day.', 'World shares', '13%', 93],
        ['The same risk', 'Companies of the same size with the same debts, on the exchange. This is the hardest and fairest comparison.', 'Small, with debt', '14%', 100]]) }
    },
    liquid: {
      before: R`- Capital calls: they are explained in [commitments and capital calls](@alts:pacing), but you can read this one first.`,
      ask: R`A university has **100**: **50** in private funds, **30** in shares, **20** in bonds. Every year it spends **5** and has promised the funds another **25**. All goes well for years. Then shares fall by half. **Can it pay its professors?**`,
      like: R`**The camel and the well.** A camel can be large, healthy and valuable and still die of thirst, because a camel cannot drink *its own weight*. It needs water where it is, now. Until the next well there are two years. **What counts is not how large the camel is but how much water it carries.**

Send the university through the desert:

<viz liWater>`,
      steps: R`### Step 1. Rich and yet broke
You own a flat worth 300,000 and 200 in cash. Tomorrow a bill for 10,000 arrives. **Liquidity** is the ability to turn value into money *when it is needed*. Nobody notices it as long as it is there.

### Step 2. A good year
Funds return 10 and call 10. Dividends and interest pay for the 5. Everything runs by itself. The committee thinks: "We could do even more."

### Step 3. The bad year
%% What is left?
30\to15 || Shares halved.
20 || Bonds hold.
50\to40 || Private funds report −20%, late. *But you cannot sell them.*
15+20=35 || Everything that can be turned into money.
%%
%% What is due in the next two years?
2\cdot5=10 || Salaries, scholarships.
20 || Calls: 20 of the 25 promised, because managers now find cheap companies.
0 || Distributions: nobody sells at such prices.
35-30=5 || **Almost nothing is left.** And you had to sell shares at the lowest point.
%%
Now **40 of 45**, that is **89%**, are illiquid. In 2008 this really happened. Some sold fund shares at half price, others borrowed, others stopped building.
> It was not the investments that failed but the plan.

<viz alCrunch>

### Step 4. How much can one bear?
Not the *average* need counts, but that of the worst two years, with calls and without distributions.
| Investor | Obligations | Bearable (rough) |
|---|---|---|
| Young sovereign fund | none | up to 50% |
| Family with much wealth | small | 30 to 40% |
| University that pays a third of its budget from it | large | less than one thinks |
| Pension fund whose members are retiring | very large | 10 to 20% |

### Step 5. Is one paid for it at all?
In theory: yes. Of two equal houses, one of which can be sold only after five years, everyone would pay less for that one. So it brings more (**illiquidity premium**). In practice: studies find 0 to 4% a year. If only patient people are buying, they compete the premium away. What is *certain* is the cost. Whether it is compensated must be asked each time.

### Step 6. The value of being able to act
In the bad year shares are cheap. Whoever has cash can buy, and whoever has none must sell. This freedom appears in no return statistics, and it is a large part of what liquidity is worth.

### Step 7. Ways out, all of them expensive
**Secondary market**: discount of 5 to 40%, highest exactly when one needs it. **Credit line** against the portfolio: agree on it in good times. **Notice periods and gates** in open funds: only a promise. Simplest: hold more bonds than seems necessary.`,
      map: R`| In the desert | Investor | Our number |
|---|---|---|
| Weight of the camel | total wealth | 100 |
| Water in the skins | shares and bonds | 50, after the fall 35 |
| Drinks every day | spending | 5 a year |
| Well that wants water *from you* | capital calls | 20 of the 25 promised |
| What remains | reserve | 5 |

**The lifeboats.** On a calm day they only cost space on deck, and passengers complain about the view. The committee calculates that one could rent out deckchairs there. The value of a lifeboat cannot be seen in any average year.

> Where the picture stops being true: a camel cannot sell half of itself. A fund share can be sold in an emergency, perhaps at half price. That is no well but a very expensive bottle of water.`,
      check: R`?? What decides most about how much illiquidity somebody can bear?
- Wealth
+ Payments that will become due in the worst two years
- Willingness to take risks
= A rich university with large obligations is worse off than a small foundation without any.
??
?? A property fund offers monthly redemption, but its houses take a year to sell. What happens in a crisis?
+ It closes the exit, or the first to leave are paid at the expense of the rest
- Nothing, it is in the contract
= Promise and assets do not match. This pattern repeats itself in every crisis.
??
?? In the bad year the share of private funds rises from 50 to 60%+. What has been bought?
+ Nothing. The other part has shrunk (**denominator effect**).
- More private equity
= Whoever has a fixed limit must now stop, although prices are low.
??`,
      traps: R`Illiquid investments bring more, so long-term investors should hold as many as possible :: Long-term investors have bills to pay too.
I can sell on the secondary market :: You can. The question is at what price, when all want to do so.
Liquidity costs return :: Sometimes it earns the most, namely when others have to sell.`,
      try: R`100: 35 private, 40 shares, 25 bonds. Spending 4 a year, promised 20. Crisis: shares −45%, 15 called in two years, no distributions. (a) Liquid after the fall? (b) After two years? (c) Bearable?
++ Solution
1. $22+25=47$.
2. $47-8-15=24$.
3. Yes: 24 are left, no fire sale. The difference is only 15 points less in private funds.
++`,
      sum: R`1. Liquidity is the ability to turn value into money at the moment when it is needed.
2. In a crisis three things come together: falling prices, calls, and no distributions.
3. The worst two years decide how much illiquidity is bearable, not the average.
4. Compensation for illiquidity is uncertain, its cost is not.
5. Plan ways out in good times, because in bad ones they are closed or expensive.`,
      viz: { liWater: root => Z.tub(root, { title: 'Two years until the next well', note: 'The fund has 50 private, 30 in shares, 20 in bonds. The tub is what can be turned into money. It has to pay 2 × 5 and the calls.', sliders: [['s', 'Shares fall by', 0, 60, 5, 50, v => f(0)(v) + '%'], ['c', 'Calls in two years', 0, 40, 1, 20, f(0)], ['d', 'Money coming back from funds', 0, 25, 1, 0, f(0)]],
        level: v => (30 * (1 - v.s / 100) + 20 - 10 - v.c + v.d) / 55, low: .12, inflow: v => [`from the funds: ${f(0)(v.d)}`, v.d / 25], outflow: v => [`salaries 10, calls ${f(0)(v.c)}`, (10 + v.c) / 50], marks: [[20 / 55, '20: one can sleep']],
        out: v => { const a = 30 * (1 - v.s / 100) + 20, l = a - 10 - v.c + v.d; return `<span>Water at the start: ${f(0)(a)}. At the end: <b>${f(0)(l)}</b>. ${l < 0 ? '<b>Dead of thirst</b>, with 40 in the private funds.' : l < 8 ? 'Just about. And shares were sold at the lowest point.' : 'Arrived.'}</span>`; } }), alCrunch: root => W(root, 'Two years at the university', 'Money that can be reached', [
        ['Before', 'Shares 30 and bonds 20. It looks comfortable.', 'Liquid', '50', 100],
        ['Shares fall by half', 'Without having spent a single coin.', 'Liquid', '35', 70],
        ['Salaries and scholarships', 'Two years, 5 each.', 'Liquid', '25', 50],
        ['Calls', 'The funds ask for 20 of the 25 promised. Whoever does not pay loses almost everything paid in so far.', 'Liquid', '5', 10]]) }
    },
    pacing: {
      before: R`- What a fund does over its life: [measuring performance](@alts:perf).`,
      ask: R`You want to have **100 at work** in private equity. So you sign for 100. Seven years later you notice: there were never more than **73**, and now it is already falling again. **How much would you have to sign for, and when?**`,
      sym: R`PIC | Paid-in capital | What has been called so far.
C | Commitment | What you have signed for.`,
      like: R`**A bath with the plug out.** Water runs in from the tap (calls), water runs out of the drain (distributions). One bucket, poured in once, never fills the bath as high as you thought, because while you are still pouring, the first is already running away. If the level is to stay the same, **the tap must keep running**, not hard, but every year.

Turn the tap:

<viz paTub>`,
      steps: R`### Step 1. A bath with the plug out
You sign for 100. The manager calls when a company has been found, and returns when one has been sold. Water runs in and out at the same time. To keep the level, you have to let water in *continuously*.

### Step 2. A simple model (Takahashi and Alexander, Yale)
Three assumptions: *how fast is it called*, *how does it grow*, *how fast does it return?*
%% Year by year, for a commitment of 100
\text{call}=\text{rate}\cdot(C-PIC) || 25% in the first year, 33% of the rest in the second, then 50% of the rest each year.
25,\;25,\;25,\;13,\;6,\;3,\dots || Three quarters have been called after three years.
\text{distribution}=\left(\tfrac{\text{year}}{10}\right)^{1.5}\cdot\text{value} || At first almost nothing, at the end everything.
\text{value}_{\text{new}}=\text{value}\cdot1.12-\text{distribution}+\text{call} || Growth of 12%.
%%
| Year | 1 | 2 | 3 | **4** | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Call | 25 | 25 | 25 | 13 | 6 | 3 | 2 | 1 |
| Distribution | 0 | 3 | 9 | 20 | 29 | 31 | 25 | 16 |
| **Value** | 25 | 50 | 72 | **73** | 59 | 39 | 20 | 7 |

<viz alBath>

### Step 3. How much per year?
Sign for the same amount every year. After ten years you own one fund of every age. Together their value is the sum of the bottom row (all ten years): 346 for every 100 per year.
%% Turned round
\frac{100}{3.46}=29 || Sign for **29 every year** to keep 100 at work in the long run.
%%
If distributions come more slowly, fewer are needed. Rule of thumb: a fifth to a quarter of the target, a little more with fast ones.

### Step 4. Why evenly?
In 2007 everybody wanted to sign, in 2009 nobody. The vintages 2009 to 2011 were excellent. Nobody knows which one will be good. Whoever signs the same amount each year *automatically* buys in the bad years. It is the only timing strategy that works.

### Step 5. What to do with the waiting money?
Signed but not called: around 70 at any time.
| Where? | Advantage | Danger |
|---|---|---|
| Cash | always there | earns little (**cash drag**) |
| Shares | earns more | fallen exactly when calls arrive |
| Bonds of 1 to 3 years | in between | |

%% How much the waiting costs
\frac{70\cdot12\%+30\cdot3\%}{100}=9.3\% || 70 at work at 12, 30 waiting at 3. The brochure says 12.
%%

### Step 6. Overcommitment
Many sign for 130 in order to have 100 at work, and count on distributions to pay for calls. That works for as long as they come. In 2008 and 2022 they stopped, and 130 were still due. So calculate the case *no distributions for two years*: [how much illiquidity is bearable](@alts:liquid).

### Step 7. Whoever does not pay
Under the contract, whoever fails to meet a call loses half or all of what has been paid in so far. The harshest clause in the whole business, and it is applied.`,
      map: R`| In the bathroom | Pacing | Our number |
|---|---|---|
| Tap | calls | 25, 25, 25, 13 … |
| Drain that opens wider and wider | distributions | 0, 3, 9, 20, 29 … |
| Warm water expands | growth | 12% a year |
| Highest level from one bucket | peak value | 73 in year four |
| Tap running evenly | commitment every year | 29 |

**The vegetable garden.** Whoever sows all the lettuce in April has forty heads in June and none in August. Whoever sows a row every two weeks eats lettuce all summer. And if one row is ruined by hail, it was only one row. *Vintage diversification* is nothing more than this.

> Where the picture stops being true: you control a tap yourself. Here strangers turn it, and in a crisis they open the inflow and block the drain at the same time.`,
      check: R`?? You have reached your target of 100 and stop signing. What happens?
- It stays at 100
+ In four to five years it will have halved
= The plug is out. Stopping today can be noticed only years later, and cannot be repaired quickly.
??
?? Distributions come more slowly than planned. What happens to the value in the funds?
+ It rises above the target
- It falls
= More stays inside for longer. In 2022 and 2023 many were suddenly far above their limits without having bought anything.
??
?? What is the sense of a model whose assumptions are certainly wrong?
+ One sees how much changes if they are different
- None
= Not the forecast is valuable but the question "and what if calls come twice as fast?".
??`,
      traps: R`Sign 100 and you have 100 invested :: At its best about 70, and only for a short time.
The return of the fund is the return of my programme :: The waiting money counts as well.
Once at the target, one can rest :: Only those who go on signing stay there.`,
      try: R`With the table above, sign 20 each year. (a) Value in the long run? (b) Calls per year in the long run? (c) Distributions per year (141 per 100)?
++ Solution
1. $0.2\cdot346=69$.
2. 20.
3. $0.2\cdot141=28$. So in the long run the programme finances itself, in normal years.
++`,
      sum: R`1. A commitment is called over years and flows back at the same time, so it is never fully at work.
2. A simple model with rates of calls, growth and distributions gives the path of value.
3. A constant level requires signing for a constant amount every year.
4. Even signing also protects against buying only in good, expensive years.
5. Waiting money costs return, and overcommitment works only for as long as distributions arrive.`,
      viz: { paTub: root => (() => { const V = (() => { const o = [], cr = [.25, 1 / 3]; let pic = 0, x = 0; for (let t = 1; t <= 10; t++) { const c = (cr[t - 1] ?? .5) * (100 - pic); pic += c; const d = Math.min(1, (t / 10) ** 1.5) * x * 1.12; x = x * 1.12 - d + c; o.push(x); } return o; })();
      const lev = v => { let s = 0; const T = Math.round(v.t); for (let y = 1; y <= T; y++) { const k = T - y; if (k < 10 && (y === 1 || v.e > .5)) s += V[k] * v.a / 100; } return s; };
      Z.tub(root, { title: 'How full is the bath?', note: 'The dashed line is your goal: 100 at work.', sliders: [['a', 'Signed for', 10, 150, 1, 100, f(0)], ['e', 'How often', 0, 1, 1, 0, v => v > .5 ? 'every year' : 'once'], ['t', 'Now it is year', 1, 15, 1, 4, f(0)]], buttons: [['29 every year', (s, show, go) => { s.a.value = 29; s.e.value = 1; s.t.value = 1; show(); go({ t: 15 }, 2600); }]],
        level: v => lev(v) / 130, marks: [[100 / 130, '100']], inflow: v => ['calls', v.e > .5 || v.t <= 4 ? .7 : .1], outflow: v => ['distributions', Math.min(1, v.t / 8)],
        out: v => { const l = lev(v); return `<span>At work: <b>${f(0)(l)}</b>. ${l > 125 ? 'It runs over: signed for too much.' : Math.abs(l - 100) < 7 ? 'At the mark.' : l < 100 ? 'Too little, although so much was signed for.' : 'More than planned.'}</span>`; } }); })(), alBath: root => { const v = [0, 25, 50.2, 72.2, 72.9, 59.1, 38.6, 19.5, 7, 1.5, .2], at = x => { const i = Math.floor(x); return i >= 10 ? (i > 10 || x > 10 ? 0 : .2) : v[i] + (v[i + 1] - v[i]) * (x - i); }; const sum = (t, n, k) => { let s = 0; for (let j = 0; j < n; j++) if (t - j > 0) s += at(t - j) * k; return s; }; G(root, 'One signature or one every year?', 'Money at work', { x: [0, 14, 'Years'], y: [0, 115, 'Value'] }, [
        ['100 once', t => at(Math.min(t, 10.001)), 'One signature', 'Up to 73 in year four, and then it is over.'],
        ['29 every year', t => sum(t, 15, .29), 'Continuously', 'It takes six to seven years, and then the level remains at 100. Water in, water out.'],
        ['29 a year, stopped after five', t => sum(t, 5, .29), 'Stopped', 'Nothing can be seen for one or two years. Then it falls, and nobody can stop it quickly.']]); } }
    },
    risk: {
      before: R`- Why reported values are calm: [smoothed returns](@alts:smooth).
- Liquidity in a crisis: [illiquidity](@alts:liquid).`,
      ask: R`A European fund owns an office tower in New York worth **100 million**. To be safe it protects the *entire* amount against a falling dollar. Then the dollar **rises** by 15%. The tower has become more valuable in euros. **Why is the fund bankrupt nevertheless?**`,
      like: R`**The mountaineer and the rope.** You are climbing with a heavy rucksack, tied to a rope so that you cannot fall. Safe! But the rope is held by somebody at the top, and every time you climb a metre, they demand a coin *immediately*. You are getting higher and higher, you have a wonderful view, and you run out of coins. Then they let go.

The hedge protects the value and drinks the cash. Choose the length of the rope:

<viz riRope>`,
      steps: R`### Step 1. Two instruments in the cockpit
One shows *where the plane is* (value), the other *how much fuel is left* (cash). Investors look at the first and crash because of the second.
%% The "safe" hedge
+15 || The tower, in euros. On paper: nobody buys it today.
-15 || The forward transaction. **To be paid today, in cash.**
0 || Value: everything balanced. Cash: 15 million are missing.
%%
The hedge has removed the currency risk and *created* a liquidity risk. More than one fund has perished from protection.

### Step 2. A better hedge
- **Only part of it**, for example 50%: 7.5 instead of 15.
- **Staggered**: a twelfth of it every month, not everything on one day.
- **A reserve** or credit line for a movement of 20%.
- Or an option: costs a premium, but never requires more.

<viz alHedge>

### Step 3. Which risks does an investor in private funds have?
| Risk | The question |
|---|---|
| Market | How much do valuations fall, only later? |
| **Liquidity** | Do I get out? |
| **Commitment** | Can I pay if everyone calls? |
| Manager | What if it is the worst rather than the average one? |
| Currency | Unknown amounts on unknown days |
| Concentration | Ten funds, but all of them software from 2021 |

### Step 4. Why the usual value-at-risk is worthless here
It is calculated from reported figures, and these are smoothed. A fund with 5% reported fluctuation shows a tiny risk. Better:
1. **Substitute**: listed companies of the same size with the same debts. 25 to 30% fluctuation.
2. **Cash flow at risk**: simulate calls and distributions. "In the worst 5% of cases we have to pay a net 18 within a year."
3. **At the end of its life**: what will the fund have returned in all? Not what it is worth in between.

### Step 5. The jumping share
80 in shares, 20 in private funds. Shares halve.
%% Denominator effect
\frac{20}{20+80}=20\%\;\to\;\frac{20}{20+40}=33\% || Not a single purchase.
%%
Whoever has a rigid limit of 25% has to stop all new commitments, precisely when they are most worthwhile. So set *broad ranges* (15 to 35%), and compensate in the liquid part: reduce listed shares instead, since private equity is share risk too.

### Step 6. Margin with futures strategies
A managed futures fund needs only 10 of 100 as a deposit. The other 90 are not "free", they are the air to breathe. Watch the ratio **margin to equity**. If it rises from 10 to 40%, a bad week will be enough.

### Step 7. Adding everything up
The most dangerous risks lie *between* the boxes: the private credit fund, the high-yield bonds and the buyout fund have lent to and bought *the same* companies. So ask not "how risky is each?" but "**what happens to all of them on the same day?**"`,
      map: R`| On the mountain | Currency hedge | Our number |
|---|---|---|
| Altitude | value of the tower | +15 |
| Coin per metre | forward settled in cash | −15 |
| Coins in the pocket | cash, credit line | 8 |
| Rope for half of the weight | hedge of 50% | only 7.5 to be paid |
| Insurance paid in advance | option | costs once, never demands more |

**The two instruments.** A pilot needs the altimeter *and* the fuel gauge. The altimeter shows a triumph: 11,000 metres! Aeroplanes do not usually fall because the altimeter was wrong.

> Where the picture stops being true: a rope only ever demands coins on the way up. With the forward you *receive* cash if the dollar falls. The trouble is one-sided only because the tower cannot give anything back at such moments.`,
      check: R`?? A foundation hedges the currency of its private funds completely. What does it need above all?
+ Cash for the case that the foreign currency rises
- Nothing, it is protected
= The profit is on paper, the loss is due immediately.
??
?? A private equity portfolio reports 8% volatility. Which figure do you use for risk?
- 8%
+ About 25%, like small listed companies with debt
= They are the same kind of company. Only the thermometer is different.
??
?? Cash flow at risk (95%, one year) is 18, cash is 12. What follows?
+ In about one of 20 years money is missing. A line of credit or fewer commitments are needed.
- Everything is fine, 12 is much
= The number says what must be available, not what might be lost.
??`,
      traps: R`Hedging reduces risk :: It exchanges one risk for another. Often currency for liquidity.
Small reported fluctuation means small risk :: It means slow measurement.
What is spread over ten funds is diversified :: Not if all ten bought the same industry in the same year.`,
      try: R`Property of 200 in dollars, 60% hedged. The dollar rises by 12%. (a) Payment due? (b) Gain on the building in euros? (c) Net value?
++ Solution
1. $200\cdot0.6\cdot0.12=14.4$, in cash.
2. +24, on paper.
3. +9.6, and still 14.4 has to be found today.
++`,
      sum: R`1. With private investments, monitor value and cash separately, for the second one kills.
2. A hedge balances values but can demand cash immediately.
3. Risk figures from smoothed reports are worthless, so use listed substitutes and simulated cash flows.
4. When shares fall, the private share jumps by itself, so ranges must be broad.
5. The most dangerous risks are those that several parts of the portfolio share.`,
      viz: { riRope: root => Z.bars(root, { title: 'Value and cash after the dollar has moved', note: 'A tower worth 100 million. The fund has 8 million in cash.', signed: true, max: 24, sliders: [['d', 'Dollar', -25, 25, 1, 15, v => sg(0)(v) + '%'], ['h', 'Hedged', 0, 100, 5, 100, v => f(0)(v) + '%'], ['c', 'Cash and credit line', 0, 30, 1, 8, f(0)]],
        rows: v => { const g = v.d, fw = -v.d * v.h / 100; return [['The tower, on paper', g, sg(1)(g), C.water], ['The forward, to be paid today', fw, sg(1)(fw), fw < 0 ? C.bad : C.ok], ['Value altogether', g + fw, sg(1)(g + fw), C.soft], ['Cash afterwards', v.c + fw, sg(1)(v.c + fw), v.c + fw < 0 ? C.bad : C.hot]]; },
        out: v => { const l = v.c - v.d * v.h / 100; return `<span>${l < 0 ? '<b>Insolvent</b>, although not poorer by a single euro.' : Math.abs(v.d * (1 - v.h / 100)) > 8 ? 'Able to pay, but the currency is now shaking the value.' : 'Able to pay, and the value holds.'}</span>`; } }), alHedge: root => G(root, 'Cash due after a rise of the dollar', 'Building worth 100 million, payment due in millions', { x: [0, 25, 'Rise of the dollar, %'], y: [0, 26, 'Cash due'], vline: 15 }, [
        ['100% with forwards', x => x, 'Completely protected', 'At +15%: 15 million, now.'],
        ['50% with forwards', x => x / 2, 'Half', '7.5 million. The rest of the currency risk remains, but nobody goes bankrupt.'],
        ['With options', () => 3, 'Options', 'A premium of about 3 million at the beginning, and never anything more. Expensive but calm.'],
        ['Reserve of the fund', () => 8, 'What is available', 'Whoever plans must compare the lines with this one, not with zero.']]) }
    },
    dd: {
      before: R`- What a hedge fund and its service providers are: [hedge fund industry](@hf:industry) (not essential).`,
      ask: R`A fund has earned **1% a month for 15 years**, with only a handful of losing months. Famous families are invested. The auditor is a firm with three employees. When you ask questions, the manager reacts with irritation. **You are allowed to invest, as an exception, if you sign by Friday. What do you do?**`,
      sym: R`p | Probability of fraud | Before or after a warning sign.`,
      like: R`**The mushroom basket.** A stranger gives you a basket of mushrooms. 98 of 100 such baskets are harmless. The mushrooms look wonderful, and everyone in the village has eaten of them. Then you notice that one of them has a white ring round its stem. It does not prove anything: harmless ones sometimes have it too. **But you do not calculate the average enjoyment. You throw the basket away.**

What is a sign worth? Look for the bad ones among 100 funds that show it:

<viz ddMush>`,
      steps: R`### Step 1. The service book
Whoever buys a used car takes somebody along who understands cars. Whoever buys a fund for ten million often relies on a pleasant presentation. **Due diligence** is a look at the service book. Its attitude is *friendly mistrust*: "I would believe the same thing if it were untrue. So let me check."

### Step 2. What is a warning sign worth?
Suppose 2% of all funds are frauds. A certain sign (an unknown auditor) appears in 80% of frauds and in 5% of honest funds.
%% Out of 1,000 funds
1{,}000\cdot2\%\cdot80\%=16 || Frauds with this sign.
1{,}000\cdot98\%\cdot5\%=49 || Honest ones with this sign.
p=\frac{16}{16+49}=25\% || From 2 to 25%.
%%
Not proven. But would you board a plane that crashes in one of four cases? **One sign is enough to stop and dig. Two are enough to leave.** (The calculation is explained in [probability](@quant:probability).)

### Step 3. Three examinations by three different people
| | Question | If it goes wrong, you lose |
|---|---|---|
| **Investment** | Is the idea good? Was it skill? | 20% |
| **Operations** | Do the assets exist? Who can move them? Who values them? | **100%** |
| **Law, terms** | What have I signed? | your exit |

Nobody pays you for operational risk. That is why this examiner should have a **veto**: whoever fails here is out, however brilliant.

### Step 4. Red flags
- Results that are too even. In 15 years *something* must go wrong.
- An auditor that nobody knows.
- One person can do everything alone: trade, value, transfer.
- The assets are held by the manager's own company.
- Irritation at simple questions.
- Pressure of time.
- Reports only on paper, and late.

Madoff had **every single one** of them.

<viz alFlags>

### Step 5. Why did clever people overlook it?
Everyone believed that the others had checked. A list of famous names is not evidence. It is a list of people who perhaps thought the same thing.
> Evidence is only what you have verified **yourself, at the source**. Telephone the custodian, but not on the number on the manager's letterhead.

### Step 6. Five questions with great effect
1. Who holds the securities? May I ask them directly?
2. Who calculates the value, and with which prices?
3. How many signatures does a transfer need?
4. How much of your own money is in it?
5. What was your worst mistake? (Whoever cannot think of one is lying or does not notice.)

### Step 7. After signing it begins again
Teams change, funds grow, strategies drift. The fund that was good in 2019 is a different one in 2025. So: a visit every year, monthly comparison of returns with the strategy, a list of reasons that would make you leave, written down on the day of purchase.

And the question from the beginning? **Do not sign.** Nobody has ever become poor by missing a fund that closes on Friday.`,
      map: R`| With the basket | Due diligence | Our number |
|---|---|---|
| Poisonous baskets in the forest | base rate | 2% |
| Poisonous ones with a ring | sign in frauds | 80% |
| Harmless ones with a ring | sign in honest funds | 5% |
| Poisonous, *given that* there is a ring | $p$ | $\frac{16}{16+49}=25\%$ |

**The heartbeat that never changes.** A pulse of exactly 60, sleeping, running, frightened. The visitor says: "What a healthy person!" The doctor checks whether the device is connected at all. 1% every month for fifteen years is a pulse like that.

> Where the picture stops being true: a mushroom can be examined in the laboratory. With a fund, the one who hands you the basket also decides what you may look at. That is why an answer such as "I may not say" is itself a ring round the stem.`,
      check: R`?? A fund has a brilliant strategy, but the manager's brother keeps the accounts. You …
- invest a little less
+ do not invest
= You cannot reduce the probability of a total loss by diversification within the fund. Veto.
??
?? Which proof that the assets exist is the strongest?
- A statement of account that the manager sends you
- The annual report
+ A confirmation that you obtain directly from the custodian
= Paper from the manager proves that the manager has a printer.
??
?? Correlation of an "options strategy" with the market it trades in: 0.05. What do you think?
+ The described strategy cannot have produced these figures
- Excellent diversification
= Exactly this calculation showed one analyst in the case of Madoff, years before, that something was wrong.
??`,
      traps: R`Many famous investors mean that it has been checked :: Often it means that everyone relied on everyone else.
An audited report is protection :: Only if the auditor is real, independent and large enough.
Checking is mistrust and offends good managers :: Good ones expect it and have the documents ready.`,
      try: R`Fraud rate 1%. Sign A in 60% of frauds, 4% of honest funds. Sign B (independent) 70% and 10%. (a) p after A? (b) After A and B?
++ Solution
1. $\frac{0.6}{0.6+3.96}=13\%$.
2. $\frac{0.42}{0.42+0.396}=51\%$. Two signs: more likely than not.
++`,
      sum: R`1. Due diligence is friendly mistrust: check what you would like to believe.
2. A single good warning sign can raise the probability of fraud from two to over twenty per cent.
3. Investment, operations and law are three examinations, and the operational one has a veto.
4. Evidence is only what you have confirmed yourself at the source.
5. After the investment the examination begins again every year.`,
      viz: { ddMush: root => (() => { const P = v => { const a = v.b / 100 * v.t / 100, b = (1 - v.b / 100) * v.h / 100; return a / (a + b); }; Z.crowd(root, { title: '100 funds that all show this sign', note: 'How many of them are frauds?', sliders: [['b', 'Frauds among all funds', .5, 10, .5, 2, v => f(1)(v) + '%'], ['t', 'Frauds show the sign', 10, 100, 5, 80, v => f(0)(v) + '%'], ['h', 'Honest ones show it too', 1, 50, 1, 5, v => f(0)(v) + '%']],
        groups: v => { const p = 100 * P(v); return [['Frauds', p, C.bad], ['Honest', 100 - p, C.water]]; }, out: v => `<span>${v.h >= v.t ? 'This sign says nothing: honest ones show it just as often.' : `One sign has turned ${f(1)(v.b)}% into <b>${f(0)(100 * P(v))}%</b>.`}</span>` }); })(), alFlags: root => W(root, 'How suspicion grows', 'Probability of fraud (illustrative, independent signs)', [
        ['Before', 'Any fund.', 'Nothing known', '2%', 2],
        ['Unknown auditor', '80% of frauds, 5% of honest ones.', '+ auditor', '25%', 25],
        ['No independent custodian', '70% of frauds, 10% of honest ones.', '+ custodian', '70%', 70],
        ['Returns too even', '60% of frauds, 10% of honest ones.', '+ evenness', '93%', 93],
        ['Pressure of time', '50% of frauds, 20% of honest ones. Now nobody needs to calculate any more.', '+ “by Friday”', '97%', 97]]) }
    },
    access: {
      before: R`- Fees of a fund: [fees and waterfalls](@alts:fees).`,
      ask: R`A pension fund has **500 million** in private equity. It adds up what this costs: **5% a year, 25 million**. "For this we could employ 60 people and do it ourselves!" **Is that right? And from what size on?**`,
      like: R`**The wedding cake.** A wedding cake costs 500 at the confectioner's. Flour, eggs and sugar cost 40. "What a rip-off! We'll bake it ourselves." For *one* cake you now need an oven, tins, three attempts and a free weekend. For a hundred cakes a year you hire a confectioner. **It is not the price per cake that decides, but how many you need, and whether yours stands upright.**

Look for the size at which your own kitchen pays:

<viz acCake>`,
      steps: R`### Step 1. Where do the 5% come from?
%% From gross to net
14.0\% || The companies themselves earn this.
-2.0 || Fixed fee.
-2.4 || 20% share of what remains.
-0.6 || Lawyers, administration, transactions.
=9.0\% || Reaches the pension fund.
%%

### Step 2. What does one get for it?
Finding companies, judging, negotiating, improving, selling. And the least visible: that sellers *call you first*.

### Step 3. The ladder
| Step | Cost a year | What you need yourself |
|---|---|---|
| Fund of funds | 6 to 7% | almost nothing |
| **Funds** | 5% | choosing managers |
| **Co-investment** | 1 to 2% | deciding within weeks |
| **Direct** | 1 to 3% | a complete team |

### Step 4. Does an own team pay?
A good team of 30 people costs 12 million a year, whether it manages 100 or 1,000.
%% From what size?
\frac{12}{5\%}=240 || Millions: at this size team and fees cost the same.
500:\quad\frac{12}{500}=2.4\%\text{ instead of }5\% || Saves 13 million a year, **if the team is as good**.
14\%\to12\%:\quad12-2.4=9.6\% || If it selects worse by 2 points, the advantage has shrunk from 2.6 to 0.6.
%%

<viz alOwn>

### Step 5. What do studies say?
Direct investments by large investors did somewhat better than funds after costs, above all close to home and in simple industries. The advantage comes almost entirely from *saved fees*, not from better selection. In remote countries and complicated industries they did worse.

### Step 6. Why does a manager offer you a co-investment without fees?
Good reason: the company is too large for the fund. Bad reason: they are not so convinced and would like to spread the risk (**adverse selection**). So ask: *how much of the fund's own money is in it?* And: *do you offer it to everyone?*

### Step 7. Continuation funds
The manager sells a company from the old fund to a new one, which also belongs to them.
| | Good | Bad |
|---|---|---|
| Why? | the best company needs three more years | new fees, no buyer found |
| Price? | outside offers, independent opinion | the manager's own estimate |
| Choice? | cash or roll over, with 30 days' time | ten days before Christmas |

The manager sits on *both* sides of the table. You can only trust the price if somebody else has put money in at it.

### And the main obstacle?
Not the arithmetic. A public pension fund that pays 60 people market salaries appears in the newspaper. Canada accepted this, many others did not. This is a question of [governance](@corp:governance).`,
      map: R`| In the kitchen | Own team | Our number |
|---|---|---|
| Price at the confectioner's | fees of the funds | 5% |
| Kitchen and confectioner | team | 12 million a year |
| Number of cakes | capital | 500 million |
| From here on you bake | break-even | $\frac{12}{5\%}=240$ million |
| The leaning cake | worse selection | −2 points, almost everything gone |

**The friend with a spare seat.** "I'm driving anyway, get in, it costs nothing." Usually meant kindly (*co-investment*): the car would have been too large for him alone. But it is worth asking why he has seats to spare for precisely this trip and not for the beautiful one last week.

> Where the picture stops being true: everyone can taste whether a cake is good on the same day. Whether your team selects well is something you will know in ten years, after having paid 120 million in salaries.`,
      check: R`?? An investor with 80 million considers a team of its own costing 6 million. Verdict?
- Sensible
+ 7.5% a year: far too expensive
= Scale decides. For small ones funds or occasional co-investments are cheaper.
??
?? A fund quadruples its size. What does experience say about returns?
+ They usually fall
- They rise thanks to experience
= More money needs larger deals, where more competitors are. And large fees make one comfortable.
??
?? You are offered a co-investment in a company in which the fund itself invests only 3% of its capital. You …
+ ask why so little
- are pleased about the chance
= The size of their own stake is the most honest statement.
??`,
      traps: R`Doing it oneself is always cheaper :: Only above a certain size, and only if the selection is not worse.
Without fees means free :: One pays with work, speed and concentration in a single company.
A continuation fund is a sale :: It is a transfer from the left hand to the right.`,
      try: R`Costs through funds 4.5%, an own team 9 million a year. (a) Break-even? (b) Savings at 600 million? (c) How much worse may the team select?
++ Solution
1. $9/4.5\%=200$ million.
2. $27-9=18$ million, 3%.
3. By 3 percentage points a year.
++`,
      sum: R`1. Access through funds often costs around five per cent a year.
2. An own team has fixed costs, so size decides whether it pays.
3. The advantage of direct investing comes from saved fees, not from better selection.
4. With co-investments ask why you are being offered them, and how much the manager puts in.
5. In a continuation fund the manager is buyer and seller, so the price needs an outsider.`,
      viz: { acCake: root => (() => { const N = v => [14 - 5, 14 - v.q - 12 / v.a * 100]; Z.bars(root, { title: 'Buy the cake or bake it?', note: 'The companies earn 14% before costs. Funds take 5 points. Your own team costs 12 million a year, whatever the size.', signed: true, max: 14, sliders: [['a', 'Invested, millions', 80, 1500, 10, 500, f(0)], ['q', 'Your team selects worse by', 0, 6, .5, 0, v => f(1)(v) + ' points']],
        rows: v => { const [b, o] = N(v); return [['With funds, after costs', b, f(1)(b) + '%', C.water], ['With your own team, after costs', o, f(1)(o) + '%', o < b ? C.bad : C.ok]]; },
        out: v => { const [b, o] = N(v), be = v.q < 5 ? 12 / (5 - v.q) * 100 : 0; return `<span>Difference: <b>${sg(1)((o - b) * v.a / 100)} million a year</b>. ${be ? `Both cost the same at ${f(0)(be)} million.` : 'With such a team it never pays, at any size.'}</span>`; } }); })(), alOwn: root => G(root, 'Funds or an own team?', 'Costs per year in millions', { x: [0, 600, 'Invested, millions'], y: [0, 32, 'Costs'], vline: 240 }, [
        ['Through funds: 5%', x => .05 * x, 'Funds', 'They grow with the amount.'],
        ['Own team', () => 12, 'Team', 'It costs 12, whether there is much or little to do. From 240 million on it is cheaper.'],
        ['Team that selects 2 points worse', x => 12 + .02 * x, 'And if it is worse?', 'Then the break-even moves to 400 million. The quality of the team is worth more than its salary.']]) }
    },
    tpa: {
      before: R`- Strategic allocation: [asset allocation](@port:alloc).`,
      ask: R`A pension fund can buy a toll road that earns **6.8%** with moderate risk. The infrastructure department says: "Excellent, but **our box is full**." At the same time the bond department buys something with 4%, because its box is still empty. **What is wrong with this organisation?**`,
      like: R`**The kitchen with separate shopping lists.** One person buys "vegetables for 20", another "meat for 30", a third "spices for 5". Today the market has the best tomatoes of the year at half price. "Sorry, my vegetable money has been spent." The one with the spices still has money and buys a third jar of cinnamon. *Everybody has kept exactly to the budget.* The dinner is mediocre.

One cook who thinks of the **whole dinner** simply asks: does it taste better with tomatoes than with what I would leave out? For the road this means:

<viz tpCook>`,
      steps: R`### Step 1. A football club with four departments
Defence, midfield, attack and goal each have their own budget and their own list of the best players. Defence buys the best defender, although the team needs a goalkeeper. Every department is good. The team is not.
> **Total portfolio approach**: there is only *one* team. Each purchase must improve the whole.

### Step 2. How does one judge the road then?
Not "is it a good infrastructure investment?" but "**does it make the whole better than what it replaces?**" First, what kind of risk is in it? Traffic depends on the economy (like shares), long fixed income depends on interest rates (like bonds).
%% Translate into simple things
\text{road}\approx40\%\text{ shares}+60\%\text{ bonds} || The same risk.
0.4\cdot7+0.6\cdot4=5.2\% || This is what the risk costs on the exchange.
6.8-5.2=+1.6\% || **More than one could have cheaply.** Buy, and sell exactly 40 of shares and 60 of bonds per 100 for it.
%%
The total risk remains the same, the return rises. And no box was needed.

<viz alTeam>

### Step 3. What does the board still decide?
Only two things. How much risk altogether, expressed in a **reference portfolio** that everyone understands (for example 70% world shares, 30% bonds, cost: next to nothing). And how far one may deviate from it.
| | Classic | One team |
|---|---|---|
| Board | percentages for ten boxes | risk and leeway |
| Question of each team | did I beat my index? | did I improve the whole? |
| Yardstick | ten indexes | one: the reference portfolio |
| Bonus | per department | shared |

### Step 4. What becomes visible
Private credit, high-yield bonds and buyouts lie in three boxes, but all three depend on the same thing: that companies with debts survive. In the box view this is diversification. In the whole view it is three times the same bet.

### Step 5. What it costs
- A **common language** for risk. Otherwise each department translates to its own advantage ("my project is 20% shares at most").
- People who really talk to each other.
- A board that delegates *and* still understands.
- Clear responsibility. "We are all responsible" quickly means nobody.

### Step 6. Does it work?
Surveys of large funds show a lead of 1 to 2% a year for users. But they were also the better-organised ones in the first place. Cause and effect are open. Honestly: a good box system beats a bad team approach.

### Step 7. A new head: the first year
1. *Listen* and understand obligations and beliefs. 2. *Measure*: where does the risk really come from? (Usually 85 to 90% from shares.) 3. *Compare*: did ten years of cleverness beat the simple reference portfolio, after costs? 4. *Begin small*: one joint meeting in which every new idea has to say what it will replace.`,
      map: R`| In the kitchen | Total portfolio | Our number |
|---|---|---|
| Separate shopping money | allocation in boxes | "our box is full" |
| Whole dinner | total portfolio | one goal |
| "Instead of what?" | translation into shares and bonds | 40% and 60% |
| What the shelf charges for this taste | cost of the risk | 5.2% |
| Better than the shelf | added value | +1.6 points |

**The orchestra.** The conductor does not ask which musician is the best soloist. They ask what the piece lacks. A mediocre oboe may be worth more than the eleventh brilliant violin.

> Where the picture stops being true: one tastes after an hour whether a dinner was good. In a fund it takes years, and if everybody is responsible for the whole, nobody may be responsible in the end. That is why boxes exist: they are easy to check.`,
      check: R`?? An idea earns 7%. Its risk corresponds to 90% shares (7%) and 10% bonds (4%). Buy?
- Yes, 7% is much
+ No: the same risk costs 6.7%, and after effort and illiquidity nothing remains
= +0.3% is no compensation for ten years without exit.
??
?? What replaces the ten benchmarks?
+ One reference portfolio
- Nothing
= Cheap, simple, investable. That is why it is such an uncomfortable yardstick.
??
?? What is the most likely way to fail with this approach?
+ Changing the organisation chart but not the bonuses
- Wrong correlations
= People do what they are paid for. If everyone is measured by their own box, there are boxes.
??`,
      traps: R`A total portfolio approach means no rules :: Fewer percentages, but stricter questions.
It is a mathematical optimisation :: It is above all an organisation and a common language.
Whoever has many boxes is diversified :: Look at what the contents have in common.`,
      try: R`Forest: expected 6.0%, risk like 30% shares and 70% bonds (7% and 4%). A buyout fund: 9.5%, like 130% shares, financed at 3.5%. Which contributes more?
++ Solution
Forest: $0.3\cdot7+0.7\cdot4=4.9$; +1.1. Buyout: $1.3\cdot7-0.3\cdot3.5=8.05$; +1.45. The buyout, but less clearly than 9.5 against 6.0 would suggest.
++`,
      sum: R`1. In a box system each department optimises itself and nobody the whole.
2. The total portfolio approach asks of every purchase whether it is better than what it replaces.
3. For this, each investment is translated into simple risks such as shares and bonds.
4. The board sets the total risk through a cheap reference portfolio.
5. It requires a common language, shared bonuses and clear responsibility, and its benefit is not proven beyond doubt.`,
      viz: { tpCook: root => Z.bars(root, { title: 'Is the road better than what it replaces?', note: 'Shares promise 7%, bonds 4%. The road is translated into the two.', max: 9, sliders: [['w', 'The road behaves like shares to', 0, 100, 5, 40, v => f(0)(v) + '%'], ['r', 'The road promises', 3, 9, .1, 6.8, v => f(1)(v) + '%']],
        rows: v => { const c = v.w / 100 * 7 + (1 - v.w / 100) * 4; return [['The road', v.r, f(1)(v.r) + '%', C.hot], ['The same risk from the shelf', c, f(1)(c) + '%', C.water]]; },
        out: v => { const d = v.r - v.w / 100 * 7 - (1 - v.w / 100) * 4; return `<span>${d > .05 ? `<b>Buy: ${sg(1)(d)} points.</b> Sell ${f(0)(v.w)} of shares and ${f(0)(100 - v.w)} of bonds per 100 for it.` : `<b>Leave it: ${f(1)(d)} points.</b> The shelf gives you as much without the trouble.`}</span>`; } }), alTeam: root => W(root, 'Is the road worth buying?', 'Expected return', [
        ['The road', 'As such: 6.8%.', 'Toll road', '6.8%', 100],
        ['Its share risk', 'Traffic fluctuates with the economy: 40% shares at 7%.', '40% shares', '2.8%', 41],
        ['Its interest-rate risk', 'Long, stable receipts: 60% bonds at 4%.', '60% bonds', '2.4%', 35],
        ['What remains', 'This part could not have been had cheaply elsewhere. It must be worth the effort and the illiquidity.', 'Extra', '+1.6%', 24]]) }
    },
    replic: {
      before: R`- What hedge funds do: [hedge fund industry](@hf:industry).
- Regression: [linear regression](@quant:regression).`,
      ask: R`A restaurant charges **200** for its menu. You analyse the dishes: 80% of it are good ingredients from the market. You cook it yourself for **20**. A hedge fund index earns **7%** after all costs. A computer mixes shares, bonds and currencies and gets **5.6%**, for a tenth of the fees. **Which is better?**`,
      like: R`**The song on the piano.** You hear an orchestra piece and play it at home on the piano. The melody is there, the rhythm, the harmonies: 80% of what moved you. The concert ticket costs 200, the sheet music 20. The breathing of the violins is missing. **But was it the violins you were paying for, or the melody?**

Compare the two evenings:

<viz rePiano>`,
      steps: R`### Step 1. Take it apart
%% Which ingredients are in it?
R=3\%+0.35\cdot5\%+0.25\cdot2\%+0.10\cdot3\%+\text{rest} || Regression on: cash, extra return of shares, of corporate bonds, of currencies.
3+1.75+0.5+0.3=5.55\% || This can be bought with futures for about 0.3%.
7-5.55=1.45\% || The art of the chef, on average.
%%
And now remember: the index of hedge funds is [embellished by 2 to 5 points](@alts:bench). After correction there is often *nothing* left of the art. This says less about the copy than about the average original.

### Step 2. Three ways of cooking it
| Way | What is copied? | Good | Weak |
|---|---|---|---|
| **By factors** | the monthly results | cheap, liquid | runs behind: it imitates the past |
| **By rules** | the *activity*: buy every takeover target | understandable | no selection, large losses if a deal breaks |
| **By distribution** | the *shape* of the results | elegant mathematics | hardly ever used |

### Step 3. Why it lags
The computer looks at the last 24 months. If funds sell their shares in January, it notices in April. In calm times that does not matter, in a crash it does.

<viz alCook>

### Step 4. What cannot be copied
Things without a market price: a claim in insolvency proceedings, a private loan, a brilliant idea. So nobody can copy the *best* funds. But can you get into them? Most are closed or very selective. The honest question is not "copy or Renaissance?" but "copy or the fund that takes *me*?"

### Step 5. Hedge funds for everyone?
Funds with daily exit (**liquid alternatives**) use similar strategies. On average they earn 1 to 2% less a year than their big brothers. Why?
- Daily exit forbids everything that is illiquid, which perhaps pays best.
- Leverage and short selling are limited by law.
- The best managers do not need this business.
As a moderate addition: fine. As "hedge funds for everybody": disappointing.

### Step 6. Caution with packaging
| Product | What is easily overlooked |
|---|---|
| Leveraged index fund (2×, daily) | after +10%, −10% you have not −1 but −4%. In a zigzag it melts away. |
| Structured note with 9% coupon | you have *sold insurance*: in a crash you get the shares |
| Listed private equity company | moves like a share with leverage, often 20 to 30% below its value |

%% Why the double one melts
1.10\cdot0.90=0.99 || Simple: −1%.
1.20\cdot0.80=0.96 || Double each day: −4%, not −2%.
%%

### Step 7. What is it good for?
1. As a **yardstick**: would the copy have done the same? Then why pay 2 and 20? 2. As a **parking place** until a good manager opens. 3. As a **cheap addition** for those with no access.`,
      sym: R`R | Return of the index | Per year, after costs.`,
      map: R`| In the concert | Replication | Our number |
|---|---|---|
| Keynote that sounds throughout | cash | 3% |
| Melody that can be played at home | factors: 0.35, 0.25, 0.10 | 2.55% |
| Breathing of the violins | rest, alpha | 1.45% |
| Only good reviews are printed | biases of the index | 2 to 5 points |

**Driving by the rear-view mirror.** The computer looks at where the funds were over the last 24 months and steers there. On a straight road this works splendidly. In a bend it is still driving straight on when the others have long since turned.

> Where the picture stops being true: a piece of music stays the same. A fund changes its melody every month, and the piano always plays last year's.`,
      check: R`?? A fund charges 2 and 20 and has an R² of 0.92 against four futures. What are you paying for?
+ For ingredients that you can buy yourself for 0.3%
- For skill
= 92% of the fluctuation is bought in. Whether the rest is worth something is shown by the constant term.
??
?? Index +5%, −5%, +5%, −5%. A daily 3× fund?
- −1.5%
+ −4.5%
= (1.15 · 0.85)² = 0.9555. The index itself: −0.5%.
??
?? Which strategy is easiest to copy by rules?
+ Buying announced takeover targets
- Finding undervalued companies in Vietnam
= Public event, known price, clear rule.
??`,
      traps: R`A copy with a correlation of 0.9 is as good as the original :: Correlation says nothing about the level. 1.5% a year may still be missing.
Liquid means equally good, only more comfortable :: One pays for the comfort with return.
A double fund brings double the return :: Per *day*. Over a year it depends on the path.`,
      try: R`Regression: constant 0.4%, 0.5 shares (excess 5%), 0.2 bonds (excess 1.5%), cash 3%. Fee of the fund already deducted. (a) Return? (b) Part that can be copied? (c) Copy with 0.4% costs?
++ Solution
1. $3+0.4+2.5+0.3=6.2\%$.
2. 5.8%.
3. 5.4%. The difference of 0.8 is the price for simplicity, daily exit and no manager risk.
++`,
      sum: R`1. A large part of the return of average hedge funds comes from ingredients that can be bought cheaply.
2. One can copy results with factors, activities with rules, or the shape of the distribution.
3. Copies lag and lack everything illiquid.
4. The best funds cannot be copied, but one can rarely get into them either.
5. Copies are most useful as a yardstick for what one pays a real fund for.`,
      viz: { rePiano: root => Z.bars(root, { title: 'Orchestra or piano?', note: 'What a hedge fund index earned, taken apart. All figures in % a year.', signed: true, max: 7.5, sliders: [['i', 'The index reports', 3, 11, .1, 7, v => f(1)(v) + '%'], ['b', 'Embellished by', 0, 5, .5, 0, v => f(1)(v) + ' points']],
        rows: v => { const m = 5.55, a = v.i - v.b - m; return [['Cash', 3, '3.0', C.soft], ['Shares, bonds, currencies', 2.55, '2.55', C.water], ['The breathing of the violins', a, sg(2)(a), a < 0 ? C.bad : C.hot], ['Really earned by the average fund', v.i - v.b, f(1)(v.i - v.b), C.ink]]; },
        out: v => { const a = v.i - v.b - 5.55; return `<span>The piano costs about 0.3 and brings <b>5.25%</b>. ${a > .3 ? 'The orchestra is worth more, if you get a ticket for this one.' : 'The average orchestra is not better than your piano.'}</span>`; } }), alCook: root => G(root, 'The copy runs behind', 'Schematic: value over 24 months, crash in month 10', { x: [0, 24, 'Months'], y: [80, 125, 'Value'], zero: false }, [
        ['Hedge fund index', t => t < 10 ? 100 + t : t < 13 ? 110 - 3 * (t - 10) : 101 + 1.1 * (t - 13), 'The original', 'The managers reduced their shares in the second month of the crash.'],
        ['Copy', t => t < 10 ? 100 + .88 * t : t < 13 ? 108.8 - 5 * (t - 10) : 93.8 + .95 * (t - 13), 'The copy', 'Before the crash almost the same. During it the copy still holds what was right last year, and falls more deeply. Afterwards it goes on in parallel.']]) }
    },
    technical: {
      before: R`- What returns and averages are: [describing data](@quant:moments).`,
      ask: R`A trading rule is right in only **38%** of all cases. It wins **1.3%** each time and loses **0.6%** each time. **Would you trade it? And would your answer be the same if every trade cost 0.1%?**`,
      like: R`**The angler.** They catch nothing in six of ten attempts. Neighbours laugh. But a lost worm costs 0.6 and a fish brings 1.3. In the evening the bucket is a little fuller than the worm tin is emptier. **What matters is not how often you catch something, but what a fish weighs and what a worm costs.** And the licence for each cast.

Go fishing:

<viz teFish>`,
      steps: R`### Step 1. More often wrong than right, and yet good
%% Expected value per trade
0.38\cdot1.3-0.62\cdot0.6=+0.12\% || Positive, although it fails in almost two of three cases.
0.12-0.10=+0.02\% || After costs almost nothing is left.
%%
So the hit rate alone says nothing. And **costs decide**. A rule that trades 40 times a year needs 4% merely to pay its costs.

### Step 2. The simplest signal
Average the prices of the last 200 days. Is today's price above it? Then we are in an upward trend: buy. Below: out.
It does not predict anything. It **follows**. So it always comes in too late and goes out too late.

<viz alTrend>

It earns in long movements and loses a little each time in a zigzag. That is why its results look like this: many small losses, few large gains.

### Step 3. Why should trends exist at all?
Not because charts are magic but because people and institutions are slow:
- News gets around gradually. Not everyone reads on the first day.
- A pension fund buys for a billion over *three months*.
- Central banks move in small steps.
- After successes others jump on.

### Step 4. And yet the opposite is also true
| Period | What usually happens | Why? |
|---|---|---|
| Days to weeks | swings back | somebody had to sell in a hurry; whoever helped is paid |
| **3 to 12 months** | **continues** | slowness |
| 3 to 5 years | swings back | exaggeration |

"Trend or reversal?" is therefore the wrong question. The right one is: *over what period?*

### Step 5. Three ways of looking
**Technical**: only price and volume. **Fundamental**: what is it worth? **Behavioural**: what do others feel, and who *has to* act soon? They can be combined well: buy what is cheap *and* has begun to rise. Cheap alone can become cheaper for years.

### Step 6. The greatest danger is you
You test 500 rules on the past. By pure chance, about 25 of them look "significant" at 5%, and the best looks wonderful.
%% How honest is a test?
500\cdot5\%=25 || False discoveries.
%%
So: first the *reason*, then the test. Keep back a part of the data. Subtract costs. And expect half of what the test shows.

### Step 7. What does it bring in a portfolio?
Trend followers often earned money in long crises (2008, 2022), because these are trends as well, downwards. In a sudden crash (March 2020) they were too slow. For this protection one accepts long, boring years. More on this: [macro and futures funds](@hf:macro).`,
      map: R`| At the water | Trading rule | Our number |
|---|---|---|
| Fish on the hook | hit rate | 38% |
| Weight of a fish | average gain | 1.3% |
| Price of a worm | average loss | 0.6% |
| In the evening per cast | expected value | +0.12% |
| Licence | trading costs | 0.10%, almost everything |

**The crowd on the way to the stadium.** You do not know the way. You see a hundred people with scarves going in the same direction and follow them. You arrive late, never first, and when they turn round, you notice it only after a while. But on long roads you get there without a map. This is *trend following*.

> Where the picture stops being true: fish do not become shy because many people read the same book about fishing. Prices do: a rule that everybody knows moves the price before you have cast.`,
      check: R`?? Rule A: 70% hits, wins 0.5, loses 1.5. Rule B: 35% hits, wins 3, loses 1.2. Which one?
- A
+ B
= A: 0.35 − 0.45 = −0.10. B: 1.05 − 0.78 = +0.27. A feels better and is worse.
??
?? A stock falls by 8% in a day without news. What does experience say about the next few days?
+ Rather a small recovery
- Rather a further fall
= Somebody sold hastily. But without news one should first be sure that there really is none.
??
?? A backtest shows 25% a year with 200 parameters. You …
- invest
+ throw it away
= With 200 screws one can adapt to any past.
??`,
      traps: R`A good rule is usually right :: Trend followers are wrong in 60% of cases. What counts is the size of gains and losses.
Charts predict the future :: They show what people are doing. Sometimes this continues.
What has worked for 50 years continues :: Maybe, if there is a reason. When everyone knows it, it usually becomes smaller.`,
      try: R`Hits 42%, gain 2.0%, loss 1.1%, costs 0.15%, 30 trades a year. (a) Per trade? (b) Per year? (c) With twice the costs?
++ Solution
1. $0.84-0.638-0.15=+0.05\%$.
2. about +1.6%.
3. $-0.098\%$ per trade: −2.9% a year. The strategy exists only for whoever trades cheaply.
++`,
      sum: R`1. A rule may be wrong more often than right if gains are larger than losses.
2. Moving averages predict nothing, they follow, and earn only with long movements.
3. Trends arise because information, large orders and institutions are slow.
4. Prices tend to swing back over days and years and to continue over months.
5. Whoever tests many rules will find one that worked by chance, so the reason comes first.`,
      viz: { teFish: root => (() => { const E = v => v.p / 100 * v.w - (1 - v.p / 100) * v.l; Z.bars(root, { title: 'One hundred casts', note: 'Everything in % of the capital used per trade, added up over 100 trades.', signed: true, max: 75, sliders: [['p', 'A fish on the hook', 10, 80, 1, 38, v => f(0)(v) + '%'], ['w', 'Weight of a fish', .2, 4, .1, 1.3, f(1)], ['l', 'Price of a worm', .1, 2, .1, .6, f(1)], ['k', 'Licence per cast', 0, .4, .01, .1, f(2)]],
        rows: v => [['Fish', v.p * v.w, '+' + f(1)(v.p * v.w), C.ok], ['Worms', -(100 - v.p) * v.l, f(1)(-(100 - v.p) * v.l), C.bad], ['Licences', -100 * v.k, f(1)(-100 * v.k), C.hot], ['In the bucket', 100 * (E(v) - v.k), sg(1)(100 * (E(v) - v.k)), C.water]],
        out: v => `<span>Per cast: ${sg(2)(E(v))} before and <b>${sg(2)(E(v) - v.k)}</b> after costs.</span>` }); })(), alTrend: root => { const p = t => 100 + (t < 6 ? 5 * Math.sin(t * 2.1) : t < 16 ? 5 * Math.sin(12.6) + 5.2 * (t - 6) + 1.5 * Math.sin(t * 2) : 52 - 7 * (t - 16) + 2 * Math.sin(t * 2)); const ma = t => { let s = 0, n = 0; for (let u = Math.max(0, t - 4); u <= t + 1e-9; u += .1) { s += p(u); n++; } return s / n; }; G(root, 'Late in, late out', 'Schematic: price over two years', { x: [0, 22, 'Months'], y: [85, 160, 'Price'], zero: false }, [
        ['Price', p, 'The price', 'First a zigzag, then a long rise, then a fall.'],
        ['Average of four months', ma, 'The signal', 'In the zigzag the price crosses the line again and again: many small losses. In month seven it stays above it, until month seventeen. One misses the beginning and the end and still earns the long middle.']]); } }
    },
  });
})();
