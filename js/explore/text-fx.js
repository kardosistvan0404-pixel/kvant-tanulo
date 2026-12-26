/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ fxq
An exchange rate is the price of one money in another. Because both sides are money, "up" and "down" need a direction: EUR/USD 1.10 means one euro costs 1.10 dollars. If the number rises, the euro has become more expensive.
1 :: The largest market in the world, over 9 trillion dollars a day, around the clock, mostly between banks and funds; trade in goods is a small part. Most frequent product: the FX swap.
2 :: Spot (two days), forward, FX swap, option, currency swap. Direct and indirect quote, bid and ask. Nominal, real (adjusted for prices), effective (against a basket).
3 :: Cross rate: EUR/USD 1.10 and USD/JPY 150 give EUR/JPY 165. Percentage change isn't symmetrical: if the euro rises 10%, the dollar falls 9.1%. Triangular arbitrage keeps cross rates consistent.
8 :: Forward quotes come in points: 1.1000 with +55 points is 1.1055. The dealer's spread depends on size, currency pair, time of day and volatility.
@@ fxpar
Interest rates, prices and exchange rates of two countries are linked. One of these links holds almost exactly because it can be enforced by arbitrage; the others only over years or on average.
1 :: Covered interest parity (enforceable), uncovered (expected), purchasing power parity (prices), Fisher (interest and inflation), forward as a forecast. If all hold, real interest is equal everywhere.
3 :: $F_{A/B}=S_{A/B}\,\frac{1+r_A\,T}{1+r_B\,T}$, with A as price currency. Spot 1.10 dollars per euro, dollar 5%, euro 3%, one year: 1.1214. The currency with the higher interest rate is at a forward discount.
4 :: Value of an old forward: $V=\frac{(F_{new}-F_{old})\cdot N}{1+r_A\,T}$ in the price currency. Relative purchasing power: with 6% against 2% inflation the first currency should lose about 4% a year.
7 :: Evidence: covered parity held almost perfectly until 2008 (since then: [[cip]]); uncovered fails over months, which makes the carry trade possible; purchasing power attracts over 5 to 10 years.
@@ fxreg
A country would like three things: a stable exchange rate, free movement of capital and its own monetary policy. It can have only two. Which two it chooses determines its currency regime, and also its possible crises.
2 :: From rigid to free: adopting a foreign currency, currency board, fixed peg, band, crawling peg, managed float, free float. Currency union: 21 countries with the euro since 2026.
3 :: The balance of payments must balance: a current account deficit is financed with capital inflows. $CA=S-I$ + state's balance. Whoever imports more than exports lives on foreign savings.
5 :: Crisis pattern: peg, high interest attracts loans in foreign currency, deficit grows, reserves melt, attack, devaluation, debts multiply in domestic currency. Mexico 1994, Asia 1997, Argentina 2001.
6 :: Defence: raise interest, sell reserves, capital controls, help from the Monetary Fund. Early indicators: reserves relative to short-term debt, real overvaluation, credit growth.
8 :: Devaluation improves the trade balance only if demand reacts strongly enough (Marshall–Lerner), and usually only after a deterioration at first (J-curve).
@@ fxmodel
Nobody predicts exchange rates reliably for months ahead; a coin flip is a hard opponent. Models help anyway: they show what's over- or undervalued and which forces pull.
1 :: Three horizons: long term, prices and productivity; medium, current account and capital; short, interest, mood and positions.
2 :: Purchasing power parity, Balassa–Samuelson (productivity makes a country more expensive), portfolio balance, monetary model, Dornbusch (overshooting), Taylor rule, IMF approaches to equilibrium rates.
7 :: Carry trade: borrow in a low-interest currency, invest in a high-interest one. Earns the interest difference for years, loses abruptly in panics ("up the stairs, down the lift"). Momentum and value are further rewarded factors.
8 :: Mundell–Fleming: with free capital a loose fiscal and tight monetary policy strengthens the currency; the reverse weakens it. Signals from flows and option prices (risk reversals) help in the short term.
@@ fxrisk
Anyone who invests or trades abroad has two positions: one in the thing and one in the currency. The second can be hedged, partly or in full. The question isn't only how, but how much and why.
1 :: Return in own currency $\approx R_{local}+R_{FX}$. For foreign bonds currency fluctuation dominates, for shares it's a smaller part.
3 :: Hedged return ≈ local return + forward premium or discount, i.e. the interest difference. If dollar interest is 2 points above euro interest, hedging dollars costs a euro investor about 2% a year.
5 :: Kinds in companies: transaction (agreed payments), translation (accounts of subsidiaries), economic (competitiveness). An unhedged exposure can be natural protection if income and debt are in the same currency.
6 :: Forward (cheap, binding), option (right, premium), collar, seagull, cross hedge with a related currency, proxy basket. With forwards: static or dynamic; rolling creates cash flows.
7 :: Hedge ratio minimising variance: regression of the total return on currency return. Correlation decides: if the foreign currency rises when shares fall (dollar, yen), leaving it open protects.
8 :: The policy sets: target hedge ratio, permitted range, instruments, who decides. Costs: spread, liquidity for margin, administration. Strategies as an overlay by specialists.
@@ cip
According to the textbook covered interest parity must hold, since every deviation would be free money. Yet since 2008 there has been a persistent gap of 10 to 50 basis points and more. The reason: free money needs a balance sheet, and that isn't free.
1 :: Dollars can be borrowed directly or via an [[cswap|FX swap]]. The difference is the *cross-currency basis*: negative means that dollars through the swap are more expensive.
2 :: Demand: foreign banks, insurers and funds with dollar assets but home-currency funding. Supply: American banks, money market funds, hedge funds, central banks.
3 :: Basis = swap-implied dollar rate against direct dollar rate, with reversed sign. Example: directly 5.0%, by swap 5.3%: basis −30 points.
5 :: Banks abroad finance long-term dollars with short-term swaps: maturity and currency risk. In 2008 and March 2020 the market dried up.
6 :: Central bank swap lines act as a lender of last resort for dollars. Banks: limits per currency, longer funding, stress tests per currency.
8 :: At the end of quarters the gap jumps, since banks then shrink their balance sheet for reporting (leverage ratio). The deviation is thus also a barometer for the price of balance sheet space.
`);
