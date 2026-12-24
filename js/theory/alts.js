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
` },
    fees: {
      t: 'Fees, waterfalls and incentives', d: 'management and performance fee, hurdle, catch-up, high-water mark, waterfall types, clawback, fee as an option',
      x: String.raw`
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
` },
    perf: {
      t: 'Measuring performance in private markets', d: 'IRR and its traps, multiples, J-curve, public market equivalent, vintage, subscription lines, measures for hedge funds',
      x: String.raw`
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
` },
    smooth: {
      t: 'Smoothed returns and true risk', d: 'appraisal, autocorrelation, unsmoothing formula, corrected volatility, beta and correlation, transaction indexes, managed prices',
      x: String.raw`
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
` },
    bench: {
      t: 'Benchmarks for alternatives', d: 'purposes, good properties, peer groups, investable indexes, multi-factor, reference portfolio, choice by asset class, traps',
      x: String.raw`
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
` },
    liquid: {
      t: 'Illiquidity: premium, measurement, allocation', d: 'forms of liquidity, theory, evidence, secondary market, how much is bearable, tiers, stress',
      x: String.raw`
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
` },
    pacing: {
      t: 'Commitments, capital calls and cash flows', d: 'life of a fund, Takahashi–Alexander, commitment planning, overcommitment, sources of liquidity, cash drag, top-down and bottom-up',
      x: String.raw`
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
` },
    risk: {
      t: 'Risk management of alternative portfolios', d: 'risk types in private equity, VaR and cash flow at risk, hedging, margin, rebalancing with illiquid assets, aggregation, systems',
      x: String.raw`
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
` },
    dd: {
      t: 'Due diligence and red flags', d: 'investment, business, operational, legal; process; Madoff and others; fraud prediction; terms; documents; decision',
      x: String.raw`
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
` },
    access: {
      t: 'Direct investing, co-investment, size and continuation funds', d: 'costs, capabilities, evidence, scale, secondary deals, conflicts, value creation of the investor',
      x: String.raw`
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
` },
    tpa: {
      t: 'Total portfolio approach and the task of the CIO', d: 'silos and one portfolio, reference portfolio, competition for capital, governance, diagnosis, change plan',
      x: String.raw`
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
` },
    replic: {
      t: 'Liquid alternatives and replication', d: 'reasons, factor-based, payoff distribution, algorithmic replication, fund of funds, mutual fund versions, listed alternatives, leveraged and structured products',
      x: String.raw`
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
` },
    technical: {
      t: 'Directional strategies and signals', d: 'technical, fundamental, behavioural and factor approaches; moving averages, breakouts, momentum, seasonality, evaluation',
      x: String.raw`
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
` },
  },
});
