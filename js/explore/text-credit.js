/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ crisk
Every loan rests on a question: will the money come back? The answer splits into three: how probable is it that it doesn't, how much is then lost, and how much was outstanding at that moment?
1 :: Credit risk = possible loss because the other side doesn't fulfil its duty, fully or partly. Causes: bankruptcy, delay, worsening of quality (price falls although nobody has defaulted yet).
2 :: Where it arises: loans and bonds (default), derivatives ([[cexp|counterparty risk]]), settlement (you've delivered, the other hasn't), deposits, trade credit, countries.
3 :: Expected loss $EL=PD\cdot LGD\cdot EAD$. 2% × 40% × 1 million = 8,000 a year. This belongs in the price. The *unexpected* loss, the fluctuation around it, belongs in the capital.
6 :: Six levers: say no, limit, take collateral, spread, pass on ([[ctrans]]), and charge an appropriate price.
8 :: The judgement always combines numbers (ratios, spreads) and what isn't in numbers: willingness to pay, management, industry, the purpose of the loan.
@@ loan
Banks don't simply lend to whoever asks. A process separates selling and deciding, checks the ability to pay, sets conditions and watches until repayment. Most bad loans arise in good times.
1 :: Two sources of repayment: first the cash flow, second the collateral. If a loan only works because of the collateral, it's really a purchase of the collateral.
2 :: Forms: credit line, term loan, revolving credit, secured on receivables, project, syndicated. Retail: mortgage, card, instalment. Documents: agreement, covenants, guarantees, collateral.
3 :: Loan rate = funding + expected loss + costs + return on capital. $RAROC=\frac{\text{income}-\text{costs}-EL}{\text{economic capital}}$ and has to exceed the bank's cost of equity.
4 :: Provisions: since IFRS 9 and CECL *expected* losses are booked, not only those that have occurred. IFRS in three stages: 12-month loss, lifetime loss after deterioration, lifetime loss when impaired.
5 :: Concentration, dependency on property, loosened conditions at the top of the cycle, evergreening (extending a loan so as not to show it as bad), dark sides of collateral: its value falls just when it's needed.
6 :: Separation of customer side and approval, authority by amount and rating, limits, early warning, work-out department. Collateral haircuts and regular valuation.
7 :: A loan portfolio is watched for industry, region, size, rating and vintage, and adjusted by sales, syndication and securitisation.
8 :: Credit proposal on one page: who, how much, what for, repaid from what, secured by what, what could go wrong, what would we notice first?
@@ borrower
Analysing a borrower is like analysing a shareholder's company, but with a different question. A shareholder wants to know how good it can become; a lender, how bad.
1 :: The Cs of credit: character (willingness), capacity (cash flow), capital (cushion), collateral, conditions (economy, covenants). For a private person: income, burden, history.
2 :: Company: cash flow before profit. Bank: CAMELS (capital, assets, management, earnings, liquidity, sensitivity) instead of EBITDA. City: tax base, budget, pension obligations. State: see [[country]]. Project: only its own cash flow.
3 :: Key ratios: debt ÷ EBITDA, EBITDA ÷ interest, free cash flow ÷ debt, short-term debt against cash. Always over several years, against the industry, and in a stress case (sales −20%).
8 :: The structure matters too: in a holding company the lenders of the operating subsidiary are paid first. Therefore one rates the issue (rank, collateral) separately from the issuer.
@@ rating
A rating compresses credit quality into a letter. It's an opinion on relative risk, not a promise and not a price target. Banks build their own scales alongside, since most of their borrowers have no official rating.
1 :: AAA to BBB− is investment grade, below that speculative. Agencies rate "through the cycle" (stable, slow), models mostly "at a point in time" (quick, nervous).
2 :: Issuer and issue rating, long- and short-term, solicited and unsolicited, internal. Two-dimensional internal systems: one grade for the borrower, one for the loss of the transaction.
3 :: Migration matrix: probability of moving from one class to another in a year. Two years: multiply the matrix by itself. Cumulative default rates rise with time, for good classes disproportionately.
4 :: What rating changes do to prices: downgrades move them, upgrades hardly; the market usually knew before. BBB− to BB+ is the most expensive step since many funds must sell.
8 :: Criticism: the issuer pays the agency; ratings were far too good for structured paper in 2007. Regulation therefore demands disclosure and banks must judge for themselves.
@@ score
When a million applications for cards arrive, nobody can read each one. A scorecard converts features into points and points into a probability of default.
1 :: Learn from old customers what distinguished good from bad ones. Assumption: the future resembles the past, and those rejected resemble those accepted (they don't quite).
2 :: Application score (new customer), behavioural score (existing), collection score (in arrears), credit bureau scores. Methods: expert, discriminant analysis, [[reg|logistic regression]], trees and [[ml|machine learning]].
3 :: Altman for companies: $Z=1.2X_1+1.4X_2+3.3X_3+0.6X_4+1.0X_5$, below 1.8 danger, above 3 calm. Logistic: $PD=\frac{1}{1+e^{-z}}$; $z=-3$ gives 4.7%.
4 :: Quality: ROC curve and area under it (0.5 = coin, 1 = perfect), accuracy ratio $=2\,AUC-1$, KS. Separation isn't calibration: a model can rank correctly and still show levels that are too low.
5 :: Overfitting, ageing (population changes), rejected applications missing in the data, discrimination by apparently neutral features.
7 :: The cut-off is a business decision: weigh the profit from a good customer against the loss from a bad one. If a default costs ten times what a good customer brings, accept only below about 9% default probability.
8 :: Rejected customers have a right to reasons in many countries: the model must be explainable. Check regularly, keep a challenger model.
@@ pd
How probable is default? Three sources answer: history of similar borrowers, the market price, and the structure of the balance sheet. They give different numbers, and there's a reason for it.
1 :: Hazard rate $\lambda$: probability of failing in the next moment, given survival so far. Survival: $Q(t)=e^{-\lambda t}$. With $\lambda=2\%$: after five years 90.5%.
2 :: Cumulative, marginal, conditional probability. Through the cycle or point in time. Real-world (P) for losses and capital, risk-neutral (Q) for prices.
3 :: From the spread: $\lambda\approx\frac{s}{1-R}$. 150 basis points and 40% recovery: 2.5% a year. For exact curves bootstrap from [[cds|CDS]] of different maturities.
4 :: Market-implied values are several times the historical ones: for good companies often ten times. The difference is a reward for the fact that defaults come together in bad times, and for poor saleability.
5 :: Low-default portfolios: zero defaults out of 200 doesn't mean PD = 0; with 95% confidence it may be as high as 1.5%. Recovery isn't constant: it falls when many default at once.
8 :: In reports always state horizon and world: "PD 2%" without "per year, real-world" is an incomplete sentence.
@@ spread
The spread is what a risky borrower pays more than a safe one. In it are hidden: expected loss, a premium for uncertainty, liquidity, taxes. It moves daily, long before any default.
1 :: Approximation: $s\approx PD\cdot LGD$ plus premium. Observed spreads for good companies are much larger than their historic losses: the *credit spread puzzle*.
2 :: Yield spread, Z-spread, OAS, asset swap spread, CDS spread. Difference CDS − bond spread = basis, theoretically zero.
3 :: Price of a risky one-year zero-coupon bond: $\frac{(1-PD)\cdot100+PD\cdot R\cdot100}{1+r}$, with risk-neutral PD. The credit valuation adjustment is the difference from the riskless price.
4 :: Term structure: normally rising; for borrowers in danger falling, since whoever survives the next year is out of the woods.
5 :: Spread risk = duration × change in spread. As changes are proportional to the level, DTS (duration × spread) measures better: a spread of 400 moves twice as much as one of 200.
8 :: What moves spreads: economy, stock market volatility, leverage, supply of new bonds, capital of dealers. A one-factor picture (the "mood") explains astonishingly much.
@@ merton
A company with debt is like a house with a mortgage: if the assets are worth more than the debt, the owners keep the difference; if not, they hand over the key. So equity is a call option on the company's assets.
1 :: Assets $V$, debt $D$ due at $T$. Equity: $\max(V-D,0)$. Lender: $\min(V,D)$ = riskless loan − put. From the stock price one can thus infer default probability.
2 :: Merton (default only at maturity), first-passage models (default when a barrier is touched), KMV (empirical), CreditGrades, reduced-form models as the alternative without a balance sheet.
3 :: $E=V N(d_1)-De^{-rT}N(d_2)$, probability of default $N(-d_2)$. As $V$ and $\sigma_V$ aren't visible, solve two equations: this and $\sigma_E E=N(d_1)\sigma_V V$.
4 :: Distance to default: $DD=\frac{V-DP}{\sigma_V V}$: how many standard deviations up to the default point. Assets 100, point 70, volatility 10%: 3. KMV translates it with a database into an expected default frequency.
5 :: Weaknesses: assets with continuous prices make short-term spreads practically zero; real balance sheets are complicated; share prices fluctuate too much.
7 :: Conflict of interest becomes visible: owners like volatility (option!), lenders don't. This is why covenants exist. Trade: shares against bonds of the same company.
8 :: Default point in KMV: short-term debt plus half of long-term debt, because long-term debt isn't due yet.
@@ cport
A single loan either pays or fails. In a portfolio the average is quite predictable; dangerous is the case in which many fail at once. What counts is the correlation.
1 :: Loss distribution: many small losses, few very large ones. Expected loss through price, up to a high quantile through capital, beyond it nothing helps.
2 :: Single-factor (Vasicek, the basis of Basel), CreditMetrics (migrations and prices), CreditRisk+ (insurance mathematics, only defaults), KMV, CreditPortfolioView (economy).
3 :: Conditional PD: $PD(z)=N\!\left(\frac{N^{-1}(PD)-\sqrt\rho\,z}{\sqrt{1-\rho}}\right)$. With PD 1%, $\rho=0.2$ and the bad year $z=-3.09$ (once in a thousand): 14.6%.
4 :: Loss at the quantile minus expected loss = [[ecap|economic capital]]. In the example: $(14.6\%-1\%)\cdot45\%=6.1\%$ of the loans.
5 :: Correlation can hardly be measured: defaults are rare. Concentration by name and industry isn't covered by the infinitely granular formula. More in [[copula]].
8 :: Contribution to risk: the same loan can be a blessing in one portfolio and a burden in another. Therefore: limits by group and industry, pricing by contribution.
@@ cexp
In a loan you know what is owed. In a derivative nobody knows: the value fluctuates and can become positive for either side. Only when it's positive for me do I lose something if the partner fails.
1 :: Current exposure $=\max(V,0)$. Potential exposure: what it could become. Two-sided: tomorrow I may owe the partner.
2 :: Expected exposure EE, potential future exposure PFE (quantile), EPE (average over time), effective EPE (never falling), expected negative exposure. Settlement risk as an extreme case: the whole amount for a few hours.
3 :: Simulate risk factors, value the contracts at each date, net, subtract collateral, take averages and quantiles. Rule for a normal value with mean 0: $EE=0.4\,\sigma\sqrt t$.
5 :: Profiles: interest rate swap: hump in the middle (uncertainty grows, remaining payments shrink). Currency swap: rises to the end because of the principal. Option bought: rises. CDS: jumps.
6 :: Limits on PFE per partner, netting, margin, clearing, break clauses: see [[cnet]].
8 :: Regulation: SA-CCR for capital: $EAD=1.4\cdot(RC+PFE)$. Before 2017 a simple surcharge by notional applied, which ignored margin.
@@ cnet
Two banks have a thousand contracts with each other. If one fails, do all count individually or only the balance? This legal question decides about billions.
1 :: Netting means setting claims against each other. An administrator in a bankruptcy would like to keep the good contracts and leave you the bad ones; a netting agreement recognised by law prevents this "cherry-picking". Margin then covers what's left of the balance.
2 :: Payment netting (same day, same currency), close-out netting (all contracts combined after default), multilateral (through a clearing house). ISDA agreement and credit support annex set the rules.
4 :: Without netting +10 and −8 gives exposure 10, with netting 2. Benefit for $n$ uncorrelated equal contracts: exposure falls to $\frac{1}{\sqrt n}$.
6 :: Variation margin covers what's happened, initial margin what can still happen during the margin period of risk (10 days bilateral, 5 cleared). Threshold and minimum transfer amount leave gaps.
8 :: Since 2016 margin has been compulsory in stages between large users also for uncleared contracts. Side effect: credit risk becomes liquidity risk, since margin must be there today. See [[lstress]].
@@ cva
The value of a contract with a shaky partner is lower than with a safe one. The difference is CVA. In the crisis of 2008 two thirds of the losses from counterparty risk were not defaults but changes of CVA.
1 :: CVA = expected loss from the partner's default, today's value. DVA = the same from their perspective: my own possible default, which is a benefit to me (strange but logical).
2 :: The family XVA: CVA, DVA, FVA (funding of margin), KVA (capital), MVA (initial margin). Unilateral or bilateral.
3 :: $CVA\approx LGD\sum_i EE(t_i)\cdot PD(t_{i-1},t_i)\cdot DF(t_i)$. As a spread: roughly EPE × credit spread. With EPE 3% and spread 200: 6 basis points a year.
4 :: The credit part uses market-implied probabilities, not historical ones: it's a price. Marginal CVA: what does one new contract add, given netting?
5 :: Wrong-way risk: exposure rises exactly when the partner gets weaker, e.g. a put on the partner's own share, or an oil producer's currency against its state. Right-way: the opposite.
6 :: Hedge with [[cds|CDS]] for the spread and with the underlying for exposure; a CVA desk takes on the risk centrally and charges traders. Capital requirement for CVA in Basel III.
8 :: Paradox DVA: if my own credit gets worse, a profit appears. Therefore it doesn't count for regulatory capital.
@@ country
Even an excellent company can become unable to pay if the place in which it sits stops exchanging money, seizes assets or goes to war. And the state itself is a borrower which no court can force.
1 :: Country risk is the whole: politics, law, economy, transfer. Sovereign risk is part of it: will the state pay its own debt? Ability and *willingness* are two questions.
2 :: Default in foreign currency (cannot be printed) or domestic. Forms: missed payment, forced exchange, extension. Private side: transfer and convertibility risk, expropriation.
3 :: Equity premium for a country: mature market premium + default spread × $\frac{\sigma_{shares}}{\sigma_{bonds}}$. 5% + 3% × 1.4 = 9.2%. Attribute by where the company *earns*, not where it's listed.
4 :: Indicators: debt ÷ GDP, foreign currency share, reserves ÷ imports and short-term debt, balance of payments, growth, inflation, institutions, history of default.
5 :: Consequences: lost access to markets, banking crisis (since banks hold state bonds), slump, political upheaval. State and banks can pull each other down.
6 :: Limits per country, political risk insurance, local partners and financing, collateral outside the country, sovereign CDS.
7 :: Emerging market bonds: in hard currency (credit risk) or local currency (currency and inflation). High average returns with rare deep falls.
8 :: Ratings react late; spreads early and exaggerated. Read both, plus the calendar: elections, large maturities, negotiations with the Monetary Fund.
@@ ctrans
A bank would like to keep the customer but not the whole risk. It can have others guarantee, insure, buy or share. Each way transfers something different and leaves something behind.
1 :: Reasons: concentration, capital, financing, return. Condition: the risk really has to go, otherwise neither accountant nor regulator recognises it.
2 :: Guarantee and credit insurance, sale and syndication, [[cds|CDS]], credit-linked note, total return swap, [[abs|securitisation]] true sale or synthetic, netting, collateral, put options.
5 :: What remains: counterparty risk of the protection seller, basis (different maturity or definition of default), legal risk, loss of incentive to monitor.
6 :: Compare: does the protection cover the default only or also a fall in value? Is it funded (money already there) or not? For how long? A synthetic deal keeps the loans on the books and the customer knows nothing.
7 :: For banks: relief of capital, more business with the same equity. For investors: access to credit risk with choice of tranche.
8 :: Systemic lesson: risk spread to many is good; risk spread to nobody knows whom isn't.
@@ distress
A company in distress is worth more alive than dead, often, but not always. Restructuring is negotiation over who gives up how much so that what's left can continue.
1 :: Distinguish illiquid (no money today) from insolvent (debts exceed assets). First help is time, second only a cut in debt or liquidation.
2 :: Out of court: extension, exchange offer, debt-to-equity swap, distressed exchange. In court: reorganisation (Chapter 11 in America) or liquidation (Chapter 7). Fresh money in the proceedings ranks first (DIP loan).
3 :: Recovery waterfall: enterprise value 600, secured 400, senior unsecured 300, subordinated 200: 400 / 200 / 0. The class at which value runs out is the *fulcrum*: it receives the new shares.
4 :: Recovery on average: secured loans 70–80%, unsecured bonds about 40%, subordinated below 30%; clearly lower in recessions. Costs of bankruptcy take several per cent of value.
5 :: Early signs: covenants breached, credit lines fully drawn, suppliers demand prepayment, auditors and finance director leave, spread above 1,000 basis points.
6 :: For lenders: act early, demand information, additional collateral, a waiver in exchange for a fee, reduce limits. The strongest position belongs to whoever can block an agreement.
7 :: Distressed investors buy debt at 30 to 60 and take part actively (control) or passively. Return high, but uneven and in waves after recessions; see [[hfevent]].
8 :: Read the documents before the figures: ranking, collateral, guarantees of subsidiaries, transfer of assets out of lenders' reach ("priming", "drop-down").
`);
