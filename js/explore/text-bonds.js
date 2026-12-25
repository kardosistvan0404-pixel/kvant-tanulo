/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ anat
A bond is a loan cut into tradable pieces. The issuer promises to pay interest (coupon) and return the principal (par value) at a fixed date. Everything else, from thousands of kinds to complex rights, is a variation of this promise.
1 :: Five features define each bond: who owes (issuer), how much (par), what interest (coupon), until when (maturity), in what currency. If the coupon is equal to the market yield, the bond costs exactly 100.
2 :: Sort by coupon (fixed, [[frn|floating]], zero, step-up), by repayment (bullet, amortising, sinking fund), by issuer ([[gov|state]], [[corpb|company]], bank, agency, [[abs|securitisation]]), by rank, by embedded right ([[callput|callable, putable]], [[conv|convertible]]) and by market (domestic, foreign, eurobond).
3 :: Each kind is priced by the same principle, discounted payments, with an adjustment: fixed payments directly, floating ones via forward rates, uncertain ones with a [[rtree|tree]] or simulation. Start with [[bprice]].
6 :: The indenture protects the lender: affirmative covenants (what must be done), negative covenants (what's forbidden, e.g. further debt), collateral, guarantees. The trustee watches on behalf of all holders.
8 :: Reading a term sheet: issuer, ISIN, rank, coupon and day count, maturity, call dates, covenants, governing law, minimum denomination. Tax: interest is income, original discount is usually taxed each year.
@@ bmkt
Most bonds aren't traded on exchanges but between dealers. A new bond is sold in the primary market; after that it changes hands less and less, until it lies in the depots of insurers and pension funds.
1 :: Issuers want cheap money at the right time, investors want safe income at a suitable maturity. Short needs meet in the money market, long ones in the capital market.
2 :: Companies issue through banks: underwritten offering (the bank bears the risk) or best effort; frequent issuers use a shelf registration. States hold auctions: in a single-price auction all pay the same, in a multiple-price auction each pays their bid. Only the most recently issued government bonds (*on the run*) are really liquid.
8 :: Buying in practice: ask several dealers, compare the spread over the benchmark, agree on the clean price, settle in one to two days plus accrued interest. Bond indexes change every month because bonds mature and new ones are added.
@@ gov
A state borrows by issuing bonds. In its own currency these are the closest thing to a riskless investment, so they serve as the ruler for all other prices. In foreign currency, or with a weak state, they are ordinary credit risk.
1 :: The state pays with tax revenue and, in its own currency, in the last resort with the printing press. Hence default is rare in domestic currency, but the value can melt through inflation.
2 :: Bills (up to one year, no coupon, sold at a discount), notes (2 to 10 years), bonds (up to 30 and more), inflation-linked bonds, and STRIPS: coupons and principal traded separately as zero-coupon bonds. Municipal bonds are backed by taxes or by the revenue of one project.
3 :: Discount each payment with the [[curve|spot curve]] that comes from these very bonds: $P=\sum\frac{C}{(1+z_t)^t}+\frac{100}{(1+z_T)^T}$. Since coupons can be stripped and put together again, the price of a bond can hardly deviate from the sum of its strips.
4 :: The yield contains the expected real rate, expected inflation and a term premium. The most recent issue often yields a few hundredths less because it is easy to sell (liquidity premium). The gap to [[irs|swap rates]] is the swap spread.
5 :: Interest rate risk dominates: a 10-year bond loses about 8% if yields rise by one point. Then inflation and, in foreign currency or without an own central bank, default. What to examine: debt and interest burden, growth, reserves, institutions, willingness to pay; see [[country]].
6 :: Interest rate risk is hedged with [[ratefut|bond futures]] or swaps by equal DV01; inflation with linkers; default with [[cds|sovereign CDS]]. Mixing maturities protects against changes in the shape of the curve ([[nonpar]]).
7 :: Safe anchor, collateral for [[repo]], ballast in crises: usually rises when shares fall, except in inflation shocks as in 2022. Pension funds use the long ones to match their obligations ([[ldi]]).
@@ corpb
A company borrows directly from investors. The buyer receives more than from the state, and in return accepts that the company may fail. The whole art is to judge whether the extra is enough.
1 :: The bond is governed by an indenture, watched over by a trustee. In a bankruptcy the order is: secured, senior unsecured, subordinated, preferred shares, common shares. The rank decides how much comes back.
2 :: By quality: investment grade (BBB− and better) and high yield. By security: mortgage bond, collateral trust, equipment trust, debenture. By life: commercial paper, medium-term notes, bonds. High yield divides into young companies, fallen angels and takeovers.
3 :: Discount with the government curve plus a spread: $y=y_{gov}+s$. The spread pays for the expected loss (probability × loss), for uncertainty and for poor saleability. More on this in [[spread]].
4 :: Return of a year ≈ yield + rolling down − duration × change of yield − spread duration × change of spread − defaults × loss. In quiet years the spread is income, in recessions it is eaten up by the third and last terms.
5 :: Two risks: default, and widening of the spread long before. For good companies the second dominates. Downgrade below BBB− forces many funds to sell. Event risk: a takeover financed with debt can ruin an A rating overnight.
6 :: Diversify across issuers and industries, demand covenants (limits on debt, change of control at 101), watch leverage and interest cover, buy protection with [[cds|CDS]], hedge the interest rate part separately with futures.
7 :: Investment grade is a bond with a little extra, high yield is halfway to shares: low duration, strong dependence on the economy. How the choice is made: [[bcred]].
8 :: Methods of getting out early for the issuer: call, make-whole call, sinking fund, tender offer. Default rates are measured by number or amount; recovery averages around 40% for unsecured bonds, more for secured.
@@ frn
With a normal bond the coupon is fixed and the price moves. With a floating-rate note it's the reverse: the coupon follows the market and the price stays close to 100. Inflation-linked bonds apply the same idea to consumer prices.
1 :: Coupon of an FRN = reference rate (SOFR, €STR) + quoted margin, reset usually every three months. A linker (TIPS, for example) raises the principal with the price index; the coupon is a fixed real rate on the growing principal.
2 :: Variants: with a floor (minimum interest), a cap (maximum), step-up margin; the inverse floater pays *less* when rates rise. With linkers either the principal or only the coupon is indexed; at maturity many guarantee at least the original par.
3 :: Payments are estimated from forward rates and discounted with the same curve plus the discount margin. If the issuer's required margin equals the quoted margin, the value is 100 on each reset date.
4 :: The *discount margin* plays the role of the yield spread. With linkers the *real yield* is quoted; nominal minus real yield is the break-even inflation: with 3.8% and 1.5% a linker wins if inflation exceeds about 2.3%.
5 :: Interest rate risk of an FRN is tiny (duration until the next reset), but *spread* duration is the full maturity: if the issuer gets weaker, the price falls. A linker has real-rate risk: in 2022 long linkers lost heavily although inflation was high, because real rates jumped.
6 :: An FRN plus a [[irs|swap]] becomes a fixed-rate bond and vice versa: this is how banks and companies choose their interest rate profile. Floors and caps are [[rexot|options on rates]] and are hedged as such.
7 :: FRNs suit investors who fear rising rates or have floating obligations (banks). Linkers suit those whose obligations rise with prices: pensions, foundations, households in retirement.
@@ callput
Some bonds may end early. If the issuer has the right, the bond is callable; if the investor has it, it is putable. A right always has a price: the one who holds it pays for it, visibly or hidden in the yield.
1 :: Callable: when rates fall, the issuer repays and borrows more cheaply. Putable: when rates rise, the investor returns the bond and invests at a higher rate. $V_{callable}=V_{straight}-V_{call}$ and $V_{putable}=V_{straight}+V_{put}$.
2 :: By date: European (one day), Bermudan (certain dates), American (any time), usually after a protection period. Make-whole call: the issuer pays the present value of the missing interest, so for the investor it's nearly harmless. Extendible bonds are relatives of putable ones.
3 :: Payments depend on the path of rates, so a single yield isn't enough. Build an [[rtree|interest rate tree]] that reproduces market prices, go backwards, and at each node take $\min(V,\text{call price})$ for a callable, $\max(V,\text{put price})$ for a putable bond.
4 :: Compare by the option-adjusted spread: the constant that must be added to all rates in the tree to obtain the market price. A high plain spread of a callable bond is mostly payment for the option; only the OAS shows whether it's cheap.
5 :: The callable bond has *negative convexity*: if rates fall, the price sticks to the call price; if they rise, it falls normally. Reinvestment risk comes on top. The putable bond is protected below. Measure both with *effective* duration from the shifted tree.
6 :: Higher volatility makes both options more valuable: bad for the callable, good for the putable. Hedge with [[rexot|swaptions]] or interest rate futures, and adjust often, because duration changes with rates.
7 :: Callables bring a higher yield when rates remain quiet: selling volatility. Putables suit those who expect rising rates or a weaker issuer. Rule: buy callables when you believe the market overestimates fluctuation.
8 :: Quote both yield to maturity and *yield to worst*. In a tender for a new issue compare the call schedule, not only the coupon.
@@ conv
A convertible bond can be exchanged for a fixed number of shares. If the share rises, you take part; if it falls, a bond remains. For this comfort you accept a lower coupon.
1 :: Conversion ratio: number of shares per bond. Conversion price: par ÷ ratio. Conversion value: ratio × share price. Bond floor: value without the right. The market price always lies above the higher of the last two.
2 :: Ordinary convertible, mandatory convertible (exchange compulsory), exchangeable (into shares of another company), bond with warrant, contingent convertible (CoCo) of banks: converted when capital falls below a threshold.
3 :: First approximation: straight bond + call option on the share. Precisely: a [[bino|share price tree]] in which at each node the holder chooses the maximum of keeping and converting, and the issuer may force conversion by calling. Discount the bond part with the credit spread, the share part without.
4 :: Three zones: far below the conversion price it behaves like a bond ("busted"), far above it like a share, between them as a mix. Premium over conversion value ÷ (difference in income per year) says in how many years the extra income pays for the premium.
5 :: Exposed to everything at once: share price, volatility, interest, credit spread, liquidity. In a crisis the bond floor falls *together* with the share, since the spread widens: the protection is weakest when needed.
6 :: The classic hedge: buy the convertible, sell short *delta* shares. What remains is a cheap option (long gamma, long volatility), plus credit and interest risk that can be covered with CDS and futures.
7 :: For long-only investors: equity with a cushion. For hedge funds the raw material of [[hfrv|convertible arbitrage]]: they buy about half of new issues and hedge them. For young companies: cheap interest and shares sold at a premium.
@@ mm
The money market is where large sums are parked or borrowed for days up to one year. Safety and speed come first, return last. Its rates are the first link in the chain by which a central bank reaches the economy.
1 :: All instruments are short, large in denomination and mostly without coupon: you pay less than 100 and receive 100. The difference is the interest.
2 :: Treasury bills, commercial paper (companies, usually backed by a bank line), certificates of deposit (banks), bankers' acceptances (trade), interbank loans, [[repo]], money market funds.
3 :: Two languages. Discount rate: $P=FV\,(1-\frac{d}{360}\cdot DR)$, based on the face value. Add-on rate: $P=\frac{FV}{1+\frac{d}{360}AOR}$, based on the amount invested. The same bill therefore has a lower discount rate than add-on rate.
4 :: To compare, convert everything into the bond-equivalent yield: add-on rate on 365 days. A bill at a 4.00% discount for 180 days costs 98.00 and yields $\frac{2}{98}\cdot\frac{365}{180}=4.14\%$.
5 :: The main danger isn't the price but *rolling over*: a company that finances itself with 30-day paper must find new lenders every month. In 2007 and 2008 the market for asset-backed paper dried up within weeks, see [[gfc]].
6 :: Issuers hold backup lines at banks, spread maturities over many days and names. Investors use limits per issuer, short maturities and high ratings.
7 :: Home for liquidity reserves, for margin money and for those who wait. Costs return over the long term, but whoever has it isn't forced to sell anything else at a bad time.
8 :: Check the day count (360 or 365), the settlement date, and whether the rate is discount or add-on before comparing two offers.
@@ repo
In a repurchase agreement somebody sells a security and promises at the same moment to buy it back at a slightly higher price. Economically it's a loan secured by the security, and it's the engine room of the financial system.
1 :: Seller = borrower, buyer = lender. The interest is the difference between the two prices: $\text{repo rate}=\frac{P_2-P_1}{P_1}\cdot\frac{360}{d}$. From the other side the same trade is called a reverse repo.
2 :: Overnight, term, open. *General collateral*: any government bond, lender looks for interest. *Special*: one particular bond is wanted, so its rate is lower: here the bond is borrowed, not the money. Bilateral, triparty (a custodian manages) or via a clearing house.
3 :: Haircut (initial margin): lend only 98 against 100. If the price of the collateral falls, further collateral is called. The haircut depends on price fluctuation, maturity and the partner.
5 :: The lender fears that the partner fails *and* the collateral falls in value. The borrower fears that tomorrow nobody will extend the loan. If haircuts rise from 2 to 10%, leverage of 50 must fall to 10: forced sales, see [[spiral]].
6 :: Protection: daily valuation, margin calls, good collateral, short maturity, limits. For the borrower: longer terms, several lenders, reserves of unencumbered securities.
7 :: Uses: hedge funds and dealers finance bonds, money market funds invest overnight, short sellers obtain bonds, central banks control interest rates.
8 :: Cases: Bear Stearns and Lehman lost their repo funding within days; in September 2019 the rate in the US jumped from 2 to 10% in one morning until the central bank stepped in.
@@ abs
Securitisation turns thousands of loans, which nobody could sell individually, into a few bonds. A special company buys the loans, issues bonds and passes the payments on in a fixed order. The risk doesn't disappear, it is sorted.
1 :: Steps: bank grants loans → sells them to a special purpose vehicle (true sale) → the SPV issues tranches → a servicer collects payments → the waterfall distributes them. The separate company protects investors from the bank's bankruptcy.
2 :: By collateral: car loans (amortising), credit cards (revolving: new receivables replace old), student loans, leases, [[mbs|mortgages]], company loans ([[cdo|CLO]]). *Covered bonds* are the older relative: the loans remain on the bank's balance sheet and the investor has two claims, on the bank and on the pool.
3 :: Discount the expected payments after prepayments and losses, usually by scenario. A look through the waterfall shows which tranche is hit first by which loss rate.
4 :: Performance figures: delinquency and default rate, excess spread, debt service coverage, monthly payment rate for cards, weighted average life. Good performance shortens and strengthens the senior tranche.
5 :: Whoever sells the loan on is less careful when granting it. Added to this: dependence on models and ratings, liquidity that vanishes in a crisis, prepayments. How this went wrong: [[subprime]].
6 :: Credit enhancement: subordination (junior tranches absorb first), overcollateralisation (more loans than bonds), excess spread, reserve account; external guarantees. Since 2010 the originator must usually keep 5% of the risk.
7 :: For banks: funding, lower capital, less concentration. For investors: access to consumer credit with higher spread than equally rated company bonds, as compensation for complexity.
8 :: Before buying read: who's the servicer, what triggers early amortisation, how the pool is composed, who holds the first loss.
@@ mbs
A home loan is one of the most widespread loans in the world, and it contains an option the borrower usually doesn't notice: to repay at any time. When thousands of such loans are bundled, this option belongs to nobody and yet costs the investor money.
1 :: The borrower pays a constant monthly amount; at first mostly interest, later mostly principal. If the borrower stops paying, the house is sold. Loan-to-value and debt-to-income measure how safe it is.
2 :: Fixed or adjustable rate, recourse or not. Agency securities (guaranteed, no credit risk) and private ones. *Pass-through*: every holder gets the same share of everything. Sliced further into [[cmo|CMOs]]; for offices and shops: [[propfin|CMBS]].
3 :: Payment $A=\frac{P\,r}{1-(1+r)^{-n}}$. The value of the security: simulate thousands of interest paths, estimate prepayments along each, discount, average. The spread that makes this equal to the market price is the OAS.
4 :: Speed is measured by CPR (share repaid early per year) or relative to the PSA pattern. Bought above par, fast prepayment hurts; bought below par, it helps.
5 :: Contraction risk: rates fall, money returns too early. Extension risk: rates rise, it comes too late. Together: negative convexity. On top, for private securities, default risk.
6 :: Dealers hedge with government bond futures and swaptions, and have to adjust in the unpleasant direction: buy after a rise, sell after a fall. Investors choose tranches with suitable protection.
7 :: Higher yield than government bonds with nearly the same credit quality: a payment for selling the prepayment option. Attractive when rates remain quiet.
8 :: In the American market most trades are "to be announced": coupon, maturity and agency are agreed, the exact pools are named two days before delivery. The dollar roll finances positions.
@@ cmo
The payments of a mortgage pool are uncertain in time. A CMO distributes this uncertainty unequally: some classes get a nearly fixed plan, others take all deviations and are paid for it.
1 :: The sum of all classes has exactly the risk of the pool. For every safe class there must be a more dangerous one: ask who's on the other side of your comfort.
2 :: Sequential pay: principal first to A, then B, then C. PAC: fixed schedule within a band of prepayment speeds, support classes absorb the rest. Z-class: interest accrues. Floater and inverse floater. IO and PO: only interest or only principal.
3 :: Project the pool's payments for several speeds, send them through the rules, discount per class. IO and PO prices show extremes: the PO gains when rates fall, the IO loses, so its duration is negative.
4 :: Compare classes by weighted average life at several speeds and by OAS, not by yield at a single speed.
5 :: Support classes lengthen drastically when rates rise; "safe" PACs lose their protection when the support is used up. In 1994 inverse floaters lost more than half within months and brought down several funds.
6 :: Test each class at speeds from half to three times normal; combine an IO with ordinary mortgage bonds to lengthen or shorten duration.
7 :: Banks take the short classes, insurers the PACs, hedge funds the inverse floaters and IOs. The arranger earns if the parts sell for more than the whole.
@@ cdo
A collateralised debt obligation applies securitisation to company loans or bonds. Whether its senior tranche is almost riskless or a time bomb depends on one quantity: how strongly the borrowers fail together.
1 :: A vehicle buys 100 to 250 loans and finances itself with tranches: senior, mezzanine, equity. Losses climb from below, payments flow from above.
2 :: By purpose: balance sheet (free up capital) or arbitrage (earn the difference). By form: cash or synthetic (through [[cds|CDS]]). By collateral: loans (CLO), bonds (CBO), tranches of other deals (CDO²). Static or managed.
3 :: With a one-factor model: choose a state of the economy, calculate the conditional default rate, the loss of each tranche, and average over all states. See [[copula]] and [[cport]].
4 :: *Implied correlation* is the correlation at which the model gives the market price, comparable to implied volatility. Rising correlation helps the equity tranche and harms the senior one; the total expected loss is unchanged.
5 :: Risks: correlation wrongly estimated, mezzanine tranches that lose everything or nothing ("cliff"), conflicts of the manager, liquidity, models with tranches of tranches.
6 :: Overcollateralisation and interest coverage tests: if the pool gets worse, interest is diverted from the lower tranches to repay the senior one. Limits per borrower and industry.
7 :: CLO equity: high income, a cheap long-term financing, for investors with patience. Senior CLO tranches: floating interest with a surcharge, popular with banks and insurers.
8 :: Reading a deal: diversity score, weighted average rating and spread, reinvestment period, tests and their distance, fees, who holds the equity.
@@ subprime
Between 2001 and 2006 loans to weak borrowers in America tripled. They were packaged, rated AAA and sold all over the world. The story is worth knowing because no single link was mad: every one followed its incentive.
1 :: The assumption that carried everything: house prices don't fall across the whole country. As long as they rose, a borrower in trouble could refinance or sell. Therefore the default statistics looked excellent, and lending became easier still.
2 :: Players: borrower, broker, lender, arranger, rating agency, servicer, asset manager, investor. Between each pair there is a gap in information: seven frictions. Loans: low starting rate for two years, then a jump of several points; often without proof of income.
5 :: Broker and lender earned from volume, the arranger paid the agency, the investor relied on the rating. Predatory lending took advantage of borrowers who didn't understand their contract.
6 :: Lessons turned into rules: risk retention, proof of ability to repay, more disclosure, stricter methods for rating agencies, more capital for resecuritisations.
8 :: Reading a deal of that time: total cushion about 20% below AAA, mezzanine tranches only a few per cent thick. A pool loss of 15% wiped out several classes completely and the [[cdo|CDOs]] made of them too.
@@ bprice
The price of a bond is the sum of its payments, each brought back to today. If the market rate rises, future payments are worth less and the price falls. This single sentence explains most of what happens in the bond market.
1 :: Two equivalent ways: discount all payments with one yield, or each with the spot rate for its date. The second is the exact one, because it treats a bond as a package of zero-coupon bonds.
2 :: Coupon above yield: premium bond (over 100), falls towards par with time. Coupon below yield: discount bond, rises. Equal: at par.
3 :: $P=\sum_{t=1}^{n}\frac{C}{(1+y)^t}+\frac{100}{(1+y)^n}$. Between two coupon dates: full price = clean price + accrued interest, with $AI=\frac{t}{T}\cdot C$. The clean price is quoted, the full price is paid. If a bond isn't traded, interpolate the yields of similar ones (*matrix pricing*).
4 :: Five laws: price falls when yield rises; low coupons react more strongly; long maturities react more strongly; gains are larger than losses for equal changes in yield (convexity); the price approaches 100 as time passes.
5 :: Common errors: using the clean price as invoice amount, mixing annual and semi-annual yield, discounting risky payments with a riskless curve, treating the pull to par as a gain.
8 :: From screen to invoice: take the quoted price, count days by the convention, add accrued interest, multiply by the nominal ÷ 100.
@@ byield
A yield translates a price into an interest rate, so that bonds with different coupons and maturities can be compared. But each yield contains assumptions, and whoever doesn't know them compares apples with pears.
1 :: Yield to maturity is the single rate at which discounted payments equal the price. You really earn it only if you hold to maturity, nothing defaults *and* every coupon is reinvested at the same rate.
2 :: Current yield (coupon ÷ price), simple yield, yield to call, yield to worst, realised return, money market yields. For floating-rate bonds the discount margin.
3 :: Yield is found by trial or a calculator. Changing periodicity: $\left(1+\frac{y_m}{m}\right)^m=\left(1+\frac{y_n}{n}\right)^n$. 6% semi-annual = 6.09% annual.
4 :: Spreads, from coarse to fine: G-spread (over the government bond), I-spread (over the swap rate), Z-spread (constant added to all spot rates), OAS (Z-spread minus the option cost). Return over a period splits into carry, roll-down, change of rates and change of spread.
8 :: Compare only like with like: same periodicity, same day count, same treatment of options. For callables quote yield to worst and OAS.
@@ curve
There is no "the" interest rate, but one for each maturity. The curve can be drawn in three ways: spot (from today to a date), par (coupon of a bond at 100) and forward (from one future date to the next). They contain the same information.
1 :: The spot rate $z_t$ is the yield of a zero-coupon bond and belongs to a single payment. From it everything can be derived.
2 :: Rising curve: forward above spot above par. Falling curve: exactly the reverse. Flat: all identical. The forward curve reacts most strongly since it shows the margin.
3 :: Bootstrapping: take the one-year rate, insert it in the two-year par bond, solve for the two-year spot rate, and so on. Forward: $(1+f_{a,b})^{b-a}=\frac{(1+z_b)^b}{(1+z_a)^a}$. If one-year is 3% and two-year 4%: $f_{1,1}=5.01\%$.
4 :: If rates move exactly as forwards say, all maturities earn the same. If the curve remains unchanged, longer bonds in a rising curve earn extra: they *roll down*. Selling before maturity earns the ex-post return.
7 :: A bond whose expected future spot rate is lower than the forward rate is cheap. This is the basis of [[bcurve|riding the curve]].
8 :: In practice curves come from bonds, swaps or futures, and points between are interpolated. For discounting collateralised derivatives use the overnight (OIS) curve.
@@ shape
Why does the curve usually rise, why does it sometimes fall, and what does it know about the future? Three forces work at once: expectations about short rates, a premium for risk, and the value of convexity.
1 :: Expectations: a long rate is about the average of the expected short ones. If the market expects cuts, the curve falls; this is why an inverted curve often precedes a recession.
2 :: Theories: pure expectations; liquidity preference (long bonds need a surcharge); segmented markets (each maturity has its own buyers); preferred habitat (buyers leave their territory for enough extra return).
3 :: In a tree: yield of a two-year bond = average expected rate + risk premium − convexity. The convexity effect is about $\frac{\sigma^2T^2}{6}$ for maturity $T$ with constant volatility, hence tiny for 2 years, and visible at 30.
4 :: Expected return of a bond over a short time = short rate + duration × risk premium per unit. The premium changes over time; it's estimated with models or surveys, always with much uncertainty.
7 :: Forecast from the curve: compare forwards with your own expectation minus a reasonable premium. If you ignore the premium, you see interest rate rises everywhere that never come.
8 :: Reading practice: steep curve after deep cuts, flat at the end of the upswing, humped in the middle when convexity pulls the long end down.
@@ dur
Duration answers the most important question for a bondholder: by how many per cent does my price fall if yields rise by one point? Convexity is the correction for large movements.
1 :: Two dangers pull in opposite directions: if rates rise, the price falls but coupons are reinvested better. Exactly at the horizon that equals the Macaulay duration they balance.
2 :: Macaulay: average waiting time for the money, in years. Modified: $D_{mod}=\frac{D_{Mac}}{1+y}$. Money duration and DV01: change in currency for one basis point. Effective: from two calculated prices, for bonds with options. Spread duration: reaction to the credit spread.
3 :: $\frac{\Delta P}{P}\approx-D_{mod}\,\Delta y+\frac12\,C\,(\Delta y)^2$. Example: duration 7, convexity 60, +1%: $-7.0+0.3=-6.7\%$.
4 :: Empirical duration is measured from actual price movements. For high-yield bonds it is lower than the calculated one, since spreads often narrow when government yields rise.
5 :: Longer maturity, lower coupon and lower yield lengthen duration. It's a tangent: only for small and *parallel* movements of the curve. For others see [[nonpar]].
6 :: Hedge ratio: $\frac{DV01_{\text{position}}}{DV01_{\text{hedge}}}$. Portfolio duration is the weighted average, exact only for parallel shifts.
7 :: Expect falling rates: lengthen. Expect fluctuation: buy convexity (barbell). Need money on a date: set duration equal to the horizon ([[ldi|immunisation]]).
8 :: Rule of thumb for the screen: DV01 = duration × full value × 0.0001. For 10 million with duration 7: 7,000 per basis point.
@@ nonpar
Duration assumes that all interest rates move by the same amount. In reality the short end often jumps when the central bank acts, and the long end when inflation expectations change. So one needs a map with several points.
1 :: Two portfolios with the same duration can react quite differently: a bullet at 10 years and a barbell of 2 and 30 years. Difference: the distribution over the curve.
2 :: Key rate durations: sensitivity to selected maturities (2, 5, 10, 30 years). Partial DV01: to the instruments from which the curve is built. Forward buckets: to sections of the forward curve. Principal components: to typical movements.
3 :: Shift only one key rate by a point; the effect fades linearly up to its neighbours. The sum of all key rate durations is the effective duration. Principal component analysis finds: level, slope and curvature explain more than 95% of all movements.
4 :: Empirical durations by regression show what really happened; they depend on the period and can differ from the calculated ones for credit.
6 :: Hedge each key rate with one instrument: solve a small system of equations. With two instruments the first two principal components can be hedged. See [[rhedge]].
8 :: A daily risk report of a bond desk shows DV01 per maturity bucket. If the total is zero, that doesn't mean no risk, only no bet on a parallel shift.
@@ rhedge
If you own a bond and want to keep it but not the interest rate risk, sell something that moves the same way. How much? The methods differ in how much they trust the assumption that both yields move alike.
1 :: Step one is DV01-neutral: same gain and loss per basis point on both sides. It assumes that both yields move one to one.
2 :: Regression hedge: measure how much one yield moves on average when the other moves by 1. Two-variable hedge: distribute it over, say, a 10- and a 30-year instrument. PCA hedge: neutral to the main movements of the whole curve.
3 :: $F_h=F_b\cdot\frac{DV01_b}{DV01_h}\cdot\beta$. If the yield of a real bond moves by 1.05 when the nominal one moves by 1, sell 5% more than DV01 suggests.
4 :: The remaining fluctuation is the standard error of the regression × DV01. It tells you what hedging can't remove.
5 :: Betas change: in 2008 or 2020 relationships of years broke within days. Regressing A on B isn't the inverse of B on A. Test how the ratio behaves in different periods.
6 :: Practical order: remove level with futures, then slope with a second maturity, then watch the rest. Check after large movements since DV01 itself changes (convexity).
8 :: Interest rate swaps, futures and forwards are the usual tools. Whoever has a target duration calculates the number of contracts from the difference in DV01.
@@ rtree
If the payments of a bond depend on future interest rates, you need a model of how rates may develop. The simplest is a tree: at each step rates go up or down. It's built so that it reproduces today's market prices exactly.
1 :: Arbitrage-free means: the tree gives known bonds their market price. Real probabilities don't do that, because investors want a risk premium. So one uses *risk-neutral* ones that already contain it.
2 :: Variants by assumption about movement: lognormal (rates always positive), normal (may become negative), with mean reversion, binomial or trinomial. Related models in [[rmodel]].
3 :: Calibrate: adjust the rates of each time step until the zero-coupon bond has its market price. Then go backwards: $V=\frac{0.5\,(V_u+V_d)+C}{1+r}$. Alternatively calculate along all paths and average; same result.
4 :: Result for bonds with options: value with the rule at each node. The OAS is the spread that brings the model price to the market price.
5 :: Traps: volatility is an assumption, not an observation. Few steps are inaccurate. Black–Scholes doesn't fit since it treats rates as constant and lets the bond price rise without limit.
7 :: Uses: callable and putable bonds, caps, floors, swaptions, mortgage bonds (along paths, since prepayment depends on history).
8 :: In a replication you find the same value without any probability: a portfolio of two bonds that has the payoff of the option in both states.
@@ rmodel
A term structure model describes how the short rate moves, and derives the entire curve from it. The models differ in two questions: where is the rate drawn (drift), and how much does it fluctuate (volatility)?
1 :: The two worlds: P, the real one, for forecasts and risk; Q, the risk-neutral one, for prices. The difference between them is the market price of risk.
2 :: No drift, constant drift, time-dependent drift (Ho–Lee, fits today's curve), mean reversion (Vasicek, CIR, Hull–White). Volatility: constant (Vasicek), $\sigma\sqrt r$ (CIR), proportional (lognormal: Black–Karasinski). Multifactor: Gauss+, affine and quadratic models.
3 :: Vasicek: $dr=k(\theta-r)\,dt+\sigma\,dw$. The rate returns to $\theta$; half-life $\frac{\ln2}{k}$. Zero-coupon bond: $P=A\,e^{-B r}$ with $B=\frac{1-e^{-kT}}{k}$. In CIR rates remain positive if $2k\theta\ge\sigma^2$.
4 :: Equilibrium models explain the curve from few parameters, but don't fit it exactly. Arbitrage-free models fit perfectly, but their drift may tell stories nobody believes.
5 :: One factor makes all rates move together perfectly, so options on the *difference* between rates are worth nothing. For this you need at least two. Overfitting: parameters that jump every day are a warning.
6 :: Calibrate: from time series (as an AR(1) process) for P, from bond, cap and swaption prices for Q. Hedging a one-factor model needs one instrument, with a ratio that depends on mean reversion.
8 :: On a desk the model is recalibrated each morning to curve and swaptions; prices, sensitivities and explained profit come from it.
@@ rexot
A swaption is the right to enter a swap; a cap is insurance against rising rates; a Bermudan swaption may be exercised on several dates. Here the *fluctuation* of rates has a price, so a curve alone isn't enough.
1 :: Payer swaption: right to pay fixed, gains if rates rise. Receiver: the opposite. A cap consists of many small calls on the rate (caplets), a floor of puts. Cap minus floor = swap.
2 :: European (one date), Bermudan (several), American. CMS spread options depend on the difference between two swap rates.
3 :: Standard: Black's formula with the forward rate: $c=DF\,[F N(d_1)-K N(d_2)]$ × annuity for swaptions. Bermudan: a [[rtree|tree]] fitted to the curve, backwards with a decision at each date.
4 :: Prices are quoted as implied volatility, normal or lognormal. The extra value of the Bermudan over the best European is the value of being able to wait.
5 :: Sensitivities: DV01, vega per maturity and term. Mean reversion hardly changes the European but strongly changes the Bermudan: model risk.
8 :: Callable bonds contain such rights: whoever issues one and swaps it into floating sells a Bermudan swaption to the bank. See [[callput]].
@@ bport
A bond portfolio has three jobs: income, stability and meeting obligations. The manager decides about duration, position on the curve, sectors and individual names, always limited by liquidity.
1 :: Roles: diversify against shares, produce regular payments, protect against inflation (linkers). Two families of mandate: liability-based ([[ldi]]) and total return (relative to an index).
2 :: Total return mandates: pure indexing, enhanced indexing (small deviations), active. The further from the index, the higher the tracking error and expected extra.
4 :: Expected return = coupon income + roll-down + expected change of yield and spread − expected credit losses ± currency. The first two are quite certain, the rest are opinions.
5 :: Leverage increases return only when the portfolio yields more than the loan costs: $r_p=r_I+\frac{B}{E}(r_I-r_B)$. Sources: repo, futures, swaps, securities lending. In a crisis the loan is called.
6 :: Limits for duration, rating, issuer and sector; tracking error split into interest rate and credit risk. Liquidity: buy new issues, use futures, ETFs and derivatives instead of old bonds.
7 :: Full replication is almost impossible with thousands of bonds; instead match risk factors in cells: duration, key rates, sectors, ratings.
8 :: Taxes: interest is usually taxed as income, gains when realised; losses can be used to offset. This influences which bond is sold.
@@ ldi
Whoever owes fixed payments, such as a pension fund, isn't interested in the value of the bonds alone, but in the difference between assets and obligations. The goal is that both react to rates in the same way.
1 :: Four types of obligation, by whether amount and date are known: from Type I (both fixed, e.g. own bond) to Type IV (neither, e.g. some insurance and pension promises).
2 :: Cash flow matching: buy bonds that pay exactly when needed. Duration matching: same present value and duration. Contingent immunisation: active as long as there's a surplus. Overlay: with futures and swaps.
3 :: For one obligation: Macaulay duration = horizon, value ≥ obligation, dispersion minimal. For several: equal money duration and slightly higher convexity of assets than of obligations. Futures needed: $\frac{BPV_L-BPV_A}{BPV_F}$.
6 :: Remaining risks: non-parallel shifts, model assumptions (life expectancy, wages), spreads between the discount rate and assets, liquidity for margin. In September 2022 British pension funds had to sell bonds in panic because of margin calls.
7 :: Following an index is the opposite task: not an obligation but a benchmark must be matched. The techniques (cells, risk factors) are similar.
8 :: Rebalance regularly, since duration falls more slowly than time passes. Decide the hedge ratio in advance: 100% removes risk and opportunity alike.
@@ bcurve
Anyone who has an opinion about the curve can express it without buying more risk overall. The strategies fall into two groups: the curve stays as it is, or it changes.
1 :: Movements: level, slope (steeper or flatter), curvature (butterfly). A forecast must say which, otherwise it's worthless.
2 :: Bullet: concentrated at one maturity. Barbell: short and long. Ladder: evenly spread. With equal duration the barbell has more convexity and usually less yield.
4 :: Unchanged, rising curve: buy and hold, ride the curve, carry trade (borrow short, invest long), sell convexity. Return = yield + roll-down.
7 :: Curve expected steeper: long short maturities, short long ones, DV01-neutral. Flatter: the reverse. Butterfly: wings against the middle. More fluctuation expected: buy convexity with options or a barbell. Other countries: compare the yield *after* hedging the currency.
8 :: Always calculate three scenarios: nothing happens, the forecast comes true, the opposite happens. Many clever curve trades cost carry every day they don't come true.
@@ bcred
Credit strategies want to earn the spread without paying for the defaults. They can start from above (which sector, which rating?) or from below (which company?).
1 :: The measure of what you earn is the *excess return* over government bonds of the same duration: $\approx s\,\Delta t-\Delta s\cdot D_s-\Delta t\cdot PD\cdot LGD$.
2 :: Investment grade: interest rate and spread risk dominate. High yield: default. Further fields: leveraged loans, emerging markets, structured credit.
5 :: Tail and liquidity risk: spreads widen in jumps, at which point nobody buys. Measure with stress tests (2008, March 2020), not only with VaR. Emerging markets add law and politics.
7 :: Bottom-up: compare companies with similar risk, buy the highest spread per unit of danger. Top-down: overweight weaker quality before upswings. With [[cds|CDS]]: long/short, curve trades, basis. Credit curve usually rises; for distressed companies it falls.
8 :: Procedure: define the universe, judge credit, compare spreads on the same basis (OAS, DTS = duration × spread), decide position size by loss in a stress case, consider saleability.
`);
