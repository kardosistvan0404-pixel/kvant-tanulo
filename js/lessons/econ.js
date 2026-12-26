/* Vezetett leckék a közgazdaságtan moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('econ', {
    markets: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`You open the only bakery in a village. Rent and ovens cost **1,200 a day**, whatever you do. Each loaf costs **2** more. If bread cost 10, nobody would buy; for every unit you lower the price, **100 more** loaves are sold. **What price do you set? And what happens when somebody opens a second bakery?**`,
      sym: R`P | Price | What one loaf costs the customer.
Q | Quantity | Loaves sold per day.
\varepsilon | Price elasticity | By how many per cent the quantity changes if the price rises by one per cent.`,
      like: R`**The seesaw at the bakery counter.** On one end sits "more customers", on the other "less per loaf". Lower the price: more people come, but you earn less from *each one*, also from those who would have paid more. Somewhere the plank is level. There, the next loaf brings in exactly as much as it costs you.

Notice who is not sitting on the seesaw: the rent. It stands beside it, and whatever you do, it costs the same. Look for the best price:

<viz ecSee>`,
      steps: R`### Step 1. Try it
| Price | Loaves | Margin per loaf | Contribution | minus 1,200 |
|---|---|---|---|---|
| 4 | 600 | 2 | 1,200 | 0 |
| 5 | 500 | 3 | 1,500 | 300 |
| **6** | **400** | **4** | **1,600** | **400** |
| 7 | 300 | 5 | 1,500 | 300 |

The best price is **6**. Too low: much work, no profit. Too high: nobody comes.

### Step 2. The rule behind it: think about the *next* loaf
%% From 400 to 401 loaves
401\cdot5.99-400\cdot6=1.99 || To sell one more you have to lower the price a little *for all*. So it brings in only about 2 (**marginal revenue**).
2 || And it costs 2 (**marginal cost**).
MR=MC || Exactly here one stops.
%%
Notice who is missing: the rent. If it rises to 1,500, the best price is still 6. Rent decides *whether* you run a bakery, not how much bread you bake.

### Step 3. Close when there is a loss?
Rent 1,800: loss of 200 a day at the best price. If you close, you still pay the rent until the lease ends: loss of 1,800. So carry on, and leave when the lease expires.
> In the short run the price must cover the variable costs, in the long run all costs.

### Step 4. A second bakery
You earn 400 a day more than normal. Somebody notices this. With two, the price falls to perhaps 5, with five to 3. In the end each baker earns what they could earn elsewhere, and no more. **Excess profit attracts competitors who destroy it.** If it does *not* disappear, there must be a reason that can be named: patent, licence, brand, network, location. Investors call it a **moat**.

<viz ecBake>

### Step 5. Four worlds
| | Sellers | Product | Power over the price | Example |
|---|---|---|---|---|
| Perfect competition | very many | the same | none | wheat |
| Monopolistic competition | many | slightly different | a little | restaurants |
| **Oligopoly** | few | either | *depends on the others* | airlines, telephones |
| Monopoly | one | no substitute | a lot | water network |

### Step 6. How sensitive are the customers?
%% Elasticity and markup
\varepsilon=\frac{\%\Delta Q}{\%\Delta P} || −5: a price 1% higher costs 5% of the quantity.
\frac{P-MC}{P}=\frac{1}{|\varepsilon|} || Best markup. At −5 it is 20%, at −2 it is 50%.
\frac{6-2}{6}=\frac{2}{3}\;\Rightarrow\;\varepsilon=-1.5 || Our baker at a price of 6. It fits: $-100\cdot\frac{6}{400}=-1.5$.
%%

### Step 7. When only a few are left
Two petrol stations opposite each other. If A cuts the price, B follows at once, and both have less. So nobody moves. Or both want to be cheaper, and the price falls to cost, *although there are only two*. Which of the two happens depends on how well one can see and punish the other. Authorities measure concentration with the **HHI**, the sum of the squared market shares.
%% Four firms with 30, 30, 20, 20
30^2+30^2+20^2+20^2=2{,}600 || Concentrated.
2\cdot20\cdot20=800 || By this amount it would rise if the two small ones merged. This will be examined closely.
%%`,
      map: R`| At the counter | Economics | Our number |
|---|---|---|
| What the next loaf brings in | $MR$, marginal revenue | 1.99 |
| What the next loaf costs | $MC$, marginal cost | 2 |
| The plank is level | $MR=MC$ | price 6, 400 loaves |
| Stands beside it and watches | fixed costs | 1,200 |
| Other bakers smell the bread | entry of competitors | 400 a day disappear |

**The buffet that is already paid for.** You have paid the entrance fee. Do you take another piece? You only ask whether *this piece* still tastes good. The entrance fee decided whether you came, not how much you eat.

> Where the picture stops being true: a baker cannot try eight prices a day without annoying customers. He finds the best one by guessing, and often sticks to what the neighbour does.`,
      check: R`?? The rent of the bakery rises by 300 a day. What is the new best price?
- About 0.75 higher
+ Unchanged
- Lower
= At every price the profit falls by 300, so the best one remains the best. The rent matters only for the question whether to go on.
??
?? A price rise of 10% lowers sales by 4%. Revenue …
+ rises
- falls
= Elasticity −0.4: customers hardly react. 1.10 · 0.96 = 1.056.
??
?? A company has earned 30% on its capital for 20 years in a business without entry barriers. What should an analyst think?
- Excellent management
+ There is a barrier that I have not yet understood, or the figures are wrong
= Without protection competitors would have come long ago. Look for the moat.
??`,
      traps: R`Price is cost plus a surcharge :: The customers decide on the price. Costs only decide whether it is worthwhile.
A monopolist can demand any price :: Any price, but not any quantity at that price. Even it has a best price.
Zero economic profit means the owner earns nothing :: It means a normal wage and normal interest on one's capital, no more.`,
      try: R`Demand: at a price of 20 nobody buys, for every unit less there are 50 more. Marginal cost 4, fixed costs 2,000. (a) Best price? (b) Profit? (c) Elasticity there?
++ Solution
1. Halfway between 20 and 4: **12**.
2. $400\cdot8-2{,}000=1{,}200$.
3. $-50\cdot12/400=-1.5$; check: $8/12=1/1.5$.
++`,
      sum: R`1. A firm expands until the next unit brings in exactly what it costs.
2. Fixed costs decide whether one does business, not at what price.
3. Excess profit attracts competitors, so lasting profits need a reason.
4. The less customers react to the price, the higher the markup.
5. With a few sellers everything depends on how they react to one another.`,
      viz: { ecSee: root => Z.bars(root, { title: 'What price do you set?', note: 'At a price of 10 nobody buys. Each unit less brings 100 more customers. A loaf costs 2.', signed: true, max: 1900, sliders: [['p', 'Price of a loaf', 2, 10, .25, 4, f(2)], ['r', 'Rent and ovens a day', 0, 1800, 100, 1200, f(0)], ['b', 'Other bakeries', 0, 4, 1, 0, f(0)]],
        rows: v => { const q = 100 * (10 - v.p) / (1 + v.b), m = q * (v.p - 2); return [['Loaves, your share', q, f(0)(q), C.water], ['Earned at the counter', m, f(0)(m), C.ok], ['After the rent', m - v.r, sg(0)(m - v.r), m < v.r ? C.bad : C.hot]]; },
        out: v => { const q = 100 * (10 - v.p) / (1 + v.b), m = q * (v.p - 2); return `<span>${Math.abs(v.p - 6) < .13 ? '<b>The best price.</b> Now change the rent: does the best price move?' : 'Try a little higher and a little lower.'} ${m < v.r && m > 0 ? 'A loss, but smaller than with a closed shop.' : ''}</span>`; } }), ecBake: root => G(root, 'The best price', 'Profit of the bakery per day', { x: [2, 10, 'Price of a loaf'], y: [-1300, 700, 'Profit'], vline: 6 }, [
        ['Alone in the village', p => (1000 - 100 * p) * (p - 2) - 1200, 'Alone', 'Highest point at 6: profit of 400.'],
        ['Rent 300 higher', p => (1000 - 100 * p) * (p - 2) - 1500, 'Dearer rent', 'The whole hill sinks. The top stays at 6.'],
        ['With a competitor', p => Math.max(0, 750 - 125 * p) * (p - 2) - 1200, 'A competitor', 'There are fewer customers, and they leave earlier. The hill is lower and lies further to the left. No price brings a profit any more: one of the two will give up.']]) }
    },
    cycles: {
      before: R`- What firms look at: [firms and markets](@econ:markets).`,
      ask: R`A manufacturer has **100 machines** and replaces **10** each year. Then demand for its goods falls by **5%**. **By how much do orders at the machine builder fall?** Five per cent? No: **by half.**`,
      like: R`**The end of the whip.** Your hand moves a few centimetres, the end of the whip flies through the air. In the supermarket demand falls by 5%. The factory needs 5 machines fewer *out of 100*. But it only buys **10** each year. For the machine builder the 5 are not five per cent, but *half*.

The longer a thing lasts, the longer the whip. Move your hand:

<viz ecWhip>`,
      steps: R`### Step 1. Do the arithmetic
%% What is ordered?
10+0=10 || Normal year: replacement only.
10-5=5 || Demand −5%: 95 machines are enough. **−50%.**
10+5=15 || Demand +5%: 105 are needed. **+50%.**
%%
This is the **accelerator**. For this reason the shares of machine builders swing violently, and those of supermarkets hardly at all.

### Step 2. My spending is your income
The machine builder cancels overtime. Its workers postpone the new car. The car dealer dismisses somebody. Nobody has become less capable, and yet everyone produces less, *because everyone expects less*. A business cycle always needs two things:
1. a **shock** (interest rates, oil, a burst bubble, a pandemic), and
2. something that **amplifies** it.

### Step 3. Three amplifiers
| Amplifier | How? |
|---|---|
| **Investment** | the accelerator from above |
| **Inventories** | sales fall from 100 to 95, but the shelves are too full: only 88 are produced until they are empty |
| **Credit** | house prices up, more security, more loans, prices up … and the same backwards |

If credit was involved, a recession lasts longer. Households and banks have to repair their finances for years.

### Step 4. The four phases, and how you recognise them
| Phase | Activity | Unemployment | Inflation | Usually good |
|---|---|---|---|---|
| Recovery | rises from a low level | still high | falls or low | shares, especially cyclical ones |
| Expansion | above trend | low | begins to rise | shares, commodities |
| Slowdown | growing more slowly | lowest | high | defensive shares, cash |
| Recession | falls | jumps | falls | government bonds |

### Step 5. Who arrives when?
%% Three groups of indicators
\text{leading} || Orders, building permits, **yield curve**, share prices. Before the others.
\text{coincident} || Production, incomes, sales.
\text{lagging} || Unemployment, inflation of services, loan losses. Last.
%%
This is why the news is at its worst when prices are already rising. Shares usually reach their lowest point some months before the economy.

<viz ecCycle>

### Step 6. Unemployment is not all the same
- **Frictional**: between two jobs. Unavoidable, even healthy.
- **Structural**: the miner cannot program. A programme for the economy hardly helps, training does.
- **Cyclical**: there is too little demand. Only here do lower interest rates and government spending help.

### Step 7. Why does it end?
Usually not because of old age. Often the central bank ends the boom because inflation is rising; or a bubble bursts. Economists argue about the remedy: *Keynesians*: the state must fill the gap. *Monetarists*: steady money. *New classical*: leave it alone, the cycle is a sensible reaction. Each is right in some recessions.`,
      map: R`| With the whip | Business cycle | Our number |
|---|---|---|
| Hand | demand for goods | −5% |
| End of the whip | orders for machines | −50% |
| Length of the whip | lifetime of the machines | 10 years |
| Whip in the other direction | upswing | +50% |

**The queue at the theatre exit.** One person walks a little more slowly because he thinks the door is locked. The one behind him slows down too. In the end everybody stands still, and the door was open all the time. *Each person's spending is another person's income.* If everybody waits, there is a reason to wait.

> Where the picture stops being true: a whip swings evenly. Economic cycles last for two years or twelve, and nobody rings a bell when the direction changes.`,
      check: R`?? Which industry will suffer most in a recession?
- Food
- Electricity
+ Trucks
= Durable, dear, can be postponed, and subject to the accelerator.
??
?? Unemployment is still rising, but share prices have been climbing for three months. Is something wrong?
- Yes, the market is mistaken
+ No: unemployment is a lagging indicator, prices a leading one
= They look at different points in time.
??
?? A country has 5% unemployment, all of it structural and frictional. The government spends more. What happens?
+ Above all prices and wages rise
- Unemployment falls permanently to 3%
= There is no unused demand gap. This level is called the natural rate.
??`,
      traps: R`A recession means that people are lazier or machines worse :: Everything is still there. What is missing is spending.
The cycle has a fixed length :: Expansions have lasted from one year to more than ten. The word *cycle* is misleading.
When the figures are good one should buy :: When everyone can see that they are good, this is already in the price.`,
      try: R`A firm has 200 lorries and replaces 20 a year. Demand +8%. (a) Orders? (b) Change? (c) And if demand stays at the new level the year after?
++ Solution
1. $20+16=36$.
2. +80%.
3. Around 21–22 for replacement: **−40%**, although demand has not fallen at all. The accelerator reacts to growth, not to the level.
++`,
      sum: R`1. A cycle arises when a shock meets amplifiers, since the spending of one is the income of another.
2. Investment swings far more than demand, because it depends on its change.
3. Inventories and credit amplify in both directions.
4. Shares and orders run ahead, unemployment and inflation limp behind.
5. Only cyclical unemployment can be fought with more demand.`,
      viz: { ecWhip: root => Z.bars(root, { title: 'From the hand to the end of the whip', note: 'Factory with 100 machines. The longer a machine lasts, the fewer are replaced each year.', signed: true, max: 160, sliders: [['d', 'Demand for the goods', -15, 15, .5, -5, v => sg(1)(v) + '%'], ['l', 'A machine lasts for … years', 2, 25, 1, 10, f(0)]],
        rows: v => { const r = 100 / v.l, o = Math.max(0, r + v.d), c = 100 * (o / r - 1); return [['The hand: goods', v.d, sg(1)(v.d) + '%', C.water], ['The end of the whip: machines', c, sg(0)(c) + '%', c < 0 ? C.bad : C.ok]]; },
        out: v => { const r = 100 / v.l; return `<span>Normal: ${f(1)(r)} machines a year. Now: <b>${f(1)(Math.max(0, r + v.d))}</b>. ${r + v.d <= 0 ? 'Not a single order, and yet the factory is still running at almost full speed.' : ''}</span>`; } }), ecCycle: root => { const c = (t, lag) => Math.sin(2 * Math.PI * (t - lag) / 8); G(root, 'Who arrives when?', 'Schematic: a cycle of eight years', { x: [0, 12, 'Years'], y: [-1.3, 1.3, 'Compared with trend'] }, [
        ['Economy', t => c(t, 0), 'The economy', 'Production and income around their trend.'],
        ['Share prices', t => .9 * c(t, -.7), 'Leading', 'They turn earlier, up and down. When things look worst, they are already rising.'],
        ['Unemployment (reversed)', t => .8 * c(t, 1), 'Lagging', 'Firms hire and dismiss late. When unemployment improves, the recovery is long under way.']]); } }
    },
    fiscal: {
      before: R`- My spending is your income: [business cycles](@econ:cycles).`,
      ask: R`The government has a road built for **100**. People pay **25%** tax, save **20%** of the rest, and buy **a fifth** of what they consume abroad. **By how much does the income of the country rise?** By 100, by less, or by **192**? And who pays for it: does the debt become dangerous?`,
      sym: R`d | Debt ratio | Public debt as a per cent of annual output.
g | Nominal growth | By how many per cent output grows, including inflation.
r | Interest rate on the debt | What the state pays on average.
pb | Primary balance | Revenue minus spending before interest; positive: surplus.`,
      like: R`**The tip that travels through the village.** You give the baker 100. He puts some aside, pays tax, buys something from the shoemaker in the next village, and gives the rest, 48, to the innkeeper here. The innkeeper gives 23 to the carpenter, he gives 11 to the baker … The same hundred makes **several people richer**, but each round is smaller, because at each stop something drops through a hole: tax, savings, imports.

The larger the holes, the shorter the journey:

<viz ecTip>`,
      steps: R`### Step 1. Follow the money
%% What becomes of 100?
100\cdot0.75=75 || After tax.
75\cdot0.8=60 || Is spent.
60\cdot0.8=48 || Of this at home. For somebody this is new income!
48\cdot0.48=23 || And from this 23 again, then 11, 5 …
\frac{100}{1-0.48}=192 || All rounds together. **Multiplier 1.92.**
%%

<viz ecMult>

### Step 2. Why it is usually less in reality
- The central bank fears inflation and raises rates.
- The state borrows, interest rises, private builders give up (**crowding out**).
- People save because they expect higher taxes later (**Ricardian equivalence**).
- The road is ready only when the recession is over (**lag**).

Measured values: mostly **0.5 to 1.5**. High if many are out of work and interest rates are near zero, low in a boom and in a small open country. So the question is not "does it work?" but "**in which situation?**"

### Step 3. Give it away or build?
| 100 for | Of which spent at once | Effect |
|---|---|---|
| Tax cut for the rich | perhaps 40 | small |
| Benefits for the unemployed | almost all | large |
| Building a road | all, but slowly | large, late |

### Step 4. The state that acts by itself
In a recession taxes fall and unemployment benefit rises, without anyone voting on it. These **automatic stabilisers** act immediately. That is why a deficit in a recession is no proof of careless policy. To judge the *will* of a government, look at the **structural** balance, as if the economy were in a normal state.

### Step 5. When is debt dangerous?
A state never has to repay everything. It has to ensure that debt does not run away from income.
%% The only formula you need
\Delta d\approx(r-g)\,d-pb || New debt ratio minus old.
(3.5\%-2.5\%)\cdot110=1.1 || Debt 110%, interest 3.5%, growth 2.5%: a surplus of 1.1% before interest keeps it stable.
(2\%-4\%)\cdot110=-2.2 || Interest 2, growth 4: the ratio *falls* by 2.2, even without any saving.
%%

<viz ecDebt>

### Step 6. The trap
Investors begin to doubt. They demand 6 instead of 3%. Because of this the debt really does grow, so the doubt was justified. **Doubt makes itself true.** A state with its own currency has a way out: its central bank can buy the debt (and perhaps create inflation). A state in a currency union does not.

### Step 7. Judging a tax
Four questions: *Does it bring in enough? Does it change behaviour as little as possible (or precisely as intended)? Is it fair? Is it simple?* No tax fulfils all four. And whoever *pays* it is not necessarily whoever *bears* it: a tax on wages may be borne by firms, workers or customers.`,
      map: R`| In the village | Fiscal policy | Our number |
|---|---|---|
| Your hundred | government spending | 100 |
| Holes at each stop | tax, saving, imports | 48 of 100 go on |
| All rounds together | multiplier | 1.92, that is 192 |
| "I would rather save, taxes will rise" | Ricardian equivalence | the journey ends early |

**The thermostat.** Nobody has to vote when it gets colder: the heating starts by itself. Unemployment benefit and progressive tax are such a thermostat (*automatic stabilisers*). Whoever sees a high gas bill in winter should not conclude that somebody has been wasting energy.

> Where the picture stops being true: a village that is already working at full capacity cannot bake more bread. Then the tip only raises the prices.`,
      check: R`?? A country imports 60% of what it consumes. Its multiplier is …
- large
+ small
= The money soon leaves the country and helps its neighbours.
??
?? The deficit rises from 2 to 5% during a recession, without new laws. What has happened?
+ Automatic stabilisers
- Loose policy
= Fewer taxes, more benefits. The structural balance is unchanged.
??
?? Debt 60%, interest 5%, growth 3%, primary deficit 1%. Change of the ratio in a year?
- −0.2
- +1.2
+ +2.2
= (5 − 3)% · 60 = 1.2, plus 1.0.
??`,
      traps: R`A state must budget like a household :: When a household saves, its salary does not fall. When the state saves, its citizens' income and thus its own revenue falls.
A debt of 100% of output means bankruptcy :: Japan has had more than double for years, others failed at 60%. Interest, growth, currency and trust decide.
A tax is borne by whoever transfers it :: The one who can least avoid it bears it.`,
      try: R`Tax 30%, saving 10%, imports 30% of consumption. (a) Multiplier? (b) Debt 90%, r = 4%, g = 3%: which primary balance keeps the ratio stable?
++ Solution
1. $0.7\cdot0.9\cdot0.7=0.441$; $1/(1-0.441)=1.79$.
2. A surplus of 0.9% of output.
++`,
      sum: R`1. Government spending passes through many hands, and in each round taxes, savings and imports take their share.
2. In reality the multiplier lies between about 0.5 and 1.5, depending on the situation.
3. Automatic stabilisers act without any decision, so only the structural balance shows what a government wants.
4. Debt is dangerous if its interest rate stays above growth and there is no primary surplus.
5. Doubts of investors raise interest rates and can thus make themselves come true.`,
      viz: { ecTip: root => (() => { const M = v => (1 - v.t / 100) * (1 - v.s / 100) * (1 - v.m / 100); Z.bars(root, { title: 'How far does the hundred travel?', note: 'Income of the village in each round.', max: 105, sliders: [['t', 'Tax', 0, 60, 5, 25, v => f(0)(v) + '%'], ['s', 'Saved', 0, 80, 5, 20, v => f(0)(v) + '%'], ['m', 'Bought abroad', 0, 80, 5, 20, v => f(0)(v) + '%']],
        rows: v => { const k = M(v); return [0, 1, 2, 3, 4].map(i => [['Baker', 'Innkeeper', 'Carpenter', 'Teacher', 'Gardener'][i], 100 * k ** i, f(0)(100 * k ** i), [C.water, C.ok, C.hot, C.soft, C.bad][i]]); },
        out: v => { const k = M(v); return `<span>All rounds together: 100 / (1 − ${f(2)(k)}) = <b>${f(0)(100 / (1 - k))}</b>.</span>`; } }); })(),
        ecMult: root => W(root, 'Where do the 192 come from?', 'New income in each round', [
          ['Round 1', 'The construction company and its workers.', 'Road', '100', 100],
          ['Round 2', 'The workers buy bread and shoes at home.', '100 · 0.48', '48', 48],
          ['Round 3', 'The baker and the shoemaker spend.', '48 · 0.48', '23', 23],
          ['Round 4', 'It fades away.', '23 · 0.48', '11', 11],
          ['All others', 'Infinitely many, but smaller and smaller. Together 192.', 'Rest', '10', 10]]),
        ecDebt: root => { const f = (r, g, pb) => t => { const q = (1 + r) / (1 + g); return 110 * q ** t - pb * (Math.abs(q - 1) < 1e-9 ? t : (q ** t - 1) / (q - 1)); }; G(root, 'Three futures of the same debt', 'Debt ratio, 110% today', { x: [0, 20, 'Years'], y: [40, 260, 'Per cent of output'], zero: false }, [
          ['Interest 2%, growth 4%', f(.02, .04, 0), 'Good times', 'Without any saving the ratio melts away. This is how many countries got rid of their war debts.'],
          ['Interest 3.5%, growth 2.5%, surplus 1.1%', f(.035, .025, 1.1), 'Balanced', 'A modest surplus keeps it stable.'],
          ['Interest 6%, growth 2%, no surplus', f(.06, .02, 0), 'Doubt', 'The debt doubles in 18 years. Investors know this calculation, and therefore they will not wait so long.']]); }
      }
    },
    monetary: {
      before: R`- Present value: [the time value of money](@quant:tvm).
- Cycles and inflation: [business cycles](@econ:cycles).`,
      ask: R`Inflation is **4%** instead of **2%**. The central bank raises **one** interest rate, at which only banks do business with it. **How does this make bread cheaper in the supermarket?** And why does a bank raise rates by *more* than inflation has risen?`,
      sym: R`r^* | Neutral real rate | Interest rate after inflation at which the economy is neither stimulated nor braked.
\pi^* | Inflation target | Usually 2 per cent.`,
      like: R`**The shower in an old hotel.** The water is too hot. You turn the tap to cold, and *nothing* happens. You turn further. Still nothing. After a minute ice-cold water comes. The central bank showers like this every day: what it turns today reaches people in 12 to 24 months.

So it must not turn until it is right. It must stop **before** it feels right. Try it:

<viz ecShower>`,
      steps: R`### Step 1. Where does money come from?
Not from the printing press. If a bank grants you a mortgage of 200,000, it writes 200,000 in your account. At that moment new money has come into being. When you repay, it disappears. The central bank does not control the quantity but the **price**.

### Step 2. Five paths from one rate to the supermarket
%% The rate rises from 2% to 4%
\text{1. credit}:\; 1{,}272\to1{,}584 || Monthly payment for 300,000 over 25 years. Some families no longer buy a house.
\text{2. wealth} || Shares and houses fall because the future is discounted more heavily. People feel poorer.
\text{3. banks} || They lend more cautiously.
\text{4. currency} || Money flows in from abroad, the currency rises, imported goods become cheaper.
\text{5. expectations} || Everyone sees: they are serious. Wage demands become more moderate.
%%
All five lead to *less demand*, and shops with fewer customers do not raise their prices. The fifth is the cheapest and the strongest: if everyone believes in 2%, everyone plans with 2%, and then it is 2%.

### Step 3. The ship and its wake
The effect comes after **12 to 24 months**. A central bank steers by a forecast. Therefore it often does too much or too little, and is criticised in both cases.

<viz ecLag>

### Step 4. What is high?
5% is *loose* at an inflation of 8% and *tight* at 1%. What counts is the **real rate**. The one that neither stimulates nor brakes is called **neutral**, for example 1% real, so 3% at an inflation of 2.

### Step 5. A rule of thumb
%% Taylor rule
\text{rate}=r^*+\pi+0.5(\pi-\pi^*)+0.5\cdot\text{gap} || The gap: by how much the economy runs above normal.
1+4+0.5\cdot2+0.5\cdot1=6.5\% || Inflation 4, target 2, gap +1.
1+5+0.5\cdot3+0.5\cdot1=8\% || Inflation one point higher: the rate rises by **1.5**.
%%
Why 1.5 instead of 1? If inflation rises by 1 and the rate too, the *real* rate is unchanged, and nothing brakes. In the seventies this was the mistake.

### Step 6. When the rate is at zero
Lower is hardly possible, since otherwise people would hoard banknotes. What remains:
- **Quantitative easing**: the central bank buys long bonds and pushes *long* interest rates down.
- **Forward guidance**: "we will stay at zero for two years."
- Cooperation with fiscal policy.
But one can pull with a string, not push: if nobody wants to borrow, cheap money does not help (**liquidity trap**).

### Step 7. Why 2 and not 0?
Quality improvements are measured imperfectly, so measured 2% is a little less in truth. Real wages can adjust without anyone's pay being cut on paper. And there is room to lower rates in a crisis.`,
      map: R`| In the bathroom | Monetary policy | Our number |
|---|---|---|
| Too hot | inflation above the goal | 4% instead of 2% |
| The tap | one short interest rate | 2% → 4% |
| Pipe through the old building | five paths to the supermarket | credit, wealth, banks, currency, expectations |
| Minute until it arrives | lag | 12 to 24 months |
| Whether it feels cold depends on what you had before | real rate | 5% can be loose or tight |

**Why turn by more than it has got hotter?** If inflation rises by 2 and the rate by only 2, borrowing has not become dearer in real terms. The tap has only followed the boiler. To cool, one has to turn further.

**Who gets the new money first?** Ten people have 10 each, and ten loaves are for sale. A loaf costs 10. Now everybody is to receive 40 more. If all get it at the same moment, a loaf costs 50 and nobody is better off. But the money is handed out *one after the other*. The first one has 50 and quickly buys five loaves at the old price. The other nine then have 450 together for the remaining five loaves, so 90 each. The amount of money and bread is the same, and yet the first eats five loaves and most of the others none. New money does not reach all prices and wages at the same time, and whoever is paid last pays the bill. (After [an answer on Personal Finance Stack Exchange](https://money.stackexchange.com/a/7842). The numbers are ours.)

> Where the picture stops being true: water does not listen. People do: if everybody believes that it will soon be pleasantly warm, they already behave as if it were.`,
      check: R`?? Inflation rises from 3 to 6%, the rate from 4 to 6%. Policy has become …
- tighter
+ looser
= Real rate before: +1. Now: 0.
??
?? A bank grants a loan of 50,000. What happens to the quantity of money?
+ It rises by 50,000
- Nothing, the bank passes on savings
= It writes the amount in the account. It is limited by demand, capital and risk, not by a vault.
??
?? Which is most helpful to a central bank?
+ That people believe it
- That it has much gold
= With credible policy expectations hardly move, and every step may be smaller.
??`,
      traps: R`The central bank sets all interest rates :: It sets the shortest. Ten-year ones contain expectations and a premium. They can fall when it raises.
More central bank money leads to inflation at once :: From 2009 on it multiplied, and inflation remained low, because banks kept it.
Higher rates lower inflation tomorrow :: In one to two years. Until then the bank takes the blame for both.`,
      try: R`Neutral real rate 0.5%, target 2%. (a) Rate by the Taylor rule with inflation 1% and gap −3%? (b) What does this mean?
++ Solution
1. $0.5+1+0.5\cdot(-1)+0.5\cdot(-3)=-0.5\%$.
2. Below zero: the bank lowers to zero and needs other tools.
++`,
      sum: R`1. Banks create money by lending; the central bank controls its price.
2. A higher rate acts through credit, wealth, banks, the currency and expectations.
3. The effect takes one to two years, so policy follows forecasts.
4. What counts is the real rate, and therefore the rate must rise by more than inflation.
5. Near zero long bonds are bought and promises are made, but nobody can be forced to borrow.`,
      viz: { ecShower: root => (() => { const run = v => { const T = [], r = []; let x = 4; for (let t = 0; t < 24; t++) { const past = t >= v.d ? r[t - Math.round(v.d)] : 0; x += -.35 * past + .02 * (4 - x); T.push(x); r.push(v.k * (x - 2)); } return T; }; Z.base(root, { title: 'Turning the tap with a delay', note: 'Inflation starts at 4%, the goal is 2%. Each step is a quarter.', sliders: [['k', 'How strongly you turn', .05, 1, .05, .6, f(2)], ['d', 'Delay in quarters', 0, 8, 1, 5, f(0)]],
        draw(v, W) { const T = run(v), h = 236, X = i => 34 + (W - 48) * i / 23, y = q => 14 + 180 * (8 - Math.max(-2, Math.min(8, q))) / 10; let q = [0, 2, 4, 6].map(z => Z.L(34, y(z), W - 14, y(z), z === 2 ? C.ok : C.line, z === 2 ? 2 : 1, z === 2 ? '6 5' : 0) + Z.T(28, y(z) + 4, z + '%', { a: 'end', c: C.soft, s: 12 })).join(''); q += '<path d="' + T.map((t, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + y(t).toFixed(1)).join(' ') + '" fill="none" stroke="' + C.hot + '" stroke-width="3"/>' + Z.T(W / 2, 222, 'six years', { c: C.soft }); const w = Math.max(...T.slice(8)) - Math.min(...T.slice(8)); return { svg: q, h, out: `<span>${w > 2.5 ? '<b>Hot, cold, hot:</b> you turn too strongly for this delay.' : Math.abs(T[12] - 2) > .8 ? 'Too timid: after three years it is still not right.' : '<b>Well showered.</b>'}</span>` }; } }); })(), ecLag: root => G(root, 'Why patience is needed', 'Schematic: the rate rises in year 1', { x: [0, 5, 'Years'], y: [0, 6, 'Per cent'] }, [
        ['Central bank rate', t => 2 + 2.5 * Math.min(1, Math.max(0, t - .8) / .8), 'The rate', 'Within a few months from 2 to 4.5%.'],
        ['Demand (growth)', t => 2.6 - 1.9 * Math.exp(-((t - 2.5) ** 2) / .7), 'First demand', 'About a year later fewer houses are built and fewer cars are bought.'],
        ['Inflation', t => 4.6 - 2.5 / (1 + Math.exp(-3 * (t - 3))), 'Then prices', 'Only then does inflation fall. In year 2 everyone writes: "it does not work".']]) }
    },
    trade: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A surgeon types **twice as fast** as the secretary. **Should the surgeon type the letters personally?** And what does this have to do with the question whether a rich country should buy cheese from a poor one, although it is better at making cheese?`,
      like: R`**Doing the dishes in a shared flat.** Anna is faster at everything: she cooks in 1 hour (Bela 4) and does the dishes in half an hour (Bela 1). Should Anna do everything? In the time in which she washes the dishes, she could have cooked half a meal. Bela gives up only a quarter of a meal. So **Bela washes, Anna cooks**, and both have more free time. It does not matter who is better. What matters is who gives up less.

<viz ecDish>`,
      steps: R`### Step 1. What do you give up for it?
In an hour the surgeon could type ten letters, or operate for 1,000. So a letter costs 100. The secretary would earn 20 in that hour and types five: a letter costs 4. *It does not matter who is faster. What matters is who gives up less.*
> **Comparative advantage**: everyone does what costs them least in terms of what they give up.

### Step 2. Now with two countries
Output per worker and year:
| | Machines | or cheese (t) | One tonne of cheese costs … |
|---|---|---|---|
| **Northland** | 12 | 6 | 2 machines |
| **Southland** | 4 | 4 | **1 machine** |

Northland is better at *both* (**absolute advantage**). But cheese is cheaper in Southland.
%% Agree on 1.5 machines per tonne
2-1.5=0.5 || Northland saves half a machine per tonne compared with its own cheese.
1.5-1=0.5 || Southland gets half a machine more than it gives up.
%%
**Both gain**, although one is better at everything. Any price between 1 and 2 works.

<viz ecTrade>

### Step 3. Where do the differences come from?
- **Technology** (Ricardo): some know more.
- **Endowment** (Heckscher and Ohlin): much land, so wheat; many people, so textiles; much capital, so machines.
- **Size and variety**: Germany and France sell each other cars, because large factories are cheaper and people like choice.

### Step 4. Who loses?
"The country gains" does not mean "everyone gains". The weaver in Northland loses their job. In theory the winners could compensate the weaver and would still be better off. In practice they seldom do.

### Step 5. A tariff, calculated
World price 10, tariff 2. At home, 50 are bought at 10 (20 of them produced at home), and 40 at 12 (24 produced at home).
%% Who pays, who receives?
-\,2\cdot\frac{50+40}{2}=-90 || Buyers: they pay more and buy less.
+\,2\cdot\frac{20+24}{2}=+44 || Domestic producers.
+\,2\cdot(40-24)=+32 || The state, on 16 imported units.
-90+44+32=-14 || **The country loses 14.** Nobody gets these.
%%
A **quota** has the same effect on the price, but the 32 often go to the foreign sellers. This is even worse.

### Step 6. Why does it happen all the same?
The 44 go to a few firms that know exactly what they gain. The 90 are spread over millions who each lose a few cents and do not notice. The few organise themselves. There are also better reasons: security of supply, young industries, an answer to subsidies.

### Step 7. The balance of payments always balances
If a country buys more than it sells, somebody must lend it the difference or buy its assets.
%% An identity, not a theory
\text{current account}+\text{capital and financial account}=0 || A deficit in goods means: foreigners are acquiring claims.
%%
A trade deficit is therefore the mirror image of *too little saving* at home. A tariff changes this hardly at all.`,
      map: R`| In the shared flat | Trade | Our number |
|---|---|---|
| Better at everything | absolute advantage | Northland: 12 and 6 |
| What one gives up meanwhile | opportunity cost | 2 against 1 machine |
| Who washes, who cooks | comparative advantage | Southland makes cheese |
| "For one meal you wash three times" | terms of trade | 1.5 |

**The magic box.** An inventor has a box: you put grain in at the front, cars come out at the back. Everybody admires him. Then it turns out that behind the box there is a harbour. Is the invention any less valuable now? Trade is a technology.

> Where the picture stops being true: in the flat both gain. In a country the one who used to make the cheese loses his job, and "the country gains" does not pay his rent.`,
      check: R`?? Country A: 10 cars or 5 t of wheat. Country B: 3 cars or 3 t. Who should grow wheat?
- A, since 5 is more than 3
+ B
= In A a tonne costs 2 cars, in B only 1.
??
?? What is the usual effect of a tariff on the country as a whole (if it is too small to influence world prices)?
- Gain
+ Loss
- Zero
= Domestic producers and the state gain less than buyers lose.
??
?? A country has the same advantage in everything: exactly twice as good in all goods. Does trade pay?
- Yes, twice as much
+ No, there is no comparative advantage
= The prices in terms of the other good are the same everywhere. But size and variety could still be reasons.
??`,
      traps: R`Whoever is better at everything need not trade :: Precisely then it pays to concentrate on what one is *most* better at.
Exports are good, imports bad :: One exports *in order to* import. Imports are what one gets for it.
Foreign countries pay the tariff :: The importer pays it, and mostly passes it on to customers.`,
      try: R`World price 20, tariff 5. Home consumption falls from 80 to 65, home production rises from 30 to 40. (a) Loss of buyers? (b) Producers? (c) State? (d) Country?
++ Solution
1. $5\cdot72.5=362.5$.
2. $5\cdot35=175$.
3. $5\cdot25=125$.
4. $-62.5$.
++`,
      sum: R`1. Not who is better counts, but who gives up less.
2. Both sides gain at any price between their two costs.
3. The country gains, but within the country there are losers.
4. A tariff costs buyers more than producers and the state receive.
5. A trade deficit is always financed by foreigners and mirrors low saving at home.`,
      viz: { ecDish: root => (() => { Z.bars(root, { title: 'What does a tonne of cheese cost, measured in machines?', note: 'What a worker produces in a year. Whoever gives up less should make the cheese.', max: 4.5, sliders: [['nm', 'Northland: machines', 2, 16, 1, 12, f(0)], ['nc', 'Northland: cheese', 2, 12, 1, 6, f(0)], ['sm', 'Southland: machines', 2, 16, 1, 4, f(0)], ['sc', 'Southland: cheese', 2, 12, 1, 4, f(0)]],
        rows: v => [['Northland gives up per tonne', v.nm / v.nc, f(2)(v.nm / v.nc) + ' machines', C.water], ['Southland gives up per tonne', v.sm / v.sc, f(2)(v.sm / v.sc) + ' machines', C.hot]],
        out: v => { const a = v.nm / v.nc, b = v.sm / v.sc; return `<span>${Math.abs(a - b) < .01 ? 'Both give up the same: trade brings nothing.' : `<b>${a < b ? 'Northland' : 'Southland'}</b> makes the cheese. Every price between ${f(2)(Math.min(a, b))} and ${f(2)(Math.max(a, b))} helps both.`} ${v.nm > v.sm && v.nc > v.sc ? 'And this although Northland is better at both.' : ''}</span>`; } }); })(), ecTrade: root => W(root, 'One worker in each country', 'Together, first without and then with trade', [
        ['Without trade', 'Each splits the time: half machines, half cheese. Northland 6 + 3, Southland 2 + 2.', 'Machines / cheese', '8 / 5', 60],
        ['Specialise', 'Southland makes only cheese (4 t). Northland makes just 1 t, for which 1/6 of the time is enough.', 'Cheese', '5', 60],
        ['And the rest?', 'In the other 5/6 of the time Northland builds machines.', 'Machines', '10', 100],
        ['With trade', 'The same amount of cheese and two machines more. Nobody worked longer.', 'Machines / cheese', '10 / 5', 100]]) }
    },
    fxregime: {
      before: R`- Interest rates and what a central bank does: [monetary policy](@econ:monetary).`,
      ask: R`A country has fixed its currency to the dollar. You believe there is a **5%** chance that this will break within a month; then the currency falls by **25%**. Betting on it costs **0.5%** a month in interest. **Do you bet? And how high must the central bank raise interest rates so that you do not?**`,
      like: R`**The dam that must not break.** A peg is a dam in front of a lake. As long as it holds, it is wonderfully calm behind it: no waves, everything can be planned. A free currency is a beach: small waves every day, but no flood. The danger of the dam is not that it leaks a little. The danger is that **it holds, holds, holds, and then not at all**.

That is why betting against it is so tempting: one loses a little if it holds and wins a lot if it breaks. Set how safe people consider it to be:

<viz ecDam>`,
      steps: R`### Step 1. Calculate the bet
%% Expected gain for a month
0.05\cdot25-0.95\cdot0.5=+0.78\% || In 19 of 20 cases you lose half a per cent. Once you gain 25.
%%
You bet, and so do all the others. This is a **one-sided bet**.
%% What would stop you?
\frac{0.05\cdot25}{0.95}=1.3\%\text{ a month} || About **16% a year**, in a country that may be in recession.
%%
That is why such currencies fall although there are still reserves: the government can bear it no longer.

<viz ecPeg>

### Step 2. The law behind it
Of three good things a country can have only **two**:
| | Fixed rate | Free capital | Own interest rate |
|---|---|---|---|
| Hong Kong | ✓ | ✓ | ✗ |
| China (for a long time) | ✓ | ✗ | ✓ |
| Britain, Japan | ✗ | ✓ | ✓ |

Why? If the American rate is 5% and yours 2%, with a fixed rate and open borders everybody moves their money to America. Then your reserves run out, or you raise your rate to 5 as well. This is the **impossible trinity**.

### Step 3. Why does anyone fix at all?
Whoever has a history of inflation *borrows credibility*. Trade becomes easier to plan. The price: the shock absorber is missing. If exports collapse, a free currency falls by 15%, and all goods are cheaper overnight. With a fixed rate, wages have to fall by 15%. This takes years and means unemployment, as in Greece after 2010.

### Step 4. From firm to free
Foreign currency as one's own → currency board → fixed rate → crawling peg → band → managed float → free float. The further to the left, the more credible and the more rigid.

### Step 5. Does a weaker currency help trade?
Currency −10%. Exports rise in quantity, but imports cost more.
%% Marshall–Lerner (balanced trade to begin with)
|\varepsilon_X|+|\varepsilon_M|>1 || The sum of the price elasticities of exports and imports must exceed 1.
0.2+0.3=0.5 || In the first months: contracts have been signed. The balance gets *worse*.
0.8+0.7=1.5 || After two years: better.
%%
Drawn over time it looks like a **J**.

### Step 6. What moves a free currency?
- *Very long*: price levels ([purchasing power parity](@derivs:fx)).
- *Medium*: interest rates in real terms, trade, debts.
- *Short*: risk appetite. In a panic money flows into dollars, yen and francs.
- **Carry trade**: borrow at 1%, invest at 6%. Many small gains, and then one very large loss.

### Step 7. Early signs
Currency too dear in real terms, a persistent current account deficit, **short-term debts in foreign currency**, falling reserves, weak banks. The third is the most dangerous: when the currency falls, debts rise, for everyone at the same time.`,
      sym: R`\varepsilon_X | Price elasticity of exports | How strongly foreign buyers react to the price.
\varepsilon_M | Price elasticity of imports | How strongly domestic buyers react to the price of foreign goods.`,
      map: R`| At the lake | Exchange rate regime | Our number |
|---|---|---|
| Dam | fixed rate | calm, until it breaks |
| Beach | floating rate | small waves every day |
| "I only lose the stake" | one-sided bet | 0.5 against 25 |
| Sandbags | higher interest rates | about 16% a year |

**Three blankets, two hands.** Fixed rate, free capital, own interest rate: you have three blankets but only two hands. Whoever reaches for the third drops one. This is not a question of skill.

> Where the picture stops being true: water does not know how strong the dam is. Speculators do estimate it, and if enough of them believe that it will break, it breaks *because of this*.`,
      check: R`?? A country has a fixed rate and free capital. The Fed raises rates. The country …
+ has to raise as well
- can lower because of its recession
= The third item of the trinity has been given up.
??
?? A company earns pesos and owes dollars. The peso falls by 30%. Its debt in pesos …
- falls by 30%
- rises by 30%
+ rises by 43%
= 1/0.7 = 1.43. And all companies in the country have the same problem on the same day.
??
?? Reserves are still half full. Can the peg break?
+ Yes, if the government no longer wants to bear the interest rates
- No
= Britain gave up in 1992 because of the cost, not because of an empty till.
??`,
      traps: R`A fixed rate means no currency risk :: No *daily* fluctuation. The risk is collected and arrives on a single day.
Devaluation immediately improves the trade balance :: At first it often gets worse, since quantities react late.
A high interest rate makes a currency attractive :: Often it is the compensation for a danger.`,
      try: R`Probability 10%, fall 20%, cost 0.8% a month. (a) Expected value? (b) At what monthly rate would the bet no longer pay?
++ Solution
1. $0.1\cdot20-0.9\cdot0.8=+1.28\%$.
2. $2/0.9=2.2\%$ a month.
++`,
      sum: R`1. A fixed rate, free capital and an independent interest rate cannot be had at the same time.
2. Fixing borrows credibility and gives up the shock absorber.
3. Speculators have a one-sided bet against a doubtful peg.
4. A weaker currency improves trade only when quantities have had time to react.
5. Short-term debt in foreign currency is the most dangerous early sign of a crisis.`,
      viz: { ecDam: root => Z.bars(root, { title: 'Is it worth betting against the dam?', note: 'For one month. If the dam breaks, the currency falls by 25%.', max: 6, sliders: [['p', 'Chance that it breaks', 0, 20, .5, 5, v => f(1)(v) + '%'], ['i', 'Interest per month', 0, 6, .1, .5, v => f(1)(v) + '%']],
        rows: v => [['Hope: what the break brings', v.p * .25, f(2)(v.p * .25) + '%', C.bad], ['Cost: interest if it holds', (1 - v.p / 100) * v.i, f(2)((1 - v.p / 100) * v.i) + '%', C.water]],
        out: v => { const n = v.p * .25 / (1 - v.p / 100); return `<span>${v.p * .25 > (1 - v.p / 100) * v.i ? '<b>Everybody bets.</b>' : 'Nobody bets.'} To stop it, interest of <b>${f(1)(n)}% a month</b> is needed, that is about ${f(0)(n * 12)}% a year.</span>`; } }), ecPeg: root => G(root, 'How high must the interest rate be?', 'So that nobody bets against the currency (fall of 25%)', { x: [0, 20, 'Probability of a break within a month, %'], y: [0, 90, 'Interest rate per year, %'], vline: 5 }, [
        ['Needed interest rate', p => p * .25 / (1 - p / 100) * 12, 'What defence costs', 'With 1% doubt, 3% a year are enough. With 5% it is already 16. With 20% it is 75: no country can bear that.'],
        ['What the country can bear', () => 12, 'The limit', 'Voters, banks and building firms put up with perhaps 12% for a while. As soon as doubt exceeds 4%, the peg is lost. So everything depends on trust.']]) }
    },
    growth: {
      before: R`- Exponential growth: [the time value of money](@quant:tvm).`,
      ask: R`Give a person digging a ditch a **shovel**: they dig five times as much. Give them a **second** shovel. **And now?** This question explains why a country cannot become rich for ever by saving, and why South Korea could overtake Ghana.`,
      sym: R`k | Capital per worker | Machines, buildings and tools for one person.
y | Output per worker | What one person produces in a year.
s | Saving rate | Share of output that is not consumed but invested.
\delta | Rate of wear | Share of the capital that wears out each year.
Y | Output | Everything that the country produces.
K | Capital | All machines and buildings.
L | Labour | All hours worked.
A | Technology | How well labour and capital are used (total factor productivity).`,
      like: R`**Watering a plant.** The first can of water works wonders, the second helps, the tenth drowns the plant. Capital is water. And there is a second force: the pot has a hole, and the more water is in it, the more runs out. At some height inflow and outflow are equal, and *from then on nothing grows any more*, however diligently you water.

Whoever wants more needs not a larger can but **a better plant**.

<viz ecPlant>`,
      steps: R`### Step 1. The second shovel
%% Output per worker with ever more capital
y=k^{0.3} || A usual form: 1% more machines, 0.3% more output.
1\to1,\quad 2\to1.23,\quad 4\to1.52,\quad 8\to1.87,\quad 16\to2.30 || Sixteen times as many machines, not even two and a half times the output.
%%
**Diminishing marginal returns.**

### Step 2. And machines wear out
Every year 30% of output is invested, and 10% of the machines wear out.
%% When does it stop?
0.3\cdot k^{0.3}=0.1\cdot k || New machines equal worn-out ones.
k=3^{1/0.7}=4.8,\quad y=1.60 || **Steady state.** From here on nothing grows any more.
%%
> Whoever saves 45% instead of 30% reaches 1.91 instead of 1.60. *Once*. Richer, but then it stops again.

<viz ecSolow>

### Step 3. Not a second shovel, but an excavator
What pushes the limit up is a better **idea**. And ideas have a wonderful property: if I use your recipe, you still have it. So knowledge does not run into diminishing returns. That is the message of Paul Romer: growth depends on research, education, and rules under which it pays to try out something new.

### Step 4. Where did the growth come from? Do the accounts
%% Growth accounting
Y=A\,K^{\alpha}L^{1-\alpha} || Output from technology, capital and labour.
\Delta Y=\Delta A+\alpha\,\Delta K+(1-\alpha)\,\Delta L || In growth rates.
4.0=\Delta A+0.3\cdot6+0.7\cdot1\;\Rightarrow\;\Delta A=1.5\% || Output +4, capital +6, labour +1. The rest is **total factor productivity**, that is, everything that we cannot explain otherwise.
%%
If a country grows by 8% and all of it comes from capital, one knows: this will not last.

### Step 5. Do the poor catch up?
They have few machines (each new one brings much) and can *copy*. So they should grow faster. Some do: Japan, Korea, Poland. Others do not. What is missing there is not money but property rights, schools, stable money, working banks. Economists speak of **club convergence**: inside the club they approach one another, outside they do not.

### Step 6. Small differences, long time
%% Compound interest for countries
1.02^{35}=2.0 || 2% a year: twice as rich in one generation.
\left(\frac{1.05}{1.02}\right)^{50}=4.3 || 5 instead of 2% for 50 years: from equal to more than four times as rich.
%%

### Step 7. What does an investor do with it?
- In the very long run no company grows faster than the economy, or it would one day *be* the economy. This is the upper limit in every [valuation](@equity:ddm).
- But: fast-growing countries were **not** the best stock markets. Growth is paid for with new shares, and prices already contain it.`,
      map: R`| In the pot | Growth model | Our number |
|---|---|---|
| Water | $k$, capital per worker | 4.8 |
| Height of the plant | $y=k^{0.3}$ | 1.60 |
| Watering | saving and investment | 30% of output |
| Hole in the pot | depreciation | 10% |
| Inflow equals outflow | steady state | nothing grows any more |
| A better kind of plant | $A$, technology | the only lasting source |

**The recipe and the oven.** If I use your oven, you cannot use it. If I use your *recipe*, you still have it. That is why a tenth oven brings little, and a recipe helps a million kitchens at the same time.

> Where the picture stops being true: a better kind of plant can be bought. Knowledge needs schools, laws and people who are allowed to make mistakes.`,
      check: R`?? A country raises its saving rate. Its long-run *growth rate* in the Solow model …
- rises permanently
+ rises for a while and then returns
= A higher level, but no higher speed.
??
?? Output +5%, capital +10%, labour +1%, capital share 0.3. Technology?
+ 1.3%
- 5%
= 5 − 3 − 0.7 = 1.3.
??
?? Which of these cannot be used up?
- An oil field
- A factory
+ A formula
= Ideas are non-rival. But the one who found it must be able to earn from it, otherwise nobody searches.
??`,
      traps: R`Saving more means growing faster for ever :: Only until the new steady state.
High growth means high share returns :: Over long periods the correlation between countries is about zero.
Total factor productivity is measured :: It is what is *left over*. Critics speak of a measure of our ignorance.`,
      try: R`Capital share 0.4, output +3%, capital +4%, labour +0.5%. (a) Technology? (b) What would growth be with stagnating technology?
++ Solution
1. $3-1.6-0.3=1.1\%$.
2. 1.9%, and less over time, because capital brings less and less.
++`,
      sum: R`1. More machines per head bring less and less, until all saving only replaces what wears out.
2. Beyond that only better ideas lead to further growth, and ideas are not used up.
3. Growth accounting splits growth into capital, labour and a rest called technology.
4. Poor countries catch up only if institutions, education and openness are right.
5. Growth limits the long-run growth of profits, but it is no recipe for good share returns.`,
      viz: { ecPlant: root => (() => { const K = v => (v.a * v.s / v.d) ** (1 / .7), Y = v => v.a * K(v) ** .3; Z.bars(root, { title: 'How high does the plant grow?', note: 'Output per worker in the steady state. Starting point: saving 30%, wear 10%, knowledge 1.', max: 5.5, sliders: [['s', 'Watering: share invested', 5, 60, 1, 30, v => f(0)(v) + '%'], ['d', 'Hole in the pot: wear', 4, 20, 1, 10, v => f(0)(v) + '%'], ['a', 'The plant: knowledge', .5, 2, .05, 1, f(2)]],
        rows: v => [['At the start', 1.6, '1.60', C.soft], ['Your plant', Y(v), f(2)(Y(v)), C.ok]],
        out: v => `<span>Capital in the pot: ${f(1)(K(v))}. ${v.s > 44 && v.a < 1.1 ? 'Half as much water again, only a fifth higher, and only once.' : v.a > 1.4 ? 'A better plant: this can be repeated without limit.' : ''}</span>` }); })(), ecSolow: root => G(root, 'Why saving is not enough', 'Per worker', { x: [0, 12, 'Capital per worker'], y: [0, 2.3, 'Per year'], vline: 4.8 }, [
        ['Output', k => Math.pow(k, .3), 'Output', 'Steep at first, then ever flatter. The second shovel.'],
        ['Newly invested: 30%', k => .3 * Math.pow(k, .3), 'New machines', 'Always 30% of the upper curve.'],
        ['Wearing out: 10%', k => .1 * k, 'Worn-out machines', 'A straight line. To the left of the crossing more are added than wear out: the country grows. To the right, less. At 4.8 it stops.'],
        ['Output with better ideas', k => 1.3 * Math.pow(k, .3), 'An excavator', 'The whole curve rises. Now the crossing also moves further to the right. And this can be repeated.']]) }
    },
    regulation: {
      before: R`- How prices arise: [firms and markets](@econ:markets).`,
      ask: R`A rule prevents accidents worth **80 million** a year. It costs firms **45**. Two small suppliers give up because of it, so prices rise by 0.5% on a turnover of **4,000**. **Is it worthwhile?** And the stricter version, which prevents another 10 and costs another 30?`,
      like: R`**The neighbour's smoke.** You barbecue every evening. The sausage costs you 3. That your neighbour has to take in her laundry is *not on your bill*. Not because you are bad, but because nobody has told you the price. A good rule does not write "barbecues prohibited". It writes the missing price on the sausage.

And how strict should it be? The first extractor hood catches most of the smoke. The fifth costs as much and catches almost nothing. So always ask about **the next step**:

<viz ecSmoke>`,
      steps: R`### Step 1. The starting point: hands off
If buyer and seller agree voluntarily, both are better off. A rule needs a reason. There are only a few good ones, and behind each is the same sentence: **the price is missing a piece of information.**
| What is missing? | Example | Name |
|---|---|---|
| The damage to others | factory pollutes the river, fishermen pay | **externality** |
| What only one side knows | is this bank safe? | **asymmetric information** |
| Who really bears the loss | the bank gambles, the state rescues | **moral hazard** |
| A competitor | one water supplier | **market power** |

### Step 2. Example: put the damage in the price
A tonne of steel costs 400 to produce and causes 100 of damage in the river. The price of 400 is a lie. A tax of 100 (**Pigou tax**) corrects it. Then *the customer decides*, knowing everything, whether it is worth 500. Or the state issues a limited number of permits and lets firms trade them: whoever can clean cheaply does so and sells the permit.

### Step 3. Add up the costs honestly
%% The rule from the question
80 || Benefit.
-45 || Direct costs.
-0.5\%\cdot4{,}000=-20 || Indirect ones: fewer competitors, higher prices. Easily forgotten.
80-45-20=+15 || Worthwhile.
%%
%% One step further
+10-30=-20 || The *additional* step does not pay.
%%
> The question is never "regulation, yes or no?" but "**how much?**" The first step is usually worth it, the last is not.

<viz ecReg>

### Step 4. The state is not all-knowing either
- **Capture**: those who are regulated have lawyers and time. After years the authority sees the world through their eyes.
- **Barrier**: a large bank can afford 500 compliance officers, a newcomer cannot. Rules can protect the established.
- **Evasion**: whoever limits banks promotes funds that do the same thing outside the fence (**regulatory arbitrage**).
- **Information**: the authority learns from the firm what it wants to know about it.
So the comparison is not "imperfect market against perfect state" but "imperfect against imperfect".

### Step 5. Tools
Price (tax, subsidy), quantity (limits, permits), ban, licence, duty to disclose, the state doing it itself. As a rule: as mild as possible. If information is missing, a duty to *inform* is enough. One need not forbid anything.

### Step 6. Why finance in particular?
All four reasons at once. The saver cannot judge the bank. If one bank falls, others follow (externality). The state is the rescuer (moral hazard). And a few are very large. This is the subject of [bank regulation](@reg:basel1).

### Step 7. As an analyst
Ask of every new rule: *who pays, can it be passed on, who disappears from the market?* Sometimes a costly rule is a gift to the market leader.`,
      map: R`| At the barbecue | Regulation | Our number |
|---|---|---|
| Smoke in the neighbour's laundry | externality | damage of 100 per tonne |
| The missing price on the sausage | Pigou tax | 400 + 100 |
| First extractor hood | the first rule | 80 − 65 = +15 |
| Fifth extractor hood | the stricter version | 10 − 30 = −20 |

**The referee who eats with the team.** Whoever has watched the same club every week for years knows everybody there and hopes for a job there later. Nobody bribes him. He just begins to see the world through the club's eyes. This is called *capture*.

> Where the picture stops being true: the neighbour can ring your bell. A thousand fishermen downstream of a factory cannot, and that is why it needs a state.`,
      check: R`?? A government introduces expensive tests for medicines. Shares of the largest manufacturer rise. Why?
+ Small competitors can no longer afford it
- The market is wrong
= Costs that hit everyone but that the large can bear more easily are an entry barrier.
??
?? Deposits are insured without limit and free of charge. Which side effect do you expect?
- Banks become more careful
+ Banks take more risk and nobody looks at them any more
= Moral hazard. Hence premiums depending on risk, limits, and supervision.
??
?? What would be the mildest solution if customers do not know how much sugar a drink contains?
- A ban
- A tax
+ A label
= The problem is lack of information. (Whoever wants people to drink less has a different aim.)
??`,
      traps: R`No accidents is the best rule :: At some point the last accident prevented costs more than it saves. That sounds cold, but the money is missing elsewhere.
Firms are always against regulation :: Those who are already in the market sometimes ask for it.
A rule costs what the firm pays for it :: Plus higher prices, less competition, and evasion.`,
      try: R`Three levels of strictness. Benefit 50 / 80 / 95, total costs 20 / 40 / 70. Which one?
++ Solution
Net 30 / 40 / 25. The second. Check step by step: +30 for +20 is worth it, +15 for +30 is not.
++`,
      sum: R`1. A rule is justified if the price is missing something: harm to others, knowledge, risk or competition.
2. Taxes and permits put the harm into the price and leave the decision to people.
3. Costs also include less competition and evasion.
4. What counts is whether the next step brings more than it costs.
5. States make mistakes as well, and rules often protect those who are already there.`,
      viz: { ecSmoke: root => (() => { const B = s => 80 * (1 - Math.exp(-1.6 * s)) / (1 - Math.exp(-1.6)), K = s => 65 * s ** 1.5; Z.bars(root, { title: 'How strict should the rule be?', note: 'Strictness 1 is the rule from the question: benefit 80, all costs 65. In millions a year.', signed: true, max: 190, sliders: [['s', 'Strictness', 0, 2, .05, 1, f(2)]], buttons: [['Best strictness', (s, show, go) => { let b = 0; for (let x = 0; x <= 2; x += .01) if (B(x) - K(x) > B(b) - K(b)) b = x; go({ s: b }); }]],
        rows: v => [['Damage prevented', B(v.s), f(0)(B(v.s)), C.ok], ['Costs, including the hidden ones', K(v.s), f(0)(K(v.s)), C.bad], ['Left over', B(v.s) - K(v.s), sg(0)(B(v.s) - K(v.s)), C.water]],
        out: v => { const d = (B(v.s + .1) - B(v.s) - K(v.s + .1) + K(v.s)); return `<span>The next small step ${d > .3 ? 'still pays.' : d < -.3 ? 'costs more than it brings.' : 'brings exactly what it costs: stop here.'}</span>`; } }); })(), ecReg: root => G(root, 'How much regulation?', 'Schematic: millions a year', { x: [0, 10, 'Strictness'], y: [0, 120, 'Millions'], vline: 3.4 }, [
        ['Benefit', s => 100 * (1 - Math.exp(-s / 3)), 'The benefit', 'The first measures prevent the most common accidents. Later ones bring less and less.'],
        ['Costs', s => 3 * s + 1.13 * s * s, 'The costs', 'The first ones are cheap, the last very dear. The distance is greatest in the middle, where both curves have the same slope. Beyond about 8 the rule does more harm than good.']]) }
    },
    geo: {
      before: R`- Trade and who gains from it: [international trade](@econ:trade).`,
      ask: R`Tensions are growing in a strait through which a fifth of the world's oil passes. On television: "Danger for the world economy!" **Do you sell everything?** Over many crises since 1950 shares lost about **5%** and were back within one to two months. But in **1973** they lost almost half. **How do you tell the two apart?**`,
      like: R`**A stone or a landslide?** A stone falls into the river. It splashes, there are waves, everybody runs to the bank, and an hour later the river flows as before. In another place a slope slides into the river. It also splashes. But afterwards the river **flows somewhere else**. On the first day both look alike.

So do not ask "how loud was it?" but "*is the river still flowing in its bed?*" In numbers: do cash flows change for years?

<viz ecRiver>`,
      steps: R`### Step 1. Look at motives, not at speeches
States want, in this order: **security, prosperity, influence**. Much is given by the map: whoever has no sea needs good neighbours. Whoever has no energy needs reliable suppliers. Governments change, geography does not. That is why such conflicts last so long.

### Step 2. Rival, partner, customer: all at the same time
| How closely do they cooperate? | The country looks inward | The country looks outward |
|---|---|---|
| **Little** | autarky | hegemony |
| **Much** | bilateralism | multilateralism |

What holds two countries together is what *both* would lose. If only one depends on the other, it is not a bond but a lever: whoever supplies 80% of a critical metal can turn off the tap.

### Step 3. Four roads into your portfolio
| Road | What happens? | Who is hit? |
|---|---|---|
| **Growth** | less trade, investments are postponed | cyclical shares |
| **Inflation** | energy, food, freight | bonds *and* shares |
| **Risk premium** | investors demand more | everything risky, usually briefly |
| **Access** | frozen, delisted, forbidden | anyone who is invested there: **−100%** |

### Step 4. The decisive question
> **Does the event change cash flows for years?**

If not (a coup, a speech, a short conflict without oil), prices come back. If yes (1973: energy four times as dear, for good), they do not. So one does not have to predict *whether* something happens, but *which road* it would take.

<viz ecGeo>

### Step 5. Turn it into numbers
%% Three scenarios for the strait, one year
\text{calm}:\;50\%,\;+2\% || (in addition to the normal return)
\text{tension}:\;35\%,\;-8\% || Oil +25%.
\text{closure}:\;15\%,\;-25\% || Oil doubles, inflation, recession.
0.5\cdot2-0.35\cdot8-0.15\cdot25=-5.6\% || Expected value.
%%
If you sell everything, you gain 5.6% on average according to your *own* estimate, and lose the normal return. If the market already sees it as you do, you gain nothing at all. More useful: *can I bear −25%?* And does something help exactly then (energy shares, commodities)?

### Step 6. Three kinds of risk
- **Event**: the date is known (election). One can prepare.
- **Exogenous**: a surprise (attack, invasion). Only spreading helps.
- **Thematic**: slow and visible (ageing, climate, decoupling). Never in the headline, but in the end the most important.

### Step 7. A short procedure
1. What could happen? 2. How likely (as a number, even if rough)? 3. By which road? 4. How large for *us*? 5. Which **signpost** would tell us early (insurance premiums for ships, troop movements, export licences)? 6. What would we do then? Write it down *beforehand*. In the crisis nobody thinks clearly.`,
      map: R`| At the river | Geopolitics | Example |
|---|---|---|
| Splash | first reaction of prices | about −5% |
| Stone | event without lasting effect | back in one to two months |
| Landslide | cash flows change for years | 1973, almost half |
| Your house stands on the bank | exposure | −100% if access is blocked |

**Rope or leash?** Two climbers on one rope both fall if one of them slips. So both are careful. If only one is tied and the other holds the end, this is not a rope but a leash. With trade between countries always ask: *who loses more if it is cut?*

> Where the picture stops being true: with a landslide you see it the next morning. With wars it takes months before one knows which of the two it was.`,
      check: R`?? A government is overthrown in a small country without raw materials. World share prices fall by 3%. What do you do?
- Sell
+ Probably nothing
= Hardly any cash flows change. The risk premium comes and goes.
??
?? Which of the four roads cannot be compensated by waiting?
- Risk premium
+ Access
= Whoever can no longer sell or no longer owns anything does not benefit from any recovery. The only protection is not having too much there in the first place.
??
?? A company moves a second supplier from Asia to Mexico. Short-term effect on profits?
+ Lower: it pays for insurance
- Higher
= Double structures cost money. The gain is visible only in the year when the first supplier fails.
??`,
      traps: R`Frightening news means falling prices for a long time :: Most shocks have been made up for within a few months.
One must predict politics to deal with it :: One must know the roads and one's own weak points.
Diversification across countries protects :: Against event and access yes. If oil doubles, all are hit.`,
      try: R`Scenarios: 60% +1%, 30% −6%, 10% −30%. (a) Expected value? (b) What portion of it is due to the worst case?
++ Solution
1. $0.6-1.8-3.0=-4.2\%$.
2. 3.0 of the 4.8 points of loss: the rarest case weighs the most. That is what one insures against.
++`,
      sum: R`1. States pursue security, prosperity and influence, and geography lasts longer than governments.
2. Mutual dependence binds, one-sided dependence is a lever.
3. Events reach portfolios through growth, inflation, risk premium and access.
4. Most shocks pass; those that change cash flows for years do not.
5. Write down scenarios, signposts and actions before something happens.`,
      viz: { ecRiver: root => (() => { const D = v => v.y < .3 ? 0 : v.c * (1 - 1.07 ** -v.y); Z.bars(root, { title: 'What is an event worth?', note: 'Shares are worth the present value of all future profits (7% a year, no growth).', max: 45, sliders: [['c', 'Profits fall by', 0, 50, 1, 15, v => f(0)(v) + '%'], ['y', 'For … years', 0, 50, .5, .5, v => v > 49 ? 'ever' : f(1)(v)], ['p', 'Fright on the first day', 0, 20, 1, 5, v => f(0)(v) + '%']], buttons: [['A stone', (s, show, go) => go({ c: 15, y: .5 })], ['A landslide', (s, show, go) => go({ c: 40, y: 50 })]],
        rows: v => [['The splash: first reaction', v.p, '−' + f(0)(v.p) + '%', C.hot], ['The new riverbed: lasting loss of value', D(v), '−' + f(1)(D(v)) + '%', C.bad]],
        out: v => `<span>${D(v) < v.p ? 'The fright is larger than the damage: prices usually come back.' : '<b>The damage is larger than the first fright.</b> Whoever waits for "it always comes back" waits in vain.'}</span>` }); })(), ecGeo: root => G(root, 'Two kinds of shock', 'Schematic: share prices, 100 before the event', { x: [0, 24, 'Months'], y: [50, 115, 'Price'], zero: false }, [
        ['Fear only', t => 100 + .5 * t - 7 * Math.exp(-t / 1.2) * Math.min(1, t * 3), 'It passes', 'A few per cent down, back after about two months. The cash flows of companies have not changed.'],
        ['Energy shock', t => 100 - 45 * (1 - Math.exp(-t / 9)) + (t > 20 ? .5 * (t - 20) : 0), 'It stays', 'No crash but a long slide. Month by month it becomes clearer that costs, inflation and interest rates will stay higher for years.']]) }
    },
  });
})();
