/* A témák szerinti fa (második navigáció): világ → halmaz → téma → ág.
   @ kulcs | cím | egysoros leírás | ágak neve (8 db, ';' választja el; '-' = az alapnév)
   # halmaz címe | leírás
   téma | cím | mélység 1..4 | előbb ezt (témakulcsok) | egysoros leírás
   Az ágak sorszáma minden témában ugyanaz: 1 alapok, 2 fajták, 3 árazás/módszer, 4 érték/hozam/eredmény,
   5 kockázat, 6 kockázatkezelés, 7 portfólió/felhasználás, 8 gyakorlat és szabályok. */
KT.exploreTree(String.raw`
@ start | Money, time and markets | Start here: what a return is, why time has a price, and how markets work | -;-;Calculation;Reading the result;Traps;-;Use;-
# Money and time | the arithmetic behind every price
tvm | Time value of money | 1 | | why money today is worth more, and how to move it through time
ret | Returns and averages | 1 | tvm | every kind of return, and which average answers which question
rate | Interest rates, compounding and conventions | 1 | tvm | reference rates, compounding, day counts, discount factors
money | Money, banks and money creation | 1 | | what money is, how loans create deposits, how money flows between sectors
# How markets work | who meets whom, and how a price comes about
system | The financial system and its players | 1 | | intermediaries, asset classes, what markets are for
trade | Orders, margin and short selling | 1 | system | how a trade happens, from the order to settlement
index | Indexes and benchmarks | 2 | ret trade | how an index is built, weighted and maintained
eff | Market efficiency and anomalies | 2 | trade | what prices already know, and where they go wrong

@ bonds | Bonds and interest rates | From one promise to pay to whole portfolios: every kind of bond, its price, its value and its risk
# First steps | the promise and the market
anat | Anatomy of a bond | 1 | tvm | the features that define every bond, and the map of all kinds
bmkt | How bonds are issued and traded | 1 | anat | primary and secondary market, auctions, indexes
# Kinds of bonds | one page for each kind, always with the same branches
gov | Government bonds | 1 | anat | bills, notes, bonds, strips: the riskless yardstick and its limits
corpb | Corporate bonds | 2 | anat | investment grade and high yield, covenants, seniority, spreads
frn | Floating-rate and inflation-linked bonds | 2 | anat rate | coupons that move with a rate or with prices
callput | Callable and putable bonds | 3 | bprice rtree | bonds that can end early, and what that right is worth
conv | Convertible bonds | 3 | callput opt | half bond, half share
mm | Money market instruments | 1 | rate | bills, commercial paper, certificates: money for days to a year
repo | Repurchase agreements | 2 | mm | borrowing against securities overnight
# Bonds made from loans | securitisation: many small loans become bonds
abs | Securitisation, asset-backed and covered bonds | 2 | anat loan | how loans turn into securities, and who bears which loss
mbs | Mortgages and mortgage-backed securities | 2 | abs | home loans, prepayment, pass-throughs
cmo | CMO tranches | 3 | mbs | slicing prepayment risk: sequential, PAC, support, IO, PO
cdo | CDOs and CLOs | 3 | abs cport | slicing default risk, and why correlation decides
subprime | The subprime story | 3 | abs cdo | how a chain of incentives broke in 2007
# Price and yield | what a bond is worth today
bprice | The price of a bond | 1 | tvm anat | discounting, full and flat price, matrix pricing
byield | Yields and spreads | 2 | bprice | yield to maturity and its relatives, spread measures
curve | Spot, par and forward curves | 2 | byield | three pictures of the same interest rates
shape | What shapes the yield curve | 3 | curve | expectations, risk premium, convexity
# Interest rate risk | what happens when rates move
dur | Duration and convexity | 2 | bprice | how much the price moves, in one or two numbers
nonpar | Key rates and non-parallel shifts | 3 | dur curve | when short and long rates move differently
rhedge | Hedging interest rate risk | 3 | nonpar | from DV01 to regression and principal components
# Interest rate models | for everything whose payments depend on rates
rtree | Interest rate trees | 3 | curve bino | arbitrage-free pricing step by step
rmodel | Term structure models | 4 | rtree stoch | Vasicek, CIR, Ho–Lee, Hull–White, Gauss+ and calibration
rexot | Swaptions, caps and Bermudan rights | 4 | rmodel irs | options on interest rates
# Managing bond portfolios | from a single bond to a strategy
bport | Managing a bond portfolio | 2 | dur corpb | mandates, return components, leverage, liquidity, tax
ldi | Liability-driven investing | 3 | bport | matching assets with promises: immunisation and overlays
bcurve | Yield curve strategies | 3 | bport nonpar | riding, barbells, bullets and other views
bcred | Credit strategies | 3 | bport cds | earning the spread without paying for the defaults

@ shares | Shares and company value | What an owner owns, how the business earns, and five ways to put a price on it
# Kinds of shares | one page for each kind
common | Common shares | 1 | system | the residual claim: rights, votes, return, risk
pref | Preference shares | 2 | common | between bond and share
dr | Foreign shares and depositary receipts | 2 | common fxq | owning a company in another country
etf | Exchange-traded funds | 2 | index common | a whole index in one share: mechanics, costs, risks
issue | Issuing shares: IPO and capital increases | 2 | common | how shares come into the world and leave it again
payout | Dividends and share buybacks | 2 | common | two ways to return cash, and whether it matters
# Understanding the business | before any valuation
industry | Industry and competition | 1 | firms | the field the company plays on
analysis | Company analysis | 2 | industry ratio | business model, revenue, costs, capital
forecast | Forecasting a company | 2 | analysis income | from drivers to forecast statements
report | The equity research report | 2 | analysis eqval | thesis, structure, sell side and buy side
# Valuation | five roads to one number
eqval | Approaches to valuation | 1 | common tvm | price against value, families of models
ddm | Dividend discount models | 2 | eqval payout | Gordon, H-model, several stages
fcf | Free cash flow models | 3 | ddm cash | FCFF, FCFE and the value of the firm
mult | Multiples | 2 | eqval | P/E, P/B, EV/EBITDA: value by comparison
resid | Residual income | 3 | ddm balance | book value plus what is earned above the cost of capital
privval | Valuing private companies | 3 | fcf mult wacc | no price, few data, special discounts
# Equity portfolios | from an index to a conviction
eqport | Managing an equity portfolio | 2 | mpt common | role, income, costs, engagement
passive | Index-based equity investing | 2 | etf eqport | replication and tracking error
activeeq | Active equity strategies | 3 | eqport factor | fundamental, quantitative, activist
eqcons | Building active equity portfolios | 4 | activeeq active | active share, risk budgets, long and short

@ derivs | Derivatives and structured products | Contracts on other prices: every kind, how it is priced, what it is worth and how it is hedged
# First steps | the map of all derivatives
dbasic | The map of derivatives | 1 | trade | commitments and rights, users, benefits and dangers
dmkt | Exchanges, OTC markets and clearing | 2 | dbasic | margin, novation, default waterfall
carry | Arbitrage and the cost of carry | 2 | dbasic tvm | why today's price fixes the forward price
# Forwards and futures | obligations for later
fwd | Equity and index forwards and futures | 2 | carry | price at the start, value on the way
ratefut | Interest rate futures and FRAs | 3 | fwd curve | locking in an interest rate
cfut | Commodity forwards and futures | 3 | fwd | storage, convenience yield, contango
fhedge | Hedging with futures | 3 | fwd | basis risk and the optimal hedge ratio
# Swaps | many payments exchanged at once
irs | Interest rate swaps | 2 | fwd curve | fixed against floating
cswap | Currency swaps | 3 | irs fxpar | loans exchanged across currencies
eqswap | Equity, commodity and other swaps | 3 | irs | exchanging the return of anything
# Options | the right without the duty
opt | Options: kinds, payoffs and markets | 1 | dbasic | calls and puts, four positions, contract terms
obound | What drives an option's price, and its limits | 2 | opt | six drivers, bounds, intrinsic and time value
parity | Put–call parity | 2 | obound | one equation that ties options, share and bond together
bino | Binomial trees | 2 | parity | pricing by replication, one step at a time
amer | American options and early exercise | 3 | bino | when to stop waiting
bsm | Black–Scholes–Merton | 3 | bino dist | the closed formula and what it assumes
greeks | The Greeks and option hedging | 3 | bsm | delta, gamma, vega, theta, rho
vol | Implied volatility, smile and surface | 3 | bsm greeks | what option prices say about fear
ostrat | Option strategies | 2 | opt | covered calls, spreads, straddles, collars
# Exotic options and volatility | when the path or several prices count
barrier | Digital and barrier options | 3 | bsm | rights that appear or vanish
pathdep | Asian, lookback and other path-dependent options | 3 | bsm | the whole journey counts
multiopt | Options on several assets | 4 | bsm corr | baskets, exchange, quanto, correlation
volprod | Volatility and variance products | 4 | vol | variance swaps, VIX, dispersion
# Credit and packages | derivatives inside products
cds | Credit default swaps | 3 | crisk irs | insurance against default
struct | Structured products | 3 | opt bprice | bond plus options in one wrapper

@ credit | Credit risk | Will the money come back? From one loan to a portfolio, a trading partner and a whole country
# First steps | the three questions of every lender
crisk | Credit risk from the ground up | 1 | anat | probability, loss given default, exposure
loan | Loans and how banks lend | 2 | crisk bank | process, governance, provisions
borrower | Analysing a borrower | 2 | crisk ratio | companies, banks, cities and states
rating | Credit ratings | 2 | crisk | agencies, internal ratings, migration
score | Credit scoring | 2 | rating reg | scorecards, cut-offs, accuracy
# Measuring and pricing | from judgement to number
pd | Default probabilities and hazard rates | 3 | crisk | history, spreads and survival curves
spread | Credit spreads | 3 | pd byield | what a spread pays for, and how it moves
merton | Structural models: Merton and KMV | 3 | pd bsm | shares as an option on the company
cport | Credit portfolios and credit VaR | 4 | pd corr | why defaults come together
# Trading partners | credit risk inside derivatives
cexp | Counterparty exposure | 3 | irs crisk | how much could the partner owe us, and when
cnet | Netting, margin and close-out | 3 | cexp dmkt | making the exposure smaller
cva | CVA, DVA and wrong-way risk | 4 | cexp pd | the price of the partner's default
# Countries, transfers, trouble | beyond a single company
country | Country and sovereign risk | 3 | borrower | when the place itself is the danger
ctrans | Passing on credit risk | 3 | crisk cds abs | guarantees, derivatives, securitisation compared
distress | Distress and restructuring | 3 | borrower | warning signs, bankruptcy, distressed debt

@ fx | Currencies | The one price where both sides are money
# First steps | reading a quote
fxq | Exchange rates: quotes, cross rates, markets | 1 | rate | who trades, how rates are quoted
fxpar | Parities and forward rates | 2 | fxq carry | interest rates, prices and the forward rate
fxreg | Regimes, capital flows and crises | 2 | fxq | fixed, floating and everything between
# Deeper | forecasts, risk and stress
fxmodel | What moves exchange rates | 3 | fxpar fxreg | equilibrium models, carry trade
fxrisk | Managing currency risk | 3 | fxpar ostrat | policy, hedge ratios, instruments
cip | Dollar funding and the lost parity | 4 | fxpar cswap | why a riskless gain remains uncollected

@ real | Real assets | Things you can walk on: property, land, raw materials, infrastructure and ideas
# Property | the largest asset in the world
prop | Property: kinds, leases and cycles | 1 | system | four quadrants, property types, styles
propval | Valuing property | 2 | prop tvm | income, cost and comparison
propfin | Property finance and commercial mortgages | 2 | propval mbs | loans, ratios, CMBS
reit | REITs and listed property | 2 | propval common | FFO, AFFO, NAV
propdev | Land and development as options | 3 | propval bino | the value of waiting
propidx | Property indexes, access and borders | 3 | propval smooth | appraisal and transaction indexes, funds, foreign property
# Nature, networks, ideas | other real assets
comm | Commodities as an investment | 2 | cfut | roll yield, indexes, role in the portfolio
natural | Timber, farmland and natural resources | 2 | prop | assets that grow
infra | Infrastructure | 2 | prop | concessions, PPPs, project finance
ip | Intellectual property, art and producers | 2 | eqval | films, music, patents, paintings

@ alts | Private markets and hedge funds | What happens away from the exchange: funds, fees, private companies and private loans
# First steps | common ground of all alternatives
altb | What alternative investments are | 1 | system | families, features, ways in
fund | Fund structures, terms and fees | 2 | altb | partnerships, waterfall, carried interest
altperf | Measuring private performance: IRR, multiples, PME | 2 | fund ret | why the IRR flatters
smooth | Smoothed returns and appraisal bias | 3 | altperf mstat | the calm that isn't there
liqprem | Illiquidity and its premium | 3 | altb | what waiting should pay
pacing | Commitments, capital calls and cash | 3 | fund altperf | keeping money ready for the call
# Private equity | owning whole companies
pe | Private equity | 1 | altb common | kinds, funds, life cycle, return
vc | Venture and growth capital | 2 | pe | rounds, dilution, term sheets
buyout | Leveraged buyouts | 3 | pe capstr | debt, control and value creation
exit | Exits: sale, IPO, SPAC | 2 | pe issue | how investors get out
direct | Co-investment, direct investing and secondaries | 3 | pe fund | shorter roads to the same companies
perisk | Private equity portfolios and their risk | 4 | pacing smooth | design, diversification, risk without prices
# Private credit | lending without a bank
pcred | Private credit | 2 | loan altb | direct lending, unitranche, covenants
abl | Asset-based and speciality lending | 3 | pcred | the borrowing base
mezz | Mezzanine and hybrid capital | 3 | pcred | between loan and share
# Hedge funds | freedom, leverage and fees
hf | Hedge funds | 1 | altb | what they are, fees, data
hfeq | Equity hedge funds | 3 | hf activeeq | long/short, market neutral, short bias
hfevent | Event-driven funds | 3 | hf ma | mergers, activists, distressed
hfrv | Relative value funds | 3 | hf conv vol | convertibles, volatility, fixed income
hfmacro | Macro and managed futures | 3 | hf cfut | trends and world views
hffund | Funds of funds and liquid alternatives | 3 | hf | bundled access and its price
hfrep | Hedge fund replication | 4 | hf mreg | the same return without the fund
# Digital and special | young or unusual markets
chain | Blockchain and digital assets | 1 | | ledgers, consensus, tokens
crypto | Investing in crypto assets | 3 | chain mpt | value, access, custody, risk
defi | Decentralised finance and tokenisation | 3 | chain | exchange by formula, lending, tokens on real assets
ils | Insurance-linked securities | 3 | insur bprice | catastrophe bonds, longevity, life settlements
# Choosing a manager | trust, but verify
ddproc | Investment due diligence | 2 | hf pe | from the first screen to the decision
ddops | Operational due diligence | 3 | ddproc | follow the cash, check the third party
ddterms | Fund terms and documents | 3 | ddproc fund | what the small print costs
ddfraud | Fraud and red flags | 3 | ddops | Madoff and others: what could have been seen

@ port | Portfolios and investors | Putting the pieces together: theory, allocation, performance and the people behind the money
# Theory | why mixing helps
mpt | Portfolio theory and diversification | 1 | ret mstat | the efficient frontier
capm | CAPM and beta | 2 | mpt | which risk is paid
factor | Factor models and factor investing | 3 | capm mreg | several sources of return
active | The theory of active management | 3 | capm factor | alpha, information ratio, fundamental law
behav | Behavioural finance | 2 | | how people really decide
# From goals to weights | the portfolio process
ips | Portfolio process and policy statement | 1 | mpt | objectives, constraints, documents
cme | Capital market expectations | 3 | cycle factor | what can we expect from markets
alloc | Asset allocation | 2 | ips cme | the decision that matters most
optim | Optimisation and Black–Litterman | 4 | alloc multi | when the optimiser disappoints
riskbud | Risk budgets and risk parity | 3 | alloc vardec | allocating risk instead of money
altalloc | Alternatives in the allocation | 3 | alloc altb smooth | illiquid assets among liquid ones
tpa | Total portfolio approach and the CIO | 4 | alloc | one portfolio instead of buckets
rebal | Rebalancing and tactical shifts | 3 | alloc | when to return, when to deviate
tcost | Trading and transaction costs | 3 | trade | implementation shortfall and algorithms
# Results | was it skill?
perf | Performance measures | 2 | ret capm | Sharpe, Treynor, Jensen, information ratio
attrib | Attribution and benchmarks | 3 | perf index | where the return came from
manager | Selecting managers | 3 | perf | skill, luck and fees
gips | GIPS: presenting performance honestly | 2 | perf | composites, calculation, verification
# Institutions | portfolios with a purpose
inst | Institutional investors | 2 | ips | types, goals, governance
pension | Pension funds | 3 | inst ldi | DB, DC, promises for life
endow | Endowments and foundations | 3 | inst altalloc | spending forever
swf | Sovereign wealth funds | 3 | inst | the savings of nations
# Private wealth | one family at a time
client | Private clients and advice | 2 | ips behav | stages of life, risk profile, industry
wplan | Goals, human capital and retirement | 3 | client tvm | how much is enough
wtax | Taxes in the portfolio | 3 | client | what is left after tax
wrisk | Personal risks and insurance | 3 | client insur | death, long life, illness, inflation
conc | Concentrated positions and business owners | 3 | client ostrat | when all is in one share
transfer | Passing on wealth | 3 | client | gifts, wills, trusts, philanthropy
family | Family wealth and family offices | 3 | client | governance over generations

@ risk | Risk management | Seeing, measuring, limiting and surviving risk of every kind
# First steps | thinking about risk
rbasic | Risk and the risk process | 1 | | what risk is, kinds, expected and unexpected loss
rgov | Risk appetite, governance and hedging policy | 2 | rbasic | who decides how much
erm | Enterprise risk management and risk data | 3 | rgov | the whole instead of silos
disaster | Financial disasters | 2 | rbasic | what famous failures have in common
gfc | The financial crisis of 2007 to 2009 | 3 | subprime spiral | boom, run, answer
# Market risk | what prices can do to us
var | Risk measures: volatility, VaR, expected shortfall | 2 | mstat | one number for the bad days
varcalc | Calculating VaR | 3 | var | parametric, historical, Monte Carlo
nonparam | Better historical simulation | 3 | varcalc | weights, bootstrap, filters
evt | Extreme value theory | 4 | var dist | the statistics of the worst days
backtest | Checking VaR models | 3 | varcalc | exceptions, traffic lights, PIT
mapping | Mapping positions to risk factors | 3 | varcalc | from thousands of positions to a few drivers
vardec | Splitting portfolio risk | 3 | varcalc | marginal, component, incremental
volest | Estimating volatility: EWMA and GARCH | 3 | mstat ts | risk changes every day
corr | Correlation risk | 3 | mstat | together when it hurts
copula | Copulas and joint defaults | 4 | corr dist | dependence without the margins
stress | Stress tests and scenarios | 3 | var | what if
frtb | Trading book rules | 4 | varcalc basel | market risk capital from Basel 1996 to FRTB
# Liquidity and systems | when everyone wants out
liqrisk | Liquidity risk | 2 | rbasic | selling and funding
spiral | Leverage, spirals and systemic risk | 3 | liqrisk repo | how one failure spreads
liqfund | Liquidity of investment funds | 3 | liqrisk | redemptions, swing pricing
# Operational and model risk | people, processes, machines
op | Operational risk | 2 | rbasic | categories, frameworks, resilience
opmeas | Identifying and measuring operational risk | 3 | op | loss data, self-assessment, indicators
opmit | Mitigating and reporting operational risk | 3 | op | controls, transfer, reports
cyber | Cyber risk and digital resilience | 3 | op | attacks, tests, quantum threat
third | Outsourcing and third parties | 3 | op | when others do the work
aml | Money laundering and financial crime | 3 | op | customers, monitoring, fraud
conduct | Investor protection and conduct | 3 | op | MiFID, Dodd–Frank and what goes wrong
model | Model risk | 3 | op | development, validation, governance
# New risks | what is changing now
ai | Artificial intelligence in finance | 3 | ml | uses, herding, supervision
nonbank | Non-banks and private credit as a system risk | 3 | pcred spiral | banking without banks

@ banks | Banks, insurers and their rules | Institutions that live from risk, and the capital and liquidity they must hold
# Institutions | how they earn and how they fail
bank | Banks | 1 | money | balance sheet, business, risks
insur | Insurance companies | 2 | rbasic | premiums, reserves, moral hazard
funds | Funds and fund management | 1 | system | mutual funds, ETFs, hedge funds
dealer | Dealer banks and how they fail | 4 | bank repo | five exits at once
# The bank's daily work | funding, investing, pricing
deposit | Deposits and other funding | 2 | bank | what money costs a bank
alm | Interest rate risk of a bank | 3 | bank dur | repricing gap, duration gap
binv | The bank's investment portfolio | 3 | bank bport | maturity strategies
ltp | Liquidity transfer pricing | 4 | deposit | an internal price for time
# Managing liquidity | enough cash on every day
liqman | Liquidity needs, reserves and monitoring | 3 | liqrisk bank | cash-flow ladders and reserves
intraday | Intraday liquidity | 3 | liqman | payments within one day
ewi | Early warning and liquidity reports | 3 | liqman | seeing trouble in time
lstress | Liquidity stress tests and contingency plans | 4 | liqman stress | surviving thirty days
# Capital and rules | Basel and beyond
basel | Basel I and II | 2 | bank crisk | capital for risk
basel3 | Basel III: capital, leverage, liquidity ratios | 3 | basel | after the crisis
baselfin | The final Basel reforms | 4 | basel3 | output floor and new standard methods
opcap | Capital for operational risk | 3 | op basel | from AMA to one standard
ecap | Economic capital and RAROC | 4 | cport vardec | capital by one's own measure
capplan | Capital planning and bank stress tests | 4 | ecap stress | enough capital in a bad year
fundreg | Regulation of funds and markets | 3 | funds | AIFMD, UCITS, SEC, Asia

@ company | Companies and their accounts | How a firm is run, financed and described in numbers | -;Kinds and rules;Calculation;Effect on ratios and value;Warning signs;Limits and remedies;Use in the analysis;-
# Running and financing a company | decisions of managers
forms | Legal forms and business models | 1 | | who owns, who is liable, how money is earned
corpgov | Corporate governance | 1 | forms | owners, managers, lenders
wc | Working capital and liquidity | 2 | forms | the cash cycle
capex | Investment decisions | 2 | tvm | NPV, IRR, ROIC, real options
capstr | Capital structure | 2 | capex | debt or equity
wacc | Cost of capital | 3 | capstr capm | what investors demand
ma | Mergers and restructuring | 3 | fcf wacc | buying, selling, splitting
# The statements | four pictures of one company
fsa | How the statements fit together | 1 | | accruals, rules, auditors
income | Income statement | 1 | fsa | revenue, expenses, earnings per share
balance | Balance sheet | 1 | fsa | what is owned and owed
cash | Cash flow statement | 2 | income balance | where the money really went
# Items in depth | where analysts find surprises
inv | Inventories | 2 | income | FIFO, LIFO, write-downs
longl | Long-lived assets | 2 | balance | capitalising, depreciation, impairment
liab | Leases and long-term liabilities | 2 | balance | bonds, leases, provisions
benefit | Pensions and share-based pay | 3 | liab | promises to employees
tax | Income taxes | 3 | income | deferred taxes
interco | Investments in other companies | 3 | balance | from a few shares to control
multinat | Multinational companies | 3 | balance fxq | translation of currencies
fininst | Analysing banks and insurers | 3 | balance bank | CAMELS and combined ratios
# Judging a company | the analyst's craft
ratio | Ratios and DuPont | 2 | income balance cash | what numbers say about each other
quality | Quality of reports and earnings | 3 | ratio | can we believe it
fmodel | Financial statement models | 3 | ratio | building a forecast
integ | Putting the analysis together | 4 | fmodel quality | cases from start to finish

@ econ | The economy | The weather for all investments: firms, cycles, policy, trade and politics | -;Actors and tools;Mechanism;Measuring;Limits and risks;Policy response;For investors;-
# Firms and output | where growth comes from
firms | Firms and market structures | 1 | | from competition to monopoly
macro | Saving, investment and external balance | 2 | | why investment equals saving, and what an open economy changes
cycle | Business cycles | 1 | | booms, busts, indicators
growth | Economic growth | 2 | cycle | capital, labour, productivity
# Policy | those who try to steer
fiscal | Fiscal policy and public debt | 2 | cycle | taxes, spending, debt dynamics
monet | Monetary policy | 2 | money cycle | how a rate decision reaches prices
regul | Economics of regulation | 2 | firms | why rules exist and what they cost
# The world | beyond borders
tradeint | International trade | 2 | macro | why trade pays and who loses
geo | Geopolitics | 2 | tradeint | power, tools, risk
# The economy and prices | from data to markets
macromkt | The economy and asset prices | 3 | cycle monet | real rates, premiums, shares, property

@ quant | Quantitative toolbox | Statistics, regression, simulation and machine learning, in the order in which they build on each other | Idea;Building blocks;Method and calculation;Reading the result;Traps and limits;Testing and remedies;Use in finance;-
# Uncertainty in numbers | describing what we don't know
prob | Probability and Bayes | 1 | | what a 30% chance means
dist | Random variables and distributions | 2 | prob | which shape uncertainty takes
mstat | Describing data: mean, risk, shape | 1 | ret | moments, correlation, fat tails
multi | Several variables together | 2 | dist mstat | covariance, portfolios, safety first
stable | Stable distributions and heavy tails | 4 | dist | when the variance is infinite
# From sample to conclusion | how sure can we be
samp | Sampling and estimation | 2 | dist | standard error, central limit theorem
test | Hypothesis testing | 2 | samp | two errors, one decision
indep | Tests of independence | 2 | test | correlation, ranks, tables
manytest | Many tests, p-hacking and illusions | 3 | test | finding patterns that aren't there
boot | Bootstrap | 3 | samp | the sample teaches itself
# Regression and causality | why, not only what
reg | Simple regression | 2 | test | one line, one slope
mreg | Multiple regression | 3 | reg | several causes at once
diag | Regression diagnostics | 3 | mreg | when the assumptions fail
modsel | Choosing a model: AIC, BIC, lasso | 4 | diag | fit against simplicity
causal | Causality and experiments | 3 | reg | from together to because
panel | Panel data | 3 | mreg | many units over time
# Time | when order matters
ts | Stationary time series | 3 | reg | AR, MA, ARMA
nonstat | Trends, unit roots and cointegration | 3 | ts | walks that never return
lead | Granger causality and connectedness | 4 | ts | who moves first, who moves whom
# Computing | when there is no formula
sim | Monte Carlo simulation | 2 | dist | thousands of possible futures
stoch | Martingales, Brownian motion and Itô | 4 | dist bino | the mathematics behind option pricing
numer | Numerical methods for pricing | 4 | stoch bsm | finite differences, variance reduction
# Learning from data | machines that find patterns
ml | Machine learning: the basics | 2 | reg | training, testing, overfitting
super | Supervised learning | 3 | ml | trees, forests, neighbours, support vectors
unsup | Unsupervised learning and PCA | 3 | ml multi | order without a teacher
neural | Neural networks and reinforcement learning | 4 | super | learning layer by layer
text | Big data, text and language models | 3 | ml | from words to numbers
btest | Backtesting strategies | 3 | sim | testing an idea on the past
rmt | Random matrices and noisy covariances | 4 | unsup multi | how much of a correlation is noise
quantum | Quantum computing for investors | 4 | sim | what it may change, and when

@ ethics | Ethics and responsibility | Trust is the raw material of finance | Why;The rules;How to decide;Reading a case;Typical violations;What to do instead;Use;-
# Foundations | before any rule
trust | Ethics and trust | 1 | | why finance needs more than laws
code | The CFA Code and Standards | 1 | trust | overview and enforcement
principles | CAIA principles and GARP code | 1 | trust | the other professional codes
# Standard by standard | seven groups of duties
s1 | Standard I: Professionalism | 2 | code | law, independence, honesty, competence
s2 | Standard II: Integrity of capital markets | 2 | code | inside information, manipulation
s3 | Standard III: Duties to clients | 2 | code | loyalty, fairness, suitability
s4 | Standard IV: Duties to employers | 2 | code | loyalty, extra pay, supervision
s5 | Standard V: Analysis and recommendations | 2 | code | reasonable basis, communication, records
s6 | Standard VI: Conflicts of interest | 2 | code | disclose, order, referral fees
s7 | Standard VII: Members and candidates | 2 | code | conduct and use of the title
# Applying it | firms, cases, society
amc | Codes for asset managers | 3 | s3 | duties of the whole firm
cases | Case practice | 3 | s1 s3 s6 | reading and answering vignettes
esg | ESG and sustainable investing | 2 | corpgov | materiality, ratings, climate, impact
`);
