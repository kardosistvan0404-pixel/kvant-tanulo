/* Hedge fundok: iparág, stratégiák, kockázatok. */
KT.theory('hf', {
  sym: [],
  mods: {
    industry: {
      t: 'What a hedge fund is', d: 'features, history, classification, indexes and biases, risk and return in crises, regulation, prime brokers, capacity',
      x: String.raw`
In 1949 Alfred Winslow Jones, a sociologist, bought undervalued shares, sold overvalued ones short, borrowed money, and took 20% of the profits. He hedged the market in order to live from selection. The name remained, although many hedge funds today hedge little.

## Features
Private pool of professional investors; freedom in instruments; **leverage and short selling**; performance fee; manager's own money invested; limited redemption; little disclosure. Not a class of *assets*, but a class of *compensation and freedom*.

## Who works around it?
Prime broker :: Lends money and securities, settles, reports; competes for funds, and withdraws credit in the crisis.
Administrator :: Calculates NAV, keeps the register. Custodian, auditor, lawyers, directors of the offshore fund.

## Classification
| Group | Strategies | Earns from |
|---|---|---|
| Equity | long/short, neutral, short bias | selection |
| Event-driven | mergers, distressed, activist | outcome of events |
| Relative value | convertible, volatility, fixed income | price differences |
| Macro, managed futures | global macro, trend following | direction of markets |
| Multi | multistrategy, funds of funds | mixture |
Four statistical groups are also useful: *beta-like* (equity long/short), *diversifying* (macro), *absolute return* (neutral), *selling insurance* (relative value, events).

## Fund mortality and indexes
Average life about five to seven years; 8 to 10% close every year. Databases are voluntary:
Survivorship bias :: Dead funds missing: +2 to 4% a year.
Backfill bias :: Good early years added later: +1 to 4%.
Selection, liquidation, participation bias :: The very good ones no longer report, the very bad ones no longer do either.
!! Example
Reported average 9%. Minus survivorship 2.5% and backfill 1.5%: 5%. The "miracle" of the 1990s was half a statistical one.
!!
Indexes differ: equal- or asset-weighted, investable or not, different definitions of strategies: in one month the same strategy may be +2% here and −1% there.

## Do they diversify?
Correlation with shares 0.3 to 0.4 in the 1990s, 0.8 and more since 2005 for the average. In crises: *phase-locking*: strategies that had nothing in common fall together, because they share lenders, investors and positions (August 1998, August 2007, autumn 2008). Macro and trend followers are the exception.
**Nonlinear:** many strategies are like short puts: small regular gains, rare large losses. Mean and variance hide this; look at skewness, drawdown, conditional correlation in the worst months.

## Do they destabilise markets?
*For:* provide liquidity, correct prices, take risks from banks. *Against:* leverage, crowded trades, forced sales. LTCM in 1998 made the point: capital 4.7 billion, positions of 125 billion, derivatives of over 1,000 billion. Since then: reporting (Form PF, AIFMD), higher margin at prime brokers.

## Capacity and the size of the industry
From 40 billion (1990) to more than 4,000 billion dollars. Smaller, younger funds tend to earn more; success attracts money until alpha is consumed (**Berk and Green**: in equilibrium *net* alpha is zero, and skill is reflected in size, not in return).
Emerging managers :: More motivated, flexible, fee discounts; but operational risk.
**In a portfolio:** as replacement for bonds (absolute return) or for shares (long/short)? The choice determines the benchmark, the size, and the disappointment.
` },
    equity: {
      t: 'Equity hedge funds', d: 'sources of return, anomalies, short bias, long/short, market-neutral, mathematics of short positions, fundamental law, risks',
      x: String.raw`
## Three sources of profit
1. **Liquidity provision:** buying when others must sell, and vice versa. Compensation for bearing inventories (like a dealer).
2. **Information:** find it faster (**informationally inefficient** markets, small companies).
3. **Behaviour:** systematic errors of others: anomalies.

## Common anomalies
| Anomaly | Observation |
|---|---|
| Accruals | profits without cash disappoint |
| Momentum | winners of 3 to 12 months continue |
| Earnings surprise | price drifts for weeks (**SUE**, PEAD) |
| Net share issuance | issuers lag, those buying back lead |
| Insider trading | purchases by several managers are a good sign |
| Low volatility | calm shares do better per unit of risk |
| Asset growth, profitability | fast expansion bad, high profit good |
Every test tests *two* things: the anomaly and the model of normal return (**joint hypothesis**).

## Three styles
**Short bias.** Net short. Finds overvalued companies, accounting fraud. Hardest style: the market rises on average, borrowing costs, positions that go wrong *grow* (reverse for long positions), squeezes. Value as insurance.
**Long/short.** Net long 30 to 60%. $\beta\approx0.4$ to 0.6, plus alpha on both sides.
**Market-neutral.** Beta (and sectors, size) zero; leverage 2 to 6; small steady returns.

!! Example: return of a long/short fund
Capital 100; long 90 earning 12%; short 50 in shares rising by 7%; interest on short proceeds 3%, lending fee 0.5%.
Long $+10.8$; short $-3.5$; interest $50\cdot(3-0.5)\%=+1.25$; remaining cash 10 at 3%: $+0.3$. Total 8.85% with net exposure of 40%.
Market +9%, safe 3%, beta about 0.45: expected 5.7%; alpha 3.15%, although *both* sides rose.
!!
**Pairs trading** as smallest unit: long the better, short the weaker in the same industry.
Hedging by *amount* is not hedging by *risk*: long 100 with beta 0.8 and short 100 with beta 1.4: net beta −0.6. Short position for beta zero: $100\cdot\frac{0.8}{1.4}=57$.

## Skill and breadth
$IR=IC\cdot\sqrt{BR}$: the market-neutral manager lives on many small, independent decisions; the concentrated one on deep knowledge. Mean-reversion strategies: many trades, small gains, high costs. **Short interest** as signal: heavily shorted shares lag, on average.

## Short selling in detail
Shares are lent mostly by large funds; *general collateral* cheap (0.25%), **hard to borrow** 10 to 100% a year. Interest on proceeds = **rebate**. Rules: locate a lender beforehand; bans in crises. Recall risk: must return when it hurts most (GameStop, January 2021: from 20 to 483 dollars).

## Risks
Leverage and margin; **crowding**: in August 2007 a large fund liquidated, all quantitative neutral funds held similar positions, losses of 5 to 30% within days, recovered a week later: only those who could hold on. Style exposures instead of alpha (value, momentum). Short squeeze. Decay of anomalies after publication (by about half).
**Limits to arbitrage** both create the opportunity and set its limits.
` },
    event: {
      t: 'Event-driven strategies', d: 'merger arbitrage, implied probability, activists, distressed securities, capital structure, short put profile',
      x: String.raw`
An event has two outcomes: it happens or it does not. The strategy *sells insurance* against it not happening: collects many small premiums and rarely pays a large loss.

## Merger arbitrage
After announcement the target trades just below the offer. The difference (**spread**) pays for time and risk.
Cash offer :: Buy the target.
Exchange of shares :: Buy the target, sell the acquirer short in the exchange ratio. **Collar**: exchange ratio changes within limits.
$$P=p\,\frac{\text{offer}}{1+r_fT}+(1-p)\,\text{fallback price}$$
!! Example
Offer 50 in cash, price 48, before the announcement 38; closing in six months, safe rate 4%.
1. Gross return $\frac{2}{48}=4.2\%$, annualised 8.5%.
2. Implied probability: $48=p\cdot49.02+(1-p)\cdot38$: $p=90.7\%$.
3. If you believe 95%: expected value $0.95\cdot50+0.05\cdot38=49.4$: +2.9% in half a year.
4. Loss if it fails: −21%. Ten successes pay for two failures.
!!
**In options:** long target + short put on failure. The *hedged* position gains in falling markets nothing, but loses when crises stop financing: beta near zero in normal times, 0.5 in crashes (Mitchell and Pulvino).
Risks: antitrust, financing, shareholders, regulators abroad, renegotiation, better offer (a positive risk!). Portfolio of 30 to 60 deals, maximum loss per deal 1 to 2%.

## Activist investing
Buys shares and changes the company. Five instruments: dialogue, letters, proposals, **proxy fight**, lawsuits. Agenda: board, strategy, capital structure, sale, pay. In the USA report at 5% (13D within five business days). **Wolf pack**: several follow without agreement. *Free-rider problem*: pays 100% of costs, receives 5% of gains: therefore only for cheap targets with clear errors.
Agency costs: managers build empires; the activist is the medicine and may have side effects (short-term, cutting research).
Return: +6% around the announcement; long-term results mixed, positive in case of a sale of the company.

## Distressed securities
Debt of companies in or near insolvency. Forced sellers (funds that may only hold investment grade) sell too cheaply.
Active :: Buy the **fulcrum security**: the class in which value runs out, and which receives the new shares: control.
Passive :: Buy and wait.
Short :: Shares that will be worthless; **capital structure arbitrage**: long secured, short unsecured or shares.
!! Example: fulcrum
Company value 500. Secured loans 300, senior bonds 400, subordinated 200. Loans receive 100%, senior bonds 200 of 400: the fulcrum; subordinated and shares nothing. Senior bonds bought at 40: recovery 50 = +25% in, for example, 18 months, 16% a year. If the value turns out at 600: recovery 75, +87%. At 400: 25, −38%.
!!
Bankruptcy process (chapter 11): protection, new financing with priority (**DIP**), plan, voting by classes (two thirds of the amount, half of the number), **cramdown**, absolute priority with exceptions. Risks: duration, courts, valuation, illiquidity: hence longer lock-ups.

## Other events
Spin-offs (neglected, forced sales, incentive for new management), index changes, share issues, special dividends, litigation. **Common risk:** financing dries up for all at the same time.
` },
    relval: {
      t: 'Relative value strategies', d: 'convertible arbitrage, volatility arbitrage, fixed-income arbitrage, leverage, delta and gamma, convergence, crises',
      x: String.raw`
Two things almost equal have different prices. Buy the cheap one, sell the dear one, wait for **convergence**. As the differences are tiny, leverage of 5 to 25 is needed; and that is what makes a safe idea dangerous.

## Convertible arbitrage
A convertible bond = bond + call on the share. Often cheap, because issuers want money quickly and few people can value it.
**Trade:** buy the bond, sell shares short at the ratio of **delta**.
!! Example
Bond 1,000, converts into 20 shares at 45, $\Delta=0.6$, $\Gamma=0.02$ per share. Sell $20\cdot0.6=12$ shares.
- Share +3: option part $20\cdot(0.6\cdot3+\tfrac12\cdot0.02\cdot9)=37.8$; short −36: **+1.8**.
- Share −3: $20\cdot(-1.8+0.09)=-34.2$; short +36: **+1.8**.
Gain in both directions: **positive gamma**. Price: time value lost every day.
!!
Sources of return: coupon + interest on short proceeds + cheap volatility + gamma trading − borrowing costs. Risks: credit spread widens (hedge with CDS), shares cannot be borrowed, financing, illiquidity. In 2008: ban on short selling, prime brokers cancelled, −30% within months: all holders were hedge funds.
**Busted** (far below: bond), **hybrid**, **equity-like** convertibles.

## Volatility arbitrage
Trades *implied* against *realised* volatility.
Dispersion :: Sell index volatility, buy that of individual shares: earns the **correlation premium**.
Tail risk :: Buys far puts: loses in calm times, pays in a crash.
Variance swaps, skew, calendar spreads. **Selling volatility** earns the variance risk premium (3 to 4 points on average) and occasionally loses several years' income.
Hedged option profit per day: $\tfrac12\Gamma S^2\left[(\frac{\Delta S}{S})^2-\sigma_{imp}^2\Delta t\right]$.
!! Example
$\Gamma S^2=5{,}000$; implied 20% (daily 1.26%, squared 0.0159%); share moves 2% (0.04%): $\tfrac12\cdot5{,}000\cdot0.000241=+0.60$ for the owner of the option. If it moves 0.5%: $-0.33$.
!!

## Fixed-income arbitrage
| Trade | Bet |
|---|---|
| On-the-run / off-the-run | older bonds with the same term are cheaper |
| Yield curve: butterfly | centre against wings, duration-neutral |
| Swap spread | swap rate against government yield + financing |
| Basis: cash bond against futures | arbitrage of delivery; leverage via repo |
| Mortgage | MBS against swaps + options: earns option-adjusted spread |
| Carry | high- against low-yield curves |
**Duration-neutral:** amounts in the ratio of basis point values. Example: buy 100 million of 10-year bonds (BPV 85,000), sell 5-year ones (BPV 45 per 100,000): 189 million.
!! Example: leverage
Spread 10 basis points on duration 8: possible gain 0.8%. With leverage 20: 16%. If the spread first widens to 25: loss 1.2% × 20 = 24% of the capital, and the lender calls. LTCM was right about most spreads in the end, but bankrupt before.
!!

## What they have in common
Return like insurance premiums; correlation low in good times, high in a **flight to quality**: all positions are "long illiquid, short liquid". "Picking up pennies in front of a steamroller." Key question in due diligence: how long can you hold if financing disappears? Term of financing ≥ expected time of convergence.
**Multistrategy** funds spread capital across all of these, and cut quickly: so their simultaneous sale of similar positions is a new kind of shared risk.
` },
    macro: {
      t: 'Macro and managed futures', d: 'global macro, thematic trades, trend following, signals, position size, crisis alpha, evidence, risks',
      x: String.raw`
## Global macro
Discretionary bets on rates, currencies, shares, commodities worldwide, based on analysis of economy and politics. The best-known trade: in September 1992 Soros sold about 10 billion pounds short, because the exchange rate in the European system did not fit German rates and British recession. Loss if wrong: small (devaluation impossible in the other direction); gain if right: 15%. Asymmetry was more important than probability.
**Themes:** currency pegs, central bank turning points, carry, inflation, emerging-market crises, politics.
!! Example: structure of a trade
Thesis: country X must cut rates by 1.5 points more than priced. Instrument: receive 2-year swap; duration 1.9. Gain $1.9\cdot1.5\%=2.85\%$ of notional; stop at +0.5 points: −0.95%. Ratio 3:1; with probability above 25% worth it. Size: loss at the stop 0.5% of the fund → notional 53% of the fund.
!!
Risk: few positions, liquidity, event overnight, correlation of seemingly different ideas ("all of them are dollar trades").

## Managed futures (CTA)
Systematic trading of 50 to 200 futures markets, mostly **trend following**.
Signal: moving averages, breakouts, own 12-month return. Position:
$$\text{contracts}=\frac{\text{risk per market}\cdot\text{capital}}{\sigma\cdot\text{price}\cdot\text{point value}}\cdot\text{signal strength}$$
Every market contributes similar risk; in stormy times positions shrink.
!! Example
Capital 100 million, risk per market 0.08% of capital a day, so that about 60 markets together give a volatility near 10% a year. Crude oil: price 80, 1,000 barrels, daily volatility 2%: 1,600 per contract. Risk per market 80,000: 50 contracts, exposure 4 million.
!!
Other systems: counter-trend, carry, pattern recognition, seasonal, relative value. Horizons from hours to months.

## Why should trend following earn anything?
Risk premium: producers hedge, someone must take the other side. Behaviour: slow reaction, then herd. Central banks and stop rules prolong movements. **Zero-sum:** futures as a whole have no return, so gains come from others who pay willingly (hedging) or unwillingly.

## Crisis alpha
Profile like a **long straddle**: gains in long movements in either direction: 2008 (+14 to 20% on average), 2014, 2022 (+20% and more with short bonds and long energy); loses in reversal: March 2009, 2011 to 2013, 2018. Does *not* protect against sudden shocks (October 1987, February 2020), only against long declines.
$$\text{correlation with shares}\approx0\ \text{on average, negative in long bear markets, positive in long bull markets}$$
**Costs:** formerly 2 and 20, today 1 and 15 or less; replication simple. Execution and roll 1 to 3% a year. Capital efficient: margin 10 to 20%, the rest earns interest.

## Risks
Model risk, **whipsaw**, capacity in small markets, crowding, change of regime, model transparency ("black box": what is it *supposed* to do on a bad day?), leverage, liquidity of small contracts, counterparty in over-the-counter trades. Backtests look better than reality: ask for live results, number of parameters, costs.
**Regulated:** CFTC/NFA. **Managed accounts** give transparency and control over cash; fraud becomes nearly impossible as money stays with the clearing broker.
` },
    funds: {
      t: 'Combining hedge funds and monitoring them', d: 'number of funds, funds of funds, multistrategy, portable alpha, risk factors, limits, contagion',
      x: String.raw`
## How many?
Dispersion between single funds is large; with 15 to 20 funds most of the specific risk is gone. But beware: diversification removes *skewness* only partly: selling-insurance strategies fail in the same month. Order: first select strategies, then managers, weights by **risk** and not by capital.

## Two ways of bundling
| | Fund of funds | Multistrategy fund |
|---|---|---|
| Selection | independent, across firms | internal teams |
| Fee | second layer; on winners even when the total is down | one layer with *netting*; or full pass-through of costs |
| Reallocation | quarters | days |
| Transparency | own due diligence | trust one firm |
| Operational risk | spread | concentrated |
| Liquidity | mismatch possible | direct |
!! Example: fee netting
Fund A +20, fund B −20. Fund of funds: A receives performance fee 4, B nothing: investor −4. Multistrategy: total 0, fee 0. Over the years this difference is 0.5 to 1% annually; on the other hand, the multistrategy must pay its successful team anyway.
!!

## Portable alpha
Alpha from a market-neutral fund + futures on the desired index.
!! Example
Capital 100: 80 into the neutral fund (safe + 3%), 20 as margin, futures on shares over 100. Result: shares − financing at the safe rate + $0.8\cdot(\text{safe}+3\%)$ + interest on 20 = shares + 2.4%. In 2008: shares −37% *and* margin calls *and* the "neutral" fund −15% *and* closed for redemptions: several pension funds learned what "portable" does not mean.
!!

## Which risks lie beneath?
Regression on factors with option character (Fung and Hsieh): shares, small minus large, term, credit, plus **lookback straddles** on bonds, currencies, commodities for trend. $R^2$ of 60 to 80% for diversified portfolios.
Risk by category: market, credit, liquidity, **leverage**, operational, model, counterparty. Leverage must be read in several ways: gross ÷ capital, net, VaR-based, margin ÷ capital, share of unencumbered cash.

## Monitoring
Monthly: return against expectation for this market environment; exposures; assets; staff. Quarterly: call; yearly: visit, audited accounts. Three legs of the stool: **plan** (what risk do we want?), **budget** (how much each?), **monitoring** (are we on track?).
Trigger for discussion: two standard deviations outside expectation *in either direction*: unexplained gains also show that one does not understand something.

## Contagion and crowding
Similar lenders → simultaneous margin increases → sales → losses → redemptions → sales. Those with long lock-up, cash and long financing buy from the others. **Investor base** is a risk factor: a good fund with nervous investors is a bad fund.
Convergence of risk: strategies differ by name, but their beta to shares, credit and liquidity rise together: measure the average correlation *between* funds regularly.

## Evidence today
Since 2010 the average fund: about shares × 0.4 + cash, small alpha before and hardly any after fees; large multistrategy platforms better, though with high costs passed through. Use therefore: *few, understood* managers for a clearly defined purpose (diversify, protect in a crisis, seek return), and at the price of the purpose.
` },
  },
});
