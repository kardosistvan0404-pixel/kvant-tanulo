/* Alternatív befektetések közös elmélete: szerkezet, díjak, teljesítmény, simítás, benchmark, likviditás, pénzáramok, átvilágítás, replikáció. */
KT.theory('alts', {
  sym: [
    ['IRR', 'Internal rate of return', 'Rate at which the present value of all cash flows is zero.'],
    ['TVPI', 'Total value to paid-in', 'Distributions plus remaining value, divided by paid-in capital.'],
    ['DPI', 'Distributed to paid-in', 'Money already returned, divided by paid-in capital.'],
    ['RVPI', 'Residual value to paid-in', 'Remaining value divided by paid-in capital.'],
    ['NAV', 'Net asset value', 'Value of the assets minus liabilities.'],
  ],
  mods: {
    overview: {
      t: 'What alternative investments are', d: 'categories, common features, forms of access, legal structures, participants, role in a portfolio',
      x: String.raw`
## From the ground up
Suppose your savings consist of shares and bonds. Whoever looks closely will notice that this is only a small excerpt of the world. The office block opposite, the forest behind the town, the family company that makes screws, the patent for a medicine, the loan to a medium-sized firm: all of this earns money, belongs to somebody, and hardly appears on any stock exchange. **Alternative investments** are the door to this larger part.

**Why "alternative"?** Not because they are exotic: land and trade are thousands of years older than shares. The word means that they lie *outside the usual channel*. What distinguishes them is usually one or more of four things. The *asset* is different (a bridge instead of a share). The *strategy* is different (selling short, borrowing). The *structure* is different (a partnership over ten years instead of a fund with daily exit). The *information* is different (no price in the newspaper).

**What do they offer, and what do they cost?** There are three honest reasons for buying them. *Other sources of return*: rent, tree growth, the premium for insuring hurricanes: things that do not depend on company profits. *Payment for patience*: whoever can wait ten years is paid by those who can't. *Room for skill*: where prices aren't determined by thousands of analysts, knowledge counts for more. For each there is a price: high fees, little transparency, no quick exit, large differences between good and bad managers. "Average" alternative investments after costs are often no better than a simple mixture of shares and bonds. So the reason must be *specific*: which source, through whom, on what terms?

**Beware of the greatest illusion:** they look calm because nobody checks the price every day. A house whose value isn't looked at has no volatility, and yet burns.

## In detail
"Alternative" is defined by what it is not: not publicly traded shares, bonds and cash. Behind the word stands something positive: other *structures*, other *sources of return*, other *skills*.

## Categories
Hedge funds :: Freely managed pools trading mostly liquid instruments, with leverage and short positions.
Private equity :: Ownership of unlisted companies: venture, growth, buyout.
Private credit :: Loans negotiated directly: senior, mezzanine, distressed, asset-based.
Real assets :: Property, infrastructure, land, timber, farmland, commodities, intellectual property.
Structured products, digital assets, insurance risk, collectibles.

## What is different?
| Feature | Consequence |
|---|---|
| Illiquid | premium possible; no quick exit |
| Rarely valued, appraised | smoothed volatility, delay |
| Information unequal | skill pays, and so does cheating |
| Leverage, options inside | asymmetrical returns, fat tails |
| Active by nature | no index to buy; **dispersion** of managers enormous |
| High fees | gross and net differ greatly |
| Regulation light | due diligence is the investor's task |
Difference between a top- and bottom-quartile manager: large-cap shares 1 to 2 percentage points a year, private equity 10 and more. So *access* decides more than *allocation*.

## Three ways to invest
Fund :: Diversified, professional, expensive, little control.
Co-investment :: Alongside the fund in a single deal, cheaper, needs quick decisions; danger of **adverse selection** (are only the oversized deals offered?).
Direct :: Full control, no outside fees, needs one's own team.
Also: fund of funds, secondary purchase, listed vehicles, liquid alternatives.

## Structure
**Limited partnership:** the **general partner (GP)** manages and is liable; **limited partners (LPs)** provide capital and are liable only for it. Documents: private placement memorandum, partnership agreement, subscription agreement, **side letters** (special rights; *most favoured nation* clause).
Around it: prime broker, administrator, custodian, auditor, lawyers.
Closed-end (private equity: capital is called, no redemption) or open-end (hedge funds: subscribe and redeem on dates, with notice, **lock-up**, **gate**).
**Master-feeder:** onshore feeder for taxable US investors, offshore feeder for others, a common master portfolio.

## Role in the portfolio
Return enhancement :: Private equity, opportunistic property.
Diversification :: Macro funds, commodities, insurance risk.
Income :: Private credit, core property, infrastructure.
Inflation protection :: Land, commodities, infrastructure.
**Absolute return** (target zero correlation, benchmark cash) or **relative return** (against an index).
!! Example: careful with low correlation
A fund reports quarterly appraisals, volatility 6%, correlation with shares 0.3. After removing the smoothing: 14% and 0.7. The *report* is calm, the asset is not.
!!

## A little history
Yale from 1985 made the "endowment model" famous: large share in private markets, justified by long horizon and access to the best managers. Many imitated allocation without access, and received the illiquidity without the premium.

## How to compare any alternative: seven questions
| Question | Listed share | Typical private fund |
|---|---|---|
| Where does the return come from? | company profits | same + leverage + improvement |
| When do I get out? | in seconds | after 7 to 12 years |
| Who determines the value? | market | manager, appraiser |
| What does it cost? | 0.05% | 4 to 6% in total |
| How much do managers differ? | 1 to 2% | 10 to 15% |
| Who controls? | votes, board | partnership agreement |
| What if everything goes wrong? | loss of the amount | the same, plus further calls |
!! Example
"15% IRR" of a private fund against 10% from an index. Leverage of the companies twice that of listed ones: with leverage adjusted, index equivalent 12.5%. Money uninvested on average 30% of the time at 3%: on the total committed amount $0.7\cdot15+0.3\cdot3=11.4\%$. The advantage has turned into a small disadvantage: not always, but this is the calculation that needs to be done.
!!
` },
    fees: {
      t: 'Fees, waterfalls and incentives', d: 'management and performance fee, hurdle, catch-up, high-water mark, waterfall types, clawback, fee as an option',
      x: String.raw`
## From the ground up
You have an apple tree and hire someone to look after it. Suggestion A: 100 a year. Suggestion B: a fifth of the apples. With A the gardener works just enough not to be dismissed. With B they are interested in a good harvest, and perhaps also in taking risks: if a daring pruning doubles the harvest or ruins the tree, the gardener gains from the first and loses nothing in the second. In this little story you have all the problems of fees for alternative investments.

**The fixed part** is meant to pay for office and salaries. For a fund of 100 million 2% is 2 million: appropriate. For 10 billion it's 200 million a year, *regardless of result*. Many managers earn more by being big than by being good. So the first question: what does the fee pay for, and does it fall with size?

**The variable part** should create common interest. But it is asymmetrical, an *option*. Four clauses bring it back into balance. *Hurdle*: only what exceeds, say, 8% counts, since the first few per cent would have been available elsewhere. *High-water mark*: losses must be made up first, no payment twice for the same gain. *Clawback*: what was paid too early must be returned. *Own money*: the manager loses as well.

**When is it paid?** In private equity it makes a great difference whether profit is shared after every successful sale (**American**, deal by deal) or only after all investors have received back *all* their money plus preferred return (**European**, whole fund). In the first case the manager takes from the successes before the failures are known.

**Why does the high-water mark have an odd side effect?** After −30% a manager would have to work for free for years. Many close the fund and open a new one with the counter at zero. Investors have borne the loss, but the promised free recovery never comes.

## In detail
The classic "2 and 20": 2% of capital a year, 20% of profit. Who gets what and when is decided in the small print.

## Management fee
Basis: hedge fund: assets (NAV); private equity: **committed** capital during the investment period (about five years), then usually invested capital. 2% of commitments over ten years with declining basis costs 15 to 18% of the capital: only 82 to 85 of 100 are actually invested.

## Performance fee (carried interest)
Hurdle (preferred return) :: The LP receives, e.g., 8% first. **Hard**: fee only on the excess. **Soft**: fee on everything once passed, usually with **catch-up**.
High-water mark :: Losses must be recovered before fees are due again. For each investor separately.
Crystallisation :: When the fee is fixed: yearly, quarterly; the more often, the more expensive.

!! Example: hedge fund in two years
Start 100; 2% on year-end value, 20% on the gain after the management fee.
Year 1: gross 130. Management 2.6; performance $0.2\cdot(130-2.6-100)=5.48$. Net 121.92.
Year 2: gross 115. Management 2.3; below the high-water mark 121.92: no performance fee. Net 112.7. The fund earned 15% gross over two years, the investor 12.7%.
!!

## The waterfall in private equity
1. Return of capital (and fees). 2. Preferred return 8%. 3. **Catch-up**: GP receives 100% (or 50%) until it has 20% of all profit. 4. Then 80/20.
!! Example
Capital 100, five years, proceeds 200; hurdle 8% compound: 46.93.
1. 100 to the LP. 2. 46.93 to the LP. Remaining 53.07.
3. Full catch-up: GP gets $x$ with $x=0.2(46.93+x)$: $x=11.73$. Remaining 41.34.
4. LP 33.07; GP 8.27.
GP total 20.0 = 20% of the profit of 100. Without catch-up only $0.2\cdot53.07=10.6$; so the clause is worth 9.4.
!!
European (whole fund) :: Carry only after *all* capital has been returned. Better for LPs.
American (deal by deal) :: Carry with each successful deal. Better for GPs; therefore needs a **clawback**: repayment if the whole falls below the agreed share. Is the clawback secured (escrow, guarantee)?

!! Example: why clawback?
Deal A: profit 10, deal B later: loss 6. Deal by deal: carry 2 on A. On the whole, profit 4, entitled to 0.8. Clawback 1.2 (perhaps minus tax already paid).
!!

## The fee is an option
$$\text{performance fee}=i\cdot\max(0,NAV_T-HWM)$$
A call which the client gives to the manager: more valuable with **volatility** and assets. Approximation at the money for one year: $0.4\,i\,\sigma\,NAV$. $i=20\%$, $\sigma=20\%$, $NAV=100$: 1.6. If volatility doubles, so does the fee expectation: at the client's risk. **Remedy:** own money of the manager in the fund, high-water mark, risk limits. Far below the mark the option is worthless: temptation to gamble, or to close and begin anew.

## Other costs
Transaction and monitoring fees (**offset** against management fee?), organisation, broken deals, financing, pass-through expenses. Fund of funds: a second layer: 1 and 10 on top.
**Netting risk:** in several funds, fees are paid on winners although the total is a loss.
$$\text{gross-to-net spread}\approx\text{3 to 6 percentage points a year in private equity}$$
**Negotiable:** size, early commitment ("founders' class"), longer lock-up; or 1% *or* 30% (the greater of the two) models.

## Waterfall step by step
!! Example
Capital 100, held 4 years, proceeds 180. Preferred return 8% compounded: $100\cdot1.08^4=136.0$. Carry 20%, full catch-up.
1. Investors receive 136.0 (capital and preference). 2. *Catch-up:* manager receives everything until they have 20% of the profit: $36.0\cdot\frac{0.2}{0.8}=9.0$. 3. Remaining $180-145=35$: 80/20: 28 and 7. Manager: **16.0** = 20% of 80 ✓. Investors 164.
Without catch-up: $0.2\cdot(180-136)=8.8$. *One word in the contract: 7.2 million.*
!!
Soft hurdle :: Once exceeded, everything counts.
Hard hurdle :: Only the excess.
Crystallisation :: The moment when the performance fee is finally owed: monthly is worst for the investor.
` },
    perf: {
      t: 'Measuring performance in private markets', d: 'IRR and its traps, multiples, J-curve, public market equivalent, vintage, subscription lines, measures for hedge funds',
      x: String.raw`
## From the ground up
Two managers each turned 100 into 150. The first needed two years, the second eight. The first is obviously better: 22% a year against 5%. So time matters. But what if the first bought a kiosk with 1 million, and the second a harbour with a billion? In private markets amounts, times and sizes differ from case to case, and there is no price every day. That is why their measurement has its own tools, and its own tricks.

**Why not simply a time-weighted return as with share funds?** There one wants to remove the timing of cash flows from the manager's responsibility. Here the *manager* decides when to call and when to return money. So this decision should be included: hence **IRR**, the rate at which all calls and distributions have a present value of zero.

**The IRR has a weakness that can be exploited.** It assumes that money returned can go on earning the same. If a manager returns 30% after three months with a quick success, the IRR remains high for ever, even if everything afterwards is mediocre. And if a credit line pays for purchases during the first months and investors are only called later, the clock starts later: IRR rises, *without a single euro more having been earned*. So always look at the **multiple** next to it: how many euros came back for each one paid in? DPI (actually paid), RVPI (still estimated), TVPI (sum).

**The J-curve** frightens beginners: in the first years a fund always looks poor: fees are deducted from day one, investments stand at cost, failures show up quickly, successes take time. A fund with −8% after two years is not bad, it is young.

**The fairest question:** what would have become of the *same money on the same days* in a stock index? This is what **public market equivalents** answer. A ratio of 1.15 says: 15% more wealth than with the index. It can't be embellished by timing.

## In detail
In private markets the *manager* determines when money comes and goes. Therefore money-weighted measures are used; and they can be embellished.

## The family
$$\sum\frac{CF_t}{(1+IRR)^t}=0,\qquad DPI=\frac{\text{distributions}}{\text{paid in}},\qquad RVPI=\frac{NAV}{\text{paid in}},\qquad TVPI=DPI+RVPI$$
MOIC: gross multiple of a deal; TVPI: net of the fund. DPI is money in the hand, RVPI a promise.
!! Example
Paid in 100 (year 0) and 50 (year 1). Distributions 60 (year 4), 90 (year 5). NAV in year 5: 75.
DPI $=1.00$, RVPI 0.50, TVPI 1.50. IRR (NAV as last flow): 9.7%.
!!

## Seven traps of IRR
1. **Reinvestment**: assumes that distributions earn the IRR. 50% for one year followed by cash is not 50% for ten years. Alternative: **modified IRR** with realistic rates.
2. **Early successes** dominate for ever: a fund with a quick sale in year 1 keeps a high IRR whatever follows.
3. **Size** ignored: 40% on 1 million or 15% on 100 million?
4. Several or no solutions with changing signs.
5. IRRs cannot be averaged; pool cash flows instead.
6. **Subscription line**: a bank loan pays first, capital is called a year later: IRR up, multiple down.
7. Interim IRR depends on self-estimated NAV.
!! Example: subscription line
Pay 100, get 150 after 4 years: IRR 10.7%, multiple 1.50. With a loan at 6% for the first year: pay 106 after one year, 150 three years later: IRR 12.3%, multiple 1.42. Better on paper, poorer in fact.
!!

## J-curve
At the start fees and early write-downs, gains only from year 4 to 7: cumulative return first negative. Shortened by secondaries, credit, co-investments, and by subscription lines.

## Compared with the stock market: PME
Would the same money at the same time in an index have been better?
$$PME_{KS}=\frac{\sum D_t\,\frac{I_T}{I_t}+NAV_T}{\sum C_t\,\frac{I_T}{I_t}}$$
(Kaplan–Schoar.) Above 1: better than the index.
!! Example
Paid 100 in year 0 (index 100), received 180 in year 5 (index 160). $PME=\frac{180}{160}=1.125$: 12.5% more wealth over the whole period, about 2.4% a year. IRR 12.5% against 9.9% for the index.
!!
Variants: Long–Nickels (index portfolio with the same flows), PME+, direct alpha. The choice of index is decisive: small value shares are a harder opponent for buyout funds than the S&P 500.

## Comparison group
**Vintage year:** same start. Quartile rank within strategy and vintage; notice that more than half of all funds call themselves "top quartile", by choosing the period, database, or measure.

## Hedge funds: other yardsticks
Sharpe (misleading with smoothing or option-like returns), Sortino, maximum drawdown, Calmar, alpha from multi-factor regression, number of positive months, skewness, kurtosis.
**Biases of databases:** survivorship (+2 to 4% a year), backfill (instant history), self-selection, liquidation. Net after fees, by currency, since inception or time slice?

> One figure is never enough: IRR *and* multiple *and* PME, net of all fees, with the share that is realised.

## IRR, multiple and PME of one fund
!! Example
Year 0: −50; year 1: −50; year 3: +40; year 5: +120. Multiple $\frac{160}{100}=1.6$. IRR: $-50-\frac{50}{1+r}+\frac{40}{(1+r)^3}+\frac{120}{(1+r)^5}=0$: $r=12.6\%$.
Index rises 9% a year. PME (Kaplan–Schoar): distributions carried to year 5: $40\cdot1.09^2+120=167.5$; calls $50\cdot1.09^5+50\cdot1.09^4=147.5$: **1.14**.
With a credit line that postpones the calls of years 0 and 1 by one year each (interest 6): $-53$ in year 1, $-53$ in year 2: multiple 1.51, IRR 14.9%. *Less money, better figure.*
!!
Vintage year :: Year of the first investment: only compare funds of the same vintage: whoever bought in 2006 had different conditions from 2010.
` },
    smooth: {
      t: 'Smoothed returns and true risk', d: 'appraisal, autocorrelation, unsmoothing formula, corrected volatility, beta and correlation, transaction indexes, managed prices',
      x: String.raw`
## From the ground up
A thermometer that always shows the average of today's and yesterday's temperature is not wrong, just *slow*. After a cold spell it shows too mild a figure for a while; fluctuations appear smaller than they are. Valuations of buildings and private companies are such thermometers. An appraiser asks: what did comparable houses cost? The answers are months old. And when things are uncertain, one sticks to the last figure (**anchoring**), because it can be justified.

**What damage does this cause?** Three illusions at once. *Volatility too low*: property seems to fluctuate as little as government bonds. *Correlation too low*: if shares fall in October and the valuation reacts only in March, the two appear unrelated. *Sharpe ratio too high*: normal return, tiny risk. Feed these figures to an optimiser, and it will recommend 60% property and private equity. Not because it's sensible but because the thermometer is slow.

**How do you recognise it?** In a properly functioning market yesterday's return says nothing about today's. If instead there is a positive relationship (**autocorrelation**), the prices are smoothed. The stronger it is, the greater the distortion.

**How do you repair it?** By assuming that the reported value is a mixture of true and past values and solving backwards. If a third of the reported change comes from last quarter, one can calculate what the true one must have been. The result: volatility one and a half to two and a half times as high, and beta considerably higher.

**Is it only an illusion?** Some investors say: "That's precisely what I like! I don't have to look at the fluctuation, and don't make a mistake." There is something in that: smoothing protects against panic. But it isn't a reduction of risk, and those who have to sell in a crisis learn the true temperature.

## In detail
A house on your street is not valued every day. That is why it seems calm. Illiquid assets have the same illusion: the *price* is delayed, the *value* is not.

## Where does it come from?
Appraisals are based on past transactions; appraisers hesitate to change the figure (**anchoring**); different properties are valued at different times; or a manager deliberately smooths by selective prices ("marking to imagination").

## The model
Reported return as a mixture of true and previous one:
$$R_t^{\text{rep}}=\alpha\,R_t^{\text{true}}+(1-\alpha)\,R_{t-1}^{\text{rep}}$$
The first autocorrelation of the reported returns is $\rho\approx1-\alpha$. Solved:
$$R_t^{\text{true}}=\frac{R_t^{\text{rep}}-\rho\,R_{t-1}^{\text{rep}}}{1-\rho}$$
!! Example
Reported: +3%, −1%; $\rho=0.5$. True second return: $\frac{-1-0.5\cdot3}{0.5}=-5\%$. The report shows a fifth of the decline.
!!

## How much risk is hidden?
$$\sigma_{\text{true}}=\sigma_{\text{rep}}\sqrt{\frac{1+\rho}{1-\rho}}$$
With $\rho=0.6$ volatility doubles: from 6% to 12%. Average return remains the same, so the Sharpe ratio halves. Correlation and beta with the stock market are underestimated too: corrected by adding lagged betas (**Dimson**): $\beta=\beta_0+\beta_1+\beta_2+\dots$
!! Example
Property fund against shares: $\beta_0=0.10$, $\beta_1=0.15$, $\beta_2=0.12$, $\beta_3=0.08$. Naively 0.10, in truth 0.45.
!!
**Annualising:** with autocorrelation $\sigma\sqrt{12}$ is wrong; for two periods: $\sigma_2=\sigma\sqrt{2(1+\rho)}$.

## Consequences
- Optimisers love smoothed classes: 60% property. Correct first, or limit weights.
- Arbitrage: whoever subscribes at a stale NAV after a rally, or redeems at a stale NAV after a crash, takes money from the others. Protection: notice, swing pricing, quarterly dealing.
- **Denominator effect:** shares fall, private equity is still valued high: its weight exceeds the limit without any purchase.
- "Volatility laundering": some investors *pay* for the comfort of not seeing. This may even lower the premium for illiquidity.

## Indexes
Appraisal-based (NCREIF NPI) :: Smooth, delayed.
Transaction-based :: Repeat sales (Case–Shiller), hedonic regression (corrects for characteristics). Noisy, **sample selection** (only what sells).
Listed (REITs) :: Immediate, contains stock market noise and leverage.
In 2022 listed property fell by a quarter, appraised values rose; a year later the latter followed. The market had been the leading indicator.

## Hedge funds
Autocorrelation of 0.3 to 0.5 in credit and convertible strategies: partly illiquid holdings, partly deliberate. A sudden break in calm returns is more frequent than the past shows. **Regular small gains are themselves a warning** (Madoff: about four losing months a decade).

**Depreciation and tax:** accounting returns on property also need care: depreciation for tax defers tax (interest-free loan), so after-tax return can be higher than the rate suggests, if tax depreciation exceeds true loss in value.

## Unsmoothing in practice
$$R_t^{\text{rep}}=\alpha R_t^{\text{true}}+(1-\alpha)R_{t-1}^{\text{rep}}\ \Rightarrow\ R_t^{\text{true}}=\frac{R_t^{\text{rep}}-(1-\alpha)R_{t-1}^{\text{rep}}}{\alpha}$$
!! Example
Reported quarterly returns 2.0; 1.5; −1.0; −3.0; −1.5%; autocorrelation 0.6 ($\alpha=0.4$). True: $\frac{1.5-0.6\cdot2.0}{0.4}=0.75$; $\frac{-1.0-0.9}{0.4}=-4.75$; $\frac{-3.0+0.6}{0.4}=-6.0$; $\frac{-1.5+1.8}{0.4}=+0.75$.
Worst quarter −6 instead of −3; and the recovery is visible *earlier*. Volatility is multiplied by $\sqrt{\frac{1+0.6}{1-0.6}}=2.0$.
!!
Transaction-based indexes :: Repeat sales (same house sold twice) or hedonic (regression on properties): less smoothed, but only sold objects appear: selection.
Managed pricing :: Deliberate: choosing the most favourable broker, valuing small losses as zero, "marking" the last days of a month.
` },
    bench: {
      t: 'Benchmarks for alternatives', d: 'purposes, good properties, peer groups, investable indexes, multi-factor, reference portfolio, choice by asset class, traps',
      x: String.raw`
## From the ground up
Someone reports: "I ran ten kilometres in 55 minutes." Good? That depends: on the track, in the mountains, at the age of 70? Without comparison every number is mute. For shares comparisons are easy: there is an index that everyone can buy. For a forest in Finland or a fund that finances lawsuits there isn't. Yet a comparison is needed, for three different purposes that are often confused.

**Purpose one: was the decision for the asset class right?** Compare with what one would otherwise have done with the money: usually shares and bonds (**opportunity cost**). **Purpose two: was the manager good?** Compare with others who do the same (**peer group**). **Purpose three: how much risk do I have?** Compare with something whose fluctuations are known. A single yardstick can't do all three. A buyout fund may beat its peers and lag behind the stock exchange: good manager, bad class.

**Why peer groups are treacherous.** Those who report do so voluntarily. Successful funds report until they are closed; unsuccessful ones stop shortly before the end. New ones are admitted together with their good history. The average of the list is therefore 2 to 5% a year too high. "Above average" compared with an embellished average is indeed good, "below average" may be normal. Besides, nobody can buy the average.

**A practical compromise:** *shares + 3%* or "inflation + 5%" as a long-term target, a peer group of the same vintage for managers, and a mix of listed things (small companies with leverage) to judge risk. With absolute targets one thing must be clear: they say nothing about any individual year. In 2008 nobody achieved inflation + 5%, in 2013 everybody did.

**The temptation:** whoever chooses their own yardstick chooses a low one. So the committee should decide on it, *before* the investment, and nobody should change it after a bad year.

## In detail
"Compared with what?" is the most important question of performance measurement, and the hardest for assets that no index can hold.

## What is a benchmark for?
1. Fix strategic allocation. 2. Measure value added. 3. Determine pay. 4. Describe a mandate. One figure can hardly serve all four.
**Good properties:** specified in advance, unambiguous, investable, measurable, appropriate, reflecting opinions, accepted. Alternatives usually fail at "investable".

## Kinds
| Kind | Example | Weakness |
|---|---|---|
| Absolute | cash + 4%, inflation + 5%, 8% | says nothing about the environment |
| Public market equivalent | shares + 3% | risk not adjusted, timing of flows |
| Peer group | median of the vintage | survivorship, not investable, not known in advance |
| Asset-class index | appraisal index, hedge fund index | biases, smoothing |
| Factor model | $\alpha$ after market, size, value, credit, liquidity | explains, but is it communicable? |
| Listed proxies | REIT, listed infrastructure | stock market noise |

## One factor or several?
With a single-factor model (market), every other risk appears as alpha. A credit fund with 2% "alpha" against shares often has zero after adding credit spread, term and volatility.
!! Example
Fund 9%, safe 3%, beta 0.4, market premium 5%: alpha 4%. With credit factor (loading 0.6, premium 3%) and illiquidity (0.5, 2%): $9-3-2-1.8-1.0=1.2\%$. Two thirds of the skill was risk.
!!

## Two levels for large investors
Reference portfolio :: Simple, cheap, passive, listed (e.g. 70/30): what could be done without effort?
Policy benchmark :: Strategic weights with suitable indexes. Difference to reference = decision of the *board*; difference of actual result to policy = decision of the *staff*.
$$\underbrace{R-R_{\text{ref}}}_{\text{value of everything}}=\underbrace{R_{\text{pol}}-R_{\text{ref}}}_{\text{strategy}}+\underbrace{R-R_{\text{pol}}}_{\text{implementation}}$$

## Typical choices
Private equity: PME against an index with similar size, sector and leverage; vintage peers. Property: open-end fund index (net of fees); REITs with lag. Infrastructure: inflation + 4 to 5%, listed. Private credit: leveraged loan index + 1.5 to 3%. Hedge funds: cash + beta × shares; strategy index. Commodities: the futures index with the *same* roll method. Commodity trading advisers: trend index.

## Traps
- Benchmark that is too easy (cash + 3% in a boom).
- Switching after bad years.
- Mismatch of dates: quarterly NAV with three months' delay compared with today's index.
- Weighting: is a private benchmark weighted with *actual* allocation (then selection is neutral) or *target*?
- Rewarding private assets for smoothing.
- Comparison of leveraged with unleveraged.
!! Example: the wrong ruler
A pension fund reports +180 basis points above policy. The policy contains private equity at its own peer median. Against a reference portfolio 70/30 the total result is −20. Both are true, only the second answers the pensioners' question.
!!

## Checking a benchmark
| Quality | Listed index | Peer group | CPI + 5% |
|---|---|---|---|
| Known beforehand | ✓ | ✗ | ✓ |
| Can be bought | ✓ | ✗ | ✗ |
| Measurable | ✓ | late | ✓ |
| Fits the strategy | partly | ✓ | ✗ |
| Not embellished | ✓ | ✗ | ✓ |
!! Example: one fund, three answers
Property fund 7.2% a year. Peer median 6.5%: top third. Listed property 8.1%: worse. With leverage of 50% against 30% for peers, unlevered: $\frac{7.2+1.0\cdot4}{2}=5.6\%$ (debt cost 4%), peers $\frac{6.5+0.43\cdot4}{1.43}=5.75\%$: the manager owes the advantage solely to more debt.
!!
` },
    liquid: {
      t: 'Illiquidity: premium, measurement, allocation', d: 'forms of liquidity, theory, evidence, secondary market, how much is bearable, tiers, stress',
      x: String.raw`
## From the ground up
You own a flat worth 300,000 and 200 in cash. Are you rich or poor? If a bill for 10,000 arrives tomorrow: poor. **Liquidity** is the ability to turn value into money *when it's needed*, and it is a strange good: nobody notices it as long as it's there. In good times one gives it away for free, and in bad ones it can hardly be bought at any price.

**Should one be paid for giving it up?** In theory yes. If two houses are equal but one can be sold only after five years, everyone would pay less for it, so its return is higher: the **illiquidity premium**. But the size depends on *who* else is buying. If only patient people are interested in it, they compete the premium away. That is why it is hard to find in private markets: depending on the study between 0 and 4%. What is certain is the *cost* of illiquidity. Whether there is compensation must be examined every time.

**Who can afford it?** Not the one who is rich, but the one who has few *obligations*. A young sovereign fund without withdrawals: up to 50%. A university fund that finances a third of the budget: less than one would think. A pension fund whose members are retiring: little. The decisive figure is not the average need but that of the worst two years, when markets are down, calls continue, and nobody buys.

**What happens when one is wrong?** 2008: endowment funds had promised future payments to private funds. Distributions stopped, calls came, shares had halved. Some sold fund shares at 50 to 60% of their value, others borrowed at high rates or stopped building. It wasn't the investments that failed, but the plan.

**Ways out exist but cost money:** secondary market (selling to specialised funds at a discount of 5 to 40%), borrowing against the portfolio, redemption with gates, or simply more in cash and government bonds.

## What is liquidity?
Asset liquidity :: How quickly, in what amount, at what discount can I sell?
Funding liquidity :: Can I meet payments and margin calls? They fail together: whoever needs money sells, prices fall, collateral shrinks, others need money.

## Why should there be a premium?
1. Trading costs: whoever holds long can spread them (Amihud and Mendelson: investors with long horizons hold illiquid assets, **clientele effect**).
2. Risk that illiquidity strikes in bad times (liquidity beta).
3. Loss of flexibility: no rebalancing, no use of opportunities. As an option: value of an *average-price* or *lookback put* over the holding period (Longstaff): upper limit.
!! Example: price of a lock-up
Without lock-up the holder could sell at any time. For volatility 20% and two years an at-the-money put costs about $0.4\cdot20\%\sqrt2=11\%$; average put about 6.5%. Spread over two years 3% a year *at most*: only those with perfect timing lose so much. Realistic: 0.5 to 2%.
!!
**Model of Ang, Papanikolaou, Westerfield:** if trading is possible on average only every ten years, the optimal risky weight falls from about 59% to 5%, and an additional 6% return a year would be required. If one can trade once a year on average: about 37%, and roughly 0.9%.

## Is it paid?
Measured as: difference between similar liquid and illiquid assets (off- and on-the-run bonds, restricted shares), fund returns after correction for leverage, size, sector. Results: credit yes (1 to 2%), infrastructure debt some, property little, buyouts disputed after fees, small-cap shares some. Within a class clearer than between classes. **Reason for doubt:** many buyers today look for the *smoothing*, not despite but because of it, and pay for it.
**Complexity premium** is a different thing: reward for effort of understanding.

## How much is bearable?
Tiers :: 1. Daily (cash, government bonds). 2. Weeks (shares). 3. Quarters (hedge funds). 4. Years (private).
Coverage ratio :: (liquid assets + inflows) ÷ (outflows + capital calls + margin) in stress of 12 months: above 1.5, for example.
!! Example: stress test of an endowment
1,000, of which 450 private with 200 unfunded commitments, 400 shares, 150 bonds. Crash: shares −40%, private −10% (so far). Total $405+240+150=795$. Private share: 51%. Year's needs: spending 45, capital calls 60 = 105; distributions only 20. Net 85 from 390 liquid: possible, but if it lasts three years, two thirds of the liquidity are gone.
!!

## Ways out
**Secondary market:** discounts: buyout 5 to 10% in normal times, 40% in 2009. $\text{price}=\frac{PV(\text{expected cash flows at the buyer's rate})}{NAV}$; the higher the buyer's required return, the lower. Also: credit line, NAV loan, continuation fund, derivatives overlay.
!! Example
NAV 100, expected distributions 60 in 2 years and 80 in 4; buyer requires 15%: $45.4+45.7=91$: discount 9%.
!!
Side letters, redemption terms: *suspension*, *gate*, **side pocket**. The more illiquid the assets, the longer the terms must be; a mismatch favours those who run first.

## How much is bearable?
!! Example: stress test of liquidity
Fund 1,000: listed shares 350, bonds 150, hedge funds 150 (quarterly, 25% gate), private 350; outstanding commitments 200; spending 45 a year.
*Shock:* shares −40% → 210, bonds 150, hedge funds 120, private reported −15% → 298. Total 778: private share 38% (denominator effect). Needs in 12 months: spending 45 + calls 80 − distributions 15 = 110. Available: shares 210 + bonds 150 + hedge funds 82 $=442$: covers four years: bearable. With 600 in private assets and commitments of 400: available about 190, needs 190: *one* year.
!!
Liquidity tiers :: Tier 1 daily; tier 2 within a quarter; tier 3 within a year; tier 4 beyond: with minimum percentages for each, *under stress*.
` },
    pacing: {
      t: 'Commitments, capital calls and cash flows', d: 'life of a fund, Takahashi–Alexander, commitment planning, overcommitment, sources of liquidity, cash drag, top-down and bottom-up',
      x: String.raw`
## From the ground up
You want to have 100 in private equity. So you sign for 100? Then you will never have 100. Of the money you commit in 2025 perhaps 25 will be called this year, 30 next year, and by the time the last part is called, the first is flowing back. At its peak a single commitment of 100 has perhaps 65 to 75 actually at work. It's like filling a bath with the plug out: to keep the water at a certain level you have to let water in *continuously*.

**That is why there is a plan.** The question "how much should I commit each year in order to have 15% in the long run?" can be answered with a model. The best-known, by Takahashi and Alexander (Yale), needs only a few assumptions: how quickly is money called (e.g. 25%, 33%, 50% of what remains)? How does the invested money grow? How quickly is it returned (slowly at first, then faster)? From these come three curves: calls, distributions, value. Rule of thumb: annual commitments of around a fifth to a quarter of the target amount, evenly.

**Why evenly?** Nobody knows which vintage will be good. In 2007 everybody wanted to commit, in 2009 nobody. The vintages of 2009 to 2011 were excellent. Whoever commits the same amount each year automatically buys in the bad years.

**The dilemma of waiting money.** What do you do with the money that has been promised but not called? In cash: safe but expensive (**cash drag**). In shares: earns more, but falls just when you might need it. Many **overcommit**: sign for 130 in order to have 100 working. It works as long as distributions arrive. If they stop, 130 will be due.

## In detail
A commitment of 100 to a private fund is not an investment of 100 but the *promise* to pay whenever called. On average the invested amount never exceeds 60 to 80% of the commitment, because money flows back before everything has been called.

## Life of a fund
Years 1 to 5: capital calls; years 3 to 12: distributions; peak of NAV about year 5 to 6. Notice for a call: ten working days. Whoever does not pay (**default**) loses up to half of the share.

## The Takahashi–Alexander (Yale) model
$$C_t=RC_t\,(CC-PIC_t)$$
$$D_t=RD_t\,\left[NAV_{t-1}(1+G)\right],\qquad RD_t=\max\left[Y,\left(\frac tL\right)^B\right]$$
$$NAV_t=NAV_{t-1}(1+G)+C_t-D_t$$
$CC$ commitment, $PIC$ paid in so far, $RC$ call rate, $G$ growth, $Y$ minimum yield, $L$ life, $B$ "bow" (the larger, the later the distributions).
!! Example
$CC=100$; $RC$ 25%, 33%, then 50%; $G=13\%$; $L=12$; $B=2.5$.
| Year | Call | Rate of distribution | Distribution | NAV |
|---|---|---|---|---|
| 1 | 25.0 | 0.2% | 0 | 25.0 |
| 2 | 24.8 | 1.1% | 0.3 | 52.7 |
| 3 | 25.1 | 3.1% | 1.9 | 82.8 |
| 4 | 12.6 | 6.4% | 6.0 | 100.1 |
!!
Simple, transparent; weaknesses: deterministic, same growth for all years. Extension: probability distribution, dependence on markets.

## How much to commit each year?
Aim: a stable *NAV* share. In the steady state for typical buyout parameters yearly commitment ≈ target NAV ÷ 5 to 6, plus growth. Target 200 in a portfolio of 1,000: commit about 35 to 40 every year. Not everything at once: **vintage diversification** (nobody knows the good years beforehand).

**Overcommitment:** promise more than one has, trusting in returning flows.
$$\text{overcommitment ratio}=\frac{\text{commitments}}{\text{resources available}}$$
Usually 110 to 140%. Danger: in a crisis calls continue and distributions dry up (2008/09: −60 to −80%). Pro-cyclical: exactly when shares have halved.

## Sources of liquidity
Distributions of older funds, liquid assets, credit line (cancelled when needed most?), sale on the secondary market, new contributions.

## The cost of waiting
Where does the uncalled money lie? In cash: safe, **cash drag**. In shares: return, risk of having to sell low. *Return on commitment* instead of *return on called capital*:
!! Example
IRR 15% on an average of 60% invested; 40% in cash at 3%: $0.6\cdot15+0.4\cdot3=10.2\%$ on the whole amount. The advertised 15% never applied to all the money.
!!
Middle way: tiered: next year's calls in cash and short bonds, the rest in an index fund. A 60/40 mixture with stress test.

## Portfolio construction
Bottom-up :: Good managers first, weights result.
Top-down :: Stages, regions, sectors, vintages by plan. **Core–satellite**: proven funds plus new, specialised ones. Diversification: from about 20 to 30 funds specific risk almost gone; too many mean average with double fees. Naive equal weighting per vintage is hard to beat.

## The model in figures
$$C_t=RC_t\,(CC-PIC_t),\quad D_t=RD_t\,NAV_{t-1}(1+G),\quad NAV_t=NAV_{t-1}(1+G)+C_t-D_t$$
!! Example
Commitment 100; calls 25%, 33%, 50% of the remainder, then 50%; growth 12%; distribution rate $\left(\frac{t}{12}\right)^{2.5}$.
Year 1: call 25; NAV 25. Year 2: call $0.33\cdot75=24.8$; distribution $0.011\cdot28=0.3$; NAV 52.5. Year 3: call 25.1; distribution $0.031\cdot58.8=1.8$; NAV 82.0. Year 4: call 12.6; distribution $0.064\cdot91.9=5.9$; NAV 98.5.
Although only 100 was committed, at the end of year 4 87.5 have been paid in, and 98.5 is at work; distributions peak at about 34 in year 8.
!!
Self-funding :: A mature programme finances calls from distributions, until in a crisis distributions fall by 60 to 70% and calls by only 20 to 30%.
` },
    risk: {
      t: 'Risk management of alternative portfolios', d: 'risk types in private equity, VaR and cash flow at risk, hedging, margin, rebalancing with illiquid assets, aggregation, systems',
      x: String.raw`
## From the ground up
A pilot has two sorts of instruments: those showing where the plane is and those showing how much fuel remains. Investors in private funds often look only at the first (value, volatility), and crash because of the second. **Risk management for alternative investments** has to monitor both, and faces the problem that the instruments react with a delay.

**What risks does an investor in private funds have at all?** The *market* pulls valuations down, only later. *Liquidity*: no way out. *Commitments*: must pay even if it doesn't suit. If you don't pay, you lose up to everything paid in so far. *Manager*: average may be fine and yours is terrible. *Currency*: over ten years, with unknown dates and amounts. *Concentration*: ten funds, but all financed software companies in 2021.

**Can these risks be measured?** With private funds the ordinary value-at-risk based on reported figures is worthless, since these are smoothed. Better: take listed companies with corresponding leverage as a substitute; simulate cash flows instead of values (**cash flow at risk**: how much could we have to pay net in the worst 5% of cases within a year?); ask what the fund would bring at the end of its life, not what it's worth in between.

**Hedging sounds better than it is.** If you protect a foreign property with a currency forward, then with a movement of 15% cash is due *today*, while the gain on the building exists only on paper. More than one fund has got into difficulties through a "protective" transaction. So hedge partially, in staggered maturities, and keep a reserve for margin.

**And rebalancing?** What can't be sold can't be rebalanced. When shares fall by half, the private share suddenly jumps from 20 to 32% (**denominator effect**). Whoever has fixed limits has to stop new commitments, precisely when they would be most worthwhile. Hence broad ranges, and compensation through the liquid part.

## Which risks does an LP bear?
Market :: Listed valuations drag NAV along.
Funding :: Capital calls at the wrong moment.
Liquidity :: No way out.
Capital :: Permanent loss: about 1% of diversified buyout portfolios, but a fifth of individual funds lose money, venture more.
Manager, currency, valuation, concentration, key person.

## Measuring
Return-based :: Time series of NAV: smoothed, correct first.
Cash-flow-based :: Simulate growth, calls and distributions; present value distribution. **VaR** as quantile of future value over a year; **cash flow at risk**: "with 95% probability no more than 80 net payments".
Look-through :: Company level: comparable volatility × leverage.
$$\beta_{\text{fund}}\approx\beta_{\text{sector}}\left(1+\frac DE(1-t)\right)$$
Sector beta 0.8 unlevered, $D/E=1.2$, tax 25%: 1.5. A buyout portfolio behaves like leveraged shares.

## Hedging
Which risks? The unrewarded ones (currency, interest) rather than what one is paid for (company selection).
**Short index futures:** the hedge pays or demands *cash now*, the private gain is on paper: rising markets cause margin calls (Metallgesellschaft in small). Limited: put options: known cost.
$$h^*=\rho\,\frac{\sigma_S}{\sigma_F}$$
**Option strategies:** covered call, protective put, collar; effect on the portfolio by delta. **Diversification return** (rebalancing): approx. $\frac12\left(\overline{\sigma^2}-\sigma_p^2\right)$: difference between average and portfolio variance.
!! Example
Two uncorrelated assets, each 30% volatility, half each: average variance 0.09, portfolio 0.045. Diversification return 2.25% a year in *compound* growth. No magic: it results from a smaller deduction $\frac{\sigma^2}2$.
!!

## Futures-based strategies: margin
Margin-to-equity ratio 10 to 20%. VaR of the margin portfolio as measure of risk. Funding needs in days, not months.

## Rebalancing
Calendar :: Quarterly, yearly.
Range :: When limits are breached. Range + partial return to target: cheaper.
**Momentum or mean reversion?** Rebalancing sells winners: a *short* volatility position (concave): wins in sideways markets, loses against buy-and-hold in long trends.
Illiquid assets cannot be rebalanced: adjust the *liquid* rest with a view to total risk: if private equity grows above target, reduce *shares* (similar beta), not everything proportionally. Instruments: futures overlay, secondary sale, slower commitments, wide ranges.

## Aggregation and systems
Different dates, frequencies, valuation methods, pooled funds without positions. Three levels: position data (best), exposure reports, returns. Weekly to annual: $\sqrt T$ only without autocorrelation. A single **risk language** (factors) for listed and private. Data warehouse, independent risk function reporting outside the investment department, cyber security, tested plans for failure.
**Governance:** first line: investment team; second: risk; third: audit.

> Ask not only "how volatile?" but: How much could I lose for ever? How much must I pay, and when? What do I do if both happen at once?

## Hedging that costs liquidity
!! Example
Property in the USA, 50 million dollars, investor in euros, fully hedged at 1.10 dollars per euro by annual forwards. The dollar *rises* to 0.98: building in euros from 45.5 to 51.0: +5.6 on paper. The forward: loss 5.6 million, payable *in cash*. The fund has 2 million in its account. Either sell something or borrow.
With a 50% hedge: 2.8. With options instead: maximum the premium (about 1.4), no margin.
!!
Aggregation :: Combine all funds by *factors* (shares, credit, rates, inflation, currency) rather than by names: only then does one see that private credit, buyout and high-yield bonds are three doors to the same room.
` },
    dd: {
      t: 'Due diligence and red flags', d: 'investment, business, operational, legal; process; Madoff and others; fraud prediction; terms; documents; decision',
      x: String.raw`
## From the ground up
Buying a used car, a sensible person takes someone along who knows about cars, looks at the service book and has it tested. Buying a fund for ten million, astonishingly many rely on a pleasant presentation. **Due diligence** is the service book.

**Its basic attitude is friendly mistrust.** Not "this person is a cheat", but "I would believe the same thing if it were untrue; so let me check". Three separate examinations, best done by different people. *Investment*: is the idea good, and is the success really due to it? *Operations*: do the assets exist, who can move them, who determines the value? *Law and terms*: what have I actually signed?

**Why are the operations so important?** With a poor idea you lose 20%. With a fraud you lose everything. And while you are paid for market risk, nobody pays you for the risk that the accountant is the brother-in-law. Thus there should be a veto: whoever fails operationally is out, no matter how brilliant.

**Signs that should always make you stop:** returns that are too even; an auditor nobody knows; one person who can do everything alone; assets held by the manager's own company; irritation at simple questions; pressure of time; reports only on paper and late. Each of them was visible with Madoff.

**And why did so many clever people overlook it?** Because each thought the others had checked. A long list of famous investors is no evidence, just a list of people who perhaps thought the same thing. The only evidence is what you have verified *yourself, at the source*: call the custodian, not the number on the manager's letterhead.

**After signing it begins again.** Teams change, funds grow, strategies drift. A fund that was good in 2019 is a different fund in 2025.

## In detail
**Due diligence** is the examination before signing; **monitoring** is the same afterwards. Losses with alternative funds come in about half of the failures from *operational* problems, not from bad markets.

## Three questions before all details
1. *What* exactly does the manager do, where does the money come from? 2. Why does this opportunity exist, who is on the other side? 3. How do I know that the reported figures are true?

## Four areas
**Investment process:** strategy, source of ideas, decision, sizes, sell discipline, risk limits, leverage, liquidity, capacity, **style drift**. Life cycle: small young funds are often better but riskier; large ones become asset gatherers.
**Business:** ownership, people, key person, turnover, own capital in the fund, profitability, other mandates.
**Operations:**
| Check | Question |
|---|---|
| Cash | who can transfer money? at least two people, one outside |
| Custody | does an *independent* custodian confirm the positions? |
| Valuation | who sets the prices? share of level 3? |
| Administrator, auditor | independent, known, suitable for size? |
| Trade | reconciliation daily? separation of front and back office |
| Technology | access rights, backup, cyber attacks, continuity plan |
**Legal:** documents, lawsuits, registrations, background check of persons, conflicts, insurance.

## Red flags
Returns too smooth; strategy nobody can explain; family members in control functions; tiny auditor; own broker as custodian; refusal of questions ("proprietary"); pressure to sign; frequent changes of auditor; side business; late reports; lifestyle.
!! Case: Madoff
Alleged strategy: buy shares, buy puts, sell calls (**split-strike conversion**). Reported 10 to 12% with volatility of 2.5% and only a handful of negative months in 17 years. What could anyone check? The strategy limits, but does not eliminate market risk; the option volume needed exceeded the whole market; own broker as custodian; auditor with three employees; feeder funds were paid for not asking. Harry Markopolos needed minutes to see that it was impossible. Statistical signs: too few losses, no correlation with the alleged strategy, autocorrelation. Damage: 17 billion paid in, 65 billion on paper.
!!
Other examples: Bayou (invented auditor), Amaranth (concentration in natural gas, 6 billion in weeks), LTCM (leverage 25:1 and illiquid spread positions), Archegos (hidden swaps with several banks).

## Can fraud be predicted?
Studies of regulatory filings: earlier violations, conflicts of interest (own broker, soft dollars), little transparency, and many retail clients raise the probability. A simple model captures a large share of cases if the top 5% of the list are examined. But false alarms are frequent, and prosecuted fraud is only the discovered part.

## Terms
Fees, hurdle, high-water mark; lock-up, notice, gate, side pocket; key person, no-fault divorce, removal for cause; transparency; side letters; indemnity. The aim is not hardness but **alignment**.
Moral hazard :: After signing, the manager takes more risk or less effort.
Adverse selection :: Bad managers advertise most.
Holdup :: After the commitment the LP is locked in, and is asked for concessions.

## Process and decision
Screen (100) → questionnaire (**DDQ**; standards by AIMA, ILPA) → meetings, visits (10) → references, *also those not named* → operational review with **veto** → committee → contract (1 to 2). Typical expense: 50 to 100 hours or more per manager.
Weigh findings: *correctable* (missing manual), *price-relevant* (weak succession), *fatal* (no independent custodian). Document a rejection as well as an acceptance.
!! Example: persistence
Venture: top-quartile managers repeat above average; buyouts since 2000: hardly any longer. So past success is worth more in one field than in the other, and never replaces process.
!!

## Three examinations on one page
| Investment | Operations | Terms |
|---|---|---|
| Explain the strategy in five sentences | Who confirms the assets? | Notice, gates, side pockets |
| Reproduce the return with factors | Who values, with which prices? | Fees, hurdle, expenses |
| Worst loss and what was learned | Four-eyes principle for payments | Key person, removal |
| Capacity | Auditor, administrator, lawyer | Side letters |
| Leverage and lenders | Technology, emergency plan | Rights to information |
!! Example: probability helps
A warning sign appears in 60% of later problem funds, and in 10% of good ones. Problem funds make up 3%. If you see *one*: $\frac{0.03\cdot0.6}{0.03\cdot0.6+0.97\cdot0.1}=16\%$. Two independent ones: 53%. One sign is a reason to ask; two are a reason to leave.
!!
` },
    access: {
      t: 'Direct investing, co-investment, size and continuation funds', d: 'costs, capabilities, evidence, scale, secondary deals, conflicts, value creation of the investor',
      x: String.raw`
## From the ground up
A large investor adds up what private equity has cost over the last ten years, and turns pale: 5 to 6% a year. "For this amount we could employ 200 people and do it ourselves!" The idea is correct and has nevertheless failed often. To understand why, it helps to list what the fee buys: finding deals, judging them, negotiating, improving companies, selling, and the credibility that sellers even call.

**Between "buy everything through funds" and "do everything oneself" lies a ladder.** *Fund of funds*: someone chooses for you: diversified, two layers of fees. *Funds*: choose yourself. *Co-investment*: the fund manager offers you to participate directly in an individual company, usually without fees: saving, but you have to decide within weeks. And why is it being offered? Perhaps because it's too big for the fund; perhaps because it isn't good enough (**adverse selection**). *Direct*: find, buy, manage by yourself: requires a team with market salaries, which is hard for a public institution to explain.

**What do studies say?** Solo purchases by large investors did on average better than funds after costs, especially close to home and in simple industries. Co-investments about the same as the funds they came from, but cheaper. The advantage arises almost entirely from saved fees, not from better selection.

**Does size help?** It lowers costs per euro but makes the choice smaller: whoever has to place 500 million at a time can't buy a good company for 30 million. Funds which quadruple their size usually lose return.

**Continuation funds** are the newest variant: the manager sells a company from the old fund to a new one that also belongs to them. Good reason: more time for a winner. Bad reason: new fees. The manager sits on *both* sides of the table; so an independent price, advisory board, and a real choice for investors (cash or roll over) are necessary.

## In detail
If fees cost 5% a year, why not do it oneself? Because fees also buy something. The question is *what one can do better than those one pays*.

## The ladder
| Step | Annual cost (guide) | Control | Requires |
|---|---|---|---|
| Fund of funds | 6 to 7% | none | hardly anything |
| Fund | 4 to 6% | little | selection |
| Co-investment | 1 to 2% | some | quick decisions, sector knowledge |
| Solo direct | 0.5 to 1% + own team | full | professional team, governance, patience |

!! Example: when does a team pay?
Own team costs 12 million a year. Fund costs 5%, direct 0.7%. Break-even volume: $\frac{12}{0.05-0.007}=279$ million, *if* the gross return is equal. If one's own is 1.5% lower: 429 million.
!!

## Evidence
Co-investments: on average like the funds, cheaper, so slightly better net; no strong proof of adverse selection, but large late-cycle deals were weak. Solo deals: good where the investor is close (local, simple, understood: property, infrastructure), weak in distant venture. Canadian pension funds show: possible with market pay, independent boards, scale.

## Scale
**Advantages:** negotiation, access, fixed costs spread, specialists. **Disadvantages:** price impact, few suitable deals, bureaucracy, dilution of the best ideas: a fund doubling in size loses about a percentage point a year in many studies of buyouts.
Scope: many strategies under one roof: knowledge shared, attention divided. **Speed**: decisions in days against committees every quarter.
For LPs: cost falls with size: a fund of 100 billion pays perhaps 30 to 50 basis points in total, one of 1 billion 70 to 100.
$$\text{net alpha}(A)=\alpha_0-k\sqrt A-\frac FA$$
Falls with impact $k\sqrt A$, rises as fixed costs $F$ are spread: there is an optimal size in between.

## Continuation funds
The GP sells one or more companies from an old fund to a new one *managed by itself*. LPs choose: **sell** (cash) or **roll** (stay). New money from secondary buyers.
*Reasons:* fund life expires, company still growing; capital for expansion; liquidity without exit market. *Problem:* the GP is seller *and* buyer: high price (carry now, old LPs) or low price (new buyers, new carry)?
Protection: competitive bidding, fairness opinion, advisory committee approval, at least 20 working days, GP rolls its carry, same information for all, status quo option.
!! Example: roll or sell?
Offer 100 for the share. Continuation: expected 180 in four years before 1% fee and 15% carry above 8%. After costs about 165: 13.3% a year. LPs who need 10% and trust the manager stay; those needing liquidity or already heavily invested sell. If one has no time to examine: selling is the default, and this is exactly what buyers count on.
!!

## How does the investor create value itself?
Total return of an institution = reference + strategic allocation + selection + *costs avoided* + *mistakes avoided*. For most, the last two are the surest.
Ask before every step: What do we do better than others? Who is on the other side? Who decides when it goes wrong? Can we hold on to our people?

## Does an own team pay?
!! Example
2 billion in private equity. Through funds: 1.5% management + carry equal to 2.0% + costs 0.7% = 4.2%: 84 million a year. Own team for half: 35 people at 280,000 plus advisers and failed deals 12 million: 22 million on 1 billion = 2.2%; saving 20 million.
Breakeven: if one's own deals earn 2.0% a year less than those of the funds before fees, the advantage has gone. With 200 million instead of 1 billion the same (minimum) team costs 11%: impossible.
!!
Secondaries :: Purchase of existing fund stakes: shorter duration, known contents, no J-curve; price as % of the last net asset value.
` },
    tpa: {
      t: 'Total portfolio approach and the task of the CIO', d: 'silos and one portfolio, reference portfolio, competition for capital, governance, diagnosis, change plan',
      x: String.raw`
## From the ground up
Imagine a football club with separate departments for defence, midfield and attack, each with its own budget and its own ranking list of the best players. Defence buys the best defender, although the team really needs a goalkeeper. That is how many large investors work: a share department, a bond department, an alternatives department, each measured against its own index. **The total portfolio approach (TPA)** says: there's only *one* team. Every purchase must improve the whole.

**What changes in practice?** Classic: the board decides "55% shares, 25% bonds, 20% alternatives", and everyone fills their box. A toll road belongs to infrastructure; if the box is full, it isn't bought, however good. In TPA the board decides only *how much risk* in total, expressed in a simple reference portfolio (say 70% world shares, 30% bonds, for almost nothing at an index provider). Every idea then has to answer one question: *does it make the whole better than what it replaces?* The toll road is regarded as a mixture: 40% share risk, 60% bond risk. It is financed by selling just that mixture. If it brings more, buy.

**What's the advantage?** Hidden duplication becomes visible: private credit, high-yield bonds and buyouts all depend on the same thing. Good opportunities don't fail because of full boxes. Everyone is responsible for the result of the whole.

**What's the price?** It's harder. One needs a common language for risk (factors), people from different departments who really talk to each other, bonuses tied to the overall result, and a board that delegates and still understands. If something goes wrong, nobody is responsible. In a survey of large funds the TPA users were ahead by 1 to 2% a year, but they were also the better-organised ones: cause and effect are open.

## Strategic allocation and its limits
Classic: the board fixes 55% shares, 25% bonds, 20% alternatives; every department fills its *bucket* and is measured against its *own* index. Weaknesses:
- Buckets overlap: high-yield bonds, private credit and shares are all growth risk.
- New ideas that fit no bucket are homeless (infrastructure debt with equity participation).
- Each team optimises its part, nobody the whole. The bucket must be filled even if prices are bad.
- Reviewed only every three to five years.

## Total portfolio approach (TPA)
One portfolio, one goal, one team. Every investment **competes for capital** by its contribution to the total: return, factor risk, liquidity, cost.
| | Strategic allocation | TPA |
|---|---|---|
| Benchmark | sum of class indexes | simple **reference portfolio** |
| Language | classes | risk factors |
| Decision | board fixes weights | board fixes *risk appetite*, CIO the portfolio |
| Success | relative to buckets | goal reached, value added over reference |
| Culture | specialists in silos | cooperation, common incentive |

!! Example: financing a new investment
Infrastructure stake of 100: factor profile like 60 shares + 40 bonds (inflation-linked). In TPA it is *financed* by selling 60 shares and 40 bonds: total risk unchanged. Expected return 7.5%; the financing portfolio $0.6\cdot7+0.4\cdot4=5.8\%$. The hurdle is 5.8% + costs + illiquidity; surplus 1.7% before these. In a bucket model the question would only have been: "Do we have room in infrastructure?"
!!

**Requirements:** high delegation by the board, strong risk systems, trust, pay linked to total success. **Dangers:** concentration of power in the CIO, factor models wrongly believed, responsibility blurred, difficult to explain. Many choose intermediate forms. Users: CPP Investments, NZ Super, Future Fund, GIC; CalPERS decided in favour of it in 2025. Reported advantages in studies (about 1% a year) come from self-selected, well-run institutions: cause and effect unclear.

## A new CIO: the first year
1. **Listen and diagnose** (100 days): goals, obligations, risk actually taken, costs, contracts, people. What was decided for what reason?
2. **Governance:** Who may decide what? Delegation limits, frequency of meetings, benchmark. Bad governance costs 1 to 3% a year according to surveys: more than any selection gains.
3. **Quick wins:** cut duplicate mandates, renegotiate fees, invest idle cash, securities lending, reduce unwanted risks. Low risk, builds trust.
4. **Beliefs in writing:** Is there a premium for illiquidity? Are markets efficient? Do we time?
5. **Plan** of three years, measured, communicated, with a communication line for bad years *agreed beforehand*.
!! Example: value of the quick wins
Fund 5 billion. Passive instead of active in large caps (1.5 billion, 35 basis points): 5.25 million a year. 18 managers to 9 with volume discounts: 3 million. Cash 4% → 1.5% through futures overlay: 125 million × 4% = 5 million. Together 13 million = 27 basis points, without any forecast.
!!

## Rules of thumb and models
Models of tactical allocation (mean, variance, momentum) are only as good as their estimation: a model with uncertain parameters should trade *less*: optimal position $\frac{\hat\mu}{\gamma\sigma^2}$ reduced by a factor for estimation error, $\frac{\hat\mu^2}{\hat\mu^2+SE^2}$. If expected excess return is 4% with standard error 4%: only half. This one line explains why cautious allocation often beats clever allocation.

## An investment competes for capital
!! Example
Reference portfolio 70/30, expected 5.8%. Offer: infrastructure at 8.0% after costs, factor exposures 0.5 shares, 0.4 bonds, the rest inflation-linked. Financing: sell 50 shares (expected 7.0%) and 50 bonds (3.0%): 5.0%. Extra return **3.0%** for: illiquidity (own requirement 1.5%), special risk (0.8%). Remaining 0.7%: buy, but moderately.
In the old system the same offer would have been rejected because "infrastructure is at 10.2% of 10%".
!!
Chief investment officer :: Under TPA rather a conductor than head of department: decides what risk is worth where; prepares the board for years in which the fund deviates from the reference portfolio.
` },
    replic: {
      t: 'Liquid alternatives and replication', d: 'reasons, factor-based, payoff distribution, algorithmic replication, fund of funds, mutual fund versions, listed alternatives, leveraged and structured products',
      x: String.raw`
## From the ground up
A famous restaurant charges 200 for its menu. Somebody analyses the dishes and finds: 80% are good ingredients that can be bought at any market. Cooking it yourself you get 80% of the pleasure for 20 euros. **Replication** of hedge funds follows the same thought: which part of the return is a purchasable ingredient (shares, credit, currencies, volatility), and which part really is the art of the chef?

**Three ways of cooking it.** *Factor-based*: a regression determines which mixture of futures would best have imitated the monthly returns of a hedge fund index, and one buys the mixture. Cheap and liquid, but always a few months behind, since the past is being imitated. *Rule-based (algorithmic)*: one copies the *activity*: buy every announced takeover target, sell the bidder. No genius, but the average of the strategy. *By distribution*: one doesn't try to reproduce the monthly result but the *shape* of the distribution, by dynamic trading. Mathematically pretty, rarely used.

**What are the results?** Copies achieve correlations of 0.7 to 0.9 with the index and after costs have often been equal to it. This is less praise for the copy than criticism of the average original. The best funds can't be copied, but neither can you easily get into them.

**For whom are "liquid alternatives" in a fund with daily redemption?** For people who have no access to the originals. But one should know what is missing: daily liquidity forces one to forgo exactly what is illiquid (and is perhaps paid best); leverage and short selling are restricted. So on average they earn 1 to 2% less than the hedge funds of the same style, and cost less. As *diversification* with moderate expectations: fine. As "hedge fund for everyone": disappointment.

## In detail
If a large part of hedge fund returns comes from known sources, why pay 2 and 20 for it?
$$R=\underbrace{\text{traditional beta}}_{\text{0.1\%}}+\underbrace{\text{alternative beta}}_{\text{0.5–1\%}}+\underbrace{\text{alpha}}_{\text{2 and 20}}$$
The percentages are appropriate prices, not returns.

## Three methods
Factor-based :: Regression of the index on liquid factors (shares, small minus large, credit, term, dollar, emerging markets), rolling 24 to 36 months, then hold these with futures.
Payoff distribution :: Dynamic trading produces a return with the desired *distribution* (volatility, skewness, correlation), not the monthly figures. The mean is not guaranteed.
Algorithmic (bottom-up) :: The rules of the strategy itself: buy every announced merger target, trend following with moving averages, sell volatility. Closest to the substance.
!! Example: factor replication
$R_{HF}=0.35\,\text{shares}+0.20\,\text{credit}+0.10\,\text{small-cap}+0.35\,\text{cash}+\alpha$, $R^2=0.80$. Annual return of the index 6.5%, of the copy 5.6% before costs of 0.6%. Alpha for investors in the *index*: 0.9%, net 1.5%. Volatility similar. For 0.6% one receives most of it, but nothing in the case of new ideas, since the regression looks at the past.
!!
Advantages: cheap, liquid, transparent, no risk of fraud. Disadvantages: delay, no alpha, no illiquidity premium, fails with nonlinear strategies.

**Hedge fund beta** has risen over decades and alpha has fallen: more money for the same opportunities, copyable strategies.

## Diversified access
Fund of funds :: Selection, due diligence, access, smaller minimum; second fee layer (1% + 5 to 10%). Good in early stages.
Multistrategy fund :: Capital moved quickly, *netting* of fees, no second layer; operational and single-manager risk; "pass-through" of all costs. Platforms with hundreds of teams and strict stop-loss: leverage 5 to 8.
Investable index :: Worse than the non-investable, because the best funds do not accept money.
Diversification: 10 to 20 funds remove most of the specific risk; skewness and kurtosis change less favourably: bad months coincide.

## In retail form
Alternative mutual funds, UCITS: daily liquidity, limited leverage (**derivative rule**: VaR relative to a reference), max. 15% illiquid, lower fees. Return 1 to 2% below comparable private funds. Suitable: long/short, managed futures, merger arbitrage. Unsuitable: distressed, activist.
Interval funds, evergreen funds, BDCs, non-traded REITs: *semi-liquid*: 5% per quarter; whoever wants out in a crisis waits.

## Listed instead of private
| Private | Listed counterpart |
|---|---|
| Property | REITs |
| Buyout | small leveraged value shares, listed private equity firms |
| Private credit | BDCs, loan ETFs |
| Infrastructure | utilities, listed funds |
| Commodities | futures, producers |
**The case against private equity:** after adjusting for sector, size, value and leverage, average net returns since about 2006 are roughly like shares. For: dispersion, discipline (cannot sell in panic), broader universe, since fewer companies go public. Fair conclusion: the *average* is not worth the trouble, the *selection* may be.

## Products with traps
Leveraged and inverse ETFs (daily reset), autocallables, buffered funds, covered-call ETFs ("12% yield" partly returns your own upside). Take each apart into bond + options and price it.

## A replication
!! Example
Regression of a hedge fund index: $R=0.10\%+0.28\,R_{\text{shares}}+0.22\,R_{\text{credit}}+0.10\,R_{\text{small}}-0.05\,R_{\text{dollar}}$ (monthly), $R^2=0.78$.
Year: shares +10, credit +6, small +8, dollar +4; cash 3% on unused capital of 35%: $2.8+1.3+0.8-0.2+1.1=5.8\%$ minus costs 0.4: **5.4%**. Index after fees: 5.8%. So before luck and time lag only 0.4% was not obtainable cheaply.
!!
Structured products with principal protection, leveraged ETFs :: The latter hit the multiple only *daily*: with fluctuations they lose over time: +10%, −10% with factor 2: $1.2\cdot0.8=0.96$: −4% instead of $2\cdot(-1)=-2$.
` },
    technical: {
      t: 'Directional strategies and signals', d: 'technical, fundamental, behavioural and factor approaches; moving averages, breakouts, momentum, seasonality, evaluation',
      x: String.raw`
## From the ground up
A stone that falls doesn't suddenly stop in mid-air. Do prices behave like that? Whoever believes in *trends* says yes: something that has risen for months tends to go on rising. Whoever believes in *reversal* says no: a rubber band stretched too far snaps back. Surprisingly, both are right, on different time scales: over days and weeks prices tend to swing back, over 3 to 12 months they tend to continue, over 3 to 5 years they swing back again.

**How is that possible without charts being magic?** Trends arise because news reaches people slowly, because large investors buy in instalments, because central banks smooth, and because people jump on after seeing success. Short-term reversals arise because somebody had to sell hastily, and those who took the other side are paid for it. Long-term ones because enthusiasm goes too far. Behind every signal that lasts there is a human reason.

**Technical analysis** uses only price and volume. The simplest tool is a **moving average**: if today's price is above the average of the last 200 days, one is in an upward trend. It doesn't predict anything; it *follows*. So it always comes in too late and goes out too late, and earns only if a trend lasts long enough to compensate for the many small false starts. Typical: 35 to 40% hits, but the average gain is two to three times as large as the average loss.

**Fundamental analysis** asks instead what something is *worth*; **behavioural** what the others are feeling. One can combine all three: buy what is cheap *and* has started to rise.

**The greatest danger** is self-deception: whoever tries 500 rules on past data will find a wonderful one. Costs eat what remains: a rule that trades 40 times a year at 0.1% a time must earn 4% before it earns anything.

## In detail
A directional strategy takes a view on up or down. Four kinds of reasons can stand behind it.

## Technical: from prices and volume
Assumption: trends arise because information spreads slowly, people herd and institutions act in steps.
Simple moving average (SMA) :: Mean of the last $n$ prices. **Exponential**: $EMA_t=\lambda P_t+(1-\lambda)EMA_{t-1}$: recent prices count more.
Crossover :: Buy when the short average rises above the long one (20/100 days).
Channel breakout :: Buy at a new high of $n$ days, sell at a new low of $m$ days.
Relative strength (RSI) :: $100-\frac{100}{1+\frac{\text{average gain}}{\text{average loss}}}$. Above 70 "overbought", below 30 "oversold": for **reversal** strategies.
Pattern recognition :: Shapes; today with machine learning.
!! Example: SMA and EMA
Prices 100, 102, 101, 105, 107. $SMA_3=104.3$. EMA with $\lambda=0.5$, start 100: 101; 101; 103; 105. Price above both: long. If it falls to 103 tomorrow: $SMA_3=105$: signal turns. **Whipsaw**: in sideways markets buying at the top and selling at the bottom again and again.
!!
Risk: position size by volatility: $\text{contracts}=\frac{\text{risk budget}}{\text{point value}\cdot ATR}$. Profile: few large gains, many small losses, positive skewness, like a **long straddle**.

## Fundamental: from economic data
Supply, demand, inventories, rates, valuations. Bottom-up (models of harvest, demand) or top-down. *Market timing* with valuations: long horizon predictability, weak for a year ahead: a high Shiller P/E explains perhaps 40% of ten-year returns and only a few per cent of next year's.

## Behavioural: from other people's errors
| Error | Consequence | Trade |
|---|---|---|
| Underreaction, anchoring | drift after news | momentum |
| Overreaction, herding | exaggeration | reversal after 3 to 5 years |
| Disposition effect | winners sold too early | buy winners |
| Attention, sentiment | favourites overpriced | sell lottery shares |
| Limits to arbitrage | errors persist | needs patience and little leverage |

## Factors
Asset pricing with priced factors as basis: value, carry, momentum, defensive, *across* asset classes. **Time-series momentum**: sign of the asset's own past 12-month return; **cross-sectional**: relative to others. Value and momentum are negatively correlated: combining them improves the Sharpe ratio.
!! Example
Two strategies with Sharpe 0.4 each and correlation −0.5, equal risk: $\frac{0.4+0.4}{\sqrt{2(1-0.5)}}=0.80$. Diversification of *strategies* doubles the ratio; better than any improvement of a single signal.
!!

## Does it work?
Trend following has earned positive returns in more than a century of data, with gaps of up to ten years. Technical rules on single shares: mostly eaten by costs. Test: out-of-sample, costs, number of rules tried, stability in neighbouring parameters (a rule working with 47 days but not with 45 is chance), capacity.

**Combining signals:** average of standardised scores rather than a "best" one; scale down when correlation between markets rises; maximum per market and sector.

## Two averages, one signal
!! Example
Prices of the last ten days: 50, 51, 53, 52, 54, 56, 57, 59, 58, 60. 3-day average $\frac{59+58+60}{3}=59.0$; 10-day average 55.0. Short above long: *long*. The price then falls to 57, 54, 51: 3-day average 54.0; 10-day average 55.8: *sell signal* at 51, although the peak was 60: bought at 53 (when the lines crossed), sold at 51: −2 despite the good direction in between.
!!
Weighted and exponential average :: Recent days count for more: react faster, more false signals.
Breakout (channel) :: Buy if the highest of the last $n$ days is exceeded. Evaluate by hit rate × average gain − miss rate × average loss − costs.
` },
  },
});
