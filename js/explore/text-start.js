/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ tvm
A payment has two features: its amount and its date. Two payments on different dates can't be added until one of them has been moved. Compounding moves money forward, discounting moves it back, and every price in this tree is in the end a sum of discounted payments.
1 :: Money today is worth more than the same money later because it can earn interest, because the later payment is uncertain, and because prices rise. The interest rate is the exchange rate between today and later.
2 :: Three patterns cover almost everything: a single payment, an annuity (equal payments for a limited time) and a perpetuity (equal payments for ever). A growing perpetuity adds one more letter and becomes the [[ddm|Gordon model]] for shares.
3 :: One payment: $PV=\frac{FV}{(1+r)^n}$. Annuity: $PV=A\,\frac{1-(1+r)^{-n}}{r}$. Perpetuity: $PV=\frac{A}{r}$. If the interest is credited $m$ times a year, use $r/m$ and $n\cdot m$. All three are the same sum, written shorter.
4 :: Turned around, the formula answers a different question: given the price, what return is built into it? For a bond this is the [[byield|yield to maturity]], for a share the implied required return or growth, for a project the [[capex|IRR]].
5 :: Classic slips: the rate and the number of periods don't match (annual rate, monthly payments), the first payment is due today and not in one period, or a nominal rate is applied to real cash flows.
7 :: Cash flow additivity means that a package is worth the sum of its parts. This is the root of arbitrage pricing: forward rates, forward exchange rates and even the first [[bino|option price]] follow from it.
8 :: Draw a timeline first, write each payment under its date, choose one date to which everything is moved, and only then calculate.
@@ ret
A return says how much one unit of money has grown. It sounds simple, but there are many returns: with or without income, before or after fees and tax, nominal or real, and several averages. The right one depends on the question.
1 :: The holding period return is the basis of all others: change in price plus income, divided by the starting price. $R=\frac{P_1-P_0+D_1}{P_0}$.
2 :: Arithmetic mean: best guess for a single future year. Geometric mean: what has really been earned per year over several years. Harmonic mean: average purchase price when equal amounts are invested. For the same data: arithmetic ≥ geometric ≥ harmonic.
3 :: The time-weighted return removes the effect of deposits and withdrawals and judges the manager. The money-weighted return is the IRR of all the investor's payments and judges the investor's experience. The log return $\ln(1+R)$ adds up over time.
4 :: From gross to real: subtract fees, then tax, then inflation (by division: $\frac{1+R}{1+\pi}-1$). Borrowed money magnifies: $R_L=R_P+\frac{D}{E}(R_P-r_D)$.
5 :: A gain of 50% followed by a loss of 50% has an average of zero and leaves 75. The difference between the arithmetic and geometric mean is about half the variance: fluctuation costs growth.
7 :: Required return = real riskless rate + expected inflation + premiums for risk, liquidity and maturity. Investors compare this with the expected return; the difference decides whether to buy.
8 :: Never annualise a return of a few weeks for advertising, always state whether it's gross or net, and use the time-weighted return for comparisons between managers (see [[gips]]).
@@ rate
An interest rate alone says little. One must know for which period, with which compounding, on which day count and between whom. These conventions look like trivia, but on a loan of 100 million they are worth real money.
1 :: An interest rate has three readings: required return for a lender, discount rate for a future payment, opportunity cost of consumption today. It consists of a real riskless rate plus premiums for inflation, default, liquidity and maturity.
2 :: Kinds: policy rates of the central bank, government rates, overnight secured (SOFR) and unsecured (€STR, SONIA) reference rates, swap rates. The old LIBOR rested on estimates by banks, was manipulated and has been replaced by rates based on real transactions.
3 :: Converting compounding: $\left(1+\frac{R_m}{m}\right)^m=e^{R_c}$. A discount factor $d(t)$ is the price today of one unit at time $t$ and avoids all conventions: whoever has the discount factors has everything. See [[curve]].
8 :: Day counts: actual/actual for government bonds, 30/360 for many corporate bonds, actual/360 in the money market. A rate of 5% on actual/360 really pays $5\%\cdot\frac{365}{360}=5.07\%$ over a year.
@@ money
Money is mostly not notes but bank deposits, and these come into being when a bank grants a loan: it writes a claim on one side of its balance sheet and a deposit on the other. Repayment destroys the money again.
1 :: Money is a means of payment, a unit of account and a store of value. Central bank money (cash and reserves) is a claim on the central bank; a deposit is a claim on a commercial bank and is exchangeable for the first at any time.
2 :: Payments between customers of one bank are a simple rebooking. Between two banks, reserves must move at the central bank. Therefore a bank can create deposits, but not at will: outflows, capital rules and creditworthy borrowers limit it.
3 :: The multiplier story ("reserves × 10 = loans") reverses cause and effect. In reality loans come first, and the central bank provides reserves at its rate. It controls the price of money, and only indirectly the quantity; see [[monet]].
4 :: The flow of funds table shows for each sector (households, companies, state, banks, abroad) saving minus investment. The sum of all financial balances is zero: someone's surplus is somebody else's debt.
8 :: Booking a small economy step by step is the best exercise: every transaction changes at least two balance sheets, and each remains balanced.
@@ system
The financial system brings together those who have money and those who need it, spreads risks and produces information through prices. If it works well, good ideas find money cheaply.
1 :: Six reasons to use it: save for later, borrow, raise capital, hedge risks, exchange goods or currencies now, and trade on information. The required return settles where savers' supply equals borrowers' demand.
2 :: Intermediaries: brokers find the other side, dealers trade with their own money, banks turn deposits into loans, insurers pool risks, funds pool savings, clearing houses guarantee settlement. Assets: shares, bonds, currencies, contracts, commodities, real assets.
6 :: A good market has timely information, liquidity, low costs, complete products and prices that reflect information. Regulation protects this by rules on disclosure, minimum capital and fair conduct; see [[regul]].
8 :: Alternatives live in a different environment: private placements instead of exchanges, professional investors, special legal forms and tax rules. See [[altb]].
@@ trade
Behind every price is an order book: buyers on one side, sellers on the other. How an order is formulated determines whether you get certainty about the execution or about the price, never about both.
2 :: Market order: immediate, at any price. Limit order: price guaranteed, execution not. Stop order: becomes active when a price is reached, typically to limit losses. Structures: quote-driven (dealers), order-driven (matching), brokered (for one-off objects).
3 :: Margin purchase: with initial margin 40% the leverage is 2.5. The margin call comes when equity falls below the maintenance share: $P_{call}=P_0\,\frac{1-m_0}{1-m_1}$. Bought at 100 with 40% and 25%: $100\cdot\frac{0.6}{0.75}=80$.
4 :: A short seller borrows a share, sells it, buys it back later and pays dividends to the lender. The gain is at most 100%, the loss unlimited. Liquidity has three dimensions: how narrow the spread, how much volume, how quickly prices recover.
5 :: Risks: forced sale at the worst moment, shortage of shares to borrow (short squeeze), dilution of the price by large orders. See [[tcost]].
8 :: Settlement is usually one or two days after the trade. For futures the exchange fixes contract size, tick and limits; see [[dmkt]].
@@ index
An index condenses a market into one number. It serves as a barometer, a benchmark, a basis for funds and derivatives. The rule by which it weights its members is itself an investment strategy.
1 :: Price index: only price changes. Total return index: income reinvested. Over decades the difference is enormous, so a fund that receives dividends must be compared with the second.
2 :: By market: broad, sector, style, region; by asset: shares, bonds, commodities, property, hedge funds. Bond indexes are the most difficult: thousands of issues, rarely traded, and whoever borrows the most has the largest weight.
3 :: Price-weighted: the most expensive share dominates. Equal-weighted: small companies count as much as large ones, needs constant trading. Market-cap, today free-float-weighted: follows by itself. Fundamental: by sales or book value, with a value tilt.
6 :: Rebalancing restores weights, reconstitution exchanges members. When index funds all have to buy a new member at once, the price jumps before and falls back afterwards.
7 :: Uses: measure of market mood, comparison for managers ([[attrib]]), approximation of systematic risk ([[capm]]), model for [[etf|ETFs]].
8 :: Before use ask: does it contain what I can invest in? Which weighting? Total return, net of withholding tax? In which currency?
@@ eff
A market is efficient when prices already contain the available information. Then no strategy based on this information earns more than a fair reward for its risk. No market is perfectly efficient, but most are too efficient for simple tricks.
1 :: Market value is what is paid, intrinsic value what one would pay knowing everything. In an efficient market the difference is small and random. Only surprises move prices, not news as such.
2 :: Weak form: past prices are useless, technical analysis brings nothing. Semi-strong: also all public information is contained, fundamental analysis brings nothing on average. Strong: even insider information; this is refuted by observation.
4 :: Anomalies: small companies, value, momentum, January, low risk. Many disappear after publication or after costs. Some remain because they're a reward for risk, others because behaviour doesn't change; see [[factor]] and [[behav]].
5 :: Efficiency has a paradox: if nobody searched for information because prices are correct, prices could not be correct. Therefore there must be just enough inefficiency to pay for the search. Arbitrage is limited by costs, risk and lack of capital.
6 :: The usual test: event study. Compare the return around an announcement with the expected one; what remains is abnormal. Problem: one always tests efficiency *and* the model of expected returns together.
7 :: Consequence: cheap index funds as the core, active search where few are looking, and always a plan with diversification, taxes and suitable risk.
8 :: Before trusting an anomaly check: data mining, survivorship, trading costs, size of the capacity, and whether it can be found in other countries and periods.
`);
