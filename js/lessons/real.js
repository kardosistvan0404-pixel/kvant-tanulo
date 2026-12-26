/* Vezetett leckék a reáleszközök moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('real', {
    property: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`Two buildings, each **3.2 million**, each **160,000** a year after costs. The first is let to a tax office for **15 years**. The second to a start-up for **one**. **Why are these two completely different investments, although all the figures are the same?**`,
      like: R`**The dairy cow and the racing foal.** Both cost the same, both bring in the same this year. The cow gives milk every morning, and the dairy has signed a contract for fifteen years. The foal has just won a small race. Next year it may win again, or stand in the stable and eat. *The purchase price does not tell you which animal you have bought.* **Look at who pays the milk money, and for how long.**

And if you buy the animal on credit, every movement becomes larger for you:

<viz prCow>`,
      steps: R`### Step 1. A machine that turns space into rent
Forget your home. As an investment a building is a machine. Four questions:
1. **Who pays** the rent?
2. **For how long** is it certain?
3. What does it cost to **keep the machine running**?
4. **Who would buy it** from me?

The first building is a *bond with a brick attached*. The second is almost a *share* in the start-up. In between lies everything else.

### Step 2. Four styles
| Style | What does one buy? | Return (rough) | Comes from |
|---|---|---|---|
| **Core** | let, central, boring | 5 to 7% | rent |
| **Core-plus** | small improvements | 7 to 9% | mostly rent |
| **Value-added** | vacancy, renovation | 10 to 13% | half increase in value |
| **Opportunistic** | development, crisis | over 15% **or nothing** | increase in value |

### Step 3. Who pays when prices rise?
Costs of 68,000 rise by 10%.
- **Gross lease**: the owner pays, 6,800 less.
- **Net lease**: the tenant pays, nothing happens.
In shops part of the rent often depends on sales. Then the owner is a silent partner.

### Step 4. Debt makes a share out of it
%% 2.0 of 3.2 million borrowed at 4%
\frac{160}{3{,}200}=5.0\% || Without debt.
\frac{160-80}{1{,}200}=6.7\% || With debt, on your own 1.2 million.
\frac{-320+80}{1{,}200}=-20\% || If the value falls by 10%. Without debt: −5%.
%%

<viz reLever>

### Step 5. What moves the value?
Not the 2% of rent increase, but **interest rates** and **vacancy**. If buyers demand 5.5% instead of 5%, a building with 160 is worth 2.91 instead of 3.2 million: −9%. If the main tenant moves out, the rent is zero *and* costs continue.

### Step 6. What is special
Every building is unique. So: no exchange, months to complete, 3 to 8% costs per transaction, appraisals instead of prices ([smoothed](@alts:smooth)). You cannot sell the kitchen alone. And: a building cannot run away when the area deteriorates. This is all that "location, location, location" means.

### Step 7. Four ways in
| | Equity | Debt |
|---|---|---|
| **Private** | own the building | grant a mortgage |
| **Public** | [property shares, REITs](@real:reit) | [mortgage-backed bonds](@secur:mortgage) |

The same building, four quite different investments. The owner of the mortgage loses only when the owner of the building has lost everything.`,
      map: R`| In the stable | Property | Our number |
|---|---|---|
| Milk every morning | rent after costs | 160,000 |
| Contract with the dairy | length of the lease | 15 years or one |
| Price of the animal | purchase price | 3.2 million |
| Milk per price | yield | $\frac{160}{3{,}200}=5\%$ |
| Bought on credit | debt | from −5% to −20% |

**The taxi on Saturday night.** You own the taxi. If the *driver* pays for petrol, you do not care about the price of oil. If *you* pay for it, a rising price eats up your evening. This is the entire difference between a net and a gross lease.

> Where the picture stops being true: you can sell a cow at the market within a morning. A building takes six months, costs 5 to 7% on both sides, and stays where it is even if the town moves away.`,
      check: R`?? Which building behaves most like an inflation-linked bond?
+ A hospital let for 25 years with indexed rent and net lease
- A hotel
- An empty office tower
= Long, safe, indexed, costs with the tenant. A hotel, in contrast, renews its "leases" every night.
??
?? Value-added fund: 12% expected. Where does it mostly come from?
- From current rent
+ From things that have yet to succeed: letting, renovating, selling
= So it can also fail to come.
??
?? The interest rate on the loan rises from 4 to 6%, NOI yield is 5%. What does leverage do now?
+ It lowers the return
- It raises it
= Borrowing at 6 to earn 5 (**negative leverage**). It only makes sense if one counts on rising value.
??`,
      traps: R`Property is safe because it is solid :: The walls are solid, the rent is not.
Property protects against inflation :: Only if rents may be raised and the owner does not bear the costs.
The fluctuation is small :: The *report* fluctuates little.`,
      try: R`Building 5.0 million, NOI 275,000, loan 3.0 million at 4.5%. (a) Return without debt? (b) With? (c) If the value falls by 8%?
++ Solution
1. 5.5%.
2. $(275-135)/2{,}000=7.0\%$.
3. $(140-400)/2{,}000=-13\%$.
++`,
      sum: R`1. A building is a machine that turns space into rent, and tenant and lease decide what kind of investment it is.
2. Styles range from core, almost a bond, to opportunistic, almost a start-up.
3. The lease decides who bears rising costs.
4. Debt multiplies gains and losses, and it harms if it costs more than the building yields.
5. Interest rates and vacancy move the value much more than annual rent increases.`,
      viz: { prCow: root => Z.bars(root, { title: 'A house bought partly on credit', note: 'Price 3.2 million, 160,000 a year after costs. Interest 4%.', signed: true, max: 45, sliders: [['d', 'Borrowed, million', 0, 2.8, .1, 2, f(1)], ['g', 'Value changes by', -20, 20, 1, -10, v => sg(0)(v) + '%']],
        rows: v => { const e = 3.2 - v.d, a = 5 + v.g, b = (160 - v.d * 40 + 32 * v.g) / (e * 1000) * 100; return [['Without debt', a, sg(1)(a) + '%', C.water], ['With debt, on your own money', b, sg(1)(b) + '%', b < 0 ? C.bad : C.ok]]; },
        out: v => { const e = 3.2 - v.d; return `<span>Own money: <b>${f(1)(e)} million</b>. One per cent on the house is ${f(1)(3.2 / e)}% for you.</span>`; } }), reLever: root => G(root, 'The same building with and without debt', 'Return on own money in a year', { x: [-15, 15, 'Change in value, %'], y: [-45, 55, 'Return, %'], vline: 0 }, [
        ['Without debt', x => 5 + x, 'Own money only', '5% rent plus change in value.'],
        ['With 62% debt at 4%', x => (160 - 80 + 32 * x) / 12, 'With a loan', 'Steeper: each per cent of value counts 2.7 times. At −2.5% the entire rent has been used up.'],
        ['With 62% debt at 6%', x => (160 - 120 + 32 * x) / 12, 'With an expensive loan', 'The same slope, but lower. At unchanged value 3.3%: less than without debt.']]) }
    },
    value: {
      before: R`- Perpetuity: [the time value of money](@quant:tvm).`,
      ask: R`A block of flats could bring **240,000** in rent. The owner says it is worth **3.2 million**, the buyer **2.7**, the bank **2.9**. All three have calculated correctly. **How is that possible?**`,
      sym: R`NOI | Net operating income | Rent minus vacancy and running costs, before interest and taxes.`,
      like: R`**The goose and its egg.** A goose lays one golden egg a year. What does it cost? You do not weigh the goose. You ask in the village: "How many eggs' worth are geese being sold for?" Twenty, says one. Eighteen, says the banker. Sixteen and a half, says the buyer, for the goose is limping a little. **The egg is a fact. The number of eggs is an opinion, and the price is almost entirely the opinion.**

Twenty eggs is nothing other than 5%, for $\frac{1}{20}=5\%$:

<viz vaGoose>`,
      steps: R`### Step 1. What does it really bring in?
%% From rent to net operating income
240 || If every flat were let all year round (in thousands).
-5\%=-12 || Something is always empty.
-68 || Repairs, insurance, administration, property tax.
NOI=160 || **Net operating income.**
%%
**Do not** deduct loan interest or income tax. They belong to the *owner*, not to the house. Another buyer has different ones.

### Step 2. The capitalisation rate
At what price were similar buildings sold? Divide their NOI by the price: the **cap rate**.
%% Three opinions
\frac{160}{5.0\%}=3{,}200 || The owner: "in the centre 5% is paid".
\frac{160}{5.5\%}=2{,}909 || The bank: "for a building of this age 5.5".
\frac{160}{6.0\%}=2{,}667 || The buyer: "and the roof needs doing".
%%
Half a point: 9% of the price. **The answer lies almost entirely in the divisor**, and that is an opinion.

<viz reCap>

What is inside it: required return minus growth. 7% required, 2% growth: 5%. So it is low if the income is safe and rising.

### Step 3. The long calculation, and its trap
Ten years individually, then sale. NOI grows by 2%, required 7%.
%% Where does the value come from?
1{,}217 || Ten years of income.
1{,}983 || Sale at the end, at 5.0%. **62%!**
\text{sale at 5.5\%}:\;1{,}217+1{,}803=3{,}020 || One assumption about the year 2036, and 180,000 less.
%%
Rule: the yield at the *end* should be somewhat **higher** than today's. After all, the building is then ten years older.

### Step 4. The second way: what would it cost to build it again?
Land + construction − wear. Wear is not only rust: a floor plan from 1965 is *functionally* out of date, and a motorway next door is an *external* loss. Useful for schools and fire stations. And as an upper limit: nobody pays 3 million for something they could build for 2.5.

### Step 5. The third: what did the neighbours fetch?
Take four sales, correct for size, age, location, date. Best for ordinary houses, useless if nobody sells.

### Step 6. The bank asks something else
Not "what is it worth?" but "can they pay if things get worse?"
%% Debt service coverage
128 || Yearly payment for 2.0 million at 4% over 25 years.
\frac{160}{128}=1.25 || Today there is a quarter to spare.
\frac{0.8\cdot160}{128}=1.00 || If income falls by 20%: just enough.
%%
Usually it demands 1.2 to 1.35 *and* a loan of at most 60 to 70% of value. The smaller amount applies.

### Step 7. Bring them together
Three ways, three numbers. Not the average, but: *which of them fits this building, and why do the others deviate?* If the income value is 3.2 and rebuilding costs 2.2, somebody will soon build next door.`,
      map: R`| On the farm | Valuation | Our number |
|---|---|---|
| Golden egg | $NOI$ | 160 |
| Price measured in eggs | $1/\text{cap rate}$ | 20, or 18.2, or 16.7 |
| Limping goose | higher cap rate | 6.0% |
| Eggs that grow larger every year | growth is deducted | 7% − 2% = 5% |
| Feed that every owner pays | operating costs | 12 and 68 |
| The buyer's mortgage | not part of it | is not deducted |

**The recipe with one spice.** You carefully weigh flour, eggs and butter for ten years of income, to the gram. Then you throw in a *handful* of salt called "sale at the end". 62% of the taste comes from the handful. Whoever shows you a table with twelve exact lines wants you to look at the flour.

> Where the picture stops being true: geese are all alike. No two buildings are, and the one next door that was sold in March may have had a new roof.`,
      check: R`?? What does not belong in the NOI?
- Property tax
- Insurance
+ Loan interest
= Interest depends on the buyer. The value should be the same for everyone.
??
?? A seller shows an NOI without vacancy: "we are fully let". You …
- accept it
+ deduct what is usual for the area
= You are buying many years, not today.
??
?? Cap rates rise from 4 to 5%, NOI +5%. Value?
- +5%
+ −16%
= 1.05 · 4/5 = 0.84. Rising rents can seldom compensate for rising yields.
??`,
      traps: R`A low cap rate is good for the buyer :: It means a high price.
A ten-year calculation is more precise :: It has more assumptions, and more than half of it is the sale at the end.
A value is a fact :: A price is a fact. A value is an opinion with reasons.`,
      try: R`Rent 500, vacancy 6%, costs 150 (thousands). Cap rate 5.8%. (a) NOI? (b) Value? (c) Yearly debt service 250: coverage?
++ Solution
1. $470-150=320$.
2. 5,517, that is 5.5 million.
3. 1.28.
++`,
      sum: R`1. Net operating income is rent after vacancy and running costs, before interest and taxes.
2. Divided by the cap rate it gives the value, and half a point there moves the price by about nine per cent.
3. In long calculations most of the value comes from the assumed sale at the end.
4. Rebuilding cost gives an upper limit, and comparable sales show what is being paid.
5. The bank does not ask for the value but whether income covers the payments even in a bad year.`,
      viz: { vaGoose: root => Z.bars(root, { title: 'How many eggs for a goose?', note: 'The amber bar is your opinion. The two others show how far away half a point is.', max: 5200, sliders: [['n', 'Egg: NOI, thousand', 100, 220, 5, 160, f(0)], ['c', 'Cap rate', 3.5, 9, .1, 5.5, v => f(1)(v) + '%']],
        rows: v => [[`At ${f(1)(v.c - .5)}%`, v.n / (v.c - .5) * 100, f(0)(v.n / (v.c - .5) * 100), C.water], [`At ${f(1)(v.c)}%`, v.n / v.c * 100, f(0)(v.n / v.c * 100), C.hot], [`At ${f(1)(v.c + .5)}%`, v.n / (v.c + .5) * 100, f(0)(v.n / (v.c + .5) * 100), C.water]],
        out: v => { const a = v.n / v.c * 100, b = v.n / (v.c - .5) * 100; return `<span>That is <b>${f(1)(100 / v.c)} eggs</b>. Half a point lower: ${sg(0)(100 * (b / a - 1))}% on the price. The same step hurts more, the lower the rate.</span>`; } }), reCap: root => G(root, 'One building, many values', 'Income 160,000 a year', { x: [3.5, 8, 'Cap rate, %'], y: [1.5, 4.8, 'Value, millions'], zero: false, vline: 5.5 }, [
        ['NOI 160', c => 16 / c, 'The value', 'Steeper on the left: where yields are low, half a point costs the most. From 4 to 4.5%: −11%. From 7 to 7.5%: −7%.'],
        ['NOI 176 (+10%)', c => 17.6 / c, 'A tenth more rent', 'This raises the curve by a tenth. A rise of the cap rate by half a point uses this up completely.']]) }
    },
    reit: {
      before: R`- Net operating income and cap rate: [valuing property](@real:value).`,
      ask: R`A listed property company owns buildings that bring **160 million** a year. It has debts of **1,200** and **50 million shares** at **32**. **Is that cheap?** Somebody says: "The profit is only 1.00 per share, so a P/E of 32, far too dear!" **Why is this the wrong number?**`,
      like: R`**The orchard owner's tax return.** An orchard sells apples for 100. For tax purposes it says: "The trees are getting older, so I deduct 60." Profit 40? But the trees are *still standing*, and the money for the apples is in the tin. Nobody has paid 60 to anybody. Whoever wants to know what the family can live on takes the money from the tin, and only deducts what is really spent on new saplings.

Take the accountant's glasses off:

<viz reTin>`,
      steps: R`### Step 1. The idea
With 2,000 euros you cannot buy a shopping centre. 100,000 people together can. A **REIT** collects the money, buys buildings, distributes the rent and in return pays *no corporate tax*. The state's conditions: mostly property, mostly rental income, at least 90% of taxable profit paid out, many shareholders.

### Step 2. Why the profit is wrong
%% From profit to what is really earned
50 || Net income, in millions.
+60 || Depreciation. The accountant pretends that the building wears out like a lorry. A well-maintained one hardly loses value.
-10 || Gain from a sale. It happens once.
=100 || **FFO**, funds from operations: 2.00 per share.
-15 || What is really needed: new roofs, commissions for new tenants.
=85 || **AFFO**: 1.70 per share. Can be paid out permanently.
%%
Price 32: 16 times FFO, 18.8 times AFFO. A dividend of 1.50 is 4.7% and 88% of AFFO: sustainable.

### Step 3. What are the buildings worth?
%% Net asset value
\frac{160}{5\%}=3{,}200 || All buildings at the usual cap rate.
\frac{3{,}200-1{,}200}{50}=40 || Minus debts, per share.
\frac{32}{40}-1=-20\% || The price is a fifth **below** it.
%%

<viz reNav>

### Step 4. Turn it round: what does the exchange believe?
%% Implied cap rate
32\cdot50+1{,}200=2{,}800 || This is what the exchange pays for everything.
\frac{160}{2{,}800}=5.7\% || So it considers 5.7% to be right, not 5.0.
%%
Either the appraisals are out of date (the exchange is *faster*), or it distrusts the management, or it is a bargain. Three explanations, and you have to decide.

### Step 5. Why cheap shares are a trap for the company
It must distribute almost everything. So every purchase needs new money. If it issues shares at 32 that are worth 40, it gives something away. At 48 it could *grow cheaply*. **An expensive REIT can grow, a cheap one is stuck.**

### Step 6. Share or property?
In the short term a share: it moves with the exchange. Over five years and more: property. If REITs fall by 25%, the appraisals follow *a year later*. Whoever compares both and says "direct property is calmer" compares two [thermometers](@alts:smooth).

### Step 7. Which kind?
Flats (new leases every year: quick to follow inflation), offices, warehouses, shops, data centres, hospitals. There are also mortgage REITs, which own no buildings but loans, with high leverage. They are [interest-rate bets](@bonds:duration), not property.`,
      map: R`| In the orchard | REIT | Our number |
|---|---|---|
| "The trees are getting older" | depreciation | +60 |
| The old tractor, sold once | gain from a sale | −10 |
| Money in the tin | $FFO$ | 100, 2.00 per share |
| Saplings that are really bought | necessary spending | 15 |
| What the family lives on | $AFFO$ | 85, 1.70 per share |
| Land and trees at market price, minus the mortgage | $NAV$ | 40 per share |

**The purse at the flea market.** In a purse there are 40 euros, visible to everyone. It is being sold for 32. A bargain? Perhaps. Or the seller is allowed to go on spending from it, and you only get it when they have finished. A discount to net asset value is always a statement about *those who hold the purse*.

> Where the picture stops being true: an orchard that is never replanted does age. The accountant is not completely wrong, merely much too pessimistic for a well-kept building.`,
      check: R`?? A REIT pays out 95% of AFFO and has high debts. Interest rates rise by 2 points. What is in danger?
+ The dividend
- Nothing, the rent is fixed
= Loans have to be renewed at a higher rate, and there is no cushion.
??
?? The implied cap rate is 7%, comparable buildings are sold at 5.5%. What could a clever buyer do?
+ Take over the REIT and sell the buildings individually
- Sell the share short
= Exactly this happens, and it limits how large a discount can become.
??
?? Why is depreciation added back in FFO?
- Because it is not deductible
+ Because no money flows and buildings usually do not lose value at this speed
= But real renovation costs money. That is why AFFO exists.
??`,
      traps: R`A high dividend yield is a good sign :: 9% usually means that the exchange expects a cut.
A discount to net asset value is a bargain :: Only if the net asset value is right.
REITs protect against falling share prices :: In a crash they fall too, often more.`,
      try: R`NOI 90, cap rate 6%, debt 600, 30 million shares, price 27. FFO 63, maintenance 9. (a) Net asset value per share? (b) Discount? (c) P/AFFO?
++ Solution
1. $(1{,}500-600)/30=30$.
2. 10%.
3. $27/(54/30)=15$.
++`,
      sum: R`1. A REIT makes large buildings accessible to small investors and pays no corporate tax if it distributes almost everything.
2. Profit is misleading because of depreciation, so FFO and AFFO are used.
3. The net asset value per share is buildings minus debts, divided by the number of shares.
4. From the price one can calculate which cap rate the exchange considers right.
5. In the short term REITs behave like shares, over many years like property.`,
      viz: { reTin: root => (() => Z.bars(root, { title: 'What is really in the tin?', note: 'Millions a year, 50 million shares.', max: 150, sliders: [['n', 'Net income', 10, 90, 5, 50, f(0)], ['d', 'Depreciation', 0, 100, 5, 60, f(0)], ['s', 'Gain from sales', 0, 40, 5, 10, f(0)], ['c', 'New roofs, commissions', 0, 40, 5, 15, f(0)]],
        rows: v => { const F = v.n + v.d - v.s, A = F - v.c; return [['Net income', v.n, f(0)(v.n), C.soft], ['FFO: the tin', F, f(0)(F), C.water], ['AFFO: what one can live on', A, f(0)(A), C.ok]]; },
        out: v => { const F = v.n + v.d - v.s, A = F - v.c; return `<span>Price 32: ${f(1)(1600 / v.n)} times the profit, but <b>${f(1)(1600 / F)} times FFO</b> and ${A > 0 ? f(1)(1600 / A) + ' times AFFO' : 'AFFO is negative'}.</span>`; } }))(), reNav: root => G(root, 'What is a share worth?', 'NOI 160 million, debts 1,200, 50 million shares', { x: [4, 8, 'Cap rate, %'], y: [0, 60, 'Net asset value per share'], vline: 5.71 }, [
        ['Net asset value', c => (16000 / c - 1200) / 50, 'The net asset value', 'At 5% it is 40, at 6% only 29. Because of the debts the share reacts more than the buildings: 17% less value, 27% less per share.'],
        ['Price', () => 32, 'The price', 'It crosses the curve at 5.7%. This is what the exchange believes.']]) }
    },
    develop: {
      before: R`- Options and the binomial tree: [binomial model](@options:binomial).`,
      ask: R`An empty plot next to the station. A finished building would be worth **10 million** today and cost **8** to build. **2 million profit!** And yet the owner has done nothing for years. **Is the owner lazy, or cleverer than all the passers-by?**`,
      sym: R`q | Risk-neutral probability | Weight of the good case with which option prices are calculated.`,
      like: R`**The ripe tomato that may become larger.** You have a tomato plant. The tomato is ripe, you may pick it, and it is worth 2. But tomorrow it will either rain (then it becomes huge) or hail (then it is worth nothing, and *you simply do not pick it*). Nobody forces you to pick today. Whoever picks takes the 2 and **gives up the possibility of deciding later**. This possibility also has a price.

Set how wild tomorrow will be:

<viz deTom>`,
      steps: R`### Step 1. What the owner owns
The *right*, but not the duty, to build. When and what they like. That is an **option**:
| Share option | Plot |
|---|---|
| Price of the share | value of the finished building |
| Strike | cost of construction |
| Time | unlimited, or until the permit expires |
| Dividend | rent lost while waiting |
| Volatility | uncertainty on the property market |

### Step 2. Wait a year
In a year the university will come (building worth 14) or not (7). The cost stays 8. Interest 5%, and a finished building would bring 5% rent.
%% Two endings
14-8=6 || Good case: build.
0 || Bad case: do **not** build. Nothing lost.
%%
%% What is that worth today?
q=\frac{(1.05-0.05)-0.7}{1.4-0.7}=0.43 || Weight of the good case, with the rent taken into account.
\frac{0.43\cdot6+0.57\cdot0}{1.05}=2.45 || **Value of waiting.**
2.45>2.00 || The owner is cleverer. The plot is worth 2.45, and building now would throw 0.45 away.
%%

### Step 3. When then?
Not as soon as the building is worth more than it costs. Only when the profit is *larger than the value of waiting*. In our example from about **11** on, that is, almost 1.4 times the cost.

<viz reWait>

### Step 4. What speaks for building sooner?
- Lost rent (a high "dividend").
- A competitor who builds next door first.
- Property tax, permits that expire.
- Little uncertainty: if you know what will come, there is nothing to wait for.
And against it: **the more uncertain, the longer one waits.** That is why nobody builds when things are uncertain, even though interest rates are low.

### Step 5. Why there is always too much in the end
Prices rise above the threshold. *All* owners see it at the same time and build. Two years later everything is finished at the same time, and demand has cooled. An old pattern, explained by an option.

### Step 6. Development in stages
Secure the land → permit → tenants in advance → build → let → sell. After every stage one may stop. Each stage passed removes uncertainty and raises the value.
%% Paying for a permit
60\%\cdot2.45=1.47 || With a 60% chance of permission, otherwise worthless.
1.47-0.3=1.17 || Minus costs of the application. More one should not pay for the plot without a permit.
%%

### Step 7. Be careful with the calculation
A share can be bought and sold daily, a building cannot. So the option value is not a price but a *lower limit for patience*. And whoever justifies every loss-making plot with "option value" is making excuses.`,
      map: R`| In the garden | Plot | Our number |
|---|---|---|
| Picking today | building now | $10-8=2$ |
| Rain | good case | $14-8=6$ |
| Hail, not picked | bad case, not built | 0 |
| Tomato on the plant | value of waiting | 2.45 |
| Birds that peck at it meanwhile | lost rent, competitors | 5% a year |

**Marrying the first one.** Whoever marries on the first date is not unhappy with a good partner. But they have given up everything they would have learned on the next ten. Whoever waits for ever stays alone. The rule is not "only if it is good", but "only if it is *better than being able to go on waiting*".

> Where the picture stops being true: a tomato has one owner. A plot has neighbours, and if the one next door builds first, your rain falls on their tomato.`,
      check: R`?? The uncertainty about future prices rises. The value of an empty plot …
+ rises
- falls
= In the bad case one does nothing, in the good one one gains more.
??
?? The building is worth 9, costs 9. What is the plot worth?
- 0
+ more than 0
= It may be worth 12 next year. As with an option at the money.
??
?? A city demands a tax on empty plots. What does it achieve?
+ Owners build sooner
- Nothing
= Waiting becomes more expensive, like a higher dividend on the share.
??`,
      traps: R`A positive net present value means build now :: It means: not *less* than nothing. But waiting may be worth more.
An empty plot is a sign of failure :: Often it is patience.
Options make every project valuable :: Only if one really stops when things go badly.`,
      try: R`Building 20 today, in a year 26 or 16. Cost 18, interest 4%, no rent. (a) q? (b) Value of waiting? (c) Decision?
++ Solution
1. $(1.04-0.8)/(1.3-0.8)=0.48$.
2. $0.48\cdot8/1.04=3.69$.
3. Build now: 2. **Wait.**
++`,
      sum: R`1. An empty plot is an option to build when and what one likes.
2. By building one gives up this option, so the profit must exceed the value of waiting.
3. The more uncertain the future, the longer it is right to wait.
4. Lost rent, competitors and taxes make waiting expensive.
5. Developers earn by removing uncertainty stage by stage, and by stopping in time.`,
      viz: { deTom: root => (() => { const V = v => { const q = Math.min(1, Math.max(0, ((1.05 - .05) * 10 - v.b) / (v.g - v.b))); return { q, w: (q * Math.max(v.g - v.c, 0) + (1 - q) * Math.max(v.b - v.c, 0)) / 1.05, n: 10 - v.c }; };
      Z.bars(root, { title: 'Build today or wait a year?', note: 'A finished building is worth 10 today. In a year it is worth one of two amounts.', signed: true, max: 5, sliders: [['g', 'If things go well', 10.5, 18, .5, 14, f(1)], ['b', 'If things go badly', 3, 9.5, .5, 7, f(1)], ['c', 'Cost of building', 5, 11, .5, 8, f(1)]],
        rows: v => { const r = V(v); return [['Build today', r.n, sg(2)(r.n), C.hot], ['The right to decide in a year', r.w, sg(2)(r.w), C.water]]; },
        out: v => { const r = V(v); return `<span>${r.w > r.n + .005 ? `<b>Wait.</b> Building today would throw ${f(2)(r.w - Math.max(r.n, 0))} away.` : '<b>Build.</b> Waiting brings nothing that the lost rent does not eat up.'} ${v.b >= v.c ? 'Even in the bad case you would build, so there is hardly anything to decide.' : ''}</span>`; } }); })(), reWait: root => { const w = V => (.3 / .7) * Math.max(1.4 * V - 8, 0) / 1.05 + (.4 / .7) * Math.max(.7 * V - 8, 0) / 1.05; G(root, 'Build now or wait?', 'Construction costs 8 million', { x: [5, 14, 'Value of the finished building, millions'], y: [0, 6.5, 'Value of the plot, millions'], vline: 11.05 }, [
        ['Build now', V => Math.max(0, V - 8), 'Build now', 'Value minus cost. Below 8 nothing.'],
        ['Wait a year', w, 'Wait', 'Even at 7 the plot is worth something. At 10 waiting is worth 2.45 against 2.0. At about 11 the lines cross: only from here on is building right.']]); } }
    },
    natural: {
      before: R`- Commodity futures: [commodities](@derivs:commodity) (not essential).`,
      ask: R`A forest contains timber worth **1 million**. This year the price of timber falls by **10%**. A factory with a warehouse worth 1 million would have lost 100,000. **Why does the owner of the forest simply do nothing, and still sleep well?**`,
      like: R`**The bank in which the money grows branches.** A farmer has their savings in a larder. Every year two sausages go mouldy. A forester has their savings outside. If nobody buys, the savings become *thicker*. A bad year at the timber market means only: "Then we'll sell next year, a bit more and a bit better."

But trees tire as they grow. At some point the money grows faster elsewhere:

<viz naTree>`,
      steps: R`### Step 1. The warehouse that grows
%% A year in the forest
+3\% || More cubic metres. Trees know nothing of interest rates.
+2\% || Better cubic metres: thin trunks become paper, thick ones furniture.
1.03\cdot1.02-1=5.1\% || **Without any change in price.**
%%
If the price is low, you do not cut. The "stock" becomes *more and better* by lying there. No factory has such a warehouse. That is an option, and it costs nothing.

### Step 2. Three sources of return
Biological growth (about 60% of it), timber price, land. The first is independent of the economy, the second depends on house building, the third on what one could do with the land otherwise.

### Step 3. When does one cut?
A tree grows quickly at first and slowly later.
| Age | Growth in value per year |
|---|---|
| 15 | 11% |
| 25 | 6% |
| **30** | **5%** |
| 40 | 3.5% |

%% The rule
\text{cut when growth in value}<\text{required return} || With 5% at the age of 30. From then on the money would work better elsewhere.
%%

<viz reTree>

Higher interest rates mean younger trees. And if the price is low this year: wait, it goes on growing.

### Step 4. Farmland is similar, but impatient
Wheat has to be harvested in August. In return the soil does not wear out, if treated well, and people always eat. Owners can choose: **fixed rent** (calm) or **a share of the harvest** (chance and risk).

### Step 5. What can go wrong
Fire, storm, beetles: not one year's income but *forty years of growth*. Politics: countries do not like it when foreigners own their soil. Illiquidity: nobody buys a forest within a week. So: spread it over regions.

### Step 6. Money for *not* cutting
Forests bind CO₂, and certificates can be sold for it. Three questions decide on their value:
1. **Additionality**: would the forest have remained standing anyway?
2. **Permanence**: will it still be there in fifty years?
3. **Leakage**: is it simply being cut down next door instead?
If one of the answers is wrong, one has bought nothing.

### Step 7. What lies in the ground is different
Oil and copper do *not* grow. A mine is a warehouse with an option: extract when the price is higher than the cost, otherwise wait. Cost 60, price 55: worth nothing today, but not worthless, since tomorrow it may be 80.`,
      map: R`| In the forest | Timber | Our number |
|---|---|---|
| Thicker trunks | volume | +3% |
| Better wood | quality | +2% |
| Savings with branches | return without any price change | 5.1% |
| Money elsewhere | required return | 5% |
| Day of felling | growth has fallen to the required return | 30 years |

**The strawberry and the oak.** The strawberry farmer has to sell on Thursday, at whatever price. The oak farmer asks: "Which Thursday?" The difference between farmland and forest lies in this one question.

> Where the picture stops being true: savings in the bank do not burn and are not eaten by beetles. And when a storm lays whole regions flat, everybody has to sell *at the same time* after all.`,
      check: R`?? Interest rates rise permanently from 4 to 6%. When does the forester cut?
+ Earlier
- Later
= Growth has to compete with a higher return.
??
?? Which claim about timberland's low correlation with shares deserves mistrust?
- That trees also grow in recessions
+ That it is 0.0 according to yearly appraisals
= The growth is real, the calm of the prices partly an illusion.
??
?? A certificate protects a forest that is in a national park anyway. What is missing?
+ Additionality
- Permanence
= Nothing changes because of the payment.
??`,
      traps: R`Forests are safe because trees always grow :: Until a fire comes. And land values can fall.
Raw materials and forests are the same asset class :: The one grows, the other does not.
Farmland earns when food prices rise :: Only if the owner shares in the harvest. With a fixed rent the farmer earns.`,
      try: R`Forest 500,000. Volume +2.5%, quality +1.5%, timber price −3%, land unchanged. (a) Change in the value of timber? (b) And if one waits another year with prices back to the old level?
++ Solution
1. $1.025\cdot1.015\cdot0.97=1.009$: +0.9%, in spite of falling prices.
2. $(1.025\cdot1.015)^2=1.082$: +8.2% over two years.
++`,
      sum: R`1. Trees grow in quantity and quality whatever the economy does.
2. If prices are low, one lets them stand, and the stock becomes larger and better.
3. One cuts when growth in value falls below the required return.
4. Farmland is similar but must be harvested on time, and rent or a share of the harvest divide the risk.
5. Certificates for not cutting are worth something only if they are additional, permanent and without leakage.`,
      viz: { naTree: root => (() => { const G = [[10, 15], [15, 11], [20, 8], [25, 6], [30, 5], [35, 4.2], [40, 3.5], [50, 2.4], [60, 1.6]], g = a => { for (let i = 1; i < G.length; i++) if (a <= G[i][0]) { const [x, y] = G[i - 1], [X, Y] = G[i]; return y + (Y - y) * (a - x) / (X - x); } return 1.6; };
      const best = r => { let a = 10; while (a < 60 && g(a) > r) a += .25; return a; };
      Z.bars(root, { title: 'Let it grow or cut it?', note: 'Trees grow quickly when young and slowly when old.', max: 15, sliders: [['a', 'Age of the forest', 10, 60, 1, 22, v => f(0)(v) + ' years'], ['r', 'Your money earns elsewhere', 2, 12, .5, 5, v => f(1)(v) + '%']], buttons: [['Let it grow', (s, show, go) => go({ a: best(s.r.value) }, 1600)]],
        rows: v => [['The forest grows this year', g(v.a), f(1)(g(v.a)) + '%', C.ok], ['Elsewhere', v.r, f(1)(v.r) + '%', C.hot]],
        out: v => `<span>${g(v.a) > v.r + .05 ? 'Leave it standing: no bank pays you this.' : '<b>Cut and plant again.</b>'} At ${f(1)(v.r)}% the right age is about ${f(0)(best(v.r))}.</span>` }); })(), reTree: root => G(root, 'When is a tree ripe?', 'Schematic: growth in value per year', { x: [10, 60, 'Age of the tree'], y: [0, 14, 'Per cent per year'], vline: 30 }, [
        ['Growth in value', a => 5 * Math.pow(30 / a, 1.2), 'The tree', 'Fast when young, slow when old. It always grows, but relative to its size less and less.'],
        ['Required return 5%', () => 5, 'The owner', 'At the age of 30 the lines cross. Until then the tree is the best investment, afterwards money is better elsewhere.'],
        ['Required return 3%', () => 3, 'A patient owner', 'A family foundation that is content with 3% waits until about 46. That is why old forests often belong to families, churches and states.']]) }
    },
    infra: {
      before: R`- Debt service coverage: [valuing property](@real:value).`,
      ask: R`A toll bridge costs **500 million**. For **30 years** it brings **45 million** a year, rising with inflation of 2%. Nobody will build a second one next to it. **How much is it worth, and why is the greatest danger not a recession but an election?**`,
      like: R`**The only ferry across the river.** A ferryman has the only boat for fifty kilometres. In good years people cross the river, in bad ones too: the doctor is on the other side. Nobody buys a second boat, for there is not enough work for two. A life without worries? One thing keeps him awake: **the mayor sets the fare.** The more he earns, the louder people talk about him in the pub before the election.

Try what he has to fear and what he does not:

<viz inFerry>`,
      steps: R`### Step 1. One sentence explains it all
> People use it in recessions too, and nobody builds a second one next to it.

From the first follows *steady income*, from the second *a monopoly*. Because of the monopoly, however, the state sets the rules. So the most important risk is **political**.

### Step 2. What is the bridge worth?
%% Thirty growing payments
\frac{45}{0.08-0.02}\left(1-\left(\frac{1.02}{1.08}\right)^{30}\right)=615 || At a required return of 8%. 115 more than it costs.
686\text{ at }7\%,\quad504\text{ at }10\% || Interest rates decide: long payments have a long [duration](@bonds:duration).
%%

### Step 3. How much debt can it bear?
%% 350 of debt at 5% over 25 years
24.8 || Yearly payment.
\frac{45}{24.8}=1.81 || Coverage today.
\frac{0.7\cdot45}{24.8}=1.27 || 30% less traffic: still all right.
\frac{0.5\cdot45}{24.8}=0.91 || Half the traffic, as in 2020: not enough.
%%
That is why banks lend 60 to 80%, much more than to a factory. They lend to the *project*, not to its owners: if it fails, they get the bridge and nothing else (**project finance**).

<viz reBridge>

### Step 4. Three kinds of income
| Kind | Example | Who pays? | Risk |
|---|---|---|---|
| **Availability** | hospital, prison | the state, regardless of use | like a government bond |
| **Regulated** | electricity network | everyone, at a rate set by an authority | every five years a new negotiation |
| **Demand** | toll bridge, airport | whoever uses it | the economy; 2020: −90% at airports |

%% One line from the authority
500\cdot6\%=30\;\to\;500\cdot5\%=25 || The permitted return falls by a point: a sixth of the income is gone. Not because anybody made a mistake.
%%

### Step 5. Three ages
**Greenfield** (nothing there yet: permit, construction, no income for years): 12 to 15%. **Brownfield** (running, needs expansion). **Secondary** (finished, brings in money): 6 to 9%. Whoever builds and then sells earns the difference. That is where the 115 from Step 2 come from.

### Step 6. Why does the state not do it itself?
It lacks the money or hopes that others will build more punctually. In a **public–private partnership** a group designs, builds, finances and operates for 25 to 30 years and then returns it. Good if the risk *really* passes over and the price is fair. Bad if gains are private and losses are public in an emergency.

### Step 7. What to read in the contract
Who bears construction delays? Does the toll rise automatically? What happens if the law changes? What does the state pay if it ends the contract early? With infrastructure the investment is **the contract**, not the concrete.`,
      map: R`| At the river | Infrastructure | Our number |
|---|---|---|
| Fares year after year | cash flow | 45, +2% a year |
| Only boat | monopoly | |
| What the ferry is worth | present value over 30 years | 615 at 8% |
| Instalment for the boat | debt service | 24.8 a year |
| Fares per instalment | coverage ratio | $\frac{45}{24.8}=1.81$ |
| Mayor | political risk | the greatest danger |

**The guest who has unpacked.** Before arrival you can negotiate: about price, breakfast, view. Once you have unpacked three suitcases and the last bus has left, the landlord says: "By the way, towels cost extra." You cannot take a bridge home with you. Whoever has built it has unpacked for thirty years. That is why everything important must be in the contract *before* that.

> Where the picture stops being true: one ferryman can be replaced by a bridge. Monopolies feel eternal until somebody invents something, as telephone lines and coal ports found out.`,
      check: R`?? Which one is most like an inflation-linked government bond?
- A toll road
+ A school paid for by the state for 25 years, indexed
- A new airport
= Income independent of use, safe payer, inflation.
??
?? A new government lowers tolls by 20% "for the people". Whose risk is that?
+ The investor's, unless the contract provides for compensation
- The bank's alone
= The most important page in the contract.
??
?? Why do pension funds like infrastructure?
+ Long, indexed income fits long, indexed pensions
- Because it is liquid
= But they pay for this fit: many buyers, so moderate returns.
??`,
      traps: R`Infrastructure is safe :: *Finished* infrastructure with a good contract in a reliable country is fairly safe.
A monopoly can demand what it likes :: That is exactly why there are regulators.
High leverage shows recklessness :: Here it is normal, because income is steady. What matters is the coverage in a bad case.`,
      try: R`Wind farm: income 20 a year, constant for 20 years. Loan 140 at 4% for 15 years. (a) Value at 7%? (b) Yearly payment (factor 11.118)? (c) Coverage with 25% less wind?
++ Solution
1. $20\cdot10.594=212$.
2. 12.6.
3. $15/12.6=1.19$.
++`,
      sum: R`1. Infrastructure is needed in every economic situation and rarely has competitors, so its income is steady.
2. Because it is a monopoly the state sets the rules, and politics is the greatest risk.
3. Income may depend on availability, regulation or demand, with increasing risk.
4. Construction is risky and well paid, finished assets are safer and bring less.
5. The real investment is the contract, and coverage in a bad year decides how much debt is bearable.`,
      viz: { inFerry: root => (() => { const A = 350 * .05 / (1 - 1.05 ** -25); Z.bars(root, { title: 'Does the ferry reach the bank?', note: 'Cost 500 million, 350 of it borrowed at 5% over 25 years. Income 45 a year.', max: 50, sliders: [['t', 'Fewer passengers', 0, 70, 1, 0, v => f(0)(v) + '%'], ['m', 'The mayor lowers the fare by', 0, 60, 1, 0, v => f(0)(v) + '%'], ['r', 'Required return', 5, 12, .25, 8, v => f(2)(v) + '%']],
        rows: v => { const c = 45 * (1 - v.t / 100) * (1 - v.m / 100); return [['Income a year', c, f(1)(c), C.water], ['Due to the bank', A, f(1)(A), C.hot]]; },
        out: v => { const c = 45 * (1 - v.t / 100) * (1 - v.m / 100), q = 1.02 / (1 + v.r / 100), W = c / (v.r / 100 - .02) * (1 - q ** 30), k = c / A; return `<span>Coverage: <b style="color:${k < 1 ? C.bad : C.ok}">${f(2)(k)}</b>. ${k < 1 ? 'The bank takes over the ferry.' : ''} If it stays like this for thirty years, the ferry is worth <b>${f(0)(W)}</b>.</span>`; } }); })(), reBridge: root => G(root, 'Income and debt of the bridge', 'Millions a year', { x: [0, 30, 'Year'], y: [0, 85, 'Millions'] }, [
        ['Income', t => 45 * 1.02 ** t, 'Income', 'It rises with inflation.'],
        ['Debt service', t => t <= 25 ? 24.8 : 0, 'Debt service', 'It stays the same, and after 25 years it is over. The distance between the two lines belongs to the owners and grows from year to year.'],
        ['Income with half the traffic', t => 22.5 * 1.02 ** t, 'A year like 2020', 'In the first years it lies below the debt service. A reserve for six to twelve months is therefore part of every such contract. Later it would be bearable.']]) }
    },
    ip: {
      before: R`- Perpetuity: [the time value of money](@quant:tvm).`,
      ask: R`A song earned **100,000** in its first year, then 40,000, then 20,000. Since then **8,000 a year**, for decades. **What is it worth today, in its first year? And in the fourth?** And what about a painting that earns nothing at all?`,
      like: R`**The firework and the embers.** A new song is a firework: everyone looks up, and after three minutes it is dark. What nobody watches is the campfire next to it. It glows quietly, all night, every night, for decades. *Whoever values the song only sees the sky.* Almost 40% of the value lies in the embers.

Make the firework larger or the embers warmer:

<viz ipFire>`,
      steps: R`### Step 1. An invention of lawyers
A song weighs nothing and can be copied for free. Without law it would be worth nothing to its author. The state grants a temporary monopoly, so that it is worthwhile to have ideas. So the value is: **the additional income which the exclusive right brings, for as long as it lasts.**

### Step 2. The song
%% At 7%
\frac{100}{1.07}+\frac{40}{1.07^2}+\frac{20}{1.07^3}=145 || The three wild years.
\frac{8}{0.07}\cdot\frac{1}{1.07^3}=93 || The long tail.
238 || In total. **Almost 40% lies in the tail**, which nobody thinks of when the song is number one.
\frac{8}{0.07}=114 || Value from the fourth year on: 14 times the yearly income.
%%

<viz reSong>

The tail depends little on the economy: people love the music of their youth, in recessions too. It depends on what a streaming service pays. If it pays 20% less, the catalogue is worth 20% less.

### Step 3. A patent ages differently
It does not fade but **ends**, on a fixed day. The day after, generics cost a tenth. So never use a perpetuity but count the years.

### Step 4. The hit pays for everything
Ten films at 10 each.
%% An average that nobody experiences
6\cdot4+3\cdot10+1\cdot60=114 || Six failures, three break even, one hit. +14%.
0.9^{10}=35\% || Probability that there is **no** hit among ten.
54/90=0.6 || Without the hit only 60% come back.
%%
So: many of them (with 30 films the chance of having no hit is only 4%), or only those whose success is already proven. Then the price is higher and the chance of a miracle smaller.

### Step 5. Research is a chain of options
After each phase one may stop. Of ten thousand substances one becomes a medicine, but 9,990 are stopped *cheaply* and early. The calculation with stopping is worth much more than the calculation without it. Similar: [land as an option](@real:develop).

### Step 6. The painting
No income, but insurance and storage. It is worth what somebody pays who also wants it.
%% Ten years with a painting
100\to125 || Hammer price 100, buyer's premium 25%: you pay 125.
100\cdot1.05^{10}\cdot0.9=147 || Rises by 5% a year, minus 10% for the auction house on selling.
\left(\frac{147}{125}\right)^{1/10}-1=1.6\% || A year. Minus insurance: about 1%.
%%
The price index said 5%. And it contains only what was *sold*: what nobody wants never comes to auction (**selection**). The rest of the return hangs on the wall and is called joy.

### Step 7. Mining shares are not raw materials
A gold producer with costs of 1,500 and a price of 2,000 earns 500. If gold rises by 10%, it earns 700: **+40%**. But it also has debts, strikes, managers, and may have sold its gold in advance. Whoever wants gold buys gold.`,
      map: R`| By the fire | Song | Our number |
|---|---|---|
| Firework | first three years | 100, 40, 20: worth 145 |
| Embers | long tail | 8 a year: worth 93 |
| Heat from embers that never die | perpetuity | $\frac{8}{0.07}=114$ |
| Fire that is put out at midnight | patent | count the years, no perpetuity |

**The lottery ticket stall.** Ten tickets for 10 each. Six blanks, three times your stake back, one main prize of 60. "On average 14% profit", says the stallholder. In every third evening (35%) the main prize simply is not among your ten tickets, and then the average is no consolation. That is why studios want to make *thirty* films, not three.

> Where the picture stops being true: embers cool down evenly. Songs come back: an old song in a successful series can be a firework once more after thirty years. Nobody can plan that, but it belongs to the owner.`,
      check: R`?? Which music catalogue is the safest?
- This year's three number ones
+ Songs that have been heard for 20 years
= The steep fall lies behind them. That is why they cost 15 to 20 times yearly income.
??
?? A patent brings 50 a year and runs for 6 more years. Someone calculates 50/0.08 = 625. What is wrong?
+ It ends after six years: 231
- The rate
= 50 · 4.623. The perpetuity overestimates almost threefold.
??
?? An index of paintings shows 6% a year. What did collectors really get on average?
- 6%
+ clearly less
= Transaction costs of 20 to 30%, storage, and the unsold paintings are missing.
??`,
      traps: R`A bestseller is a good investment :: At its peak everyone sees it. The price contains it.
The average of films says what my film will bring :: The average comes from one of ten. Yours is probably one of the other nine.
Art protects against crises :: In crises nobody wants to buy, and auctions are cancelled.`,
      try: R`Book: 60, 30, then 5 a year for ever, rate 8%. (a) Value of the tail today? (b) Total?
++ Solution
1. $\frac{5}{0.08}\cdot\frac{1}{1.08^2}=53.6$.
2. $55.6+25.7+53.6=134.9$.
++`,
      sum: R`1. Intellectual property has value because the law grants a temporary exclusive right.
2. Songs fade and then remain for decades, patents end on a certain day.
3. Success is extremely unevenly distributed, so own many or buy what is already proven.
4. Research is a chain of options, since one may stop after each phase.
5. Art brings no income, and high transaction costs consume most of the increase in price.`,
      viz: { ipFire: root => (() => { const V = v => { const r = v.r / 100, a = v.a * (1 / (1 + r) + .4 / (1 + r) ** 2 + .2 / (1 + r) ** 3), b = v.t / r / (1 + r) ** 3; return [a, b]; }; Z.bars(root, { title: 'Firework and embers', note: 'Thousands. The second year brings 40% of the first, the third 20%, after that the same every year.', max: 330, sliders: [['a', 'First year', 0, 300, 10, 100, f(0)], ['t', 'Every year afterwards', 0, 30, 1, 8, f(0)], ['r', 'Required return', 4, 15, .5, 7, v => f(1)(v) + '%']],
        rows: v => { const [a, b] = V(v); return [['Firework: three years', a, f(0)(a), C.hot], ['Embers: all the rest', b, f(0)(b), C.bad]]; },
        out: v => { const [a, b] = V(v); return `<span>Together <b>${f(0)(a + b)}</b>, of which ${f(0)(100 * b / (a + b || 1))}% in the embers. From year four on the song is worth ${f(0)(v.t / v.r * 100)}.</span>`; } }); })(), reSong: root => G(root, 'Three kinds of ageing', 'Income per year, thousands', { x: [1, 20, 'Year'], y: [0, 105, 'Income'] }, [
        ['Song', t => t <= 2 ? 100 - 60 * (t - 1) : t <= 3 ? 40 - 20 * (t - 2) : t <= 4 ? 20 - 12 * (t - 3) : 8, 'The song', 'It falls steeply, and then hardly at all.'],
        ['Patent', t => t < 12 ? 45 : 4, 'The patent', 'The same every year, until generics appear.'],
        ['Building', t => 20 * 1.02 ** t, 'For comparison: a building', 'It rises slowly. Whoever values a song like a building pays too much, and whoever values it like a patent pays too little.']]) }
    },
  });
})();
