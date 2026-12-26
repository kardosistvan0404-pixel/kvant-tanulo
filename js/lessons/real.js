/* Vezetett leckék a reáleszközök moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  KT.lessons('real', {
    property: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`Two buildings, each **3.2 million**, each **160,000** a year after costs. The first is let to a tax office for **15 years**. The second to a start-up for **one**. **Why are these two completely different investments, although all the figures are the same?**`,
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
      viz: { reLever: root => G(root, 'The same building with and without debt', 'Return on own money in a year', { x: [-15, 15, 'Change in value, %'], y: [-45, 55, 'Return, %'], vline: 0 }, [
        ['Without debt', x => 5 + x, 'Own money only', '5% rent plus change in value.'],
        ['With 62% debt at 4%', x => (160 - 80 + 32 * x) / 12, 'With a loan', 'Steeper: each per cent of value counts 2.7 times. At −2.5% the entire rent has been used up.'],
        ['With 62% debt at 6%', x => (160 - 120 + 32 * x) / 12, 'With an expensive loan', 'The same slope, but lower. At unchanged value 3.3%: less than without debt.']]) }
    },
    value: {
      before: R`- Perpetuity: [the time value of money](@quant:tvm).`,
      ask: R`A block of flats could bring **240,000** in rent. The owner says it is worth **3.2 million**, the buyer **2.7**, the bank **2.9**. All three have calculated correctly. **How is that possible?**`,
      sym: R`NOI | Net operating income | Rent minus vacancy and running costs, before interest and taxes.`,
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
      viz: { reCap: root => G(root, 'One building, many values', 'Income 160,000 a year', { x: [3.5, 8, 'Cap rate, %'], y: [1.5, 4.8, 'Value, millions'], zero: false, vline: 5.5 }, [
        ['NOI 160', c => 16 / c, 'The value', 'Steeper on the left: where yields are low, half a point costs the most. From 4 to 4.5%: −11%. From 7 to 7.5%: −7%.'],
        ['NOI 176 (+10%)', c => 17.6 / c, 'A tenth more rent', 'This raises the curve by a tenth. A rise of the cap rate by half a point uses this up completely.']]) }
    },
    reit: {
      before: R`- Net operating income and cap rate: [valuing property](@real:value).`,
      ask: R`A listed property company owns buildings that bring **160 million** a year. It has debts of **1,200** and **50 million shares** at **32**. **Is that cheap?** Somebody says: "The profit is only 1.00 per share, so a P/E of 32, far too dear!" **Why is this the wrong number?**`,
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
      viz: { reNav: root => G(root, 'What is a share worth?', 'NOI 160 million, debts 1,200, 50 million shares', { x: [4, 8, 'Cap rate, %'], y: [0, 60, 'Net asset value per share'], vline: 5.71 }, [
        ['Net asset value', c => (16000 / c - 1200) / 50, 'The net asset value', 'At 5% it is 40, at 6% only 29. Because of the debts the share reacts more than the buildings: 17% less value, 27% less per share.'],
        ['Price', () => 32, 'The price', 'It crosses the curve at 5.7%. This is what the exchange believes.']]) }
    },
    develop: {
      before: R`- Options and the binomial tree: [binomial model](@options:binomial).`,
      ask: R`An empty plot next to the station. A finished building would be worth **10 million** today and cost **8** to build. **2 million profit!** And yet the owner has done nothing for years. **Is the owner lazy, or cleverer than all the passers-by?**`,
      sym: R`q | Risk-neutral probability | Weight of the good case with which option prices are calculated.`,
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
      viz: { reWait: root => { const w = V => (.3 / .7) * Math.max(1.4 * V - 8, 0) / 1.05 + (.4 / .7) * Math.max(.7 * V - 8, 0) / 1.05; G(root, 'Build now or wait?', 'Construction costs 8 million', { x: [5, 14, 'Value of the finished building, millions'], y: [0, 6.5, 'Value of the plot, millions'], vline: 11.05 }, [
        ['Build now', V => Math.max(0, V - 8), 'Build now', 'Value minus cost. Below 8 nothing.'],
        ['Wait a year', w, 'Wait', 'Even at 7 the plot is worth something. At 10 waiting is worth 2.45 against 2.0. At about 11 the lines cross: only from here on is building right.']]); } }
    },
    natural: {
      before: R`- Commodity futures: [commodities](@derivs:commodity) (not essential).`,
      ask: R`A forest contains timber worth **1 million**. This year the price of timber falls by **10%**. A factory with a warehouse worth 1 million would have lost 100,000. **Why does the owner of the forest simply do nothing, and still sleep well?**`,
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
      viz: { reTree: root => G(root, 'When is a tree ripe?', 'Schematic: growth in value per year', { x: [10, 60, 'Age of the tree'], y: [0, 14, 'Per cent per year'], vline: 30 }, [
        ['Growth in value', a => 5 * Math.pow(30 / a, 1.2), 'The tree', 'Fast when young, slow when old. It always grows, but relative to its size less and less.'],
        ['Required return 5%', () => 5, 'The owner', 'At the age of 30 the lines cross. Until then the tree is the best investment, afterwards money is better elsewhere.'],
        ['Required return 3%', () => 3, 'A patient owner', 'A family foundation that is content with 3% waits until about 46. That is why old forests often belong to families, churches and states.']]) }
    },
    infra: {
      before: R`- Debt service coverage: [valuing property](@real:value).`,
      ask: R`A toll bridge costs **500 million**. For **30 years** it brings **45 million** a year, rising with inflation of 2%. Nobody will build a second one next to it. **How much is it worth, and why is the greatest danger not a recession but an election?**`,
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
      viz: { reBridge: root => G(root, 'Income and debt of the bridge', 'Millions a year', { x: [0, 30, 'Year'], y: [0, 85, 'Millions'] }, [
        ['Income', t => 45 * 1.02 ** t, 'Income', 'It rises with inflation.'],
        ['Debt service', t => t <= 25 ? 24.8 : 0, 'Debt service', 'It stays the same, and after 25 years it is over. The distance between the two lines belongs to the owners and grows from year to year.'],
        ['Income with half the traffic', t => 22.5 * 1.02 ** t, 'A year like 2020', 'In the first years it lies below the debt service. A reserve for six to twelve months is therefore part of every such contract. Later it would be bearable.']]) }
    },
    ip: {
      before: R`- Perpetuity: [the time value of money](@quant:tvm).`,
      ask: R`A song earned **100,000** in its first year, then 40,000, then 20,000. Since then **8,000 a year**, for decades. **What is it worth today, in its first year? And in the fourth?** And what about a painting that earns nothing at all?`,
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
      viz: { reSong: root => G(root, 'Three kinds of ageing', 'Income per year, thousands', { x: [1, 20, 'Year'], y: [0, 105, 'Income'] }, [
        ['Song', t => t <= 2 ? 100 - 60 * (t - 1) : t <= 3 ? 40 - 20 * (t - 2) : t <= 4 ? 20 - 12 * (t - 3) : 8, 'The song', 'It falls steeply, and then hardly at all.'],
        ['Patent', t => t < 12 ? 45 : 4, 'The patent', 'The same every year, until generics appear.'],
        ['Building', t => 20 * 1.02 ** t, 'For comparison: a building', 'It rises slowly. Whoever values a song like a building pays too much, and whoever values it like a patent pays too little.']]) }
    },
  });
})();
