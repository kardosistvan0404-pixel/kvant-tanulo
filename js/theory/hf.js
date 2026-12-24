/* Hedge fundok: iparág, stratégiák, kockázatok. */
KT.theory('hf', {
  sym: [],
  mods: {
    industry: {
      t: 'What a hedge fund is', d: 'features, history, classification, indexes and biases, risk and return in crises, regulation, prime brokers, capacity',
      x: String.raw`
## From the ground up
What would you do if you were a very good judge of companies, but had no idea where the stock market as a whole was heading? With ordinary shares you'd be at the mercy of the market: even the best company falls in a crash. Alfred Jones had a simple idea in 1949: buy the good ones *and* sell the bad ones short. If everything falls, he loses on the first and gains on the second. What remains is the difference, that is, his judgement. He called it "hedged fund". Today hardly any hedge fund still does precisely this, but the thought lives on: **isolate the thing you're good at, and get rid of the rest**.

**What then makes a hedge fund?** Not a particular strategy, but *freedom*: may sell short, borrow, use derivatives, concentrate, hold illiquid things. In exchange for this freedom: only wealthy or professional investors, less protection, notice periods, and a fee on profits. So "hedge fund" says as much about content as "restaurant" does about food.

**It helps to sort by the question: what does the fund live on?** *Judging companies* (equity). *Events* such as mergers (event-driven). *Small price differences* between similar things (relative value). *The big picture* (macro, managed futures). The first two suffer in stock market crashes; the third earns quietly and occasionally collapses; the last often gains precisely in crises.

**What have they brought?** Until about 2002 much; since then on average clearly less than a simple stock index, with less fluctuation. The reason isn't stupidity but success: the industry has grown from 100 to over 4,000 billion dollars, and there isn't enough for everyone to find. Besides, published figures are embellished, since only those report who wish to.

**So why have any at all?** Not to beat the market but as a building block that behaves *differently*. Whether that is worth 2 and 20 depends on the individual fund, not on the name.

## In detail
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

## Embellished averages
!! Example
Database: 1,000 funds reported, average 9%. During the year 120 stopped, with an average of −8% in their last (unreported) months; 150 new ones were added, whose supplied past (14% average) went into the history.
Survivorship: $\frac{880\cdot9+120\cdot(-8)}{1000}=6.96\%$: **−2.0**. Without backfilled history a further −0.7. True average about 6.2%.
!!
Prime broker :: Provides loans, borrowed shares, settlement, custody, contacts with investors: the lifeline, and in a crisis the first to pull the rope.
Convergent and divergent :: *Convergent* strategies bet on return to normal (many small gains, rare great losses), *divergent* ones on trends (the opposite). A good mixture contains both.
` },
    equity: {
      t: 'Equity hedge funds', d: 'sources of return, anomalies, short bias, long/short, market-neutral, mathematics of short positions, fundamental law, risks',
      x: String.raw`
## From the ground up
Two people run a race, and you bet not on how fast they are but on who's ahead. Whether it rains or the track is muddy doesn't matter: it slows both. **Equity hedge funds** bet like this: long in one, short in the other.

**Three forms with increasing purity.** *Long/short*: more purchases than short sales, e.g. 110 against 60: net 50. So half the market is still inside. *Market-neutral*: equal amounts, equal betas: nothing but the difference remains. *Short bias*: mostly short: loses on average (since markets rise), but earns when everybody else is crying.

**Where are differences to be found?** Someone must have made an error or been under pressure. Overlooked small companies. Reports whose significance is understood slowly (**earnings drift**). High accruals, that is, profits without cash. Firms issuing many new shares (managers think they are expensive). Insider purchases. Shares that must be sold because they fall out of an index. For each of these there is good evidence, and for each it's true that the effect has diminished since everybody read about it.

**Why isn't short selling simply the reverse of buying?** Because time and arithmetic are against you. Markets rise over the years. You pay fees and dividends. A losing position grows and demands more and more capital, a winning one shrinks. Losses are unlimited. And there is the danger that everybody has to buy back at the same time (**short squeeze**): in January 2021 a video game retailer rose from 20 to over 400 dollars in a few weeks, and a fund with 12 billion lost half of its assets.

**What remains when the market is taken out?** Perhaps 3 to 6% with 4 to 6% volatility. That looks small. With leverage of 3 to 4 it becomes interesting, and dangerous: in August 2007 many quantitative funds had the same positions; one had to sell, and within three days shares moved by an amount that according to models happens once in ten thousand years.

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

## Long/short dissected
!! Example
Capital 100; long 110 with beta 1.1, short 60 with beta 1.0; market +8%, cash 3%. Beta exposure $1.21-0.60=0.61$. Long positions +11%, short positions +5%.
Result: $12.1-3.0=9.1$; interest on proceeds and cash (100 − 110 + 60 = 50 at 3%) +1.5; borrowing fee −0.6: **10.0%**.
What was the market's contribution? $0.61\cdot(8-3)+3=6.05$. Alpha **3.95**: from long $110\cdot(11-3-1.1\cdot5)=2.75$; from short $60\cdot(3+5-5)=1.8$; minus fee 0.6.
After 2 and 20: $10-2-1.6=6.4\%$: hardly more than the 6.05 one would have got with 61% index and the rest in cash.
!!
Gross exposure 170, net 50 :: The first tells how much can go wrong, the second how much market is inside.
` },
    event: {
      t: 'Event-driven strategies', d: 'merger arbitrage, implied probability, activists, distressed securities, capital structure, short put profile',
      x: String.raw`
## From the ground up
A company offers 50 for each share of another. The day before it stood at 38. One would expect it now to jump to 50. It jumps to 48.50. Why not to 50? Because it isn't certain: authorities might refuse, financing might fall through, buyers might change their minds. Then it falls back to 38. Many holders don't want to live with this uncertainty and sell for 48.50. Somebody has to take it from them: the **merger arbitrageur**. They're not forecasting the economy but insuring a transaction.

**Consequently the return looks like that of an insurer.** Most deals (about 90 to 95%) go through: a few small percentage points each. Now and then one collapses: −22%. So many small gains, few large losses: like someone who has sold a put option on the stock market: in crises several deals collapse *at the same time* because financing is missing. Diversification over 30 to 50 deals is thus vital.

**What makes for a good event investor?** Not mathematics but knowledge of law. Will the competition authority agree? What is written in the "material adverse change" clause? Which shareholders will vote? These are questions that ordinary fund managers don't want to deal with, and that's where the premium comes from.

**Other events.** *Spin-offs*: the separated small company is sold by index funds without being looked at, and is often too cheap in the first few months. *Activists* don't wait for the event but bring it about. *Distressed securities*: when a company goes bankrupt, many investors *must* sell (rules forbid them to hold such bonds), at any price. Whoever may buy, understands insolvency law and has two years' time, can earn well.

## In detail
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

## Implied probability
!! Example
Offer 50 in cash, price 48.50, 38 if it fails; expected in 4 months; interest 4%.
Break-even probability: $48.50\cdot1.0133=49.15=p\cdot50+(1-p)\cdot38$: $p=92.9\%$. Your research says 96%: expected value 49.52: +2.1% in four months, 6.4% a year.
*Per share:* +1.50 or −10.50: one failure eats seven successes. Position size: with a maximum loss of 1% of the fund per deal: $\frac{1}{0.216}=4.6\%$ of the fund.
!!
Stock-for-stock :: Buy the target, sell the acquirer short according to the exchange ratio: the spread is then independent of the market.
Post-reorganisation shares :: After insolvency former creditors receive shares they don't want: again forced sellers.
` },
    relval: {
      t: 'Relative value strategies', d: 'convertible arbitrage, volatility arbitrage, fixed-income arbitrage, leverage, delta and gamma, convergence, crises',
      x: String.raw`
## From the ground up
In a shop window there are two watches, the same make, same model, one for 100 and the other for 102. You buy the first, borrow the second and sell it, and wait until both cost the same. A gain of 2, regardless of whether watches become dearer or cheaper. That's **relative value**. In the financial world these twins are called: old and new government bond, convertible bond and share, implied and actual volatility, future and underlying.

**Why do such differences exist?** Because somebody has a reason other than price. Everybody wants the *newest* government bond because it's easiest to trade. Insurers *must* buy long bonds. A company issues convertible bonds and has to offer a discount. A bank isn't permitted to expand its balance sheet at the end of the quarter. Whoever fulfils these wishes gets paid.

**The trouble: 2 on 100 isn't much.** After costs perhaps 0.5% remain. To turn this into 10%, one must use twenty times as much money as one has: *leverage isn't an option but part of the strategy*. And here lurks the danger. The twins will be equal in price *in the end*, but on the way the difference can grow from 2 to 6. At twenty-fold leverage the capital is gone by then. You were right, but bankrupt. This is what happened to Long-Term Capital Management in 1998, and in a similar way again in 2007/08 and in March 2020.

**A typical profile** therefore: 90% of months positive, little fluctuation, high Sharpe ratio, and every few years a loss of 15 to 40%. Looking at the last three years one sees a money machine; looking at the last thirty one sees a *seller of insurance against liquidity crises*. That isn't bad: such insurance is needed and paid for. But one shouldn't confuse it with a free gift, and one should hold less than the Sharpe ratio suggests.

## In detail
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

## Convertible bond: a complete position
!! Example
Convertible 1,000 nominal at 104; conversion ratio 20; share 45 (conversion value 900); delta 0.58; gamma 0.9 per 1 of share price for the whole bond (in shares: +0.45); coupon 2%, share dividend 0, borrowing cost 0.5%, financing 4.5% on 80%.
Hedge: sell $20\cdot0.58=11.6$ shares short (522).
*Share +10% (49.5):* bond $+11.6\cdot4.5+\frac12\cdot0.45\cdot4.5^2=52.2+4.6=+56.8$; short −52.2: **+4.6**. *Share −10%:* bond $-52.2+4.6$; short +52.2: **+4.6**. So one earns from movement in *both* directions.
Costs per year: coupon +20, interest on short proceeds about +20, financing −37, time value loss −15: −12. So about three movements of 10% (with re-hedging) are needed for break-even.
!!
Volatility arbitrage :: Compares the price of movement (implied) with movement itself (realised).
Fixed-income arbitrage :: On/off the run, swap spreads, basis, curve: smallest differences, highest leverage.
` },
    macro: {
      t: 'Macro and managed futures', d: 'global macro, thematic trades, trend following, signals, position size, crisis alpha, evidence, risks',
      x: String.raw`
## From the ground up
Most investors ask "which company?". **Global macro** asks "where is the world going?", and expresses the answer wherever it's cheapest: currencies, interest rates, commodities, indexes. **Managed futures** ask nothing at all. They look at what prices are doing, and follow.

**Macro lives on imbalances.** A country keeps its currency artificially high; a central bank reacts too late to inflation; a housing bubble is financed with foreign money. Everybody can see that it can't go on for ever; the art is *when*. Good macro managers look for bets with a lopsided ratio: if I'm wrong, 1% loss; if I'm right, 8% gain. Then it's enough to be right one time in four. The famous attack on the British pound in 1992 was exactly that: the fixed rate would either hold (small loss) or break (great gain).

**Trend following** is macro without an opinion. The computer observes 60 to 100 markets, buys what has risen for months and sells what has fallen. Why does it work? Because great changes don't occur in one day: a recession, a wave of inflation, an energy crisis unfold over months, and participants react one after another. In calm sideways markets the system loses constantly small amounts. In 2008 and 2022 it gained 15 to 25%, while shares (and in 2022 bonds too) collapsed. Therefore it's sometimes called **crisis alpha**, incorrectly if the crisis takes only a few days, as in October 1987 or March 2020: no trend has yet arisen.

**What makes it hard to hold?** The years between crises. From 2011 to 2019 trend followers earned about 1 to 2% a year. Nearly everyone got out, shortly before they'd have needed it. So hold a moderate amount, always, and don't judge it alone but by its effect on the whole.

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

## Position size of a trend follower
$$\text{contracts}=\frac{\text{capital}\cdot\text{target risk per market}}{\sigma_{\text{daily, price}}\cdot\text{point value}}$$
!! Example
Capital 50 million, target risk per market 0.10% per day = 50,000. *Bund future:* daily fluctuation 0.55 points, 1,000 euros per point: 550: 91 contracts (nominal 12 million). *Crude oil:* 1.9 dollars × 1,000 barrels = 1,900: 26 contracts (nominal 2.0 million). Very different nominal amounts, **the same risk**.
If the oil market becomes twice as nervous: 13 contracts. So the system reduces automatically what has become dangerous.
!!
Margin to equity :: Usually 10 to 20% of the capital is deposited as margin; the rest earns interest: a considerable part of the total return.
Roll yield :: Depends on the curve: part of what looks like trend in commodities.
` },
    funds: {
      t: 'Combining hedge funds and monitoring them', d: 'number of funds, funds of funds, multistrategy, portable alpha, risk factors, limits, contagion',
      x: String.raw`
## From the ground up
You wouldn't put your whole wealth in one share. Why in one hedge fund? But how many should it be: five, fifteen, fifty? With each additional fund risk falls, at first quickly, then hardly at all. At the same time you have less time for each one, get more average, and pay performance fees to the winners even though the losers eat up the gains. A sensible compromise is usually between 10 and 20.

**Who should do the choosing?** Three forms. *Yourself*: cheapest, needs a team. *Fund of funds*: professionals choose, access from small amounts; a second layer of fees (formerly 1 and 10, today 0.5 to 0.8). *Multistrategy or multi-manager platform*: dozens of teams under one roof; money is moved within days from unsuccessful to successful; weak teams are dismissed after a loss of 5 to 7%. Fees are settled net, but costs are passed on in full: 5 to 8% of the assets a year, and yet the best have been the most successful of all in recent years.

**Netting: a simple but expensive point.** Two funds: +20% and −20%. With two separate ones you pay a performance fee of 4% on the first and get nothing back on the second: −2% on average, although nothing was earned. In a platform: zero.

**Diversification is only visible in the crisis.** Five funds with different names may all have borrowed from the same bank, hold the same shares and need the same liquidity. In calm times correlation is 0.2, in October 2008 0.8. That is why one adds up not names but *exposures*: how much share risk, credit, volatility sold, funding short-term?

**Monitoring is work with a calendar**: monthly results compared with what should have been expected given the market; quarterly positions, leverage, team; once a year a visit. The most important question isn't "how much?" but "why?": a gain of 8% that the strategy can't explain is just as alarming as a loss.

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

## What a fund of funds costs
!! Example
15 funds, gross return 9% on average, but dispersed: ten with +14%, five with −1%. Fees of each 1.5% and 20%: winners $(14-1.5)\cdot0.8=10.0$; losers $-1-1.5=-2.5$. Average $\frac{100-12.5}{15}=5.83\%$. Fee of the fund of funds 0.8% + 5%: $(5.83-0.8)\cdot0.95=4.8\%$.
Of 9% gross 4.8 remain: 47% in fees. If netting were possible (a platform with the same terms): $(9-1.5)\cdot0.8=6.0\%$.
!!
Portable alpha :: Index exposure by futures (needs little cash) + remaining cash in market-neutral funds: index return + alpha. Problem: both can fall at the same time and margin is due.
` },
  },
});
