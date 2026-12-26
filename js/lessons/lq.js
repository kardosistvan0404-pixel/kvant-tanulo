/* Vezetett leckék a bankok, biztosítók és a likviditás alapjai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('lq', {
    banks: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A bank is completely healthy. Someone spreads the **false** rumour that it is in difficulties. You *know* that it is false. **Should you withdraw your money all the same? Astonishingly: perhaps yes. Why? And how can the state prevent it, without spending a cent?**`,
      like: R`**The cinema and the shout.** You are in the cinema, everyone is comfortable. Someone shouts "fire!" You *know* that there is no fire, you have just looked. So do you stay seated? The question is not whether there is a fire. It is: **will the others run?** If two hundred people push through one door, then it is better to be at the front, even if there is no fire at all.

<viz bkCin>`,
      steps: R`### Step 1. The trick
You deposit 1,000 and may withdraw it tomorrow. Someone else borrows 1,000 for 20 years. The bank makes both possible *with the same money*, because not everybody comes at once. This is **maturity transformation**: savers remain flexible, borrowers can plan.

Our bank: 100 savers with 1,000 each. 10,000 in cash, 90,000 lent. In a year each saver gets 1,050.

### Step 2. And if everybody comes?
The bank has to sell its loans. In a hurry it gets only 60% for them.
%% How far does it go?
10{,}000+60\%\cdot90{,}000=64{,}000 || Enough for the first **64**. The other 36 receive **nothing**.
%%

### Step 3. Now decide
| | The others stay | The others run |
|---|---|---|
| **You stay** | 1,050 | 0 |
| **You run** | 1,000 | 1,000 (if you are quick), otherwise 0 |

If you believe that the others will stay: stay. If you believe that they will run: **run as well.** Whether the rumour is *true* does not appear in the table at all! It is enough that you believe that the others believe it.

> Two equilibria: all stay calm, or all run. A healthy bank can be killed by the mere expectation of its collapse. (Diamond and Dybvig, Nobel Prize 2022)

<viz lqRun>

### Step 4. The answer that costs nothing
The state promises: "Everyone gets their 1,000 back in any case." Now in the right-hand column of the table it also says 1,000 for "stay". There is no longer any reason to run. *So nobody runs. So the promise need never be kept.* This is **deposit insurance** (in the EU 100,000 euros per customer and bank).

### Step 5. The side effect
Previously savers looked closely: what is the bank doing with my money? Now they do not care. The guard dog has been put to sleep, and the bank may be tempted to take greater risks (**moral hazard**). So the state itself must watch: *insurance and supervision belong together like accelerator and brake.* And demand [own capital](@orisk:basel).

### Step 6. A bank on half a page
| Has | | Owes | |
|---|---|---|---|
| Cash | 10 | Deposits | 75 |
| Loans | 70 | Other debts | 17 |
| Bonds | 20 | **Own capital** | **8** |

Four risks can be seen at once: loans are not repaid ([credit](@credit:basics)), rates rise ([interest rates](@lq:alm)), money runs away ([liquidity](@lq:liqrisk)), something goes wrong ([operational](@orisk:oprisk)). And the cushion is thin: if assets lose 8%, it is over.

### Step 7. The other kind of bank
An **investment bank** does not lend savings, it *organises*: brings companies to the stock exchange, places bonds, advises on takeovers, trades. If both are under one roof: practical, and full of conflicts. Does it recommend the share because it is good, or because it has to sell it? The USA therefore separated the two from 1933 to 1999.`,
      map: R`| In the cinema | Bank | Our number |
|---|---|---|
| Seats for everyone, one narrow door | maturity transformation | 10,000 cash, 90,000 lent |
| Pushing through the door | sale in a hurry | 60% |
| So many get out | first in the queue | $10{,}000+60\%\cdot90{,}000=64{,}000$ |
| Staying seated while others run | the worst seat | 0 |
| "There is a door behind every seat" | deposit insurance | nobody runs |

**The library with ten copies.** A thousand readers have a card for the same book. There are ten copies. For fifty years nobody notices, because never more than six want to read it on the same day. The bank lives from exactly this: *not everybody comes at once*. Until it is in the newspaper that somebody could come away empty-handed.

> Where the picture stops being true: in the cinema you can see whether there is smoke. In a bank not even the bank itself always knows.`,
      check: R`?? What must be true for a bank run to be rational for you?
- The bank is bad
+ You expect the others to run
= The truth of the rumour does not matter.
??
?? Selling loans in a hurry brings 90% instead of 60%. How many can be paid?
+ 91
- 64
= 10 + 81. The easier the assets are to sell, the less reason to run.
??
?? Why is unlimited insurance not a good idea?
- It is too expensive
+ Nobody would watch the bank any more, not even large investors
= That is why there is an upper limit.
??`,
      traps: R`The bank keeps my money in its vault :: It has lent it. You have a claim on the bank.
Only bad banks are subject to runs :: Bad ones more easily, but good ones too.
Deposit insurance costs a lot :: If it is credible, almost nothing. If it is not, everything.`,
      try: R`200 savers with 500 each. 15% cash, rest in loans, emergency sale at 70%. (a) How many can be paid? (b) At what price of the loans would nobody have to run?
++ Solution
1. $15{,}000+59{,}500=74{,}500$: 149.
2. At 100%.
++`,
      sum: R`1. Banks turn deposits that can be withdrawn at any time into long-term loans, which works as long as not all come at once.
2. Because emergency sales bring losses, in a run only the first are paid.
3. So it is rational to run if one expects others to run, even from a healthy bank.
4. Credible deposit insurance removes the reason for running and is therefore hardly ever used.
5. It puts the savers' vigilance to sleep, so supervision and capital rules have to replace it.`,
      viz: { bkCin: root => Z.crowd(root, { title: 'One hundred savers', note: 'Cash 10,000, loans 90,000. In a hurry the loans bring only a part. Everyone wants 1,000.', sliders: [['r', 'Run to the door', 0, 100, 1, 100, f(0)], ['q', 'Loans sold in a hurry bring', 30, 100, 5, 60, v => f(0)(v) + '%'], ['g', 'The state guarantees', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no']],
        groups: v => { const r = v.g > .5 ? 0 : v.r, can = Math.floor((10000 + 90000 * v.q / 100) / 1000), paid = Math.min(r, can), sold = Math.max(0, r * 1000 - 10000) / (v.q / 100), left = 90000 - sold, stay = 100 - r; return r > can ? [['Out in time: 1,000', paid, C.ok], ['Get nothing', 100 - paid, C.bad]] : [['Out: 1,000', r, C.ok], ['Remained seated', stay, C.water]]; },
        out: v => { if (v.g > .5) return '<span><b>Nobody runs.</b> If the money is safe in any case, it does not matter what the others do. And because nobody runs, the guarantee costs nothing.</span>'; const can = Math.floor(10 + 90 * v.q / 100), sold = Math.max(0, v.r - 10) / (v.q / 100); return `<span>There is enough for the first <b>${can}</b>. ${v.r > can ? 'Whoever remained seated calmly gets nothing.' : v.r <= 10 ? 'Enough cash: an ordinary Tuesday.' : `For those who stay ${f(0)(Math.max(0, 90 - sold))} of loans remain, for ${f(0)(100 - v.r)} people.`}</span>`; } }), lqRun: root => W(root, 'Who still gets something?', '100 savers, emergency sale at 60%', [
        ['An ordinary day', 'Five come, five deposit. Nobody notices anything.', 'Withdrawals', '5', 5],
        ['Cash used up', 'After ten customers the cash is gone. Now loans are sold, at 60%.', 'After customer', '10', 10],
        ['The money is all gone', 'Customer number 64 is still paid.', 'After customer', '64', 64],
        ['And the rest', '36 receive nothing. They were not stupid. They trusted.', 'Empty-handed', '36', 36],
        ['With insurance', 'Nobody has a reason to queue. So nobody does.', 'Withdrawals', '5', 5]]) }
    },
    insurance: {
      before: R`- Expected value and standard deviation: [moments](@quant:moments).`,
      ask: R`In a village of **1,000** houses one burns down each year. Damage 300,000. If everybody pays **300**, that covers it exactly. Would you found this insurance company? **You would be bankrupt in one year out of four. And even if you have a million customers, two sorts of people can still ruin you. Which?**`,
      like: R`**A thousand people under one large umbrella.** Alone you need 300,000 in savings, in case your house burns down. Together each puts 300 in the hat. Wonderful, as long as *one* house burns. But chance does not keep to averages: in one year out of four there are two or more. **It is not the average that ruins small hats, but the fluctuation.** A million people under the umbrella do not have less fire. They have a *calmer* number of fires.

<viz lqHat>`,
      steps: R`### Step 1. The magic
%% A catastrophe becomes a small bill
\frac{1}{1{,}000}\cdot300{,}000=300 || Expected damage per house. The **fair premium**.
%%
The danger is just as great as before. But for the family ruin has become 300 a year.

### Step 2. The problem of the small village
On average one house. In fact: none in 37% of years, one in 37%, **two or more in 26%**. With two you need 600,000 and have 300,000.

### Step 3. The law of large numbers
%% Fluctuation compared with the average
1{,}000\text{ houses: }1\pm1\;\Rightarrow\;100\% ||
100{,}000\text{ houses: }100\pm10\;\Rightarrow\;10\% ||
1{,}000{,}000\text{ houses: }1{,}000\pm32\;\Rightarrow\;3\% || A premium of 330 is now sufficient in nearly every year.
%%
Condition: the fires are **independent**. In an earthquake all burn at once, and a million customers are no better than one.

<viz lqLaw>

### Step 4. Enemy one: they know more than you
Health insurance. A third are healthy (cost 100), a third average (300), a third ill (800). You cannot tell them apart. Average premium 400.
%% What happens then?
400 || The healthy think: "too expensive for me" and leave.
\frac{300+800}{2}=550 || New average. Now the average ones leave.
800 || Only the ill remain. The market is dead, though everybody would have liked to be insured.
%%
**Adverse selection.** Remedies: examination, or *everybody must* join.

### Step 5. Enemy two: they behave differently
Whoever is insured no longer locks the bicycle. **Moral hazard.** Remedies: a deductible, a no-claims bonus. The customer must feel a little of the pain.

### Step 6. Two businesses with one name
| | Life | Property |
|---|---|---|
| Contract | 30 years | 1 year |
| Uncertain | **interest rates**: a guarantee of 4% from 1995 hurt for 20 years | storms |
| How do you check? | mortality table | **combined ratio** |

%% Combined ratio
\frac{\text{damage }68+\text{costs }30}{\text{premiums }100}=98\% || Below 100%: money is made from insurance itself. In addition the premiums earn interest until the damage has to be paid.
%%
And the insurers have an insurer: "We bear the first 50 million, you the next 200" (**reinsurance**).

### Step 7. The risk of living too long
A pension fund is afraid that people will live *longer*. A life insurer, that they will die *sooner*. Whoever offers both is partly protected. Pensions: who bears the risk?
- **Defined benefit**: the company promises 2,000 a month. *Its* risk.
- **Defined contribution**: it pays in 200 a month. What becomes of it is *yours*. More in [pensions](@fsa:pensions).`,
      map: R`| Under the umbrella | Insurance | Our number |
|---|---|---|
| Coin in the hat | fair premium | $\frac{1}{1{,}000}\cdot300{,}000=300$ |
| Two houses in one year | fluctuation | 26% of all years |
| Larger hat | law of large numbers | ±100%, ±10%, ±3% |
| A little more in the hat | safety loading | 330 instead of 300 |
| All live in the same street | earthquake: not independent | size no longer helps |

**The buffet for one price.** "Eat as much as you like: 20." The first week everybody comes. The second week only those with a large appetite. The landlord raises the price to 30, and now only the *very* hungry come. In the end there is one wrestler sitting there. This is how insurers go under who cannot tell the healthy from the ill (*adverse selection*).

> Where the picture stops being true: the umbrella does not make the rain worse. Whoever is insured, however, sometimes leaves the candle burning.`,
      check: R`?? Why is a pandemic hardly insurable?
- It is too rare
+ It hits everyone at the same time
= Without independence large numbers do not help.
??
?? A deductible of 500 is meant above all to …
+ keep the customer careful, and avoid tiny claims
- save the insurer 500
= It works against moral hazard.
??
?? Combined ratio 104%, investment income 7% of premiums. Profit?
+ About 3%
- Loss
= The insurance loses 4, the investments bring 7.
??`,
      traps: R`Insurance reduces the damage :: It distributes it. The house still burns.
More customers are always better :: Only if they are independent of each other. A thousand houses on the same river are one house.
The insured are cheating :: Most of them do not. A small change of behaviour is enough.`,
      try: R`10,000 cars, 5% have an accident costing 4,000. (a) Fair premium? (b) Fluctuation of the number (√ of n·p·(1−p))? (c) Premium for two standard deviations of safety?
++ Solution
1. 200.
2. 21.8 of 500.
3. $543.6\cdot4{,}000/10{,}000=217$.
++`,
      sum: R`1. Insurance turns an unlikely ruin into a certain small expense.
2. The larger the number of independent cases, the more reliable the average, and the smaller the safety margin.
3. Adverse selection drives good customers away if the price is calculated for the average.
4. Moral hazard changes behaviour, and deductibles work against it.
5. Life insurers suffer mainly from interest rates, property insurers from fluctuating claims, pension funds from long lives.`,
      viz: { lqHat: root => (() => Z.base(root, { title: 'The hat over thirty years', note: 'Each bar is one year: houses that burn compared with what was expected.', sliders: [['n', 'Houses, thousand', 0, 3, 1, 0, v => ['1', '10', '100', '1,000'][Math.round(v)]], ['s', 'Everyone pays on top', 0, 100, 5, 0, v => f(0)(v) + '%'], ['q', 'Earthquake street', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no']],
        draw(v, W) { const m = 10 ** Math.round(v.n), r = KTPlot.rng(21), h = 214, n = 30, bw = (W - 24) / n, y = z => 186 - 160 * Math.min(z, 3.4) / 3.4, lim = 1 + v.s / 100; let q = '', bad = 0;
          const pois = l => { if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * KTPlot.normal(r))); let k = 0, p = Math.exp(-l), s = p; const u = r(); while (u > s && k < 200) { k++; p *= l / k; s += p; } return k; };
          for (let i = 0; i < n; i++) { let z = pois(m) / m; if (v.q > .5) z = [7, 19].includes(i) ? 3.4 : z * .77; const b = z > lim + 1e-9; if (b) bad++; q += Z.B(12 + i * bw + 1.5, y(z), bw - 3, 186 - y(z), b ? C.bad : C.water, .85, 2); }
          q += Z.L(12, 186, W - 12, 186, C.soft, 1.5) + Z.L(12, y(lim), W - 12, y(lim), C.hot, 2, '6 5') + Z.T(W - 12, y(lim) - 7, 'in the hat', { a: 'end', c: C.hot, s: 12 }) + Z.T(12, 206, 'thirty years', { a: 'start', c: C.soft });
          return { svg: q, h, out: `<span>Not enough in the hat in <b>${bad}</b> of 30 years. ${v.q > .5 ? 'If all houses stand on the same fault line, their number does not help at all.' : m >= 1000 ? 'So calm that a small surcharge is sufficient.' : m === 1 ? 'Chance rules here.' : 'Already calmer.'}</span>` }; } }))(), lqLaw: root => { const f = (m, s) => x => Math.exp(-((x - m) ** 2) / 2 / s / s); G(root, 'Damage compared with the average', 'How the result concentrates (peak = 1)', { x: [0, 200, 'Damage in % of the expected damage'], y: [0, 1.05, 'Relative frequency'], vline: 110 }, [
        ['1,000 houses', f(100, 100), 'The village', 'Anything between nothing and double is quite normal. A premium 10% above the average (dashed) helps hardly at all.'],
        ['100,000 houses', f(100, 10), 'The town', 'Now 10% on top is enough in five years out of six.'],
        ['1,000,000 houses', f(100, 3.2), 'The country', 'With 10% on top practically nothing can happen.']]); } }
    },
    liqrisk: {
      before: R`- What a share costs to trade: [markets](@equity:markets).`,
      ask: R`You own a house worth **300,000**. Your neighbour owns shares worth **300,000**. Both of you need the money **by tonight**. The neighbour gets 299,900. You get perhaps 200,000. **Were you as rich as he was? And why do both become poor on the same day in a crisis?**`,
      sym: R`Q | Quantity | What you want to sell.
V | Daily volume | What is traded on an ordinary day.
\sigma | Daily volatility | Fluctuation in one day.`,
      like: R`**The last bus.** At half past eleven at night it does not matter how beautiful your car is that is standing in the garage at home. You need *two euros in coins*. The house for 300,000 is the beautiful car. Your neighbour's shares are the coins. **Wealth answers "how much?", liquidity answers "by when?"**

And whoever tries to push a large thing through a small door in a hurry leaves paint on the frame:

<viz lrDoor>`,
      steps: R`### Step 1. Two meanings of one word
| | Affects | Question |
|---|---|---|
| **Market liquidity** | the *thing* | what will I get for it if I sell *now*? |
| **Funding liquidity** | *you* | can I pay my bill today? |

### Step 2. What does selling cost? Three stages
A fund wants to sell 1 million shares at 50 (50 million). On an ordinary day 2 million are traded.
%% First: the spread
\frac{0.10}{2}\cdot1\text{ million}=50{,}000 || Half the difference between buying and selling price. 0.1%: nothing.
%%
%% Second: you push the price yourself
\sigma\sqrt{\frac{Q}{V}}=2\%\cdot\sqrt{\tfrac12}=1.4\%=700{,}000 || Rule of thumb from many studies: the effect grows with the *root* of the share of daily volume.
%%
Third: **nobody is there.** Then there is no formula any more. The first is found in every risk report. The other two are what kills.

### Step 3. Slowly, then?
%% 200,000 a day for five days
2\%\cdot\sqrt{0.1}=0.63\%=316{,}000 || Impact less than half.
2\%\cdot1.48\cdot50\text{ million}\approx1.5\text{ million} || But the price may move by this much in the meantime, in either direction.
%%
Quick is *certainly expensive*, slow is *perhaps expensive*. The more nervous the market and the more cautious you are, the faster you sell, and begin with the largest portion.

<viz lqSell>

### Step 4. Why both strike at once
A fund has bought with borrowed money. Prices fall a little → the lender wants more security → the fund sells → prices fall further → the lender becomes even more nervous. **Funding becomes a market problem, and the market a funding problem.** With figures: [leverage](@liq:lever).

> Liquidity is not a property like colour. It disappears exactly when you need it.

### Step 5. The black hole
Markets need people who *buy* when others sell. If all have the same rules ("sell when it falls by 5%", VaR limits), no one is left for the other side. Then it falls **because it falls**. In October 1987 programs that were meant to insure portfolios sold on every fall: −23% in one day.

### Step 6. Measure it
- *Things*: spread, share of daily volume, days until everything has been sold.
- *You*: what is due and when, from whom does the money come, can it be refused?
- *Both together*: risk plus cost of selling. A portfolio with the same VaR can be harmless or deadly.

### Step 7. Protect yourself
Match the term of the money to that of the things. Do not be more than a small part of any market. Look for assets which *others* do not own on borrowed money. And keep some cash, even if it earns nothing: *it is an option to buy when everybody else has to sell.*`,
      map: R`| At the bus stop | Liquidity | Our number |
|---|---|---|
| "What will I get for the car tonight?" | market liquidity | 200,000 of 300,000 |
| "Do I have two euros?" | funding liquidity | tonight |
| Money changer's fee | spread | 50,000 |
| Paint on the door frame | $\sigma\sqrt{\frac{Q}{V}}$ | 700,000 |
| Carrying it out in parts | five days | 316,000, plus the fear |

**Everyone wants to sell their umbrella.** While it is raining, an umbrella is worth 20 and everybody would like to have one. When does everyone want to sell? When the sun is shining, and then nobody buys. In a crisis both kinds of liquidity disappear at once: you need money *because* everyone needs money, and precisely for that reason nobody buys your things.

> Where the picture stops being true: a door is always the same width. In markets the door becomes narrower as soon as many people walk towards it.`,
      check: R`?? A share is worth 100, spread 2. What do you lose if you buy and sell at once?
- 1
+ 2
= Half when buying, half when selling.
??
?? You sell four times as much on the same day. Impact in %?
- Four times
+ Twice
= The square root. In money, however, eight times: four times the amount, twice the per cent.
??
?? Everybody praises a market as extremely liquid. What do you ask?
+ Liquid on which day, and who buys if all of them sell?
- Nothing
= Liquidity on good days is no proof.
??`,
      traps: R`Liquidity is a property of the asset :: Also of the day, the quantity, and who else is selling.
The last price is what my position is worth :: For one share. Not for a million.
Whoever is solvent is liquid :: The house is worth 300,000, and tonight you cannot pay your bill.`,
      try: R`Position 20 million, volatility 3%, 25% of daily volume, spread 0.4%. (a) Cost of the spread? (b) Impact when selling in one day? (c) Over four days?
++ Solution
1. 40,000.
2. $3\%\cdot0.5=1.5\%$: 300,000.
3. $3\%\cdot0.25=0.75\%$: 150,000, plus the uncertainty.
++`,
      sum: R`1. Market liquidity concerns what you get for a thing now, funding liquidity whether you can pay today.
2. Selling costs the spread, your own impact on the price, and in the worst case there is no buyer.
3. Quick selling is certainly expensive, slow selling uncertain, and the best way lies in between.
4. The two kinds of liquidity destroy each other in a spiral.
5. If all follow the same rules, nobody is left to buy.`,
      viz: { lrDoor: root => (() => Z.bars(root, { title: 'What does selling cost?', note: 'One million shares at 50. On an ordinary day two million are traded, the price fluctuates by 2% a day. Thousands.', max: 1650, sliders: [['d', 'Spread over … days', 1, 20, 1, 1, f(0)], ['v', 'Trading volume compared with usual', 10, 150, 5, 100, v => f(0)(v) + '%'], ['s', 'Spread', .02, 2, .02, .1, v => f(2)(v)]],
        rows: v => { const V = 2 * v.v / 100, q = 1 / v.d, sp = v.s / 2 * 1000, im = .02 * Math.sqrt(q / V) * 50000, D = Math.round(v.d), k = Math.sqrt(D === 1 ? 0 : (D - 1) * (2 * D - 1) / (6 * D)), wait = .02 * k * 50000; return [['Half the spread', sp, f(0)(sp), C.soft], ['Your own push on the price', im, f(0)(im), C.hot], ['Fear of waiting (one standard deviation)', wait, f(0)(wait), C.bad]]; },
        out: v => { const V = 2 * v.v / 100; return `<span>${v.d === 1 ? 'Fast: you push hard.' : 'Slow: less push, but the price can run away in the meantime.'} You are ${f(0)(100 / v.d / V)}% of all trading. ${v.v < 40 ? 'And where nobody is there any more, the formula ends.' : ''}</span>`; } }))(), lqSell: root => { const f = T => Math.sqrt((1 + T) * (1 + 2 * T) / 6 / T); G(root, 'Sell in how many days?', '50 million, 1 million shares; thousand', { x: [1, 15, 'Days'], y: [0, 2500, 'Thousand'], vline: 3 }, [
        ['Impact (certain)', T => 50000 * .02 * Math.sqrt(.5 / T), 'Your own footprint', '707,000 in one day, 316,000 over five.'],
        ['Price risk (uncertain)', T => 50000 * .02 * f(T), 'What may happen meanwhile', '1 million in one day, 1.5 over five. Up or down!'],
        ['Impact + 0.3 × risk', T => 50000 * .02 * Math.sqrt(.5 / T) + .3 * 50000 * .02 * f(T), 'Somebody moderately cautious', 'A flat bottom around four to six days. A nervous person (weight 1) would have sold everything within two.']]); } }
    },
    manage: {
      before: R`- What a bank does: [banks](@lq:banks).`,
      ask: R`A restaurant owner buys fresh fish every morning. Too little: angry guests. Too much: it is thrown away. A bank's money manager has the same task with cash. On average **50** are needed. **Why does she keep not 50 in store, but 67, and during a crisis almost 100? And how do you calculate that?**`,
      sym: R`z | Safety factor | Number of standard deviations above the average.`,
      like: R`**The baker's last loaf.** Every evening some loaves are left over or some customers go away empty-handed. A loaf that is left over costs him 2. A customer who leaves disappointed costs him 10. So he does not bake the average but *more*, namely until only every fifth evening somebody goes away empty-handed. **Two against ten: that is the entire formula.**

If every disappointed customer burns down the bakery (200), he bakes almost twice as much:

<viz mgLoaf>`,
      steps: R`### Step 1. How much will be needed?
**Arithmetic**: new deposits + repayments − withdrawals − new loans, for every day. **Experience**: more on Fridays, a lot before Christmas. **Mistrust**: what if the largest customer leaves? Result: on average 50, give or take 20 (standard deviation).

If she stores 50, it will not be enough *every second day*.

### Step 2. What does too much cost, what too little?
%% Per euro
2\% || Too much: cash earns less than loans.
10\% || Too little: borrow at short notice, sell something at a poor price.
%%

### Step 3. The best quantity
Add euro by euro. The next euro costs 2 if it is not needed, and saves 10 if it is.
%% Continue until both are equal
P(\text{it is not enough})=\frac{2}{10}=20\% || In four of five cases it is enough.
50+0.84\cdot20=67 || $z=0.84$ is the 80% point of the normal distribution.
%%

### Step 4. And when "too little" means the end?
If a shortage does not cost 10% but the *bank* (say 200%):
%% The same formula
\frac{2}{200}=1\%\;\Rightarrow\;50+2.33\cdot20=97 || Almost double the average.
%%
> The store does not depend on the average need, but on how badly a shortage hurts.

<viz lqFish>

### Step 5. From where?
| | Own store | Borrow |
|---|---|---|
| Cost | every day | only when needed |
| Works in a storm | **yes** | **no**: then others are nervous too, or *you* are the reason |

A sensible mixture: *foreseeable* need from bonds that mature on that day; *fluctuations* by borrowing; *storms* from the store.

### Step 6. Which rule comes first?
A good customer who wants a loan is not refused because of a lack of cash. The money is obtained. A refused customer takes along the salary account, the card and the children's savings.

### Step 7. What do experienced people do better?
- They **talk**: they know about the large transfer because somebody rang up. That reduces the 20 to 10, and thus the store from 97 to 73. *Information is the cheapest reserve.*
- They act early, when it is still boring.
- They look at the lowest point, not at the average.
- They distinguish "expensive" from "impossible". The first is a price, the second the end.`,
      map: R`| In the bakery | Cash management | Our number |
|---|---|---|
| Loaf left over | cost of too much | 2% |
| Disappointed customer | cost of too little | 10% |
| May happen on so many evenings | $P(\text{not enough})$ | $\frac{2}{10}=20\%$ |
| Average, and how much it varies | need | 50 ± 20 |
| Baked | reserve | $50+0.84\cdot20=67$ |
| "Then the bakery burns" | shortage costs 200% | 1%, so 97 |

**The petrol in the reserve canister.** Whoever only ever drives in the city keeps none. Whoever crosses the desert keeps so much that the boot is full. Same car, same consumption. The difference is only *what running dry would mean*.

> Where the picture stops being true: bread sales follow a bell curve. Withdrawals do too, on ordinary days. On the day that counts they do not.`,
      check: R`?? Too much costs 3, too little 12. In what share of cases should it be enough?
- 25%
+ 75%
= 3/12 is the permitted probability of a shortage.
??
?? The need becomes twice as uncertain, the average stays. The store?
- Stays the same
+ Rises
= Safety costs more, the less one knows.
??
?? Reserve by borrowing is cheaper. Why not rely on it entirely?
+ It fails exactly when it is needed
- It is forbidden
= An umbrella that is lent only in sunshine.
??`,
      traps: R`Store what is needed on average :: Then it is not enough every second day.
Idle cash is waste :: It is an insurance premium.
More data make mistrust superfluous :: The largest customer appears in no statistics on the day before leaving.`,
      try: R`Need 80 on average, standard deviation 15. Too much costs 1, too little 40. (a) Permitted shortage? (b) Store (z = 1.96)? (c) If a telephone call reduces the deviation to 8?
++ Solution
1. 2.5%.
2. $80+29.4=109$.
3. 96.
++`,
      sum: R`1. The need for liquidity is estimated with arithmetic, experience and mistrust.
2. The best store balances the cost of surplus against that of shortage.
3. The worse a shortage would be, the more is stored, far above average need.
4. Own assets work in a storm, borrowed money only in fine weather.
5. Better information replaces reserves, and good customers are never refused.`,
      viz: { mgLoaf: root => (() => Z.cloud(root, { title: 'How much bread for tomorrow?', note: 'Each dot is one possible day. To the right of the line it was not enough.', x: [-10, 130, 'cash needed on one day', [0, 25, 50, 75, 100, 125]], sliders: [['u', 'Too little costs, per cent', 3, 200, 1, 10, v => f(0)(v) + '%'], ['o', 'Too much costs, per cent', .5, 6, .1, 2, v => f(1)(v) + '%'], ['s', 'Fluctuation', 5, 30, 1, 20, f(0)]],
        dist: v => { const p = Math.min(.97, v.o / v.u); return { m: 50, s: v.s, k: 50 + v.s * KTPlot.normInv(1 - p) }; },
        out: v => { const p = Math.min(.97, v.o / v.u); return `<span>Keep in store: <b>${f(0)(50 + v.s * KTPlot.normInv(1 - p))}</b>. It will not be enough on ${f(p < .1 ? 1 : 0)(100 * p)}% of days, and that is <i>intended</i>.</span>`; } }))(), lqFish: root => { const N = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }, c = u => q => { const z = (q - 50) / 20, L = 20 * (.3989423 * Math.exp(-z * z / 2) - z * (1 - N(z))); return .02 * q + u * L; }; G(root, 'Cost of the store', 'Need 50 ± 20', { x: [20, 130, 'Cash in store'], y: [0, 8, 'Cost'], vline: 67 }, [
        ['Too much', q => .02 * q, 'The surplus', 'Every additional euro costs 2 cents.'],
        ['All, shortage 10%', c(.1), 'A shortage is unpleasant', 'Lowest at 67.'],
        ['All, shortage 200%', q => Math.min(8, c(2)(q)), 'A shortage is the end', 'Lowest at 97. And look how steeply it rises to the left: here a mistake downwards is far worse than one upwards.']]); } }
    },
    stress: {
      before: R`- How much is needed: [managing liquidity](@lq:manage).`,
      ask: R`A bank run: **20** leave on the first day, then a little less each day. The reserve is **80**. The bank survives **7 days**. With 10 more in reserve it would be **10 days**. With a *different kind of customers* it would be **for ever**. **How come?**`,
      like: R`**The snowball fight in front of your house.** On the first day twenty windows are broken, on the second sixteen, on the third thirteen. Every day 80% as many as the day before: the children lose interest. You have eighty spare panes. How long will they last? Seven days. And now the more important question: *would you rather buy ten more panes, or talk to the children on the first day?*

<viz ssSnow>`,
      steps: R`### Step 1. A bridge
A bridge is not built for everyday traffic but for a storm with a full load. The liquidity storm: customers withdraw, lenders do not renew, partners want collateral, *and* assets can be sold only at a discount. The result of the test is not "passed" but a **number of days**.

### Step 2. The run, day by day
On the first day the most nervous leave. Each day 80% as much as the day before.
%% Outflow in total
20+16+12.8+\dots=100\cdot(1-0.8^{n}) || After n days. In the end 100 will have left.
80=100\cdot(1-0.8^n)\;\Rightarrow\;n=7.2 || The **survival period**.
%%

### Step 3. Improve: which lever is stronger?
%% Lever one: more reserve
90=100\cdot(1-0.8^n)\;\Rightarrow\;n=10.3 || 10 more bring 3 days.
%%
%% Lever two: other customers
12+9.6+\dots=60\cdot(1-0.8^n)<80 || If only 12 leave on the first day, the run ends **before** the reserve is empty.
%%
> Reserves buy time. Stable funding decides whether you need it.

<viz lqSurv>

### Step 4. Who leaves?
Do not sort customers by product but by behaviour. Three questions:
1. Is the money **insured**? 2. Does the customer **read the news** and have a choice? 3. Is there a **relationship** (salary, loan, thirty years)?
| Customer | Leaves in a storm |
|---|---|
| Pensioner, insured | 3 to 5% |
| Craft business with a loan | 10 to 20% |
| Start-up with 5 million, uninsured, in a chat group with fifty others | **50% and more, in hours** |

### Step 5. Which storm?
Only us (rumour) · the whole market · both together. The third is the test that counts. In detail, with a table: [stress testing](@liq:stresst).

### Step 6. And then what?
The test produces a list. A chart with *one* line that melts over 30 days tells the board more than 200 rows. And the **contingency plan** answers four questions: From when does it apply? Who leads? What do we do, in what order? What do we say to whom? [How to write one](@liq:cfp).
A credit line that has never been tested does not exist.

### Step 7. The same thing on a small scale: during the day
Payments go out in the morning, come in in the afternoon. A bank balanced in the evening may be insolvent at noon. [Intraday](@liq:intraday).

And one trap in the calculation: the run *itself* changes the other side. Those who see the queue join it. The 80% becomes 90% or 110%, and then no reserve is enough. **So the first day matters more than all the others.**`,
      map: R`| In front of the house | Liquidity stress | Our number |
|---|---|---|
| Broken on the first day | first outflow | 20 |
| Interest wanes | each day 80% | $100\cdot(1-0.8^{n})$ |
| Spare panes | reserve | 80, lasts 7.2 days |
| Ten more panes | larger reserve | 10.3 days |
| Talking to the children | stable customers: 12 instead of 20 | for ever |

**The dyke and the tide.** Each additional sandbag gives you an hour. That is worth a lot: after an hour the tide turns, or help arrives. But only a different coast gives you peace of mind. *Reserves buy time, funding buys sleep.*

> Where the picture stops being true: children lose interest. With depositors it can also be the other way round: whoever sees broken windows throws as well, and 0.8 becomes 1.5.`,
      check: R`?? First day 10, then 90% of the previous day each time. How much leaves in total?
- 90
+ 100
= 10/(1 − 0.9).
??
?? The survival period is 40 days. Good?
- Yes
+ Only compared with a limit, and with what can be done in 40 days
= Whoever needs 60 days to sell something has too few.
??
?? Which customer is the most dangerous in a run?
+ The large, uninsured one who knows many others like themselves
- The angry pensioner
= Size, freedom of choice and a network.
??`,
      traps: R`A test forecasts the crisis :: It asks what would happen if. The crisis will be different.
More reserve is always the answer :: Often it is cheaper to have customers who stay.
In the past only 5% left :: In the past there was no app.`,
      try: R`First day 15, then 70% each time. Reserve 45. (a) Total outflow? (b) Survival? (c) With a reserve of 55?
++ Solution
1. $15/0.3=50$.
2. $1-0.7^n=0.9$: $n=6.5$ days.
3. For ever.
++`,
      sum: R`1. A liquidity stress test results in a survival period in days.
2. More reserve extends this period, while more loyal funding can end the run before the reserve is empty.
3. Customers are classified by insurance, alertness and relationship, not by product.
4. Own crisis and market crisis together are the test that counts.
5. The result must lead to decisions and to a contingency plan that has been practised.`,
      viz: { ssSnow: root => (() => { const q = .8, S = (o, n) => o * (1 - q ** n) / (1 - q); Z.base(root, { title: 'Will the reserve outlast the run?', note: 'Every day 80% as much leaves as on the day before.', sliders: [['o', 'Leave on the first day', 5, 30, 1, 20, f(0)], ['r', 'Reserve', 40, 130, 1, 80, f(0)]],
        draw(v, W) { const n = 20, h = 230, mx = 155, X = i => 14 + (W - 28) * i / n, y = z => 194 - 172 * Math.min(z, mx) / mx, end = v.o / (1 - q), t = end > v.r ? Math.log(1 - v.r * (1 - q) / v.o) / Math.log(q) : Infinity; let d = ''; for (let i = 0; i <= 100; i++) { const u = i / 5; d += `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${y(S(v.o, u)).toFixed(1)}`; }
          let s = Z.L(X(0), y(0), X(n), y(0), C.soft, 1.5) + Z.L(X(0), y(v.r), X(n), y(v.r), C.ok, 2.5) + Z.T(X(0) + 4, y(v.r) - 7, 'reserve', { a: 'start', c: C.ok, s: 12 }) + `<path d="${d}" fill="none" stroke="${C.bad}" stroke-width="3"/>` + Z.T(X(n), y(S(v.o, n)) + (S(v.o, n) > v.r ? -8 : 18), 'left so far', { a: 'end', c: C.bad, s: 12 });
          if (t < n) s += Z.L(X(t), y(0), X(t), y(v.r), C.hot, 1.5, '5 5') + `<circle cx="${X(t)}" cy="${y(v.r)}" r="7" fill="${C.hot}"/>`;
          return { svg: s + Z.T(X(0), 216, 'first day', { a: 'start', c: C.soft }) + Z.T(X(n), 216, 'day 20', { a: 'end', c: C.soft }), h, out: `<span>In the end <b>${f(0)(end)}</b> will have left. ${t === Infinity ? '<b>Survives for ever:</b> the run ends before the reserve does.' : `Empty after <b>${f(1)(t)} days</b>.`}</span>` }; } }); })(), lqSurv: root => G(root, 'How long does the reserve last?', 'What is left', { x: [0, 20, 'Day'], y: [-25, 95, 'Reserve'], vline: 7.2 }, [
        ['Reserve 80', d => 80 - 100 * (1 - .8 ** d), 'As it is', 'Empty after 7 days.'],
        ['Reserve 90', d => 90 - 100 * (1 - .8 ** d), 'More reserve', 'Empty after 10 days. Three days more to find a buyer.'],
        ['Loyal customers', d => 80 - 60 * (1 - .8 ** d), 'Other customers', 'Never falls below 20. The run dies out by itself.']]) }
    },
    funding: {
      before: R`- What a bank does: [banks](@lq:banks).`,
      ask: R`A bank can offer savers 2.0%, 2.5%, 3.0% or 3.5%. The higher the rate, the more money comes. It lends at **5%**. **Which rate brings the greatest profit? "3.5% is still far below 5%" is the most expensive sentence of the lesson.**`,
      like: R`**The market gardener who looks for pickers.** For 2.00 a hundred come. For 2.50 a hundred and forty. But then he must pay *all* of them 2.50, including those who would have come for 2.00. The forty new ones therefore cost him more than the poster says. At some point the next picker costs more than the strawberries they pick, **although every single one is still paid less than strawberries bring**.

<viz fdPick>`,
      steps: R`### Step 1. A shop that buys money
A bank buys money in order to rent it out. The cheapest raw material is what people simply *leave* in their accounts. The most expensive is what has to be obtained by outbidding others.

### Step 2. Write down everything
| Rate | Deposits | Interest paid | Income at 5% | **Profit** |
|---|---|---|---|---|
| 2.0% | 100 | 2.00 | 5.0 | 3.00 |
| **2.5%** | 140 | 3.50 | 7.0 | **3.50** |
| 3.0% | 170 | 5.10 | 8.5 | 3.40 |
| 3.5% | 190 | 6.65 | 9.5 | 2.85 |

### Step 3. Why does 3.0% no longer pay?
%% Look only at the additional money
\frac{3.50-2.00}{140-100}=3.75\%<5\% || From 2.0 to 2.5%: worth it.
\frac{5.10-3.50}{170-140}=5.33\%>5\% || From 2.5 to 3.0%: the *additional* 30 cost more than they earn.
%%
For the 140 who were already there also receive the higher rate. **Never ask "what does it cost on average?", but "what does the next euro cost?"**

<viz lqRate>

### Step 4. Why do customers accept so little?
Because other things matter: the app, the branch, trust, and because changing is a nuisance. This **inertia** is worth billions. It is not a law of nature. Since money can be moved in thirty seconds, it becomes weaker.

### Step 5. If deposits are not enough
Other banks (overnight) · bonds as security ([repo](@liq:repo)) · large certificates · commercial paper · central bank · long bonds.
Five questions before choosing: how quickly? for how long? what does it *really* cost? reliably available? permitted?

### Step 6. The trap in the word "cheap"
Overnight 4.0%, three years 4.5%. For 100 the bank saves 0.5 a year.
%% Ten years, including one bad one
10\cdot0.5=5 || Saved.
-10 || In the one year when nobody lends overnight, assets of 100 have to be sold in a hurry, 10% below value.
%%
The cheap money was dearer. *And you will notice only in the last of the ten years.*

### Step 7. What is a customer worth?
Mortgage, card, salary account, children's accounts: whoever has four products hardly ever leaves. So banks do not calculate the profit per account but **per relationship**. That is why a good mortgage customer gets a better rate, if they ask.
More: [value of loyal deposits](@liq:deposit), [internal prices](@lq:ltp).`,
      map: R`| In the strawberry field | Deposits | Our number |
|---|---|---|
| Wage on the poster | deposit rate | 2.0% to 3.5% |
| Pickers who come | deposits | 100, 140, 170, 190 |
| Wage bill | interest paid | 2.00, 3.50, 5.10 |
| Additional bill per additional picker | marginal cost | 3.75%, then 5.33% |
| What the strawberries bring | lending rate | 5% |
| Best day | greatest profit | at 2.5%: 3.50 |

**The queue at the ice cream van.** Why do people queue for *this* van although there is a cheaper one? Because their friends are standing there, because they know the ice cream man, because it is on the way. Banks live from such reasons, and lose their most expensive customers to those who have none.

> Where the picture stops being true: pickers go home in the evening. Money that came for 3.5% leaves again for 3.6%, and it will be the first to do so.`,
      check: R`?? Going from 3.0 to 3.5% brings 20 more and costs 1.55 more. Marginal cost?
- 3.5%
+ 7.75%
= 1.55/20.
??
?? Loans now earn 6%. Which rate is best?
+ 3.0%
- 2.5%
= 5.33% is now below 6%. Profit 5.1 compared with 4.9.
??
?? Which source would you use for a ten-year loan?
- Overnight, it is cheapest
+ Long bonds or loyal deposits
= The term of the money should fit.
??`,
      traps: R`The margin is what I earn minus what I pay :: On average. For decisions the margin on the *next* euro counts.
Higher rates bring loyal customers :: They bring people who react to rates. They will react again.
Overnight money is as good as any other, it is just cheaper :: It must be found again every single day.`,
      try: R`2.0%: 200; 2.4%: 250; 2.8%: 280. Lending at 4.5%. (a) Marginal costs? (b) Best rate? (c) Profits?
++ Solution
1. $(6.0-4.0)/50=4.0\%$; $(7.84-6.0)/30=6.1\%$.
2. 2.4%.
3. 5.0; 5.25; 4.76.
++`,
      sum: R`1. A bank buys money and rents it out, and cheap loyal deposits are its best raw material.
2. A higher deposit rate applies to existing customers too, so the next euro costs more than the advertised rate.
3. The best rate is where the marginal cost reaches the return on lending.
4. Customers accept low rates out of habit, and this habit is becoming weaker.
5. The apparently cheapest money is often the most expensive, because it is missing in a crisis.`,
      viz: { fdPick: root => (() => { const N = r => { const T = [[2, 100], [2.5, 140], [3, 170], [3.5, 190]]; for (let i = 1; i < 4; i++) if (r <= T[i][0] + 1e-9) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (r - T[i - 1][0]) / .5; return 190; }; Z.bars(root, { title: 'What does the next picker cost?', note: 'Money collected at this rate, lent on at the chosen rate.', max: 10, sliders: [['r', 'Rate offered to savers', 2.05, 3.5, .05, 2.5, v => f(2)(v) + '%'], ['l', 'Lent at', 3, 8, .25, 5, v => f(2)(v) + '%']],
        rows: v => { const n = N(v.r), m = N(v.r - .05), mc = (n * v.r - m * (v.r - .05)) / (n - m), P = n * (v.l - v.r) / 100; return [['On the poster', v.r, f(2)(v.r) + '%', C.water], ['The next euro really costs', mc, f(1)(mc) + '%', mc > v.l ? C.bad : C.ok], ['Profit', P, f(2)(P), C.hot]]; },
        out: v => { const n = N(v.r), m = N(v.r - .05), mc = (n * v.r - m * (v.r - .05)) / (n - m); return `<span>Money collected: ${f(0)(n)}. ${mc > v.l ? '<b>Too far:</b> each further euro reduces the profit.' : v.l - mc < .9 ? 'Practically the best point: the next steps bring almost nothing any more.' : 'Going further still pays.'}</span>`; } }); })(), lqRate: root => { const D = r => 100 + 190 * (r - 2) * (1 - (r - 2) / 1.5 * .5) * .9; const d = r => { const p = [[2, 100], [2.5, 140], [3, 170], [3.5, 190]]; for (let i = 1; i < 4; i++) if (r <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (r - p[i - 1][0]) / .5; return 190; }; G(root, 'Profit for each deposit rate', 'Lending at 5% or 6%', { x: [2, 3.5, 'Rate paid to savers, %'], y: [2.5, 5.5, 'Profit'], zero: false, vline: 2.5 }, [
        ['Lending at 5%', r => d(r) * (5 - r) / 100, 'Our bank', 'Best at 2.5%. Afterwards more money and less profit.'],
        ['Lending at 6%', r => d(r) * (6 - r) / 100, 'When lending earns more', 'Now 3.0% is best. So banks raise savings rates when loans become dearer, though only partly.']]); } }
    },
    ltp: {
      before: R`- What money costs: [funding](@lq:funding).`,
      ask: R`Branch A collects **100** at 1% interest. Department B lends the **100** at 5%. The bank earns **4**. Both departments claim: "**The 4 are ours!**" **Who earned how much? And why did the wrong answer to this question help to cause the crisis of 2008?**`,
      like: R`**The apple in the middle.** Aunt A picks apples cheaply, Uncle B bakes an expensive cake from them. In the evening there are 4 euros in the tin. "Mine!" say both. Grandmother asks: "**What do apples cost at the market?**" Three. So A has earned 2, because she got them for 1. And B has earned 2, because he sold for 5 something that cost 3. No quarrel. *Without a market price the louder one wins.*

<viz ltApple>`,
      steps: R`### Step 1. An internal bank
Put the treasury in the middle. It *buys* the money from A and *sells* it to B, at a price that could also be obtained outside: **3%**.
%% Now it can be divided
\text{A: }3\%-1\%=2 || Has collected cheaply.
\text{B: }5\%-3\%=2 || Has lent dearly.
%%
What remains to each is its *own* achievement. Without an internal price each would claim everything.

### Step 2. But one price is not enough
B lends for **five years**. A's deposits: some leave tomorrow, others stay for years. So a price *for each term*:
| Term | Price |
|---|---|
| Overnight | 3.0% |
| 1 year | 3.3% |
| 5 years | 4.1% |

%% Fairly
\text{B: }5\%-4.1\%=0.9 || Five-year money is dearer.
\text{A: }4.1\%-1\%=3.1\;\text{(loyal)},\quad3.0\%-1\%=2.0\;\text{(fleeting)} || Loyal deposits are worth more.
%%

<viz lqLtp>

### Step 3. What did traders do before 2008?
They received money at the *overnight* price, however long they needed it. A complicated bond over seven years yielded 1% above overnight.
%% Two accounts of the same deal, for 1 billion
+1\%\cdot1\text{ billion}=+10\text{ million} || In the trader's book. Bonus.
1\%-1.5\%=-0.5\%\;\Rightarrow\;-5\text{ million} || If seven-year money had been charged. *This figure appeared in no book.*
%%

### Step 4. Why did nobody notice?
Before 2007 long money cost only 0.1% more than overnight. The mistake was tiny. Then the premium rose to 3%, and the balance sheets were full of things that had *never* paid for it.
> A wrong price for ten years builds a wrong balance sheet.

### Step 5. Yesterday's price or today's?
What the bank paid for its *old* debts (average) answers the question "how were we doing?". The question is: "**is this new deal worth it?**" For that you need what money for the same term would cost *today*.

### Step 6. Fire engines
Undrawn credit lines need no money today. But the bank must hold a reserve in case everybody draws. Fire engines stand around, and cost. If this is charged to *nobody*, credit lines are given away to please customers. In March 2020 everybody drew at the same time.

### Step 7. And who sets the price?
Not those who pay or receive it. One curve for all, independent, current. Subsidies are allowed if they are visible. The details, with buffers and trading desks: [transfer pricing in depth](@liq:price).`,
      map: R`| In the kitchen | Transfer pricing | Our number |
|---|---|---|
| Market price of apples | internal price | 3% |
| Aunt A | $3\%-1\%$ | 2 |
| Uncle B | $5\%-3\%$ | 2 |
| Apples that keep for five years | price per term | 4.1% |
| Uncle B, honestly | five-year loan | $5\%-4.1\%=0.9$ |
| Grandmother | treasury | carries the difference in time |

**The holiday flat for one night.** Somebody books a flat night by night, cheaply, and promises guests a stay of seven years. "I earn 1% on it!" No, they are being paid for *not having booked*. Before 2008 there were bonuses for this.

> Where the picture stops being true: there is a market for apples every Saturday. For seven-year money in the middle of a crisis there is none, and grandmother has to estimate.`,
      check: R`?? A collects at 0.5%, B lends for one year at 4.5%, internal price 3.3%. A? B?
+ 2.8 and 1.2
- 4 and 0
= Together 4.0.
??
?? If the internal price is set too low, what grows too much?
- Deposits
+ Loans and trading
= What is cheap is used too much. Collecting deposits is not worthwhile.
??
?? The overnight price is used for ten-year loans. Who bears the risk?
+ The bank as a whole, without seeing it
- The lending department
= It appears in no result.
??`,
      traps: R`It is only internal accounting :: It decides which deals are made.
Every deposit deserves the same credit :: Loyal ones more, fleeting ones less.
A deal with a profit is a good deal :: After the *right* price for money.`,
      try: R`A collects 200 (loyal, 5 years) at 1.2%, B lends 200 for 5 years at 5.5%, C buys bonds for 100 at 3.8%, 5 years, with money from the overnight market. Prices as in step 2. (a) A, B? (b) C, honestly and as before 2008?
++ Solution
1. $200\cdot2.9\%=5.8$; $200\cdot1.4\%=2.8$.
2. −0.3 instead of +0.8.
++`,
      sum: R`1. An internal price for money divides the bank's margin between those who collect and those who lend.
2. The price depends on the term: long money is dearer, loyal deposits are better paid.
3. If long assets are charged the overnight price, a profit appears that does not exist.
4. The right price is today's for the same term, not the average of the past.
5. Reserves for possible drawings must be paid for by those who grant the lines.`,
      viz: { ltApple: root => (() => { const P = t => t <= 1 ? 3 + .3 * t : 3.3 + .2 * (t - 1); Z.bars(root, { title: 'To whom do the 4 belong?', note: 'Collected at 1%, lent at 5%. Grandmother sets the price in the middle, for each term.', signed: true, max: 4.5, sliders: [['a', 'A: her money stays for … years', 0, 5, .25, 0, f(2)], ['b', 'B: lends for … years', 0, 5, .25, 0, f(2)]],
        rows: v => { const A = P(v.a) - 1, B = 5 - P(v.b), T = P(v.b) - P(v.a); return [['A: collected cheaply', A, sg(1)(A), C.water], ['B: lent dearly', B, sg(1)(B), C.hot], ['The middle: bears the difference in time', T, sg(1)(T), Math.abs(T) > .05 ? C.bad : C.soft]]; },
        out: v => `<span>Always 4 altogether. ${v.b - v.a > .3 ? 'Now part of it belongs to the one who bears the risk that A\'s money leaves before B\'s returns. Before 2008 it was given to B as a bonus.' : 'Both need the money for equally long.'}</span>` }); })(), lqLtp: root => W(root, 'Who earned the 4%?', 'Per 100 of business', [
        ['Paid to savers', 'What the branch pays.', 'Savers', '1.0', 20],
        ['The branch', 'Loyal deposits, worth 4.1%.', 'Branch A', '3.1', 62],
        ['The lending department', '5% minus the price of five-year money.', 'Department B', '0.9', 18],
        ['Together', 'And if B had been charged overnight money: B 2.0, A 2.0. B would have lent much more, for much longer.', 'Borrower pays', '5.0', 100]]) }
    },
    alm: {
      before: R`- Duration: [bonds](@bonds:duration).
- Swaps: [interest rate swaps](@derivs:swaps).`,
      ask: R`Around 1980 **hundreds** of American savings banks collapsed. No customer had defaulted, no one had cheated. They had lent at 6% for 30 years, and savers suddenly wanted **12%**. They were killed by the **calendar**. **How do you see this in a balance sheet, in advance, with two different pairs of glasses?**`,
      sym: R`D_A | Duration of assets | Average time until the money comes back.
D_L | Duration of debts | The same for what the bank owes.
A | Assets | Market value.
L | Debts | Market value.`,
      like: R`**The man with a one-day ticket.** He has let his house for thirty years at a fixed rent, and lives himself in a hotel that sets its price *anew every day*. As long as the hotel is cheap, he is laughing. Then it doubles its price. His tenant pays punctually. His house is standing. **Nobody has cheated him. He has been killed by the calendar.**

<viz amHotel>`,
      steps: R`### Step 1. The bank
| Assets | 100 | Debts | 90 |
|---|---|---|---|
| receive a new rate within a year | 20 | receive a new rate within a year | **70** |
| duration | 5 years | duration | 1 year |
| | | own capital | 10 |

### Step 2. First pair of glasses: income over the next year
%% Repricing gap
20-70=-50 || More debts than assets receive a new rate.
-50\cdot(+2\%)=-1.0 || If rates rise by 2%, the bank earns 1.0 less. A normal year brings perhaps 1.0. **Gone.**
%%

### Step 3. But people are not contracts
Of the 70, 40 are savings. When rates rise by 2%, the bank raises them only by 0.8% (**deposit beta** of 40%).
%% More realistic
+20\cdot2\%-30\cdot2\%-40\cdot0.8\%=-0.52 || Only half as bad.
%%
Behaviour determines the result more than the contracts. The same with mortgages: people repay them early *precisely when rates have fallen*, when it is least convenient for the bank.

### Step 4. Second pair of glasses: value
%% Duration gap
D_A-\frac{L}{A}\,D_L=5-0.9\cdot1=4.1\text{ years} || Debts count with 0.9, since they are smaller.
-4.1\cdot2\%\cdot100=-8.2 || **Of the own capital of 10 only 1.8 is left**, at market value.
%%

<viz lqAlm>

### Step 5. Which pair is right?
Both. The first says: *this year hurts, but we shall survive.* The second: *all the years to come together cost us 8.2.* A bank with one-year money and ten-year loans looks harmless in the first pair if everything is only repriced in month 13. Whoever wears only one pair of glasses will be surprised.

### Step 6. What can be done?
**Change the balance sheet**: more floating-rate loans, longer deposits. Slow, and customers must want it.
**Swap**: pay fixed, receive floating. If rates rise, it gains.
%% How large?
\frac{8.2}{4.5\cdot2\%}=91 || Swap with a duration of 4.5. Now +8.2 cancels −8.2.
%%
**Or leave it, deliberately.** Maturity transformation also *earns* money. But then it is a decision with a limit, and not an accident.

### Step 7. What is a current account?
It may be withdrawn tomorrow: duration 0? Customers stay for eight years: duration 5? If you choose 5, your bank suddenly looks perfectly hedged. *It is a single assumption, and it is worth more than all other lines of the report.* In 2022 it was wrong at several banks.`,
      map: R`| Hotel guest | Bank | Our number |
|---|---|---|
| Rent, fixed for thirty years | long loans | 6% |
| Price anew every day | short deposits | suddenly 12% |
| How much is renegotiated this year | repricing gap | $20-70=-50$ |
| Bill for the coming year | income | $-50\cdot2\%=-1.0$ |
| Hotel raises the price only a little for regulars | deposit beta | 40%: −0.52 |
| House and hotel booked for differently long | duration gap | $5-0.9\cdot1=4.1$ |

**Two doctors.** One measures your temperature today, the other X-rays your bones. "No fever" does not mean "nothing broken". The first pair of glasses sees next year, the second all the years. The savings banks of 1980 had a normal temperature for a long time.

> Where the picture stops being true: the man can move out of the hotel. A bank that wants to sell its thirty-year loans on that day gets only what somebody pays who can read the calendar.`,
      check: R`?? Assets repricing 60, debts 40. Rates fall by 1%. Income?
+ −0.2
- +0.2
= Positive gap +20, times −1%.
??
?? Assets 200, duration 3; debts 180, duration 2.5. Duration gap?
- 0.5
+ 0.75
= 3 − 0.9 · 2.5.
??
?? The deposit beta turns out to be 80% instead of 40%. For rising rates this is …
+ bad: the savers cost more
- good
= The assumed cushion was not there.
??`,
      traps: R`No defaults, no loss :: The savings banks had practically no defaults.
Equal durations of assets and debts mean no risk :: Debts are smaller. The *weighted* one has to match.
Interest rate risk is to be eliminated :: It is one of the ways in which banks earn money. It has to be limited.`,
      try: R`Assets 500, duration 4; debts 460, duration 1.5; swap duration 5. Rates +1.5%. (a) Duration gap? (b) Loss? (c) Swap?
++ Solution
1. $4-0.92\cdot1.5=2.62$.
2. 19.7 of 40 in capital.
3. $19.65/(5\cdot1.5\%)=262$.
++`,
      sum: R`1. Banks lend for a long time and borrow for a short one, so rising rates hurt them.
2. The repricing gap shows the effect on next year's income, the duration gap that on value.
3. The two can contradict each other, and one needs both.
4. Customers' behaviour matters more than contracts and rests on assumptions.
5. The risk can be reduced through the balance sheet or swaps, or carried deliberately within a limit.`,
      viz: { amHotel: root => (() => Z.bars(root, { title: 'Two pairs of glasses for the same bank', note: 'Assets 100, debts 90, capital 10. In a year 20 of assets and 70 of debts receive a new rate, 40 of the 70 are savings.', signed: true, max: 14, sliders: [['d', 'Rates change by', -3, 3, .1, 2, v => sg(1)(v) + ' points'], ['b', 'Of this savers receive', 0, 100, 5, 100, v => f(0)(v) + '%'], ['a', 'Duration of the assets', 1, 8, .1, 5, v => f(1)(v) + ' years']],
        rows: v => { const n = (20 - 30 - 40 * v.b / 100) * v.d / 100, w = -(v.a - .9) * v.d / 100 * 100 / 1.0, q = x => x < 0 ? C.bad : C.ok; return [['First glasses: income next year', n, sg(2)(n), q(n)], ['Second glasses: value of the capital', w, sg(1)(w), q(w)], ['Capital afterwards', 10 + w, f(1)(10 + w), 10 + w < 0 ? C.bad : C.water]]; },
        out: v => { const g = v.a - .9; return `<span>Duration gap: <b>${f(1)(g)} years</b>. ${Math.abs(g) < .15 ? 'House and hotel are booked for equally long: no change of rates can hurt the capital.' : v.b < 60 ? 'Loyal savers soften the first number, but not the second.' : ''}</span>`; } }))(), lqAlm: root => G(root, 'The same bank, two pairs of glasses', 'Own capital 10', { x: [-3, 3, 'Change of rates, percentage points'], y: [-14, 14, 'Change'], vline: 2 }, [
        ['Income next year', x => -.5 * x, 'First pair', '−1.0 at +2%. It looks harmless.'],
        ['Income, realistically', x => .2 * x - .3 * x - .16 * x, 'With savers who react slowly', '−0.5.'],
        ['Value', x => -4.1 * x, 'Second pair', '−8.2 at +2%. From +2.4% onwards the capital is gone.'],
        ['Value with swap', () => 0, 'Hedged', 'A swap of 91 turns the line until it is flat. The gains if rates fall have gone as well.']]) }
    },
    funds: {
      before: R`- Bank run: [banks](@lq:banks).`,
      ask: R`A fund promises: "You can get out **any day**." 60% of its bonds can be sold quickly only at a **10%** discount. **70 out of 100** investors leave. Nothing bad has happened, no bond has defaulted. **The 30 who stayed have lost 11%. Why did nobody say that loyalty costs money?**`,
      like: R`**The last to pay for the round.** Ten friends in a restaurant. The bill will be shared at the end. The first leave early and put down "their share", *as of now*. Then the dessert comes, and the bill for the broken glass. **Whoever is still sitting at the table pays.** After the second evening of this kind everybody leaves early, though nobody has anything against the restaurant.

<viz fnBill>`,
      steps: R`### Step 1. The fund
100 investors with one share each at 100. Assets: 4,000 easy to sell, 6,000 awkward.

### Step 2. The first 30 leave
The fund sells what goes easily: 3,000. They receive 100 each. *Nobody has lost anything.* Remaining: 1,000 easy, 6,000 awkward, 70 investors.

The report says: "Price per share unchanged at 100." True. And yet something has changed: before, 40% was easy to sell, now **14%**.

### Step 3. The next 40 leave
%% They also receive 100 each: 4,000
1{,}000+3{,}000=4{,}000 || 1,000 from what is easy. 3,000 must come from what is awkward.
\frac{3{,}000}{0.9}=3{,}333 || So much value has to be sold for it.
6{,}000-3{,}333=2{,}667\;\Rightarrow\;\frac{2{,}667}{30}=88.9 || For the 30 who stayed: **−11%**. And everything they have left is awkward.
%%
The leavers caused the costs. The stayers paid them. **So whoever understands this leaves first.** A run without any bad news.

<viz lqFund>

### Step 4. Bank or fund?
| | Bank | Open-ended fund |
|---|---|---|
| Promise | tomorrow | tomorrow |
| Things | 20 years | hard to sell |
| Own capital | yes | **none** |
| Deposit insurance, central bank | yes | **none** |
| But | promise is fixed: 1,000 | the price may fall |

The last line is what saves the fund, *if* the price really does fall for those who leave.

### Step 5. Let the causers pay
%% Swing pricing
\frac{333}{40}=8.3\;\Rightarrow\;100-8.3=91.7 || The 40 receive 91.70. The costs of selling are borne by them.
%%
Then the remaining share is still worth 100. *Now it is no longer advantageous to be first.* No reason, no run.

### Step 6. Further tools
- **Match**: awkward things only with redemption every quarter and with notice.
- **Slow down**: a *gate* (at most 10% a day), suspension as a last resort.
- **Sort**: how much can be sold in 1 day, 7 days, 30 days, longer? And ask: what if the two largest investors leave on the same day?

### Step 7. The conflict of interest
Suspending protects the investors who stay, and ruins the manager's reputation. So the manager waits too long and sells the *best* pieces first. This is what happened to the British **Woodford** fund in 2019: with every withdrawal the share of unsaleable companies rose. Then it was closed. Investors waited for years.
So tools must be chosen *beforehand* and used according to fixed criteria. In a crisis nobody decides against their own reputation.`,
      map: R`| In the restaurant | Open-ended fund | Our number |
|---|---|---|
| "My share, as of now" | redemption at today's price | 100 |
| Cash in the kitty | easy assets | 4,000 |
| Broken glass | discount on awkward assets | 10% |
| Paid by those who stay | dilution | 88.9, that is −11% |
| Everyone pays for what they ordered | swing pricing | no more reason to run |

**The fruit bowl.** Everybody takes the strawberries first. The report says: "The bowl is still 70% full!" True. With turnips. *What counts is not how full it is but what is still in it.*

> Where the picture stops being true: friends at the table can see each other leaving. In a fund you only learn at the end of the day how many have left, and at what price.`,
      check: R`?? What is unchanged after the first 30 have left?
+ The price
- The liquidity of the fund
= Look at the composition, not only at the price.
??
?? Swing pricing mainly protects …
- those who leave
+ those who stay
= And so it removes the reason to leave.
??
?? An ETF on the same bonds. What is different?
+ Investors sell to each other on the exchange; the price may fall below the value
- Nothing
= The seller bears the discount.
??`,
      traps: R`Daily redemption makes the fund liquid :: It makes the *promise* liquid. The bonds remain what they are.
Whoever stays calm is rewarded :: In a fund without swing pricing, punished.
Suspending is a scandal :: Often it is the fairest solution. The scandal is having waited.`,
      try: R`50 investors at 200. Easy 3,000, awkward 7,000 (discount 8%). 25 leave. (a) How must be sold? (b) Price for those who stay? (c) Swing price?
++ Solution
1. 5,000 needed: 3,000 + 2,000, for which 2,174 of value.
2. $4{,}826/25=193$.
3. $200-174/25=193$.
++`,
      sum: R`1. An open-ended fund promises daily redemption although its assets often cannot be sold so quickly.
2. Whoever leaves first is paid out of what is easy to sell, and the costs of later sales are borne by those who stay.
3. That is why runs can arise without bad news.
4. With swing pricing those who leave bear the costs, and the advantage of being first disappears.
5. Because the manager has a conflict of interest, tools and criteria must be laid down beforehand.`,
      viz: { fnBill: root => (() => Z.bars(root, { title: 'What remains for those who stay?', note: '100 investors, 100 each. 40% of the assets are easy to sell, the rest only at a discount.', max: 110, sliders: [['n', 'Leave', 0, 95, 1, 70, f(0)], ['d', 'Discount on awkward assets', 0, 25, 1, 10, v => f(0)(v) + '%'], ['w', 'Leavers bear their own costs', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no']],
        rows: v => { const need = v.n * 100, hard = Math.max(0, need - 4000), c = hard / (1 - v.d / 100) - hard, own = v.w > .5, st = own ? 100 : (10000 - need - c) / (100 - v.n), lv = own && v.n ? 100 - hard * v.d / 100 / v.n : 100; return [['Those who left received', lv, f(1)(lv), C.water], ['Those who stayed have', st, f(1)(st), st < 99.5 ? C.bad : C.ok]]; },
        out: v => { const easy = Math.max(0, 4000 - v.n * 100), rest = (100 - v.n) * 100; return `<span>Easy to sell among what is left: <b>${f(0)(100 * easy / rest)}%</b>. ${v.w > .5 ? 'Now nobody has a reason to be the first (<b>swing pricing</b>).' : v.n <= 40 ? 'Nobody has lost anything yet. But look at this percentage.' : 'Loyalty costs money. So whoever understands this leaves first.'}</span>`; } }))(), lqFund: root => W(root, 'What is a share worth?', 'And how much of the fund is easy to sell?', [
        ['At the start', '40% easy to sell.', '100 investors', '100', 100],
        ['30 have left', 'Price unchanged. But only 14% is still easy to sell. Nobody writes this in the report.', '70 investors', '100', 100],
        ['Another 40 have left', 'They received 100 each. The bill for the emergency sale has remained here.', '30 investors', '88.9', 89],
        ['If the 30 want out too', 'Everything left can be sold only at 90%.', '30 investors', '80', 80],
        ['With swing pricing', 'The 40 would have received 91.70, and those who stay would still have 100.', '30 investors', '100', 100]]) }
    },
  });
})();
