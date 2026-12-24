/* Forwardok, futuresök, swapok: fajták, cost of carry, értékelés, elszámolás, fedezés, piacok. */
KT.theory('derivs', {
  sym: [
    ['F_0', 'Forward or futures price today', 'The delivery price agreed today at which the new contract is worth nothing.'],
    ['F_t', 'Forward price at time t', 'Delivery price of a new contract with the same delivery date.'],
    ['S_0', 'Spot price today', 'Price for immediate delivery of the underlying.'],
    ['S_t', 'Spot price at time t', 'Price for immediate delivery during the life of the contract.'],
    ['S_T', 'Spot price at expiration', 'Price for immediate delivery on the delivery date.'],
    ['K', 'Delivery price', 'The price fixed in the contract.'],
    ['r_d', 'Domestic interest rate', 'Rate of the currency in which the price is stated (price currency).'],
    ['r_f', 'Foreign interest rate', 'Rate of the currency that is being priced (base currency).'],
    ['r', 'Risk-free rate', 'Continuously compounded annual rate until the delivery date.'],
    ['q', 'Income yield', 'Continuous dividend yield, foreign interest rate or lease rate of the underlying.'],
    ['T', 'Time to delivery', 'In years.'],
    ['h^*', 'Optimal hedge ratio', 'Share of the exposure that should be hedged so that the variance is smallest.'],
    ['\\rho', 'Correlation', 'Correlation between the changes of the spot price and of the futures price.'],
  ],
  mods: {
    types: {
      t: 'The kinds of derivatives', d: 'forward, futures, swap, option, credit derivative: rights, duties, payoffs and markets',
      x: String.raw`
A **derivative** is a contract whose value depends on something else, the **underlying**: a share, an index, a bond, an interest rate, a currency, a commodity, the creditworthiness of a company, even the weather. The parties agree today on a rule for a future payment or delivery. Nothing is produced, only risk changes hands.

## The first division: duty or right
**Forward commitments** (forward, futures, swap) oblige *both* sides. At the start they are worth zero, so nobody pays a price. The payoff is a straight line.
**Contingent claims** (options, credit default swaps) oblige only the seller. The buyer pays a premium, and the payoff has a kink.

## Forward
An agreement between two parties to buy or sell an asset at a fixed price on a fixed future date. The buyer is **long**, the seller **short**.
$$\text{payoff long}=S_T-K,\qquad \text{payoff short}=K-S_T$$
Agreed individually over the counter: any amount, any date. Settled once, at the end. Each side carries the risk that the other cannot pay.

## Futures
The same economic idea in standardised form on an exchange. Size, quality, delivery months and places are fixed, only the price is negotiated. The **clearing house** steps between the parties, and gains and losses are settled **every day** (marking to market).
| | Forward | Futures |
|---|---|---|
| Terms | individual | standardised |
| Trading place | over the counter | exchange |
| Settlement | at the end | daily |
| Counterparty | the other party | clearing house |
| Collateral | by agreement | initial and variation margin |
| Closing out early | by agreement or an opposite contract | opposite trade at any time |
| Delivery | mostly takes place | rarely, usually closed out before |

## Swap
An agreement to exchange payments on several dates. It is a chain of forwards with one common price.
Interest rate swap :: Fixed rate against floating rate on the same notional amount. The notional is only a basis of calculation and is not exchanged.
Overnight indexed swap (OIS) :: Floating side is the compounded overnight rate.
Basis swap :: Floating against floating, for example three-month against one-month rates.
Currency swap :: Interest and principal in two currencies. Here the principal *is* exchanged, at the start and at the end.
Equity swap :: Return of a share or index against a fixed or floating rate.
Total return swap :: All income and price changes of an asset against a floating rate plus spread. One side holds the asset economically without owning it.
Commodity swap :: Fixed against floating price of oil, gas, metals.
Variance swap :: Realised against agreed variance.
Amortising, accreting, forward-start swap :: Notional falls, rises, or the exchange begins later.

## Option
A right to buy (call) or sell (put); see the theory section on options. Options on rates have names of their own: a **cap** is a series of calls on the reference rate (protects a borrower), a **floor** a series of puts (protects a lender), a **collar** a combination, and a **swaption** the right to enter a swap.

## Credit derivatives
Credit default swap (CDS) :: The buyer of protection pays a regular premium. If the reference company defaults, the seller pays the loss: notional × (1 − recovery). Works like insurance, with two differences: the buyer need not own the bond, and the seller need not be an insurer.
CDS index :: Protection on a basket of, for example, 125 companies.
Credit-linked note :: A bond whose repayment falls if a third party defaults.
Collateralised debt obligation (CDO) :: Losses of a portfolio are divided into slices.

!! Example: the same view with four instruments
You expect a share at 50 to rise. After three months it costs 58.
- **Buy the share:** capital 50, gain 8, that is 16%.
- **Forward at 50.50:** no capital (only collateral), gain 7.50.
- **Call with strike 50 for 2.50:** capital 2.50, gain $8-2.50=5.50$, that is 220%.
- If the share falls to 42 instead: share −8, forward −8.50, call −2.50.

The forward behaves like the share bought on credit. The option cuts off the losses, and the premium is the price for it.
!!

## Who uses them?
Hedgers :: Already have a risk and want to lose it: an exporter, an airline, a fund.
Speculators :: Take a risk on purpose, because they expect a gain.
Arbitrageurs :: Exploit differences between prices that belong together. Their trades make the prices consistent.

## Exchange and over the counter
Exchange-traded derivatives are transparent, liquid and safe but rigid. OTC contracts are flexible but opaque, and carry counterparty risk. Since the crisis of 2008 standardised OTC contracts must be **centrally cleared** and reported to trade repositories, and the others require collateral. Measured by notional amount, interest rate contracts are by far the largest group; the notional, however, vastly overstates the risk, because only the differences are paid.

> Benefits: risk is transferred, information becomes visible (implied volatility, expected rates), leverage at low cost, easy short positions. Dangers: leverage, opacity, mismatch with the position to be hedged (basis risk), sudden need for liquidity, and contagion.
` },
    carry: {
      t: 'Arbitrage and the cost of carry', d: 'why the forward price has nothing to do with forecasts; costs and benefits of holding',
      x: String.raw`
## The question
What is a fair price today for a share that will be delivered in six months? The intuitive answer, "what it will probably cost then", is wrong. The right answer needs no forecast at all.

## Cash and carry
Whoever has to deliver a share in six months can simply buy it now and keep it. The cost: the price plus the interest on the money. So the forward price of an asset without income must be
$$F_0=S_0e^{rT}$$
or $S_0(1+r)^T$ with annual compounding.

++ Proof by arbitrage
**If the forward price is too high** ($F_0>S_0e^{rT}$):
1. Today: borrow $S_0$, buy the asset, sell it forward. Money needed: none.
2. At the end: deliver the asset, receive $F_0$, repay $S_0e^{rT}$. Riskless profit: $F_0-S_0e^{rT}$.

**If it is too low** (reverse cash and carry):
1. Today: sell the asset short, invest $S_0$, buy it forward.
2. At the end: receive $S_0e^{rT}$, pay $F_0$, return the asset. Profit: $S_0e^{rT}-F_0$.

Both trades would be done in unlimited size until the price fits.
++

!! Example
Share 100, rate 5%, six months: $F_0=100e^{0.025}=102.53$. If a bank offers 104, borrow 100, buy the share, sell forward: profit in six months $104-102.53=1.47$ per share, independent of the share price then.
!!

An optimist would say: "But the share will rise by 10%!" Then the spot price should be higher already today. All opinions about the future are contained in the spot price; the forward price only adds the interest.

## Replication
Two of three building blocks always make the third:
- long asset + short forward = riskless bond
- long asset + borrowing = long forward
- long forward + riskless bond = long asset (**synthetic share**)

This is the core of derivative pricing: a derivative costs what its copy costs.

## Costs and benefits of holding
Between today and delivery the owner may receive something (dividends, interest) or have to pay something (storage, insurance). Benefits lower the forward price, because the forward buyer does not receive them; costs raise it.
| Underlying | Formula | Example |
|---|---|---|
| no income | $F_0=S_0e^{rT}$ | gold without lending |
| known income with present value $I$ | $F_0=(S_0-I)\,e^{rT}$ | share with a dividend, coupon bond |
| known yield $q$ | $F_0=S_0e^{(r-q)T}$ | index |
| currency | $F_0=S_0e^{(r_d-r_f)T}$ | euro in dollars |
| storage costs with present value $U$ | $F_0=(S_0+U)\,e^{rT}$ | grain |
| storage rate $u$ and convenience yield $y$ | $F_0=S_0e^{(r+u-y)T}$ | oil |

!! Example: with a dividend
The share pays 2 in three months. $F_0=(100-2e^{-0.0125})\,e^{0.025}=100.51$. For an index at 4,000 with a dividend yield of 1.5%, three months: $4{,}000\,e^{0.035\cdot0.25}=4{,}035.2$.
!!

**Convenience yield** is the benefit of having the good physically at hand: a refinery without crude oil stands still. It cannot be observed, only calculated from the prices. When stocks are low it is high, and the forward price can lie below the spot price.

## Currencies: covered interest parity
Buying a currency forward is the same as buying it now and investing it abroad. With simple interest and a rate stated as domestic units per foreign unit:
$$F_0=S_0\,\frac{1+r_d\,T}{1+r_f\,T}$$
EUR/USD 1.1000, dollar rate 4.5%, euro rate 2.5%, six months: $1.1000\cdot\frac{1.0225}{1.0125}=1.1109$. The currency with the *higher* interest rate is cheaper forward. This is no forecast of a devaluation but simple compensation for the interest. The difference between forward and spot is quoted in **forward points** (here 109 pips).

## Why the arbitrage is not always perfect
Transaction costs, different rates for borrowing and lending, fees for short sales, and limits on capital turn the exact price into a narrow **band**. Assets that cannot be sold short or stored (electricity) have no arbitrage relation at all; there expectations and risk premiums do matter.

## Is the forward price a forecast after all?
Keynes and Hicks: if hedgers are mostly sellers (farmers), speculators must be paid to take the other side. Then the futures price is below the expected spot price: **normal backwardation**. If hedgers are mostly buyers, it is above: **normal contango**. With the CAPM: the futures price is below the expected spot price if the asset has positive systematic risk. Do not confuse these with the terms for the *curve*: contango means futures above spot, backwardation futures below spot.
` },
    value: {
      t: 'Valuing forwards and futures during their life', d: 'price against value, mark-to-market, offsetting, FRA, convexity bias',
      x: String.raw`
## Price is not value
The forward **price** is a number in the contract. The **value** is what the contract is worth to one side. At the start the price is chosen so that the value is zero. Afterwards the price stays fixed, but the value moves.

Long position at time $t$:
$$V_t=S_t-K\,e^{-r(T-t)}=(F_t-K)\,e^{-r(T-t)}$$
With income of present value $I_t$: $V_t=S_t-I_t-Ke^{-r(T-t)}$. The short side has the opposite value.

++ Derivation by an opposite trade
1. You are long at $K$. At time $t$ you sell a new forward with the same date at the current price $F_t$.
2. At delivery you receive the asset for $K$ and pass it on for $F_t$. The result $F_t-K$ is certain.
3. A certain amount at $T$ is worth its present value today: $(F_t-K)e^{-r(T-t)}$.
++

!! Example
Six-month forward at 102.53. After three months the share costs 106, the rate is still 5%.
$V=106-102.53\,e^{-0.0125}=4.74$. If the partner went bankrupt now, this amount would be lost. The value is therefore also a measure of counterparty risk.
!!

## Futures: value starts again from zero every day
Because gains and losses are paid daily, the value of a futures after each settlement is zero. Profit has already moved to the margin account.

Initial margin :: Deposit at the start, a few percent of the contract value.
Maintenance margin :: Lower limit, typically about three quarters of the initial margin.
Margin call :: If the account falls below the limit, it has to be filled up **to the initial margin**, not only to the limit.
Variation margin :: The amount paid in.

!! Example: three days
Long one contract on 1,000 barrels at 70. Initial margin 6,000, maintenance 4,500.
| Day | Settlement price | Gain | Account | Call |
|---|---|---|---|---|
| 0 | 70.00 | | 6,000 | |
| 1 | 69.20 | −800 | 5,200 | none |
| 2 | 68.10 | −1,100 | 4,100 | 1,900 |
| 3 | 69.50 | +1,400 | 7,400 | none |

Total: $(69.50-70)\cdot1{,}000=-500$, exactly the change in the price: $7{,}400-6{,}000-1{,}900=-500$.
!!

## Do forward and futures prices differ?
With constant (or known) interest rates they are equal. If rates fluctuate, the correlation matters. If the underlying rises when rates rise, the long futures position is better: gains come when they can be reinvested at high rates, losses when they are financed cheaply. Then the futures price is above the forward price. With negative correlation (bonds, interest rates) it is below. For maturities of a few months the difference is negligible.

## Interest rates: forward rate agreement (FRA)
A FRA fixes the interest rate of a future loan. "3×6" (three against six) means that it begins in three months and ends in six. At the beginning of the loan only the difference is paid, discounted because interest would normally be due at the end:
$$\text{payment to the long}=N\,\frac{(MRR-f)\,\tau}{1+MRR\,\tau}$$
The long side (the borrower) gains when rates rise. The fair rate follows from the spot rates:
$$1+f\tau=\frac{1+z_2t_2}{1+z_1t_1}$$

!! Example
Three-month rate 4.0%, six-month rate 4.4%, simple interest. $f=\left(\frac{1.022}{1.010}-1\right)\cdot4=4.75\%$.
In three months the reference rate is 5.0%, notional 10 million: $10{,}000{,}000\cdot\frac{(0.05-0.0475)\cdot0.25}{1.0125}=6{,}112$ (with the unrounded rate 4.7525%).
!!

## Interest rate futures and the convexity bias
Short-term rate futures are quoted as $100-\text{rate}$: a price of 95.25 means 4.75%. The **price** falls when rates rise, so whoever wants to hedge rising borrowing costs *sells* futures. One contract on 1 million for three months changes by 25 per basis point.

A FRA pays a discounted amount, so its gains and losses are not symmetric: a falling rate brings a little more than a rising rate costs. The futures pays 25 per basis point in both directions. In addition, daily settlement favours the short side. Therefore the futures rate is above the forward rate:
$$\text{forward rate}\approx\text{futures rate}-\tfrac12\sigma^2T_1T_2$$
With $\sigma=1.2\%$, $T_1=5$, $T_2=5.25$ years this is 19 basis points; for one year it is less than one.

## Bond futures
The seller may choose among several bonds. A **conversion factor** makes them comparable: it is the price of the bond per unit of face value at a yield of 6%.
$$\text{amount received}=\text{futures price}\cdot CF+\text{accrued interest}$$
The factors are not perfect, so one bond is the **cheapest to deliver** (CTD): the one with the smallest value of quoted price − futures price × CF. As a rule, if yields are above 6%, long bonds with low coupons are the cheapest, below 6% short ones with high coupons. The choice of bond and the choice of the day are options of the seller, which lowers the futures price slightly.
$$F_0=\left[(S_0-I)\,e^{rT}-AI_T\right]\frac1{CF}$$
where $S_0$ is the full price of the cheapest bond, $I$ the present value of coupons before delivery and $AI_T$ the accrued interest on the delivery date.
` },
    swaps: {
      t: 'Swaps: mechanics, pricing, valuation', d: 'swap as bonds or as forwards, par swap rate, currency and equity swaps, credit risk',
      x: String.raw`
## What happens in an interest rate swap
Two parties exchange interest payments on a notional amount. One pays a **fixed** rate, the other a **floating** one. Only the difference is transferred.

!! Example: one period
Notional 100 million, fixed rate 3%, paid semiannually, reference rate for the last half-year 3.6%. Fixed side owes 1.5 million, floating side 1.8 million. The fixed-rate payer receives the difference of 0.3 million.
!!

**Why?** A company with a floating-rate loan that fears rising rates pays fixed in a swap: the floating payments cancel out, and what remains is a fixed-rate loan. A bank with fixed-rate mortgages financed by short deposits does the same. A pension fund with long obligations receives fixed: it obtains duration without buying bonds.

## Two ways to take it apart
**As two bonds.** Paying fixed is the same as having issued a fixed-rate bond and bought a floating-rate bond. The principal amounts cancel.
**As a chain of forwards.** Each payment date is a FRA. All FRAs have the same fixed rate, so at the start single ones are worth something (positive or negative), and only the sum is zero. With a rising curve, the fixed payer pays too much at first and too little later.

## The par swap rate
The floating bond is worth 100 at the start. So the fixed rate must be the coupon at which the fixed bond also costs 100:
$$s=\frac{1-P(T_n)}{\sum_{i=1}^{n}\tau_i\,P(T_i)}$$
where $P(T_i)$ are the discount factors and $\tau_i$ the lengths of the periods (1 for annual, 0.5 for semiannual payments).

!! Example: three years
Discount factors 0.98039, 0.95170, 0.91460. $s=\frac{1-0.91460}{0.98039+0.95170+0.91460}=\frac{0.08540}{2.84669}=3.00\%$.
!!

The same rate can be read as a weighted average of the forward rates, with the discount factors as weights.

## Value during the life
When rates change, the old fixed rate no longer fits the market. For the side that pays fixed, just after a payment date:
$$V=N\,(s_{new}-s_{old})\sum_i\tau_iP(T_i)$$

!! Example: one year later
Two years remain. New discount factors: 0.96618 and 0.92812. New swap rate: $\frac{1-0.92812}{1.89431}=3.794\%$. For a notional of 100 million the payer of 3% gains $100\cdot(0.03794-0.03)\cdot1.89431=1.50$ million.
!!

**Rule of thumb:** the payer of the fixed rate gains when rates rise. Duration of a payer swap = duration of the floater (about half a reset period) − duration of the fixed bond, thus negative.

Between two dates remember that the next floating payment is already known. The floating bond is worth (100 + next floating coupon), discounted from the next date.

## Discounting after 2008
Until 2007 the same curve (Libor) was used for the forward rates and for discounting. Since then one distinguishes: collateralised swaps are discounted with the **overnight curve (OIS)**, because collateral earns this rate, and floating payments are estimated from the curve of the respective reference rate. This is called **multi-curve** valuation. Libor itself has been replaced: in dollars by SOFR, in pounds by SONIA, in francs by SARON; in euro there are €STR and, still, Euribor.

## Currency swap
Interest *and* principal in two currencies. Typical use: a US company can borrow cheaply in dollars but needs euros. It issues a dollar bond, swaps the dollars into euros today, pays euro interest, and at the end exchanges the principal back **at the original rate**.
| Kind | Payments |
|---|---|
| fixed for fixed | both sides fixed, each in its currency |
| fixed for floating (cross-currency) | mixed |
| floating for floating | both floating; the difference is the **cross-currency basis** |

Pricing: each side gets the par rate of its own currency. Value later: difference of two bonds, converted at the current exchange rate, $V=S_t\,B_{for}-B_{dom}$. Because the principal is exchanged at the end, the exchange rate risk and hence the credit risk are much larger than with an interest rate swap.

## Equity swap
One side pays the return of an index including dividends, the other a rate. If the index falls, the receiver of the equity return has to pay *both*. The equity side is worth, per unit of notional, simply (current index ÷ index at the last reset): the return from now on has a present value of zero. So only the interest side needs calculating.

## Comparative advantage, and what is wrong with it
Company A can borrow at 4.0% fixed or reference rate −0.1%; company B at 5.2% or +0.6%. A is better everywhere, but by 1.2 in fixed and only 0.7 in floating. The difference of 0.5 can be shared if A borrows fixed, B floating, and they swap. The objection: B's floating margin is renewed after some months and may rise if its credit worsens, while the 5.2% would have been fixed for years. A part of the "advantage" is thus only the price of a risk.

## Credit risk
A swap is worth zero at first, but may later have a positive value for one side: this would be lost if the partner defaulted. For an interest rate swap the exposure first grows (rates have time to move) and then shrinks (few payments remain). For a currency swap it grows until the end. Protection: netting, collateral, central clearing.

## Ending a swap early
Opposite swap (offset), agreed termination against payment of the value, transfer to a third party (assignment, novation), or exercise of a swaption bought beforehand.
` },
    futhedge: {
      t: 'Hedging with futures', d: 'short and long hedge, basis risk, optimal hedge ratio, equity and duration hedges, rolling',
      x: String.raw`
## Two directions
Short hedge :: Sell futures because you own the asset, or will own it (farmer, exporter, holder of a portfolio). Protects against falling prices.
Long hedge :: Buy futures because you will need the asset (airline, food producer). Protects against rising prices.

The test question: what hurts me? The futures position must gain in exactly this case.

## Should a company hedge at all?
**For:** managers can concentrate on their business; fewer cash shortfalls and lower costs of distress; lower taxes with progressive rates; investments can be carried out also in bad years. **Against:** shareholders can diversify on their own; if competitors do not hedge, hedging can make profits *more* variable, since prices in the industry follow costs; and a loss on the hedge has to be explained, even though the underlying has gained.

## Basis risk
$$\text{basis}=S-F$$
A hedge exchanges price risk for basis risk. With a short hedge opened at time 1 and closed at time 2 the effective price is
$$S_2+(F_1-F_2)=F_1+b_2$$
The futures price $F_1$ is known, the basis $b_2$ is not. It is uncertain for three reasons: the asset is not exactly the one of the contract (jet fuel against heating oil: **cross hedge**), the date is not exact, and the hedge has to be closed before delivery. If the asset differs, there is a second component: the difference between the two spot prices.

If the basis rises (**strengthens**), the short hedger gains; if it falls (**weakens**), the long hedger does.

!! Example: short hedge
A producer sells oil in June. Today's futures price: 70.00. In June the spot price is 64.50 and the futures 65.20. Gain on the futures 4.80, effective price $64.50+4.80=69.30$, which is $70.00+(64.50-65.20)$. The price fell by more than 5, the producer received 0.70 less than hoped: that was the basis.
!!

**Choice of the contract:** the underlying with the highest correlation, and a delivery month shortly *after* the end of the hedge, because prices behave erratically during the delivery month.

## The minimum variance hedge ratio
If the hedge is not exact, "one to one" is not optimal.
$$h^*=\rho\,\frac{\sigma_S}{\sigma_F}$$
++ Derivation
1. Per unit of the asset, the change in value with a short position of $h$ futures is $\Delta S-h\,\Delta F$.
2. Variance: $\sigma_S^2+h^2\sigma_F^2-2h\rho\sigma_S\sigma_F$.
3. Derivative with respect to $h$ equal to zero: $2h\sigma_F^2-2\rho\sigma_S\sigma_F=0$. Hence $h^*=\rho\sigma_S/\sigma_F$.
4. Inserted: the variance that remains is $\sigma_S^2(1-\rho^2)$. So $\rho^2$ is the **hedge effectiveness**: the share of variance removed.

$h^*$ is precisely the slope of the regression of $\Delta S$ on $\Delta F$, and $\rho^2$ its $R^2$.
++
$$N^*=h^*\,\frac{\text{size of the position}}{\text{size of one contract}}$$

!! Example
An airline needs 2 million gallons. Standard deviations per month: jet fuel 0.040, heating oil futures 0.050, correlation 0.80. $h^*=0.8\cdot0.04/0.05=0.64$. Contracts of 42,000 gallons: $0.64\cdot2{,}000{,}000/42{,}000=30.5$, thus 30 or 31. Effectiveness: $0.8^2=64\%$.
!!

**Tailing the hedge:** because futures are settled daily, more precisely values rather than quantities are compared: $N^*=\hat h\,V_A/V_F$ with the regression done on daily *percentage* changes.

## Equity portfolios
$$N=(\beta_{target}-\beta)\,\frac{V_A}{V_F}$$
A portfolio of 5 million with a beta of 1.2, futures at 4,000 with a multiplier of 250 (one contract 1 million): to remove the risk completely, $-1.2\cdot5=-6$, sell six contracts. To get to 0.6: sell three. What remains is the **alpha**, i.e. the skill in selecting shares. Hedging an entire portfolio earns only the risk-free rate, so it makes sense only temporarily, or if one believes in the selection.

## Interest rates
$$N=\frac{P\cdot D_P}{F\cdot D_F}$$
with $P$ and $D_P$ value and duration of the portfolio *at the end of the hedge*, $F$ and $D_F$ contract price and duration of the cheapest-to-deliver bond. Ten million with duration 6.8, contract value 93,062.50 with duration 9.2: $\frac{10{,}000{,}000\cdot6.8}{93{,}062.5\cdot9.2}=79.4$, thus sell 79. The formula assumes parallel shifts; if short and long rates move differently, a mismatch remains.

## Stack and roll
If no contract is long enough, short ones are used and renewed again and again. Each renewal carries a new basis risk. And there is a liquidity problem: losses on futures are due immediately, while the gain on the underlying comes years later. **Metallgesellschaft** (1993) hedged long-term delivery contracts with short oil futures. When prices fell, margin calls of over a billion dollars came in, the parent company lost its nerve and closed the hedge at the worst moment.
` },
    clearing: {
      t: 'Exchanges, OTC markets and central clearing', d: 'order types, margin, netting, the default waterfall, risks of a CCP',
      x: String.raw`
Every derivative raises one question besides the price: will the other side pay? The history of these markets is the history of the answers.

## From handshake to clearing house
Direct trading :: Buyer and seller know each other, each carries the other's risk.
Clearing ring :: Several members settle offsetting positions among themselves. Reduces the number of contracts, but a default hits all.
Complete clearing (CCP) :: The **central counterparty** enters every contract: it becomes the buyer to every seller and the seller to every buyer (**novation**). Since it has equal positions on both sides, it has no market risk as long as everybody pays.

## Netting
**Bilateral:** A owes B 10 from one contract and has a claim of 7 from another. Without netting, B's administrator would demand 10 and pay a fraction of the 7. With netting only the 3 count.
**Multilateral:** A owes B 5, B owes C 5, C owes A 5. Through a CCP all three have a net position of zero. The benefit is large if many contracts are cleared in one place; if some of the trades stay bilateral, the loss of bilateral netting can be larger than the gain.

## Margin
Variation margin :: Daily (or more frequent) settlement of value changes. Removes past losses.
Initial margin :: A deposit against *future* losses in the time needed to close out a defaulted position, about five days for cleared swaps, one or two for futures, ten for uncleared contracts. Calculated so that it is sufficient in 99% of cases or more.
Haircut :: Securities as collateral count for less than their market value.

## The default waterfall
If a member defaults, the CCP first tries to close or hedge the positions, then auctions them among the other members. Losses are covered in this order:
1. initial margin of the defaulter,
2. contribution of the defaulter to the default fund,
3. a part of the CCP's own capital (**skin in the game**),
4. default fund contributions of the other members,
5. additional calls on members (**assessments**), up to a limit,
6. further measures: reduced payment of gains (**variation margin gains haircutting**), forced closing of contracts (**tear-up**),
7. remaining capital of the CCP, then its insolvency.

"The defaulter pays first" sets the right incentive. From step 4 on, survivors pay for the mistakes of others: a certain amount of moral hazard is unavoidable.

## Advantages and dangers
| Advantages | Dangers |
|---|---|
| multilateral netting lowers exposure | risk is concentrated in one place: too big to fail |
| transparent rules in case of default | **procyclicality**: margins rise precisely in a crisis |
| independent valuation every day | members may care less about whom they trade with |
| losses are shared (mutualised) | illiquid or complex contracts are hard to value and to auction |
| easy exit by offsetting | several CCPs split up netting again |

Not every contract is suitable for clearing: it must be standardised, liquid and easy to value. CCPs have failed before: Paris 1974 (sugar), Kuala Lumpur 1983 (palm oil), Hong Kong 1987 (index futures). In 2018 a single power trader, at Nasdaq Clearing, used up two thirds of the default fund.

## OTC trading without a CCP
Legal basis is the **ISDA Master Agreement**: one contract for all trades of two parties, with rules for default and **close-out netting**. The **Credit Support Annex (CSA)** regulates collateral: threshold (up to which no collateral is due), minimum transfer amount, eligible assets, haircuts. Since 2016 large users have had to post initial margin for uncleared trades and to have it kept separately by a third party.

## On the exchange: types of orders
Market order :: At once at the best available price. Certain execution, uncertain price.
Limit order :: Only at a certain price or better. Certain price, uncertain execution.
Stop order :: Becomes a market order once a price is reached. Limits losses, but may be executed far away in a fast market.
Stop-limit order :: Becomes a limit order once the price is reached.
Market if touched :: Like a stop order, but to take profits.
Fill or kill :: All at once or not at all. **Good till cancelled**: remains until it is executed or withdrawn.
Discretionary (market not held) :: The broker may wait for a better price.

## Terms of a futures contract
Quality and quantity of the good, place and months of delivery, quotation, smallest price step, daily **price limits**, position limits. **Open interest** is the number of contracts outstanding: it rises when both sides open new positions and falls when both close. In the delivery month futures and spot price converge, because otherwise one could buy in one market and deliver in the other.
` },
    commodity: {
      t: 'Commodity derivatives', d: 'kinds of commodities, storage, lease rate, convenience yield, shape of the curve, sources of return',
      x: String.raw`
Commodities differ from financial assets in one respect: they are used up. A share is held because somebody wants to own it, oil because somebody wants to burn it. Storage costs money, quality and place matter, and many goods cannot be sold short.

## The kinds
| Group | Examples | Special features |
|---|---|---|
| Energy | crude oil, gas, electricity | expensive storage; electricity practically none, hence extreme price spikes |
| Industrial metals | copper, aluminium | follow the business cycle, easy to store |
| Precious metals | gold, silver | held as an investment, can be lent |
| Grains, softs | wheat, maize, coffee, sugar | harvest once a year, weather, spoil after a time |
| Livestock | cattle, pigs | supply reacts only after months or years |

## Pricing step by step
**Investment commodities** (gold): arbitrage works in both directions, $F_0=(S_0+U)e^{rT}$, with lending $F_0=S_0e^{(r-\ell)T}$ where $\ell$ is the **lease rate**, the interest paid for borrowed metal.

**Consumption commodities** (oil, copper): only one direction works. If the futures is too *high*, one buys, stores and sells forward. If it is too *low*, one would have to sell the stock, and industrial users do not do this, because they need it. So only an upper limit holds:
$$F_0\le (S_0+U)\,e^{rT}$$
The gap is filled by the **convenience yield** $y$: $F_0=S_0e^{(r+u-y)T}$.

!! Example: reading out the convenience yield
Oil costs 80, the one-year futures 76, rate 5%, storage 4% per year. $y=r+u-\frac1T\ln\frac{F_0}{S_0}=0.05+0.04-\ln(0.95)=0.09+0.0513=14.1\%$. The market values immediate availability at 14% per year: stocks must be low.
!!

## The shape of the curve
Contango :: Futures prices rise with maturity. Stocks are plentiful, storage has to be paid for.
Backwardation :: Futures prices fall with maturity. Stocks are scarce, and immediate goods are worth a premium.
Seasonal curve :: Gas is more expensive for winter months, grain cheapest after the harvest. One cannot arbitrage it away, because one cannot bring the harvest forward.

**Theories.** *Insurance theory* (Keynes): producers sell futures and pay a premium, so prices are too low and rise towards the spot price. *Hedging pressure*: it depends on whether producers or consumers hedge more. *Theory of storage*: stocks decide; low stocks mean a high convenience yield and backwardation.

## Where does the return of a futures investment come from?
$$\text{total return}=\text{price return}+\text{roll return}+\text{collateral return}$$
Price return :: Change of the futures price (or, according to another convention, of the spot price).
Roll return :: Before expiration one sells the short contract and buys the next one. In backwardation the new one is cheaper, and one gets more contracts: positive. In contango it is negative.
Collateral return :: Interest on the cash that lies behind the futures.

!! Example
A fund holds a contract that rises from 80 to 84 (+5%). It rolls into the next month at 86: roll return $\frac{84-86}{84}=-2.4\%$. Interest over the period 1%. Total about $+3.6\%$. The newspaper reported "+5%".
!!

## Spreads
Crack spread :: Refinery margin: buy crude, sell petrol and heating oil. A 3-2-1 spread means three barrels of crude for two of petrol and one of heating oil.
Crush spread :: Soybeans into meal and oil.
Spark spread :: Gas into electricity. **Dark spread**: coal into electricity.
Calendar spread :: The same good, two months: a bet on stocks.
Basis (location, quality) spread :: The same good in another place or grade.

## Hedging jet fuel, weather and electricity
If no contract exists for the good, a related one is used (cross hedge). **Weather derivatives** pay according to degree days: heating degree days = the sum of max(0, 65°F − average temperature) over a month. They hedge the *quantity* sold, not the price. Electricity contracts are swaps or options on delivery over a certain period, such as "base load, first quarter".
` },
    fx: {
      t: 'Foreign exchange: quotes, forwards, parities', d: 'spot and cross rates, points, purchasing power and interest parity, kinds of FX risk',
      x: String.raw`
## Reading a quote
An exchange rate is the price of one currency in units of another. In EUR/USD = 1.1000 the first is the **base currency** (the good), the second the **quote currency** (the money): one euro costs 1.10 dollars. A rise means that the base currency has become stronger. The dollar is the base against most currencies; exceptions are euro, pound, Australian and New Zealand dollar.

Bid and ask :: At 1.0998/1.1002 the bank buys euros at 1.0998 and sells them at 1.1002. The customer always gets the worse side.
Pip :: The fourth decimal; for the yen the second.
Forward points :: Difference between forward and spot in pips.

**Percentage changes** are not symmetric. If the euro rises from 1.10 to 1.21 dollars (+10%), the dollar falls from 0.9091 to 0.8264 euros, i.e. by 9.1%.

## Cross rates
If EUR/USD = 1.10 and USD/JPY = 150, then EUR/JPY = 165: units cancel as in fractions. With bid and ask one always pays the worse side twice. If a bank quotes a rate outside the band thus calculated, **triangular arbitrage** is possible.

## Kinds of contracts
Spot :: Exchange within two working days (dollar/Canadian dollar one).
Outright forward :: Exchange at a later date at a rate fixed today.
FX swap :: Spot purchase and simultaneous forward sale. Not a currency risk but a loan in one currency secured by the other; the largest segment of the market.
Non-deliverable forward (NDF) :: Only the difference is paid, in dollars. For currencies with capital controls.
Currency futures, options, currency swaps :: As for other underlyings.

The market trades around the clock, almost ten trillion dollars a day, and the dollar takes part in nearly nine of ten trades.

## The forward rate: covered interest parity
$$F=S\,\frac{1+r_{quote}\,T}{1+r_{base}\,T}$$
A bank that invests in the high-rate currency and hedges the exchange rate earns exactly what it would earn at home. Since 2008 small deviations have persisted (**cross-currency basis**), because balance sheets have become expensive for banks.

## What determines rates in the long run?
Law of one price :: The same good costs the same everywhere, converted into one currency. Often violated: transport, tariffs, services.
Absolute purchasing power parity :: The rate equals the ratio of price levels.
Relative purchasing power parity :: The rate *changes* by the difference in inflation: $\%\Delta S\approx\pi_{quote}-\pi_{base}$. Works over many years, hardly over months.
Ex ante PPP :: The same with *expected* inflation.
Uncovered interest parity :: The currency with the higher rate is expected to fall by the interest difference. Contradicted by the data in the short run, hence the **carry trade**.
International Fisher effect :: Nominal rate differences equal differences in expected inflation if real rates are equal everywhere.
Real exchange rate :: Nominal rate adjusted for prices, $S\cdot P_{base}/P_{quote}$: how expensive is a country really?

!! Example: carry trade
Borrow at 1% in currency A, invest at 6% in currency B. If the rate stays put, 5% remain. If B falls by 3%, about 2% remain. If it falls by 20% in a crisis, as has happened many times, four years of gains are gone. The returns have a negative skew: many small gains, few large losses.
!!

## Three kinds of exchange rate risk for a company
Transaction risk :: Contracts already signed in a foreign currency. Easy to hedge with forwards.
Translation risk :: Foreign subsidiaries have to be converted for the consolidated accounts. Affects reported numbers; can be reduced by borrowing in the foreign currency.
Economic risk :: Future competitiveness: if the home currency rises, foreign rivals become cheaper. Hardest to measure, hedged by moving production rather than by contracts.

Forward or option? A **forward** locks in the rate, also when it later turns out to have been a mistake. An **option** gives a guaranteed minimum and leaves the chance open, for a premium. For uncertain orders (a bid that may not be accepted) an option is the right instrument, because a forward would become a naked position.
` },
  },
});
