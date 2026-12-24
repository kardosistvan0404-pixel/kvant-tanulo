/* Likviditási és mérlegkezelés: bankok, biztosítók, betétek, repo, transzferár, kamatkockázat a bankban, alapok likviditása. */
KT.theory('lq', {
  sym: [
    ['NII', 'Net interest income', 'Interest received minus interest paid.'],
    ['NIM', 'Net interest margin', 'Net interest income divided by interest-earning assets.'],
    ['LCR', 'Liquidity coverage ratio', 'Liquid assets divided by net outflows of 30 days in stress.'],
    ['NSFR', 'Net stable funding ratio', 'Available stable funding divided by required stable funding.'],
  ],
  mods: {
    banks: {
      t: 'What a bank does, and why it is fragile', d: 'maturity transformation, balance sheet, risks, investment banking, deposit insurance, moral hazard, capital, originate to distribute',
      x: String.raw`
A bank takes money that can be withdrawn at any time and lends it for years. This **maturity transformation** is useful: savers want access, builders want time. It also makes every bank fragile: if all want their money at once, no bank can pay, however sound (Diamond and Dybvig).

## Balance sheet in simple form
| Assets | Liabilities |
|---|---|
| Cash, reserves 8 | Deposits 65 |
| Securities 20 | Wholesale funding, bonds 25 |
| Loans 68 | Subordinated debt 2 |
| Other 4 | Equity 8 |
Income: net interest + fees + trading − credit losses − costs. With assets of 100 and equity of 8 a return on assets of 1% becomes 12.5% on equity; and a loss of 8% on assets is the end.

## Kinds
Commercial (retail, wholesale), investment, universal, private, central, savings and cooperative banks. **Banking book** (hold loans) and **trading book** (trade).

## Main risks
Credit (largest), market (rates above all), operational, liquidity. Capital must be able to absorb unexpected losses; see Basel.
!! Example: reading a small bank
Interest income 5.2, expense 2.1, fees 1.4, costs 2.9, provisions 0.5, tax 25% on 1.1: profit 0.83; ROE $0.83/8=10.4\%$; $NIM=\frac{3.1}{88}=3.5\%$; cost–income ratio $\frac{2.9}{4.5}=64\%$. If loan losses rise from 0.7% to 3% of loans (2.0): loss of 0.4.
!!

## Deposit insurance
Guarantees 100,000 euros or 250,000 dollars per customer and bank. Prevents runs, but creates **moral hazard**: depositors no longer look, banks can take risks at others' expense. Remedies: risk-based premiums, capital, supervision. 2023 showed: *uninsured* deposits run as in the past, only faster.

## Investment banking
Raising capital: **private placement**, public offer: **best efforts** or **firm commitment**; IPO, Dutch auction.
!! Example: firm commitment
The bank guarantees 40 per share for 5 million shares and sells at 42: +10 million; if only 38 is achieved: −10 million. Best efforts: fee of 1.5 per share without risk. With probability 80/20 the first gives an expected 6, the second 7.5: guaranteeing must be paid better, or does it bring other business?
!!
Dutch auction :: Bids sorted by price; the price at which all shares are placed applies to all.
Advice on mergers, trading, research: **conflicts of interest**: secret knowledge of clients, praise for issuers, sale of securities to one's own funds. **Chinese walls** separate.

## From holding to distributing
**Originate to distribute:** loans are bundled and sold. Advantage: capital is free, risk spread. Disadvantage: whoever sells does not check so carefully (see subprime).
**Regulation in one line:** capital against losses, liquidity against runs, resolution plans against rescue by the state, supervision against oneself.

**Bank and other intermediaries compared:** funds pass risks on to investors; insurers bear predictable, uncorrelated ones; banks create *money*: a loan produces a deposit; limits are capital, demand and central bank rates, not savings.
` },
    insurance: {
      t: 'Insurance companies and pension plans', d: 'mortality table, premiums, life products, property and casualty ratios, reinsurance, moral hazard, adverse selection, pensions, regulation',
      x: String.raw`
An insurer sells certainty. It can do so, because the losses of many independent people are predictable, although nobody knows whose house will burn: **law of large numbers**.

## Life insurance
**Mortality table:** probability $q_x$ of dying within a year at age $x$, probability of surviving, life expectancy.
Probability that a person of 70 dies in the second year: $(1-q_{70})\,q_{71}$.
!! Example: break-even premium
Woman of 70, two-year term policy for 100,000. $q_{70}=1.6\%$, $q_{71}=1.8\%$; interest 3% a year; deaths in the middle of the year.
1. Expected payouts: $1{,}600$ (at 0.5) and $0.984\cdot0.018\cdot100{,}000=1{,}771$ (at 1.5). Present value $\frac{1{,}600}{1.03^{0.5}}+\frac{1{,}771}{1.03^{1.5}}=1{,}576.5+1{,}694.3=3{,}270.8$.
2. Premium $X$ at the beginning of each year, the second only if alive: $X\left(1+\frac{0.984}{1.03}\right)=1.9553X$.
3. $X=1{,}673$. Plus costs, risk and profit.
!!
Products: term; whole life; variable and universal; endowment; annuity; group.
**Longevity risk** (people live longer) hurts annuities, helps life insurance; **mortality risk** the reverse: a natural hedge. Longevity swaps and bonds pass it on.

## Property and casualty
| Ratio | Meaning |
|---|---|
| Loss ratio | claims ÷ earned premiums |
| Expense ratio | acquisition, administration ÷ premiums |
| **Combined ratio** | sum; below 100% = profit from insurance |
| Operating ratio | combined + dividends − investment income |
Example: $64+31=95\%$; dividends 1%, investment income 4%: 92%.
**Catastrophes** are not independent: a storm hits thousands at once: reinsurance (quota share, **excess of loss**: "40 above 10"), catastrophe bonds.
!! Example: layers
Losses above 20 up to 80 million reinsured at 75%: storm of 70 million: reinsurer $0.75\cdot50=37.5$; own $20+12.5=32.5$.
!!

## Two hidden enemies
Moral hazard :: Behaviour changes *after* the contract: less careful. Remedies: deductible, co-insurance, limits.
Adverse selection :: *Before* the contract: bad risks are more willing to buy. Remedies: examination, questions, price by risk class, compulsory insurance.

**Risks of insurers:** reserves too low, investments (credit, market, liquidity), operational. **Regulation:** Solvency II (99.5% VaR over a year; SCR, MCR; three pillars), USA by states (RBC), guarantee funds afterwards. Health insurance: premiums can rise with costs.

## Pension plans
**DB:** benefit promised. Obligations discounted with bond yields; many plans in deficit when rates are low and life is long.
!! Example: is a plan sustainable?
40 years of work, constant real salary, pension 70% of salary for 20 years, real return 0%. Needed: $0.7\cdot20=14$ salaries; contribution $14/40=35\%$ of salary. With a real return of 2%: value at retirement $0.7\cdot16.35=11.4$; contributions grow to $60.4\,c$: $c=18.9\%$. Anyone promising 70% for 10% is counting on markets, inflation, or the next generation.
!!
**DC:** contribution fixed, result open. Risk transferred to the employee.
` },
    liqrisk: {
      t: 'Liquidity risk: trading and funding', d: 'bid–offer spread, cost of liquidation, market impact, optimal sale, funding sources, spirals, black holes, regulation, leverage',
      x: String.raw`
"Liquidity is like oxygen: noticed only when missing." Two kinds: **trading liquidity** (can I sell without moving the price?) and **funding liquidity** (can I pay?).

## Trading liquidity
$$\text{relative spread }s=\frac{\text{offer}-\text{bid}}{\text{mid}}$$
Cost of liquidating several positions:
$$\text{normal: }\sum\tfrac12s_i\alpha_i\qquad\text{stressed: }\sum\tfrac12(\mu_i+\lambda\sigma_i)\alpha_i$$
$\alpha_i$ mid value, $\lambda$: how many standard deviations.
!! Example
8 million with spread 0.4% (σ 0.6%), 5 million with 1.0% (σ 1.5%). Normal $16{,}000+25{,}000=41{,}000$. At 99% ($\lambda=2.33$): $8\text{m}\cdot0.9\%+5\text{m}\cdot2.25\%=72{,}000+112{,}000=184{,}000$: more than four times.
!!
**Endogenous:** large quantities worsen the price. *Market depth, tightness, resilience, immediacy.*
**Selling over time:** quick = spread and impact; slow = price risk:
$$\min\ \lambda\sqrt{\sum_{i=1}^{n}\sigma^2x_i^2}+\sum\tfrac12\,q_i\,s(q_i)$$
$x_i$ rest after day $i$, $q_i$ sold on day $i$. Result: sell more at the beginning (front-loaded).
**Causes of illiquidity:** little information, few market makers, one-sided opinion, regulation, slow settlement.

## Funding liquidity
Sources: liquid assets, ability to sell others, wholesale borrowing, deposits, securitisation, central bank. **Solvent but illiquid:** Northern Rock; the difference is seldom clear at the time.
Danger signs: short terms, few lenders, currency mismatch, reliance on securitisation, margin clauses upon downgrade.

## Spirals
Brunnermeier and Pedersen: losses → margin calls, higher haircuts → forced sales → lower prices → losses. *Loss spiral* and *margin spiral* reinforce each other.
$$\text{maximum leverage}=\frac{1}{\text{haircut}}$$
!! Example
Haircut 5%: leverage 20. Rises to 10%: leverage 10: half of all positions must be sold, without a cent of loss having occurred.
!!
**Black hole:** all want to sell, because everybody uses similar rules (portfolio insurance 1987, similar VaR limits, similar models). Positive feedback traders buy when prices rise, negative ones the reverse. Diversity of participants is the best protection: long-term investors without leverage.
**Liquidity and leverage cycle:** good times: low volatility → low haircuts → leverage up → prices up. Regulation loosens in good times and tightens in bad ones: *procyclical*.

## Four faces in detail
Transaction liquidity, funding liquidity, **balance sheet risk** (maturity mismatch, rollover), **systemic risk**. Structured vehicles, money market funds (Reserve Primary fell below 1 dollar in September 2008), hedge funds with weekly redemption: each promises more liquidity than its assets have.
**Economic leverage** also in derivatives and short positions: gross ÷ equity shows what the balance sheet hides. $r_E=L\,r_A-(L-1)r_D$: with $r_A=5\%$, $r_D=4\%$, $L=10$: 14%; $r_A=3\%$: −6%.
**LCR and NSFR** see Basel. Liquidity cannot be replaced by capital: capital absorbs losses, liquidity buys time.
` },
    manage: {
      t: 'Managing liquidity in a bank', d: 'net liquidity position, estimating needs, reserves, strategies, early warning indicators, cash-flow ladder, term structure of liquidity, options',
      x: String.raw`
## Demand and supply
$$L_t=\text{deposits in}+\text{fees}+\text{repayments}+\text{asset sales}+\text{borrowing}-\text{withdrawals}-\text{new loans}-\text{repayments of debt}-\text{costs}-\text{dividends}$$
Negative: **deficit**: where from, how quickly, at what cost? Positive: where to invest? Seldom zero. Trade-off: *liquidity costs return*.

## Three strategies
Asset liquidity (storage) :: Hold saleable assets: safe, lower return.
Borrowed liquidity (purchase) :: Raise money when needed: cheap in good times, unavailable in bad ones.
Balanced :: Expected needs from assets, surprises by credit lines.

## How much will we need? Four methods
**Sources and uses:** forecast growth of loans and deposits (trend + season + cycle). Need = Δ loans + reserve − Δ deposits.
**Structure of funds:** divide deposits by probability of withdrawal:
!! Example
Hot 50 (95% reserve), vulnerable 120 (30%), stable 300 (15%), after 3% compulsory reserves; possible new loans 25 (100%).
$0.95\cdot48.5+0.30\cdot116.4+0.15\cdot291+25=46.1+34.9+43.7+25=149.7$.
With probabilities: worst case −40 (20%), normal +15 (60%), best +60 (20%): expected $+13$; plan for the worst nevertheless.
!!
**Indicators:** liquid assets, loans/deposits, hot money, core deposits, unused lines (compared with peers). **Market signals:** confidence of the public, share price, risk premium on own certificates, losses on sales, use of the central bank: the most honest measure.

## Reserves
Central banks may require minimum reserves on transaction accounts (USA: 0% since 2020; euro area 1%). Average over a maintenance period: today below, tomorrow above. Sources: money market, repo, sale, central bank facility; choice by urgency, term, access, rate expectations.

## Early warning indicators
Good ones: forward-looking, few, linked with action, with traffic lights. *Internal:* growth with volatile funding, concentration, shorter terms, deposits declining, limit breaches, LCR falling. *Market:* CDS, share price, spreads on own bonds, lenders shorten terms, rejected trades, rumours. **Escalation:** amber → who calls whom within how many hours?

## Looking ahead: the term structure
Cash flows are certain or not, in amount and time: *deterministic* (bond coupon), *stochastic*: dependent on credit, rates, **behaviour** (withdrawal, use of credit line, early repayment).
**Liquidity options:** the right of others to demand cash: lines, deposits, puttable bonds. Not exercised for market rate reasons only.
**Term structure of expected cumulative cash flows** + **counterbalancing capacity (CBC)** = **term structure of expected liquidity (TSL)**: must be positive at each date.
!! Example
| | 1 week | 1 month | 3 months |
|---|---|---|---|
| Expected cumulative flow | −15 | −40 | −70 |
| CBC (cash 20, bonds after haircut, 45) | 20 | 60 | 65 |
| TSL | +5 | +20 | **−5** |
In three months a gap: extend funding now, not in twelve weeks.
!!
**Cash flow at risk:** quantile of the simulated flow at every date (*positive* and *negative* bands), similar to VaR. Term structure of available assets: consider haircuts, encumbrance (already pledged?), time until sold.
` },
    stress: {
      t: 'Liquidity stress tests, reporting and contingency plans', d: 'types and horizons, outflow assumptions, buffer, survival period, reports, contingency funding plan, roles, tests, intraday',
      x: String.raw`
The liquidity ratio of regulators is *one* scenario. A bank needs its own, because its customers, currencies and products differ.

## Scenarios
Idiosyncratic :: Only we are affected: rumour, downgrade.
Market-wide :: Nobody lends.
Combined :: Both: the decisive one. Horizons: a day, a week, 30 days, 90 days, one year.
**Assumptions:**
| Item | Outflow in 30 days (guide) |
|---|---|
| Insured retail deposits | 3 to 5% |
| Uninsured or online | 10 to 25% (SVB: 85% intended in two days) |
| Operating deposits of companies | 25% |
| Other companies | 40% |
| Banks | 100% |
| Secured with government bonds | 0% |
| Secured with other assets | 25 to 100% |
| Undrawn credit lines | 10 to 40% |
| Collateral after downgrade by 3 notches | 100% |
Inflows cautiously: 50% of loan repayments (customers want to be kept).

**Result:** cumulative net outflow against buffer: **survival period** in days.
!! Example
Buffer after haircuts 120. Outflows: day 1 to 5: 9 a day; 6 to 10: 7; then 4. After 5 days 45; 10 days 80; the remaining 40 last 10 more: **20 days**. The appetite requires 30: raise the buffer by 40, or reduce uninsured deposits by a corresponding amount.
!!
**The buffer:** unencumbered, free to use, in the right *place and currency*, tested by actually selling a part regularly. Who pays for it? See transfer pricing.

## Reports
Daily: cash position, LCR forecast, large outflows, indicators. Weekly: funding by source and term, concentration. Monthly for the board: stress results, trends, comparison with appetite, comments.
Reading a report: What has changed? Which currency is worst? What does the average hide (a bank is well supplied in euros and short in dollars)? Good practice: one page, definitions constant, the assumption next to the number.

## Contingency funding plan (CFP)
**Written before the crisis**, because during it nobody has time to think.
1. **Stages** with triggers: watch, stressed, severe. 2. **Crisis team**: treasurer, CRO, CFO, communication, legal; contact lists. 3. **Measures** ranked: amount, time, cost, signal.
| Measure | Amount | Time | Signal |
|---|---|---|---|
| Sell government bonds | 40 | 1 day | none |
| Repo with other bonds | 25 | 1 to 3 days | small |
| Slow down lending | 10 a month | weeks | customers notice |
| Central bank facility | 50 | same day *if prepared* | stigma |
| Sell a subsidiary | 60 | months | strong |
4. **Communication**: customers, supervisor, rating agencies, media, staff. 5. Tests: walk-through, simulation; lines tested with real drawing. 6. Yearly revision.
Link with recovery plan (capital too) and resolution plan.

## Intraday
Payments worth several times the balance sheet pass through every day; in **real-time gross settlement** one needs money in the morning that arrives in the afternoon.
Sources :: Opening balance, incoming payments, intraday credit of the central bank against collateral, money market.
Uses :: Outgoing payments, settlement systems (CLS), clearing houses, correspondent customers.
Measures: maximum daily usage, available liquidity at the start, time-specific obligations, payments per hour, usage of customer lines, share of large counterparties.
!! Example
Start 30; until 11:00 outgoing 85, incoming 40: −15 → usage of the central bank line at least 15; peak usage at 14:00: −32. Limit 50: 64% used. If the largest counterparty (12) is late: 44: warning level.
!!
Management: queue payments, prioritise, do not hoard: if everybody waits, the system stands still (*gridlock*).
` },
    funding: {
      t: 'Deposits and other funding', d: 'kinds of deposits, pricing methods, deposit insurance, nondeposit sources, funds gap, effective cost, choice, overdraft',
      x: String.raw`
## Deposits
| Kind | Features |
|---|---|
| Transaction (current) | payment, low interest, high cost of handling |
| Savings | withdrawable, moderate interest |
| Money market account | higher interest, few transfers |
| Time deposits, certificates (CDs) | fixed term, penalty; large ones negotiable |
| Retirement accounts | long, stable |
**Core deposits:** small, loyal, cheap: the most valuable raw material of a bank. **Brokered, online:** quickly here and quickly gone. **Deposit beta** = change in deposit rate ÷ change in market rate: 0.2 to 0.4 for retail, near 1 for large companies.

## What should a deposit cost?
**Cost plus:** unit price = operating cost + overhead + profit margin. Example: $4.0+1.5+0.5=6$ a month per account.
**Marginal cost:** not the average rate counts, but the *additional* cost:
$$\text{marginal cost rate}=\frac{\Delta\text{ total interest cost}}{\Delta\text{ deposits}}$$
!! Example
| Rate | Deposits | Cost | Marginal | Return on use |
|---|---|---|---|---|
| 2.0% | 100 | 2.00 | 2.0% | 5% |
| 2.5% | 160 | 4.00 | 3.3% | 5% |
| 3.0% | 210 | 6.30 | 4.6% | 5% |
| 3.5% | 240 | 8.40 | 7.0% | 5% |
Stop at 3.0%: average cost there is only 3%, yet the next step costs 7% for each new euro, because *all old customers* also receive the higher rate. Profit: 3.0; 4.0; 4.2; 3.6.
!!
**Conditional pricing:** free from a minimum balance. **Relationship pricing:** total of all products. Price is one factor; location, service, app, trust often matter more.
**Truth in savings:** annual percentage yield $=\left(1+\frac{\text{interest}}{\text{balance}}\right)^{365/\text{days}}-1$.
**Deposit insurance:** premium by risk, on total liabilities; brings confidence and moral hazard. *Overdraft*: expensive short-term credit, regulated: consent, reasonable fee. **Unbanked** people: basic accounts.

## Beyond deposits
| Source | Term | Remark |
|---|---|---|
| Interbank, federal funds | overnight | quick, disappears first |
| Repo | overnight to months | secured |
| Central bank | overnight | penalty rate, stigma |
| Development banks, FHLB | up to 20 years | against mortgages |
| Large CDs | 7 days to a year | negotiable: domestic, euro, yankee, thrift |
| Eurocurrency | to 6 months | |
| Commercial paper | to 270 days | via holding |
| Long-term: bonds, covered bonds, subordinated | years | stable, expensive |

**Funds gap** = planned loans and investments − expected deposits + reserve. $150+75+100\ (\text{drawings})-265=60$ → raise 60 plus safety.
**Effective cost:**
$$\frac{\text{market rate}+\text{non-interest cost}+\text{insurance}}{1-\text{share not available}}$$
4.0% + 0.25% + 0.10%, of which 2% tied up: 4.44%.
**Overall cost:** *historical average*; *pooled funds* (of new money): interest + costs ÷ usable amount.
**Choice** by five factors: relative cost, risk (volatility, access), length of need, size of the bank, regulation. Diversify over sources, terms, markets, and stay present in each market *also when not needed*.
` },
    ltp: {
      t: 'Liquidity transfer pricing', d: 'why, zero-cost, average, matched maturity marginal cost, contingent liquidity, governance, examples',
      x: String.raw`
Inside a bank branches collect deposits and others lend. The treasury stands between and settles with an internal price: **funds transfer pricing**. If liquidity costs nothing in it, everybody consumes too much: like a buffet with a fixed price.

## Before 2008: two mistakes
**Zero cost:** liquidity considered free; transfer price = swap rate. Traders bought illiquid long assets financed short, showed profits (and received bonuses), although the bank bore the liquidity risk.
**Pooled average cost:** one average rate for all terms. Long loans pay too little, short ones too much; long-term savers receive too little: precisely the wrong incentives.
!! Example: how the average misleads
Spreads over swap: 1 year 0.2%, 5 years 1.0%; average 0.6%. A five-year loan with a margin of 0.9%: average method: profit 0.3%; true: loss 0.1%. A one-year loan with 0.5%: rejected although it would bring 0.3%.
!!

## Better: matched maturity, marginal cost
Each asset is charged with the bank's **current** funding spread for its (expected) term; each deposit is credited with it.
$$\text{transfer price}=\text{swap rate}(T)+\text{term liquidity premium}(T)$$
Curve from the bank's own issues, converted to floating. Amortising loans: several tranches; use *behavioural* instead of contractual terms: current accounts stay for years, mortgages are repaid early.
!! Example: a loan and a deposit
Loan 5 years, 100, customer rate 6.0%. Swap 3.2%, liquidity premium 1.0%: transfer price 4.2%. Lending margin 1.8%; minus expected loss 0.5, costs 0.6, capital 0.4: 0.3 remain.
Deposit: customer receives 1.0%, behaves like 2 years: swap 3.0 + 0.4 = 3.4 credited: margin 2.4 before costs of 1.6.
Treasury: earns or bears the remaining difference of terms (maturity transformation), as its own decision with limits.
!!

## Contingent liquidity
Credit lines, collateral clauses, withdrawals: nobody needs the money *now*, but perhaps in a crisis. For this the bank holds a buffer, which earns less than it costs (**negative carry**). These costs must be charged to those who cause them:
$$\text{charge}=\text{limit unused}\cdot\text{expected drawing in stress}\cdot\text{cost of the buffer}$$
!! Example
Line 50, drawn 20, unused 30; stress drawing 40%: buffer 12. Buffer earns 0.6% less than its funding: 72,000 a year = 0.24% on the unused line. If the commitment fee is 0.2%, the line loses money before any credit risk.
!!

## Governance
Policy approved by the board; treasury as centre, *not a profit centre* at others' expense; applied to **all** units, also trading (term by holding period, not "overnight because it can be sold": haircuts, stale positions); rates updated at least monthly, independently checked; same data for steering, bonus, and accounting; no exceptions for "strategic" clients without showing the subsidy.
**Trading book:** charge by liquidity of the asset: haircut part financed long, the rest at repo cost.
**Benefits:** loans correctly priced, deposit-gathering rewarded, balance sheet shorter in illiquid items, stable funding. Also link with LCR/NSFR costs.
` },
    alm: {
      t: 'Interest rate risk in the bank', d: 'repricing gap, net interest margin, cumulative gap, duration gap, leverage adjustment, examples, limits, options, investment portfolio',
      x: String.raw`
If interest rates change, two things move: **income** (what comes in and goes out this year) and **value** (what assets and liabilities are worth). Both views are needed.

## Income: the repricing gap
$$IS\,Gap=\text{rate-sensitive assets}-\text{rate-sensitive liabilities}$$
$$\Delta NII=\text{Gap}\cdot\Delta r$$
Positive gap (asset-sensitive): rising rates help. Negative: they hurt.
!! Example
Next 12 months repricing: assets 350, liabilities 420: gap −70. Rates +2%: $\Delta NII=-1.4$. With interest-earning assets 900 and NII 31.5: margin falls from 3.50% to 3.34%.
Refinement by **time buckets**: 0 to 3 months gap −120, 3 to 12 months +50. An increase tomorrow costs over the entire year $-120\cdot2\%\cdot\frac{10.5}{12}+50\cdot2\%\cdot\frac{4.5}{12}=-2.1+0.375=-1.7$.
!!
**Interest sensitivity ratio** = assets ÷ liabilities. **Weighted gap:** not every rate moves equally: savings rate moves by 30% of the market rate (beta): $\text{weighted}=\sum\beta_iA_i-\sum\beta_jL_j$: a bank that is liability-sensitive by contract is often asset-sensitive in truth.
**Weaknesses:** choice of period, basis risk (prime versus interbank), options of customers, no view of value.

$$NIM=\frac{\text{interest income}-\text{interest expense}}{\text{earning assets}}$$
Protect the margin: set gap near zero (dynamic: consciously deviating if one trusts one's forecast).

## Value: the duration gap
$$D_{gap}=D_A-D_L\cdot\frac{L}{A}$$
$$\Delta E=-D_{gap}\cdot\frac{\Delta r}{1+r}\cdot A$$
++ Why the factor L/A?
$\Delta E=\Delta A-\Delta L=-D_AA\frac{\Delta r}{1+r}+D_LL\frac{\Delta r}{1+r}=-\left(D_A-D_L\frac LA\right)A\frac{\Delta r}{1+r}$. Assets exceed liabilities by equity: therefore liabilities need a longer duration for balance.
++
!! Example
$A=1{,}000$, $L=920$, $D_A=2.8$, $D_L=1.6$, $r=5\%$. Gap $2.8-1.6\cdot0.92=1.328$. $\Delta r=+2\%$: $\Delta E=-1.328\cdot\frac{0.02}{1.05}\cdot1{,}000=-25.3$: 32% of equity of 80. Hedge: receive floating, pay fixed: swap with duration 4 on $\frac{1{,}328}{4}=332$.
!!
**Limits:** parallel shift, small changes (convexity), duration of deposits without maturity must be *assumed* (current accounts: core share lasting 5 years?), defaults, prepayments, constant rebalancing.

**Supervision (IRRBB):** six scenarios (parallel ±200, steeper, flatter, short up/down); loss of economic value above 15% of Tier 1: outlier. **SVB:** economic value −25 to −35% at +200 basis points; the assumed duration of deposits had been lengthened shortly before, which made the risk disappear on paper.
Instruments: futures, swaps, caps, floors, securitisation, floating-rate loans, longer funding.

## The investment function
Securities serve as liquidity reserve, income, diversification, collateral, tax planning. *Choice:* return (yield to maturity, holding period), tax, credit risk, call and prepayment risk, liquidity, pledging.
| Strategy for terms | Idea |
|---|---|
| Ladder | same amount each year: simple, steady |
| Front-end loaded | only short: liquidity |
| Back-end loaded | only long: income |
| **Barbell** | short + long: liquidity and income |
| Rate expectations | shift by forecast: bold |
Tax-exempt yield compared: $\frac{y}{1-t}$: 3% with tax 25% = 4%. Total return on early sale instead of yield. Duration of the portfolio as a counterweight to the loans.
` },
    dealer: {
      t: 'Runs: dealer banks, repo, dollar shortage', d: 'how a dealer bank fails, clearing bank, repo mechanics, haircut, special repo, dollar funding gap, swap lines, covered parity deviations',
      x: String.raw`
## How does a dealer bank die?
Large dealer banks intermediate securities, derivatives, repo and act as prime brokers: enormous, collateralised, overnight. Darrell Duffie described the sequence:
1. Loss or rumour. The bank *helps clients* to signal strength: loses cash.
2. Derivative counterparties reduce exposure: ask for **novation** to others, more collateral, choose options in the money.
3. **Prime brokerage** clients withdraw: their assets were used as collateral (*rehypothecation*): this funding vanishes.
4. **Repo lenders** do not renew: fear of having to sell collateral.
5. **Clearing bank** refuses intraday credit: payments stop: the end the same day.
Bear Stearns, March 2008: liquidity from 18 to 2 billion in four days, *with* capital above the requirement.
**Remedies:** central clearing, limits on rehypothecation, reform of tri-party repo, liquidity rules, resolution (living wills, **stay** on termination of derivatives), convertible capital.

## Repo from the ground up
Sale of a security with agreed repurchase at a higher price: economically a secured loan.
$$\text{repurchase price}=\text{price}\cdot\left(1+r\,\frac{d}{360}\right)$$
!! Example
Bonds worth 10 million, haircut 2%: 9.8 million cash for 7 days at 4%: interest $9.8\text{m}\cdot0.04\cdot\frac{7}{360}=7{,}622$. If the bond falls by 3%: collateral 9.7: **margin call** of about 0.29 million.
!!
General collateral (GC) :: Any government bond: rate near the policy rate.
Special :: A particular bond in demand (usually on-the-run): lender of the *bond* pays less interest: 2% instead of 4%: whoever is short pays for it. A special spread of 2% over 90 days makes the bond worth $2\%\cdot\frac{90}{360}=0.5$ more in price.
Bilateral, **tri-party** (custodian manages collateral), cleared. Uses: financing, short selling, cash investment for money funds, collateral transformation, central bank policy.
**Crises:** in 2008 haircuts on structured products rose from 5 to 45%: a run without queue. In September 2019 the overnight rate jumped from 2 to 10%, as reserves were scarce.
MF Global (2011): **repo to maturity** with Italian and Spanish bonds: off the balance sheet, but margin on the balance sheet.

## The dollar shortage
European banks had built up dollar assets of thousands of billions before 2007, financed from three sources: interbank, central banks, and **currency swaps** (borrow in euros, exchange). The assets were long-term, funding short: a **maturity gap** of 1 to 6 trillion dollars.
When money funds and swaps dried up in 2008: only offers with a high premium.
**Central bank swap lines:** the Fed gives dollars against euros to the ECB, which lends them to banks: up to 580 billion in 2008, 450 in 2020. The credit risk is borne by the borrowing central bank.
*Lesson:* measure liquidity **by currency**: a bank rich in euros can fail in dollars.

## Why covered interest parity no longer holds
$$F\ne S\,\frac{1+r_{USD}}{1+r_{EUR}}\ \Rightarrow\ \text{basis}=\text{cost of dollars via swap}-\text{direct cost}$$
Before 2007 zero, since then −20 to −60 basis points for euro and yen, larger at quarter-ends.
**Demand:** banks, insurers, pension funds hedge dollar assets; companies issue where it is cheap. **Limited supply:** arbitrage inflates the balance sheet and costs capital by the leverage ratio: with 3% capital × 10% required return = 30 basis points: below this it is not worth it.
!! Example
Basis −35 on 100 million for three months: gross gain $100\text{m}\cdot0.0035\cdot0.25=87{,}500$. Balance sheet cost 30 basis points: 75,000. 12,500 remain: "free lunch" with a bill.
!!
Consequence: hedging dollar assets is more expensive for Europeans and Japanese; the basis is a *thermometer* for tightness in dollars.
` },
    funds: {
      t: 'Liquidity in investment funds', d: 'open-ended funds, first-mover advantage, buckets, redemption modelling, swing pricing, gates, stress tests, governance',
      x: String.raw`
An open-ended fund promises daily redemption at net asset value; its bonds may need a week to sell. As long as deposits and withdrawals balance, nobody notices.

## First-mover advantage
Whoever leaves receives today's price; the costs of selling are borne by those who stay. So it is rational to be first, as in a bank run, although there is no debt.
!! Example
Fund 100, redemption 20; selling costs 2% for liquid, 6% for forced illiquid sales: average 3%: 0.6, i.e. 0.75% for the remaining 80. If a further 20 suspect this and leave: costs 5%: 1.0 on 60: 1.7%. The run feeds itself.
!!
2020: bond funds; 2019: Woodford Equity Income (unlisted shares in a daily fund) closed and wound up; property funds in Great Britain in 2016 and 2020 suspended.

## Measuring
**Assets:** days until sale of $x$% with at most 10 to 20% of daily volume; bonds: models (issue size, age, rating, dealers).
**Buckets** (USA, rule 22e-4): highly liquid (3 days), moderately (7), less, **illiquid (max. 15%)**; a minimum of highly liquid assets.
**Liabilities:** investor structure (one investor with 30%?), notice, history of redemptions, reaction to performance. Model: 99% quantile of net outflows; **redemption coverage ratio**
$$RCR=\frac{\text{assets saleable in the period}}{\text{expected outflow in stress}}$$
!! Example
Normal month outflow 3%, 99%: 12%; stress 22%. Saleable within a week in stress: cash 4 + government bonds 9 + large corporate bonds $25\cdot0.4=10$: 23: $RCR=1.05$: just enough. **Which way of selling?** *Waterfall* (most liquid first: the rest becomes ever more illiquid) or *vertical slice* (a part of everything: fair to those who stay). Slice: 22% of each: possible only if 22% of the small bonds can be sold, too.
!!

## Tools
| Instrument | Effect |
|---|---|
| **Swing pricing** | NAV adjusted by selling costs when net flows are large: leavers pay |
| Anti-dilution levy, dual price | the same as a fee or two prices |
| Notice period | time to sell |
| **Gate** | at most 10% a quarter, for example |
| Redemption in kind | securities instead of cash for large investors |
| Side pocket | illiquid part separated |
| Suspension | last resort |
| Credit line | bridge, not solution |
Swing factor: $NAV_{adj}=NAV\cdot(1-c)$ at net outflow above the threshold: 100 → 98.8 with $c=1.2\%$. Prevents advantage and hence the run. EU since 2026: at least two instruments compulsory. For money funds: liquidity fees; floating NAV for institutional ones.

## Stress test
Market shock (spreads +300, volumes −50%) *and* redemption (worst + largest investor leaves) *and* margin on derivatives. Reverse: what outflow breaks us? Include **behaviour of others**: if all bond funds sell, dealers' capacity is exhausted (*system-wide*).

## Governance
Design: does frequency of redemption match the assets? (Bank loans daily? no.) Independent risk function, limits, escalation, documented decision process *before* the crisis, communication with investors, board reports. Closed-end funds and ETFs shift the problem: price instead of quantity: a discount to NAV is the honest expression of illiquidity.
` },
  },
});
