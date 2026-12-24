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
` },
    value: {
      t: 'Valuing property', d: 'income approach, capitalisation rate, discounted cash flow, cost and sales comparison, debt service, development',
      x: String.raw`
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
` },
    reit: {
      t: 'REITs and other listed property', d: 'structure, kinds, NAVPS, FFO, AFFO, dividend model, premium to NAV, advantages and disadvantages, choosing a vehicle',
      x: String.raw`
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
` },
    develop: {
      t: 'Land and development as options', d: 'undeveloped land, exchange options, tree valuation, when to build, abandonment, multi-stage projects',
      x: String.raw`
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
` },
    natural: {
      t: 'Timber, farmland and natural resources', d: 'biological growth, valuation, returns, options, risks, carbon, indexes, resource companies, water',
      x: String.raw`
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
` },
    infra: {
      t: 'Infrastructure', d: 'economic and social, regulation, stages, public–private partnership, project finance, valuation, debt, risks, listed',
      x: String.raw`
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
` },
    ip: {
      t: 'Intellectual property, art and commodity producers', d: 'exhaustible intangibles, films, patents, music, R&D as option, art as an investment, producers versus commodities',
      x: String.raw`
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
` },
  },
});
