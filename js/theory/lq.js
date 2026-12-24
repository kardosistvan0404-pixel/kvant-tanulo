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
## From the ground up
You deposit 1,000 euros and may withdraw it tomorrow. Next door someone borrows 1,000 euros for 20 years. The same bank makes both possible, *with the same money*. How can that be? Because not everybody comes at once. Of 10,000 savers perhaps 50 withdraw today, and 50 others deposit. So a bank can keep 10% ready and lend 90%. This **maturity transformation** is its actual service to society: savers stay flexible, borrowers can plan, and nobody has to find the other.

**It's a wonderful trick with an inbuilt weakness.** It works as long as all *believe* that it works. If a rumour arises that the bank is ailing, it's rational for each to be the first to withdraw: even if the rumour is false! For the bank can't call in its 20-year loans tomorrow. So a healthy bank can be destroyed merely by the *expectation* of collapse. Economists Diamond and Dybvig showed that there are two equilibria: all stay calm (good), or everybody runs (bad), with nothing in between.

**The answer: insurance for deposits.** Whoever knows that the state guarantees doesn't have to run. And the bank doesn't have to fear. A guarantee which, if credible, is never needed. But it has a side effect: savers no longer care what the bank does with their money. The guard dog has been put to sleep. Therefore the state must watch for them: *deposit insurance and supervision belong together like brake and accelerator*.

**Commercial and investment bank.** The first lends and collects deposits. The second doesn't lend its own money but organises: brings companies to the stock exchange, places bonds, advises on takeovers, trades. If both are under one roof, there are advantages (one customer, everything from one source) and conflicts (does it recommend the share because it's good, or because it is selling it?). For this reason the USA separated the two between 1933 and 1999.

**What makes a bank risky** can be seen from its balance sheet: thin capital (8%), long assets, short debts, much depending on interest and confidence.

## In detail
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

## A bank on half a page
!! Example
| Assets | | Liabilities | |
|---|---|---|---|
| Cash and central bank | 80 | Deposits | 780 |
| Bonds | 170 | Bonds issued | 140 |
| Loans | 750 | Equity | 80 |
Interest: loans 5%, bonds 3%, cash 2% → 44.2; deposits 1.4%, bonds 4% → 16.5; surplus 27.7; costs 17; losses 4; before tax 6.7: 8.4% on equity.
Losses of 2% of loans instead of 0.5%: 15: result −4.3: 5% of the capital. Rates +2%, bonds duration 5: −17 in value: **21%** of the capital: invisible if they are held "to maturity".
!!
Originate to distribute :: Grant loans and sell them on: frees capital, spreads risk, weakens care in granting.
` },
    insurance: {
      t: 'Insurance companies and pension plans', d: 'mortality table, premiums, life products, property and casualty ratios, reinsurance, moral hazard, adverse selection, pensions, regulation',
      x: String.raw`
## From the ground up
A thousand families live in a village, and each year one house burns down. For the family concerned it's ruin. If each pays a thousandth of a house each year, nobody is ruined any more. The danger is still there, but it has turned from a catastrophe into a small fixed cost. This is **insurance**: the exchange of an unlikely large loss for a certain small one, made possible by the *law of large numbers*.

**When does it work?** If the cases are independent (one fire doesn't ignite the others), numerous, assessable, and not deliberately caused. Where these conditions fail, it becomes difficult: earthquakes hit all at once; war is excluded; a pandemic is almost uninsurable.

**Two people endanger every insurer.** The one who *changes behaviour* because they're insured: leaves the bicycle unlocked (**moral hazard**). Remedy: deductible, no-claims bonus. And the one who *knows more about themselves* than the insurer: the sick are more likely to seek health insurance than the healthy. If the price is calculated for the average, the healthy leave, the average worsens, price rises, more leave (**adverse selection**). Remedy: examination, compulsory insurance for all, group contracts.

**Two businesses under one name.** *Life*: contracts for decades, deaths very predictable, the main risk is interest: whoever guaranteed 4% in 1995 suffered for twenty years. *Property and casualty*: one-year contracts, claims fluctuating (storm!), main question is whether the premium suffices. *Longevity* is the exact opposite of mortality: a pension insurer hopes for short lives, a life insurer for long: whoever offers both is naturally hedged in part.

**Insurers have insurers too**: with **reinsurance** they pass on peaks: "we bear the first 50 million, you the next 200."

## In detail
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

## What does a life insurance policy cost?
!! Example
Woman of 60; probability of dying within the next year 0.8%, in the second year (if still alive) 0.9%. Two-year insurance over 100,000, rate 3%, payment in the middle of the year on average.
Expected payments: $0.008\cdot100{,}000/1.03^{0.5}+0.992\cdot0.009\cdot100{,}000/1.03^{1.5}=788+854=1{,}642$. Premiums at the start of each year: $x+\frac{0.992x}{1.03}=1.963x$: break-even $x=836$; with costs perhaps 1,000.
!!
Loss, expense, combined, operating ratio :: 72% + 26% = 98%; plus dividends 1%: 99%; less investment income 4%: 95%.
Defined benefit plan deficit :: The present value of pensions depends on the discount rate: at 5.5% rather than 3.5% the same promise looks 25% cheaper: many holes disappear only on paper.
` },
    liqrisk: {
      t: 'Liquidity risk: trading and funding', d: 'bid–offer spread, cost of liquidation, market impact, optimal sale, funding sources, spirals, black holes, regulation, leverage',
      x: String.raw`
## From the ground up
You own a house worth 300,000. Try to sell it by tonight. Perhaps somebody gives you 200,000. Now a share of a large company, also 300,000: sold in a second at the full price. The difference between *value* and *what you get for it now* is **liquidity risk** in one of its two meanings. The second meaning: you have a bill for 20,000 today, and nobody lends you anything. The first affects *things* (market liquidity), the second *you* (funding liquidity).

**Why do both occur together?** Because they feed one another. A fund buys with borrowed money. Prices fall a little. The lender demands more security. The fund sells. Because many are selling, prices fall more: the lender becomes even more nervous. What looked like two separate problems is a spiral. "Liquidity" is therefore not a fixed property like colour. It disappears precisely when you need it.

**What does liquidity cost?** Three stages. *The spread*: buying and selling at once costs the difference between the two prices. Small for everyone. *The impact*: whoever is large moves the price against themselves. *The disappearance*: no one there at all. In risk calculations often only the first is included, although the other two are what kills.

**Fast or slow?** Anyone who has to sell a large position has the choice: all at once (expensive but over) or in portions (cheaper but the price can run away in the meantime). Mathematics finds a compromise: begin with larger portions and then smaller ones, the more so the more volatile the price and the more cautious you are.

**Who runs in the same direction?** Markets need people who buy when others sell. If everybody has the same rules (stop-loss, VaR limits, risk parity), no one is left for the other side: a **liquidity black hole**: it falls *because* it falls.

## In detail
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

## Selling in portions
!! Example
1 million shares at 25; daily volatility 1.8%; costs of selling $q$ million per day: $0.10+0.40\,q$ per share.
*One day:* $0.50\cdot1=0.50$ million; no risk afterwards. *Five equal days:* $(0.10+0.08)\cdot1=0.18$; risk (standard deviation) $25\cdot0.018\cdot\sqrt{0.8^2+0.6^2+0.4^2+0.2^2}=0.45\cdot1.095=0.49$ million. *Front-loaded* (0.35; 0.25; 0.18; 0.12; 0.10): costs $0.1+0.4\cdot0.241=0.196$; risk $0.45\sqrt{0.65^2+0.40^2+0.22^2+0.10^2}=0.36$: 0.016 dearer, a quarter less risk: usually preferable.
!!
` },
    manage: {
      t: 'Managing liquidity in a bank', d: 'net liquidity position, estimating needs, reserves, strategies, early warning indicators, cash-flow ladder, term structure of liquidity, options',
      x: String.raw`
## From the ground up
A restaurant owner must decide each morning how much fresh fish to buy. Too little: angry guests. Too much: goes to waste. The money manager of a bank decides the same thing about cash. Too little: the worst that can happen to a bank. Too much: money that lies around earns less than loans.

**How does one find the amount?** First *arithmetic*: what is coming in (new deposits, repayments, fees), what is going out (withdrawals, new loans, costs, dividends)? The difference is the net position, for each day of the next weeks. Second *experience*: on Fridays more is withdrawn, before Christmas a lot, in January it comes back. Third *mistrust*: what if the largest customer leaves?

**Where does it come from when it's missing?** There are two basic attitudes. *From one's own storeroom* (**asset liquidity**): keep things that can be sold at once. Safe, but costs return every day. *From others* (**borrowed liquidity**): borrow when necessary. Cheap, but it fails precisely when others too are nervous, or when *you* are the reason. A sensible mixture: foreseeable needs from maturing assets, fluctuations from borrowing, and a storeroom for storms.

**Which rule comes first?** The good customer who wants a loan isn't refused for lack of cash; the money is obtained. For a refused customer takes along the salary account, the card and their children's savings.

**What do experienced managers do better?** They *talk*: they know about the large transfer because someone rang up. They act early, when it's still boring. They don't look at the average but at the low point. And they distinguish between "expensive" and "impossible": the first is a question of price, the second of survival.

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

## Structure of funds in figures
!! Example
Hot money 120 (needs 95% cover), vulnerable 300 (30%), stable 700 (15%); 3% reserve requirement deducted beforehand. Loans 780, could rise to 830.
$0.95\cdot(120\cdot0.97)+0.30\cdot(300\cdot0.97)+0.15\cdot(700\cdot0.97)+50=110.6+87.3+101.9+50=349.7$. Available: securities 260 + unused lines 60 = 320: about 30 short.
*With probabilities:* best case (15%) surplus 90, normal (60%) −30, worst (25%) −180: expected $13.5-18-45=-49.5$. A cautious manager doesn't plan for the average of −50 but asks: could we manage −180?
!!
` },
    stress: {
      t: 'Liquidity stress tests, reporting and contingency plans', d: 'types and horizons, outflow assumptions, buffer, survival period, reports, contingency funding plan, roles, tests, intraday',
      x: String.raw`
## From the ground up
A bridge isn't built for everyday traffic but for a storm with a full load. For liquidity the storm is: customers withdraw, lenders don't renew, partners demand collateral, and at the same time assets can be sold only at a discount. A **liquidity stress test** calculates for how many days the bank would survive this: its *survival period*. The result isn't "good" or "bad" but a number of days, and a list of things that need changing.

**The calculation itself is simple**: outflows on one side, reserves on the other, day by day. The difficulty is in the assumptions. How many per cent of deposits leave? Experience says: insured savings of long-standing customers hardly any; uninsured millions of companies up to half, in *hours*. So classify customers not by product but by behaviour: who watches the news? who has a choice? who is insured?

**The report** must reach people who can decide, in a form they understand. A chart with a line showing how the reserve melts over 30 days says more than a table with 200 rows.

**The emergency plan** (contingency funding plan) answers four questions: from when does it apply? who's in charge? what do we do, in what order? what do we tell whom? It's written in peace and practised. Who hasn't tested a credit line doesn't know whether it exists. Measures that work only in calm times (issuing a bond, securitising) don't belong in it.

**Within the day** (intraday) the same question repeats on a small scale: payments go out in the morning, incoming ones arrive in the afternoon. A bank balanced in the evening can be insolvent at noon.

## In detail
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

## Survival period
!! Example
Buffer: cash 40, government bonds 60 (−4%), covered bonds 25 (−12%): 119.6. Net outflows in stress: day 1: 15; days 2 to 5: 9 each; days 6 to 14: 4 each; then 2 each.
Cumulative: day 1: 15; day 5: 51; day 14: 87; remaining 32.6: 16 more days: **survival 30 days**. If on day 1 not 15 but 45 leave (as in 2023): day 5: 81; day 14: 117; then one more day: 15 days. *The first day decides on the second half of the month.*
!!
` },
    funding: {
      t: 'Deposits and other funding', d: 'kinds of deposits, pricing methods, deposit insurance, nondeposit sources, funds gap, effective cost, choice, overdraft',
      x: String.raw`
## From the ground up
A bank is a shop that *buys* money in order to rent it out again. The cheapest raw material is what people leave in their accounts, because they need the account and hardly think about interest. The most expensive is what has to be obtained on the market by offering more than others. The art of **funding** is to have as much as possible of the first and never to be dependent on the second.

**Why don't customers demand more interest?** Because for them other things count: convenience, closeness, the app, trust, habit. Changing an account is tedious. This *inertia* is worth billions, for every percentage point below the market rate that a customer accepts is profit. But it isn't a law of nature: since one can move money by mobile phone in thirty seconds, it's becoming weaker.

**How does one set the price?** Three methods that build on each other. *What does it cost us?* (cost plus). *What does one more euro cost us?* (marginal: the decisive question; because those who offer more must often pay it to *all* existing customers). *What is the entire customer worth?* (relationship: mortgage, card, payments).

**If deposits aren't enough** there remain: other banks (overnight), bonds as security (repo), large certificates, commercial paper, central bank, long-term bonds. Before choosing, five questions: how quickly do I need it? For how long? What does it really cost, including the buffer I must keep for it? Is it reliably available? Do rules permit it?

**A trap hides in the word "cheap".** Overnight money at 4.0% seems cheaper than three-year money at 4.5%. But the first has to be found again tomorrow, and on the day when nobody gives any, the half point saved was the worst deal in the history of the bank.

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

## Marginal cost of a rate increase
!! Example
| Rate offered | Deposits | Total interest | Additional cost | Additional deposits | Marginal |
|---|---|---|---|---|---|
| 2.0% | 100 | 2.00 | | | |
| 2.5% | 140 | 3.50 | 1.50 | 40 | 3.75% |
| 3.0% | 170 | 5.10 | 1.60 | 30 | 5.33% |
| 3.5% | 190 | 6.65 | 1.55 | 20 | 7.75% |
Loans bring 6%. Go up to 3.0% (5.33 < 6), but not further. Profit: 4.0; 4.9; **5.1**; 4.75. A manager who sees "3.5% is far below 6%" goes one step too far.
!!
` },
    ltp: {
      t: 'Liquidity transfer pricing', d: 'why, zero-cost, average, matched maturity marginal cost, contingent liquidity, governance, examples',
      x: String.raw`
## From the ground up
Within a company nobody pays for things that cost nothing. Free coffee gets drunk, free paper printed. If the trading department receives money from the treasury at the overnight rate, however long it needs it, it will buy long, awkward things with a high yield, and celebrate its profit. The bank as a whole has meanwhile taken on a risk that nobody entered in any book. **Liquidity transfer pricing** puts a price tag on internal money.

**How does it work?** Imagine the treasury as an internal bank. Branches bring in deposits: they receive a price. Departments that lend: they pay a price. The longer the money is tied up, the dearer; the more loyal the deposit, the better paid. What remains to a department is its *own* achievement: the margin above what the money really costs.

**What is the right price?** Not what the bank paid for its old debts (average, past), but what it would have to pay *today* for money over the *same term* (**matched maturity, marginal**). Only this price answers the question: "is this new business worthwhile?"

**And money that nobody needs at the moment, but perhaps in an emergency?** Undrawn credit lines are like fire engines: they stand around, and cost. The bank must hold a reserve for them. These costs belong to those who grant such lines. Otherwise they'll be given away to please customers.

**Why did this become an issue only in 2008?** Because before that liquidity really *was* almost free: long-term money cost hardly more than short. When the premium rose from 0.1 to 3%, balance sheets were full of things that had never paid for it. A wrong price for ten years builds up a wrong balance sheet.

## In detail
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

## The internal price list
!! Example
| Term | Swap rate | Liquidity premium | Internal price |
|---|---|---|---|
| 3 months | 3.4% | 0.05% | 3.45% |
| 1 year | 3.2% | 0.20% | 3.40% |
| 3 years | 3.0% | 0.55% | 3.55% |
| 5 years | 3.1% | 0.85% | 3.95% |
Loan repaid evenly over 5 years (20 each year), customer rate 5.2%. Weighted by the time the money is outstanding, the average term is 3 years: about 3.55 to 3.6%: margin 1.6%. Whoever charges the 5-year price overcharges the department (1.25%); the 3-month price gives away 0.15%.
!!
` },
    alm: {
      t: 'Interest rate risk in the bank', d: 'repricing gap, net interest margin, cumulative gap, duration gap, leverage adjustment, examples, limits, options, investment portfolio',
      x: String.raw`
## From the ground up
A bank borrows for three months and lends for ten years. If interest rates rise, it pays more for its debts from next quarter onwards, while it receives the old rate from its customers for years. This happened to hundreds of American savings banks around 1980: they had 30-year mortgages at 6%, and suddenly had to pay 12% for deposits. No one had defaulted, no one had cheated: they were killed by the *calendar*.

**Two pairs of glasses.** The first looks at *income*: how will the interest surplus change in the next twelve months? For this one counts what will receive a new rate within the year on both sides. If more debts than assets are being repriced (**negative gap**), rising rates hurt. The second looks at *value*: what are all future payments worth today? Here duration counts. The two can contradict each other: a bank with stable income for one year may lose a third of its value. One needs both.

**What makes it complicated? People.** A current account can be withdrawn at any time, but customers stay for years; what is its duration? A mortgage may be repaid early, and people do so exactly when rates have fallen: when the bank would least like it. Rates rise, but the bank raises the savings rate only by a third (**deposit beta**). Such behaviour determines the result more than all contracts.

**What can one do?** Change the balance sheet (more floating loans, longer deposits), or leave it as it is and use swaps: pay fixed, receive floating. Or *deliberately* keep a position and be paid for it: maturity transformation is a source of income too. What matters is that it is a decision with a limit and not an accident.

## In detail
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

## Both pairs of glasses
!! Example
Assets 1,000 (duration 4.2), debts 900 (duration 1.6). Repriced within a year: assets 350, debts 520.
*Income:* gap −170: rates +1%: $-1.7$ (with a deposit beta of 40% for 300 of the 520: debts cost only $+1.2+2.2=3.4$ more instead of 5.2: result **+0.1**!).
*Value:* leverage-adjusted duration gap $4.2-0.9\cdot1.6=2.76$: $-2.76\cdot1{,}000\cdot\frac{0.01}{1.05}=-26.3$: **26% of equity**. The quarterly report shows nothing; the substance has shrunk by a quarter.
!!
` },
    funds: {
      t: 'Liquidity in investment funds', d: 'open-ended funds, first-mover advantage, buckets, redemption modelling, swing pricing, gates, stress tests, governance',
      x: String.raw`
## From the ground up
A fund promises: "You can get out any day." Its investments: company bonds, each of which is traded twice a month. That can work, and usually does: a few leave, others join. But the promise and the content don't fit together. It is, in a new guise, the same trick as with a bank, only without equity, deposit insurance or central bank.

**Why is it advantageous to be first?** Suppose 20% want to get out. The fund sells what goes quickly: cash, government bonds. The leavers receive today's price. In the following weeks it has to sell the awkward things at a discount: those who *stayed* pay. Whoever understands this doesn't wait. So a withdrawal may turn into a run without any bad news at all.

**What helps?** *Match*: whoever holds illiquid things should offer redemption monthly or quarterly with notice. *Share fairly*: with **swing pricing**, on days with large outflows the price is lowered by the cost of selling, so that those causing the costs bear them. *Slow down*: gates (only 10% per day), suspension as a last resort. *Prepare*: sort assets by the number of days needed to sell; ask what happens if the two largest investors leave on the same day.

**A conflict of interest remains.** Suspending protects those who stay, but ruins the reputation. So managers wait too long, sell the best pieces first and leave the rest to the remaining investors. In the United Kingdom a well-known equity fund with unlisted shares collapsed in 2019 in precisely this way. Rules now therefore demand that tools be selected *beforehand* and applied according to fixed criteria.

## In detail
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

## Swing pricing calculated
!! Example
Fund 500, value per unit 100.00 (mid-price). Redemptions 40 today; selling costs 1.2%. *Without swing:* leavers receive 40; costs 0.48 are borne by the remaining 460: −0.10%. After ten such days about −1%. *With swing:* price 98.80: leavers receive 39.52; remaining: 0. Threshold for example 2% of the volume, so that small investors are normally unaffected.
!!
!! Example: liquidity buckets
Within 1 day 12%; 2 to 7 days 28%; 8 to 30 days 35%; longer 25%. Largest investor 18%, stress redemption 30% in a week: available 40%: covered, but afterwards the remainder consists of 10/70 in liquid things instead of 40/100: *proportional sale* (a slice of everything) is fairer, but takes longer.
!!
` },
  },
});
