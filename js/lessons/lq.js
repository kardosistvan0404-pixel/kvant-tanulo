/* Vezetett leckék a bankok, biztosítók és a likviditás alapjai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  KT.lessons('lq', {
    banks: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A bank is completely healthy. Someone spreads the **false** rumour that it is in difficulties. You *know* that it is false. **Should you withdraw your money all the same? Astonishingly: perhaps yes. Why? And how can the state prevent it, without spending a cent?**`,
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
      viz: { lqRun: root => W(root, 'Who still gets something?', '100 savers, emergency sale at 60%', [
        ['An ordinary day', 'Five come, five deposit. Nobody notices anything.', 'Withdrawals', '5', 5],
        ['Cash used up', 'After ten customers the cash is gone. Now loans are sold, at 60%.', 'After customer', '10', 10],
        ['The money is all gone', 'Customer number 64 is still paid.', 'After customer', '64', 64],
        ['And the rest', '36 receive nothing. They were not stupid. They trusted.', 'Empty-handed', '36', 36],
        ['With insurance', 'Nobody has a reason to queue. So nobody does.', 'Withdrawals', '5', 5]]) }
    },
    insurance: {
      before: R`- Expected value and standard deviation: [moments](@quant:moments).`,
      ask: R`In a village of **1,000** houses one burns down each year. Damage 300,000. If everybody pays **300**, that covers it exactly. Would you found this insurance company? **You would be bankrupt in one year out of four. And even if you have a million customers, two sorts of people can still ruin you. Which?**`,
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
      viz: { lqLaw: root => { const f = (m, s) => x => Math.exp(-((x - m) ** 2) / 2 / s / s); G(root, 'Damage compared with the average', 'How the result concentrates (peak = 1)', { x: [0, 200, 'Damage in % of the expected damage'], y: [0, 1.05, 'Relative frequency'], vline: 110 }, [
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
      viz: { lqSell: root => { const f = T => Math.sqrt((1 + T) * (1 + 2 * T) / 6 / T); G(root, 'Sell in how many days?', '50 million, 1 million shares; thousand', { x: [1, 15, 'Days'], y: [0, 2500, 'Thousand'], vline: 3 }, [
        ['Impact (certain)', T => 50000 * .02 * Math.sqrt(.5 / T), 'Your own footprint', '707,000 in one day, 316,000 over five.'],
        ['Price risk (uncertain)', T => 50000 * .02 * f(T), 'What may happen meanwhile', '1 million in one day, 1.5 over five. Up or down!'],
        ['Impact + 0.3 × risk', T => 50000 * .02 * Math.sqrt(.5 / T) + .3 * 50000 * .02 * f(T), 'Somebody moderately cautious', 'A flat bottom around four to six days. A nervous person (weight 1) would have sold everything within two.']]); } }
    },
    manage: {
      before: R`- What a bank does: [banks](@lq:banks).`,
      ask: R`A restaurant owner buys fresh fish every morning. Too little: angry guests. Too much: it is thrown away. A bank's money manager has the same task with cash. On average **50** are needed. **Why does she keep not 50 in store, but 67, and during a crisis almost 100? And how do you calculate that?**`,
      sym: R`z | Safety factor | Number of standard deviations above the average.`,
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
      viz: { lqFish: root => { const N = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }, c = u => q => { const z = (q - 50) / 20, L = 20 * (.3989423 * Math.exp(-z * z / 2) - z * (1 - N(z))); return .02 * q + u * L; }; G(root, 'Cost of the store', 'Need 50 ± 20', { x: [20, 130, 'Cash in store'], y: [0, 8, 'Cost'], vline: 67 }, [
        ['Too much', q => .02 * q, 'The surplus', 'Every additional euro costs 2 cents.'],
        ['All, shortage 10%', c(.1), 'A shortage is unpleasant', 'Lowest at 67.'],
        ['All, shortage 200%', q => Math.min(8, c(2)(q)), 'A shortage is the end', 'Lowest at 97. And look how steeply it rises to the left: here a mistake downwards is far worse than one upwards.']]); } }
    },
    stress: {
      before: R`- How much is needed: [managing liquidity](@lq:manage).`,
      ask: R`A bank run: **20** leave on the first day, then a little less each day. The reserve is **80**. The bank survives **7 days**. With 10 more in reserve it would be **10 days**. With a *different kind of customers* it would be **for ever**. **How come?**`,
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
      viz: { lqSurv: root => G(root, 'How long does the reserve last?', 'What is left', { x: [0, 20, 'Day'], y: [-25, 95, 'Reserve'], vline: 7.2 }, [
        ['Reserve 80', d => 80 - 100 * (1 - .8 ** d), 'As it is', 'Empty after 7 days.'],
        ['Reserve 90', d => 90 - 100 * (1 - .8 ** d), 'More reserve', 'Empty after 10 days. Three days more to find a buyer.'],
        ['Loyal customers', d => 80 - 60 * (1 - .8 ** d), 'Other customers', 'Never falls below 20. The run dies out by itself.']]) }
    },
    funding: {
      before: R`- What a bank does: [banks](@lq:banks).`,
      ask: R`A bank can offer savers 2.0%, 2.5%, 3.0% or 3.5%. The higher the rate, the more money comes. It lends at **5%**. **Which rate brings the greatest profit? "3.5% is still far below 5%" is the most expensive sentence of the lesson.**`,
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
      viz: { lqRate: root => { const D = r => 100 + 190 * (r - 2) * (1 - (r - 2) / 1.5 * .5) * .9; const d = r => { const p = [[2, 100], [2.5, 140], [3, 170], [3.5, 190]]; for (let i = 1; i < 4; i++) if (r <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (r - p[i - 1][0]) / .5; return 190; }; G(root, 'Profit for each deposit rate', 'Lending at 5% or 6%', { x: [2, 3.5, 'Rate paid to savers, %'], y: [2.5, 5.5, 'Profit'], zero: false, vline: 2.5 }, [
        ['Lending at 5%', r => d(r) * (5 - r) / 100, 'Our bank', 'Best at 2.5%. Afterwards more money and less profit.'],
        ['Lending at 6%', r => d(r) * (6 - r) / 100, 'When lending earns more', 'Now 3.0% is best. So banks raise savings rates when loans become dearer, though only partly.']]); } }
    },
    ltp: {
      before: R`- What money costs: [funding](@lq:funding).`,
      ask: R`Branch A collects **100** at 1% interest. Department B lends the **100** at 5%. The bank earns **4**. Both departments claim: "**The 4 are ours!**" **Who earned how much? And why did the wrong answer to this question help to cause the crisis of 2008?**`,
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
      viz: { lqLtp: root => W(root, 'Who earned the 4%?', 'Per 100 of business', [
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
      viz: { lqAlm: root => G(root, 'The same bank, two pairs of glasses', 'Own capital 10', { x: [-3, 3, 'Change of rates, percentage points'], y: [-14, 14, 'Change'], vline: 2 }, [
        ['Income next year', x => -.5 * x, 'First pair', '−1.0 at +2%. It looks harmless.'],
        ['Income, realistically', x => .2 * x - .3 * x - .16 * x, 'With savers who react slowly', '−0.5.'],
        ['Value', x => -4.1 * x, 'Second pair', '−8.2 at +2%. From +2.4% onwards the capital is gone.'],
        ['Value with swap', () => 0, 'Hedged', 'A swap of 91 turns the line until it is flat. The gains if rates fall have gone as well.']]) }
    },
    funds: {
      before: R`- Bank run: [banks](@lq:banks).`,
      ask: R`A fund promises: "You can get out **any day**." 60% of its bonds can be sold quickly only at a **10%** discount. **70 out of 100** investors leave. Nothing bad has happened, no bond has defaulted. **The 30 who stayed have lost 11%. Why did nobody say that loyalty costs money?**`,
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
      viz: { lqFund: root => W(root, 'What is a share worth?', 'And how much of the fund is easy to sell?', [
        ['At the start', '40% easy to sell.', '100 investors', '100', 100],
        ['30 have left', 'Price unchanged. But only 14% is still easy to sell. Nobody writes this in the report.', '70 investors', '100', 100],
        ['Another 40 have left', 'They received 100 each. The bill for the emergency sale has remained here.', '30 investors', '88.9', 89],
        ['If the 30 want out too', 'Everything left can be sold only at 90%.', '30 investors', '80', 80],
        ['With swing pricing', 'The 40 would have received 91.70, and those who stay would still have 100.', '30 investors', '100', 100]]) }
    },
  });
})();
