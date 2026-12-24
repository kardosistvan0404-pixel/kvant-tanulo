/* Közgazdaságtan: piacok, konjunktúra, költségvetési és monetáris politika, kereskedelem, árfolyamok, növekedés, szabályozás, geopolitika. */
KT.theory('econ', {
  sym: [
    ['MR', 'Marginal revenue', 'Additional revenue from one more unit sold.'],
    ['MC', 'Marginal cost', 'Additional cost of one more unit produced.'],
    ['ATC', 'Average total cost', 'All costs divided by quantity.'],
    ['AVC', 'Average variable cost', 'Variable costs divided by quantity.'],
    ['MPC', 'Marginal propensity to consume', 'Share of an additional unit of income that is consumed.'],
    ['\\alpha', 'Capital share', 'Share of output that goes to the owners of capital; elasticity of output with respect to capital.'],
    ['\\pi', 'Inflation rate', 'Annual rise of the price level.'],
  ],
  mods: {
    markets: {
      t: 'Firms and market structures', d: 'costs, breakeven, perfect competition to monopoly, oligopoly models, concentration',
      x: String.raw`
## From the ground up
Imagine you open a bakery. Two questions decide whether you will still exist in five years. The first is internal: *what does one more loaf cost me, and what does it bring in?* The second is external: *what stops the shop next door from doing the same?* The whole theory of the firm is built from these two questions.

**The internal question** is answered by thinking in *margins*, that is, in the next unit. Suppose rent and ovens cost 300 a day whatever you do (**fixed cost**), and flour and labour cost 1 per loaf at first. The 100th loaf adds 1 to cost and 3 to revenue: bake it. When the ovens are full you need night shifts, and the 500th loaf costs 3.20: do not bake it. So a firm expands until **marginal cost equals marginal revenue**. Notice what is missing: the rent. It matters for the question "should I be in this business at all?", but not for "should I bake one more loaf?". Confusing the two is the most common mistake in business.

This also explains a puzzle: why do hotels stay open in winter although they lose money? Because closing would lose *more*. As long as the price covers the variable cost, every guest contributes something to the fixed cost. Only in the long run, when the lease ends and all costs become variable, does the owner leave.

**The external question** concerns competition. If your bakery earns more than its owner could earn elsewhere, others notice. They open shops, prices fall, and the extra profit disappears. Economists call this the *zero-profit condition*, which sounds harsh but only means "normal pay for normal work". Lasting excess profit therefore always has a reason that can be named: a patent, a brand, a network, a licence, a unique location, or size. When an analyst says a company has a **moat**, this is what is meant.

**Price sensitivity** ties the two together. If customers hardly react to price (insulin, tap water), a price increase raises revenue. If they react strongly (one brand of mineral water among ten), it destroys it. The **price elasticity** $\varepsilon=\frac{\%\Delta Q}{\%\Delta P}$ measures this, and the markup a firm can charge follows directly: $\frac{P-MC}{P}=\frac{1}{|\varepsilon|}$. With $\varepsilon=-5$ the markup is 20% of the price, with $-2$ it is 50%.

## What does a firm look at?
Economic profit :: Revenue minus *all* costs, including the **opportunity cost** of the owner's money and time. Accounting profit ignores these. If economic profit is zero, the owner earns exactly what would be earned elsewhere: a **normal profit**.
Marginal thinking :: Produce one unit more as long as it brings more than it costs. The profit is largest where $MR=MC$. This rule holds in *every* market structure.

**Costs.** Fixed costs do not depend on output, variable costs do. $ATC=AFC+AVC$. In the short run at least one factor (the factory) is fixed; diminishing returns make marginal cost rise. $MC$ cuts $ATC$ and $AVC$ at their lowest points: as long as the next unit costs less than the average, it pulls the average down.

**Breakeven and shutdown** (price taker):
| Price | Short run | Long run |
|---|---|---|
| $P\ge ATC$ | produce, profit | produce |
| $AVC\le P\lt ATC$ | produce at a loss, since part of the fixed costs is covered | leave |
| $P\lt AVC$ | shut down at once | leave |

!! Example
Price 10, $AVC=8$, $ATC=12$, 1,000 units. Loss when producing: 2,000. Loss when standing still: the fixed costs of 4,000. So carry on for now, but do not replace the machines.
!!

**Economies of scale:** in the long run everything can be changed. If long-run average cost falls with size (specialisation, bulk purchase), large firms are superior; at some point coordination costs prevail (**diseconomies**). The lowest point is the **minimum efficient scale**.

## Four structures
| | Perfect competition | Monopolistic competition | Oligopoly | Monopoly |
|---|---|---|---|---|
| Sellers | very many | many | few | one |
| Product | identical | differentiated | both possible | without close substitute |
| Entry | free | easy | difficult | blocked |
| Demand curve of the firm | horizontal | falling, elastic | falling | that of the market |
| Pricing power | none | some | some to great | great |
| Economic profit in the long run | zero | zero | possible | possible |
| Example | wheat | restaurants | aircraft, telecoms | local water supply |

**Perfect competition:** $P=MR=MC$. Profits attract new firms until they have vanished; then $P$ equals the lowest $ATC$: produced as cheaply as possible.
**Monopolistic competition:** brands create a small monopoly. In the long run entry reduces profit to zero, but at a price above marginal cost, with excess capacity and advertising. The price for diversity.
**Monopoly:** the demand curve falls, so an additional unit lowers the price of all: $MR\lt P$. The monopolist produces less at a higher price than a competitive market. $\frac{P-MC}{P}=\frac1{|\text{elasticity}|}$: the less customers can switch, the larger the margin. The lost trades are a **deadweight loss**. **Price discrimination** (students, early bookers) takes a part of consumer surplus, but it also reduces this loss. **Natural monopoly:** one supplier has the lowest costs for the whole market (electricity grid); then the state regulates the price, usually at average cost.

## Oligopoly: the others react
Kinked demand :: If I raise the price nobody follows, if I lower it all do. So prices are sticky.
Cournot :: Firms choose *quantities* simultaneously. Result between monopoly and competition; approaches competition with more firms.
Bertrand :: Firms choose *prices*. With identical products two are enough to press the price down to cost.
Stackelberg :: A leader decides first and gains by it.
Nash equilibrium :: Nobody can improve by changing alone. The **prisoner's dilemma**: both would gain from high prices, but each has an incentive to undercut.
Collusion (cartel) :: Works better with few firms of similar size, homogeneous products, similar costs, orders that are small and frequent (cheating is noticed), and credible retaliation. Usually prohibited.
Dominant firm :: A large one sets the price, small ones follow.

## Measuring concentration
**n-firm ratio:** sum of the largest shares. **Herfindahl–Hirschman index (HHI):** sum of the *squares*. With shares of 40, 30, 20, 10%: $0.16+0.09+0.04+0.01=0.30$ (or 3,000 in points). If the first two merge: $0.49+0.04+0.01=0.54$. The concentration ratio of the four largest would not have changed. Both measures say nothing about how easily new firms can enter, and so little about actual power.

## Words that are often confused
Economies of scale :: Average cost falls as *one* product is produced in larger quantities (spreading the oven).
Economies of scope :: Cost falls because *several* products share something (bread and cakes from one oven).
Network effect :: The product becomes more valuable to each user as others join: value grows even though cost does not fall.
Price discrimination :: Charging different customers different prices for the same thing: first degree (each pays the maximum), second degree (by quantity), third degree (by group, such as students). It needs market power, distinguishable groups and no resale.
Producer and consumer surplus :: What sellers receive above their minimum, and what buyers save compared with their maximum. A monopoly shifts part of the second into the first and destroys another part altogether (**deadweight loss**).
` },
    cycles: {
      t: 'Business cycles', d: 'phases, credit cycle, behaviour of firms and households, indicators, theories, inflation and unemployment',
      x: String.raw`
## From the ground up
Why does an economy not simply grow by 2% every year? The machines are there, people want to work, and technology does not disappear overnight. And yet every few years millions lose their jobs. To understand this, start with one sentence: **my spending is your income**.

Take a small town. The furniture factory becomes nervous about the future and postpones a new machine. The machine builder has less work and cancels overtime. Its employees postpone buying a car. The car dealer dismisses a salesperson. Nobody has become less capable, yet everyone produces less, *because everyone expects less*. In the upswing the same chain runs in the other direction. A cycle therefore needs two ingredients: a **shock** (rising rates, an oil price, a burst property bubble, a pandemic) and a **mechanism that amplifies it** (expectations, credit, investment, inventories).

**Why investment swings most.** Consumption is stable: people eat in recessions too. But suppose a manufacturer has 100 machines and replaces 10 a year. Demand rises by 5%: it needs 5 additional machines, so it orders 15 instead of 10: *plus 50%*. Demand falls by 5%: 5 instead of 10: *minus 50%*. This **accelerator** explains why makers of machines, chips and trucks have far more violent cycles than supermarkets, and why their shares do too.

**Why inventories matter.** When sales fall, goods pile up. Firms then produce *less than they sell* until the shelves are empty. So output falls more than demand. When stocks are normal again, production jumps even if demand is merely flat: this is why recoveries often begin with a surprise in industrial output.

**Why credit makes it worse.** Loans are given against collateral. In good times house prices rise, so banks lend more, so prices rise. In bad times the same loop runs in reverse, and borrowers must repay when it hurts most. Cycles that end with a credit bust last longer than ordinary ones, because households and banks spend years repairing their balance sheets.

For investors the key insight is that *markets look ahead*. Shares usually bottom out four to six months before the economy does, at a moment when the news is still terrible. Whoever waits for good news buys late.

## In detail
Economies grow over the long run, but not evenly. A **business cycle** is the fluctuation of economic activity around the trend. It is not a clock: length and strength differ every time.

## Phases
| Phase | Output | Employment | Inflation | Typical |
|---|---|---|---|---|
| **Recovery** | begins to rise, below potential | still weak: overtime before new hiring | low | low rates, inventories are being refilled, housing revives |
| **Expansion** | grows above average | rises | begins to rise | investment, credit growth |
| **Slowdown** | at the peak, growth weakens | still high | high | tight monetary policy, firms cautious |
| **Contraction** | falls | falls with a lag | falls | orders cancelled, credit scarce |

**Three ways to measure:** *classical* (level of GDP rises or falls), *growth cycle* (deviation from the trend), *growth rate cycle* (acceleration). The first is easiest to understand, the second recognises turning points earlier. Rule of thumb for a recession: two quarters of falling GDP; official committees look at employment, income and production too.

## The mechanisms
Inventories :: If demand falls, unsold goods pile up, the **inventory-to-sales ratio** rises, and factories cut back more than demand has fallen. In the upswing the reverse. Inventories fluctuate more than sales.
Employment :: Firms hesitate to dismiss and to hire. First overtime changes, then staff.
Capital investment :: Fluctuates most: a small fall in demand makes a new factory superfluous.
Consumption :: Durable goods (cars, furniture) fluctuate strongly, services little.
Housing :: Depends on mortgage rates and income; reacts early.
Foreign trade :: Imports follow domestic income, exports foreign income.

## The credit cycle
Loans expand with collateral values: rising house prices permit more credit, which raises house prices (**financial accelerator**). When this turns round, recessions are deeper and recoveries slower. Credit cycles are longer than business cycles; the most severe crises are those in which both turn down together.

## Indicators
Leading :: Change *before* the economy: new orders, building permits, share prices, spread between ten-year and overnight rates, consumer expectations, average weekly hours, initial claims for unemployment benefit.
Coincident :: Show the present: industrial production, income, employment, sales.
Lagging :: Change afterwards: average duration of unemployment, inventory-to-sales ratio, unit labour costs, prime rate, consumer price inflation of services.

**Diffusion index:** share of the components that are rising. **Purchasing managers' index (PMI):** above 50 expansion. **Nowcasting:** estimate of the current quarter from daily data. Weakness: data are revised, and a single indicator gives false alarms.

## What do the schools say?
| School | Cause | Recommendation |
|---|---|---|
| Classical | technology; prices adjust | leave alone |
| Keynes | expectations and too little demand; wages do not fall | fiscal policy |
| Monetarists | fluctuating money growth | constant money growth |
| Austrian | rates kept too low cause wrong investments | do not intervene |
| Real business cycle | shocks to productivity | do not intervene |
| New Keynesian | sticky prices | monetary and fiscal policy |

## Unemployment
Frictional :: Between two jobs; always exists.
Structural :: Skills or places do not match.
Cyclical :: Too little demand.
The first two form the **natural rate (NAIRU)**: below it wages and inflation accelerate. Whoever has given up looking is not counted as unemployed (**discouraged worker**), so the rate can fall although nothing has improved.

## Inflation
Measured with a basket of goods. The fixed basket (Laspeyres) overstates it: buyers switch to cheaper goods (**substitution**), quality improves, new products appear. **Core** inflation excludes energy and food. **Demand-pull:** more demand than capacity. **Cost-push:** wages or energy become dearer. Kinds: *disinflation* (inflation falls), *deflation* (prices fall; dangerous because debts become heavier and purchases are postponed), *hyperinflation* (more than 50% a month, always from money creation), *stagflation* (inflation with stagnation).

## Measuring where we stand
Output gap :: Actual output minus **potential output** (what could be produced without inflation accelerating), in % of potential. Negative: spare capacity. It cannot be observed, only estimated, and is often revised by a percentage point or more.
Leading, coincident, lagging indicators :: New orders, building permits, yield curve lead; industrial production and payrolls move together with the cycle; unemployment duration and unit labour costs lag.
Diffusion index :: Share of components that rise. A purchasing managers' index of 53 means that somewhat more firms report improvement than deterioration; 50 is the dividing line between expansion and contraction. It says how *broad* a movement is, not how strong.
!! Example: the unemployment rate can mislead
100 people of working age: 60 employed, 5 looking for a job. Rate $\frac{5}{65}=7.7\%$. In a long recession 2 give up the search: $\frac{3}{63}=4.8\%$: a "better" rate although nobody has found work. So always look at the participation rate and the number employed as well.
!!
` },
    fiscal: {
      t: 'Fiscal policy', d: 'tools, multiplier, automatic stabilisers, debt dynamics, lags, crowding out, evaluating taxes',
      x: String.raw`
## From the ground up
A household that spends more than it earns gets into trouble. Is the same true of a state? Partly. The analogy breaks at one point: when the household saves, it does not change its own salary. When the state saves, it cuts the income of its citizens, who then pay less tax. The state is so large that it influences its own revenue. This single fact explains why economists argue so passionately about budgets.

**How a euro travels.** The government pays a construction company 100. Suppose people pay 25% tax and save 20% of the rest, and buy a fifth of what they consume abroad. Of 100, 75 remain after tax, 60 are spent, 48 of them at home. These 48 are someone else's income; of these 23 are spent at home again, and so on. The sum is $\frac{100}{1-0.48}=192$. That is the textbook **multiplier**: 1.9. In reality it is usually between 0.5 and 1.5, because other effects work against it: the central bank may raise rates, private investors may be **crowded out**, and people may save in anticipation of higher taxes.

**When is the multiplier large?** When there are idle workers and machines, when interest rates are already near zero (no counter-reaction), when the money goes to people who spend it immediately, and when the economy imports little. It is small in a boom, in a small open country, and when the public doubts that the debt can be repaid. So "does fiscal policy work?" is a poorly posed question. "In which situation?" is the right one.

**Is debt dangerous?** What counts is not the amount but whether it grows faster than the economy that has to carry it. If a country pays 2% interest and its income grows by 4%, the burden shrinks by itself even with a small deficit. If interest is 6% and growth 1%, it explodes even with a balanced budget before interest. The switch from the first situation to the second can happen quickly, because investors demand higher rates *when they begin to doubt*, and precisely this makes their doubt come true.
$$\Delta d\approx(r-g)\,d-pb$$
$d$ debt ratio, $r$ interest rate, $g$ nominal growth, $pb$ primary surplus (before interest).
!! Example
Debt 110% of output, interest 3.5%, growth 2.5%: $(0.035-0.025)\cdot110=1.1$. The state needs a primary surplus of 1.1% of output merely to keep the ratio stable. If rates rise to 5.5% for the entire debt: 3.3%, i.e. two percentage points more savings for the same result.
!!

## In detail
**Fiscal policy** is the use of government spending and taxes to influence the economy, its distribution and growth.

## Tools
| Tool | Examples | Speed, effect |
|---|---|---|
| Transfers | pensions, unemployment benefit | quick, partly saved |
| Current spending | salaries, health | recurring |
| Capital spending | roads, research | slow, raises potential output |
| Direct taxes | income, profit | slow to change, hard to announce |
| Indirect taxes | VAT, tobacco | effective at once; burden the poor relatively more |

A **good tax** is simple, efficient (distorts decisions little), fair (*horizontal*: equals equally; *vertical*: the stronger more) and yields enough. These aims contradict each other.

## Expansive or restrictive?
Deficit rises = expansive. But a deficit also arises by itself in a recession. **Automatic stabilisers:** taxes fall and benefits rise without any decision. **Discretionary** policy is what is actively decided. Hence look at the **structural (cyclically adjusted) balance**: the deficit at full employment.

## The multiplier
The state spends 100. The recipients spend part of it, their recipients again part.
$$\text{multiplier}=\frac{1}{1-MPC\,(1-t)}$$
With $MPC=0.8$ and a tax rate $t=25\%$: $\frac1{1-0.6}=2.5$. A **tax cut** works more weakly, since the first round is partly saved: $2.5\cdot0.8=2.0$. The **balanced budget multiplier** is therefore positive: 100 more in spending and 100 more in taxes raise demand by 50 here. In reality multipliers are lower, 0.5 to 1.5, because people import, save and expect higher taxes; they are higher in a deep recession with interest rates at zero.

## Does it work? Objections
Lags :: *Recognition* (data arrive late), *action* (parliament), *impact* (until it reaches the economy). The help may arrive when the recession is over.
Crowding out :: Government borrowing raises interest rates and displaces private investment. Little in a recession, strongly at full employment.
Ricardian equivalence :: Rational citizens save tax cuts for the taxes that will follow. Holds only partly.
Supply effects :: High taxes discourage work and investment.
Political incentives :: Spending is popular, cutting is not: deficits also in good times.

## When does debt become dangerous?
$$\Delta d=\frac{r-g}{1+g}\,d-pb$$
$d$ debt/GDP, $r$ interest rate, $g$ nominal growth, $pb$ primary balance (before interest).
!! Example
Debt 100%, interest 4%, growth 3%. Without a primary surplus the ratio rises by about 1 point a year; a surplus of 1% of GDP is needed to stabilise it. If interest were 2% (below growth), the ratio would fall even with a deficit of just under 1%.
!!
**For** higher debt: it finances investment, it is owed to one's own citizens, it stabilises demand. **Against:** higher taxes later, crowding out, dependence on moods of the market, less room in the next crisis. Real burden may be reduced by growth, inflation, low interest rates (**financial repression**), saving, or default.

## More terms
Structural deficit :: The deficit that would remain if the economy were at normal capacity: removes the effect of the cycle. A rising structural deficit is expansionary policy, a rising *actual* one may merely be a recession.
Direct and indirect taxes :: On income and wealth, or on consumption. The second are quick to change but hit the poor relatively harder (**regressive**).
Ricardian equivalence :: If people foresee future taxes, they save today's tax cut and nothing happens. Holds only in part: many live from month to month, and some rely on their successors paying.
` },
    monetary: {
      t: 'Money and monetary policy', d: 'functions, money creation, tools, transmission, inflation targets, quantitative easing, limits',
      x: String.raw`
## From the ground up
Most people think that a central bank prints money and banks pass it on. In reality it is nearly the other way round. When a bank grants you a mortgage of 200,000, it does not fetch this money from a vault. It writes 200,000 in your account, and at the same moment 200,000 of *new money* exists. When you repay, it disappears. The central bank does not control the quantity directly; it controls the **price**: the interest rate at which banks obtain reserves from it or are paid for holding them. Everything else follows from this.

**How one interest rate reaches everybody.** Suppose the central bank raises its rate from 2% to 4%. 1. Banks demand more for loans, pay more for savings. 2. A mortgage of 300,000 over 25 years costs 1,584 instead of 1,272 a month: some families do not buy. 3. Future profits are discounted more heavily: shares and houses lose value, owners feel poorer. 4. Foreign money comes in, the currency rises, imports become cheaper, exports more difficult. 5. Everybody sees that the bank is serious about inflation, and wage demands become more moderate. The fifth channel, **expectations**, is the most powerful and the cheapest: if people believe in 2% inflation, they set prices and wages accordingly, and it happens.

**Why it takes patience.** The effects appear after 12 to 24 months. The central bank steers a ship by looking at the wake: today's inflation is the result of decisions of two years ago. Therefore it follows forecasts, and therefore it often does too much or too little.

**Why 2% and not 0%?** Three reasons: measured inflation overstates true inflation slightly, because quality improves; a little inflation permits real wages to adjust without cutting anyone's pay on paper; and it keeps normal interest rates further from zero, so there is room to cut in a crisis.

**Real rates decide.** An interest rate of 5% is *loose* if inflation is 8% and *tight* if inflation is 1%. The rate that neither stimulates nor brakes is called **neutral**: roughly real trend growth plus the inflation target. With 1% and 2%: about 3%.
!! Example: a simple rule of thumb
Taylor rule: $r=r^*+\pi+0.5(\pi-\pi^*)+0.5\cdot\text{gap}$. With real neutral rate 1%, inflation 4%, target 2%, output gap +1%: $1+4+1+0.5=6.5\%$. Note that the rate rises by *more* than inflation (1.5 for 1): otherwise the real rate would fall and fuel inflation.
!!

## What is money?
It is a means of payment, a unit of account and a store of value. **Fiat money** has no intrinsic value; it functions because everybody accepts it. Most money is created by *banks*: whoever grants a loan credits an account. **Money multiplier** $=\frac{1}{\text{reserve ratio}}$: with 10% a deposit of 100 can become at most 1,000. In practice it is limited not by reserves but by capital, demand for credit and the interest rate.

**Quantity theory:** $M\cdot V=P\cdot Y$. If velocity $V$ and real output $Y$ do not react, more money only raises prices (**neutrality of money** in the long run).
**Demand for money:** for transactions, as a precaution, for speculation (rises when interest rates are low).
**Fisher:** nominal rate = real rate + expected inflation (+ premium for its uncertainty).

## Tasks of a central bank
Issuer of banknotes, bank of the government and of the banks, **lender of last resort**, supervisor of payments and often of banks, keeper of reserves, and monetary policy. Aims: price stability, in the USA also high employment.

## Tools
Policy rate :: Rate at which banks can borrow from (or deposit with) the central bank. The most important one.
Open market operations :: Buying securities creates reserves, selling them destroys them. Usually as repo.
Reserve requirement :: Rarely changed nowadays.
Interest on reserves :: Sets a floor to market rates.
Forward guidance :: Statements about future policy influence long-term rates.
Quantitative easing (QE) :: Large purchases of long-dated bonds if the short rate is already at zero.

## How does it reach the economy?
A cut works through four channels:
1. **Market rates** fall, loans become cheaper.
2. **Asset prices** rise, people feel richer.
3. **Expectations** improve.
4. **Exchange rate** falls, exports rise.

Together: demand ↑, output and employment ↑, later prices ↑. Delay: one to two years or more until the full effect on inflation. A central bank thus acts on the basis of forecasts.

## Which rate is neutral?
$$\text{neutral rate}=\text{real trend growth}+\text{inflation target}$$
With 1.5% and 2%: 3.5%. A policy rate above it slows down, below it stimulates. **Taylor rule:** $i=r^*+\pi+0.5(\pi-\pi^*)+0.5\,(\text{output gap})$. With $r^*=1\%$, inflation 4%, target 2%, gap +1%: $1+4+1+0.5=6.5\%$. Core of it: the rate has to be raised by *more* than inflation, otherwise the real rate falls.

## Strategies
**Inflation targeting** (mostly 2%) :: Needs **independence**, **credibility**, **transparency**. If the public believes in the target, wages and prices are set accordingly and the target almost fulfils itself.
**Exchange rate targeting** :: Peg to a stable currency: imports its inflation, but gives up a policy of one's own.
**Money growth** :: Abandoned, because velocity fluctuates.

Why 2% and not 0? Room for real wage adjustments, distance from deflation, and measured inflation is slightly overstated.

## Limits
- **Bond market vigilantes:** if investors do not believe in a rate cut, long-term rates rise.
- **Liquidity trap:** at zero, money is hoarded; more of it does not help.
- Banks that are short of capital do not lend.
- In emerging economies: weak bond markets, little credibility, debts in foreign currency.

## Together with fiscal policy
| | Loose fiscal | Tight fiscal |
|---|---|---|
| **Loose money** | strong boost, both sectors grow | low rates, private sector grows |
| **Tight money** | high rates, share of the state grows | slowdown |

## Distinguish carefully
Disinflation :: Inflation falls from 5 to 3%: prices still rise.
Deflation :: Prices fall: debts become heavier in real terms, purchases are postponed.
Stagflation :: High inflation with weak growth, typically after a supply shock: the central bank has to choose whom to hurt.
Liquidity trap :: Rates are at their lower bound and people hoard money: additional money has no effect. Then unconventional tools (purchases of bonds, forward guidance, negative rates).
Independence :: *Operational* (free choice of the tool) and *target* independence (sets its own goal). Studies: more independence, lower inflation, no loss of growth.
` },
    trade: {
      t: 'International trade', d: 'absolute and comparative advantage, models, tariffs and quotas with numbers, trading blocs, balance of payments',
      x: String.raw`
## From the ground up
A surgeon types faster than her secretary. Should she therefore type her own letters? Obviously not: an hour at the keyboard costs her an operation. The secretary is worse at *both* jobs, but the letters cost them less. This is **comparative advantage**, probably the most important and least intuitive idea in economics: what counts is not who is better but *what each gives up*.

Apply it to countries. Suppose one worker in Northland makes 12 machines or 6 tonnes of cheese a year, and in Southland 4 machines or 4 tonnes. Northland is better at both. But for one tonne of cheese Northland gives up 2 machines, Southland only 1. If both agree on 1.5 machines per tonne, Southland receives 1.5 machines for a tonne that would have cost it 1; Northland pays 1.5 for something that would have cost it 2. *Both gain, although one is better at everything.*

**Where do such differences come from?** *Technology* (Ricardo): some know more about something. *Endowment* (Heckscher and Ohlin): a country with much land exports wheat, one with many workers textiles, one with much capital machines. *Size and variety* (newer theory): countries with identical conditions trade as well, German cars for French cars, because larger markets permit lower unit costs and buyers love variety.

**Who loses?** The gain of the country is not the gain of everyone in it. If Northland imports textiles, consumers pay less, but the weaver loses a job, and may never find an equally good one. In theory the winners could compensate the losers and still be better off. In practice this rarely happens, which explains much of the politics of trade. In general the owners of the *abundant* factor win and those of the *scarce* one lose.

**Why do countries nevertheless protect their markets?** Good reasons can be found in special cases: young industries that need time, national security, answers to foreign subsidies. More often there is a simple imbalance: the benefit of a tariff goes to a few producers who know exactly what it is worth to them; the costs are spread over millions of buyers who hardly notice. So the few organise, and the many do not.

## Why trade?
Absolute advantage :: A country produces a good with fewer resources.
Comparative advantage :: It has the lower **opportunity cost**: it gives up less of other goods. Trade is worthwhile even if one country is better at everything (Ricardo).

!! Example
| Per hour | Cloth | Wine |
|---|---|---|
| Country A | 10 | 5 |
| Country B | 4 | 4 |

A is better at both. Opportunity cost of one wine: in A 2 cloth, in B 1 cloth. So B specialises in wine, A in cloth. If they trade at 1.5 cloth per wine, A gets wine more cheaply than it could make it (1.5 instead of 2), and B gets 1.5 cloth instead of 1. Both gain.
!!

Ricardian model :: Differences in labour productivity (technology).
Heckscher–Ohlin :: Countries export what uses their *abundant* factor: capital-rich ones machines, labour-rich ones textiles. Consequence: the owners of the scarce factor lose.
New trade theory :: Trade of similar goods between similar countries (cars for cars): variety and economies of scale.

**Who loses?** Industries that compete with imports, and their workers. The country as a whole gains, so losers could be compensated. That this often does not happen explains the resistance.

## Restrictions and their cost
Tariff :: Tax on imports. Domestic price rises, producers gain, consumers lose more, the state receives revenue.
Quota :: Limit on quantity. Like a tariff, but the difference in price (**quota rent**) goes to those who hold the licences, often foreigners.
Export subsidy :: Raises the domestic price, costs the state money.
Voluntary export restraint :: The exporter limits itself; it receives the rent.
Domestic content, administrative barriers :: Rules on origin, standards, permits.

!! Example: a tariff in a small country
World price 10, tariff 2, so price 12. Production at home rises from 100 to 130, consumption falls from 200 to 180.
1. Loss of consumers: $2\cdot\frac{200+180}2=380$.
2. Gain of producers: $2\cdot\frac{100+130}2=230$.
3. Revenue: $2\cdot(180-130)=100$.
4. Net loss: $380-230-100=50$ (deadweight loss: inefficient production 30, forgone consumption 20).
!!
A *large* country can press down the world price with a tariff and even gain, provided nobody retaliates.

**Arguments for protection:** infant industry, national security (accepted by economists under conditions); saving jobs, retaliation (weak).

## Steps of integration
| Step | In addition |
|---|---|
| Free trade area | no barriers between members |
| Customs union | common external tariff |
| Common market | free movement of labour and capital |
| Economic union | common institutions and rules |
| Monetary union | common currency |

**Trade creation:** cheaper imports replace expensive domestic production. **Trade diversion:** imports move from the cheapest country outside to a dearer one inside. A bloc is beneficial if the first is larger.

## Balance of payments
$$\text{current account}+\text{capital account}+\text{financial account}=0$$
Current account: goods, services, income, transfers. Financial account: purchases of assets. A country that imports more than it exports must sell assets or borrow. And:
$$X-M=(S-I)+(T-G)$$
Trade balance = private saving surplus + budget balance. Therefore tariffs hardly change a trade deficit: as long as saving is too low, it remains.

**Institutions:** World Trade Organization (rules, disputes), International Monetary Fund (help in currency crises), World Bank (development).

## A tariff step by step
!! Example
World price 10. Domestic demand $Q_D=200-10P$, supply $Q_S=10P-40$. Free trade: demand 100, supply 60, imports 40. Tariff of 2: price 12: demand 80, supply 80: imports **0**. With a tariff of 1: price 11: demand 90, supply 70, imports 20.
Effects of the tariff of 1: buyers lose $1\cdot\frac{100+90}{2}=95$; producers gain $\frac{60+70}{2}=65$; state receives $1\cdot20=20$; net loss **10**: two triangles of 5 each: bread that would have been cheaper abroad is produced at home, and some buyers go without.
With a *quota* of 20 the price effect is the same, but the 20 go to whoever holds the import licences, possibly abroad.
!!
` },
    fxregime: {
      t: 'Exchange rate regimes, balance of payments and currency crises', d: 'from dollarisation to free float, trilemma, Marshall–Lerner, models, warning signs',
      x: String.raw`
## From the ground up
Every country has to decide how its money relates to the money of others. The choice looks technical, but it is about something fundamental: *what do we want to give up?* The **impossible trinity** states that of three desirable things only two can be had: a fixed exchange rate, free movement of capital, an independent monetary policy.

Why? Suppose a country fixes its currency to the dollar and lets money move freely. The Fed raises rates to 5%, but at home there is a recession and the central bank would like 2%. Investors move their money to where they receive 5%, with no exchange rate risk, since it is fixed. They sell the domestic currency; to hold the rate, the central bank must buy it with its reserves. After a few weeks the reserves are gone, or it raises its rate to 5% as well. So the independent policy was an illusion. One of the three must go: China restricts capital flows, Hong Kong gives up its own monetary policy, Britain and Japan give up the fixed rate.

**Why fix at all?** A country with a history of inflation *borrows credibility*. Trade and planning become easier. Companies can borrow abroad at lower rates. The price is that shocks can no longer be absorbed by the exchange rate. If exports collapse, a floating currency falls by 15% and makes all products cheaper overnight. With a fixed rate, wages and prices have to fall instead, which takes years and means unemployment: Greece between 2010 and 2015 is the example.

**How do fixed rates break?** Slowly and then suddenly. As long as everybody believes in the peg, defending it costs nothing. As soon as there is doubt, speculators face a one-sided bet: if the peg holds, they lose a small interest differential; if it breaks, they gain 30%.
!! Example: the one-sided bet
Interest differential 6% a year, i.e. 0.5% for a month. Probability that the peg breaks within the month 5%, then −25%. Expected gain from betting against it: $0.05\cdot25-0.95\cdot0.5=+0.78\%$. To make the bet unattractive, the central bank would have to raise interest by at least $\frac{0.05\cdot25}{0.95}=1.3\%$ *a month*: about 16% a year, in the middle of a recession. This is why pegs are often abandoned although reserves are not exhausted: the government gives in first.
!!

## The regimes, from firm to free
No own currency :: **Dollarisation**: another currency is used. **Monetary union**: common one.
Currency board :: Legally fixed rate, monetary base fully covered by reserves. No lender of last resort.
Conventional peg :: Fixed within ±1%, defended by intervention.
Target zone :: Wider band, for example ±2% or more.
Crawling peg :: The rate is adjusted regularly to inflation (passive) or announced in advance (active).
Managed float :: The central bank intervenes without a declared aim.
Independent float :: The market decides.

**The impossible trinity:** a country can have only two of three: *fixed exchange rate*, *free movement of capital*, *independent monetary policy*. Hong Kong gives up the third, China (partly) the second, the USA and the euro area the first.

## Nominal and real
Real exchange rate $=S_{d/f}\cdot\frac{CPI_f}{CPI_d}$. If the currency falls by 5% and domestic prices rise by 5% more than foreign ones, competitiveness has not changed.

## Does devaluation improve the trade balance?
Elasticities :: Yes, if demand reacts strongly enough. **Marshall–Lerner:** $\omega_X\varepsilon_X+\omega_M(\varepsilon_M-1)>0$, with balanced trade $\varepsilon_X+\varepsilon_M>1$.
J-curve :: At first the balance gets worse: contracts continue, imports cost more. Improvement after a year or later.
Absorption :: It improves only if the country saves more, i.e. income rises more than expenditure. At full employment devaluation mainly brings inflation.

## What moves rates? Models
| Horizon | Model | Statement |
|---|---|---|
| short | flows of capital, carry, momentum | higher real rates and good mood attract |
| medium | **Mundell–Fleming** | with free capital: expansive *monetary* policy weakens the currency; expansive *fiscal* policy strengthens it through higher rates |
| medium | **Dornbusch overshooting** | prices are sticky, so the rate first falls too far and then recovers |
| long | monetary model, PPP | more money, more inflation, weaker currency |
| long | portfolio balance | persistent deficits with growing debt weaken the currency |

## Carry trade
Borrow in a low-rate currency, invest in a high-rate one. Profitable on average, because uncovered interest parity does not hold; with occasional crashes, because all want to exit at the same time.

## Restrictions on capital
Reasons: limiting volatile inflows, keeping rates low, protecting strategic industries. Forms: prohibition, taxes, holding periods. They work for some time but reduce confidence and are circumvented.

## Currency crises: early signs
1. Real exchange rate far above its long-term average.
2. Current account deficit financed by short-term loans.
3. Falling currency reserves; ratio of money supply to reserves rises.
4. Inflation higher than that of the anchor country.
5. Rapid growth of credit, then a banking crisis.
6. Fixed rate with an open capital market.

First generation :: Budget deficits are financed with money until the reserves are exhausted.
Second generation :: Self-fulfilling: the government *could* defend the rate, but at the cost of high rates; if speculators do not believe it, it gives up (pound 1992).
Third generation :: Banks and companies have debts in foreign currency; devaluation ruins them (Asia 1997).

## Balance of payments: the accounting behind it
Current account :: Goods, services, income from investments, transfers.
Capital and financial account :: Purchases and sales of assets.
The two must add up to zero: whoever imports more than exported must sell assets or incur debts. $CA=(S-I)+(T-G)$: a deficit arises when private saving does not cover investment and the state deficit. So a tariff cannot remove a deficit unless it alters saving or investment: a point that politicians rarely mention.
Sustainable deficit :: Finances productive investment, in one's own currency, by long-term capital. Dangerous: finances consumption or property, in foreign currency, short-term.
` },
    growth: {
      t: 'Economic growth', d: 'production function, growth accounting, classical, neoclassical and endogenous theory, convergence, shares',
      x: String.raw`
## From the ground up
Someone in South Korea in 1960 was poorer than someone in Ghana. Today the average income is about ten times higher. No question in economics matters more than *why*, and the answer begins with a simple sum. Income per person equals output per hour times hours worked per person. Hours are limited: nobody can work more than 24. So long-run prosperity is **output per hour**, that is, productivity.

**Where does productivity come from?** Think of a person digging a ditch. Give them a shovel: they dig five times as much. Give them a second shovel: almost nothing changes. That is **diminishing marginal returns of capital**, and it has a surprising consequence: a country cannot become rich for ever by simply saving and building more. Each additional machine brings less, while more and more machines wear out. At some point all savings are needed just to replace what is worn out: the economy has reached its **steady state**. That is the core of Robert Solow's model.

What raises the ceiling is not a second shovel but an *excavator*: a better idea. Ideas have a peculiar property: they are not used up. If I use your recipe, you still have it. Therefore knowledge need not suffer from diminishing returns, and growth can go on. This is the basis of **endogenous growth theory** (Paul Romer): growth depends on how much a society invests in research, education and in rules under which new ideas are worthwhile.

**Why do poor countries sometimes catch up?** Because they start with few machines per person (each additional one brings much) and can *copy* rather than invent. But only if certain conditions are met: property rights, education, openness, stable money, functioning banks. Where these are missing, there is no convergence: economists speak of **club convergence**: those in the club approach each other, the others remain behind.

**And what does an investor do with this?** In the very long run profits cannot grow faster than the economy, otherwise they would one day exceed it. Growth of output is thus the upper limit for terminal growth in any valuation model. But beware: fast-growing *countries* have not been the best *stock markets*: growth is often paid for by issuing new shares, and prices already contain it.

## In detail
A growth rate of 1% doubles income in 70 years, one of 3% in 24. Hardly any other question matters more for prosperity.

## Production function
$$Y=A\,K^{\alpha}L^{1-\alpha}$$
Output from capital $K$, labour $L$ and **total factor productivity** $A$ (technology, organisation, institutions). Constant returns to scale: twice as much of both, twice the output. **Diminishing marginal productivity**: more and more machines per worker bring less and less.

**Growth accounting (Solow):**
$$\frac{\Delta Y}{Y}\approx\frac{\Delta A}{A}+\alpha\frac{\Delta K}{K}+(1-\alpha)\frac{\Delta L}{L}$$
!! Example
Capital +4%, labour +1%, TFP +1%, $\alpha=0.3$: $1+0.3\cdot4+0.7\cdot1=2.9\%$. Per worker: 1.9%, of which 1.0 from technology and 0.9 from **capital deepening**.
!!
Shortcut: growth of potential output = growth of the labour force + growth of labour productivity.

## Sources
Labour quantity :: Population × share of working age × participation × hours. Ageing slows it down; immigration and later retirement counteract.
Human capital :: Education and health.
Physical capital :: Machines, buildings; infrastructure raises the productivity of private investment.
Technology :: The only source of *lasting* growth per head. Research produces external benefits (others copy), so too little is invested without support.
Natural resources :: Helpful but not necessary (Japan). **Dutch disease:** commodity exports drive up the currency and destroy industry.
Institutions :: Property rights, courts, open markets, stable government.

## Three theories
Classical (Malthus) :: Higher income leads to more people, until income falls back to subsistence. Refuted by history.
Neoclassical (Solow) :: Capital alone cannot sustain growth. In the **steady state** output per head grows only with technology: $g^*=\frac{\theta}{1-\alpha}$, total output $\frac{\theta}{1-\alpha}+n$, with $\theta$ growth of TFP and $n$ growth of labour. A higher saving rate raises the *level*, and growth only temporarily.
Endogenous (Romer) :: Knowledge has external effects, so returns on capital *as a whole* do not diminish. Then saving and research raise growth permanently, and policy matters.

!! Example: steady state
TFP growth 1.0%, $\alpha=0.35$, labour 0.5%. Growth per head $\frac{1.0}{0.65}=1.54\%$, total 2.04%.
!!

## Do poor countries catch up?
Absolute convergence :: All reach the same level: not observed.
Conditional convergence :: Countries with equal saving, population growth and institutions converge.
Club convergence :: Only members of the "club" with good institutions catch up; the others stay behind.
Reasons for catching up: capital earns more where it is scarce, and technology can be imitated.

## Significance for investors
In the long run
$$\text{share prices grow}\approx\text{GDP growth}+\text{change in the profit share}+\text{change in the P/E ratio}$$
The last two cannot rise for ever, so the first one remains. A high growth *rate* does not automatically mean high returns: it may already be in the price, companies earn abroad, and new shares dilute. For bonds: higher potential growth means higher real rates. For credit ratings: growth decides on the sustainability of debt. Actual output above potential signals inflation.

## Growth accounting with numbers
$$\frac{\Delta Y}{Y}=\frac{\Delta A}{A}+\alpha\frac{\Delta K}{K}+(1-\alpha)\frac{\Delta L}{L}$$
!! Example
Capital grows 4%, labour 1%, capital share $\alpha=0.35$, output grows 3.2%. Contribution of capital $0.35\cdot4=1.4$; of labour $0.65\cdot1=0.65$; remaining: $3.2-2.05=1.15\%$: total factor productivity, also called the *Solow residual* or "the measure of our ignorance".
Growth of output per worker: $3.2-1.0=2.2$: from **capital deepening** $0.35\cdot(4-1)=1.05$ and from technology 1.15.
!!
Potential growth :: Sustainable growth = growth in labour force + growth in labour productivity. Falling birth rates therefore press directly on it: a labour force shrinking by 0.5% a year has to be compensated for by productivity.
` },
    regulation: {
      t: 'The economics of regulation', d: 'why regulate, who regulates, tools, capture, costs and benefits, antitrust, financial regulation',
      x: String.raw`
## From the ground up
Why should anyone tell a company what it may do? Economists have a clear starting point: if buyer and seller agree voluntarily, both are better off, and outsiders should keep out. A rule needs a justification, and there are only a few good ones. In each case *the price does not contain some information it should contain*.

*Somebody not at the table pays.* A factory saves cleaning costs, and the fishermen downstream lose their catch. The price of the product is too low, because part of its cost is borne by others. A tax equal to the damage (**Pigou tax**), or tradable permits, put the cost back in the price. *Somebody knows less.* A patient cannot judge whether the operation is necessary; a saver cannot judge the bank's loan book. Without protection the good suppliers leave the market, because buyers pay only the average price: **adverse selection**, "the market for lemons". *Somebody is insured.* A bank that knows it will be rescued takes more risk: **moral hazard**. *Somebody has no competitor.* Then price rises above and quantity falls below what would be reasonable.

**But governments fail as well.** Those who write the rules know less than those who are to follow them. The regulated have lawyers and time; the public does not: over the years the authority begins to see the world through the industry's eyes (**regulatory capture**). Rules protect the established against newcomers, who cannot afford 50 compliance officers. And companies react: whoever limits banks promotes shadow banks. So the comparison is never "imperfect market against perfect state" but "imperfect market against imperfect state".

**How does one judge a rule?** Add up *all* costs, including unintended ones, and compare them with the benefit *at the margin*.
!! Example
A rule reduces accidents worth 80 million a year. Direct compliance costs 45. In addition: two small suppliers give up, prices rise by 0.5% on a turnover of 4,000: 20. Net benefit 15: worthwhile. A stricter variant prevents a further 10 but costs another 30: no. *The first step was worth it, the second is not*: the question "regulation yes or no?" is less useful than "how much?".
!!

## Why at all?
Markets fail in certain cases:
Informational friction :: One side knows more: sellers of securities, doctors, banks. Leads to **adverse selection** and **moral hazard**.
Externalities :: Costs or benefits for people who are not involved: pollution, contagion in the banking system.
Public goods :: Nobody can be excluded: defence, lighthouse. The market supplies too little.
Weak competition :: Natural monopolies, cartels.
Social goals :: Security, consumer protection, access to services.

## Who makes rules?
Government agency :: Mandate by law.
Independent regulator :: Own authority, no direct government funding.
Self-regulatory organisation (SRO) :: Members regulate themselves, sometimes with official recognition. Expert and cheap, but with a conflict of interest.
Outside bodies :: Standard setters (accounting, International Organization for Standardization), whose rules become law by reference.
Courts :: In common law systems judgments shape the rules.

**Kinds of rules:** statutes (by parliament), administrative regulations (by agencies), judicial law. *Substantive law* says what is allowed, *procedural law* how it is enforced.

## Tools
Price mechanisms (taxes, subsidies, tradable permits), prohibitions and duties, provision of public goods, financing of private projects, disclosure, licensing. A tax on emissions reaches the goal at the lowest cost, because everyone decides where avoiding is cheapest.
!! Example: tradable permits
Firm A can avoid a tonne for 20, B for 60. Each has to save 10 tonnes: cost $200+600=800$. With trade A saves 20 and sells 10 permits to B at, say, 40. Total cost $20\cdot20=400$, and both are better off: A $-400+400=0$ instead of −200, B −400 instead of −600.
!!

## Side effects
Regulatory capture :: The agency in the end serves the industry it is supposed to supervise. Experts come from there and want to return.
Regulatory competition :: States compete with lax rules. Also welcome, if it prevents excess.
Regulatory arbitrage :: Business moves to where the rules are weaker, geographically or by changing the form.
Unintended consequences, compliance costs :: Hit small companies more. Therefore **sunset clauses** (automatic expiry), pilot projects and a cost–benefit analysis *before and after*.
Net regulatory burden :: Private costs minus private benefits of regulation.

## Financial markets
**Securities:** disclosure, protection of small investors, insider trading, integrity of trading. **Banks:** *prudential* supervision of capital, liquidity and risk; deposit insurance protects against runs and creates moral hazard. **Macroprudential:** the system as a whole. There is a difference between supervising the *safety* of institutions and their *conduct* towards customers.

## Antitrust
Mergers are examined: would competition be reduced considerably? Measures: HHI, definition of the relevant market. Further offences: price fixing, abuse of a dominant position (exclusive dealing, tying, predatory pricing). Fines can reach 10% of worldwide sales in the European Union. **For an analyst:** what will a lawsuit cost, may the merger go ahead, and does regulation protect the company against newcomers? Rules are often the strongest barrier to entry.

## Assessing a rule as an analyst
1. Probability that it will come, and when?
2. Effect on sales, costs, investment, risk.
3. Can costs be passed on?
4. Who gains relatively?

## Instruments compared
| Instrument | How does it work? | Strength | Weakness |
|---|---|---|---|
| Prohibition, limit | what is not allowed | certain result | no incentive to do better |
| Tax | price for damage | incentive, revenue | quantity uncertain |
| Tradable permits | quantity fixed, price by market | cheapest reduction | price fluctuates |
| Disclosure | information | hardly distorts | is anyone reading it? |
| Licence | access only with proof | minimum quality | protects incumbents |
| Self-regulation | industry's own rules | expertise | who controls it? |
| Sandbox | experiment under supervision | learning | hard to scale |
Regulatory arbitrage :: Moving business to where rules are lighter, or packaging it so that the rule does not apply. Every rule should be read with the question: what will people do *instead*?
` },
    geo: {
      t: 'Geopolitics for investors', d: 'actors, cooperation, archetypes, tools, kinds of risk, transmission to markets, scenarios',
      x: String.raw`
## From the ground up
For thirty years after 1990 investors could mostly ignore politics between states. Goods were produced where they were cheapest, money flowed to where it was treated best. That was not the natural state of things but an exception. **Geopolitics** has returned to the calculation, and an investor needs a method for it, because newspapers provide only opinions.

**Start with motives, not with statements.** States pursue security, economic well-being, and influence, in this order. Geography fixes much of it: a country without access to the sea needs good neighbours; a country without energy needs suppliers it can trust; one with long flat borders arms itself. Governments change, geography does not. That is why conflicts have such long lives.

**Cooperation is a scale, not a switch.** Two countries can be rivals in technology, partners in climate matters and customers of each other at the same time. What keeps them together is mutual dependence: the more each would lose, the more expensive a break. But dependence can also be a weapon if it is *one-sided*: whoever supplies 80% of a critical metal can turn off the tap. Companies therefore ask today not only "where is it cheapest?" but "from whom could I also get it?". This costs money: duplicate factories, higher stocks. In the long term that means somewhat higher inflation and lower margins, but greater resilience.

**How does an event get into prices?** By four routes: *growth* (trade falls, uncertainty postpones investment), *inflation* (energy, food, transport), *risk premium* (investors demand more), and *access* (assets are frozen or may not be traded). The fourth is new for many: in 2022 Russian shares did not fall by 30% for foreign holders, but became worthless to them overnight.

**Most shocks pass.** Looking at several dozen events since 1950, shares lost around 5% on average and recovered in one to two months. Exceptions are those that change energy supply or inflation permanently: 1973, partly 2022. So the useful question is not "is it terrible?" but "does it change cash flows for years?".

## In detail
**Geopolitics** asks how geography, power and politics shape relations between states. For investors it determines growth, inflation, supply chains, and which assets can be bought at all.

## Actors and motives
State actors (governments, state enterprises) and non-state actors (companies, organisations, armed groups). States cooperate for security, trade, access to resources, common standards (**harmonisation**), and soft power. Whether they do depends on geography (landlocked or at an important strait), on resources, and on strong institutions at home that keep promises.

## Four archetypes
| | Cooperation | Non-cooperation |
|---|---|---|
| **Globalisation** | **multilateralism**: open, rule-based | **hegemony**: strong states dictate the rules |
| **Nationalism** | **bilateralism**: agreements between two | **autarky**: self-sufficiency |

Most countries lie in between and move. **Regionalism**: groups cooperate among themselves and close themselves off.

**Benefits of globalisation:** cheaper inputs, larger markets, higher returns, diversification. **Costs:** unequal distribution, dependency, lower standards elsewhere. Since about 2008 the growth of trade has slowed down; companies bring production home (**reshoring**), closer (**nearshoring**), or duplicate it ("China plus one").

## Tools
National security :: Armed conflict, espionage, alliances (NATO).
Economic :: Trade agreements, tariffs, nationalisation, common currency.
Financial :: Free exchange of currency, sanctions, freezing of reserves, exclusion from payment systems, screening of foreign investments.
Each can be used cooperatively or as a weapon.

## Kinds of risk
Event risk :: Date is known: election, referendum.
Exogenous risk :: Sudden: attack, coup.
Thematic risk :: Builds up over years: climate, migration, cyber threats, competition for technology.

**Assess by three characteristics:** *likelihood*, *velocity* (days, months, years) and *impact* (on whom, how strongly, for how long). Much attention goes to fast shocks, though slow changes often weigh more in the long run.

## How does it reach portfolios?
Commodity prices and transport → inflation → interest rates; uncertainty → less investment; risk aversion → shares down, government bonds, gold and dollar up; sanctions → assets that can neither be sold nor valued (Russia 2022). Typical pattern after shocks: the first reaction exaggerates and is reversed in weeks, **unless** energy supply or trade is permanently affected (1973).

!! Example: weighing a scenario
Scenario A: probability 5%, loss 30%. Scenario B: probability 40%, loss 4%. Expected losses: 1.5% and 1.6%. The first requires insurance (options, limits), because it threatens existence; the second is a matter of the expected return.
!!

## Method
1. Identify exposures: where do sales, suppliers, reserves come from?
2. Formulate scenarios with *signposts*: which observable event tells us that we are moving towards it?
3. Translate into growth, inflation, risk premium.
4. Decide: accept, reduce, hedge, or exploit.
5. Avoid groupthink: invite somebody to argue the opposite.

## Turning a risk into a decision
!! Example: expected loss, not headline
Company with 25% of its production in a tense region. Scenario A (tension continues, 70%): additional cost 1% of profit. Scenario B (tariffs, 25%): profit −12%. Scenario C (closure, 5%): −45% for two years.
Expected: $0.7+3.0+2.25=6.0\%$. A second factory elsewhere costs 3.5% of profit a year and reduces B to −4%, C to −10%: $0.7+1.0+0.5+3.5=5.7\%$. Almost equal on average, but the worst case is 13.5 instead of 45: worth it for a risk-averse owner.
!!
Three questions on each risk: **likelihood** (how probable, rising?), **velocity** (does it hit at once, like an attack; or slowly, like ageing?), **impact** (which sectors, how long?).
Signposts :: Events defined *beforehand* that would show that a scenario is coming true: troop movements, export licences, insurance premiums for ships. They keep one from interpreting everything afterwards as expected.
` },
  },
});
