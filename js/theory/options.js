/* Opciók: fajták, kifizetés, korlátok, árazás, görögök, egzotikus opciók, stratégiák. Számpéldák alapesete: S = K = 100, r = 5%, σ = 20%, T = 1 év, nincs osztalék. */
KT.theory('options', {
  sym: [
    ['S_0', 'Price of the underlying today', 'The market price of the share, currency, index or commodity on which the option is written, at the time of valuation.'],
    ['S_T', 'Price at expiration', 'The price of the underlying on the last day of the option. Unknown today, so it is a random variable.'],
    ['S', 'Price of the underlying', 'The current market price of the share, currency, index or commodity on which the option is written.'],
    ['K', 'Exercise price (strike)', 'The price at which the holder may buy (call) or sell (put). Fixed in the contract.'],
    ['N(d_1)', 'Delta factor', 'Cumulative standard normal probability at d₁. For a share without dividends it is the delta of the call.'],
    ['N(d_2)', 'Risk-neutral probability of exercise', 'Probability, in the risk-neutral world, that the call ends in the money.'],
    ['d_1', 'd₁', 'Standardised distance of the price from the strike, including half of the variance.'],
    ['d_2', 'd₂', 'd₁ minus volatility times the square root of time.'],
    ['\\sigma', 'Volatility', 'Standard deviation of the continuously compounded annual return of the underlying.'],
    ['T', 'Time to expiration', 'In years.'],
    ['r', 'Risk-free rate', 'Continuously compounded annual rate for a riskless loan until expiration.'],
    ['q', 'Dividend yield', 'Continuous annual income of the underlying in percent of its price. For a currency it is the foreign interest rate.'],
    ['c', 'European call price', 'Value today of the right to buy at expiration.'],
    ['p', 'European put price', 'Value today of the right to sell at expiration.'],
    ['C', 'American call price', 'Value today of the right to buy at any time up to expiration.'],
    ['P', 'American put price', 'Value today of the right to sell at any time up to expiration.'],
  ],
  mods: {
    types: {
      t: 'The kinds of options', d: 'by right, exercise date, underlying, settlement, issuer and path',
      x: String.raw`
## From the ground up
You've found a house you would like to buy for 300,000, but you need three months to arrange a loan. You say to the owner: "I'll give you 5,000 today, and for that you reserve the house for me at 300,000 for three months." If the city announces a new underground station in the meantime and the house is worth 380,000, you'll buy at 300,000. If mould is found and it's worth 220,000, you walk away and have lost only the 5,000. That's an **option**: *the right, but not the obligation*, to do something at a price agreed today. The 5,000 is the premium. The owner has the opposite position: they receive 5,000 in any case, and must do whatever you decide.

**From this story you can read off everything important.** *Why does the option cost something?* Because it gives you only advantages, and nobody gives those away. *When is it worth more?* If the reserved price is lower, the period longer, and above all if it's *uncertain* what the house will be worth: with great uncertainty large gains are possible, while your loss remains 5,000. In no other place in finance is uncertainty something good for its owner.

**Two basic kinds.** The right to buy: **call** (as with the house). The right to sell: **put**: like insurance: "whatever happens to my car, I may sell it to you for 20,000." Since each can be bought or sold, there are four positions; every more complicated structure is composed of these.

**What does one use them for?** *Protect*: put on one's own shares. *Earn*: sell a call on shares one wouldn't mind selling anyway. *Bet* with a limited stake. *Express something that can't be done otherwise*: "I don't know whether it will go up or down, but it will move violently."

**Many hidden options** surround you: the right to repay a mortgage early, to return a purchase within 14 days, to extend a tenancy, to stop a project halfway. Whoever has learned to recognise them sees value where others see nothing.

## In detail
An **option** is a contract that gives its buyer a right without an obligation. The buyer pays for this right once, at the start: the price is called the **premium**. The seller, also called the **writer**, receives the premium and in exchange takes on the obligation: if the buyer wants to use the right, the writer must perform. Every other difference between options is a variation on this theme. It helps to classify an option by asking six questions.

## 1. What may the holder do?
Call option :: The right to **buy** the underlying at the exercise price. It becomes more valuable when the underlying rises.
Put option :: The right to **sell** the underlying at the exercise price. It becomes more valuable when the underlying falls. A put on something you own works like insurance: the exercise price minus the premium is the least you will end up with.

There are four basic positions, because each right can be bought or sold: long call, short call, long put, short put. "Short call" does not mean the right to sell. It means you have sold somebody else the right to buy from you.

## 2. When may the holder do it?
European option :: Can be exercised only on the expiration date. Most index options and most over-the-counter currency options are European. They are the easiest to price, because only the final price matters.
American option :: Can be exercised on any day up to expiration. Exchange-traded options on single shares are normally American. The extra freedom can never be a disadvantage, so an American option is worth at least as much as the otherwise identical European one.
Bermudan option :: Can be exercised on a list of dates, for example on every coupon date. It lies between the European and the American option, in its rules as well as in its value. Many callable bonds and swaptions are of this kind.

The names have nothing to do with geography: all three kinds are traded on every continent.

## 3. What is the underlying?
| Underlying | Peculiarity | Consequence for pricing |
|---|---|---|
| Single share | pays dividends on known dates; contract usually covers 100 shares | subtract the present value of the dividends from the share price |
| Share index, ETF | many small dividends spread over the year | use a dividend yield $q$ |
| Currency | the foreign currency earns foreign interest | the foreign rate takes the place of $q$ (Garman–Kohlhagen formula) |
| Futures contract | entering a futures costs nothing | price with the Black (1976) formula; exercise gives a futures position plus cash |
| Commodity | storage costs, convenience yield | mostly written on the futures, not on the spot price |
| Interest rate | caps, floors, swaptions | the underlying is a forward rate or a forward swap rate |
| Bond | the price is pulled towards par as maturity approaches | the volatility of the price shrinks over time, a constant one is wrong |
| Credit | CDS options | the contract disappears if the borrower defaults |
| Volatility | VIX options | written on a futures of volatility; volatility falls back to its average |

## 4. What happens at exercise?
Physical delivery :: The underlying changes hands against payment of the exercise price. Usual with single shares and with options on futures.
Cash settlement :: Only the difference is paid. Usual with indices, because nobody wants to deliver 500 shares in exact proportions.

## 5. Who has written it, and where is it traded?
Exchange-traded option :: Standardised size, strikes and dates; a clearing house stands between buyer and seller, so the buyer need not know the writer. Easy to sell again.
Over-the-counter (OTC) option :: Agreed directly with a bank. Any size, date or payoff is possible, but the buyer carries the credit risk of the bank, and a resale is only possible at the price the bank names.
Warrant :: Written by the company itself, or by a bank in security form. When a company warrant is exercised, the company issues new shares, so the existing shareholders are diluted.
Employee stock option :: Granted as pay. It cannot be sold, starts to be usable only after a vesting period, and is lost when the employee leaves. For this reason it is often exercised earlier than would be optimal for a tradable option.
Embedded option :: Not traded alone but built into another security: the issuer's right in a callable bond, the holder's right in a putable or convertible bond, the borrower's right to repay a mortgage early.

## 6. Does only the end count, or also the way there?
Plain vanilla option :: Ordinary call or put: the payoff depends only on the final price (and, if American, on the date of exercise).
Path-dependent option :: The payoff also depends on what happened on the way: on the average (Asian), on the highest or lowest price (lookback), or on whether a certain level was touched (barrier).
Digital (binary) option :: The payoff is not a slope but a step: a fixed amount or nothing.

## The vocabulary of position and value
| Word | For a call | For a put | Meaning |
|---|---|---|---|
| In the money | $S > K$ | $S < K$ | immediate exercise would pay something |
| At the money | $S = K$ | $S = K$ | exercise would pay exactly nothing |
| Out of the money | $S < K$ | $S > K$ | exercise would be a loss, so nobody would do it |

**Intrinsic value** is what immediate exercise would bring, never less than zero: $\max(S-K,0)$ for a call and $\max(K-S,0)$ for a put. **Time value** is the rest of the premium. It is the price of waiting: something good may still happen, and if something bad happens, the holder can walk away.

!! Example: splitting a premium
A share costs 52. A call with exercise price 50 costs 4.60. Intrinsic value: $52-50=2$. Time value: $4.60-2=2.60$. A call with exercise price 55 costs 1.90. Its intrinsic value is zero, so the whole 1.90 is time value: the buyer pays only for the possibility that the price passes 55.
!!

> One question answers most confusions: who has the right, and who has the obligation? Whoever paid the premium has the right and can lose no more than the premium. Whoever received it has the obligation, and the loss can be many times the premium.

## A family tree in one table
| Distinguished by | Kinds | In one sentence |
|---|---|---|
| Right | call, put | buy or sell |
| When? | European, American, Bermudan | only at the end; at any time; on certain days |
| On what? | share, index, currency, future, rate, credit, commodity | the object |
| How is it settled? | physical, cash | goods or difference |
| What does the payoff look like? | vanilla, digital, power, chooser | normal; all or nothing; … |
| Does the path matter? | barrier, Asian, lookback, cliquet | "if ever …"; average; best; in stages |
| How many objects? | basket, rainbow, spread, exchange, quanto | sum; best of; difference; swap; other currency |
| Who issues? | exchange, bank (OTC), company (warrant, employee option), nature (real option) | |
` },
    payoff: {
      t: 'Payoff and profit of the four basic positions', d: 'formulas, break-even points, largest gain and loss',
      x: String.raw`
## From the ground up
The best way to understand options is to draw them. On the horizontal axis: what the share costs on the last day. On the vertical: what you have. An ordinary share gives a diagonal line: one euro up, one euro more. An option gives a line with a *kink*. The whole art of options consists of placing kinks where you want them.

**Four pictures you should be able to draw in your sleep.** *Call bought*: flat, then from the strike price on rising: a hockey stick. Loss limited, gain unlimited. *Call sold*: the same picture turned upside down: gain limited to the premium, loss unlimited. *Put bought*: falling, then from the strike on flat: gain if it falls. *Put sold*: upside down: collects the premium and has to buy when prices are falling.

**Payoff isn't profit.** The payoff is what the option is worth at the end; it's never negative for the buyer. For the profit, deduct the premium. Many beginners don't exercise an option that's worth 3 because they paid 5: "I'd make a loss!" Wrong: the 5 are gone either way. Exercising reduces the loss from 5 to 2. *Past costs are no argument.*

**Break-even:** call: strike + premium. Put: strike − premium. The share must cross not only the strike but the premium as well. That's why "the share rose and I still lost" is a common experience.

**Zero-sum.** What one wins, the other loses. The buyer has many small losses and rare large gains, the seller the reverse. On average, fairly priced, neither wins; in practice sellers earn slightly, as payment for the unpleasantness of their risk.

## In detail
The **payoff** is what the option is worth on the expiration date. The **profit** is the payoff minus the premium paid, or plus the premium received. (Strictly, the premium should be carried forward with interest, because it is paid earlier. In simple diagrams this is ignored.)

## Long call
At expiration the holder compares two prices. If the share costs more than $K$, buying at $K$ and selling in the market brings $S_T-K$. If it costs less, the option is thrown away.
$$\text{payoff}=\max(S_T-K,\,0),\qquad \text{profit}=\max(S_T-K,\,0)-c$$
The break-even point is $K+c$. Below $K$ the loss is constant and equal to the premium. Upwards the gain has no limit.

## Short call
The mirror image: whatever the buyer wins, the writer loses.
$$\text{payoff}=-\max(S_T-K,\,0),\qquad \text{profit}=c-\max(S_T-K,\,0)$$
The most the writer can earn is the premium, and there is no limit to the loss. If the writer owns the share (**covered call**), the loss on the option is matched by the gain on the share. If not (**naked call**), the writer would have to buy the share at any price.

## Long put
$$\text{payoff}=\max(K-S_T,\,0),\qquad \text{profit}=\max(K-S_T,\,0)-p$$
The break-even point is $K-p$. The gain is limited, because a price cannot fall below zero: at most $K-p$.

## Short put
$$\text{payoff}=-\max(K-S_T,\,0),\qquad \text{profit}=p-\max(K-S_T,\,0)$$
The writer earns the premium if the price stays above $K$ and otherwise has to buy at $K$ something that is worth less. The largest loss is $K-p$, when the share becomes worthless. Economically this is what an insurance company does.

| Position | View | Largest gain | Largest loss | Break-even |
|---|---|---|---|---|
| Long call | strong rise | unlimited | $c$ | $K+c$ |
| Short call | no rise | $c$ | unlimited | $K+c$ |
| Long put | strong fall | $K-p$ | $p$ | $K-p$ |
| Short put | no fall | $p$ | $K-p$ | $K-p$ |

!! Example: all four with the same numbers
Exercise price 100, call premium 10.45, put premium 5.57. At expiration the share costs 120.
- Long call: payoff 20, profit $20-10.45=9.55$. Short call: $-9.55$.
- Long put: payoff 0, profit $-5.57$. Short put: $+5.57$.

If instead the share ends at 92, the long call loses 10.45, and the long put has a payoff of 8 and a profit of $8-5.57=2.43$. Note that the put ended in the money and still only just earned something: being right about the direction is not enough, the move also has to be larger than the premium.
!!

## Why options are a zero-sum game, and still useful
The profits of buyer and writer add up to zero in every state. This does not mean that trading is pointless. The buyer may be a pension fund that sleeps better when its losses are limited, and the writer an investor who wants to be paid for carrying this risk. Risk moves to the party that can carry it more easily, and the premium is the price of this transfer.

## Leverage
An option is a cheap way to a large exposure. In the example, 1,000 of capital buys 10 shares or about 96 calls. If the share rises by 20%, the shares earn 200; the calls earn $96\times 9.55\approx 917$. If the share stays at 100, the shares lose nothing, the calls lose everything. Leverage does not create a better average result, it spreads the results more widely.

## Four positions with numbers
!! Example
Share 50; call and put with strike 50, premiums 3.20 and 2.60.
| Share at the end | Call bought | Call sold | Put bought | Put sold |
|---|---|---|---|---|
| 40 | −3.20 | +3.20 | +7.40 | −7.40 |
| 48 | −3.20 | +3.20 | −0.60 | +0.60 |
| 50 | −3.20 | +3.20 | −2.60 | +2.60 |
| 52 | −1.20 | +1.20 | −2.60 | +2.60 |
| 60 | +6.80 | −6.80 | −2.60 | +2.60 |
Break-even: call 53.20; put 47.40. Return on the stake at 60: share +20%, call +213%; at 50: share 0%, call −100%.
!!
` },
    bounds: {
      t: 'What determines the price, and its limits', d: 'six drivers, upper and lower bounds, early exercise',
      x: String.raw`
## From the ground up
Before using a formula, it's worth asking what can be said about the price of an option *without any model*, by common sense alone. Surprisingly much. The method is always the same: "If the price were lower than X, I could make a profit without risk, and thousands of others too. So it isn't lower."

**Upper limit.** The right to buy a share can't be worth more than the share itself. Who would pay 60 for the right to buy something that costs 50? The right to sell for 50 can't be worth more than 50.

**Lower limit.** A call with a strike of 40 on a share at 50 must be worth *at least* the difference, and even a little more: for you pay the 40 only at the end, and in the meantime you have the interest on it. So at least $50-40e^{-rT}$. If it were lower: buy the option, sell the share, put the money in the bank: certain gain.

**Six things move the price**, and you can work out each direction with the house example. Share price up: call up, put down. Strike higher: call down, put up. *Volatility* higher: **both up**. Longer time: usually both up. Interest rate up: call up (you pay later), put down. Dividend: call down (share loses value, option holder doesn't receive it), put up.

**An astonishing consequence: never exercise an American call early** (without dividends). If you don't want the share any more, *sell* the option rather than exercise it: you get at least the lower limit, which is higher than what exercising would bring. You'd give away insurance and interest. With *puts* it's different: if the company is almost bankrupt, the share can hardly fall further; then better to take the money today than later.

## In detail
Before any model is used, a great deal can be said about option prices from one principle: **no arbitrage**. If two portfolios are certain to be worth the same in the future, they must cost the same today; and a portfolio that can never lose must not be free.

## The six drivers of the price
| If this rises | European call | European put | Why? |
|---|---|---|---|
| Price of the underlying $S_0$ | rises | falls | the final price is more likely to be above the strike |
| Exercise price $K$ | falls | rises | one has to pay more, or receives more |
| Volatility $\sigma$ | rises | rises | large moves help the holder, and losses are cut off either way |
| Time to expiration $T$ | rises (without dividends) | unclear | more can happen, but the put holder waits longer for the cash $K$ |
| Risk-free rate $r$ | rises | falls | the exercise price, paid later, is worth less today |
| Dividends | falls | rises | the share price drops by about the dividend, and the option holder does not receive it |

American options always gain from a longer time, because the holder could simply behave as if the option were shorter.

The effect of volatility is the one that surprises most people. For a shareholder, uncertainty is bad news. For the owner of an option it is good news, since the owner takes part in only one side of it.

## Upper bounds
A call can never cost more than the share itself: nobody would pay more for the right to buy a thing than for the thing. A put can never bring more than $K$, and the European one only at expiration:
$$c\le S_0,\qquad C\le S_0,\qquad p\le K e^{-rT},\qquad P\le K$$

## Lower bounds, with proof
For a European call on a share without dividends:
$$c\ \ge\ \max\left(S_0-Ke^{-rT},\,0\right)$$

++ Derivation: compare two portfolios
Portfolio A: one call plus the cash amount $Ke^{-rT}$, invested at the risk-free rate. Portfolio B: one share.
1. At expiration the cash has grown to exactly $K$.
2. If $S_T>K$, portfolio A uses the cash to exercise the call and holds one share, worth $S_T$. If $S_T\le K$, it holds the cash $K$, which is at least $S_T$.
3. So A is worth $\max(S_T,K)$, never less than B, which is worth $S_T$.
4. Something that is never worse later cannot be cheaper today: $c+Ke^{-rT}\ge S_0$. Rearranged, this is the bound. Since a right can never have a negative value, zero is the other limit.
++

For a European put, comparing one put plus one share with the cash $Ke^{-rT}$ gives in the same way
$$p\ \ge\ \max\left(Ke^{-rT}-S_0,\,0\right)$$
With dividends whose present value is $D$, replace $S_0$ by $S_0-D$.

!! Example: a bound that is violated
A share costs 51, the exercise price is 50, half a year remains and the rate is 12% per year (continuously compounded). Lower bound of the call: $51-50e^{-0.12\cdot0.5}=51-47.09=3.91$. Suppose the call is offered at 3.
1. Buy the call for 3, sell the share short for 51, invest the 48 that remain.
2. After six months the 48 have become $48e^{0.06}=50.97$.
3. If the share costs more than 50, exercise and return the share: profit $50.97-50=0.97$. If it costs less, buy it in the market: the profit is even larger.

Nothing was invested, and nothing can be lost. Such trades disappear within seconds, which is exactly why the bound holds.
!!

## When does early exercise make sense?
**American call without dividends: never.** Exercising brings $S_0-K$. The option is worth at least $S_0-Ke^{-rT}$, which is more. There are two reasons: the holder keeps the money $K$ and earns interest on it, and keeps the insurance against a fall below $K$. Anyone who no longer wants the option should sell it, not exercise it. Therefore $C=c$.

**American call with dividends: possibly just before an ex-dividend date.** The holder of the option does not get the dividend. If it is larger than the interest saved on $K$ plus the remaining insurance value, exercising immediately before the ex-date is better. At any other moment waiting is better.

**American put: often sensible, even without dividends.** Suppose the share is almost worthless. The put now pays practically $K$, and it cannot rise further. Waiting only delays the money and costs interest. So when a put is deep in the money, and interest rates are high, early exercise is right. For this reason $P>p$ whenever the rate is positive.

With the standard numbers ($S_0=K=100$, $r=5\%$, $\sigma=20\%$, one year) the European put is worth 5.57 and the American one 6.09. The difference of 0.52 is the price of the right to act early.

## Bounds for American options
$$C\ge\max(S_0-K,0),\quad P\ge\max(K-S_0,0),\quad S_0-K\ \le\ C-P\ \le\ S_0-Ke^{-rT}$$
The last line is all that remains of put–call parity for American options without dividends: an interval instead of an equation, because nobody knows when the other side will exercise.

## Finding the mispriced option
!! Example
Share 50, strike 45, half a year, rate 6%: lower limit $50-45e^{-0.03}=6.33$. Offered at 5.80. Buy the call (−5.80), sell the share short (+50), invest 44.20 at 6% → 45.55. In six months: share at 60: exercise, pay 45, return the share: **+0.55**. Share at 38: let it expire, buy at 38: **+7.55**. In no case a loss.
!!
!! Example: dividend and early exercise
American call, strike 40, share 58, dividend 2.50 tomorrow, 20 days left, 5%. Exercise today: 18.00. Wait: share about 55.50: call at least $55.5-40e^{-0.0027}=15.61$. Interest gained by waiting: 0.11, insurance almost nothing: less than 2.50: *exercise shortly before the dividend*.
!!
` },
    parity: {
      t: 'Put–call parity', d: 'derivation, forms for dividends, currencies and futures, synthetic positions',
      x: String.raw`
## From the ground up
Suppose you own a share and buy a put with a strike of 100. Whatever happens, you have at least 100 at the end; if the share rises, you have more. Your neighbour has no share but 100 in the bank (discounted) and a call with a strike of 100. At the end: if the share is below 100, they have 100; if above, they exercise and have the share. *You both have exactly the same, in every conceivable world.* So today both must have cost the same.
$$S+P=C+Ke^{-rT}$$
That's **put–call parity**: perhaps the most beautiful equation in finance, since it needs no assumption at all about how prices move. No volatility, no bell curve. Just the thought that two equal things have equal prices.

**What can you do with it?** *Calculate one from the other*: whoever has a formula for calls has one for puts as well. *Check prices*: if the equation isn't true, someone is giving away money (or you've forgotten a dividend). *Rebuild things that are missing*: a share = call − put + bond. Short selling banned? Sell a call and buy a put: works the same (**synthetic**). *See through products*: "capital protection with participation" is a bond plus a call, that is, a share plus a put.

**What it teaches about volatility:** call and put with the same strike and date must have the *same* implied volatility, otherwise parity would be violated. "Calls are dear, puts are cheap" can't be true with the same strike.

**When does it only hold approximately?** With American options (you can exercise early), with dividends (then deduct their present value from the share price), when a share is difficult to borrow (then puts seem too dear: in truth borrowing is dear).

## In detail
A put, a call, a share and a bond are four different securities, but if you know the prices of three, you know the fourth. This relation needs no model and no assumption about volatility.

$$c+Ke^{-rT}=p+S_0$$

++ Derivation: fiduciary call against protective put
**Fiduciary call:** a call plus cash of $Ke^{-rT}$ in a riskless bond. **Protective put:** a share plus a put.
| At expiration | $S_T>K$ | $S_T\le K$ |
|---|---|---|
| Call | $S_T-K$ | 0 |
| Bond | $K$ | $K$ |
| **Fiduciary call** | $S_T$ | $K$ |
| Put | 0 | $K-S_T$ |
| Share | $S_T$ | $S_T$ |
| **Protective put** | $S_T$ | $K$ |

Both are worth $\max(S_T,K)$ in every state, so they must cost the same today. European exercise is needed: otherwise one of the options might disappear on the way.
++

## Reading it four ways
| Wanted | Built from | Name |
|---|---|---|
| Call | $p+S_0-Ke^{-rT}$ | synthetic call: put, share, loan |
| Put | $c-S_0+Ke^{-rT}$ | synthetic put: call, short share, bond |
| Share | $c-p+Ke^{-rT}$ | synthetic share: long call, short put, bond |
| Riskless bond | $S_0+p-c$ | synthetic bond (used in a "conversion") |

A long call and a short put with the same strike make a **forward**: at expiration you own the share for $K$ in every case. Hence
$$c-p=S_0-Ke^{-rT}=(F_0-K)\,e^{-rT}$$
where $F_0$ is the forward price. If the strike equals the forward price, the call and the put cost the same.

## Forms for underlyings with income
| Underlying | Parity |
|---|---|
| Share with known dividends of present value $D$ | $c+Ke^{-rT}=p+S_0-D$ |
| Index with yield $q$ | $c+Ke^{-rT}=p+S_0e^{-qT}$ |
| Currency, foreign rate $r_f$ | $c+Ke^{-rT}=p+S_0e^{-r_fT}$ |
| Futures with price $F_0$ | $c+Ke^{-rT}=p+F_0e^{-rT}$ |

!! Example: arbitrage when parity fails
A share costs 100, strike 100, one year, rate 5%. The call costs 10.45. Parity demands $p=10.45-100+95.12=5.57$. Suppose the put is quoted at 6.50.
1. The put is too expensive: sell it, and build the same put synthetically.
2. Today: sell the put $+6.50$, sell the share short $+100$, buy the call $-10.45$, invest $-95.12$. Left over: $0.93$.
3. After one year the bond pays 100. If the share is above 100, use it to exercise the call and return the share. If it is below 100, the put is exercised against you: you buy at 100 and return this share. In both cases nothing is owed.

The 0.93 is riskless. In reality borrowing the share, spreads and fees eat up most of such differences.
!!

## What parity teaches
- **Volatility cancels out.** A call and a put with the same strike and date must have the same implied volatility. If they seem not to, the forward price or the dividends used are wrong.
- **Market practice uses it to read out dividends and funding rates:** from a pair of options one obtains the implied forward price.
- **The value of a company can be read in the same way.** Shareholders own a call on the company's assets with the debt as the exercise price; lenders own a riskless bond and have sold a put. This is the idea of the Merton model of credit risk.

## Arbitrage by parity
!! Example
Share 80; strike 80; nine months; 4%; call 7.40; put 4.10. $S+P=84.10$; $C+Ke^{-rT}=7.40+77.64=85.04$. Right side is 0.94 too dear: sell call and borrow 77.64, buy share and put. Today $+85.04-84.10=+0.94$. At the end: share at 95: called away for 80, repay 80. At 65: put: sell for 80, repay 80. **0.94 remains, always.**
If, the other way round, the *left* side seems 0.94 too dear, check for a forgotten dividend before celebrating: its present value must be deducted from the share price. First look for the dividend, then for the free lunch.
!!
Forward version :: $C-P=(F-K)e^{-rT}$: the difference between call and put is a forward. Strike = forward price: call = put.
` },
    binomial: {
      t: 'Pricing with binomial trees', d: 'replication, risk-neutral probabilities, many steps, early exercise',
      x: String.raw`
## From the ground up
How much should an option cost, if a share stands at 100 today and will be at 120 or 90 tomorrow? The call with a strike of 100 pays 20 or 0. Your first thought: "It depends on how likely the rise is." That's natural and *wrong*. Here comes one of the most surprising insights in finance.

**Try to imitate the option.** Buy two thirds of a share and borrow 60 (interest ignored). If the share rises: $\frac23\cdot120-60=20$. If it falls: $\frac23\cdot90-60=0$. Exactly like the option! And what did it cost? $66.67-60=6.67$. So the option must cost 6.67. Where did probability come in? *Nowhere.* If the rise is almost certain, the share is still at 100 today because it's risky; that is already contained in its price.

**Why two thirds?** Because the option fluctuates by 20 when the share fluctuates by 30: $\frac{20}{30}$. This ratio is called **delta**, and tells you how many shares behave like the option at the moment.

**A shortcut:** instead of imitating, ask: with which probability would the *share* be a fair game (without a risk premium)? $120p+90(1-p)=100$: $p=\frac13$. Use this artificial probability for the option: $\frac13\cdot20=6.67$. The same result. This *risk-neutral* probability isn't what will happen; it's a tool that incorporates the imitation argument.

**One step is a toy. A hundred steps aren't.** Divide the year into 100 small periods in which the price moves up or down a little: a dense tree with a hundred end points, whose distribution resembles the bell curve. Calculate from back to front. And at every node you can ask whether early exercise would be better: this makes the tree the standard method for *American* options, for which there's no formula.

## In detail
The binomial model assumes something that is obviously too simple: in one period the price either rises by a factor $u$ or falls by a factor $d$. From this it extracts the central idea of all option pricing.

## One period: build the option from shares and debt
$$\Delta=\frac{c_u-c_d}{S_0u-S_0d}$$
Here $c_u$ and $c_d$ are the option's values after a rise and a fall. Hold $\Delta$ shares and sell one option. Then the portfolio is worth the same in both states, so it is riskless and must earn the risk-free rate.

!! Example: replication step by step
A share costs 20 and will cost 22 or 18 in three months. A call has a strike of 21, the rate is 4% per year (continuously compounded).
1. Payoffs: $c_u=1$, $c_d=0$. So $\Delta=\frac{1-0}{22-18}=0.25$.
2. Portfolio: 0.25 shares minus one call. After a rise: $22\cdot0.25-1=4.50$. After a fall: $18\cdot0.25=4.50$. No risk remains.
3. Present value: $4.50\,e^{-0.04\cdot0.25}=4.455$.
4. The shares cost $20\cdot0.25=5$ today. So the call must be worth $5-4.455=0.545$.
!!

Notice what was never needed: the probability of a rise. Optimists and pessimists agree on the price of the option, once they agree on the price of the share.

## Risk-neutral probability
If the replication is solved in general, the result can be written as a discounted average:
$$c=e^{-r\Delta t}\left[\pi c_u+(1-\pi)c_d\right],\qquad \pi=\frac{e^{r\Delta t}-d}{u-d}$$
The number $\pi$ looks like a probability, and it is the one at which the share earns exactly the risk-free rate on average: $\pi S_0u+(1-\pi)S_0d=S_0e^{r\Delta t}$. It is **not** a forecast. It is the probability in an imaginary world where nobody asks for a reward for risk. Since the option can be hedged perfectly, its price is the same in that world as in ours, and calculating there is far easier.

++ Derivation of the formula
1. The replicating portfolio holds $\Delta$ shares and $B$ in the bank, with $\Delta S_0u+Be^{r\Delta t}=c_u$ and $\Delta S_0d+Be^{r\Delta t}=c_d$.
2. Subtracting gives $\Delta=\frac{c_u-c_d}{S_0(u-d)}$, and then $B=e^{-r\Delta t}\,\frac{uc_d-dc_u}{u-d}$.
3. The price is $\Delta S_0+B=\frac{c_u-c_d}{u-d}+e^{-r\Delta t}\frac{uc_d-dc_u}{u-d}$.
4. Collect the terms with $c_u$ and $c_d$: $e^{-r\Delta t}\left[\frac{e^{r\Delta t}-d}{u-d}c_u+\frac{u-e^{r\Delta t}}{u-d}c_d\right]$. The two fractions add up to one, and the first is $\pi$.

For the model to be free of arbitrage, $d<e^{r\Delta t}<u$ must hold: neither the share nor the bank account may be better in both states.
++

In the example $\pi=\frac{e^{0.01}-0.9}{1.1-0.9}=0.5503$, and $0.5503\cdot1\cdot e^{-0.01}=0.545$, as before.

## How to choose u and d
The tree has to have the same volatility as the share. Cox, Ross and Rubinstein (1979) chose
$$u=e^{\sigma\sqrt{\Delta t}},\qquad d=\frac1u$$
Because $ud=1$, a rise followed by a fall leads back to the same price. The branches meet (the tree **recombines**), so $n$ steps have only $n+1$ final prices instead of $2^n$.

## Several periods: from the back to the front
1. Draw all prices of the share up to expiration.
2. Write the payoffs in the last column.
3. Go back one column: each value is the discounted risk-neutral average of its two successors.
4. **American option:** at each node compare this continuation value with the value of immediate exercise and keep the larger one.
5. The number at the root is the price today.

!! Example: American put, two steps
$S_0=K=100$, $r=5\%$, $\sigma=20\%$, one year, so $\Delta t=0.5$, $u=1.1519$, $d=0.8681$, $\pi=0.5539$.
1. Final prices: 132.69, 100, 75.36. Put payoffs: 0, 0, 24.64.
2. After one fall (price 86.81), continuation value: $e^{-0.025}\cdot0.4461\cdot24.64=10.72$. Immediate exercise: $100-86.81=13.19$. So exercise, value 13.19.
3. After one rise the value is 0.
4. Today: $e^{-0.025}\cdot0.4461\cdot13.19=5.74$. Without early exercise it would have been 4.66.
!!

## Many steps
| Steps | European call | European put | American put |
|---|---|---|---|
| 1 | 12.16 | 7.29 | 7.29 |
| 2 | 9.54 | 4.66 | 5.74 |
| 3 | 11.04 | 6.17 | 6.50 |
| 50 | 10.41 | 5.53 | 6.07 |
| 500 | 10.45 | 5.57 | 6.09 |
| Black–Scholes | 10.4506 | 5.5735 | no formula |

The values swing around the limit and settle down. This is no accident: with ever smaller steps the binomial distribution becomes the lognormal one, and the tree turns into the Black–Scholes–Merton model.

## Dividends, currencies, futures in the tree
Only the growth rate changes: $\pi=\frac{a-d}{u-d}$ with $a=e^{r\Delta t}$ for a share without dividends, $a=e^{(r-q)\Delta t}$ for an index, $a=e^{(r-r_f)\Delta t}$ for a currency, and $a=1$ for a futures, because a futures requires no capital and therefore has no growth in the risk-neutral world. Discounting is always with $r$.

> The three great ideas in this simple model are: hedge the risk away, so that the real probability does not matter; calculate in the risk-neutral world; and work backwards, so that decisions along the way can be included.

## Two steps, American put
$$u=e^{\sigma\sqrt{\Delta t}},\quad d=\tfrac1u,\quad p=\frac{e^{r\Delta t}-d}{u-d}$$
!! Example
Share 60, strike 62, volatility 30%, 5%, two steps of 3 months. $u=1.1618$, $d=0.8607$, $p=\frac{1.01258-0.8607}{0.3011}=0.504$.
End: 80.99; 60; 44.45: put 0; 2; 17.55. *Upper node* (69.71): $\frac{0.496\cdot2}{1.01258}=0.98$; exercise: 0. *Lower node* (51.64): waiting $\frac{0.504\cdot2+0.496\cdot17.55}{1.01258}=9.59$; exercise **10.36**: exercise! *Today:* $\frac{0.504\cdot0.98+0.496\cdot10.36}{1.01258}=5.56$ (exercising today: 2). European: 5.18. The right to exercise early is worth 0.38.
!!
` },
    bsm: {
      t: 'The Black–Scholes–Merton model', d: 'assumptions, where the formula comes from, what each part means, extensions',
      x: String.raw`
## From the ground up
In 1973 three economists answered a question that people had been puzzling over for seventy years: is there a formula for the price of an option? What they found became the most used formula in economics, and earned a Nobel Prize. The thought is the one you know from the tree: *imitate the option with shares and loans*, but adjusted not once a day but continuously. If imitation succeeds perfectly, the price is known.

**Read the formula as a sentence:** $C=S\,N(d_1)-Ke^{-rT}N(d_2)$. "What I receive on average, minus what I pay on average." $N(d_2)$ is the (risk-neutral) probability that it will be exercised at all; multiplied by the discounted strike: my expected payment. $S\,N(d_1)$ is the present value of the share I get in the cases when I exercise. And $N(d_1)$ is at the same time the delta: the number of shares in the imitation. Three meanings in one formula.

**What does *not* appear in it?** The expected return of the share. If you believe that the share will double and I that it will halve, we nevertheless agree on the option price, provided we agree on *volatility*. That's hard to believe and the core of everything.

**What does it assume?** Trading without costs and at any moment; constant volatility; no jumps; known interest rate. All of this is wrong. Why is it still used? Because it serves as a *translator*. Traders don't quote "4.72" but "volatility 23%". The formula translates one into the other, like a thermometer turning warmth into a number. If you put in different volatilities for different strikes, it gives right prices for wrong reasons.

**How precise does it have to be?** For an ordinary three-month option: volatility uncertain by 2 percentage points means 8% on the price. The third decimal is therefore a decoration.

## In detail
In 1973 Fischer Black, Myron Scholes and Robert Merton found a formula for European options in continuous time. The thought is that of the binomial tree with infinitely many steps: an option can be copied by constantly adjusted trading in the share, so its price is the cost of this copy.

## The formula
$$c=S_0N(d_1)-Ke^{-rT}N(d_2),\qquad p=Ke^{-rT}N(-d_2)-S_0N(-d_1)$$
$$d_1=\frac{\ln(S_0/K)+(r+\sigma^2/2)\,T}{\sigma\sqrt T},\qquad d_2=d_1-\sigma\sqrt T$$
$N(x)$ is the probability that a standard normal variable is below $x$.

## What each part means
- $N(d_2)$ is the risk-neutral probability that the option will be exercised. So $Ke^{-rT}N(d_2)$ is the present value of the exercise price, multiplied by the probability that it has to be paid.
- $S_0N(d_1)$ is the present value of receiving the share, but only in the states where the option is exercised. $N(d_1)$ is larger than $N(d_2)$, because in exactly these states the share is worth more than on average.
- As a recipe: hold $N(d_1)$ shares and borrow $Ke^{-rT}N(d_2)$. This portfolio behaves like the call for the next instant, then it has to be adjusted.

!! Example: one calculation in full
$S_0=100$, $K=100$, $r=5\%$, $\sigma=20\%$, $T=1$.
1. $d_1=\frac{\ln 1+(0.05+0.02)\cdot1}{0.2}=0.35$, $d_2=0.35-0.20=0.15$.
2. From the normal table: $N(0.35)=0.6368$, $N(0.15)=0.5596$.
3. Discounted strike: $100e^{-0.05}=95.12$.
4. Call: $100\cdot0.6368-95.12\cdot0.5596=63.68-53.23=10.45$.
5. Put by parity: $10.45+95.12-100=5.57$.

To copy the call, one would buy 0.6368 shares for 63.68 and borrow 53.23.
!!

## The assumptions, and what happens in reality
| Assumption | Reality | Effect |
|---|---|---|
| Price follows a geometric Brownian motion, returns are normal | jumps and fat tails | options far out of the money cost more than the formula says |
| Volatility is constant and known | it changes, and rises when prices fall | the volatility smile and skew |
| Trading is continuous and free of charge | gaps overnight, spreads, fees | hedging errors, wider quotes |
| The rate is constant, and the same for borrowing and lending | funding spreads | small for short options, important for long ones |
| No dividends | dividends | simple corrections, see below |
| Short selling without limits | borrowing fees | puts on shares that are hard to borrow become expensive |

## Where the formula comes from
++ Derivation 1: the hedging argument and the differential equation
1. The share follows $dS=\mu S\,dt+\sigma S\,dz$, where $dz$ is the random shock.
2. By Itô's lemma the option value $f(S,t)$ changes by $df=\left(\frac{\partial f}{\partial S}\mu S+\frac{\partial f}{\partial t}+\frac12\frac{\partial^2f}{\partial S^2}\sigma^2S^2\right)dt+\frac{\partial f}{\partial S}\sigma S\,dz$.
3. Form the portfolio $\Pi=-f+\frac{\partial f}{\partial S}S$: one option sold, $\partial f/\partial S$ shares held. In $d\Pi$ the terms with $dz$ cancel, and with them $\mu$.
4. The portfolio is riskless for an instant, so $d\Pi=r\Pi\,dt$. Inserting gives the Black–Scholes–Merton equation
$$\frac{\partial f}{\partial t}+rS\frac{\partial f}{\partial S}+\frac12\sigma^2S^2\frac{\partial^2f}{\partial S^2}=rf$$
5. Every derivative on this share obeys the same equation. What makes it a call is the boundary condition $f=\max(S-K,0)$ at expiration. The expected return $\mu$ does not appear anywhere.
++
++ Derivation 2: expected payoff in the risk-neutral world
1. In that world $\ln S_T$ is normal with mean $\ln S_0+(r-\sigma^2/2)T$ and variance $\sigma^2T$.
2. The price is $c=e^{-rT}E[\max(S_T-K,0)]=e^{-rT}E[S_T;\,S_T>K]-Ke^{-rT}\Pr(S_T>K)$.
3. $\Pr(S_T>K)=\Pr\left(z>-d_2\right)=N(d_2)$, from standardising $\ln S_T$.
4. For a lognormal variable the partial expectation is $E[S_T;\,S_T>K]=S_0e^{rT}N(d_1)$.
5. Together: $c=S_0N(d_1)-Ke^{-rT}N(d_2)$.

The term $-\sigma^2/2$ appears because the average of $\ln S_T$ is lower than the logarithm of the average: ups and downs of equal percentage lose money.
++

## One formula, many underlyings
If the underlying pays income at rate $q$, replace $S_0$ by $S_0e^{-qT}$ everywhere (Merton 1973):
$$c=S_0e^{-qT}N(d_1)-Ke^{-rT}N(d_2),\qquad d_1=\frac{\ln(S_0/K)+(r-q+\sigma^2/2)T}{\sigma\sqrt T}$$
| Underlying | What is $q$? | Name |
|---|---|---|
| Share with known dividends | use $S_0-D$ with $D$ the present value of the dividends | |
| Index | dividend yield | Merton |
| Currency | foreign interest rate $r_f$ | Garman–Kohlhagen |
| Futures price $F_0$ | $q=r$ | Black 1976 |

For the futures the formula becomes especially simple, and it is the market standard for commodities, bonds and interest rates:
$$c=e^{-rT}\left[F_0N(d_1)-KN(d_2)\right],\qquad d_1=\frac{\ln(F_0/K)+\sigma^2T/2}{\sigma\sqrt T}$$
With a dividend yield of 3% the call of the example falls from 10.45 to 8.65, and the put rises from 5.57 to 6.73.

## Warrants
When company warrants are exercised, new shares are created. With $N_s$ existing shares and $M$ warrants (one new share each), the value of each warrant is $\frac{N_s}{N_s+M}$ times the value of an ordinary call on the share. If the market knows about the issue, the dilution is already in the share price.

> Traders do not believe in the assumptions, but they still use the formula: as a language. A price is translated into the one unknown number, the volatility, and options with different strikes and dates become comparable.

## Once by hand
!! Example
$S=60$, $K=62$, $T=0.5$, $r=5\%$, $\sigma=30\%$. $d_1=\frac{\ln\frac{60}{62}+(0.05+0.045)\cdot0.5}{0.2121}=\frac{-0.0328+0.0475}{0.2121}=0.069$; $d_2=-0.143$. $N(d_1)=0.5276$; $N(d_2)=0.4432$.
$C=60\cdot0.5276-62\cdot0.9753\cdot0.4432=31.66-26.80=4.86$. Put by parity: $4.86+60.47-60=5.33$. The two-step tree gave 5.18: with 50 steps 5.33.
What if volatility were 32%: call 5.19: +0.33: vega 0.167 per point.
!!
Dividend yield :: Replace $S$ by $Se^{-qT}$.
Currency (Garman–Kohlhagen) :: $q$ = foreign interest rate.
Future (Black 1976) :: $S\to Fe^{-rT}$.
` },
    greeks: {
      t: 'The Greeks: how the price reacts', d: 'delta, gamma, vega, theta, rho, second-order Greeks, hedging',
      x: String.raw`
## From the ground up
A car has a speedometer, rev counter, fuel gauge and thermometer. An option too has several instruments, each measuring something else, named after Greek letters. Whoever drives without them learns that something is wrong only when the engine smokes.

**Delta: how fast am I going?** If the share rises by 1, the option rises by delta (between 0 and 1 for a call). 0.60 means: behaves at the moment like 0.60 shares. Also a rough estimate of the chance that the option will end in the money.

**Gamma: how quickly does the speed change?** Delta isn't constant. If the share rises, the call resembles a share more and more. Gamma measures by how much delta changes. Whoever has *bought* options has positive gamma: things get better in the right direction and less bad in the wrong one: pleasant. Whoever has *sold* them has the reverse: like a car whose brakes get weaker the faster it goes. Greatest shortly before expiry close to the strike.

**Theta: what does time cost?** Each day an option loses a little value even if nothing happens: like an ice cube. For the buyer the price they pay for pleasant gamma. *Gamma and theta are two sides of the same coin.* No one gets the first without paying the second.

**Vega: what if the mood changes?** If the market expects greater fluctuation, all options become dearer. Greatest with long maturities. **Rho:** interest rate; small, except with long maturities.

**What are they used for?** *Hedging*: a trader who has sold 1,000 calls with delta 0.60 buys 600 shares: small movements then no longer matter. Tomorrow delta is 0.65: buy another 50. This *buying after rises and selling after falls* costs money: exactly as much as the premium brought in, if volatility was estimated correctly. That is the deepest meaning of Black–Scholes: *the price of an option is the cost of its hedging.*

## In detail
A **Greek** is the answer to the question: how much does the value of the option change if one input moves a little and all others stay the same? Mathematically they are partial derivatives. For a trader they are the inventory of risks.

The numbers below belong to a call and a put with $S_0=K=100$, $r=5\%$, $\sigma=20\%$, one year; call 10.45, put 5.57.

## Delta: sensitivity to the price
$$\Delta_{c}=N(d_1)=0.637,\qquad \Delta_{p}=N(d_1)-1=-0.363$$
If the share rises by 1, the call gains about 0.64 and the put loses about 0.36. Delta has three readings: the slope of the price curve, the number of shares needed for the hedge, and, roughly, the probability of ending in the money. The last is only an approximation, since the exact risk-neutral probability is $N(d_2)$, here 0.560.

A deep out-of-the-money call has a delta near 0, a deep in-the-money call near 1. With a dividend yield, multiply by $e^{-qT}$. The delta of a share is 1, that of a forward 1, that of a futures $e^{rT}$.

**Delta hedging:** whoever has sold 1,000 calls holds 637 shares. For a small move, gains and losses cancel. But delta itself moves, so the hedge has to be renewed.

## Gamma: sensitivity of delta
$$\Gamma=\frac{n(d_1)}{S_0\sigma\sqrt T}=0.0188$$
where $n(x)$ is the density of the standard normal distribution. Gamma is the same for the call and the put. If the share rises by 1, delta goes from 0.637 to about 0.656. Gamma is largest at the money and shortly before expiration, where a small move decides between everything and nothing.

**Long gamma** (bought options) is pleasant: delta grows when prices rise and shrinks when they fall, so the hedger always sells high and buys low. **Short gamma** (sold options) forces the opposite. Gamma can only be hedged with other options, because shares have a gamma of zero.

## Theta: the passing of time
$$\Theta_{c}=-\frac{S_0n(d_1)\sigma}{2\sqrt T}-rKe^{-rT}N(d_2)$$
For the example this is $-6.41$ per year, or $-0.018$ per calendar day. Each day without movement costs the holder this amount. Theta is not a risk, since time passes with certainty; it is the rent for gamma. A European put deep in the money can have a positive theta, because its holder is waiting for cash.

## Vega: sensitivity to volatility
$$\nu=S_0\,n(d_1)\sqrt T=37.5$$
If volatility rises by one percentage point, from 20% to 21%, call and put each gain about 0.375. Vega is largest at the money and grows with the square root of time: long options are a bet on volatility, short ones a bet on movement. (Vega is not a Greek letter, but the name has stuck.)

## Rho: sensitivity to the interest rate
$$\rho_{c}=KTe^{-rT}N(d_2)=53.2,\qquad \rho_{p}=-KTe^{-rT}N(-d_2)=-41.9$$
One percentage point more interest: call $+0.53$, put $-0.42$. This matters for long maturities; for one-month options rho can be neglected.

## Taylor expansion: all in one line
$$\Delta V\approx \Delta\,\delta S+\tfrac12\Gamma\,(\delta S)^2+\Theta\,\delta t+\nu\,\delta\sigma+\rho\,\delta r$$

!! Example: explaining a profit
The share jumps from 100 to 104 on one day, and implied volatility falls from 20% to 19%. Change of one long call:
1. Delta: $0.637\cdot4=2.55$.
2. Gamma: $\tfrac12\cdot0.0188\cdot16=0.15$.
3. Theta: $-0.02$.
4. Vega: $37.5\cdot(-0.01)=-0.38$.
5. Sum: about $+2.30$.

Such a "P&L explain" is produced by banks every evening. If a large unexplained rest remains, either a price or a model is wrong.
!!

## Delta-neutral does not mean riskless
For a delta-hedged portfolio the Black–Scholes–Merton equation says
$$\Theta+\tfrac12\sigma^2S^2\Gamma=r\Pi$$
where $\Pi$ is the value of the portfolio. If gamma is positive, theta must be negative: movement is paid for with time. Over a short period the profit of the hedged option buyer is approximately
$$\tfrac12\Gamma S^2\left(\sigma_{\text{realised}}^2-\sigma_{\text{implied}}^2\right)\delta t$$
So a delta-hedged option is a bet on volatility: one wins if the share fluctuates more than was paid for.

## Second-order Greeks
Vanna :: Change of delta when volatility moves (or of vega when the price moves). Important for skew positions.
Volga (vomma) :: Change of vega when volatility moves. Positive for options away from the money, so they gain twice in a volatility shock.
Charm :: Change of delta through time. It explains why hedges have to be adjusted even over a quiet weekend.
Speed :: Change of gamma when the price moves.

## Making a portfolio neutral
1. Sum the Greeks of all positions.
2. Bring gamma and vega to zero with two traded options: two equations, two unknown quantities.
3. The new options bring their own delta. Bring the total delta to zero with the share, which has neither gamma nor vega.

If a portfolio has a gamma of $-3{,}000$, and a traded option has a gamma of 1.5 and a delta of 0.6, buy 2,000 options and sell 1,200 shares.

In practice nobody aims at zero for everything all the time, because every trade costs money. Banks set limits for each Greek, bring delta near zero every day, and watch gamma and vega.

## A trader's book for one day
$$\Delta V\approx\Delta\cdot\delta S+\tfrac12\Gamma\,\delta S^2+\Theta\,\delta t+\mathcal V\,\delta\sigma$$
!! Example
Sold: 10,000 calls; delta 0.55, gamma 0.030, theta −0.022 per day, vega 0.14; hedged with 5,500 shares; share 60.
*Share +2.50, volatility +1 point:* options: $-10{,}000\,(0.55\cdot2.5+0.5\cdot0.030\cdot6.25-0.022+0.14)=-15{,}868$; shares +13,750: **−2,118**. *Quiet day:* +220. Break-even movement: $\sqrt{\frac{2\cdot0.022}{0.030}}=1.21$ (2.0%): corresponds to 32% annual volatility. *If the share moves less per day than 1.21 on average, the seller earns.*
!!
` },
    vol: {
      t: 'Volatility: historical, implied, smile', d: 'how it is measured, what the market says, why the smile exists',
      x: String.raw`
## From the ground up
Weather can be measured backwards ("last month it rained on 12 days") or as expectation ("the umbrella seller charges triple prices, so rain is expected"). It's the same with volatility. **Historical** volatility is measured from past prices. **Implied** volatility is read from option prices: what fluctuation must buyers and sellers expect in order for this price to be right? One looks in the rear-view mirror, the other through the windscreen, slightly coloured by fear.

**Why coloured?** Because options are insurance, and insurance usually costs more than the average damage. Implied volatility lies on average 2 to 4 points above what then occurs. This **premium** is what sellers of options live on, until the day of the storm.

**The smile.** If the model were right, all options on the same share would have the same implied volatility, whatever the strike. They don't. For shares, puts far below today's price are *considerably* dearer (**skew**). It has been so since October 1987, when markets fell by 20% in one day, something the model considers impossible. Since then buyers pay a surcharge for protection against crashes. For currencies the picture resembles a smile: both sides dearer, since large movements in both directions happen.

**What else?** For different maturities there is a **term structure**: in calm times rising, in panic falling (today terrible, in a year it will be better). Strike and maturity together give a surface: the **volatility surface**: the actual price list of the options market.

**VIX** condenses the prices of many index options into one number: expected fluctuation over the next 30 days, annualised. 16 means: about 1% per day. 32: 2%. It's called a fear gauge, but it's more exactly the price of insurance.

## In detail
Of all inputs of the option formula only one cannot be observed: volatility. So everything in option trading turns around it.

## Kinds of volatility
Historical (realised) volatility :: Measured from past returns: the standard deviation of daily logarithmic returns, multiplied by the square root of the number of trading days per year (usually 252).
Implied volatility :: The volatility that has to be put into the formula to obtain the market price. It is the market's price for volatility, not a pure forecast: it usually includes a premium for risk.
Forward volatility :: The volatility between two future dates that is implied by options with two maturities.
Local volatility :: Volatility as a function of price and time, chosen so that one model fits all option prices of today.
Stochastic volatility :: Volatility that has its own random movement, as in the Heston or SABR model.

!! Example: from daily to annual
The daily returns of a share have a standard deviation of 1.26%. Annual volatility: $1.26\%\cdot\sqrt{252}=20\%$. In reverse, a share with a volatility of 32% moves by about $32/\sqrt{252}\approx2\%$ on a normal day.
!!

## How is implied volatility found?
The formula cannot be solved for $\sigma$. Since the price always rises with volatility, one can search numerically: guess, calculate the price, correct. With Newton's method the correction is the pricing error divided by vega,
$$\sigma_{new}=\sigma_{old}+\frac{c_{market}-c(\sigma_{old})}{\nu(\sigma_{old})}$$
For an option at the money a rule of thumb gives a good start: $c\approx0.4\,S_0\,\sigma\sqrt T$ if the rate is small.

## The smile and the skew
If the model were right, all options on the same underlying with the same date would have the same implied volatility. They do not.
| Market | Shape | Main reason |
|---|---|---|
| Currencies | smile: higher on both sides | jumps and changing volatility in both directions, so fat tails on both sides |
| Shares, indices | skew: higher for low strikes | fear of a crash; leverage rises when prices fall; demand for protective puts |
| Commodities | often higher for high strikes | shortages make prices jump upwards |

The skew in equities has existed only since the crash of October 1987. Before that date the curve was almost flat. This is called "crashophobia".

**Link with the distribution.** A higher implied volatility at a strike means that the market pays more for outcomes there than the lognormal distribution allows. The whole risk-neutral density can be read from call prices (Breeden and Litzenberger 1978):
$$g(K)=e^{rT}\,\frac{\partial^2c}{\partial K^2}\approx e^{rT}\,\frac{c(K-\delta)-2c(K)+c(K+\delta)}{\delta^2}$$
The numerator is the price of a small butterfly, which pays only if the price ends near $K$. So its price divided by its size is the price of this state.

## Term structure and surface
Implied volatility also depends on the maturity. In calm times it usually rises with maturity, in a crisis it falls, because the market expects calm to return. Volatility **reverts to its mean**. The table with strikes in one direction and maturities in the other is the **volatility surface**; traders fill it with quotes, interpolate in between, and price every other option from it.

## Quoting conventions
Moneyness :: Strikes are often stated in relation to the forward, $K/F_0$, or as delta. A "25-delta put" is the put with a delta of $-0.25$.
Risk reversal :: Implied volatility of the 25-delta call minus that of the 25-delta put: the measure of skewness.
Butterfly (strangle) quote :: Average of the two 25-delta volatilities minus the one at the money: the measure of curvature.

## Consequences
- A model with a wrong volatility for the strike also gives a wrong delta. If volatility falls as the share rises, the true delta of an index call is smaller than the formula says.
- Products with a jump in the payoff (barriers, digitals) depend strongly on the slope of the smile.
- A large expected event, for example a court ruling, creates two humps in the distribution. Then the smile can even turn upside down, with a peak at the money.

## Two measurements compared
!! Example
Ten daily log returns (%): 0.8; −1.1; 0.3; −0.4; 1.5; −0.9; 0.2; −1.6; 0.7; 0.5. Mean 0; sum of squares 8.50: variance $\frac{8.50}{9}=0.944$: 0.972% per day: $\cdot\sqrt{252}=15.4\%$ a year.
Option prices imply 19%. *Bet:* sell options and hedge delta: profit approx. $\frac12\Gamma S^2(\sigma_{impl}^2-\sigma_{real}^2)T$. If realised volatility remains 15.4%, gain; with 25% triple loss.
*One-month range* implied by 19% for an index at 5,000: $5{,}000\cdot0.19\cdot\sqrt{\frac1{12}}=274$: ±5.5% in two of three cases.
!!
` },
    exotics: {
      t: 'Exotic options and their pricing', d: 'every type: how it pays, its formula or method, a price, who needs it',
      x: String.raw`
## From the ground up
Ordinary options are off-the-peg clothes. They fit most people fairly well. **Exotic options** are made to measure: someone has a special need, and a bank tailors the right contract. They sound complicated, but each begins with a simple sentence spoken by a customer.

*"I buy oil every day; the price on one particular day doesn't interest me."* → **Asian** option on the average: cheaper, as averages fluctuate less. *"I need protection only if it gets really bad."* → **barrier** (knock-in): comes to life only when a threshold is touched. *"I want protection, but as cheap as possible; if things go well, I don't need it."* → knock-out: dies when the price rises above a threshold. *"I just want 100 if it's above 50, nothing otherwise."* → **digital**. *"I'm afraid of picking the wrong moment."* → **lookback**: the best price during the term; expensive. *"I don't yet know whether I need a call or a put."* → **chooser**. *"I'm bidding for a contract and will know in March whether I need currency."* → **compound**: an option on an option. *"I'd like the better of the two."* → **rainbow**. *"I want the return of American shares, but in euros without currency risk."* → **quanto**.

**Three questions help to understand every one of them.** Does only the *end* count, or also the *path*? How many things does it depend on? Can I *assemble* it from known ones? The last is the most useful: a knock-in plus a knock-out is an ordinary option; a chooser is a call plus a put with other data; a digital is a tight spread of two calls.

**And the price?** Some have formulas. Others need a tree or simulation: let the price take 100,000 random paths, record what the contract pays each time, average, discount. *Every contract that can be described can be priced in this way.* Whether it can be *hedged* is another question: a barrier option close to its barrier shortly before the end has a delta that jumps wildly: traders fear it.

## In detail
An **exotic** option differs from an ordinary one in at least one respect: the form of the payoff, the dependence on the path, the date of exercise, or the number of underlyings. All prices below refer to the same example, so that they can be compared: $S_0=100$, $K=100$, $r=5\%$, $\sigma=20\%$, $T=1$, no dividends. The ordinary call costs **10.45**, the put **5.57**.

There are three ways to a price: a closed formula (if the distribution of what counts is known), a tree or grid (if there is early exercise), and simulation (if the path counts or there are several underlyings).

## Digital (binary) options
Cash-or-nothing call :: Pays a fixed amount $Q$ if the final price is above $K$. Price $Qe^{-rT}N(d_2)$. With $Q=10$: 5.32.
Asset-or-nothing call :: Delivers the share if the price is above $K$, otherwise nothing. Price $S_0N(d_1)$: 63.68.

An ordinary call is one asset-or-nothing call minus $K$ cash-or-nothing calls that pay 1: $63.68-53.23=10.45$. This is simply the Black–Scholes formula, read as a sum of two digitals. Near expiration and near the strike the delta of a digital explodes; in practice it is therefore hedged as a narrow call spread.

## Gap options
There are two strikes: $K_2$ decides **whether** the option pays, $K_1$ **how much**. The price is $S_0N(d_1)-K_1e^{-rT}N(d_2)$, with $d_1$ and $d_2$ calculated from $K_2$. With $K_2=100$ and $K_1=95$ the price is 13.11. If $K_1>K_2$, the payoff can be negative, although it is called an option. Insurance contracts with a deductible often look like this.

## Barrier options
The option appears (**knock-in**) or disappears (**knock-out**) when the price touches a barrier $H$. The barrier is below the price (**down**) or above it (**up**). With call and put this gives eight types.
$$\text{knock-in}+\text{knock-out}=\text{ordinary option}$$
Whoever holds both has an ordinary option in every case. For the example:
| Option | Barrier | Price | Remark |
|---|---|---|---|
| Down-and-out call | 90 | 8.67 | a little cheaper: it is lost if the price falls first |
| Down-and-in call | 90 | 1.79 | pays only after a fall followed by a recovery |
| Up-and-out call | 130 | 3.33 | very cheap: the best outcomes are cut off |
| Up-and-in call | 130 | 7.12 | most of the value lies in the strong rises |

For the down-and-in call with $H\le K$:
$$c_{di}=S_0\left(\frac{H}{S_0}\right)^{2\lambda}N(y)-Ke^{-rT}\left(\frac{H}{S_0}\right)^{2\lambda-2}N\left(y-\sigma\sqrt T\right)$$
$$\lambda=\frac{r+\sigma^2/2}{\sigma^2},\qquad y=\frac{\ln\left(H^2/(S_0K)\right)}{\sigma\sqrt T}+\lambda\sigma\sqrt T$$
The idea behind it is the **reflection principle**: for every path that touches the barrier there is a mirrored one.

Three properties: with knock-out options higher volatility can *lower* the price, because touching becomes more likely; near the barrier delta and gamma jump, so hedging is hard; and contracts check the barrier once a day or continuously, which makes a noticeable difference. For daily observation the barrier is shifted outwards by the factor $e^{0.5826\,\sigma\sqrt{T/m}}$, where $m$ is the number of observations.

## Asian options
The **average** price takes the place of the final price (average price option) or of the strike (average strike option). An average fluctuates less than its last member: the volatility of the average is about $\sigma/\sqrt3$. So Asian options are cheaper: 5.78 for the arithmetic average, 5.55 for the geometric one. There is an exact formula only for the geometric average, since a product of lognormal prices is lognormal and a sum is not. For the arithmetic one, the first two moments are matched with a lognormal distribution and put into Black's formula, or simulation is used, with the geometric option as control variate.

Buyers are companies with regular receipts, for example an airline that buys fuel every week. The average is also hard to manipulate on a single day.

## Lookback options
Floating lookback call :: Pays $S_T-S_{min}$: the holder buys at the lowest price of the whole period. Price 17.22.
Floating lookback put :: Pays $S_{max}-S_T$: the holder sells at the highest price. Price 14.29.
Fixed lookback call :: Pays $\max(S_{max}-K,0)$.

They remove all regret about timing and are correspondingly expensive, here more than one and a half times the ordinary call. Closed formulas exist for continuous observation.

## Options with several dates
Forward start option :: Begins at a later date $T_1$ and is then at the money. Without dividends it is worth today exactly as much as an ordinary at-the-money option with the same life: 10.45 for one year. The reason is that at the start its value is a fixed percentage of the share price, and the present value of the share price is $S_0$.
Cliquet (ratchet) :: A series of forward start options. Each period locks in its gain. Popular in guaranteed savings products.
Compound option :: An option on an option: call on call, put on call, call on put, put on put. First a small premium, then a decision whether to pay the second one. Formula by Geske (1979) with the two-dimensional normal distribution. Used when a company has made a bid and does not yet know whether it will win.
Chooser option :: At time $T_1$ the holder decides whether it is a call or a put.

++ Derivation: the price of a chooser
1. At $T_1$ it is worth $\max(c,p)$.
2. By put–call parity $p=c+Ke^{-r(T-T_1)}-S_{T_1}$, so $\max(c,p)=c+\max\left(Ke^{-r(T-T_1)}-S_{T_1},\,0\right)$.
3. The second term is the payoff of a put with expiration $T_1$ and strike $Ke^{-r(T-T_1)}$.
4. So a chooser is an ordinary call with maturity $T$ plus this short put. With $T_1=0.5$: strike 97.53, put 3.40, chooser $10.45+3.40=13.85$. A straddle (call and put) would cost 16.02.
++

## Options on several underlyings
Exchange option :: The right to give up asset U and receive asset V: $\max(V_T-U_T,0)$. Margrabe (1978): $V_0N(d_1)-U_0N(d_2)$ with the volatility of the ratio, $\hat\sigma=\sqrt{\sigma_U^2+\sigma_V^2-2\rho\sigma_U\sigma_V}$. The interest rate does not appear, because nothing is paid in cash. Two assets worth 100 each, with volatilities of 20% and 30% and a correlation of 0.5, give $\hat\sigma=26.5\%$ and a price of 10.52.
Basket option :: An option on a portfolio. Because fluctuations partly cancel, it is cheaper than the basket of single options. The lower the correlation, the cheaper.
Rainbow option :: Pays on the best or the worst of several assets. The option on the best gains from *low* correlation, the option on the worst from *high* correlation.
Quanto :: Pays the gain on a foreign asset in domestic currency at a rate fixed in advance. Its price depends on the correlation between the asset and the exchange rate.

## Other rights
Shout option :: Once during its life the holder can "shout" and lock in the current gain, and still take part in further rises. More than European, less than lookback.
Bermudan option :: Exercise on certain dates; priced with a tree.
Power option :: The payoff depends on a power of the price, such as $S_T^2$.

## Variance and volatility swaps
Not options, but swaps on fluctuation. At the end the realised variance is exchanged for a fixed one:
$$\text{payoff}=L_{var}\left(\hat V-V_K\right)$$
The fair fixed variance can be read from the prices of all options out of the money, weighted with $1/K^2$, without any model of volatility. The VIX index is the square root of such a sum for 30 days. A volatility swap pays on $\hat\sigma-\sigma_K$; since the root is a curved function, its fair rate lies a little below the root of the fair variance.

## Which method for which option?
| Feature | Method |
|---|---|
| Digital, gap, barrier with continuous observation, lookback, exchange | closed formula |
| American, Bermudan, callable | tree or finite differences |
| Arithmetic Asian, daily barrier, basket, cliquet | simulation or approximation |
| Barrier for hedging purposes | static replication with ordinary options along the barrier |

> Two warnings hold for all of them. A formula with constant volatility can be clearly wrong where the payoff jumps. And a product that costs nothing at the start always contains a sold option: look for it.

## The same underlying, eight contracts
!! Example
Share 100, strike 100, one year, 25%, 4%. (Simulated or by formula, rounded.)
| Contract | Price | Compared with plain |
|---|---|---|
| Plain call | 11.8 | 100% |
| Digital: 10 if above 100 | 4.9 | |
| Asian call (daily average) | 6.7 | 57% |
| Knock-out at 80 (down-and-out) | 11.5 | 97% |
| Knock-out at 130 (up-and-out) | 2.2 | 18% |
| Lookback call (lowest price as strike) | 20.2 | 170% |
| Chooser after 6 months | 16.9 | 143% |
| Forward start in 6 months (6 months at the money) | 8.0 | 68% |
Whoever understands *why* each line is dearer or cheaper has understood exotic options.
!!
` },
    strategies: {
      t: 'Option strategies', d: 'covered call, protective put, spreads, straddles and collars, with numbers',
      x: String.raw`
## From the ground up
A cook has only a few basic ingredients and makes hundreds of dishes of them. With options there are four (call and put, bought and sold), plus share and bond. A **strategy** is a recipe. Instead of learning recipes by heart, ask: *what do I expect, how certain am I, and what do I want to give up for it?*

**"I own the share and am worried."** Buy a put (**protective put**): floor under the price, costs like insurance. Too dear? Also sell a call: gives up gains above a limit in exchange (**collar**).

**"I own the share and expect nothing."** Sell a call (**covered call**): rent on the share. Popular as "additional income"; in truth you sell the good future for cash today. In a year with +40% you'll regret it.

**"I expect a moderate rise."** Buy a call at 100, sell one at 110 (**bull spread**): half the price, half the dream. Reverse: bear spread.

**"Something is going to happen, I don't know which way."** Buy call and put (**straddle**); more cheaply with strikes further apart (**strangle**). Before quarterly figures everybody has this idea: so it's expensive. You don't win if it moves but if it moves *more than expected*.

**"Nothing will happen."** Sell both: income while it's quiet. With protection further out (**butterfly, condor**), so that a storm doesn't ruin you. Anyone who does it without protection has usually been successful for years, and then not any more.

**"Now is quieter than later."** Sell a short one and buy a long one (**calendar**): time gnaws faster at the short.

**The rule behind all:** no recipe has a gain without a price. With fair prices all have an expected value of zero (apart from premiums for risk). So choose not "the best" strategy but the one which *expresses your opinion precisely* and whose loss you can bear.

## In detail
Options are building blocks. Nearly every payoff can be composed from calls and puts with various strikes. The following prices belong to one example: share 100, one year, $r=5\%$, $\sigma=20\%$.
| Strike | Call | Put |
|---|---|---|
| 90 | 16.70 | 2.31 |
| 95 | 13.35 | 3.71 |
| 100 | 10.45 | 5.57 |
| 105 | 8.02 | 7.90 |
| 110 | 6.04 | 10.68 |

## One option with the share
**Covered call** (long share, short call). The holder of the share sells the upper part of the possible gain and receives the premium. With the 110 call: effective cost $100-6.04=93.96$, largest profit $110-93.96=16.04$, break-even 93.96. By put–call parity the payoff is that of a sold put. Suitable for a view of "sideways or slightly up". It is not a protection: the full loss below 93.96 remains.

**Protective put** (long share, long put). Insurance for the share. With the 90 put: cost $102.31$, largest loss $102.31-90=12.31$, break-even 102.31, unlimited gain upwards. Payoff as of a call.

**Collar** (long share, long put, short call). The sold call pays for the insurance. With the 95 put and the 110 call: net *income* $6.04-3.71=2.33$. The value at the end lies between 95 and 110, so the profit lies between $-2.67$ and $12.33$. In a **zero-cost collar** the strikes are chosen so that both premiums are equal.

## Spreads: two or more options of the same kind
Bull call spread :: Buy a call with a low strike, sell one with a higher strike. With 100/110: cost $10.45-6.04=4.41$, largest profit $10-4.41=5.59$, break-even 104.41. Cheaper than a call, but with a cap. The same payoff can be made with puts, then as an income at the start.
Bear put spread :: Buy a put with a high strike, sell one with a low strike. With 100/90: cost $5.57-2.31=3.26$, largest profit $6.74$, break-even 96.74.
Box spread :: Bull call spread plus bear put spread with the same strikes. It pays the difference between the strikes in every state, so it is a riskless bond: $4.41+(10.68-5.57)=9.52\approx10e^{-0.05}$ (up to rounding).
Butterfly :: Buy one call each with 90 and 110, sell two with 100. Cost $16.70+6.04-2\cdot10.45=1.84$. Pays 10 at most, exactly at 100. A bet on calm.
Condor :: Like the butterfly, but with two different middle strikes, so the best region is broader and the largest gain smaller. An **iron condor** uses both puts and calls.
Calendar spread :: Sell a short option, buy a longer one with the same strike. It lives from the faster time decay of the short one, and gains if volatility rises.
Diagonal spread :: Different strikes and different dates.
Ratio spread :: Different numbers of options, for example one bought and two sold. Often free at the start, with an open risk.

## Combinations: calls and puts together
Straddle :: Call and put with the same strike. Cost at 100: 16.02. Gains below 83.98 and above 116.02. A bet on a large move in either direction.
Strangle :: Call with a higher strike, put with a lower one. With 90/110: cost 8.35, gains below 81.65 and above 118.35. Cheaper, but needs a larger move.
Strip and strap :: Two puts and one call, or two calls and one put: a straddle with an opinion about the more likely direction.
Risk reversal :: Buy a call, sell a put (or the reverse). A directional position that also expresses a view on the skew.

## How to choose
| | Volatility will rise | No view | Volatility will fall |
|---|---|---|---|
| **Price rises** | buy call | bull spread, share | sell put |
| **No view** | buy straddle | no trade | sell straddle, butterfly, condor |
| **Price falls** | buy put | bear spread, short share | sell call |

The decision rests on two forecasts, not on one. A straddle bought before company results often loses even though the price moves, because the expected move was already in the premium and implied volatility collapses the day after ("volatility crush").

!! Example: is the straddle worth its price?
The straddle costs 16.02. The market therefore expects a move of roughly this size over the year: for an at-the-money option the average absolute move is about $0.8\,\sigma\sqrt T\,S_0=16$. Buying is worthwhile only for somebody who has reasons to expect more than the market does.
!!

## Any payoff from ordinary options
If options with all strikes were traded, every function of the final price could be built from them. A payoff with kinks at certain prices is assembled like this:
1. Start on the left and hold the number of shares equal to the slope there.
2. At every kink buy or sell calls with this strike. The number is the change of slope.
3. Add cash for the level.

The butterfly has slopes $0,1,-1,0$ with kinks at 90, 100, 110, so the changes are $+1,-2,+1$: exactly the quantities above.

## Five recipes compared
!! Example
Share 100; 3 months; call 100: 5.5; put 100: 4.5; call 110: 2.0; put 90: 1.3.
| Strategy | Cost | At 85 | At 100 | At 107 | At 125 |
|---|---|---|---|---|---|
| Share | – | −15 | 0 | +7 | +25 |
| Protective put 90 | 1.3 | −11.3 | −1.3 | +5.7 | +23.7 |
| Covered call 110 | −2.0 | −13 | +2 | +9 | +12 |
| Collar 90/110 | −0.7 | −9.3 | +0.7 | +7.7 | +10.7 |
| Bull spread 100/110 | 3.5 | −3.5 | −3.5 | +3.5 | +6.5 |
| Straddle 100 | 10 | +5 | −10 | −3 | +15 |
| Short strangle 90/110 | −3.3 | −1.7 | +3.3 | +3.3 | −11.7 |
Look at the columns rather than the rows: in each world another one wins.
!!
` },
  },
});
