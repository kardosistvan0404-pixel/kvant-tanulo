/* Kötvények: fajták, árazás, hozammutatók, hozamgörbe, átlagidő és konvexitás, beágyazott opciók, pénzpiaci eszközök, piacok. */
KT.theory('bonds', {
  sym: [
    ['PV_0', 'Present value today', 'What the future payments are worth now.'],
    ['PV_+', 'Price after a rise in yield', 'Price of the bond if the yield is higher by Δy.'],
    ['PV_-', 'Price after a fall in yield', 'Price of the bond if the yield is lower by Δy.'],
    ['PV', 'Present value', 'What future payments are worth on the valuation date.'],
    ['CF_t', 'Cash flow at time t', 'Coupon, principal, or both, paid at time t.'],
    ['\\Delta y', 'Change of yield', 'As a decimal number: 0.01 is one percentage point, or 100 basis points.'],
    ['YTM', 'Yield to maturity', 'The single discount rate at which the present value of all promised payments equals the price.'],
    ['MRR', 'Market reference rate', 'The variable base rate of a floating-rate note, for example SOFR, €STR or Euribor.'],
    ['QM', 'Quoted margin', 'The fixed margin over the reference rate written in the contract.'],
    ['DM', 'Discount margin', 'The margin the market demands today for this credit risk.'],
    ['OAS', 'Option-adjusted spread', 'Constant spread over the benchmark curve after the value of embedded options has been removed.'],
    ['FV', 'Face value', 'The principal that is repaid at maturity; usually 100 in quotations.'],
    ['z_t', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_T', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_1', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_2', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_3', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_A', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['z_{A+B}', 'Spot rate', 'Annual yield today for a single payment at one future date.'],
    ['AOR', 'Add-on rate', 'Yearly interest on the amount invested, as banks quote it for deposits and repos.'],
    ['DR', 'Discount rate', 'Yearly discount, quoted on the face value and not on the amount invested. Used for bills.'],
    ['V', 'Value', 'Value of the paper or right named in the index.'],
    ['y', 'Yield', 'Annual yield to maturity used for discounting.'],
    ['r', 'Discount rate', 'Annual rate per period used for discounting.'],
    ['C', 'Coupon', 'Interest payment per period, in units of money.'],
  ],
  mods: {
    types: {
      t: 'The kinds of bonds and how each is priced', d: 'by coupon, repayment, issuer, security, embedded rights and market',
      x: String.raw`
## From the ground up
Your neighbour asks: "Lend me 1,000 euros. I'll give you 40 each year, and in five years your 1,000 back." You write this on a piece of paper. That piece of paper is a **bond**. If you may sell it on to somebody else, who then receives the 40 euros and the 1,000, it is a *tradable* bond. Everything else in the enormous world of fixed income consists of variations on this piece of paper, and each variation answers a concrete wish of the borrower or the lender.

**Five questions sort all bonds.** *Who owes?* A state (can raise taxes), a town, a company, a bank, a pool of mortgages. This decides whether you'll get your money. *How is interest paid?* Fixed; floating with the market; not at all, but as a discount on purchase; tied to inflation; rising in steps. This decides who bears the risk of changing interest rates. *How is the principal repaid?* All at the end; a bit each year; with a large final instalment. *What serves as security?* Nothing but a promise; a building; a portfolio of loans. *Who has additional rights?* The borrower may repay early (bad for you: they do so when rates have fallen); you may return it early (good for you); you may exchange it for shares.

**Every right has a price.** This is the key to understanding valuations. A bond which the borrower may repay early must yield more than an otherwise identical one without this right. A bond you can convert into shares may yield less. So whoever sees an unusually high yield should ask not "why is this such a good deal?" but "which right am I giving away, or which risk am I taking?".

**And why "fixed" income?** Because the *plan* is fixed, not the value. If the market rate rises to 6%, nobody will pay 1,000 for your paper with 40 euros a year. Its price falls until the buyer also gets 6%. That seesaw, *rates up, prices down*, accompanies us through the whole subject.

## In detail
A **fixed-income instrument** is a loan in the form of a security: the issuer receives money today and promises payments according to a fixed plan. "Fixed" does not mean that the amounts never change. It means that the *rule* for the payments is fixed in advance, in contrast to a share, whose dividends are decided by the company year by year.

One principle prices all of them: **the value is the sum of the present values of all payments, each discounted at a rate that fits its date and its risk.** The kinds differ in what the payments are, how certain they are, and who may change the plan.

## 1. By coupon
**Fixed-rate bond.** The same coupon in every period, principal at the end. The basic form.
$$PV_0=\sum_{t=1}^{n}\frac{C}{(1+r)^t}+\frac{FV}{(1+r)^n}$$
Five years, 4% annually: at a yield of 4% the price is 100 (**par**), at 5% it is 95.67 (**discount**), at 3% it is 104.58 (**premium**). If the coupon is lower than what the market demands, the buyer is compensated by a price below par.

**Zero-coupon bond.** A single payment at the end; the interest is the difference between price and face value.
$$PV_0=\frac{FV}{(1+r)^n}$$
Five years at 5%: $100/1.05^5=78.35$. There is no reinvestment risk, but the price reacts more strongly to yields than that of any coupon bond with the same maturity. **STRIPS** are zeros made by separating the coupons and the principal of a government bond, and selling each payment on its own.

**Floating-rate note (FRN).** The coupon is reset each period to the reference rate plus a fixed **quoted margin**: $\text{coupon}=MRR+QM$. When rates rise, the coupon rises, so the price stays near par. What can move the price is credit risk. If the market demands a **discount margin** different from the quoted margin:
$$PV_0=\sum_{t=1}^{N}\frac{(MRR+QM)\,FV/m}{\left(1+\frac{MRR+DM}{m}\right)^{t}}+\frac{FV}{\left(1+\frac{MRR+DM}{m}\right)^{N}}$$
Two years, quarterly, reference rate 3%, quoted margin 0.5%, demanded margin 0.9%: price 99.23. If $QM=DM$, the price on a coupon date is exactly 100.

FRNs with extras: a **cap** limits the coupon upwards (good for the issuer; the investor has sold an option, so the price is lower), a **floor** limits it downwards (good for the investor). An **inverse floater** pays a fixed rate minus the reference rate: it gains twice when rates fall, and has a very long duration. It is priced as a portfolio: fixed-rate bond minus floater.

**Step-up bond.** The coupon rises on fixed dates. It is priced like any bond, coupon by coupon: five years with 2, 2.5, 3, 4, 5 at a yield of 4% gives 96.62. Often the issuer can call it as soon as the coupon steps up.

**Deferred coupon bond.** Nothing in the first years, then higher coupons. Suits projects that do not earn yet.

**Payment-in-kind (PIK) bond.** The issuer may pay the interest with additional bonds. The debt grows, and with it the risk, so the yield is high.

**Index-linked bond.** Payments follow an index, almost always consumer prices. In the usual **capital-indexed** form (TIPS and most government linkers) the *principal* is multiplied by the index ratio, and the fixed real coupon is paid on this growing principal. With a coupon of 1.5% and prices that have risen by 8% since issue, the coupon is $1.5\%\cdot108=1.62$. To price it, discount the real payments with the **real yield**, then multiply by the index ratio: five years, real yield 1%: $102.43\cdot1.08=110.62$. In the **interest-indexed** form only the coupon is adjusted. The difference between the nominal yield and the real yield of the same maturity is the **breakeven inflation rate**: whoever expects more inflation than that buys the linker.

**Credit-linked and sustainability-linked notes.** The coupon rises if the rating falls or if an environmental target is missed.

## 2. By repayment of the principal
Bullet :: All principal on the last day. The borrower needs a large sum at once, usually from a new bond (refinancing risk).
Fully amortising :: Equal payments that contain interest and principal; the debt is zero at the end. The payment follows from the annuity formula.
Partially amortising :: Regular repayments and a remaining **balloon** at the end.
Sinking fund :: The issuer has to retire part of the issue each year. This lowers credit risk, but bonds may be redeemed just when yields have fallen.
Perpetual :: Never repaid. Its price is a perpetuity: $PV_0=C/r$; a coupon of 4 at 5% gives 80.
Waterfall :: In securitisations: repayments go first to the senior tranche, then to the junior ones.

!! Example: an amortising loan
100,000 for five years at 4%. Annual payment: $A=\frac{100{,}000\cdot0.04}{1-1.04^{-5}}=22{,}462.71$.
| Year | Interest | Principal | Remaining debt |
|---|---|---|---|
| 1 | 4,000.00 | 18,462.71 | 81,537.29 |
| 2 | 3,261.49 | 19,201.22 | 62,336.07 |
| 3 | 2,493.44 | 19,969.27 | 42,366.80 |
| 4 | 1,694.67 | 20,768.04 | 21,598.76 |
| 5 | 863.95 | 21,598.76 | 0 |

The payment stays the same, but the share of interest falls each year, because interest is due only on what is still owed.
!!

## 3. By issuer
| Kind | Who owes? | Source of repayment | Remark |
|---|---|---|---|
| Government (sovereign) | national state | taxes; in its own currency also the central bank in the background | in domestic currency usually the benchmark of the country |
| Subsovereign, municipal | cities, regions | **general obligation**: taxes; **revenue bond**: income of one project | in the USA often tax-free |
| Quasi-government, agency | state-owned institutions | own business, often with a guarantee | small spread over the state |
| Supranational | World Bank, EIB | loans repaid by member states, capital of the members | very high ratings |
| Corporate | companies | operating cash flow | investment grade or high yield |
| Covered bond | bank | bank *and* a pool of mortgages that stays on its balance sheet | double protection (dual recourse) |
| Asset-backed security | special purpose entity | only the pool of loans | see securitisation |

## 4. By rank and security
Secured bonds have a claim on certain assets; **unsecured** ones (called debentures in the USA) only on the company as a whole. In a bankruptcy the order is: first lien, second lien, senior unsecured, senior subordinated, subordinated, junior subordinated, then shareholders. A lower rank means a smaller recovery, and therefore a higher yield. At the bottom are **hybrid** securities, such as the **contingent convertible bonds (CoCos)** of banks, which turn into shares or are written off when the capital ratio falls below a limit.

## 5. By embedded rights
| Bond | Who has the right? | Value | Yield compared with the plain bond |
|---|---|---|---|
| Callable | issuer may repay early | plain bond − call | higher |
| Putable | investor may demand repayment early | plain bond + put | lower |
| Convertible | investor may exchange into shares | plain bond + call on the share | lower |
| Bond with warrant | investor holds a separate option | plain bond + warrant | lower |

The rule: **whoever has the right pays for it.** The pricing with interest rate trees is shown in the section on embedded options.

## 6. By market and currency
Domestic bond :: Issued by a resident, in the home currency, under home law.
Foreign bond :: Issued by a non-resident on the domestic market in domestic currency: Yankee (USA), Samurai (Japan), Bulldog (UK).
Eurobond :: Issued outside the jurisdiction of the currency, for example a dollar bond sold in London. It has nothing to do with the euro. Traditionally less regulated.
Global bond :: Offered at the same time on several markets.
Dual-currency bond :: Coupons in one currency, principal in another: a bond plus a forward on currencies.
Green, social, sustainability bond :: The money is tied to a purpose. Legally an ordinary bond of the same issuer, sometimes with a slightly lower yield ("greenium").

## 7. By maturity
Up to one year: **money market** (Treasury bills, commercial paper, certificates of deposit, repo). Longer: **capital market**, called notes (in the USA two to ten years) or bonds (more than ten years). Money market instruments have their own quoting rules, with simple interest and 360-day years.

> For any unknown instrument three questions lead to a price: what are the payments, in every possible state? Who has the right to change them? What is the right discount rate for this maturity and this risk?

## One borrower, seven bonds
!! Example: which coupon would the same company have to pay?
Five-year risk-free rate 3.0%, credit spread 1.5%.
| Bond | Coupon | Why? |
|---|---|---|
| Plain, fixed | 4.50% | 3.0 + 1.5 |
| Callable after 2 years | 5.05% | + price of the issuer's right |
| Putable after 2 years | 4.10% | − price of the investor's right |
| Convertible | 2.00% | − value of the share option |
| Secured by property | 4.00% | higher recovery |
| Subordinated | 6.20% | lower recovery |
| Floating | reference + 1.5% | no rate risk, same credit risk |
All seven sold at 100, all "fair". The highest coupon isn't the best one: it's the one with the greatest burden.
!!
` },
    pricing: {
      t: 'Pricing a bond, and the price–yield relationship', d: 'discounting, premium and discount, accrued interest, matrix pricing',
      x: String.raw`
## From the ground up
What would you pay for the right to receive 100 euros in one year? If you get 5% at the bank: 95.24, for that amount grows to exactly 100. And for 100 in two years: 90.70. A bond with a 5% coupon for two years is nothing other than 5 euros in one year plus 105 in two: $4.76+95.24=100$. **To price a bond means: discount each payment by itself and add up.** That's the whole theory. The rest is about which rate to use.

**Why does the price fall when rates rise?** The payments are written in stone. If new bonds pay 6%, yours with 5% is less attractive; a buyer will only take it at a discount: 98.17. The discount is precisely as large as is needed for the buyer to get 6% as well. You could say: *coupon says what you receive, price adjusts so that the yield is right.*

**Three words that beginners mix up.** *Coupon rate*: what's printed on it, never changes. *Yield*: what the market demands today, changes by the minute. *Price*: result of the two. Coupon above yield → price above 100 (**premium**). Below → **discount**. Equal → **par**. And with every year that passes, the price wanders towards 100 by itself, even if nothing happens in the market (**pull to par**): whoever buys at 110 and holds to the end loses 10 but has received higher coupons for it.

**Buying in the middle of the year.** Three months after the last coupon the seller is entitled to a quarter of the next. The buyer pays this in addition: **accrued interest**. The price on the screen (*clean*) doesn't contain it, otherwise it would jump on each coupon date; what's really paid is the *dirty* or full price.

**And if a bond is never traded?** Look at neighbours: same rating, three and five years; between them you estimate four (**matrix pricing**). A large part of all "bond prices" is born like that.

## From payments to a price
A bond is a bundle of payments. Each is discounted with the yield per period; with $m$ coupons per year, the yield and the coupon are divided by $m$ and the number of periods is multiplied by $m$.

!! Example: five years, 4% annually, yield 5%
| Year | Payment | Discount factor $1/1.05^t$ | Present value |
|---|---|---|---|
| 1 | 4 | 0.9524 | 3.81 |
| 2 | 4 | 0.9070 | 3.63 |
| 3 | 4 | 0.8638 | 3.46 |
| 4 | 4 | 0.8227 | 3.29 |
| 5 | 104 | 0.7835 | 81.49 |
| Sum | | | **95.67** |

Four fifths of the value come from the last payment. That is why the maturity matters more than anything else.
!!

The **yield to maturity (YTM)** turns the question around: which single rate makes the present value equal to the market price? It is the internal rate of return of the bond. There is no formula for it; a calculator searches. Whoever buys the bond earns the YTM only under three conditions: the bond is held to maturity, the issuer pays everything, and every coupon is reinvested at the same yield.

## Five laws of the price–yield curve
1. **Inverse relationship.** When yields rise, prices fall. The payments are fixed; only a lower price can produce a higher return.
2. **Convexity.** A fall in yield raises the price by more than an equal rise lowers it. In the example, yield minus one point: $+4.53\%$; plus one point: $-4.28\%$.
3. **Coupon effect.** With the same maturity, the bond with the lower coupon reacts more strongly, because its money comes back later.
4. **Maturity effect.** With the same coupon, the longer bond reacts more strongly. (Exception: very long bonds at a deep discount.)
5. **Pull to par.** If the yield stays the same, the price of a discount bond climbs to 100, that of a premium bond sinks to 100. This is called the **constant-yield price trajectory**. A capital gain or loss in the tax and accounting sense is measured against this path, not against the purchase price.

| Coupon, maturity | Price at 5% | Modified duration |
|---|---|---|
| 0%, 5 years | 78.35 | 4.76 |
| 4%, 5 years | 95.67 | 4.40 |
| 8%, 5 years | 112.99 | 4.15 |
| 4%, 10 years | 92.28 | 7.96 |
| 4%, 30 years | 84.63 | 16.09 |
| 0%, 30 years | 23.14 | 28.57 |

## Between two coupon dates
The seller has already earned a part of the next coupon. The buyer pays for it: the **accrued interest**.
Full (dirty, invoice) price :: The present value of all remaining payments on the settlement date. This is what is paid.
Flat (clean, quoted) price :: Full price minus accrued interest. This is what is quoted, because otherwise the price would jump on every coupon date without anything having happened.

With $t$ days since the last coupon and $T_c$ days in the period:
$$PV_{\text{full}}=PV_{\text{last coupon date}}\cdot(1+r)^{t/T_c},\qquad AI=\frac{t}{T_c}\cdot C$$

!! Example: 120 days after the coupon
The bond above, 30/360 convention, yield 5%.
1. Value on the last coupon date: 95.67.
2. Full price: $95.67\cdot1.05^{120/360}=97.24$.
3. Accrued interest: $\frac{120}{360}\cdot4=1.33$.
4. Flat price: $97.24-1.33=95.91$.
!!

**Day-count conventions** state how days are counted. **30/360** (each month has 30 days) is usual for corporate bonds in the USA; **actual/actual** for government bonds; **actual/360** in the money market. They exist because calculations used to be done by hand and because each market has kept its habit. The same bond has a slightly different accrued interest under each convention, so the convention is part of the contract.

## Pricing with spot rates
A single yield for all payments is a simplification: a payment due in one year and one due in ten years deserve different rates. The exact, arbitrage-free price uses a spot rate for each date:
$$PV_0=\sum_{t=1}^{n}\frac{CF_t}{(1+z_t)^t}$$
With spot rates of 2.00%, 2.51% and 3.02% a three-year 4% bond is worth $3.92+3.81+95.12=102.85$. Its YTM is 2.99%: a kind of average of the spot rates, close to the last one because the last payment is by far the largest. If the bond were cheaper than 102.85, one could buy it, sell its payments one by one (**stripping**) and earn the difference; if it were dearer, one would build it from zeros (**reconstitution**).

## Matrix pricing: a price without trades
Most bonds are traded rarely. Then the yield is estimated from similar bonds, i.e. of the same rating, sector and currency.
1. Collect the yields of comparable bonds and calculate their averages by maturity.
2. Interpolate linearly to the maturity wanted: two years 3.8%, five years 5.0%; for four years $3.8\%+\frac{4-2}{5-2}\cdot1.2\%=4.6\%$.
3. Discount with this yield.

For a new issue one works with the spread instead of the yield: spreads are interpolated, then added to the yield of the government bond of the same maturity.

## Accurate to the day
!! Example
Coupon 4% annually, remaining 3 years minus 146 days (since last coupon 146 of 365), yield 5%. Value on the last coupon date $\frac{4}{1.05}+\frac{4}{1.05^2}+\frac{104}{1.05^3}=97.277$. *Full price* $97.277\cdot1.05^{0.4}=99.194$. *Accrued* $4\cdot0.4=1.600$. *Clean* **97.594**.
Path of the price at a constant yield: 97.28 → 98.14 → 99.05 → 100: rises a little faster each year.
!!
` },
    yields: {
      t: 'Yield and spread measures', d: 'current, simple, true yield, yield to call and worst; G-, I-, Z-spread and OAS; money market yields',
      x: String.raw`
## From the ground up
"This bond yields 6%." Before being pleased, ask: *calculated how, and on what condition?* It's like the fuel consumption of a car: laboratory, city, motorway? None of the figures is false, but each answers another question.

**The most used: yield to maturity.** The single rate at which all payments together are worth today's price. It contains three quiet conditions: you hold to the end; all payments arrive; you can reinvest every coupon *at the same rate*. If one isn't fulfilled, you get something else.

**If the issuer may repay early**, one calculates the yield for each possible date and takes the smallest: **yield to worst**. For the borrower will choose what is worst for you.

**Is 6% much?** It depends on what's available without risk. If a government bond with the same term brings 3.5%, then 2.5 is the **spread**: compensation for possible default, poorer saleability and other disadvantages. The spread is the real "price" of a corporate bond. Spreads too exist in several precisions. *G-spread*: simply the difference from the government bond. *I-spread*: from the swap curve. *Z-spread*: a constant surcharge on the *whole* curve, month by month: more exact when the curve is steep. *OAS*: the Z-spread after deducting the value of embedded rights: only this makes callable and ordinary bonds comparable.

**Money market instruments follow customs of their own**, for historical reasons: sometimes a year has 360 days, sometimes interest is calculated on the final value instead of the amount paid. 5% isn't always 5%. Before comparing, convert everything to the same convention (365 days, on the amount invested).

## In detail
"The yield" of a bond does not exist. There are many figures, each of which answers another question.

## Yields of fixed-rate bonds
Annualising with a periodicity :: A yield is stated with the number of compounding periods per year. A semiannual 4.94% and an annual 5.00% describe the same return: $\left(1+\frac{0.0494}{2}\right)^2=1.0500$. Before two yields are compared, both must have the same periodicity.
Bond equivalent yield :: The yield per half-year times two; the convention of the US market.
Street convention :: Payments are assumed on their nominal dates, even if this is a Sunday.
True yield :: Uses the actual payment days. Slightly lower, since payments arrive later.
Government equivalent yield :: A corporate yield in 30/360 converted to actual/actual, to make the spread over a government bond exact.
Current yield :: Annual coupon divided by the clean price: $4/95.67=4.18\%$. Ignores the gain or loss up to maturity and reinvestment.
Simple yield :: Current yield plus the straight-line share of the gain or loss: $\frac{4+(100-95.67)/5}{95.67}=5.09\%$. Used in Japan.
Yield to call :: The yield if the issuer calls on a certain date at a certain price. Replace maturity and face value by call date and call price.
Yield to worst :: The lowest of all yields to call and the yield to maturity. A cautious figure, but not a forecast.
Option-adjusted yield :: The yield after the value of the embedded option has been added to the price; comparable with option-free bonds.

## Yields of floaters
The **required** (or discount) **margin** is the margin over the reference rate that makes the present value equal to the price. If credit quality worsens after issue, the required margin rises above the quoted one and the price falls below par.

## Money market yields
Two ways of quoting exist, and they are not comparable directly.
$$\text{Discount rate: } PV=FV\left(1-\frac{\text{days}}{360}\,DR\right),\qquad \text{Add-on rate: } FV=PV\left(1+\frac{\text{days}}{\text{year}}\,AOR\right)$$

!! Example: comparing a bill with a deposit
A 90-day bill is quoted at a discount rate of 4.00% (year of 360 days); a 90-day deposit offers an add-on rate of 4.05% (365 days).
1. Price of the bill per 1,000,000: $1{,}000{,}000\cdot\left(1-\frac{90}{360}\cdot0.04\right)=990{,}000$.
2. Its return in 90 days: $\frac{10{,}000}{990{,}000}=1.0101\%$.
3. As an add-on rate with 365 days: $1.0101\%\cdot\frac{365}{90}=4.10\%$.
4. So the bill pays more (4.10% against 4.05%), although its quoted number is smaller.

A discount rate understates the return twice: interest is related to the face value instead of the money invested, and the year is shortened to 360 days.
!!

## Spreads: what the investor gets for the risk
Total yield = benchmark yield + spread. The benchmark part contains expected inflation, the real rate and the term premium, and moves with the whole economy. The spread contains credit risk, liquidity and tax effects, and is specific to the issuer.
| Spread | Measured over | Use |
|---|---|---|
| **Benchmark spread** | government bond with a similar maturity | quick quotation |
| **G-spread** | *interpolated* government yield of exactly the same maturity | clean comparison across maturities |
| **I-spread** | interpolated swap rate | for banks and funds that borrow at swap rates |
| **Asset swap spread** | swap: fixed coupons exchanged for reference rate plus spread | shows what remains after hedging interest rate risk |
| **Z-spread** | the whole spot curve; a constant number added to each spot rate | exact when the curve is steep |
| **OAS** | the whole curve, after removing the option | bonds with embedded options |

The Z-spread $Z$ solves
$$PV_0=\sum_{t=1}^{n}\frac{CF_t}{(1+z_t+Z)^t}$$
For a callable bond a part of the Z-spread only compensates for the call, not for credit risk. Removing this part leaves the OAS:
$$OAS=Z\text{-spread}-\text{option value in basis points per year}$$
For a putable bond the sign is reversed: the OAS is *larger* than the Z-spread.

!! Example: which bond is cheap?
Two bonds of the same rating and duration. Bond A has no option: Z-spread 140 basis points. Bond B is callable: Z-spread 190, option value 70, so the OAS is 120. At first sight B pays 50 more; after removing the option it pays 20 less for the same credit risk. A is the better offer.
!!

## One bond, many yields
!! Example
Coupon 6%, 7 years, price 104; callable at 102 in 3 years; government bond 7 years 3.60%.
*Current yield* $\frac{6}{104}=5.77\%$. *To maturity* 5.30%. *To call* (3 years, 102) 5.16%: *to worst* **5.16%**. *G-spread* 1.70%. With a steep curve the Z-spread would be 1.74. Option worth 0.35% → *OAS* **1.39%**.
A comparable bond without a call at a spread of 1.50% is thus better, although its headline yield of 5.10% looks lower.
!!
!! Example: conventions
90-day paper: *discount* 5.00% on 360 days: price $100\cdot(1-0.05\cdot0.25)=98.75$. True yield $\frac{1.25}{98.75}\cdot\frac{365}{90}=5.13\%$. A deposit with 5.06% on 360 days gives the same.
!!
` },
    curve: {
      t: 'The term structure: spot, par and forward rates', d: 'bootstrapping, how the three curves are related, theories of the shape',
      x: String.raw`
## From the ground up
Ask a bank for the interest rate, and it asks back: "For how long?" One year: 3%. Ten: 4%. Join the points and you get the **yield curve**. It's the most-watched chart in finance, for it contains what the market thinks about the future of interest rates, inflation and the economy.

**Three curves that are one.** *Spot rate*: what do I get if I tie up money today until year $n$ without interim payments? *Forward rate*: what rate can I fix today for a year in the future? *Par rate*: what coupon would a bond need in order to cost exactly 100? If you know one, you can calculate the others. Think of a journey: the spot rate is the average speed from the start to kilometre $n$; the forward rate the speed on the section between $n$ and $n+1$. If the average rises, you must be driving faster than the average at the moment. Therefore: *if the spot curve rises, the forward curve lies above it.*

**How do you get forward rates out of the curve?** By a simple thought: two years at the two-year rate must bring as much as one year followed by the second at the forward rate. Otherwise a riskless profit would be possible. $(1+z_2)^2=(1+z_1)(1+f)$.

**And spot rates?** From prices of ordinary bonds, step by step (**bootstrapping**): from the one-year bond you know the first rate. With it you discount the first coupon of the two-year bond, and what remains gives the second. And so on.

**Is the forward rate a forecast?** Only if there were no fear. In reality it contains expectation plus premium. It's better seen as a *break-even*: if rates turn out lower than the forward rate, whoever invested long wins; if higher, the one who invested short.

## In detail
The **term structure** describes how yields depend on maturity, everything else (issuer, currency, liquidity) being equal. The same information can be written in four ways, and whoever knows one knows them all.

Discount factor $P(T)$ :: Price today of 1 unit paid at time $T$. The most fundamental form, because it is a price.
Spot rate $z_T$ :: The yield of a zero-coupon bond with maturity $T$: $P(T)=(1+z_T)^{-T}$.
Par rate :: The coupon at which a bond costs exactly 100. This is the curve that can be observed, since newly issued bonds trade near par. A swap rate is a par rate.
Forward rate $f_{A,B}$ :: The rate agreed *today* for a loan that starts at $A$ and lasts $B$ years. In the notation "2y1y" the first number is the start and the second the length.

## Bootstrapping: spot rates from par rates
!! Example: three years
Par rates: 2.0%, 2.5%, 3.0%.
1. **One year:** the one-year par bond is already a zero: $z_1=2.00\%$, discount factor 0.98039.
2. **Two years:** $100=2.5\cdot0.98039+102.5\cdot P(2)$. So $P(2)=0.95170$ and $z_2=0.95170^{-1/2}-1=2.506\%$.
3. **Three years:** $100=3\,(0.98039+0.95170)+103\cdot P(3)$. So $P(3)=0.91460$ and $z_3=3.020\%$.

Each step uses the results of the previous ones, hence the name.
!!
In general $P(n)=\frac{1-c_n\sum_{t\lt n}P(t)}{1+c_n}$, where $c_n$ is the par rate.

## Forward rates
Investing for two years at once must bring the same as investing for one year and renewing at the rate agreed today:
$$(1+z_A)^{A}\,(1+f_{A,B})^{B}=(1+z_{A+B})^{A+B}$$
With the numbers above: $1y1y=\frac{1.02506^2}{1.02}-1=3.02\%$ and $2y1y=\frac{1.03020^3}{1.02506^2}-1=4.06\%$. The forward rate is the **break-even rate**: if the one-year rate a year from now is below 3.02%, the two-year investment was better, if above, the rolling one.

A spot rate is therefore a (geometric) average of the one-year forward rates: $1.0302^3=1.02\cdot1.0302\cdot1.0406$. The forward rate is the marginal rate, the spot rate the average, exactly like marginal and average cost.

## The order of the three curves
| Shape | Order |
|---|---|
| rising | forward above spot, spot above par |
| flat | all equal |
| falling | forward below spot, spot below par |

The reason: if the average (spot) rises, the additional member (forward) must lie above it. The par rate lags behind the spot rate, because coupon bonds also contain early payments with lower rates.

## Rolling down the curve
If the curve does not move and slopes upwards, a bond gains when it is held, because it becomes shorter and is discounted at a lower rate. The investor earns the *forward* rate, not the yield. This strategy, **riding the yield curve**, works as long as rates do not rise by more than the forwards already contain.

## Why has the curve this shape? Five theories
| Theory | Statement | Forward rate is | Weakness |
|---|---|---|---|
| **Pure expectations** | investors care only about the expected return | an unbiased forecast of the future spot rate | why then does the curve slope upwards most of the time? |
| **Local expectations** | all bonds have the same expected return over a *short* period | not a forecast in the long run | short-term returns do differ |
| **Liquidity preference** | long bonds fluctuate more, so investors demand a premium that grows with maturity | forecast plus premium | the premium is not constant |
| **Segmented markets** | each maturity is a market of its own: pension funds buy long, banks short | tells nothing about the future | investors do move if the reward is large enough |
| **Preferred habitat** | investors have a favourite maturity but leave it for a sufficient premium | forecast plus or minus a premium | hard to measure |

## Movements
About nine tenths of all changes of the curve are described by three independent components: **level** (all rates rise or fall together), **slope** (short and long ends move differently) and **curvature** (the middle against the ends). A fourth of these is not needed in practice. Typical names: bull steepener (short rates fall more), bear flattener (short rates rise more), butterfly (the middle moves alone).

An **inverted** curve, with short rates above long ones, says that the market expects falling rates, usually because of a recession. In the USA nearly every recession since the 1950s was preceded by an inversion, though with a varying delay.

## All three from bond prices
!! Example
Annual coupon bonds at par: 1 year 3.0%; 2 years 3.5%; 3 years 3.9%. *Spot:* $z_1=3.000\%$. Two years: $100=\frac{3.5}{1.03}+\frac{103.5}{(1+z_2)^2}$: $z_2=3.509\%$. Three years: $100=\frac{3.9}{1.03}+\frac{3.9}{1.03509^2}+\frac{103.9}{(1+z_3)^3}$: $z_3=3.923\%$.
*Forward:* second year $\frac{1.03509^2}{1.03}-1=4.02\%$; third $\frac{1.03923^3}{1.03509^2}-1=4.75\%$.
Reading: the market fixes today 4.75% for the third year. If you believe that the rate will then be 4.0%, buy the three-year bond.
!!
` },
    duration: {
      t: 'Interest rate risk: duration and convexity', d: 'sources of return, every duration measure, convexity, key rates, immunisation',
      x: String.raw`
## From the ground up
A child asks: "If interest rates rise by one per cent, how much does my bond lose?" The adult answer: "It depends how long it takes until you get your money back *on average*." With a payment in one year you lose about 1%, with one in ten years about 10%. A bond with coupons is a mixture of early and late payments; the average waiting time, weighted by present value, is called **duration**. And as a rule of thumb: *duration 6 means that for each percentage point, price moves about 6% in the opposite direction.*

**A picture helps.** Put the payments as weights on a plank with the years marked. Where do you have to support it so that it balances? That's the duration. If the coupons get larger, the point moves to the left (sooner). If maturity gets longer: to the right. If the yield rises: to the left, because distant weights become lighter.

**Two risks that cancel out.** If rates rise, your price falls: bad. But you reinvest the coupons at better rates: good. In the short term the first dominates, in the long term the second. At a single point in time the two are equally strong: *at the duration*. Whoever needs money in six years and buys a bond with duration six is protected in both directions. This is the secret of immunisation.

**The straight line is only an approximation.** The relationship of price and yield is a curve, bulging to the investor's advantage: when rates fall, one gains more than duration says; when they rise, one loses less. This **convexity** correction is negligible for small movements, important for large. It isn't free: the market gives slightly lower yields for it.

**When does duration mislead?** When payments themselves depend on interest rates. If borrowers repay early after a fall in rates, the bond gets shorter just when you wish it were long. Then the *effective* duration, measured by experiment, is needed.

## Two risks that pull in opposite directions
A bond investor has three sources of return: the promised payments, the reinvestment of coupons, and the gain or loss on a sale before maturity. If yields rise right after the purchase:
- the price falls (**price risk**), which hurts if one sells soon;
- coupons are reinvested at a higher rate (**reinvestment risk** in reverse), which helps if one holds for a long time.

At one certain horizon the two effects cancel. This horizon is the **Macaulay duration**. If the investment horizon is shorter than the duration, rising yields are the danger; if it is longer, falling yields are. The difference is the **duration gap** = Macaulay duration − horizon.

## Macaulay duration: the average waiting time
$$MacDur=\sum_{t=1}^{n}t\cdot\frac{CF_t/(1+r)^t}{PV_0}$$
Each date is weighted with the share of the price that is received then.

!! Example: five years, 4%, yield 5%, price 95.67
| $t$ | Present value | Weight | $t\cdot$ weight |
|---|---|---|---|
| 1 | 3.81 | 3.98% | 0.040 |
| 2 | 3.63 | 3.79% | 0.076 |
| 3 | 3.46 | 3.61% | 0.108 |
| 4 | 3.29 | 3.44% | 0.138 |
| 5 | 81.49 | 85.17% | 4.259 |
| Sum | 95.67 | 100% | **4.62 years** |
!!

## Modified duration: percent per percent
$$ModDur=\frac{MacDur}{1+r}=\frac{4.62}{1.05}=4.40,\qquad \%\Delta PV\approx-ModDur\cdot\Delta y$$
If the yield rises by one percentage point, the price falls by about 4.40%.

++ Derivation: why divide by 1 + r?
1. $PV=\sum CF_t(1+r)^{-t}$.
2. Differentiate with respect to the yield: $\frac{dPV}{dr}=\sum-t\,CF_t(1+r)^{-t-1}=-\frac{1}{1+r}\sum t\,\frac{CF_t}{(1+r)^t}$.
3. Divide by the price: $\frac{1}{PV}\frac{dPV}{dr}=-\frac{1}{1+r}\,MacDur$.

So the average waiting time and the sensitivity are the same thing, up to a factor. With continuous compounding even the factor vanishes.
++

## The other measures
Approximate modified duration :: Calculated from three prices, without a formula: $\frac{PV_--PV_+}{2\,\Delta y\,PV_0}$. Works for everything that can be priced.
Effective duration :: The same calculation, but the *benchmark curve* is shifted, and the prices come from a model. Needed for callable, putable and mortgage-backed bonds, whose payments change with rates and for which no single yield makes sense.
Money duration :: Modified duration times the full price: $4.40\cdot95.67=421$ per 100 of face value and per 100 percentage points. Gives gains and losses in money.
Price value of a basis point (PVBP, DV01) :: Loss in money for one basis point: here 0.042 per 100 of face value. A position of 10 million has a DV01 of about 4,200.
Key rate (partial) duration :: Sensitivity to one point of the curve while the others stay. The sum of all key rate durations is the effective duration. Shows the exposure to steepening and flattening.
Spread duration :: Sensitivity to the credit spread. For a fixed-rate bond about the same as the modified duration; for a floater the interest rate duration is almost zero, but the spread duration is not.
Empirical duration :: Estimated from past prices by regression. For risky bonds it is smaller than the calculated one, because in a crisis government yields fall while spreads rise.

## What makes duration long?
| Feature | Effect on duration |
|---|---|
| longer maturity | longer (almost always) |
| higher coupon | shorter |
| higher yield | shorter |
| time passes within a coupon period | falls steadily, jumps up slightly when the coupon is paid |
| call or put right | shorter in the region where the right is worth something |

Special cases: a zero has a Macaulay duration equal to its maturity; a perpetual bond $\frac{1+r}{r}$; a floater roughly the time to the next reset.

## Convexity: the correction
Duration is the tangent to a curve, and the curve lies above its tangent. The second-order term corrects this:
$$\%\Delta PV\approx-ModDur\cdot\Delta y+\tfrac12\,Convexity\cdot(\Delta y)^2$$
$$Convexity\approx\frac{PV_-+PV_+-2PV_0}{(\Delta y)^2\,PV_0}$$

!! Example: how good is the approximation?
Convexity of the bond is 24.47.
| Change of yield | Duration only | With convexity | True |
|---|---|---|---|
| +1% | −4.40% | −4.28% | −4.28% |
| −1% | +4.40% | +4.52% | +4.53% |
| +2% | −8.80% | −8.31% | −8.33% |
!!

Convexity is always welcome to an investor: prices rise more and fall less. It is larger the more the payments are spread out over time, so with equal duration a **barbell** (short and long bonds) has more convexity than a **bullet** (all in the middle). Since everybody wants it, it has to be paid for, with a slightly lower yield. Callable bonds and mortgages have **negative** convexity at low rates: the price stops rising, because the borrower repays.

## Portfolios
The duration of a portfolio is approximately the average of the durations weighted with market values. This assumes that all yields move by the same amount (**parallel shift**). For two million with a duration of 3 and six million with a duration of 7: $0.25\cdot3+0.75\cdot7=6$.

## Immunisation
Whoever has to pay a certain sum on a certain date can lock in the result by three conditions:
1. The market value of the assets is at least the present value of the liability.
2. The Macaulay duration of the assets equals the time until the liability is due.
3. The convexity of the assets is as small as possible (for several liabilities: larger than that of the liabilities, but not by much), so that the payments lie close to the date and the shape of the curve matters little.

Duration changes with time and with yields, so the portfolio has to be **rebalanced**. A cheaper method for long liabilities is a **derivatives overlay** with futures: number of contracts = (target DV01 − current DV01) ÷ DV01 of one contract.

> Duration is a local measure for small parallel movements. For large movements add convexity, for twists use key rate durations, for bonds with options use effective figures, for risky bonds think about the spread.

## By hand
!! Example
5 years, 4% annually, yield 5%: price 95.671. Present values 3.810; 3.628; 3.455; 3.291; 81.487. *Macaulay* $\frac{3.810+7.256+10.366+13.163+407.435}{95.671}=4.62$ years. *Modified* $\frac{4.62}{1.05}=4.40$. *Convexity* 24.5. *DV01* $95.671\cdot4.40\cdot0.0001=0.0421$.
Rates +1%: $-4.40+\frac12\cdot24.5\cdot0.0001\cdot100=-4.40+0.12=-4.28\%$. Exact price at 6%: 91.575: −4.28% ✓. Rates −1%: +4.52%; exact +4.53%.
!!
!! Example: immunised?
Obligation 1,000,000 in 4.62 years. The bond above is bought for the present value 798,200. Rates jump at once to 6 or 4%: at the due date there are about 1,000,050 in either case: a tiny bit *more* (convexity).
!!
` },
    embedded: {
      t: 'Bonds with embedded options', d: 'callable, putable and convertible bonds, valuation with a rate tree, OAS, one-sided durations',
      x: String.raw`
## From the ground up
You rent a flat for ten years but have the right to leave after three. Would you pay a bit more for this right? Of course: circumstances may change. Some bonds contain precisely such rights of termination, only it's important *who* has them.

**If the borrower may terminate (callable):** the company has borrowed at 6%. After three years the market rate is 4%. The company repays you and borrows again more cheaply. You sit there with your money and get only 4%. If rates had risen to 8%, it would have left everything as it was, and you'd be stuck with 6%. *Heads they win, tails you lose.* For this you get compensation: a higher coupon. Its price can hardly rise above the call price: like a balloon under a ceiling.

**If the lender may terminate (putable):** the reverse. If rates rise, you return the bond and invest better. The price has a floor. For this security you accept less interest.

**If the lender may exchange it for shares (convertible):** a bond with a lottery ticket. If the share rises, you become a shareholder. If it falls, you have a bond (provided the company survives). Popular with young companies that cannot afford high interest.

**From this follows a formula for everything:** $V_{\text{bond with right}}=V_{\text{plain}}\pm V_{\text{right}}$. Plus if it's yours, minus if it's the other's. More uncertainty about rates makes rights more valuable: hence callable bonds *fall* when volatility rises, although neither rate nor credit has changed.

**How is a right valued?** With a tree: possible paths of interest rates, from the end backwards; at every node ask: would a sensible owner exercise here? The difference from the plain bond is the value.

## In detail
Some bonds contain a right to change the plan of payments. The value of the bond is then the value of a plain bond, minus the rights of the issuer, plus the rights of the investor.
$$V_{callable}=V_{plain}-V_{call},\qquad V_{putable}=V_{plain}+V_{put}$$

## Callable bond
The issuer may repay before maturity at a fixed price. This makes sense when yields have fallen: the old bond is retired and a new one is issued more cheaply. For the investor this is bad news twice: the price can hardly rise above the call price, and the money comes back when reinvestment is worst (**call risk**).

**Terms.** *Call protection* (lockout): in the first years the call is not allowed. *Call premium*: the call price often begins above par and falls to 100. By dates: *American* call (any time), *European* (one date), *Bermudan* (list of dates). A **make-whole call** is different: the issuer pays the present value of all remaining coupons at a small spread over the government curve. That is so expensive that it is practically never used for refinancing, so it takes little value from the investor.

## Putable bond
The investor may return the bond at a fixed price. This makes sense when yields have risen, or when the issuer's credit has worsened. The put gives a floor to the price, and in return the investor accepts a lower yield. **Extendible** bonds are close relatives: a three-year bond that the investor can extend by two years is worth the same as a five-year bond that can be put after three.

## Valuation with an interest rate tree
The rights are used depending on the rate, so the rate has to be modelled.
1. Build a tree of one-year rates that prices the benchmark bonds correctly (**calibration**).
2. Start at maturity and go back; the value at each node is the average of the next two values including coupons, discounted at the rate of the node.
3. At each node where the option may be used, replace the value: for a callable bond by $\min(\text{value},\ \text{call price})$, for a putable by $\max(\text{value},\ \text{put price})$.

!! Example: two years, coupon 4%
Today's one-year rate is 3%; in a year it will be 4.5% or 3.0% with equal probability.
1. Values in one year, excluding the coupon: $\frac{104}{1.045}=99.52$ and $\frac{104}{1.03}=100.97$.
2. **Plain bond:** $\frac{0.5\,(99.52+4)+0.5\,(100.97+4)}{1.03}=101.21$.
3. **Callable at 100:** in the lower node 100.97 becomes 100. Value: 100.74. The call is worth $101.21-100.74=0.47$.
4. **Putable at 100:** in the upper node 99.52 becomes 100. Value: 101.44. The put is worth 0.23.
!!

**Effect of volatility.** The plain bond does not depend on the volatility of rates, both options become more valuable when it rises. So the callable bond falls in value and the putable one rises. **Effect of the curve.** When rates fall, the call gains value and limits the rise of the callable bond; when they rise, the put supports the putable one. A steeper upward-sloping curve makes calls less and puts more valuable.

## Option-adjusted spread
For a risky bond the tree of the benchmark gives a value above the market price. The **OAS** is the constant spread that has to be added to every rate in the tree so that the model value equals the price. It contains only the reward for credit and liquidity, since the option has been taken into account by the tree. A bond whose OAS is higher than that of comparable bonds is cheap. Note that the OAS depends on the volatility assumed: with higher volatility the call is more valuable, so less of the spread remains for a callable bond (lower OAS), and more for a putable one.

## Effective duration and convexity
$$EffDur=\frac{PV_--PV_+}{2\,\Delta c\,PV_0}$$
where $\Delta c$ is the shift of the whole benchmark curve.
| Bond | Rates very high | Rates very low |
|---|---|---|
| Plain | duration $D$ | duration $D$ |
| Callable | like the plain bond | very short, **negative convexity** |
| Putable | very short | like the plain bond |

If the option is at the money, the price reacts differently in the two directions. Then **one-sided durations** are more honest: for a callable bond the loss from a rise is larger than the gain from a fall. **Key rate durations** show which maturities matter: with a high coupon and an early call, the call date; with a low coupon, the maturity.

## Convertible bond
The investor may exchange the bond for a fixed number of shares.
Conversion ratio :: Number of shares per bond.
Conversion price :: Face value divided by the ratio.
Conversion value (parity value) :: Share price times ratio.
Straight value :: Value as an ordinary bond, without conversion: the floor on the way down, although it falls too if the issuer weakens.
Minimum value :: The larger of conversion value and straight value.
Market conversion price :: Price of the bond divided by the ratio: what one effectively pays per share.
Conversion premium :: Market conversion price minus share price, usually in percent.

!! Example
Face value 1,000, coupon 2%, five years, 20 shares per bond, share price 45, bond price 1,040, plain bonds of the issuer yield 6%.
1. Conversion price: $1{,}000/20=50$. Conversion value: $20\cdot45=900$.
2. Straight value at 6%: 831.51. Minimum value: 900.
3. Market conversion price: $1{,}040/20=52$. Premium: $52/45-1=15.6\%$.
4. The premium over the straight value is $1{,}040/831.51-1=25.1\%$: this measures the possible loss if the share collapses.
!!

$$V_{\text{convertible}}=V_{\text{plain}}+V_{\text{call on share}},\qquad V_{\text{callable convertible}}=V_{\text{plain}}+V_{\text{call on share}}-V_{\text{issuer call}}$$
With a low share price the convertible behaves like a bond (**busted convertible**), with a high one like a share, in between like both (hybrid). Issuers like it because the coupon is low. Many are small growth companies with volatile shares: it is precisely this volatility that makes the option valuable. Issuers call the bond to force conversion when the share has risen far enough.

## Valued in a tree
!! Example
Three years, 5% coupon, callable at 100 after years 1 and 2. One-year rates: today 4%; year 1: 5.8 or 3.9%; year 2: 7.6; 5.1; 3.4% (each up or down with 50%).
*Plain:* year 2: $\frac{105}{1.076}=97.58$; 99.90; 101.55. Year 1: $\frac{0.5(97.58+99.90)+5}{1.058}=98.06$; $\frac{0.5(99.90+101.55)+5}{1.039}=101.76$. Today $\frac{0.5(98.06+101.76)+5}{1.04}=100.87$.
*Callable:* year 2: 97.58; 99.90; **100**. Year 1: 98.06; $\frac{0.5(99.90+100)+5}{1.039}=101.01\to$ **100**. Today $\frac{0.5(98.06+100)+5}{1.04}=100.03$. *Value of the right:* **0.84**.
Putable at 100 instead: year 2: 100; 100; 101.55; year 1: $99.24\to100$; 101.80; today 101.83: right worth 0.96 to the investor.
!!
` },
    mm: {
      t: 'Money market instruments', d: 'bills, commercial paper, certificates of deposit, interbank loans and repo',
      x: String.raw`
## From the ground up
On Friday afternoon a company has 80 million in its account, needed for salaries on Wednesday. Leaving it lying there would be a waste; buying shares madness. So it lends the money for five days: to a bank, against security, or to the state. This is the **money market**: the place where the economy parks its cash and bridges its gaps. It's gigantic, unspectacular, and nobody notices it as long as it works. If it stands still, as in September 2008, salaries can't be paid within a week.

**Who comes there?** *Those with too much for a short time*: companies, money market funds, authorities. *Those with too little for a short time*: banks at the end of the day, traders financing their stock, states between two tax dates. What unites them: nobody wants to get rich here. The most important thing is that the money is back on Wednesday.

**What do they trade?** The state: **treasury bills** (no interest, bought at a discount). Good companies: **commercial paper**: an unsecured promise, up to nine months. Banks: **certificates of deposit** and overnight loans. And **repo**: sell today, buy back tomorrow at a slightly higher price: a loan with a bond as security.

**Why do companies borrow for 30 days although they need the money for years?** Because it's cheaper. They renew again and again (**rolling**). The danger: one day nobody renews. Therefore they keep a bank line as a safety net, for which they pay a fee: the net costs something, and in a crisis everybody jumps into it at the same time.

**The reference rate** is the heartbeat: millions of loans say "reference + 1.5%". It used to be a survey of banks (Libor), and was manipulated by those surveyed. Today it's calculated from real overnight transactions (SOFR, €STR, SONIA).

## In detail
The money market is the market for loans of up to one year between governments, banks, companies and funds. Its purpose is not to earn a lot but to park money safely, or to bridge a gap. Amounts are large and losses are rare; when they do occur, whole systems shake, as in September 2008.

## The instruments
Treasury bill :: Short-term debt of a state, sold at a discount. The safest and most liquid paper of a currency, and the usual measure of "the risk-free rate".
Commercial paper (CP) :: Unsecured promise of a large company or bank, mostly from one day to three months. It is normally **rolled over**: old paper is repaid from new paper. If the market closes, the issuer needs a **backup line** from a bank. Rated on a separate scale (A-1/P-1).
Asset-backed commercial paper :: CP of a special purpose entity that has bought receivables or loans; the bank stands behind it with a liquidity line. Broke down in August 2007.
Certificate of deposit (CD) :: A bank deposit with a fixed term. **Negotiable** CDs can be sold before the date.
Interbank loan :: Unsecured, often overnight. In the USA this is the **federal funds** market. In the euro area the average overnight rate is published as €STR and serves as a reference rate.
Repurchase agreement (repo) :: Sale of a security with an agreement to buy it back. Economically a loan with collateral.
Banker's acceptance :: A trading bill accepted by a bank; the bank's promise replaces the unknown importer's.
Money market fund :: Pools all of these for investors who want daily access.

## Pricing
Bills and commercial paper in the USA are quoted with a **discount rate**, CDs, repo and interbank loans with an **add-on rate**.
$$P=FV\left(1-\frac{d}{360}\,DR\right),\qquad \text{repayment}=P\left(1+\frac{d}{360}\,AOR\right)$$
where $d$ is the number of days. Always translate both into the same measure, for example an add-on rate with 365 days, before comparing.

## Repo in detail
Party A sells a bond for 98 and buys it back after seven days for 98.08.
Repo rate :: The implied interest: $\frac{98.08-98}{98}\cdot\frac{360}{7}=4.2\%$.
Haircut (initial margin) :: The bond is worth 100, only 98 are lent: 2% is the cushion of the lender. The more volatile and the less liquid the collateral, the larger it is.
Variation margin :: If the value of the bond falls, additional collateral is called.
Reverse repo :: The same transaction from the lender's point of view.
General collateral and specials :: In a general repo any bond of a class will do. If a certain bond is in demand (for example to deliver it after a short sale), its owner can borrow money below the market rate: the bond "trades special".
Tri-party repo :: An agent, usually a clearing bank, chooses, values and keeps the collateral.

What determines the repo rate? It is higher for longer terms, for collateral of lower quality, and when the collateral is not delivered; it is lower for bonds in demand; and it follows the central bank's rate, which is itself applied through repos.

Repo is the lubricant of the bond market. Dealers finance their stock with it, short sellers obtain bonds, hedge funds build leverage: with a haircut of 2% a capital of 2 supports a position of 100. That is also its danger. If lenders raise haircuts from 2% to 5% in a panic, the same capital only supports 40, and 60 have to be sold.

> The three questions of every money market investor, in this order: do I get my money back? Do I get it back on the day I need it? And only then: what does it pay?

## Three ways to park 80 million for 30 days
!! Example
*Treasury bill:* discount 3.80% on 360: price $1-0.038\cdot\frac{30}{360}=99.683$: bond equivalent yield 3.86%: 254,000. *Commercial paper:* 4.15% (360, on the amount invested): 276,700; risk: company. *Repo* against government bonds, haircut 2%: 3.95%: 263,300; if the counterparty fails: sell bonds worth 81.6 million.
Difference between the safest and the most profitable: 22,700 for a month. Is that worth the risk of losing 80 million with a probability of perhaps 1 in 20,000 ($=4{,}000$ expected loss)? This is the trade-off of every treasurer.
!!
` },
    markets: {
      t: 'How bonds are issued and traded', d: 'primary and secondary market, auctions, dealers, funding of companies and governments',
      x: String.raw`
## From the ground up
A share has a home address: the exchange. A bond usually doesn't. If you want to sell one, you (or your bank) call a dealer: "What do you give me for it?" The dealer names a price, perhaps two others are asked, and the trade is done. Of the hundreds of thousands of bonds in existence, only a fraction change hands on a given day. That's why everything in this market is about *dealers, inventories and relationships*.

**How is a bond born?** States hold **auctions**: on a published date everyone writes down how much they want at what rate; the cheapest offers are accepted until the amount is reached. Companies use banks: *underwritten* (the bank guarantees to sell everything, and buys the rest itself) or *best effort* (it tries). Frequent issuers register a framework once and then issue a bit whenever the market is favourable (**shelf**).

**What happens afterwards?** Fresh bonds are traded briskly for a few weeks. Then they disappear into the portfolios of insurers and pension funds, and are held until maturity. That's why the *newest* government bond ("on the run") costs more than its nearly identical older sister: it can be sold more quickly.

**Why don't companies just go to the bank?** The large ones choose: bank loan (flexible, confidential, conditions renegotiable), bond (larger, longer, cheaper, but anonymous: with ten thousand owners you can't renegotiate over coffee). Small ones have no choice.

**And states?** They have an advantage nobody else has: taxes, and often their own currency. Yet they too must refinance themselves. Whoever borrows mainly short is vulnerable: if confidence falls, everything must be renewed at high rates. Hence the art of debt management: spread maturities evenly, regular calendar, broad ownership.

## Primary market: the birth of a bond
| Way | How does it work? | Used by |
|---|---|---|
| **Underwritten offering** | a syndicate of banks buys the whole issue and resells it; the banks carry the risk | most companies |
| **Best efforts** | the bank only acts as an agent, unsold bonds remain with the issuer | risky issues |
| **Shelf registration** | one prospectus for several issues over years | well-known frequent issuers |
| **Private placement** | sold to a few large investors, without a public prospectus | smaller companies; in the USA Rule 144A |
| **Auction** | investors bid prices or yields | governments |

An underwritten issue runs in about this order: mandate to a bank, documentation and rating, roadshow, indicative spread, order book, final price, allocation, settlement. **Grey market**: trading before the bonds exist, "when issued". A **debut** issuer has to explain itself; a repeat issuer can sell a bond within hours (**tap** or **reopening**: an existing bond is increased, which improves its liquidity).

## Government auctions
Non-competitive bids :: "I take any price": filled in full, usually small investors.
Competitive bids :: State a yield; the lowest yields are served first until the volume is reached. The highest accepted one is the **stop-out yield**.
Single-price auction :: All pay the price of the stop-out yield (USA). Reduces the fear of having paid too much (**winner's curse**).
Multiple-price auction :: Everybody pays their own bid (many European countries).

!! Example: single-price auction
Volume 10 billion. Non-competitive bids: 1 billion. Competitive: 3 billion at 4.10%, 4 at 4.12%, 5 at 4.15%.
Nine billion are left for the competitive bids: all of 4.10% (3) and 4.12% (4), and 2 of the 5 billion at 4.15%, i.e. 40% each. All pay the price at 4.15%.
!!
**Primary dealers** are obliged to bid at every auction, and in exchange they may trade directly with the central bank.

## Secondary market: mostly over the counter
Shares trade on exchanges, bonds mostly with **dealers** who quote bid and ask prices from their own stock. The reason is the enormous number of bonds: one company has one kind of share but perhaps fifty bonds, most of which are traded a few times a year. The spread between bid and ask measures liquidity: fractions of a basis point for new government bonds, half a percent or more for small corporate ones.

**On-the-run** is the most recently issued government bond of a maturity: the most traded one, with the lowest yield. As soon as a new one appears, it becomes **off-the-run**.

**Settlement:** government bonds usually on the next day (T+1), corporate bonds after one or two days, against payment (DVP) in a central depository such as Euroclear, Clearstream or DTCC.

## Who buys?
Central banks (monetary policy, reserves), pension funds and insurers (long payments to match), banks (liquidity reserves), funds and ETFs, households through funds, hedge funds (relative value). Their needs form the segments of the market.

## How do companies finance themselves?
Short-term: bank overdrafts, credit lines (**uncommitted**, cheap but revocable; **committed**, with a fee; **revolving**, for several years), loans against receivables, **factoring** (receivables are sold), commercial paper. Long-term: syndicated loans, bonds with fixed or floating rates, leasing. A sound company spreads its maturities so that never more than a small part of the debt is due in one year.

**Investment grade against high yield.** Issuers with a rating of BBB−/Baa3 or higher pay small spreads and have few covenants; their price is moved by interest rates. High-yield bonds have higher coupons, more covenants, often a call right, and their price moves with the company, similar to a share.

## How do states finance themselves?
Domestic debt in the home currency is safest: the state has the taxes, and its central bank stands in the background. **External** debt or debt in foreign currency is more dangerous, because it cannot create this currency. According to **Ricardian equivalence** it would not matter whether a state raises taxes now or borrows, since citizens would save for the later taxes; in reality they do not fully do so, and markets do react to the maturity and amount of the debt. Short maturities are cheaper on average but have to be renewed more often.

## Indices
A bond index is hard to copy. It contains thousands of bonds, changes every month because bonds mature and new ones appear, and gives the largest weight to the largest debtors ("bums problem"). Therefore funds hold a **sample** with the same duration, ratings and sectors.

## An auction played through
!! Example
State offers 1,000. Non-competitive bids 150 (take whatever comes). Competitive: 300 at 3.98%; 250 at 3.99%; 280 at 4.00%; 400 at 4.01%; 200 at 4.03%.
For competitive bids 850 remain: 300 + 250 + 280 = 830; the remaining 20 at 4.01% (5% of these bids). *Single price:* everyone, including those who offered 3.98%, receives **4.01%**. *Multiple price:* everyone their own rate: average 3.99%: apparently cheaper for the state, but bidders then bid more cautiously. *Bid to cover* $\frac{1{,}580}{1{,}000}=1.58$: rather weak; *tail*: difference between the highest accepted rate and the average: 2 basis points.
!!
` },
  },
});
