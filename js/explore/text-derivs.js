/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ dbasic
A derivative is a contract whose value depends on something else: a share, a rate, a currency, the weather. It allows a risk to be separated from the thing itself and passed on to someone who can bear it better.
1 :: The terms: underlying, size, date, price, settlement (delivery or cash). Two families: *commitments*, where both must perform (forward, future, swap), and *claims*, where one may and the other must (option, credit derivative).
2 :: [[fwd|Forward and future]]: price fixed now for later. [[irs|Swap]]: chain of forwards. [[opt|Option]]: right without duty. [[cds|Credit default swap]]: insurance. Everything more complicated is a mixture of these.
5 :: Dangers: leverage (small stake, large effect), partner's default, complexity, lack of liquidity, basis (hedge and risk don't match). History shows: the losses came mostly from lack of control, see [[disaster]].
7 :: Users: hedgers reduce a risk they have, speculators take one on, arbitrageurs remove price differences. Companies hedge interest, currency and raw materials; funds adjust their market share within minutes without selling a share.
8 :: Accounting: normally at fair value through profit; hedge accounting (fair value, cash flow, net investment) allows hedge and hedged item to appear in the profit together. Conditions: documented and effective.
@@ dmkt
Derivatives live in two places: standardised on an exchange, or made to measure between two parties. Since the crisis of 2008 most standard contracts between two parties are also settled through a clearing house.
1 :: The clearing house steps between buyer and seller (novation): it's the buyer for every seller. If one fails, the other notices nothing.
2 :: Exchange-traded: uniform, liquid, transparent, daily settlement. OTC: any size and date, but counterparty risk and less transparency. In between: OTC contract, centrally cleared.
3 :: Initial margin: deposit against the movement of a few days. Variation margin: daily profit and loss. If the account falls below the maintenance margin, it must be topped up to the *initial* level.
4 :: A long future at 100 that falls to 97 has already paid 3; therefore its value after settlement is always zero again. A forward accumulates the same 3 until the end.
5 :: The clearing house concentrates risk in one place. Its margin rises when markets fluctuate, exactly when money is scarce: calming for one party, pressure for all.
6 :: Default waterfall: margin of the failed member, its contribution, own capital of the house, contributions of all members, additional calls. Netting makes many opposing contracts into a small remainder.
8 :: Before trading: contract size, tick value, last trading day, delivery options, position limits. Rolling: close the expiring contract and open the next one.
@@ carry
The forward price isn't a forecast. It follows from the spot price and the cost of holding the thing until then. If it differed, anyone could make money without risk, until it's right again.
1 :: Buy today, finance it, keep it, deliver it later: this replicates a forward. So the forward must cost exactly that. Expectations are already contained in the spot price.
2 :: Costs of holding: interest, storage, insurance. Benefits: dividend, coupon, foreign interest, convenience yield. $F=S\,e^{(r+u-q-y)T}$ in one line for every underlying.
3 :: Without income: $F_0=S_0(1+r)^T$. With 100, 4%, half a year: 101.98. Is the market at 103? Borrow 100, buy, sell forward: 1.02 riskless.
5 :: Limits: short selling costs or is impossible, rates for borrowing and lending differ, capital is limited. Then the price lies in a band rather than at a point.
6 :: The same thinking gives the replication of options: only with a ratio that has to be adjusted constantly. See [[bino]].
8 :: Test any offer: can I build the same payoff from things with known prices? If so, that's its fair price, however the product is named.
@@ fwd
With a forward you agree today on a price for later. At the start it costs nothing, later it's an asset for one and a debt for the other. With index futures you can buy or sell an entire market in seconds.
1 :: Long gains $S_T-F_0$, short the opposite. Both must perform: no choice as with an option.
2 :: On single shares, indexes, bonds, currencies ([[fxpar]]), rates ([[ratefut]]), commodities ([[cfut]]). Forward: individual, settled at the end. Future: standardised, settled daily.
3 :: Start: $F_0=(S_0-PV(D))(1+r)^T$ or, for an index with dividend yield, $F_0=S_0e^{(r-q)T}$. Later: value for the buyer $V_t=S_t-PV(D)-\frac{F_0}{(1+r)^{T-t}}$. Bought at 105, now 110, one year at 5%: $110-100=10$.
4 :: Forward and future prices are the same with constant interest rates. If the underlying and the rates rise together, the future is slightly more valuable, since daily gains are invested at higher rates.
5 :: Price risk with leverage, counterparty risk with forwards, liquidity risk through daily margin calls with futures, basis risk when the hedged item isn't identical.
6 :: Before maturity: close by an opposite contract. For forwards ask for collateral. The number of contracts for a hedge: [[fhedge]].
7 :: Change market exposure: $N=\frac{(\beta_{target}-\beta)\cdot V}{F\cdot m}$ with multiplier $m$. Invest incoming money immediately, shift between shares and bonds, neutralise currency.
8 :: The index future expires quarterly; whoever remains invested rolls. The price of the roll (difference between contracts) is a hidden interest rate.
@@ ratefut
Whoever knows that they'll have to borrow in three months can fix the rate today. The tools: forward rate agreement, short-term rate futures, and futures on government bonds.
1 :: An FRA pays the difference between an agreed rate and the market rate on a notional amount. Buyer of the FRA gains if rates rise. Buyer of the *future* gains if they fall, since the price is 100 − rate.
2 :: FRA (OTC), SOFR and €STR futures (three months, one month), Treasury and Bund futures with 2, 5, 10, 30 years.
3 :: FRA rate = [[curve|forward rate]]. Payment at the start of the period, discounted: $N\frac{(R-K)\,\tau}{1+R\,\tau}$. For bond futures the seller may choose from several bonds; the conversion factor makes them roughly equal, and one is the *cheapest to deliver*.
6 :: Hedge: $N=\frac{DV01_{\text{position}}}{DV01_{CTD}}\cdot CF$. A SOFR future on 1 million over three months has 25 per basis point.
8 :: Convexity: futures rates lie slightly above forward rates because daily gains can be reinvested favourably; negligible for months, noticeable at 5 or 10 years.
@@ cfut
Oil isn't a share: it must be stored, can be used up and is sometimes scarce. Therefore the futures curve can lie above or below the spot price, and an investor in commodity futures earns something different from the change in the oil price.
1 :: Contango: later is more expensive. Backwardation: later is cheaper. The first happens with full storage, the second with scarcity.
2 :: Energy, industrial metals, precious metals, grains, livestock; electricity and weather as special cases since they can't be stored. Forwards for producers with special quality and place.
3 :: $F=S\,e^{(r+u-y)T}$, where $u$ is storage and $y$ the *convenience yield*: the benefit of having the goods in the warehouse. Gold: $y$ practically zero. Grains: seasonal pattern before and after harvest.
4 :: Return = change of spot + roll return + interest on the margin. In contango the roll return is negative: you sell cheaply and buy the next expensive contract. In 2020 a barrel for immediate delivery even cost less than zero.
5 :: Place, quality and time of delivery rarely match exactly: basis. Example Metallgesellschaft: long-term supply hedged with short contracts, sound in principle, broken by margin calls.
7 :: Two theories: hedgers pay a premium to speculators (normal backwardation), or storage determines all. For portfolios: protection against surprising inflation, low correlation, but only through roll yield a real income. More in [[comm]].
8 :: For products like petrol: crack spread between crude oil and product; weather: heating degree days. Producers sell, processors buy forward.
@@ fhedge
A hedge replaces price risk by *basis risk*: the difference between what I hold and what I hedge with. It's smaller, but rarely zero. The art lies in choosing the contract and the quantity.
1 :: Short hedge: I own or produce, fear falling prices. Long hedge: I must buy, fear rising ones. Final result: spot at the end + gain of the future = $F_0+\text{basis}$ at the end.
2 :: Perfect, cross hedge (kerosene with heating oil), stack and roll (long obligation with short contracts), tailing (adjustment for daily settlement).
3 :: Minimum variance: $h^*=\rho\frac{\sigma_S}{\sigma_F}$, contracts $N=h^*\frac{Q_A}{Q_F}$. With $\rho=0.9$, $\sigma_S=3\%$ and $\sigma_F=4\%$: hedge 67.5% of the quantity.
4 :: Effectiveness = $\rho^2$. A correlation of 0.9 removes 81% of variance and 56% of volatility. For shares $h$ is the beta.
5 :: What remains: basis risk, rolling at unfavourable prices, liquidity for margin, and the regret when prices move favourably. Shareholders who diversify themselves may not need the hedge at all.
7 :: Choose the contract with the highest correlation and a maturity shortly after the hedge ends. Hedge only what's certain; quantities that are uncertain are better covered with options.
8 :: Document: which risk, which share of it, which period, who checks. Report the result of hedge *and* hedged item together.
@@ irs
In a swap two parties exchange interest payments: one pays a fixed rate, the other a floating one, on an amount that never changes hands. It's the largest derivative market in the world and the switch between fixed and floating.
1 :: Paying fixed = being short a fixed-rate bond and long a floating one: gains when rates rise. Only the difference is transferred.
2 :: Plain (fixed against floating), basis swap (floating against floating), overnight index swap, amortising, forward-starting, with a right to enter ([[rexot|swaption]]), zero-coupon.
3 :: The swap rate makes both sides equal: $s=\frac{1-d_n}{\sum d_i}$ (annual payments). Discount factors 0.970, 0.935, 0.898 give $\frac{0.102}{2.803}=3.64\%$. It's the coupon at which a bond costs 100.
5 :: Later the value isn't zero: for the fixed payer $V=(s_{new}-s_{old})\cdot\sum d_i\cdot N$. Then the partner's default matters, with exposure highest in the middle of the term: [[cexp]].
6 :: Hedge with opposite swaps, futures or bonds by DV01 per maturity. Collateral is discounted with the overnight curve; the swap spread against government bonds remains as risk.
7 :: A bank with long loans pays fixed, a pension fund with long obligations receives fixed. A company converts a floating loan into a fixed one: loan rate + margin − received + swap rate.
8 :: The comparative advantage argument (one borrows cheaper floating, the other fixed) is explained mostly by different credit risk over time. Contracts run under the ISDA master agreement.
@@ cswap
Two companies each borrow at home, where they are known, and exchange the loans. Unlike with an interest rate swap, the principal really is exchanged, at the start and back again at the end.
1 :: Example: a European company needs dollars, an American one euros. Each borrows in its own currency, gives the money to the other and pays the other's interest.
2 :: Fixed for fixed, fixed for floating, floating for floating (basis swap). Short relative: FX swap, without interest payments in between.
3 :: As a pair of bonds: $V=S\cdot B_{foreign}-B_{home}$. Or as a chain of [[fxpar|currency forwards]]. In theory both sides have equal value at the start; in practice the *basis* is added, see [[cip]].
5 :: Exchange rate at the end applies to the full principal: credit exposure therefore grows with time and is much larger than for interest rate swaps.
6 :: Collateral, regular reset of the notional to the current exchange rate, netting under one contract.
7 :: Uses: cheap foreign financing, hedge of foreign bonds and investments, and reserve management; central banks give each other dollars this way in crises.
@@ eqswap
The principle of the swap applies to any return: that of a share index, a loan, oil or volatility. You receive the return of something without owning it.
1 :: Total return swap: one side pays everything the asset earns (price + income), the other an interest rate plus margin. Economically a purchase on credit.
2 :: Equity swap (index against interest, index against index), commodity swap (fixed against average price), [[volprod|variance swap]], total return swap on loans, CDS as a relative.
3 :: Equity leg: after each payment reset to the notional; in between $\frac{S_t}{S_0}\cdot N$. Value = this minus the value of the other leg. Commodity swap: fixed price = average of forwards weighted with discount factors.
5 :: Leverage out of sight: in 2021 the family office Archegos had positions of more than 100 billion through total return swaps with several banks that didn't know about each other. Losses of the banks: over 10 billion.
6 :: The dealer hedges by buying the asset. Collateral, limits for the total exposure of a client, disclosure across banks.
7 :: Reasons: avoid taxes and custody, access to closed markets, hedge without selling, leverage. In commodities: airlines fix their fuel price for years.
@@ opt
An option gives a right and imposes no duty on its owner. That's why it costs money. A call gains when the price rises, a put when it falls, and the owner never loses more than the premium.
1 :: Call: right to buy. Put: right to sell. Terms: strike $K$, maturity $T$, premium. In the money: exercising now would bring something.
2 :: By exercise: European, American, Bermudan. By underlying: share, index, future, currency, [[rexot|interest]]. By form: standard, [[barrier|digital and barrier]], [[pathdep|path-dependent]], [[multiopt|several assets]]. Hidden ones: warrants, employee options, rights in bonds.
3 :: At the end: call $\max(S-K,0)$, put $\max(K-S,0)$. Before: at least that, plus time value. How to calculate: [[bino]] and [[bsm]].
4 :: Break-even: call $K+c$, put $K-p$. Call with strike 100 for 6: at 115 the profit is 9, at 95 the loss is 6. The seller has the mirror image.
5 :: Buyers lose the premium often and win big rarely. Sellers earn little often and lose heavily rarely, without a limit for a naked call. Both sides need to know which one they are.
8 :: Contract details: usually 100 shares, adjusted for splits and special dividends, margin for sellers, position limits. Market makers provide quotes; settlement by a clearing house.
@@ obound
Before calculating a single price, logic alone says a lot: what an option can cost at least, at most, and in which direction each influence works.
1 :: Six drivers: price, strike, time, volatility, interest rate, dividends. Volatility raises *both* call and put, because losses are cut off while gains aren't.
2 :: Intrinsic value: what exercising now would bring. Time value: the rest, highest at the strike and zero at maturity.
3 :: European call without dividends: $\max(0,S-Ke^{-rT})\le c\le S$. Put: $\max(0,Ke^{-rT}-S)\le p\le Ke^{-rT}$. If a price violates a bound, there's an arbitrage.
4 :: Effects: price up → call up, put down. Interest up → call up, put down. Dividend up → the reverse. More time helps American options always, European ones usually.
8 :: Exam and practice check: compute the bounds first. If a model price falls outside, there's an error in the input (years instead of months is the favourite).
@@ parity
Two different packages with the same payoff must cost the same. A share with a put behaves at maturity like a call with cash. From this follows a relationship without any model.
1 :: Protected share: share + put. Fiduciary call: call + cash worth $K$ at maturity. Both pay the higher of $S_T$ and $K$.
2 :: $c+Ke^{-rT}=p+S$. Rearranged, any of the four can be built from the others: synthetic call = $p+S-Ke^{-rT}$, synthetic share, synthetic bond.
3 :: $S=50$, $K=50$, $r=4\%$, half a year, $c=4$: $p=4+49.01-50=3.01$. If the market says 3.60, sell the put, the share short and buy call and bond: 0.59 riskless.
7 :: With a forward: $c-p=(F-K)e^{-rT}$. With dividends subtract their present value from $S$. For American options only an inequality applies.
8 :: Economic reading: equity is a call on the company, a risky loan is a riskless loan minus a put. See [[merton]].
@@ bino
What's an option worth if the share can only go up or down? You can combine shares and a loan so that the package pays exactly the same as the option. Then both cost the same, whatever anyone believes about the probability of a rise.
1 :: The hedge ratio $\Delta=\frac{V_u-V_d}{S_u-S_d}$ says how many shares belong to one option. The combination is riskless and therefore earns the riskless rate.
2 :: One step, two steps, many steps; European and American; share, index, currency, future: only the growth rate in $p$ changes.
3 :: Risk-neutral probability $p=\frac{e^{rT}-d}{u-d}$, value $V=e^{-rT}[p\,V_u+(1-p)V_d]$. With $S=100$, $u=1.2$, $d=0.9$, $r=0$ and $K=100$: $p=\frac13$, $c=6.67$.
4 :: $p$ isn't the true probability but the price of an event. The true expectations of investors are already contained in $S$. With $u=e^{\sigma\sqrt{\Delta t}}$ and many steps the result approaches [[bsm|Black–Scholes]].
5 :: Limits: two outcomes per step, known volatility, no jumps. Small trees fluctuate between even and odd numbers of steps.
6 :: The tree shows hedging in slow motion: at each node a new $\Delta$, purchases and sales finance each other exactly.
8 :: Procedure: build the prices forwards, fill in the payoffs at the end, work backwards, at each American node compare with exercising.
@@ amer
The owner of an American option may exercise at any time. This freedom is worth something, but not always. When should one stop waiting?
1 :: Exercising destroys time value. It pays only if what you receive earlier (dividend, interest on the strike) is worth more.
2 :: Call without dividend: never exercise early, sell it instead. Call with dividend: only right before the ex-date, if the dividend is large. Put: may be sensible when deep in the money, since the strike earns interest.
3 :: At each node of the [[bino|tree]]: $\max(\text{exercise},\text{wait})$. A tree with $S=50$, $K=52$, $u=1.2$, $d=0.8$, $r=5\%$, two annual steps gives the European put 4.19 and the American 5.09.
5 :: For the seller: exercise comes at the worst moment. Parity holds only as an inequality: $S-K\le C-P\le S-Ke^{-rT}$ without dividends.
7 :: In simulations the decision is estimated by regression (Longstaff–Schwartz); for real decisions, such as the time of an investment, see real options in [[capex]].
8 :: Many holders forget to exercise before the dividend: a small regular gift to option sellers.
@@ bsm
Let the steps in the tree become infinitely small, and a formula emerges. It needs only one quantity that can't be observed: volatility. This formula turned options from a gamble into a business with a cost calculation.
1 :: The idea remains the same: whoever holds $\Delta$ shares against the option and adjusts constantly has no risk. The price is the cost of this replication.
2 :: Assumptions: prices lognormal, volatility and interest rate constant, continuous trading without costs, no jumps. Variants: dividends, currencies, futures (Black), employee options (dilution).
3 :: $c=S N(d_1)-Ke^{-rT}N(d_2)$, with $d_1=\frac{\ln(S/K)+(r+\sigma^2/2)T}{\sigma\sqrt T}$ and $d_2=d_1-\sigma\sqrt T$. $S=K=100$, $r=5\%$, $\sigma=20\%$, one year: $c=10.45$, $p=5.57$.
4 :: Reading: $N(d_2)$ is the risk-neutral probability of exercise; $N(d_1)$ the number of shares in the replication; the second term the loan. Rule of thumb at the money: $c\approx0.4\,\sigma\sqrt T\,S$.
5 :: The world has fatter tails, jumps, fluctuating volatility. Traders correct this by using a different volatility per strike: the [[vol|smile]].
8 :: Check your input: annual volatility, continuous interest, time in years. Then check bounds and parity.
@@ greeks
A bank that sells options doesn't bet on the share. It hedges. The Greek letters say how the value of its book reacts to each influence, and what must be bought or sold.
1 :: Delta: reaction to the price. Gamma: how quickly delta changes. Vega: volatility. Theta: passage of a day. Rho: interest.
2 :: Signs for buyers: gamma and vega positive, theta negative: you pay rent for the hope of movement. For sellers exactly the opposite. Gamma and theta are highest at the money shortly before maturity.
3 :: $\Delta_c=N(d_1)$, $\Delta_p=N(d_1)-1$. $\Gamma=\frac{N'(d_1)}{S\sigma\sqrt T}$, vega $=S\sqrt T\,N'(d_1)$. Change in value $\approx\Delta\,dS+\frac12\Gamma\,dS^2+\Theta\,dt+\mathcal V\,d\sigma$.
4 :: For a delta-neutral position: $\Theta+\frac12\sigma^2S^2\Gamma=rV$. So the profit of a day depends on whether the share moved more or less than implied volatility predicted.
5 :: Delta hedging protects against small movements. A jump hurts the short gamma position on *both* sides. In October 1987 portfolio insurance by selling amplified the crash.
6 :: Order: first gamma and vega with other options (shares have neither), then delta with shares or futures. Rebalance by time or by deviation; every trade costs.
8 :: Desk practice: delta zero every evening, limits for gamma and vega, scenario table with price and volatility ± as the most important daily report.
@@ vol
If you insert the market price in Black–Scholes and solve for volatility, you get the implied volatility. According to theory it should be the same for all strikes. It isn't, and this deviation tells a story.
1 :: Historical volatility looks back, implied ahead. Implied is on average higher than what follows: the *variance risk premium*, the insurance premium of the option seller.
2 :: Shares: falling line (skew), low strikes more expensive, since crash protection is in demand. Currencies: smile with both ends up. Interest: depends on the model. Over maturities: term structure, calm in the long term, jumpy in the short.
3 :: Invert numerically; interpolate between strikes and maturities to a surface. Measures: risk reversal (call minus put volatility), butterfly (ends minus middle). Local and stochastic volatility models explain the surface.
4 :: The surface implies a probability distribution: a left tail thicker than lognormal. Call and put with the same strike have the same implied volatility, by parity.
5 :: Trap: a volatility averaged over all strikes misprices exactly what's dangerous. Before scheduled news short maturities jump and collapse afterwards.
7 :: Trades: calendar spreads, skew, implied against expected realised volatility. The VIX summarises option prices in one number; see [[volprod]].
8 :: When the share moves: "sticky strike" or "sticky delta"? The answer changes the correct hedge.
@@ ostrat
Options can be combined like building blocks. Each combination answers: which movement do I expect, how much may I lose, and who pays for it?
1 :: Before choosing, form an opinion on *two* things: direction and volatility. Expecting a rise with cheap volatility suggests buying a call, with expensive one a spread.
2 :: With share: covered call, protective put, collar. Spreads: bull, bear, butterfly, calendar, box. Volatility: straddle, strangle, strip, strap.
3 :: At maturity simply add the payoffs. Bull spread with calls 50 and 60 for a net 4: maximum profit 6, maximum loss 4, break-even 54. Straddle 100 for 12: profit outside 88 to 112.
5 :: Covered calls: limited gain, nearly full loss, for the premium. Short straddle: seemingly regular income with rare large losses. Always calculate the worst case.
6 :: Collar: the sold call pays for the put; a range for a concentrated holding without a sale. With a protective put choose the strike by how much loss is bearable.
7 :: Portfolio uses: synthetic share, cash-covered put to buy cheaper, increased yield in sideways markets, equity protection. Also with futures and swaps to change duration or beta.
8 :: Compare by table: cost, best case, worst case, break-even, delta, vega, theta. And remember that four legs also mean four bid–ask spreads.
@@ barrier
Some options pay a fixed amount or nothing. Others only come to life when a price is touched, or die then. They are cheaper than standard options because they pay in fewer cases.
1 :: Digital: pays 1 if $S>K$. Barrier: knock-in or knock-out, barrier above or below. Knock-in + knock-out = standard option.
2 :: Cash-or-nothing, asset-or-nothing, double barrier, with rebate, one-touch; Parisian (barrier must be exceeded for some time).
3 :: Digital $=e^{-rT}N(d_2)$. Standard call = asset-or-nothing − $K$ × cash-or-nothing. Barrier: closed formulas, or simulation with fine steps, since coarse ones miss the touch.
6 :: Difficult to hedge close to barrier and maturity: delta and gamma jump. Dealers hedge a digital with a narrow call spread, a barrier statically with standard options that behave the same at the barrier.
8 :: Read the contract: which price counts, how often is it observed, who decides? Large players have an interest in the price around the barrier.
@@ pathdep
With a standard option only the final price counts. With path-dependent options the journey counts: the average, the high, the low, a choice on the way.
1 :: Asian: average price, less fluctuation, therefore cheaper. Lookback: buy at the low, sell at the high, therefore expensive.
2 :: Average price or average strike, lookback fixed or floating, chooser (later choose call or put), compound (option on an option), forward start, cliquet, shout, gap.
3 :: Geometric average: formula; arithmetic: approximation or [[sim|simulation]]. Chooser: by parity a call plus a put. A forward-start at the money is worth as much as one starting today.
8 :: Who needs them? An airline that buys fuel daily hedges its *average*. A bidder for a contract buys an option on an option. Asians are easier to hedge than standard options, since the average becomes ever more certain.
@@ multiopt
When the payoff depends on two or more prices, a new quantity enters: the correlation. It can't be bought directly in most markets, and changes most when it's least convenient.
1 :: The more similarly the assets move, the more a basket fluctuates, and the less the best-of differs from the average.
2 :: Basket, spread, exchange (Margrabe), best-of and worst-of, rainbow, quanto (foreign share at a fixed exchange rate), convertible into the better of two.
3 :: Exchange: Black–Scholes with $\sigma^2=\sigma_1^2+\sigma_2^2-2\rho\sigma_1\sigma_2$. Quanto: the drift is shifted by $\rho\,\sigma_S\,\sigma_{FX}$. Others: simulation with Cholesky decomposition.
7 :: Signs: basket call buyers are long correlation, exchange and best-of buyers short, worst-of buyers long. In a crisis correlation rises: whoever is short correlation loses then.
@@ volprod
Volatility can be traded itself, without an opinion about direction. This makes it possible to buy pure insurance against turmoil, or to sell it and collect the premium for it.
1 :: Straddles are only volatility bets as long as the price stays near the strike. Variance swaps have constant exposure wherever the price goes.
2 :: Variance swap, volatility swap, VIX futures and options, ETNs on them, dispersion, correlation swap, gamma swap.
3 :: Payment: vega notional ÷ $2K$ × (realised² − $K^2$). Fair variance can be replicated with options of all strikes, weighted by $\frac{1}{K^2}$. The VIX is calculated in this way: 30 days, S&P 500.
7 :: Selling volatility earns on average, like insurance, with disasters: in February 2018 a product on falling VIX lost over 90% in a day. Buying protects, but costs steadily, mostly in contango of VIX futures. *Dispersion*: sell index volatility, buy that of the members = short correlation.
8 :: Practice: with convex payoffs calculate the loss with volatility tripled. Tail-risk programmes need a rule when gains are taken.
@@ cds
A credit default swap is insurance against a borrower's default. The buyer pays a premium, the seller compensates for the loss when a credit event occurs. This turns credit risk into something tradable.
1 :: The buyer needn't own the bond. Credit events: bankruptcy, failure to pay, in Europe often restructuring. Settlement by auction which fixes one recovery price for all.
2 :: Single name, index (CDX, iTraxx: 125 names), tranches of an index, basket (first-to-default), total return swap, credit-linked note, option on CDS.
3 :: Fair spread: present value of premiums = present value of compensation. Approximation: $s\approx PD\cdot LGD$. With 2% default probability a year and 60% loss: 120 basis points. Market practice: fixed coupon of 100 or 500, difference paid up front: $\approx(s-c)\cdot\text{duration}$.
5 :: Risks: the seller itself may fail, and precisely when many defaults occur (AIG 2008). Legal questions of what counts as a credit event. Basis: CDS and bond spread differ.
7 :: Uses: hedge a loan without selling it, take on credit risk without money, long/short between companies, curve trades (short against long maturity), basis trade (bond + CDS).
8 :: Change of value: $\approx-\Delta s\cdot\text{duration}\cdot N$ for the protection seller. With 10 million, duration 4.5 and +50 basis points: a loss of 225,000.
@@ struct
A structured product packs a bond and options into one paper. It promises, for example, "capital protection with half the gain of the index". Unpack it and you see what it costs and who carries which risk.
1 :: Principle: whoever invests 100, buys a zero-coupon bond for 88 and an option for 10, leaves 2 for the bank. Low interest rates make zero bonds expensive and leave little for options.
2 :: Capital protection, yield enhancement (reverse convertible: you *sell* a put), participation, leverage, autocallable (ends when the index is above a level), credit-linked, inverse floater. Wrapper: note, fund, insurance, deposit.
3 :: Value = zero-coupon bond (discounted at the issuer's rate) + options. Path-dependent forms by simulation; compare with the issue price: 1 to 5% difference is typical.
4 :: Reverse convertible: high coupon = interest + put premium. Principal-protected with participation of 60%: at +30% index you get 18%, and dividends are missing.
5 :: Issuer risk (Lehman certificates were worth almost nothing), hardly any secondary market, difficult comparison, tax. "Protected" applies only at maturity and only if the issuer lives.
8 :: Seven questions: what am I selling? to whom? what happens with −50%? what if the issuer fails? what do I pay in total? can I get out? could I build it more cheaply myself?
`);
