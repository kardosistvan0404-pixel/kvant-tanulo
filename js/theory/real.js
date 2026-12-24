/* Reáleszközök: ingatlan, REIT, fejlesztés mint opció, föld, erdő, farm, infrastruktúra, szellemi tulajdon, művészet. */
KT.theory('real', {
  sym: [
    ['NOI', 'Net operating income', 'Rent and other income minus vacancy and operating costs, before financing and income tax.'],
    ['FFO', 'Funds from operations', 'Net income plus depreciation of property, without gains on sales.'],
    ['AFFO', 'Adjusted funds from operations', 'FFO minus maintenance investment, leasing costs and straight-line rent effects.'],
    ['LTV', 'Loan to value', 'Loan divided by the value of the property.'],
  ],
  mods: {
    property: {
      t: 'Property: kinds, quadrants, leases', d: 'four quadrants, property types, lease forms, styles, value drivers, risks, role in the portfolio, due diligence',
      x: String.raw`
## From the ground up
Everybody has experience with property: as a tenant, owner, or child in a parental home. That is why it seems familiar, and this familiarity is deceptive. As an *investment* a building is something different from a home: a machine that turns space into rent. Whoever buys it should ask four questions: *Who pays the rent? For how long is it certain? What does it cost to keep the machine running? And who would buy it from me?*

**Each building is unique.** No two are at the same place. From this follows nearly everything: no exchange, each sale negotiated, months to complete, costs of 3 to 8%, appraisals instead of prices. It cannot be divided or moved. If the area deteriorates, the building can't run away. The old saying "location, location, location" means: you can renovate a building, but not its surroundings.

**Between a bond and a share.** A building let for 15 years to a government office is economically a bond with a brick attached. An empty office tower that is to be converted into flats is a start-up. In between lies the whole scale: **core** (let, central, boring: 5 to 7%), **core-plus**, **value-added** (something needs to be done: 10 to 13%), **opportunistic** (development, vacancy, crises: above 15%, or nothing). The return comes in the first case mainly from rent, in the last nearly entirely from the increase in value.

**What does the tenant pay for?** In a *gross lease* the owner pays heating, taxes, repairs; in a *net lease* the tenant. The difference decides who suffers from inflation. In shops part of the rent is often linked to sales: the owner is a silent partner in the business.

**Four ways in:** own building (private equity), listed property company (public equity), mortgage (private debt), mortgage-backed bonds (public debt). The same building, four quite different investments.

## In detail
Property is the largest asset class in the world and also the oldest. Its special features explain almost everything about it: every building is **unique** and **immovable**, costs a lot per unit, needs management, is traded rarely, with high costs (3 to 8%), and is usually financed with debt.

## Four quadrants
| | Private | Public |
|---|---|---|
| **Equity** | direct ownership, partnerships, funds | REITs, operating companies, ETFs |
| **Debt** | mortgages, mezzanine, debt funds | MBS (residential, commercial), mortgage REITs, covered bonds |
Whoever owns equity receives rent, growth in value and the risk; the lender receives interest and the building as security.

## Property types
| Type | What drives demand? | Leases |
|---|---|---|
| Office | jobs in services; working from home | 3 to 10 years, few tenants |
| Industrial, logistics | trade, online retail | 3 to 10 years, simple buildings |
| Retail | consumption, location, online competition | base rent + share of sales |
| Residential | population, households, cost of buying | one year, many tenants: **most stable** |
| Hotels | travel | one night: **most cyclical**, operating leverage |
| Special | data centres, health, student housing, self-storage | varied |

## Who pays the costs?
Gross lease :: The owner pays operating costs; the risk of rising costs is the owner's.
Net lease :: The tenant pays: *triple net* (NNN): taxes, insurance, maintenance. Similar to a bond of the tenant.
Percentage lease :: Shops: base rent plus percentage of sales above a threshold.
Step-up, index-linked :: Rent rises by plan or with inflation.
**Term structure of leases:** long leases protect when rents fall and miss the rise when they climb. Key figures: weighted average lease term, share expiring each year.

## Styles
Core :: Fully let, first-class, little debt: 6 to 8% return, mostly from rent.
Core-plus :: A little improvement.
Value-added :: Renovate, relet: 40 to 60% debt, 10 to 13%.
Opportunistic :: Develop, convert, distressed: more debt, mostly gain in value, above 15% expected.

## Why in the portfolio?
Current income; growth; partial inflation protection (short leases, rebuilding costs); diversification (smoothed reports exaggerate it); tax benefits (depreciation).
**Risks:** economy, too much building, interest rates and financing, illiquidity, inflation, demographics, environment, management, law (rent control), obsolescence.

!! Example: what leverage does
Building 100, NOI 6, value +2. Return without debt 8%. With 60 debt at 5%: $6+2-3=5$ on 40: 12.5%. If the value falls by 5: $6-5-3=-2$: −5% instead of +1%. And if LTV must stay below 65% but the value has fallen to 90: 66.7%: additional capital required.
!!

## Due diligence
Leases (terms, payment record), costs, title and encumbrances, environment (contaminated ground: costs can exceed value), technical condition, permits, taxes, insurance, market, tenants' credit.
**Indexes:** appraisal-based (smooth), transaction-based, listed: see smoothing. Economic cycle: demand reacts at once, supply years later: hence **property cycles** with exaggerations both ways.

## What moves the value?
!! Example
Office building: rent 200 a year, costs 60, net 140; market yield 5.6%: value 2,500. Mortgage 1,500 at 4.5%.
*Rents +3%, costs +3%:* net 144.2: +75. *Yield +0.5 points:* $\frac{140}{0.061}=2{,}295$: −205: with own capital of 1,000: **−20%**. *A tenant with 15% of the space leaves:* −30: net 110: −536, until re-let.
Interest rates and vacancy count far more than annual rent increases.
!!
Types: offices (long leases, cyclical), retail (threatened by e-commerce), logistics (benefits from it), residential (short leases, stable), hotels (contract for one night: highest cyclicality), special: data centres, student housing, health care.
` },
    value: {
      t: 'Valuing property', d: 'income approach, capitalisation rate, discounted cash flow, cost and sales comparison, debt service, development',
      x: String.raw`
## From the ground up
What is a block of flats worth? The owner says "2.4 million", the buyer "1.9", the bank "2.0". All three have calculated, and none has lied. A valuation is an opinion with reasons. It helps to know the three kinds of reasons.

**"What does it earn?"** The most important for anything that is let. Take the rent that would be received with full occupancy; deduct expected vacancy; deduct running costs. *Do not* deduct loan interest or income tax: they belong to the owner, not to the house. What remains is the **net operating income (NOI)**. Divide by the yield at which comparable buildings are being sold (**cap rate**). A cap rate of 5% means: buyers pay 20 years' net income. It's low if income is safe and expected to grow, and high if it's uncertain.

**"What would it cost to build it anew?"** Land + construction − wear and tear. Wear isn't only physical: a layout from 1965 is *functionally* obsolete, a motorway next door is *external* obsolescence. This method is suitable for schools and fire stations, for which there is no rent, and sets an upper limit: nobody pays 3 million for something they could build for 2.5.

**"What did the neighbours fetch?"** Take four sales, adjust for size, age, location, date. Best for ordinary houses, useless in a market with no sales.

**The most dangerous line is the last one.** In a ten-year calculation half of the value or more comes from the *sale at the end*. If the exit yield is set at 5.0 instead of 5.5%, value increases by around 5 to 6%, without anything having happened. A sound rule: exit yield somewhat *above* today's, as the building will then be ten years older.

**The bank calculates differently**: not "what is it worth?" but "does the rent cover interest and repayment, even if it falls by 20%?".

## In detail
Three questions a buyer can ask: *What does it earn? What would it cost to build? What did the neighbours pay?*

## Income approach
**Step 1: net operating income.**
| | |
|---|---|
| Potential gross income | 1,000 |
| − vacancy, unpaid rent | −70 |
| + other income | +20 |
| = effective gross income | 950 |
| − operating costs (management, tax, insurance, repairs) | −350 |
| **= NOI** | **600** |
Not included: interest, income tax, depreciation. Capital expenditure is often deducted separately.

**Step 2a: direct capitalisation.**
$$V=\frac{NOI_1}{\text{cap rate}},\qquad\text{cap rate}\approx r-g$$
Cap rates come from comparable sales. 600 at 6%: 10,000. At 7%: 8,571: one percentage point costs 14%. When leases are clearly below the market rent, or many lie empty, this is too coarse.
All risks yield :: British term for this rate.
Gross income multiplier :: Price ÷ gross rent: rough.
Term and reversion, layer method :: Current rent until the lease ends + market rent afterwards, with different rates.

**Step 2b: discounted cash flow.**
$$V=\sum_{t=1}^{n}\frac{NOI_t}{(1+r)^t}+\frac{NOI_{n+1}/\text{terminal cap}}{(1+r)^n}$$
!! Example
NOI 600, growing 2.5%; five years; $r=8.5\%$; terminal cap rate 6.25% (slightly higher because the building ages).
1. Flows 600; 615; 630.4; 646.1; 662.3. Present value 2,477.
2. $NOI_6=678.8$; $/0.0625=10{,}861$; present value 7,223.
3. Value 9,700. Three quarters come from the sale: the terminal rate is the most important assumption.
!!

## Cost approach
Land + replacement cost − depreciation: *physical* (curable, incurable), *functional* (poor layout), *external* (motorway next door). Suitable for special buildings (school, factory) and new ones. Usually an upper limit: nobody pays more than for building anew.

## Sales comparison
Comparable properties per square metre, adjusted for size, age, location, condition, date.
!! Example
Comparable: 4,000 per m². Ours is older (−5%), better location (+8%), prices since then +3%: $4{,}000\cdot0.95\cdot1.08\cdot1.03=4{,}227$.
!!

## The three reconciled
In an active market with investors: weight on income; homes: comparison; unique: cost. A difference is information: if building costs less than buying, cranes will soon appear.

## Financing
$$LTV=\frac{\text{loan}}{\text{value}},\qquad DSCR=\frac{NOI}{\text{debt service}},\qquad\text{debt yield}=\frac{NOI}{\text{loan}}$$
The bank lends the *smaller* of the amounts from all conditions. $NOI=600$, required $DSCR=1.5$, interest-only 6%: debt service 400, loan 6,667. $LTV$ 60% of 9,700: 5,820. So 5,820.
**Equity dividend rate** (cash on cash): $\frac{NOI-\text{debt service}}{\text{equity}}=\frac{600-349}{3{,}880}=6.5\%$.

## Development
Value on completion − costs − developer's profit = **residual value of the land**. Leverage in the plain sense: value 100, costs 80, land 10 (profit 10). Value −10% → profit 0.

## Everything on one page
!! Example
20 flats at 900 a month: 216,000. Vacancy 5%: −10,800. Other income 4,000. Costs 62,000. **NOI 147,200**. Cap rate 6.0%: **2.45 million**. Per flat 122,667.
*Bank:* maximum 65% of value: 1.59 million; or debt service coverage 1.30: $\frac{147{,}200}{1.30}=113{,}230$ a year; with 5.5% interest and 25 years: annuity factor 13.41: **1.52 million**: the smaller amount applies.
*Buyer:* own money 0.93 million; cash flow after debt service $147.2-113.2=34.0$: **3.7%** cash return in the first year. Everything else must come from repayment and appreciation.
!!
Net initial yield, equivalent yield, reversionary value :: If current rents are below the market: value today's rent until the lease expires, and the higher one from then on separately.
` },
    reit: {
      t: 'REITs and other listed property', d: 'structure, kinds, NAVPS, FFO, AFFO, dividend model, premium to NAV, advantages and disadvantages, choosing a vehicle',
      x: String.raw`
## From the ground up
You have 2,000 euros and would like to own a shopping centre. With a million you could at least buy a small building; with 2,000 you can't. Unless 100,000 people like you pool their money. This is the idea of the **REIT** (1960): a listed company that owns property, passes on practically all its profits and in return pays no corporate tax. A property share for everyone, tradable in seconds.

**What rules does the state demand in exchange for the tax privilege?** Most income must come from property, most assets must be property, at least 90% (in some countries less) of taxable profit must be distributed, and there must be many shareholders. This has a consequence: a REIT can hardly retain profit. Every expansion needs fresh money: new shares or loans. A REIT whose shares are expensive can therefore grow cheaply; one with cheap shares is trapped.

**Why isn't net income suitable?** Accountants depreciate buildings over 40 years as though they were lorries. But well-maintained buildings usually don't lose value. Profit thus appears too low. So one adds depreciation back and removes gains from sales: **FFO** (funds from operations). Then deduct what is really needed for maintenance and new tenants: **AFFO**: the amount that could be distributed in the long run.

**Is it property or a share?** In the short run a share: it fluctuates with the stock exchange, twice as strongly as the buildings appear to. In the long run property: over five years and more the results approach those of directly owned buildings, minus smoothing. Listed prices react *first*: when REITs fall by 25%, appraisals follow a year later. Whoever considers one "more volatile" than the other often only compares a fast with a slow thermometer.

**Premium or discount?** If the share trades 20% below the value of the buildings, the exchange says either: "your appraisals are outdated", or "your management costs more than it brings".

## In detail
A **real estate investment trust** is a company that owns property and passes on almost all profit. In return it pays no corporate tax. Conditions (roughly the same everywhere): at least 75% of assets and income from property, distribution of 90% of taxable profit, dispersed ownership.

## Kinds
Equity REIT :: Owns and lets buildings; often specialised in one type.
Mortgage REIT :: Owns loans and MBS, financed short-term: an interest rate spread business with high leverage.
Real estate operating company (REOC) :: Ordinary company, pays tax, may develop and retain profits.
UPREIT :: Owners contribute buildings in exchange for partnership units: tax deferred.
Non-traded REIT :: No exchange, high fees, limited redemption.

## Why not simply use profit?
Accounting deducts depreciation although good buildings hardly lose value. So:
$$FFO=\text{net income}+\text{depreciation}-\text{gains on sale}$$
$$AFFO=FFO-\text{straight-line rent}-\text{maintenance capex}-\text{leasing costs}$$
**Straight-line rent**: accounting spreads rising rents evenly, so at the beginning more is booked than received. AFFO is closest to the sustainable dividend.
!! Example
Net income 80, depreciation 60, gain on sale 15; straight-line effect 5; capex, leasing 18; 50 million shares.
$FFO=125$ (2.50 per share); $AFFO=102$ (2.04). At a price of 36: P/FFO 14.4, P/AFFO 17.6. Dividend 1.60: payout 78% of AFFO.
!!

## Three ways to value
**NAV per share.** NOI at market cap rate + other assets − debt.
!! Example
NOI next year 200 (last twelve months 195 without the rent smoothing, +2.5%); cap rate 6.25%: 3,200. Cash, land 150; debt 1,250. NAV 2,100 ÷ 50 = 42. Price 36: **discount 14%**.
!!
Premium :: Good management, growth, access to capital, liquidity.
Discount :: Costs, leverage, doubt about appraised values. A company trading above NAV can issue shares, buy buildings, and increase value per share; below NAV it should do the reverse.

**Multiples.** P/FFO, P/AFFO, higher with growth, better location, less debt. **Dividend or cash flow model** in stages.

## Compared
| | REIT | Direct | Closed fund |
|---|---|---|---|
| Liquidity | daily | months | none |
| Minimum | one share | millions | hundred thousands |
| Volatility | like shares | (apparently) low | (apparently) low |
| Control | none | full | little |
| Tax | dividends taxed fully | depreciation for me | passes through |
| Transparency | high | – | medium |
In the short term REITs behave like shares, over more than three to five years like property: they lead appraised values by one to four quarters.

**Risks:** interest (financing and comparison with bonds), little retained profit → dependent on the capital market, concentration in a type, development, leverage (debt/EBITDA 5 to 7), governance (external management paid by size).

**Which vehicle?** Small amount, liquidity, broad → REIT. Control, tax planning, own knowledge → direct. Access to value-added strategies → fund. Debt instead of equity if values seem high: mortgages end with a loss only after equity has been used up.

## From profit to value per share
!! Example
REIT: net income 40; depreciation 65; gain on sales 8; FFO $40+65-8=97$; maintenance 14; straight-line rent adjustment 3: AFFO **80**. 50 million shares: 1.60 a share. Peers trade at 17 to 19 times AFFO: 27 to 30.
*Net asset value:* NOI 150, cap rate 6%: 2,500 + cash 50 − debt 1,000 = 1,550: 31.0 a share. Price 26: 16% discount to NAV, 16.3 times AFFO. Dividend 1.35: yield 5.2%, payout 84% of AFFO: sustainable.
!!
Kinds :: Equity REIT (owns buildings), mortgage REIT (owns loans, highly leveraged, sensitive to interest rates), hybrid.
UPREIT :: Structure allowing owners to contribute buildings for units without immediate tax.
` },
    develop: {
      t: 'Land and development as options', d: 'undeveloped land, exchange options, tree valuation, when to build, abandonment, multi-stage projects',
      x: String.raw`
## From the ground up
Next to a train station there is an empty plot. Every day thousands of people pass by and shake their heads: "Why does nobody build there?" Perhaps the owner is not stupid but patient. Today a building with 40 flats would be worth it. But if the new university comes, a tower of 200 would be possible, and whoever has built the small one can no longer build the large. **An empty plot is an option:** the right, but not the duty, to build at the moment and in the form which are best.

**Everything familiar from share options returns.** The *underlying* is the value of the finished building. The *strike price* is the construction cost. The *term* is unlimited, or until the permit expires. *Volatility* is uncertainty in the property market. And like every option it gains value from uncertainty: if prices may double or halve, the owner builds in the first case and does nothing in the second.

**When should you build?** Not when the building is worth slightly more than it costs! Through building you give up the option. Only when the gain from building is greater than the value of waiting is it right. With high uncertainty a building should be worth perhaps one and a half times its cost before one starts. What argues against waiting: lost rent, property taxes, a competitor who builds next door first.

**This explains a puzzle:** why booms last so long and then too much is built. As soon as prices exceed the threshold, *all* owners exercise their options at the same time; two years later all the buildings are finished together, and demand has cooled.

**What makes development risky in practice?** Permit, contaminated soil, construction costs, delays, financing costs, tenants. Each stage passed (land secured, permit obtained, let in advance) removes uncertainty and raises value: that is where experienced developers earn their money.

## In detail
An empty plot earns nothing and costs tax. Why is it worth anything? Because it contains the *right* to build, when it is worthwhile. That is a **call option**: the underlying is the finished building, the exercise price is the cost of construction, and it (almost) never expires.

## In one step
!! Example
A finished building would be worth 100 today; in a year 130 or 80. Construction costs 100 (also in a year), safe rate 5%.
1. Building now: value 0. With net present value one would say: land worthless.
2. Waiting: up: $130-100=30$; down: do not build: 0.
3. Risk-neutral probability $q=\frac{100\cdot1.05-80}{130-80}=0.50$.
4. Value of the land $\frac{0.5\cdot30}{1.05}=14.3$.
The value stems entirely from the freedom to wait and *not* to build.
!!

## The option to exchange
Building costs also fluctuate. Then the plot is an option to exchange one asset (costs $C$) for another (building $V$): **Margrabe**:
$$W=V\,N(d_1)-C\,N(d_2),\qquad d_1=\frac{\ln(V/C)+\tfrac12\sigma^2T}{\sigma\sqrt T}$$
$$\sigma^2=\sigma_V^2+\sigma_C^2-2\rho\,\sigma_V\sigma_C$$
Interest does not appear: both sides grow alike. The higher the correlation between construction costs and values, the lower the option value.
**Perpetual option:** simple form with $V$ value and constant costs: optimal to build only when $V/C$ exceeds a threshold $\frac{\eta}{\eta-1}$, well above 1. This explains why valuable plots in city centres serve as car parks for decades.

## What raises the value of land?
| Factor | Effect |
|---|---|
| Value of building $V$ | up |
| Construction cost | down |
| **Volatility** | up |
| Interest rate | up (costs later are cheaper) |
| Rents lost by waiting (like dividends) | down, encourages early building |
| Competition | down: others build first |
| Building obligation, taxes on idle land | down |
Uncertainty makes land *dearer* and building *rarer*. That is a social problem: high volatility of prices worsens a housing shortage.

## Development in stages
Buy → permission → infrastructure → building shell → letting → sale. After each step: go on, wait, sell or abandon: a **compound option**. Tree calculation backwards:
!! Example: two stages
Application for permission costs 3, probability of success 60%, after a year. With permission the land is worth 14.3, without it 2 (farmland). Expected $0.6\cdot14.3+0.4\cdot2=9.4$; at 10%: 8.5. Minus 3 = 5.5. Worthwhile to acquire up to this price. If success is refused, one has lost 3, not the cost of a building.
!!

## Caution in application
The building value is not a traded price: volatility can only be estimated (15 to 25% for individual buildings, more than indexes show). Development needs management; financing costs, delays. Land is **beta-rich**: a call has a multiple of the elasticity of the building: return on land fluctuates 2 to 5 times as much. Long-term returns of pure land speculation are, after taxes and costs, modest: options lose time value.
Land banking is suitable for those with patience, no debts, and influence over permits.

## Valuing a plot by a tree
!! Example
Building worth 100 today, in a year 130 or 80; cost 90 (constant); riskless 4%; rent forgone ignored.
*Build now:* $100-90=10$. *Wait:* $130-90=40$ or 0. Risk-neutral probability: building value grows at 4%: $\frac{104-80}{50}=0.48$. Value of waiting $\frac{0.48\cdot40}{1.04}=18.5$. So: **wait**; the land is worth 18.5, not 10.
If the finished building would bring rent of 6 a year: $p=\frac{98-80}{50}=0.36$: 13.8: still waiting. With rent of 12: $p=0.24$: 9.2: build now.
!!
Residual land value :: Sales value − construction − financing − developer's profit = maximum price for the land: with 100 sale, 70 costs, 15 profit: 15 for land; if sales prices fall by 10%: 5: **−67%**. Land is a leveraged bet on property prices.
` },
    natural: {
      t: 'Timber, farmland and natural resources', d: 'biological growth, valuation, returns, options, risks, carbon, indexes, resource companies, water',
      x: String.raw`
## From the ground up
While you sleep, a tree grows. It does that in recessions too, and it doesn't know what an interest rate is. A forest that grows by 3% a year has therefore a source of return that is independent of any human mood. Moreover, thick trunks are worth more per cubic metre than thin ones (paper → pallet → furniture). When the price of timber is low, you simply don't cut: the "stock" in the forest continues to grow. No factory in the world has a warehouse whose contents increase and improve by being stored.

**Three sources** thus make up the return of **timberland**: biological growth (the largest part, about 60%), changes in timber price, and the change in value of the land. **Farmland** is similar, but the harvest can't wait: wheat must be taken in August. In return the soil doesn't wear out if treated well, and food is always needed. Rent (safe) or sharing in the harvest (more chance and risk): the owner chooses.

**What can go wrong?** Fire, storm, beetles, drought: a fire doesn't merely destroy a year's income but forty years of growth. Politics: land belongs to a country, and countries like to protect their soil from foreign owners. Long duration: a planted oak is harvested by the grandchildren. And: hardly anybody buys a forest within a week.

**What new sources are there?** Forests bind CO₂; one can be paid for *not* cutting. Whether the certificates are worth something depends on three questions: would the forest have remained standing anyway (**additionality**)? Will it still be there in 50 years (**permanence**)? Is it simply being felled next door instead (**leakage**)? In addition hunting leases, wind turbines, water rights.

**Raw materials in the ground** (oil, copper) are different: they don't grow. A mine is a warehouse with an option: extract when the price is worthwhile, wait when it isn't.

## In detail
Trees and wheat grow regardless of the stock market. This **biological growth** is the core of the return, independent of mood.

## Timberland
Return = biological growth + timber price + land value + management. A tree grows in volume, and changes class: **pulpwood** → chip-and-saw → **sawtimber**, with rising price per tonne (*in-growth*).
!! Example
100 tonnes: today all pulpwood at 10 = 1,000. In eight years 150 tonnes, of which half sawtimber at 26: $75\cdot10+75\cdot26=2{,}700$: 13.2% a year with constant prices.
!!
**Rotation**: when to cut? Harvest when growth of value falls below the required return. **The option:** if prices are low, let it stand: "storage on the stump", free and even with growth. This flexibility is worth more the more volatile prices are.
Organisation: **TIMO** (specialised manager for institutions), timber REITs, direct.
Risks: fire, storm, beetles, concentration on construction, long horizon, few buyers, politics. Certification (FSC).

## Farmland
Row crops :: Maize, soya, wheat: annual choice, lease simple.
Permanent crops :: Vines, nuts, fruit: high investment, years until yield, higher income and risk.
Fixed cash rent :: Tenant bears price and weather risk.
Crop share :: Shared. **Flexible** or own management.
Return = rent (3 to 5%) + land appreciation (roughly inflation plus productivity).
$$V=\frac{\text{rent}-\text{costs}}{\text{cap rate}}$$
Rent 300 per hectare net, 3.5%: 8,571. Farmland is a hedge against inflation (food prices), politically sensitive (subsidies, limits for foreigners, "land grabbing"), dependent on water and climate.
**Three factors:** agency (does the tenant exhaust the soil?), political, reputation.

## Other natural resources
Land before extraction :: An oil field below the profitability limit is a call: underlying oil price, exercise price extraction costs. Hence "worthless" fields have a price. Hotelling's rule: in equilibrium the net price of an exhaustible resource rises at the rate of interest: otherwise extraction would be brought forward or postponed.
Mineral rights, **royalties** :: Percentage of revenue without cost risk.
Water rights :: Local, legal rather than physical markets.
Carbon credits :: Must be additional, permanent, measured, not counted twice.

## Correlation and indexes
Reported correlations with shares near zero are partly smoothing: appraisals once a year (NCREIF Timberland, Farmland). Listed timber companies: 0.6 and more with shares. Real advantage: slow, inflation-linked, independent source of growth; the exact figure deserves mistrust.

## Farmland, timber, commodities compared
| | Income | Inflation | Liquidity | Active driver |
|---|---|---|---|---|
| Farmland | annual | good | low | yields, prices |
| Timber | when felled | good in the long term | low | growth |
| Commodity futures | collateral interest, roll | very good, short-term | high | surprise in supply |
| Resource shares | dividends | medium | high | company, shares |

Climate change: higher growth from CO₂ in places, more fire and drought elsewhere. **Regional diversification** is the only cheap protection.

## When to cut a tree?
$$\text{cut when growth in value}\le r\ (\text{plus cost of the occupied land})$$
!! Example
A stand grows in value: at age 20: 9% a year; 30: 6%; 40: 3.8%; 50: 2.2%. Required return 5%. Cut at about 35 years, since after that the money would earn more elsewhere. If land for replanting is valuable, a little earlier (Faustmann). If the rate falls to 3%: about 45: *low interest rates make forests older*.
If the timber price is 20% below normal this year and expected to return: waiting brings $3.8+$ several per cent: an additional option.
!!
!! Example: farmland
Hectare 9,000; yield 7 tonnes at 210 = 1,470; costs 1,130; profit 340: 3.8%. Rent instead: 270: 3.0%, certain. If the price falls by 15%: profit 120: own cultivation is leveraged on the price of grain.
!!
` },
    infra: {
      t: 'Infrastructure', d: 'economic and social, regulation, stages, public–private partnership, project finance, valuation, debt, risks, listed',
      x: String.raw`
## From the ground up
Without the water pipe no house is worth anything, without the bridge the village is cut off. **Infrastructure** is what everything else rests on. As an investment its appeal can be explained in one sentence: *people use it in recessions too, and nobody builds a second one next to it.*

**From these two properties** follow the financial ones. Stable demand + monopoly = predictable income, often for decades and frequently linked to inflation. Therefore much debt can be borne (60 to 80%). But a monopoly can't simply charge what it likes: the state sets the rules. *So the most important risk of infrastructure isn't economic but political.*

**Three kinds of income.** *Availability*: the state pays so that the hospital stands there, regardless of how many patients come: close to a government bond. *Regulated*: the authority determines a permitted return on invested capital; every five years new negotiation. *Demand-dependent*: toll road, airport: here the investor bears the economy, and in 2020 airports learned what −90% means.

**Three ages.** *Greenfield*: nothing there yet: construction and permit risk, no income for years: 12 to 15%. *Brownfield*: in operation, needs expansion. *Secondary stage*: finished, runs, brings in money: 6 to 9%. Each step makes the investment safer and the return smaller. Whoever builds and then sells earns the difference.

**Why do states do this at all?** They lack money, or hope that private firms will build more punctually. In a **public–private partnership** a consortium designs, builds, finances and operates for 25 years, and then returns the asset. Good for the state if the risk really passes to the private sector and is priced fairly. Bad if profits are private and, in an emergency, losses public.

## In detail
Roads, pipelines, power grids, hospitals, data networks: assets without which others cannot function.

## Features
High initial investment, low running costs, long life (20 to 99 years), **natural monopoly**, inelastic demand, often regulated or contractually secured income, inflation link. Hence stable, long, predictable cash flows: like a bond with growth, but with political risk.

## Kinds
Economic :: Users pay: transport, energy, water, telecommunications, data centres.
Social :: State pays for availability: schools, hospitals, prisons.
By stage: **greenfield** (to be built: risk of construction and demand), **brownfield** (existing), secondary stage. By style: core, value-added, opportunistic.

## Where does income come from?
| Model | Payment | Risk for the investor |
|---|---|---|
| Regulated | permitted return on the asset base: $\text{revenue}=RAB\cdot WACC+\text{costs}+\text{depreciation}$ | regulator, cost overruns |
| Contracted | long-term purchase contract (power 15 years) | counterparty, renewal |
| Availability | for readiness, irrespective of use | own performance |
| Merchant, demand | tolls, market prices | traffic, prices |
!! Example: regulated asset base
Network with 1,000, permitted 5.5% real, inflation 2%, investment 60, depreciation 40. Next year's base $1{,}000\cdot1.02+60-40=1{,}040$. Income for capital: 57.2. Value close to the regulated base; premium of 20% only justified if one works more efficiently than the regulator assumes.
!!

## Public–private partnership (PPP)
Private side designs, builds, finances, operates (DBFO, BOT) and hands over after the **concession** ends. The value then is zero: declining asset; the "yield" contains return of capital! Purpose: transfer risk to those who can bear it best. Disputes: too expensive? **Privatisation** full or partial.

## Project finance
A separate company (**SPV**), lenders have recourse *only* to the project. Debt 60 to 90%, because contracts allocate every risk: fixed-price construction, operation, purchase agreement, insurance.
Security: covenants, **reserve accounts**, cash waterfall, step-in rights.
$$DSCR=\frac{\text{cash flow available for debt service}}{\text{interest}+\text{repayment}}$$
1.2 to 1.4 with availability payments, 1.8 to 2 with market risk; $LLCR$: the same as present value over the term.
!! Example
Cash flow 26 a year, required DSCR 1.3: debt service 20; over 20 years at 5%: debt capacity $20\cdot12.46=249$. Construction costs 300: equity 51 receives 6 a year = 11.8% before the end of the loan, and all of it afterwards.
!!

**Infrastructure debt:** long, secured, few defaults, high recovery (70 to 80%), spread for illiquidity; suits insurers.

## Valuation
Discounted cash flow over the concession: discount rates 7 to 9% for core equity, 12% and more for greenfield. Sensitivities: traffic, tariff, inflation, rates, refinancing. Since cash flows are long, value depends strongly on the discount rate: duration 10 to 15 years.

## Risks
Political and regulatory (tariffs, retroactive reductions of subsidies in Spain, 2010 to 2013), construction, demand (toll roads: forecasts on average 20 to 30% too high: **winner's curse** in tenders), refinancing, technology, environment, currency, reputation.
**Listed infrastructure:** liquid, but share-like in the short run (beta 0.6 to 0.8). Open and closed funds, direct with co-investors.
**Inflation:** protected only if tariffs are indexed *and* costs do not rise faster.

## A toll road from above
!! Example
Construction costs 500; debt 350 at 5% (25 years, annuity 24.8); income from year 1: 55, rising with inflation 2%; operating costs 15 (+2%); concession 30 years.
First year: $55-15=40$; debt service coverage $\frac{40}{24.8}=1.61$; for owners 15.2 on 150: 10.1%. In year 10: 47.8 − 24.8 = 23.0. After year 25 everything belongs to the owners. Internal rate of return around 14%.
*Traffic 25% lower:* income 41, $41-15=26$: coverage 1.05: just enough; owners receive almost nothing for years. *That is why banks demand 1.3 to 1.5 in the basic case.*
!!
Regulated asset base (RAB) :: Permitted profit = asset base × allowed rate. If the authority lowers it from 6.5 to 5.0%, profit falls by 23%.
Listed infrastructure :: Shares of operators: liquid, but contains more stock exchange than bridge.
` },
    ip: {
      t: 'Intellectual property, art and commodity producers', d: 'exhaustible intangibles, films, patents, music, R&D as option, art as an investment, producers versus commodities',
      x: String.raw`
## From the ground up
What is a song worth? It's made of nothing, weighs nothing, and can be copied for free. Without law it would be worth zero to its author. **Intellectual property** is an invention of lawyers: the state grants a temporary monopoly to ideas, so that it's worthwhile having some. Its value is thus *the additional income which the exclusive right brings*, for as long as it lasts.

**The special feature is the ageing.** A patent has an expiry date; the day after, generics cost a tenth. A film earns 80% of its income in the first months. A song by contrast fades: 100 in the first year, 40, 20, and then stays at 8 for decades, because people love the music of their youth. For buyers of music catalogues it is this *long tail* that counts: it depends little on the economy, more on the behaviour of streaming providers.

**Why is it hard to value?** The distribution of successes is extremely lopsided. Of ten films six make a loss, three break even, and one pays for everything. Of ten thousand substances one becomes a medicine. An average value tells you little about an individual one. So buy *portfolios*, or things whose success has already been proven (less upside, more certainty). Research itself is a chain of options: after each phase one may stop.

**Art** is even stranger: it brings no income, costs insurance and storage, and its price depends on two people wanting it on the same evening. Long-term studies show returns of around 3 to 5% above nothing: less than shares, more than inflation, *before* auction costs of 20 to 30% in total. Lists of dazzling results contain only what was sold: what nobody wants doesn't come to auction (**selection**). The additional "return" is hanging on the wall and called joy.

**Shares of mines and oil companies** are only partly a bet on raw materials: they have debts, costs, managers and have often hedged their sales.

## Intellectual property (IP)
Intangible assets protected by law: **patents** (20 years), **copyright** (life + 70 years), **trademarks** (renewable), trade secrets. *Unbundled*: separated from the company and traded alone.
**Life:** most IP is worthless at the start, few items become valuable, and all eventually decline: technology is overtaken, songs are forgotten, protection ends.
$$V_0=\sum\frac{p\cdot CF_1\,(1+g)^{t-1}}{(1+r)^t}\ \Rightarrow\ V_0=\frac{p\,CF_1}{r-g}$$
$p$ probability of success, $CF_1$ first cash flow if successful, and $g$ *negative* for decline.
!! Example
Drug idea: success 10%, then 40 million a year, declining by 5% a year; $r=12\%$. $V=\frac{0.1\cdot40}{0.12+0.05}=23.5$ million. If research costs 20 million: worthwhile, though nine out of ten ideas fail.
!!
**Mature** IP (music catalogue, brand licence): predictable income, low correlation. **New**: like venture capital.
Patent ways: use, license, sue ("troll"), sale and licence-back, securitisation (Bowie bonds, 1997: 55 million on future royalties).
R&D as option :: Every stage buys the right to the next one (phases I, II, III).

## Films and music
A film portfolio: few hits carry everything (power law); negative cost, prints and advertising, distribution fee 10 to 25% off the top before investors see anything: read the definition of "net profit". Diversify over 20 or more films (*slate financing*). Music catalogues: bought at 12 to 20 times annual royalties; streaming stabilises; interest-sensitive.

## Art
Price indexes from repeat sales: real return 2 to 4% a year before costs, below shares; volatility higher than reported. **Selection effects:** only what was in demand returns to auction; unsold works are missing.
Costs: auction 10 to 25% on the buyer's side, insurance, storage, restoration. No cash flow; the "dividend" is enjoyment, hence a low financial return is logical: whoever does not enjoy looking at it pays for the enjoyment of others.
Risks: authenticity, provenance, taste, theft, export bans, opacity. Do **masterpieces** perform better? Studies: rather worse. Art funds: few survived. Loans secured by art: LTV 50%.

## Commodity producers instead of commodities
Shares of oil or gold companies as a substitute? Their value depends on price, *and* costs, reserves, hedging, management, debt, tax, stock market.
!! Example: operating leverage
Gold price 2,000, costs 1,500 an ounce: margin 500. Price +10%: margin 700, +40%. In theory leverage of four. In practice gold mines often react 1.5 to 2 times, because costs rise as well, reserves are finite, part is hedged, and the share follows the stock market.
!!
Correlation with the commodity 0.3 to 0.7; with shares likewise. **Midstream** (pipelines, MLPs): fees by volume, like infrastructure, still fell by half in 2014/15.
Hedging policy: a producer that has sold forward gives investors no exposure to the price.

> Common to all: the return consists of *income from use* and of *change in price*, and the second is hardly predictable. Who pays for the first?

## What is a catalogue worth?
!! Example
Song catalogue: income last year 1.0 million; decline 8% a year for 5 years, then 2%; costs 10%; required return 9%.
Years 1 to 5: 0.828; 0.762; 0.701; 0.645; 0.593 → present value 2.78. From year 6: $\frac{0.593\cdot0.98}{0.09+0.02}=5.28$ at the end of year 5 → 3.43. Total **6.2 million** = 6.2 times annual income. If streaming grows by 3% instead of −2% later on, the second part becomes $\frac{0.593\cdot1.03}{0.06}=10.2$ → 6.6: total 9.4. The *long-term rate* is worth more than all the hits of the past year.
!!
!! Example: patent as an option
Phase I costs 5, success 60%; phase II 20, 35%; phase III 80, 60%; approval worth 700. Backwards: before III: $0.6\cdot700-80=340$; before II: $0.35\cdot340-20=99$; before I: $0.6\cdot99-5=54$ (without discounting). Overall probability only 12.6%, and yet worthwhile.
!!
` },
  },
});
