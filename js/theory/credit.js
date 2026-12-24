/* Hitelkockázat: alapfogalmak, minősítés, elemzés, modellek, CDS, partnerkockázat, országkockázat, banki hitelezés. */
KT.theory('credit', {
  sym: [
    ['PD', 'Probability of default', 'Probability that the borrower fails to meet its obligations within a period, usually one year.'],
    ['LGD', 'Loss given default', 'Share of the exposure that is lost when default happens: 1 minus the recovery rate.'],
    ['EAD', 'Exposure at default', 'Amount owed at the moment of default, including drawn credit lines and interest.'],
    ['EL', 'Expected loss', 'Average loss over many comparable loans: PD times LGD times EAD.'],
    ['UL', 'Unexpected loss', 'Standard deviation of the loss around its average.'],
    ['RR', 'Recovery rate', 'Share of the exposure that is recovered after default.'],
    ['\\lambda', 'Hazard rate (default intensity)', 'Rate of default per year, given survival until now.'],
    ['\\rho', 'Correlation', 'Correlation between assets or defaults of two borrowers.'],
    ['V', 'Value of the assets', 'Market value of everything the company owns.'],
    ['D', 'Face value of the debt', 'Amount the company has to repay at maturity.'],
    ['E', 'Value of the equity', 'Market value of all shares.'],
  ],
  mods: {
    basics: {
      t: 'Credit risk from the ground up', d: 'what can go wrong, PD, LGD, EAD, expected and unexpected loss, credit spread',
      x: String.raw`
**Credit** comes from the Latin *credere*, to believe. The lender believes that money will come back later. **Credit risk** is the possibility of a loss because this belief turns out to be wrong.

## Kinds of credit risk
Default risk :: The borrower does not pay on time or in full. What counts as default is defined in the contract or by the regulator: 90 days past due, bankruptcy, a forced exchange into worse bonds (**distressed exchange**), or the bank's judgement that full repayment is unlikely.
Migration (downgrade) risk :: The borrower still pays, but its rating falls, and so does the price of its bonds.
Spread risk :: The market demands a higher premium for the same rating. Prices fall although nothing has happened to the company.
Recovery risk :: The loss after a default is larger than assumed, because collateral has lost value.
Concentration risk :: Too much with one borrower, one industry, one region.
Counterparty risk :: The partner of a derivative defaults while the contract has a positive value for us. The amount at risk is itself random.
Settlement risk :: One side has delivered, the other fails before paying (**Herstatt risk**, after a bank closed in 1974 between payments in marks and in dollars).
Sovereign and country risk :: A state does not pay, or prevents its residents from paying abroad.

## The three building blocks
$$EL=PD\cdot LGD\cdot EAD$$
**PD** depends on the *borrower*: earnings, debt, industry, economy. **LGD** depends on the *contract*: collateral, rank, legal system. **EAD** depends on the *product*: for a loan with instalments it falls over time; for a credit line it rises just before default, because a company in trouble draws everything it can. That is why an undrawn commitment counts partially: $EAD=\text{drawn}+\text{undrawn}\cdot LEQ$, where LEQ is the share expected to be drawn.

!! Example
A credit line of 5 million, 3 drawn, 60% of the rest expected to be drawn before default; PD 1%, recovery rate 60%.
1. $EAD=3+0.6\cdot2=4.2$ million.
2. $LGD=1-0.6=40\%$.
3. $EL=0.01\cdot0.4\cdot4.2=0.0168$ million, that is 16,800 per year.
!!

## Expected loss is a cost, unexpected loss is the risk
Among 1,000 loans with a PD of 1%, about ten defaults per year are normal. A sensible lender builds this into the interest rate, as an insurance company does into its premium. The danger is a year with forty defaults. **Unexpected loss** measures this deviation; for a single loan
$$UL=EAD\cdot\sqrt{PD\cdot\sigma_{LGD}^2+LGD^2\cdot PD\,(1-PD)}$$
With EAD of 1 million, PD 1%, LGD 40% and a standard deviation of LGD of 20%: EL is 4,000, UL 44,500, eleven times as large. In a portfolio expected losses add up; unexpected ones do not, as long as borrowers do not fail together. For equal loans, $UL_P=\sqrt{\sum_i\sum_j\rho_{ij}UL_iUL_j}$.

Expected losses are covered by the margin and by **provisions**, unexpected ones by **capital**, and beyond this the bank fails.

## What does the credit spread contain?
A risky bond must pay more than a government bond. In a rough approximation
$$\text{spread}\approx PD\cdot LGD$$
In reality spreads are several times larger than historical losses. The rest is: a reward for risk that cannot be diversified, since defaults cluster in recessions, when investors need money most; a reward for poor **liquidity**; differences in taxation; and the skewed distribution: one can gain a little and lose everything. This gap is known as the **credit spread puzzle**.

A PD calculated from prices (**risk-neutral**) is therefore larger than one from historical statistics (**real-world**). For pricing one uses the first, for estimating how many loans will fail the second.

## Cumulative, marginal and conditional default probability
Cumulative :: Probability of default up to year $n$.
Survival :: One minus the cumulative probability.
Marginal (unconditional) :: Probability, seen from today, of default *in* year $n$: difference of two cumulative ones.
Conditional (hazard) :: Probability of default in year $n$ for a borrower that has survived until then: marginal probability divided by survival at the start.

!! Example
Cumulative PDs: 2%, 5%, 9%. Marginal in year 3: $9-5=4\%$. Conditional: $4/95=4.21\%$.
!!

For borrowers with good ratings, conditional probabilities usually rise with time (they can only get worse), for those with bad ones they fall (whoever survives the critical years has recovered).

## What the lender can do
1. **Avoid:** do not grant, or limit the amount.
2. **Price:** charge a margin for EL, cost of capital, operating costs and profit.
3. **Mitigate:** collateral, guarantees, covenants, netting, shorter terms.
4. **Transfer:** sell the loan, syndicate it, securitise it, buy protection.
5. **Diversify:** many small loans in different industries.
6. **Hold capital** for the rest.
` },
    ratings: {
      t: 'Credit ratings', d: 'scales, how agencies work, internal ratings, transition matrices, point-in-time and through-the-cycle',
      x: String.raw`
A **rating** is an opinion, compressed to a few letters, on how likely an issuer is to pay fully and on time. It is not a recommendation to buy and no statement about price or liquidity.

## The scales
| | S&P, Fitch | Moody's | Meaning |
|---|---|---|---|
| Investment grade | AAA | Aaa | extremely strong |
| | AA | Aa | very strong |
| | A | A | strong, somewhat sensitive to the economy |
| | BBB | Baa | adequate |
| Speculative grade (high yield) | BB | Ba | uncertain in bad times |
| | B | B | vulnerable, still paying |
| | CCC, CC, C | Caa, Ca, C | default likely |
| | D | – | in default |

Finer steps use + and − (or 1, 2, 3). The line between BBB− and BB+ is important because many investors may not hold anything below it. A company that slips across it is a **fallen angel**; its bonds are sold under pressure and often fall too far. The way up makes a **rising star**.

Issuer and issue rating :: The first refers to the company as a whole (usually to its senior unsecured debt), the second to a single bond. The difference is called **notching**: subordinated bonds are one or two steps lower, well-secured ones higher. The weaker the issuer, the more notching matters, because recovery then becomes important.
Structural subordination :: The debt of a holding company is served only from what the subsidiaries pass on, after they have paid their own creditors.
Outlook and watch list :: The probable direction in the medium term (positive, stable, negative) and an imminent review.

## How does an agency proceed?
1. The issuer applies (and pays: **issuer-pays model**, a conflict of interest).
2. Analysts study industry, competition, accounts, plans, management.
3. A committee votes; the company sees the result and may correct factual errors.
4. Publication, then permanent monitoring.

Agencies distinguish **business risk** (industry, position, country) from **financial risk** (leverage, cash flow, flexibility).

## How good are they?
Over many years the order is right: default rates rise with every step down. Typical magnitudes for ten-year cumulative default rates: AAA about 1%, BBB 3 to 4%, BB 12 to 15%, B about a quarter, CCC about half. Weaknesses: ratings react late, because stability is desired; they were far too good for structured products before 2007; different agencies may disagree; and the same letter means different things for companies, municipalities and securitisations. Market prices usually react before the rating does.

## Through the cycle or point in time?
Through the cycle (TTC) :: Judges the borrower over a whole business cycle. Stable, changes rarely, usual for agencies. Good for long-term decisions and stable capital requirements.
Point in time (PIT) :: Judges the present situation. Changes with the economy, like models based on share prices. Good for pricing and provisions. If capital requirements depend on it, banks lend less precisely in a recession (**procyclicality**).

## Internal ratings of banks
Banks rate thousands of borrowers that no agency knows. Three methods: **expert** (template with weighted questions on earnings, capital, liquidity, management), **statistical** (scoring model), and **market-based** (share price, Merton model); usually a mixture. A good system separates *borrower rating* (PD) from *facility rating* (LGD), has enough classes without concentration in a single one, is **calibrated** (predicted default rates occur) and **discriminates** (bad borrowers get bad ratings), and is validated by people who did not build it.

## Transition matrices
They state how likely it is that a borrower will be in another class after one year.
| From ↓ to → | Good | Weak | Default |
|---|---|---|---|
| Good | 90% | 8% | 2% |
| Weak | 10% | 80% | 10% |
| Default | 0 | 0 | 100% |

!! Example: two years
Multiply the matrix by itself. A good borrower is in default after two years with probability $0.90\cdot0.02+0.08\cdot0.10+0.02\cdot1=4.6\%$: it fails at once in the second year, was weak in between, or had already failed. More than twice 2%, because one can first slip and then fall.
!!

This assumes the **Markov property**: only today's class counts, not the past. In reality there is **momentum**: whoever has just been downgraded is more likely to be downgraded again. Matrices also depend on the economic cycle.

## Recovery
Recovery depends on rank and collateral: senior secured loans about 60 to 80%, senior unsecured bonds 35 to 50%, subordinated ones 20 to 35% on average. The distribution is wide and often has two humps: much or almost nothing. When many companies default, recovery is lower too: PD and LGD rise together, and that makes crises expensive.
` },
    analysis: {
      t: 'Analysing a borrower', d: 'the four Cs, ratios, companies, banks and states, covenants, priority of claims',
      x: String.raw`
Share analysts ask how much a company can grow. Credit analysts ask how badly things can go before the interest is no longer paid. A lender does not take part in success, so attention is on the lower side.

## The Cs of credit
Capacity :: Can the borrower pay from its business? Industry structure (competition, barriers to entry), the company's position, cash flow and debt.
Collateral :: What is it worth if things go wrong? More important for weak borrowers. Intangible assets and goodwill are worth little in a liquidation.
Covenants :: What is allowed under the contract? **Affirmative**: provide reports, pay taxes, maintain insurance. **Negative**: limits on debt, dividends, sales of assets.
Character :: Has the management kept its word to lenders? Earlier defaults, aggressive accounting, dividends financed by debt.
Often added: **capital** (own money at stake) and **conditions** (interest rates, economy).

## Ratios for companies
| Question | Ratio | Good if |
|---|---|---|
| How profitable? | EBITDA margin, EBIT margin, return on capital | high and stable |
| How indebted? | debt/EBITDA, debt/capital, net debt/EBITDA | low |
| Can interest be paid? | EBIT/interest, EBITDA/interest | high |
| Can debt be repaid? | funds from operations (FFO)/debt, retained cash flow/debt, free cash flow after dividends/debt | high |
| Will the money be there on time? | current ratio, cash plus credit lines against maturities of 12 months | sufficient |

EBITDA is popular but treacherous: it ignores investments, taxes and working capital. Adjustments: add leases and pension deficits to debt, remove one-off items, examine **off-balance-sheet** obligations.

!! Example: two companies
| | A | B |
|---|---|---|
| EBITDA | 500 | 500 |
| Depreciation | 100 | 250 |
| Interest | 50 | 120 |
| Debt | 1,000 | 2,000 |
| Free cash flow | 220 | 20 |

Debt/EBITDA: 2.0 and 4.0. EBIT/interest: $400/50=8.0$ and $250/120=2.1$. Free cash flow/debt: 22% and 1%. Both earn the same EBITDA, but B's machines wear out and its interest eats up the rest: A is perhaps an A credit, B a B credit.
!!

## High yield: other priorities
For issuers below investment grade the analyst asks above all: where does the money come from in the next two years? (Cash, operating cash flow, undrawn bank lines, sales of assets, new equity.) How is the debt divided between bank loans and bonds? Many bank loans that are secured mean little is left for bondholders. **Maintenance covenants** are tested every quarter, **incurrence covenants** only when the company wants to do something, such as raise new debt. **Covenant-lite** loans have only the second kind: problems are noticed later.

## The order in a bankruptcy
Secured (first lien, second lien) → senior unsecured → subordinated → shareholders. Creditors of one class are treated equally (**pari passu**). The rule of **absolute priority** says that a lower class receives something only if the higher ones have been fully satisfied. In negotiated reorganisations it is often broken, because time costs money and everybody has a veto. Two ways: **reorganisation** (the company carries on, debts are cut or converted into shares; in the USA Chapter 11) and **liquidation** (everything is sold; Chapter 7).

## Banks as borrowers
Here the usual ratios fail, since debt is the raw material. One uses **CAMELS**: Capital adequacy, Asset quality, Management, Earnings, Liquidity, Sensitivity to market risk. In addition: is there likely to be help from the state or the parent?

## States as borrowers
Two questions: **ability** and **willingness** to pay, because a state can hardly be forced.
- *Institutions*: rule of law, stability, record of payment.
- *Economy*: income per head, growth, breadth.
- *Public finances*: debt/GDP, interest/revenue, deficit.
- *External position*: currency reserves, current account, foreign debt.
- *Monetary flexibility*: independent central bank, own currency, does the world hold it as a reserve?

Debt in the own currency is easier to serve than debt in a foreign one, so its rating is often higher. **Debt sustainability**: the ratio of debt to GDP rises if the interest rate exceeds growth, unless the budget without interest shows a surplus: $\Delta d\approx(i-g)\,d-\text{primary surplus}$.

**Regions and municipalities:** general obligation bonds depend on tax power, revenue bonds on the income of a project. The measure for the latter is the **debt service coverage ratio** = net income of the project ÷ debt service.

## From judgement to price
The spread of a bond is compared with that of similar issuers (sector, rating, maturity). If a bond pays 180 and its peers 150, either the market sees something that the rating does not show, or the bond is cheap. The effect of a change in the spread on the price: $\%\Delta P\approx-\text{spread duration}\cdot\Delta s+\tfrac12\,Conv\cdot(\Delta s)^2$.
` },
    corporate: {
      t: 'Corporate bonds: kinds, retirement, default and return', d: 'mortgage bonds to debentures, high yield, ways to redeem, default rates',
      x: String.raw`
## The people behind the contract
The **indenture** is the contract between issuer and bondholders. It is too long for individual investors, and nobody of them could watch over it alone. For this reason there is a **trustee**, usually a bank, that authenticates the bonds, checks the covenants and acts for all after a default. The trustee is paid by the issuer, and does no more than the contract demands: it does not warn of a mere worsening of credit.

## Kinds by interest
Straight-coupon bonds, floating-rate bonds, zero-coupon bonds (the investor has no reinvestment risk; in a bankruptcy only the amount accrued so far can be claimed), **participating bonds** (extra interest if profits are high) and **income bonds** (interest only if the company earns it).

## Kinds by security
Mortgage bond :: Secured by land and buildings. Under an **after-acquired clause** later purchases are included.
Collateral trust bond :: Secured by securities the company holds, usually shares of subsidiaries.
Equipment trust certificate :: Used for aircraft and railway carriages. A trustee owns the equipment and leases it to the company; it can simply be taken back. Therefore very safe.
Debenture :: Unsecured; a claim on the general assets. Often protected by a **negative pledge**.
Subordinated debenture :: Unsecured and behind the other creditors.
Convertible, exchangeable :: Exchange into shares of the issuer or of another company.
Guaranteed bond :: Another company, usually the parent, vouches for it. Only as good as the guarantor.

## How a bond is retired before maturity
Call :: At fixed prices according to a schedule. A **refunding restriction** forbids doing it with cheaper borrowed money.
Make-whole call :: Price = present value of the remaining payments at the government yield plus a small spread. Hardly a disadvantage to the investor.
Sinking fund :: A part is retired each year, by lot or by purchase in the market, whichever is cheaper for the issuer.
Maintenance and replacement fund, sale of assets :: Cash from sold property has to be used for redemption.
Tender offer :: The issuer offers to buy at a certain price, fixed or tied to a yield.

## High-yield bonds
Below BBB−. Three origins: young companies that never had a rating history, fallen angels, and **leveraged buyouts** with a great deal of debt. Structures that spare cash: deferred interest, step-up, payment in kind. **Clawback**: a part may be called with the proceeds of a share issue.

## Event risk
A sudden change that no ratio foretold: a takeover financed with debt, a catastrophe, a lawsuit. The classic case is RJR Nabisco in 1988: on the day of the buyout announcement its solid bonds lost about a fifth of their value. Since then many contracts have a **change of control put** at 101.

## Measuring defaults
Issuer default rate :: Number of issuers in default ÷ number of issuers at the start. Every company counts equally.
Dollar default rate :: Volume in default ÷ volume outstanding. Large companies count more.
Cumulative and annual :: An annual average of 4% over ten years does not mean that 40% fail, because fewer remain each year.

$$\text{expected loss rate}=\text{default rate}\cdot(1-\text{recovery rate})$$

!! Example: what does a high-yield bond really earn?
Yield 8.5%, government bond 4.0%, default rate 4% per year, recovery 40%. Expected loss: $4\%\cdot0.6=2.4\%$. Expected return about $8.5-2.4=6.1\%$, thus 2.1 percentage points more than the government bond, not the 4.5 of the spread. This remainder pays for the risk that losses come together, and for poor liquidity.
!!

## Return components
Return = risk-free return + spread − losses from defaults ± change of spread. **Credit spread risk** exists without any default: a bond with a spread duration of 6 loses 6% if spreads widen by 100 basis points. For investment-grade bonds this dominates, for high-yield bonds default risk does. **Spread duration** and **duration times spread (DTS)** are the measures: spreads tend to move in proportion to their level, so a bond at 400 fluctuates about twice as much as one at 200.
` },
    scoring: {
      t: 'Scoring models and how to test them', d: 'Z-score, logistic regression, scorecards, ROC and accuracy ratio, risk-based pricing',
      x: String.raw`
When thousands of decisions are to be made, one does not want to study each borrower for a day. A **scoring model** turns data into a number that sorts borrowers from good to bad.

## From judgement to statistics
Expert system :: Experienced people assign points to criteria. Understandable, works without data, but inconsistent and hard to validate.
Linear discriminant analysis :: Finds the combination of ratios that separates failed from surviving companies as well as possible. Altman's **Z-score** (1968): $Z=1.2X_1+1.4X_2+3.3X_3+0.6X_4+1.0X_5$ with working capital, retained earnings, EBIT, market value of equity relative to debt, and sales, each (except $X_4$) relative to total assets. Above about 3 safe, below 1.8 in danger, in between grey.
Logistic regression :: Gives a probability directly and is the standard today: $PD=\frac{1}{1+e^{-(b_0+b_1x_1+\dots)}}$. The logarithm of the odds is linear in the data.
Hazard (survival) models :: Predict not only whether but also when.
Machine learning :: Decision trees, random forests, boosting, neural networks. Often more accurate for large data, harder to explain. That is a legal problem, because a rejected person may demand a reason.

!! Example: logistic score
$b_0=-4$, debt/income ratio with coefficient 3, late payments with coefficient 0.8. A person with ratio 0.5 and one late payment: $-4+1.5+0.8=-1.7$. $PD=\frac{1}{1+e^{1.7}}=15.4\%$. Without the late payment: $\frac1{1+e^{2.5}}=7.6\%$. One late payment doubles the risk.
!!

## The scorecard in retail banking
Each characteristic (age of the account, use of credit lines, late payments, income) is divided into classes, and every class gets points. The total is compared with a **cut-off**.
Credit bureau score :: General, bought from an agency; for example the FICO score from 300 to 850.
Pooled model :: Built from data of several banks.
Custom model :: Built from the bank's own customers.
Application score, behavioural score, collection score :: At the start; during the relationship; after payments have stopped.

Where to set the cut-off is an economic question: a higher one means fewer losses *and* fewer good customers. The best point is where the expected profit of the last accepted customer is zero.

## Two kinds of error
| | Becomes a defaulter | Remains good |
|---|---|---|
| Accepted | **type I error**: loss of principal | correct |
| Rejected | correct | **type II error**: lost business |

A type I error usually costs many times more.

## How well does the model discriminate?
**ROC curve:** for every possible cut-off plot the hit rate (share of defaulters recognised) against the false alarm rate (share of good ones wrongly rejected). The area under it (**AUC**) is 0.5 for a coin toss and 1 for perfection. It equals the probability that a random defaulter has a worse score than a random good customer.
**CAP curve and accuracy ratio (AR, Gini):** sort all borrowers from worst to best, and plot the share of defaulters captured. $AR=2\cdot AUC-1$. An AUC of 0.80 gives an AR of 0.60, a good value in retail lending.
**Kolmogorov–Smirnov:** largest distance between the distributions of good and bad ones.

Discrimination is not enough: a model may sort correctly and still predict half the true number of defaults. **Calibration** compares predicted with actual default rates by class (binomial test, Hosmer–Lemeshow). And **stability**: does it still work on other customers, in another year?

## Typical traps
- **Selection bias:** for rejected customers one never learns what would have happened. Remedy: *reject inference*, or granting a few loans at random.
- Few defaults in the data: with 20 defaults in 10,000 loans, "nobody fails" is right 99.8% of the time and useless.
- Data from good years.
- Discrimination by forbidden characteristics, also indirectly via the postal code.

## Risk-based pricing
$$\text{rate}=\text{funding}+PD\cdot LGD+\text{operating costs}+\text{cost of capital}$$
Customers with better scores pay less. Without it, only bad customers would accept a uniform rate (**adverse selection**). Retail portfolios consist of many small loans, so losses can be predicted well, except when a common cause such as unemployment or falling house prices hits everyone at the same time.
` },
    merton: {
      t: 'Structural models: Merton and KMV', d: 'equity as a call on the assets, default probability, spread, distance to default, extensions',
      x: String.raw`
Robert Merton had the idea in 1974: a company defaults when its assets are worth less than its debt. Then shares and debt are **options** on the assets, and option pricing yields the credit risk.

## The idea
A company has assets $V$ and a single debt: a zero-coupon bond with face value $D$, due at $T$.
| At time $T$ | $V_T\ge D$ | $V_T\lt D$ |
|---|---|---|
| Lenders receive | $D$ | $V_T$ |
| Shareholders receive | $V_T-D$ | 0 |

- **Shares** = call on the assets with exercise price $D$: $E_T=\max(V_T-D,0)$.
- **Debt** = riskless bond minus a put on the assets: $D-\max(D-V_T,0)$. The lender has sold insurance to the shareholders. The value of this put is the price of the credit risk.

## Formulas
$$E=V\,N(d_1)-De^{-rT}N(d_2),\qquad d_1=\frac{\ln(V/D)+(r+\sigma_V^2/2)T}{\sigma_V\sqrt T},\qquad d_2=d_1-\sigma_V\sqrt T$$
The value of the debt is $B=V-E$, the (risk-neutral) default probability $N(-d_2)$, and the spread
$$s=-\frac1T\ln\frac{B}{D}-r$$

!! Example
Assets 100, volatility 25%, debt 70 due in five years, rate 4%.
1. $d_1=1.275$, $d_2=0.716$.
2. Shares: 46.16. Debt: $100-46.16=53.84$. A riskless bond would be worth 57.31; the put is worth 3.47.
3. Yield of the debt: $\frac15\ln\frac{70}{53.84}=5.25\%$. Spread: 125 basis points.
4. Default probability over five years: $N(-0.716)=23.7\%$. Expected loss in the event of default: about 26% of the claim.
!!

## What follows from it
- The spread rises with leverage and with the volatility of the assets.
- **Conflict of interest:** shareholders own a call and like volatility; lenders have sold a put and hate it. In a company close to bankruptcy it is attractive to shareholders to gamble with the money of lenders (**asset substitution**). Covenants protect against this.
- With a longer time the spread of a healthy company rises, that of an over-indebted one falls: only time can save it.
- **Subordinated debt** lies in between: with little hope it behaves like shares (gains from more risk), in good times like senior debt.

## How to find the asset value, which nobody sees?
Share price and its volatility can be observed. Two equations for two unknowns:
$$E=VN(d_1)-De^{-rT}N(d_2),\qquad \sigma_E\,E=N(d_1)\,\sigma_V\,V$$
In the example the volatility of the shares would be 49%: twice that of the assets, because debt works as a lever.

## Distance to default: the KMV approach
In practice companies have short and long debts and do not default as soon as the assets fall below the total. Moody's KMV therefore:
1. Sets the **default point** at short-term debt plus half of the long-term debt.
2. Calculates the distance to default $DD=\frac{\text{expected asset value}-\text{default point}}{\text{asset value}\cdot\sigma_V}$: how many standard deviations separate the company from the abyss?
3. Looks up, in a large database, what share of companies with this distance really defaulted within a year: the **expected default frequency (EDF)**.

The third step replaces the normal distribution, which has far too thin tails. Example: assets 120, default point 80, volatility 15%: $DD=\frac{40}{18}=2.2$. The normal distribution would give 1.3%, the database may give 2%.

## Extensions
First-passage (Black–Cox) :: Default at any time, as soon as a barrier is touched, for example because covenants are breached. Higher probabilities.
Stochastic interest rates (Longstaff–Schwartz) :: Rates correlated with asset values.
Jumps (Zhou) :: Without them short-term spreads would be almost zero, since a smoothly moving value does not collapse in a week. Observed short-term spreads are clearly positive.
Endogenous default (Leland) :: Shareholders decide when it is no longer worthwhile to inject money.

## Strengths and weaknesses
| Strengths | Weaknesses |
|---|---|
| explains *why* default happens | only for listed companies |
| reacts immediately to share prices | nervous: also reacts to exaggerations of the market |
| connects shares, debt and options; basis for capital structure arbitrage | capital structure far too simple |
| common risk factors through asset correlation | spreads too small, especially for short terms and good companies |
` },
    intensity: {
      t: 'Reduced-form models: hazard rates', d: 'default as a random event, survival, bootstrapping from spreads, comparison with structural models',
      x: String.raw`
Reduced-form models do not ask why a company fails. They treat default like a radioactive decay: it comes as a surprise, and only its rate is modelled. In exchange they fit market prices exactly.

## Hazard rate and survival
Let $\lambda$ be the **hazard rate**: in a short time $dt$ a borrower that is still alive defaults with probability $\lambda\,dt$. With a constant rate:
$$\Pr(\text{survival to }t)=e^{-\lambda t},\qquad \Pr(\text{default by }t)=1-e^{-\lambda t}$$
Marginal probability between $t_1$ and $t_2$: $e^{-\lambda t_1}-e^{-\lambda t_2}$. Mean time to default: $1/\lambda$.

!! Example
$\lambda=2\%$. Survival for five years: $e^{-0.10}=90.48\%$. Default in the fifth year, seen from today: $e^{-0.08}-e^{-0.10}=1.83\%$. Given survival for four years: $1-e^{-0.02}=1.98\%$, the same every year. The process has no memory.
!!

If the rate depends on time, replace $\lambda t$ by $\int_0^t\lambda(s)\,ds$. If the rate is itself random (for example it follows a CIR process and depends on the economy), one speaks of a **doubly stochastic** or Cox process; survival is then an expected value and is calculated exactly like the price of a zero-coupon bond.

## The credit triangle
$$\lambda\approx\frac{s}{1-RR}$$
++ Why?
1. In each short interval the seller of protection receives $s\,dt$ and pays $(1-RR)$ with probability $\lambda\,dt$.
2. For a fair price both must be equal: $s=\lambda(1-RR)$.
++
Spread 120 basis points, recovery 40%: $\lambda=0.012/0.6=2.0\%$ per year.

## Discounting with default risk
Duffie and Singleton (1999): if the recovery is a fraction of the market value just before default, a risky bond can be priced like a riskless one with a higher rate:
$$P=E\left[e^{-\int_0^T(r+\lambda\,LGD)\,dt}\right]$$
So the spread is hazard rate times loss given default. This formula is the bridge to all interest rate models.

Assumptions about recovery: share of face value (usual for bonds and CDS), share of an equivalent riskless bond, share of the market value (mathematically convenient).

## Bootstrapping the curve
From CDS spreads of 1, 2, 3, 5, 7, 10 years one obtains hazard rates step by step:
1. From the one-year spread, the rate for the first year.
2. With this fixed, the two-year spread gives the rate between year one and two.
3. And so on. Between two dates the rate is constant.

A rising spread curve means rising hazard rates (good companies). An inverted curve is typical of a company in difficulty: danger is imminent, afterwards it is over. If the spread falls too steeply, a negative hazard rate results: an arbitrage, or an error in the data.

## Real-world and risk-neutral
Hazard rates from historical data are much lower than those from spreads. For a BBB company history perhaps gives 0.2% per year, the market 1.5%. In the difference are the reward for risk and for liquidity. **For valuing** use market rates, **for scenario analysis and capital** historical ones.

## Structural against reduced form
| | Structural (Merton) | Reduced form |
|---|---|---|
| Default | predictable, assets touch the debt | surprise |
| Information | balance sheet, share price | bond and CDS prices |
| Assumes | the analyst knows what management knows | the analyst knows what the market knows |
| Fit to market prices | poor | exact |
| Explanation | economic | none |
| Typical use | early warning, loans, capital structure | trading, CDS, CVA |

Both can be brought together: if the asset value is observed only imperfectly, a structural model looks like a reduced-form one from outside.
` },
    portfolio: {
      t: 'Credit portfolio models', d: 'default correlation, the single-factor (Vasicek) model, CreditMetrics, CreditRisk+, copulas, credit VaR',
      x: String.raw`
One default is misfortune, many at once are a catastrophe. A portfolio model answers: how large can the loss be in one year in 99.9% of cases?

## Why is the distribution so skewed?
Usually few borrowers default, sometimes very many. A normal distribution does not fit at all: the loss can never be smaller than zero, and the right tail is long.
!! Example: independent loans
100 loans with a PD of 2%. If they are independent, the number of defaults is binomial: probability of none 13.3%, of more than five 1.5%. With correlation *both* extremes become more likely: more years without any default and more with very many. The mean stays at two.
!!

## Default correlation
For two borrowers with probabilities $p_1,p_2$ and joint probability $p_{12}$:
$$\rho_D=\frac{p_{12}-p_1p_2}{\sqrt{p_1(1-p_1)\,p_2(1-p_2)}}$$
With $p_1=p_2=2\%$ and $\rho_D=0.3$: $p_{12}=0.0004+0.3\cdot0.0196=0.63\%$, sixteen times the 0.04% of independence. It is hard to estimate (joint defaults are rare), and for $n$ borrowers one would need $n(n-1)/2$ values. Therefore one models a common cause.

**Default correlation and asset correlation are different things.** An asset correlation of 20% with a PD of 1% gives a default correlation of only two to three percent.

## The single-factor model
Each borrower has a hidden variable ("health"):
$$a_i=\sqrt{\rho}\,m+\sqrt{1-\rho}\,\varepsilon_i$$
$m$ is the state of the economy, common to all, $\varepsilon_i$ the individual fate; both are standard normal. Borrower $i$ defaults if $a_i\lt N^{-1}(PD)$.

**Conditional on the economy** all are independent, with default probability
$$PD(m)=N\left(\frac{N^{-1}(PD)-\sqrt\rho\,m}{\sqrt{1-\rho}}\right)$$
In a very large, fine-grained portfolio the individual fates cancel out, and the default *rate* is simply this number. If the economy is at its worst 0.1% point:
$$WCDR=N\left(\frac{N^{-1}(PD)+\sqrt\rho\,N^{-1}(0.999)}{\sqrt{1-\rho}}\right)$$
This is Vasicek's formula, and at the same time the heart of the Basel IRB approach.

!! Example
PD 1%, correlation 15%. $N^{-1}(0.01)=-2.326$, $N^{-1}(0.999)=3.090$.
$WCDR=N\left(\frac{-2.326+0.3873\cdot3.090}{0.9220}\right)=N(-1.225)=11.0\%$.
With an LGD of 45%: worst loss 4.96%, expected 0.45%, capital $=4.51\%$ of the exposure.
| Correlation | 5% | 15% | 30% |
|---|---|---|---|
| Worst default rate (99.9%) | 4.7% | 11.0% | 22.4% |
!!

## Credit VaR
$$\text{Credit VaR}=\text{loss at the quantile}-\text{expected loss}$$
Horizon one year, level 99.9% or more. Expected loss is subtracted because margins and provisions cover it.

## Four industrial models
CreditMetrics (JP Morgan) :: Not only defaults but all rating changes. Thresholds for the normal variable are derived from the transition matrix, asset returns are simulated with correlation, and each bond is revalued in its new class. Result: distribution of the *value*.
CreditRisk+ (Credit Suisse) :: Only defaults, treated like insurance claims: the number is Poisson distributed, and the default rate itself varies (gamma distribution). No simulation needed, no rating changes.
KMV portfolio model :: Individual EDFs from share prices, correlations from a factor model of asset returns.
CreditPortfolioView (McKinsey) :: Default rates depend on macroeconomic data such as growth and unemployment.

With the same inputs they give similar results: differences come more from the parameters than from the models.

## Copulas
A **copula** joins arbitrary marginal distributions into a joint one.
1. For each borrower take the distribution of the time to default from its hazard rate.
2. Convert its quantile into a normal variable: $x_i=N^{-1}(F_i(t_i))$.
3. Assume that the $x_i$ are jointly normal with correlation $\rho$ (**Gaussian copula**).
4. Simulate, and transform back into default times.

Weakness: the Gaussian copula has no **tail dependence**. In the extreme, borrowers behave almost independently, while in real crises the opposite occurs. The Student-t copula has this property.

## Granularity and concentration
The formula above assumes infinitely many small loans. Real portfolios have large single exposures (**name concentration**) and industries (**sector concentration**). Measures: Herfindahl index $H=\sum w_i^2$, whose inverse is the effective number of loans; granularity adjustment; risk contributions. As the number of loans grows, individual risk disappears; the common one remains: with $\rho=0$ almost nothing remains, with $\rho=1$ diversification brings nothing.

## Who contributes how much?
**Marginal contribution** $\frac{\partial UL_P}{\partial UL_i}$, multiplied by $UL_i$, adds up to the total (Euler). A loan with a small own risk may contribute much, if it moves in step with the rest. That is why a limit on the single loan is not enough.
` },
    cds: {
      t: 'Credit default swaps', d: 'mechanics, credit events, valuation, upfront, indices, basis, strategies',
      x: String.raw`
## The contract
The **protection buyer** pays a premium (spread) on the notional every quarter. If a **credit event** happens to the **reference entity**, the **protection seller** compensates the loss, and payments stop.

Buying protection is *short credit*: one gains if the company weakens. Selling protection is *long credit*, similar to owning the bond without having paid for it.

Credit events :: Bankruptcy; failure to pay (after a grace period and above a minimum amount); restructuring (in Europe mostly included, in North America usually not); for states repudiation or moratorium. A committee (**Determinations Committee**) decides.
Reference obligation :: Determines the rank that is protected, usually senior unsecured. All bonds of the same or higher rank can be delivered.
Cheapest to deliver :: Since the buyer may choose, the cheapest bond will be delivered.
Settlement :: Today by **auction**: it sets one recovery price, and the seller pays notional × (1 − price). Formerly by physical delivery.

!! Example
Notional 10 million, premium 1%: 100,000 per year. After two and a half years default, auction price 35. The seller pays 6.5 million. The buyer has paid about 250,000 up to then (including the accrued premium).
!!

## Upfront payment
For easier trading the coupons are standardised: 1% for investment grade, 5% for high yield. The difference to the market spread is paid at the start:
$$\text{upfront}\approx(\text{spread}-\text{coupon})\cdot\text{duration of the CDS}$$
Market spread 1.8%, coupon 1%, duration 4.5: $0.8\%\cdot4.5=3.6\%$, paid by the protection *buyer*, who gets the protection too cheaply for the coupon. If the market spread is below the coupon, the seller pays. Quoted as a price: $100-3.6=96.4$.

## Valuation
**Premium leg** = present value of all premiums, each multiplied by the probability of survival, plus the accrued part in the event of default. **Protection leg** = present value of the compensation, multiplied by the probability of default in each period. The fair spread makes both equal.

!! Example: five years
Hazard rate 2%, recovery 40%, rate 3%, annual premiums, defaults in the middle of the year.
1. Premium leg per 1 of spread: $\sum e^{-0.05t}=4.314$, accrued part 0.044; together 4.358.
2. Protection leg: probability of default in year $t$ is $e^{-0.02(t-1)}-e^{-0.02t}$; multiplied by $e^{-0.03(t-0.5)}$ and by the loss of 0.6, summed over five years: 0.05308.
3. Fair spread: $0.05308/4.358=1.22\%$, close to the rule of thumb $2\%\cdot0.6=1.2\%$.
!!

**Value later:** (new spread − old spread) × duration × notional for the buyer. If the spread rises from 120 to 200 with a duration of 4, the buyer gains 3.2% of the notional. Two effects drive the value: a change in the probability of default, and the passage of time.

**What does recovery matter?** For the fair spread of a new contract hardly at all, if the hazard rate is calibrated with the same recovery assumption: both errors cancel. For old contracts and for digital CDS (fixed payment) it matters.

## Kinds
Single-name CDS :: One company or one state.
Index CDS :: CDX (North America) and iTraxx (Europe) with 125 equally weighted investment-grade names; a new **series** every six months. If one name defaults, 1/125 of the notional is settled, and the contract goes on with the rest. Most liquid instrument of the credit market.
Tranche :: Protection for a slice of the index losses.
Basket: first-to-default, nth-to-default :: Pays on the first (n-th) default. First-to-default is *cheaper* with high correlation, senior slices are *dearer*.
Loan CDS, forward CDS, CDS option :: On secured loans; starting later; the right to buy protection at a certain spread (disappears if the company defaults first).
Total return swap :: Transfers the whole return including interest rate risk, not only default.

## The CDS basis
$$\text{basis}=\text{CDS spread}-\text{bond spread}$$
Should be zero: bond plus protection is a riskless bond. **Negative basis trade**: buy the bond and protection, and keep the difference. It nevertheless differs from zero because of: funding costs (a bond needs cash, a CDS does not), cheapest-to-deliver option, counterparty risk of the seller, bond prices far from par, demand for protection. In 2008 the basis was at times worse than −200 basis points, because nobody had cash: "riskless" trades brought large losses.

## Strategies
- **Hedging** a loan without selling it (and without the customer noticing).
- **Long/short:** sell protection on the strong company, buy it on the weak one.
- **Curve trades:** buy ten-year and sell five-year protection if one expects the curve to steepen.
- **Index against single names:** buy the cheaper of the two.
- **Capital structure arbitrage:** if shares and CDS of the same company tell different stories.
- **Merger:** before a debt-financed buyout, buy protection and shares of the target.

## Dangers
The seller may fail precisely when the reference company does (**wrong-way risk**): AIG had sold protection on over 400 billion dollars without holding enough reserves for it. If lenders are fully insured, they have no more interest in a rescue (**empty creditor**).
` },
    exposure: {
      t: 'Counterparty risk: exposure and its mitigation', d: 'current and potential exposure, EE, EPE, PFE, netting, collateral, profile of each product',
      x: String.raw`
A loan of 100 has an exposure of 100. A swap has an exposure of zero today, and of 8 or of nothing in two years, depending on interest rates. Counterparty risk differs from lending risk in two respects: the **amount is random**, and the risk is **bilateral**: either side can lose.

If the partner defaults and the contract is worth $V$ to us, we lose $\max(V,0)$ (minus recovery). If it is worth less than nothing, we still have to pay. So exposure is like an option: always the positive part only.

## Measures
Current exposure (replacement cost) :: $\max(V,0)$ today.
Expected future value :: Average of all values at a future date, positive and negative.
Expected exposure (EE) :: Average of the *positive* parts at a date.
Potential future exposure (PFE) :: High quantile, for example 95 or 99%: "it will hardly be more than this". Used for limits.
Maximum PFE :: Highest point of the PFE curve over time.
Expected positive exposure (EPE) :: Average of EE over time. Used for CVA and capital.
Effective EPE :: Like EPE, but EE is not allowed to fall, because expired contracts will probably be replaced. Regulatory measure.
Negative expected exposure (NEE) :: The same from the other side; basis for DVA.

For a normally distributed value with mean $\mu$ and standard deviation $\sigma$:
$$EE=\mu N(\mu/\sigma)+\sigma\,n(\mu/\sigma),\qquad PFE_\alpha=\mu+\sigma N^{-1}(\alpha)$$
With $\mu=0$ and $\sigma=10$: $EE=10\cdot0.3989=3.99$, $PFE_{95\%}=16.4$.

## The profile over time
Two forces: uncertainty grows with $\sqrt t$ (**diffusion**), and the remaining payments become fewer (**amortisation**).
| Product | Profile | Reason |
|---|---|---|
| Loan, bond | constant, 100% | principal at the end |
| Interest rate swap | hump, top after a quarter to a third of the life | $\sigma\sqrt t\,(T-t)$ |
| Forward, FX forward | rises until the end | everything is due then |
| Currency swap | rises until the end | exchange of principal dominates |
| Long option, premium paid at the start | rises | value can only be positive |
| CDS (bought protection) | rises, jumps when the spread rises | default of the reference |

For a swap with $\sigma\sqrt t\,(T-t)$ the maximum is at $t=T/3$.

## Mitigants
Netting :: Legally, all contracts are one: only the balance counts. $\max(\sum V_i,0)\le\sum\max(V_i,0)$. With $n$ contracts of equal risk and average correlation $\bar\rho$ the **netting factor** is $\frac{\sqrt{n+n(n-1)\bar\rho}}{n}$: for ten uncorrelated ones 32%.
Collateral (margin) :: Exposure falls to what can happen between the last successful margin call and the closing of the position: the **margin period of risk**, usually ten days.
Threshold :: Up to this amount no collateral is demanded. Raises the risk, lowers the effort.
Initial margin, independent amount :: Overcollateralisation at the start. Reduces the exposure almost to nothing.
Break clause, additional termination event :: Right to end the contract, e.g. after a downgrade. Rarely used in practice, because it offends the customer, and dangerous for the system if everyone does it at once.
Reset :: The value is paid out periodically and the contract set back to zero.
Compression :: Many offsetting contracts are replaced by a few.
Central clearing :: See the section on clearing.

!! Example: netting and margin
Three contracts with one partner: +12, −7, +3. Without netting: exposure 15. With netting: 8. With collateral and a threshold of 5: collateral 3, exposure 5. Under a CSA without a threshold, only the movement of the next ten days is left.
!!

## What collateral does not solve
It converts credit risk into **liquidity risk** (one has to deliver every day), **operational risk** (disputes, late calls), **legal risk** (does the court recognise the netting?), and **market risk** of the collateral itself, which is why haircuts exist. If received securities are used again (**rehypothecation**), they may be missing when the partner fails; this happened to clients of Lehman and MF Global.

## Simulating exposure
1. Choose risk factors (rates, currencies) and models for them.
2. Simulate thousands of paths up to the last maturity.
3. Revalue every contract on every path at every date.
4. Apply netting and collateral along each path.
5. From the distribution at each date take mean and quantiles.

Faster but rougher: percentage add-ons by product and maturity, or formulas as above.
` },
    cva: {
      t: 'CVA, DVA and the other valuation adjustments', d: 'pricing counterparty risk, formula, wrong-way risk, funding, capital, stress tests',
      x: String.raw`
Before 2007 derivatives were priced as if everybody always paid. During the crisis two thirds of the losses from counterparty risk came not from defaults, but from the fact that this risk was suddenly *priced*. The adjustment for it is the **credit valuation adjustment**.
$$\text{value}=\text{riskless value}-CVA$$

## The formula
$$CVA=LGD\sum_{i=1}^{n}EE(t_i)\cdot PD(t_{i-1},t_i)\cdot P(t_i)$$
How much is at stake on average, how probable is default in this period, what is the loss, and what is it worth today? $P(t)$ is the discount factor, PD the *risk-neutral* probability from CDS spreads.

!! Example: four years
Expected exposure 2.0, 3.0, 2.5, 1.2 million; hazard rate 2%, LGD 60%, rate 3%.
| Year | EE | PD | Discount factor | Product |
|---|---|---|---|---|
| 1 | 2.0 | 1.98% | 0.970 | 0.0384 |
| 2 | 3.0 | 1.94% | 0.942 | 0.0548 |
| 3 | 2.5 | 1.90% | 0.914 | 0.0435 |
| 4 | 1.2 | 1.86% | 0.887 | 0.0198 |

Sum 0.1566, times 0.6: **CVA = 94,000**. It is deducted from the value of the contract and passed on to the customer in the price.
!!

**As a running spread:** $CVA\approx EPE\cdot\text{CDS spread}$ per year. EPE 2.2 million and 1.2%: about 26,000 per year.

**Assumptions:** exposure and default are independent (no wrong-way risk), LGD is constant, and our own default is ignored.

## CVA depends on the portfolio
With netting, CVA is not additive. The price of a new contract is the **incremental CVA**: CVA with it minus CVA without. A contract that offsets existing ones has a negative incremental CVA and is worth more to this bank than to any other. **Marginal CVA** distributes the total across contracts.

## Wrong-way risk
Wrong-way risk :: Exposure grows when the counterparty weakens. General: a bank buys oil puts from an oil producer. Specific: a put on the shares of the partner itself, or protection on a company of the same group.
Right-way risk :: The opposite: an oil producer sells its production forward. When oil is cheap, it is in difficulty, but then the contract is worth something to it, not to us.

Models: correlate the hazard rate with the exposure, use exposure *conditional* on default, or simply multiply by a factor (the regulator's $\alpha=1.4$). Collateral helps little if the jump happens at the moment of default.

## DVA: our own default
**Debt valuation adjustment** is CVA seen from the other side: our own possible default is an advantage to us.
$$BCVA=CVA-DVA$$
Consequence: if our own credit worsens, we report a *gain*. Theoretically consistent (both parties agree on the price), practically awkward: one cannot realise this gain except by going bankrupt. Basel III does not recognise it as capital.

## The alphabet: xVA
| Name | Pays for |
|---|---|
| CVA | default of the counterparty |
| DVA | own default |
| FVA | funding of uncollateralised contracts: hedges require collateral, the customer provides none |
| ColVA | details of the collateral agreement (currency choice, interest) |
| MVA | funding of initial margin over the life |
| KVA | capital that has to be held during the life |

A **CVA desk** sells protection internally to the trading desks, collects the CVA and hedges it with CDS and with derivatives on rates and currencies.

## Stress tests for counterparty risk
Current exposure is stressed first: what does each partner owe us if shares fall by 20%? Problems of this simple view: it says nothing about the credit quality of the partner; results for different scenarios cannot be added; and wrong-way risk is missing. Better:
- **Stressed expected loss:** $\sum PD^*\cdot LGD^*\cdot EAD^*$ minus the normal one, treating counterparties like borrowers.
- **Stressed CVA:** revalue with stressed spreads *and* stressed exposures: loss in market value.

The two views must be kept apart: the first is a credit view (what will I lose?), the second a trading view (what will the market deduct?). Frequent errors: the delta approximation used in ordinary market risk stress tests fails for exposure, because it is an option; and the loan book and the derivatives with the same customer are not added.
` },
    country: {
      t: 'Country and sovereign risk', d: 'sources, why states default, measuring, country risk premium for equity',
      x: String.raw`
## Two different things
Country risk :: All the dangers of doing business in a country: politics, law, economy, currency. Affects companies and investors.
Sovereign risk :: The state does not repay its debt. A part of country risk.
Transfer (convertibility) risk :: A company could pay, but the state does not allow currency to leave the country. For this reason companies rarely have a better rating than their state (**sovereign ceiling**).

## Sources
Phase of development :: Young economies grow faster and collapse more violently; in crises investors flee them, even if they are not to blame.
Political risk :: Democracies change direction frequently but gently, autocracies seldom and abruptly. Also corruption, which acts like a tax, violence, and **expropriation**, which may come creepingly by special taxes.
Legal system :: Are contracts enforced, and how long does it take? Ownership that cannot be enforced within ten years is worth little.
Economic structure :: Dependence on one commodity or on one customer.

Composite indices (PRS, Euromoney, The Economist, World Bank) summarise these factors. They are useful for ranking, but their scales cannot be compared: 80 points in one are not twice as good as 40, and the weights are arbitrary.

## How do states default?
**In foreign currency:** they cannot print it. Most defaults of the past two centuries were of this type; Latin America alone supplied several waves, the last in the 1980s. **In their own currency:** also possible, surprisingly often. Three reasons: the currency was once tied to gold; the country shares a currency (Greece); or the government judges default to be less harmful than the hyperinflation that printing would bring.

A state is not liquidated. There is no court for it, and its assets abroad are few. It pays because default is expensive: loss of reputation and market access, damage to its own banks, which hold its bonds, a fall in output, unrest. A typical default ends in **restructuring**: longer terms, lower interest, a cut in principal (haircut), often with the International Monetary Fund as arbiter. **Collective action clauses** allow a majority of creditors to bind all.

## What determines the danger?
Debt/GDP (Japan stands with more than 200%, others fail at 50%), obligations for pensions and health, tax revenue and its stability, political will, support by others (euro area).

## Measures
Rating :: Agencies rate foreign and domestic currency separately. Slow, and criticised for herd behaviour and for being upwardly biased.
Default spread of bonds :: Yield of a dollar bond of the state minus that of a US government bond with the same maturity. Reacts at once, but also to liquidity.
CDS spread :: Pure price for default, comparable across countries; influenced by counterparty risk and thin trading.

## From sovereign risk to the cost of equity
An investor in shares in an emerging country demands more than in a mature one. Damodaran's approach:
$$CRP=\text{default spread}\cdot\frac{\sigma_{equity}}{\sigma_{bond}}$$
Shares fluctuate more than bonds, so the spread is scaled up.

!! Example
Default spread 3%, volatility of the share market 24%, of the government bond 16%: $CRP=3\%\cdot1.5=4.5\%$. With a mature market premium of 5%, the total equity premium is 9.5%. For a company with a beta of 1.2 and a risk-free rate of 4%: $4+1.2\cdot9.5=15.4\%$ if the country risk is scaled by beta, or $4+1.2\cdot5+4.5=14.5\%$ if it applies equally to all.
!!

What counts is **where a company does business**, not where it is registered: a Swiss group with half of its sales in Brazil carries Brazilian risk. The exposure can be weighted by sales, by production sites or by a regression on the country index ("lambda").

## Can it be diversified away?
Partly. If only one country is in trouble, a global portfolio hardly notices. But crises spread (**contagion**), through trade, through common creditors, and because investors withdraw from all similar countries. Correlations between emerging markets rise precisely then. Therefore a premium remains.
` },
    lending: {
      t: 'How a bank lends and manages credit risk', d: 'credit process, governance, limits, loan classification, provisions, prudential rules',
      x: String.raw`
## Who borrows, and how do the risks differ?
| Borrower | Decision based on | Typical danger |
|---|---|---|
| Private persons | score, income, collateral | common shock: unemployment, house prices |
| Small companies | owner and business together | weak data, dependence on one person |
| Large companies | rating, cash flow, market data | large single amounts |
| Financial institutions | CAMELS, support | confidence disappears overnight |
| States | ability and willingness | no enforcement |
| Projects, property | cash flow of the object only | revenue lower than planned |

Private loans are assessed by the thousand with statistics (**scoring**), company loans individually by analysts (**judgemental**).

## The process
1. **Application:** purpose, amount, term. The first question is not "what collateral?" but "from what will it be repaid?"
2. **Analysis:** accounts, industry, management, site visit; rating.
3. **Structure:** amount, term, collateral, covenants, price.
4. **Decision:** by a person or committee with the respective **authority**; the sales side must not decide alone (four eyes).
5. **Documentation and payment,** only when all conditions are fulfilled.
6. **Monitoring:** covenants, accounts, use of lines, news. Early warnings: late reports, overdrafts, changes of auditor.
7. **Workout:** extension, restructuring, sale or enforcement.

Primary source of repayment is the cash flow, secondary the collateral, tertiary a guarantee. A loan granted only because of its collateral is a bad loan.

## Governance
The board sets strategy and **risk appetite**; the policy states target customers, minimum standards, concentration limits, exceptions. Three lines: business units own the risk; credit risk management checks independently and approves; internal audit examines both. **Loan review** re-examines loans that have already been granted. Pay that rewards volume alone produces bad loans, three years later.

Principles of the Basel Committee: suitable environment, sound granting process, appropriate administration and monitoring, adequate controls, and supervision.

## Limits against concentration
To a single customer or group of connected customers (in Basel rules at most 25% of tier 1 capital), to industries, countries, products. Loans to insiders (directors, shareholders) must be made on market terms and approved separately.

## Classification of loans
Pass (standard) :: No doubt about repayment.
Special mention (watch) :: Weaknesses that could become a danger.
Substandard :: Clear weaknesses; loss possible. Usually from 90 days past due.
Doubtful :: Full repayment improbable.
Loss :: Practically worthless, is written off.

**Non-performing** is a loan that is 90 days past due, or for which full repayment is unlikely without the sale of collateral. **Forborne**: terms have been eased because of difficulties. Danger of **evergreening**: a new loan pays the interest of the old one, so that no loss has to be shown.

## Provisions: from incurred to expected loss
Until 2018 a loss was recorded only when it had *occurred* ("too little, too late"). **IFRS 9** demands expected losses:
| Stage | Condition | Provision | Interest on |
|---|---|---|---|
| 1 | no significant deterioration | losses expected from defaults in the next 12 months | gross amount |
| 2 | significant increase in risk | expected losses over the whole *lifetime* | gross amount |
| 3 | impaired | lifetime losses | net amount |

The US rule (**CECL**) demands lifetime losses from the first day for all loans.

!! Example
Loan 1,000,000, one-year PD 1%, lifetime PD 6%, LGD 40%. Stage 1: 4,000. After a move to stage 2: 24,000 (without discounting). The jump of 20,000 is charged to profit at once, before a single payment has been missed.
!!

## Pricing a loan
$$RAROC=\frac{\text{income}-\text{costs}-EL}{\text{economic capital}}$$
Income 2.5% of the loan, costs 1.0%, expected loss 0.4%, capital 8%: $1.1/8=13.75\%$ before tax. Above the cost of capital, so grant it.

## The analyst
An analyst of credit works for a bank, an investor, an agency or a regulator. The skills are the same: accounting, industry knowledge, law, statistics, and the courage to say no. Sources: annual reports, prospectuses, meetings, news, market prices. Good reports begin with the conclusion, state the main reasons and the main dangers, and say what would change the opinion.
` },
  },
});
