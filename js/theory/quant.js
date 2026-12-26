/* Kvantitatív módszerek: hozamok, időérték, valószínűség, eloszlások, becslés, próbák, regresszió, szimuláció. */
KT.theory('quant', {
  sym: [
    ['\\mu', 'Expected value (mean)', 'Average of the population or of the distribution.'],
    ['\\sigma', 'Standard deviation', 'Square root of the variance: typical distance from the mean.'],
    ['\\rho', 'Correlation', 'Standardised covariance between −1 and +1.'],
    ['\\bar X', 'Sample mean', 'Average of the observations.'],
    ['\\bar x', 'Sample mean', 'Average of the observations.'],
    ['PV', 'Present value', 'What a future amount is worth today.'],
    ['FV', 'Future value', 'What an amount grows to at a later date.'],
    ['\\alpha', 'Significance level', 'Probability of rejecting a true null hypothesis that one is willing to accept.'],
    ['\\beta', 'Slope or probability of a type II error', 'In a regression the slope; in hypothesis testing the probability of not recognising a false null hypothesis.'],
    ['s_e', 'Standard error of the regression', 'Typical distance of the points from the regression line.'],
  ],
  mods: {
    returns: {
      t: 'Returns: all kinds and all averages', d: 'components of interest, holding period, log, real, leveraged; arithmetic, geometric, harmonic; time- and money-weighted',
      x: String.raw`
## From the ground up
You bought a flat for 200,000 and sell it four years later for 260,000. How good was that? "60,000" says little: it depends on how much was put in. "30%" is better, but over how many years? "About 6.8% a year" can finally be compared with a savings account. **A return is a gain made comparable**: per euro invested, and per unit of time. Everything in this module is a variation on these two divisions.

**Why are there so many averages?** Because they answer different questions. Suppose an investment gains 50% in one year and loses 40% in the next. *Arithmetic mean*: $\frac{50-40}{2}=+5\%$. But 100 becomes 150, then 90: you have *lost* 10%. The *geometric mean*, $\sqrt{0.9}-1=-5.1\%$, describes what really happened. The arithmetic answers "what do I expect for next year if both are equally likely?", the geometric "how quickly did my money grow?". The more something fluctuates, the wider the gap: roughly half the variance. **Fluctuation costs growth.** That's one of the most underestimated facts in finance.

**Who are we asking about?** If an investor contributes 100 at the beginning, and another 10,000 just before a crash, their personal experience is terrible, although the fund on average performed well. *Time-weighted* describes the fund, *money-weighted* the investor. Neither is wrong.

**What's hidden in an interest rate?** Suppose a company pays 7%. Inside: a reward for waiting (real, 1%), compensation for rising prices (2.5%), for the possibility that it won't pay (2%), that you can't sell quickly (0.5%), and that a long time is involved (1%). Looking at a rate in layers like this lets you recognise *why* two rates differ, and that's the first step in every bond analysis.

## Three readings of an interest rate
The same 5% can be a **required return** (what an investor demands), a **discount rate** (with which the future is converted into today) and an **opportunity cost** (what one gives up by consuming now). It is composed of
$$r=\text{real risk-free}+\text{inflation}+\text{default}+\text{liquidity}+\text{maturity premium}$$
The first two together are the nominal risk-free rate; each further premium pays for a disadvantage that the investor has to accept.

## Return over one period
$$R=\frac{P_1-P_0+I_1}{P_0}$$
Price gain plus income ($I_1$: dividend, coupon), relative to what was paid. Over several periods returns are **chained**, not added: $1+R=(1+R_1)(1+R_2)\cdots(1+R_n)$. After +50% and −50% you hold 75%, not 100%.

## The averages
Take returns of 12%, −5%, 8%, 15%, −2%.
Arithmetic mean :: $\frac{\sum R_i}{n}=5.60\%$. The best estimate for the return of *one* future period.
Geometric mean :: $\sqrt[n]{\prod(1+R_i)}-1=5.31\%$. The constant annual return that leads to the same final wealth. The right figure for what has *happened* over several years.
Harmonic mean :: $\frac{n}{\sum 1/x_i}$. The average purchase price if the same *amount of money* is invested each time (cost averaging). At prices of 20 and 30: $\frac{2}{1/20+1/30}=24$, not 25, because more shares were bought at the low price.
Trimmed and winsorised mean :: Extreme values are removed or replaced by less extreme ones.

Always harmonic ≤ geometric ≤ arithmetic, and equal only without fluctuation. Approximately
$$\text{geometric}\approx\text{arithmetic}-\tfrac12\sigma^2$$
This difference is called **volatility drag**: fluctuation costs wealth, even if the average is the same.

## Whose performance is measured?
Money-weighted return (MWR) :: The internal rate of return of all deposits and withdrawals. Says what the *investor* earned, including the timing of deposits.
Time-weighted return (TWR) :: Chain the returns between the deposits. Says what the *manager* achieved, who does not decide on deposits.

!! Example
100 are invested. After one year they are worth 110, and 50 are added. After the second year there are 170.
1. Returns per year: 10% and $170/160-1=6.25\%$.
2. TWR: $\sqrt{1.10\cdot1.0625}-1=8.11\%$.
3. MWR: solve $100+\frac{50}{1+r}=\frac{170}{(1+r)^2}$, giving $r=7.76\%$.

The MWR is lower because more money was invested in the weaker year.
!!

## Frequencies and compounding
Effective annual rate: $EAR=\left(1+\frac{r}{m}\right)^m-1$ with $m$ compounding periods; continuously $e^r-1$. 8% quarterly corresponds to 8.24% per year, continuously to 8.33%. **Annualising** a weekly return: $(1+R_w)^{52}-1$; it assumes that the week is repeated 52 times, which for a lucky week leads to absurd figures.

**Logarithmic return:** $r=\ln\frac{P_1}{P_0}$. It can be added over time, which makes it popular in models. Always slightly smaller than the simple one: $\ln1.10=9.53\%$. Across the securities of a portfolio, however, only simple returns can be added.

## From gross to what is left
Gross, net :: Before and after management costs (trading costs are deducted in both).
Pre-tax, after-tax :: Income is often taxed differently from gains.
Nominal, real :: $1+R_{real}=\frac{1+R_{nom}}{1+\pi}$. With 7% and 3% inflation: 3.88%, approximately the difference.
Leveraged :: $R_L=R+\frac{D}{E}(R-r_D)$. Portfolio return 8%, loan cost 5%, as much debt as equity: $8+1\cdot3=11\%$. With a return of 2%: $2-3=-1\%$. Debt multiplies the difference in both directions.

## Logarithmic returns: why bother?
$$r^{\ln}=\ln\frac{P_1}{P_0}=\ln(1+R)$$
!! Example
+50% and −40% as logs: $+0.405$ and $-0.511$: sum $-0.105=\ln0.9$ ✓. *Logs can be added over time*, ordinary returns can't. +100% and −50% are $+0.693$ and $-0.693$: symmetrical, as it should be. Disadvantage: across *securities* logs can't be added: for a portfolio calculate with ordinary returns.
!!
Leveraged return :: $R_L=R_P+\frac{V_B}{V_E}(R_P-r_D)$: 8% on assets, half borrowed at 5%: $8+1\cdot3=11\%$; with −4%: $-4-9=-13\%$.
` },
    tvm: {
      t: 'The time value of money', d: 'one formula and its forms: single amounts, annuities, perpetuities, growth, cash flow additivity',
      x: String.raw`
## From the ground up
Would you prefer 1,000 today or 1,000 in five years? Everyone says: today. And 1,000 today or 1,300 in five years? Now one has to calculate. The **time value of money** is the exchange rate between today and later. Just as you cannot add dollars and euros without converting, you can't add amounts from different years without bringing them to the same date. This one idea carries bonds, shares, loans, pensions and company valuations.

**The two directions.** Forwards: money grows with interest *on interest* (**compounding**). 1,000 at 7% become 1,967 after ten years, 7,612 after thirty: most of the growth happens at the end. Backwards: a future amount shrinks (**discounting**): 1,000 in thirty years are worth 131 today at 7%. The rate is a matter of judgement, everything else is arithmetic.

**Rule of 72:** money doubles after about $\frac{72}{\text{rate in \%}}$ years. At 6%: 12 years. Good enough for a conversation.

**All payment streams are assembled from the same brick.** Equal amounts for a limited time: **annuity** (loan instalment, pension). For ever: **perpetuity**: value $\frac{A}{r}$. Why so simple? Because with $\frac{A}{r}$ in the bank one can withdraw $A$ in interest each year without touching the capital. For ever and growing: $\frac{A}{r-g}$: a share. An annuity is a perpetuity minus a perpetuity that begins later: this explains the formula without having to memorise it.

**And the principle behind it: additivity.** The value of a sum is the sum of the values. So any complicated thing can be dissected into simple pieces. And if two streams of payments are equal, they must cost the same: otherwise somebody would make a profit without risk. This last sentence, the **no-arbitrage principle**, is the foundation on which forwards, swaps and options are priced.

## In detail
A euro today is worth more than one tomorrow: it can earn interest, tomorrow is uncertain, and prices rise. All of finance uses one line:
$$FV=PV(1+r)^t,\qquad PV=\frac{FV}{(1+r)^t}$$
Amounts may be added or compared only if they lie at the **same point in time**.

## Series of equal payments
Annuity :: Payment $A$ at the end of each of $n$ periods: $PV=A\,\frac{1-(1+r)^{-n}}{r}$, $FV=A\,\frac{(1+r)^n-1}{r}$.
Annuity due :: Payment at the *beginning*: multiply by $(1+r)$. Typical for rents.
Perpetuity :: Endless: $PV=\frac Ar$.
Growing perpetuity :: Payments grow at rate $g$: $PV=\frac{A_1}{r-g}$, only if $r>g$.
Growing annuity :: $PV=\frac{A_1}{r-g}\left[1-\left(\frac{1+g}{1+r}\right)^n\right]$.

++ Where does the annuity formula come from?
1. An annuity over $n$ years is a perpetuity from now on minus a perpetuity that begins after year $n$.
2. The first is worth $\frac Ar$, the second $\frac Ar$ as well, but only at time $n$, so today $\frac Ar(1+r)^{-n}$.
3. Difference: $\frac Ar\left[1-(1+r)^{-n}\right]$.
++

!! Example: saving for retirement
You want 30,000 per year for 20 years, beginning one year after retiring in 30 years. Rate 5%.
1. Value at retirement: $30{,}000\cdot\frac{1-1.05^{-20}}{0.05}=373{,}866$.
2. Saving over 30 years: $A=373{,}866\cdot\frac{0.05}{1.05^{30}-1}=5{,}627$ per year.

In total 168,800 are paid in and 600,000 are taken out. Interest does the rest.
!!

## The same formula in different clothes
| Instrument | Formula |
|---|---|
| Zero-coupon bond | $\frac{FV}{(1+r)^t}$ |
| Coupon bond | annuity + single amount |
| Mortgage | annuity, solved for $A$ |
| Preferred share | $\frac{D}{r}$ |
| Share with constant growth | $\frac{D_1}{r-g}$ |
| Share with two phases | first phase one by one + $\frac{D_{n+1}/(r-g)}{(1+r)^n}$ |

## Solving for the unknown
Usually the price is known, and the question is what the market assumes.
- Implied return of a bond: its yield to maturity.
- Implied required return of a share: $r=\frac{D_1}{P}+g$, dividend yield plus growth.
- Implied growth: $g=\frac{r\,P-D_0}{P+D_0}$, thus with $D_0=2$, $P=50$, $r=9\%$: $\frac{4.5-2}{52}=4.8\%$. If this is more than the economy can grow in the long run, the price is optimistic.

## Cash flow additivity
The present value of a sum is the sum of the present values. Therefore two plans with equal payments must have the same price. Three applications:
1. **Forward rates:** two years at once = one year plus the forward: $(1+z_2)^2=(1+z_1)(1+f)$.
2. **Forward exchange rates:** invest at home, or exchange, invest abroad and exchange back.
3. **Option prices:** rebuild the option from shares and bonds.

Whoever finds two equal packages at different prices buys the cheaper and sells the dearer. This trade is called **arbitrage**, and its disappearance is the foundation of modern pricing.

## Rules for calculations
1. Draw a time line.
2. Rate and period must match: monthly payments need a monthly rate.
3. The annuity formula gives the value *one period before* the first payment.
4. Rule of 72: money doubles in about 72 ÷ (rate in percent) years: at 6% in 12.

## A loan and a pension
!! Example
*Loan* 180,000 at 4.8%, 20 years, monthly: $r=0.4\%$, $n=240$: instalment $\frac{180{,}000\cdot0.004}{1-1.004^{-240}}=1{,}168$. Total 280,350: interest 100,350. In the first instalment 720 is interest, 448 repayment.
*Pension* of 1,500 a month for 25 years from 67; person of 37; 5% a year. Needed at 67 (monthly rate 0.4074%): $1{,}500\cdot\frac{1-1.05^{-25}}{0.004074}=259{,}500$. Save monthly for 30 years: $259{,}500\cdot\frac{0.004074}{1.05^{30}-1}=318$. Starting at 47 instead: 639: *twice as much for waiting ten years*.
!!
Effective annual rate :: $EAR=\left(1+\frac{r}{m}\right)^m-1$: 12% monthly is 12.68%; continuously $e^{0.12}-1=12.75\%$.
` },
    moments: {
      t: 'Describing data: location, dispersion, shape', d: 'mean, median, quantiles, variance, semideviation, skewness, kurtosis, correlation',
      x: String.raw`
## From the ground up
You have the returns of a fund for 120 months in front of you. Nobody can see anything in 120 numbers. You need a few numbers that tell a story. **Four questions** have proved sufficient: *Where is the middle? How far do values spread? Is one side longer? How often do extremes occur?*

**The middle.** The *mean* takes everything into account and is thus easily dragged: if a billionaire enters a pub, the average wealth of the guests rises to 50 million, but nobody has become richer. The *median* (half above, half below) stays unimpressed. If the two are far apart, the distribution is lopsided.

**The spread.** Why square the deviations? Because otherwise plus and minus would cancel each other, and because large deviations should count for more. The root brings it back into the original unit: **standard deviation**. For investors half of the deviations are pleasant; whoever is interested only in the unpleasant ones calculates *semideviation*.

**Lopsidedness (skewness).** A lottery: many small losses, rarely a giant win: *positive*. Writing insurance: many small gains, rarely a disaster: *negative*. Most credit and option-selling strategies are of the second kind. People love the first (and overpay for it) and underestimate the second.

**Thick ends (kurtosis).** Two distributions can have the same standard deviation, yet in one extremes occur ten times as often. For shares that's the case: a fall of 5 standard deviations should occur about once in 14,000 years with a bell curve; in reality every few years. Whoever ignores this builds dykes too low.

**And two things together: correlation.** From −1 to +1: how reliably do they move together *in a straight line*? Three warnings: it only measures straight lines; one outlier may create or destroy it; and it doesn't say who is the cause.

## In detail
A thousand returns say nothing to the eye. Four questions summarise them: where is the centre, how widely do they spread, is one side longer, how frequent are extremes?

## Location
Mean :: Sum divided by number. Sensitive to outliers.
Median :: The middle value of the sorted series. An income of ten million changes the mean of a village, not its median.
Mode :: The most frequent value (class). The only measure for characteristics such as colours or sectors.
Quantile :: Value below which a certain share lies: quartiles (4), quintiles (5), deciles (10), percentiles (100). Position $L_y=(n+1)\frac{y}{100}$, with interpolation in between.
Interquartile range :: Third minus first quartile; contains the middle half. In the **box plot** it is the box.

## Dispersion
$$s^2=\frac{\sum(X_i-\bar X)^2}{n-1},\qquad s=\sqrt{s^2}$$
Why $n-1$? The deviations are measured from the mean of the sample itself, which lies as close to the data as possible; so they are a bit too small. Dividing by $n-1$ corrects this (Bessel).
Range :: Largest minus smallest value.
Mean absolute deviation :: Average of the absolute deviations. Easier to understand, harder to calculate with.
Coefficient of variation :: $CV=s/\bar X$: risk per unit of return, makes series with different levels comparable.
Target downside deviation :: Only deviations below a target $B$ count: $\sqrt{\frac{\sum_{X_i\lt B}(X_i-B)^2}{n-1}}$. A gain is not a risk.

!! Example
Returns 12, −5, 8, 15, −2 (percent). Mean 5.6; median 8; MAD 7.28; standard deviation 8.73; downside deviation with target 0: $\sqrt{\frac{25+4}{4}}=2.69$.
!!

## Shape
Skewness :: $\frac1n\sum\left(\frac{X_i-\bar X}{s}\right)^3$. **Positive**: long right tail, many small losses and a few large gains (lottery ticket, long option): mean > median. **Negative**: many small gains, few large losses (selling insurance, carry trades): mean < median.
Kurtosis :: The fourth power. The normal distribution has 3; **excess kurtosis** is the value minus 3. Positive (**leptokurtic, fat tails**): more extremes *and* more values close to the mean than in a normal distribution. Daily share returns have values between 5 and 20.

Investors like positive skewness and low kurtosis. A standard deviation alone conceals both: a strategy that earns 1% in 99 months and loses 40% in the hundredth looks excellent for eight years.

## Two series together
$$\text{Cov}(X,Y)=\frac{\sum(X_i-\bar X)(Y_i-\bar Y)}{n-1},\qquad \rho=\frac{\text{Cov}(X,Y)}{s_Xs_Y}$$
The sign of the covariance shows the direction, but its size depends on the units. Correlation is standardised between −1 and +1.

What correlation does *not* say:
1. It captures only **linear** relations: for $Y=X^2$ with symmetrical $X$ it is zero, although $Y$ is completely determined.
2. **Outliers** can create it or destroy it. Always look at the scatter plot.
3. It is **not causality**. Ice cream sales and drownings rise together, because of summer.
4. **Spurious correlation:** by chance (whoever compares a thousand series will find some), by division by a common number, or by a common trend.

## Choosing the right measure
| Data | Location | Dispersion |
|---|---|---|
| symmetric, no outliers | mean | standard deviation |
| skewed or with outliers | median, trimmed mean | interquartile range, MAD |
| categories | mode | |
| growth over time | geometric mean | |
| only losses matter | | downside deviation |

## A small sample in detail
!! Example
Returns in %: 4, −2, 1, 3, −9, 5, 2, 0. Mean 0.5; median 1.5: left-skewed. Squared deviations: 12.25; 6.25; 0.25; 6.25; 90.25; 20.25; 2.25; 0.25: sum 138: variance (÷7) 19.7; $s=4.44$. *One single value (−9) causes 65% of the variance.* Target semideviation (target 0): $\sqrt{\frac{4+81}{7}}=3.48$. Skewness −1.6.
!!
Coefficient of variation :: $\frac{s}{\bar X}$: risk per unit of return: compare things of different size.
Box plot :: Box from 25th to 75th percentile, line = median, whiskers up to 1.5 box lengths.
` },
    probability: {
      t: 'Probability and random variables', d: 'conditional probability, Bayes, expected value and variance, densities, quantiles',
      x: String.raw`
## From the ground up
"70% chance of rain." What does this actually mean? That it will rain on 70% of the area? That the meteorologist is 70% sure? Correct: on days *like this* it rains in 7 out of 10 cases. A probability is always a statement about *many* similar situations, although we use it for a single decision. Whoever says "but it didn't rain, the forecast was wrong!" hasn't understood it.

**The most important idea is conditional probability**: what I know changes how likely something is. The probability that a company goes bankrupt within a year: 1%. *Given* that it has just missed an interest payment: 60%. Almost all of financial analysis consists of finding better "givens".

**And the most frequent mistake is to turn it round.** Of all bankrupt companies 90% had a warning light. Does it follow that a company with a warning light goes bankrupt with 90% probability? By no means! If 10% of healthy firms also have the light and only 1% go bankrupt, then of 1,000 firms: 9 bankrupt ones with light, 99 healthy ones with light: 8%. **Bayes' formula** does precisely this counting. Whoever has understood it won't be frightened by a positive medical test nor convinced by a good year of a fund manager.

**Independent or not?** Two events are independent if one doesn't tell you anything about the other. Then probabilities may be multiplied. In finance this is rarely true, and most often assumed. The probability that ten mortgages with 5% each all fail is $10^{-13}$ if independent; in a housing crisis perhaps 1%.

**Expected value** is the average over many repetitions, not what will happen. With dice it's 3.5, a number that never appears. For a single decision with great consequences the average is not enough: then the spread is needed as well.

## Three sources of probability
Empirical :: From frequencies in the past.
Subjective :: From judgement.
A priori :: From logic, as with dice.

All obey three axioms: values between 0 and 1; the certain event has 1; the probabilities of mutually exclusive events are added.

## Rules
$$P(A\cup B)=P(A)+P(B)-P(A\cap B),\qquad P(A|B)=\frac{P(A\cap B)}{P(B)}$$
Conditional probability :: Probability of $A$, given that $B$ has happened. The world shrinks to the cases in which $B$ is true.
Independence :: $P(A|B)=P(A)$, equivalently $P(A\cap B)=P(A)P(B)$. Not to be confused with *mutually exclusive*: events that exclude each other are strongly dependent.
Conditional independence :: Independent given a third event. Two loans may be dependent overall and independent once the state of the economy is known. All single-factor credit models live from this.
Total probability :: $P(A)=\sum_iP(A|S_i)P(S_i)$ over scenarios that exclude each other and cover everything.

## Bayes' formula: learning from data
$$P(\text{cause}|\text{evidence})=\frac{P(\text{evidence}|\text{cause})\cdot P(\text{cause})}{P(\text{evidence})}$$
!! Example: an early warning system
2% of companies fail within a year. The system recognises 90% of them, but it also sounds an alarm for 5% of healthy ones. The alarm rings. How probable is failure?
1. Alarm and failure: $0.90\cdot0.02=0.018$.
2. Alarm and healthy: $0.05\cdot0.98=0.049$.
3. $P=\frac{0.018}{0.018+0.049}=26.9\%$.

Most people guess 90%. The error lies in forgetting how rare failures are (**base rate neglect**). The alarm nevertheless multiplied the probability by thirteen.
!!

## Random variables
Discrete :: Countable values; a **probability function** gives $P(X=x)$.
Continuous :: Any value in an interval; the probability of any single point is zero, and areas under the **density** $f(x)$ are probabilities.
Distribution function (CDF) :: $F(x)=P(X\le x)$, rises from 0 to 1.
Quantile function :: Its inverse: $F^{-1}(0.05)$ is the value that is undercut in 5% of cases. Value at risk is nothing else.

## Expected value and variance
$$E(X)=\sum_iP(x_i)\,x_i,\qquad \text{Var}(X)=E\left[(X-\mu)^2\right]=E(X^2)-\mu^2$$
Rules: $E(aX+b)=aE(X)+b$; $\text{Var}(aX+b)=a^2\text{Var}(X)$. A constant shifts but does not spread. For non-linear functions in general $E[g(X)]\ne g(E[X])$ (**Jensen**): for convex functions the average of the function is larger. That is the reason why options have time value and why convexity is worth something.

## Probability trees
A tree shows how scenarios follow each other. Along a branch multiply, across branches add.
!! Example: earnings per share
Good economy (60%): EPS 3.0 with 70%, 2.5 with 30%. Weak economy (40%): 2.0 with 50%, 1.0 with 50%.
1. Conditional expected values: 2.85 and 1.50.
2. Overall: $0.6\cdot2.85+0.4\cdot1.50=2.31$.
3. The total variance divides into the average variance within the scenarios plus the variance between them.
!!

The law behind it: $E(X)=E[E(X|S)]$, and $\text{Var}(X)=E[\text{Var}(X|S)]+\text{Var}(E[X|S])$. It tells how much uncertainty would disappear if the scenario were known.

## Two popular errors
- **Gambler's fallacy:** after five times red, black is *not* more likely.
- **Prosecutor's fallacy:** $P(A|B)$ is confused with $P(B|A)$. That all fraudsters have smooth returns does not mean that all with smooth returns are fraudsters.

## Bayes with a fund manager
$$P(A\mid B)=\frac{P(B\mid A)\,P(A)}{P(B)}$$
!! Example
10% of managers have skill (beat the market in 60% of years), 90% don't (50%). One beats it four years in a row. $0.1\cdot0.6^4=0.01296$; $0.9\cdot0.5^4=0.05625$: probability of skill $\frac{0.01296}{0.06921}=18.7\%$. After eight in a row: $\frac{0.00168}{0.00168+0.00352}=32\%$. After 16: 67%. *Track records convince much more slowly than intuition believes.*
!!
Mutually exclusive, exhaustive :: Can't occur together; together cover everything.
Total probability :: $P(B)=\sum P(B\mid A_i)P(A_i)$: dissects a difficult question into easy cases.
` },
    dists: {
      t: 'The important distributions', d: 'Bernoulli to mixtures: where each comes from, formula, moments and use in finance',
      x: String.raw`
## From the ground up
Every distribution is the answer to a small story. If you know the story, you know when to use it, and you need not memorise a formula.

*A coin is tossed once*: **Bernoulli**. *Ten times, how often heads?* **Binomial**: how many of 100 loans fail (if independent)? *How many events in a period if they occur at random and rarely?* **Poisson**: frauds per month, defaults per year. *How long until the next one?* **Exponential**: the counterpart of Poisson.

*Many small influences are added up*: **normal**. That's why it's everywhere: body height, measurement errors, sums of returns. *Many small influences are multiplied*: **lognormal**: share prices, incomes: can't be negative and stretch out to the right. *We estimate a mean from few data and have to estimate the spread as well*: **Student's t**: like the normal, but with thicker ends because of additional uncertainty. *Sum of squared normals*: **chi-square**: testing variances. *Ratio of two of these*: **F**: comparing two variances, regression as a whole. *Share between 0 and 1*: **beta**: recovery rate. *Everything equally likely*: **uniform**: raw material of every simulation.

**Why is the normal distribution so popular if it doesn't fit?** Because it's fully described by two numbers; because sums of normals are normal again; and because with it nearly everything can be calculated by hand. It's the straight line of statistics: nothing in the world is quite straight, and it's still the first approximation. The error lies at the ends: exactly where risk managers work.

**An elegant way out: mixtures.** Imagine that the market is calm on 95% of days (volatility 0.8%) and wild on 5% (3%). Each regime is normal, the mixture isn't: it has thick ends. This is probably the most natural explanation for reality.

## In detail
A distribution is a model for uncertainty. Whoever knows the *story* behind it knows when to use it.

## Discrete
Uniform (discrete) :: All values equally likely: dice.
Bernoulli :: One event, yes or no, with probability $p$. Mean $p$, variance $p(1-p)$. One loan defaults or not.
Binomial :: Number of successes in $n$ independent trials: $P(X=k)=\binom nkp^k(1-p)^{n-k}$, mean $np$, variance $np(1-p)$. The probability of exactly three hits in ten with $p=0.3$ is 26.7%. Number of VaR exceptions, number of up-moves in a tree.
Poisson :: Number of rare events in a period with average rate $\lambda$: $P(X=k)=\frac{\lambda^ke^{-\lambda}}{k!}$. Mean and variance both equal $\lambda$. With an average of two system failures a year, exactly four have a probability of 9.0%. It is the limit of the binomial with many trials and small $p$.

## Continuous
Uniform :: Constant density between $a$ and $b$; mean $\frac{a+b}2$, variance $\frac{(b-a)^2}{12}$. Every computer simulation starts from it.
Normal :: Density $f(x)=\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}$. The bell, fully described by $\mu$ and $\sigma$. It arises wherever many small independent influences add up.
Standard normal :: $z=\frac{x-\mu}{\sigma}$ has mean 0 and standard deviation 1.
Lognormal :: $X=e^Y$ with normal $Y$. Never negative, skewed to the right. Mean $e^{\mu+\sigma^2/2}$, median $e^\mu$. Standard model for prices: if continuous returns are normal, the price is lognormal.
Exponential :: Time until the next event of a Poisson process: $F(t)=1-e^{-\lambda t}$, mean $1/\lambda$. **Without memory**: a component that has worked for ten years is as good as new. Time to default.
Weibull :: Generalisation: the failure rate may rise or fall with age.
Gamma :: Sum of exponential times; models fluctuating default rates.
Beta :: Values between 0 and 1. Loss given default.
Pareto (power law) :: $P(X>x)=Cx^{-\alpha}$. Tails that decrease very slowly: operational losses, natural disasters, wealth.

| Interval | Probability in the normal distribution |
|---|---|
| $\mu\pm1\sigma$ | 68.3% |
| $\mu\pm1.65\sigma$ | 90% |
| $\mu\pm1.96\sigma$ | 95% |
| $\mu\pm2.58\sigma$ | 99% |

## Distributions of test statistics
Student's t :: $\frac{Z}{\sqrt{\chi^2_\nu/\nu}}$: normal, but with an estimated standard deviation. Fatter tails, which disappear as degrees of freedom $\nu$ grow. Variance $\frac{\nu}{\nu-2}$. With four to six degrees of freedom also a good model for daily returns.
Chi-squared :: Sum of $\nu$ squared standard normal variables. Mean $\nu$, variance $2\nu$. Test of one variance.
F :: Ratio of two chi-squared variables, each divided by its degrees of freedom. Comparison of two variances, test of a whole regression. $t^2_\nu=F_{1,\nu}$.

## Mixtures
Draw first which regime prevails, then from its distribution. For example 95% calm days with a volatility of 1% and 5% stormy ones with 3%. The result has variance $0.95\cdot1+0.05\cdot9=1.40$ (standard deviation 1.18%) and strongly fat tails, though both components are normal. If the means differ too, skewness and even two humps arise. This is a natural explanation for what we see in markets.

## Prices and returns
If the continuous annual return is normal with mean $\mu$ and volatility $\sigma$, after time $T$
$$S_T=S_0\,e^{\mu T+\sigma\sqrt T\,z},\qquad E(S_T)=S_0\,e^{(\mu+\sigma^2/2)T}$$
With $S_0=100$, $\mu=5\%$, $\sigma=20\%$: median after one year 105.1, mean 107.3. The mean is pulled up by a few very good paths. The 95% range: $100e^{0.05\pm1.96\cdot0.2}$, thus from 71.0 to 155.6.

## Which one when?
| Question | Distribution |
|---|---|
| How many of $n$ loans default? | binomial (independent) |
| How many failures in a month? | Poisson |
| When will the next one happen? | exponential |
| Price in one year? | lognormal |
| Mean of a small sample? | t |
| How bad is an extreme loss? | Pareto, generalised extreme value |
| How much is recovered? | beta |

## Three stories calculated
!! Example
*Binomial:* 20 loans, 3% each: no default $0.97^{20}=54.4\%$; exactly one $20\cdot0.03\cdot0.97^{19}=33.6\%$; two or more 12.0%. *Poisson:* on average 1.5 system failures a quarter: none $e^{-1.5}=22.3\%$; more than three $1-e^{-1.5}(1+1.5+1.125+0.5625)=6.6\%$. *Lognormal:* share 40, expected log return 6%, volatility 25%: median $40e^{0.06}=42.5$; mean $40e^{0.06+0.031}=43.8$; 5% quantile $40e^{0.06-1.645\cdot0.25}=28.2$.
!!
Standardising :: $Z=\frac{X-\mu}{\sigma}$ translates every normal distribution into the same table. 68, 95, 99.7% within 1, 2, 3 deviations (1.645 for 90% two-sided, 1.96 for 95, 2.576 for 99).
` },
    multi: {
      t: 'Several random variables and portfolios', d: 'joint and marginal distributions, covariance matrix, variance of sums, portfolio formulas, shortfall',
      x: String.raw`
## From the ground up
A single dice is simple. Things become interesting with two that *know of one another*. Shares and bonds, two borrowers from the same town, the dollar and oil: finance almost always deals with several uncertain things at once. The new ingredient is **dependence**.

**The table is the best start.** Put the possibilities of one thing in the rows, the other in the columns, and in each cell the probability that both occur. The sums at the edge (**marginals**) tell you about each thing on its own. A row divided by its sum tells what holds *if* this row happens (**conditional**). If the inside is simply the product of the edges, the two are independent. Everything deeper is just a refinement of this table.

**Why does the variance of a sum contain an extra term?** $(a+b)^2=a^2+2ab+b^2$: it's nothing more than this formula from school. The middle term is the covariance. If two things fluctuate together, their sum fluctuates more; if in opposite directions, less. *All of diversification lies in this middle term.*

**With many securities the middle terms take over.** With 2 securities there are 2 variances and 2 covariances. With 100: 100 variances and 9,900 covariances. The risk of a large portfolio therefore consists almost entirely of *how its parts hang together*, hardly of how each fluctuates. This is why one risky share more or less doesn't matter much, but the average correlation does.

**Safety first.** A practical question: what is the probability that my return falls below a pain threshold? $\frac{E(R)-R_L}{\sigma}$: the number of standard deviations between expectation and threshold: the larger, the safer (**Roy**). If the threshold is the riskless rate, you get the Sharpe ratio.

## Joint, marginal, conditional
!! Example: share and economy
| | Share falls | Share rises | Sum |
|---|---|---|---|
| Recession | 0.20 | 0.10 | 0.30 |
| Growth | 0.20 | 0.50 | 0.70 |
| Sum | 0.40 | 0.60 | 1 |

- **Joint:** recession *and* fall: 0.20.
- **Marginal:** fall, no matter what else: 0.40 (sum of the column; it stands at the margin).
- **Conditional:** fall *given* recession: $0.20/0.30=67\%$.
- **Independent?** Then the joint one would have to be $0.30\cdot0.40=0.12$. It is 0.20, so no.
!!

## Covariance and sums
$$\text{Var}(aX+bY)=a^2\sigma_X^2+b^2\sigma_Y^2+2ab\,\rho\,\sigma_X\sigma_Y$$
$\text{Cov}(X,Y)=E(XY)-E(X)E(Y)$. Independence implies zero covariance, but not the reverse. Exception: jointly normal variables.

For **i.i.d.** variables (independent, identically distributed): the sum of $n$ has mean $n\mu$, variance $n\sigma^2$ and standard deviation $\sqrt n\,\sigma$. This is the **square root of time rule**. It fails if returns are autocorrelated: positive autocorrelation (trends) makes long-term risk larger, negative (mean reversion) smaller.

## Portfolio
$$E(R_p)=\sum w_iE(R_i),\qquad \sigma_p^2=\sum_i\sum_jw_iw_j\text{Cov}_{ij}$$
Return is an ordinary average. Risk is not, and this is the whole secret of diversification.
!! Example
60% in A ($\sigma=20\%$), 40% in B ($\sigma=10\%$), correlation 0.3.
$\sigma_p^2=0.36\cdot0.04+0.16\cdot0.01+2\cdot0.6\cdot0.4\cdot0.3\cdot0.2\cdot0.1=0.01888$, so $\sigma_p=13.7\%$, less than the weighted average of 16%.
!!

**Covariance matrix:** for $n$ securities $n$ variances and $\frac{n(n-1)}2$ different covariances. For 50 shares: 50 and 1,225. In matrix notation $\sigma_p^2=w'\Sigma w$. In a large, evenly weighted portfolio
$$\sigma_p^2=\frac{\bar\sigma^2}{n}+\left(1-\frac1n\right)\overline{\text{Cov}}$$
The first term vanishes, the average covariance remains. That is systematic risk.

## The minimum variance portfolio of two assets
$$w_A=\frac{\sigma_B^2-\rho\sigma_A\sigma_B}{\sigma_A^2+\sigma_B^2-2\rho\sigma_A\sigma_B}$$
In the example $\frac{0.01-0.006}{0.05-0.012}=10.5\%$ in A. Although A is much riskier, a little of it lowers the risk.

## Shortfall and safety-first
Shortfall risk :: Probability that the return falls below a minimum $R_L$.
Roy's safety-first ratio :: $SFR=\frac{E(R_p)-R_L}{\sigma_p}$: how many standard deviations lie between the expected value and the danger? With normal returns the portfolio with the largest ratio has the smallest shortfall probability $N(-SFR)$.

Portfolio X: 9%, $\sigma$ 12%; Y: 7%, 8%. Minimum 2%: $SFR_X=0.58$, $SFR_Y=0.63$. Choose Y; probability of failure $N(-0.63)=26\%$. If the minimum is the risk-free rate, the figure is the **Sharpe ratio**.

## Multivariate normal
It is determined by means, variances and correlations alone; every linear combination is again normal; conditional means are linear, which leads directly to regression: $E(Y|X)=\mu_Y+\frac{\text{Cov}}{\sigma_X^2}(X-\mu_X)$. Convenient, but it has no tail dependence: extreme events happen practically never together, contrary to experience. Therefore copulas and t-distributions are used.

## Two assets and a threshold
!! Example
Fund A: 9%, 15%; B: 5%, 6%; correlation 0.2. *Mix 50/50:* expected 7%; $\sigma=\sqrt{56.25+9+2\cdot0.25\cdot0.2\cdot90}=\sqrt{74.25}=8.62\%$ (average would be 10.5).
Threshold 0%: A $\frac{9}{15}=0.60$: 27.4% probability of a loss; B 0.83: 20.2%; mixture 0.81: 20.8%. Threshold 3%: A 0.40; B 0.33; mixture **0.46**: now the mixture is best. *Which portfolio is safest depends on the threshold.*
!!
Minimum variance weight :: $w_A=\frac{\sigma_B^2-\rho\sigma_A\sigma_B}{\sigma_A^2+\sigma_B^2-2\rho\sigma_A\sigma_B}=\frac{36-18}{225+36-36}=8\%$.
` },
    sampling: {
      t: 'From the sample to the population', d: 'sampling methods, estimators and their qualities, law of large numbers, central limit theorem, confidence intervals, bootstrap',
      x: String.raw`
## From the ground up
A cook tastes one spoonful of soup and judges the whole pot. This works on two conditions: the soup must be *stirred* (the spoon is representative) and the spoon *large enough*. How large? Surprisingly this hardly depends on the size of the pot: for a cup and for a vat the same spoon suffices. That's the core of **statistics**: from a part one concludes something about the whole, *and says how certain it is*.

**How does chance enter?** Another spoon would have tasted slightly different. If I calculate the average of 60 months, then with 60 *other* months of the same world I would have got a different result. So the average itself has a spread. Its size is called **standard error**: $\frac{s}{\sqrt n}$. The root is bad news: for twice the accuracy one needs *four times* the data. With a volatility of 16% a year and 25 years of data the average return of shares has a standard error of 3.2 percentage points. We hardly know what shares earn, after a quarter of a century!

**The miracle: the central limit theorem.** However strange the individual distribution (lopsided, jagged, two humps): the *average* of many independent values is approximately bell-shaped. That is why the normal distribution may be used for averages even where individual returns aren't normal at all.

**A confidence interval** says: "between 4 and 10%, with a method that catches the true value in 95 out of 100 cases." It doesn't say "with 95% probability the truth lies in here": the truth is fixed; what's random is the net, not the fish.

**Is the soup stirred?** *Survivorship*: only funds that still exist. *Selection*: only those who report. *Look-ahead*: data that nobody had at the time. *Period*: only good years. No formula repairs a poor sample; a large biased one is only *confidently* wrong.

## In detail
We want to know the true mean of all possible returns, but only see 60 months. **Statistics** is the art of drawing conclusions from the part about the whole, and stating how wrong one may be.

## How to sample
Simple random :: Every element has the same chance.
Systematic :: Every $k$-th element.
Stratified random :: Divide into groups (strata), sample from each in proportion. More precise; usual in bond index funds.
Cluster :: Divide into groups that are each a miniature of the whole, and examine only some of them. Cheap, less precise. One stage: all members; two stages: a sample of the members.
Convenience, judgemental :: What is easy to obtain, or what an expert considers typical. Risk of distortion.

## Estimators and what makes them good
An **estimator** is a rule, an **estimate** the number obtained by it.
Unbiased :: On average it hits the truth: $E(\hat\theta)=\theta$. The sample mean is unbiased; the variance with division by $n$ is not.
Efficient :: Of all unbiased ones it has the smallest variance.
Consistent :: With more data it approaches the truth.
BLUE :: Best linear unbiased estimator: for i.i.d. data the mean.

## Two great laws
**Law of large numbers:** the sample mean converges to the true mean.
**Central limit theorem:** whatever the shape of the population (finite variance assumed), the mean of a large sample is approximately normally distributed with mean $\mu$ and
$$\text{standard error}=\frac{\sigma}{\sqrt n}\approx\frac{s}{\sqrt n}$$
As a rule of thumb from $n=30$; for skewed data more are needed. Four times as many data halve the error.

Do not confuse: the *standard deviation* describes the spread of single observations and does not fall with $n$. The *standard error* describes the uncertainty of the mean.

## Confidence interval
$$\bar X\pm t_{\alpha/2}\cdot\frac{s}{\sqrt n}$$
!! Example
36 months, average 1.2%, standard deviation 4%. Standard error $4/6=0.67\%$. 95% interval with $t_{35}=2.03$: from −0.15% to 2.55%. Three years are not enough to be sure that the mean is above zero.
!!
**Correct reading:** if one repeated the procedure many times, 95% of the intervals would contain the true value. Not: "the true value lies in this interval with 95%"; it is fixed, the interval is random.

| Population | Variance known | Unknown, small $n$ | Unknown, large $n$ |
|---|---|---|---|
| normal | $z$ | $t$ | $t$ (or $z$) |
| not normal | $z$ if $n$ is large | not possible | $t$ (or $z$) |

## Resampling
Bootstrap :: Draw $n$ values from the sample *with replacement*, calculate the statistic, repeat a thousand times. The spread of the results estimates the standard error, also for quantities without a formula (median, Sharpe ratio). It treats the sample as if it were the population.
Jackknife :: Leave out one observation at a time. $n$ repetitions, always the same result; reduces bias.
Block bootstrap :: Draw whole blocks if the data depend on each other over time.

## Distortions in financial data
Sample selection :: The sample does not represent the whole.
Survivorship bias :: Only companies or funds that still exist. Results look too good.
Self-selection, backfill :: Hedge funds report voluntarily, and only after a good start.
Look-ahead bias :: Using data not yet known at the time, such as annual figures on 31 December.
Time-period bias :: The result holds only for the period chosen.
Data snooping :: Searching so long until something is found.

## How much data do I need?
$$n=\left(\frac{z\,s}{E}\right)^2$$
!! Example
Monthly returns: $s=4\%$. The average is to be determined within ±0.25% at 95%: $\left(\frac{1.96\cdot4}{0.25}\right)^2=983$ months: 82 years. Within ±1%: 62 months.
Confidence interval from 36 months, average 0.9%: $0.9\pm2.03\cdot\frac{4}{6}=-0.45$ to $+2.25\%$: zero isn't excluded.
!!
Stratified, cluster, systematic, convenience sampling :: Draw from each group in proportion; draw entire groups; every tenth; what's at hand (dangerous).
Unbiased, efficient, consistent :: Right on average; smallest spread; more data, closer to the truth.
` },
    testing: {
      t: 'Hypothesis testing', d: 'the logic, errors and power, p-value, every standard test, multiple testing, non-parametric tests',
      x: String.raw`
## From the ground up
Your friend claims to be able to tell by taste whether milk or tea was poured first. You doubt it. You give them eight cups. If they get all eight right, do you believe it? Chance alone would have managed this in one of 256 cases. Improbable enough. With six out of eight? Chance does this in 14% of cases: hm. You have just invented the **hypothesis test** (as did Ronald Fisher, with a real lady and real tea).

**The logic is peculiar and goes backwards.** We want to show that there *is* something. To do so we assume there is *nothing* (**null hypothesis**), and ask: how surprising would our data then be? If very surprising, we reject the assumption. That's how a court works: innocent until proven otherwise. And as in court, "not proven" doesn't mean "innocent": it only means that the evidence isn't sufficient.

**Two ways of being wrong.** Convicting an innocent (**type I**, probability α, chosen by you, usually 5%) and acquitting a guilty one (**type II**). If you want fewer of one, you get more of the other, unless you collect more data. Which is worse? If a new drug is tested for side effects, the second. If a fund manager is to be paid for skill, the first.

**What the p-value is not.** It's not the probability that the null hypothesis is true. It's the probability of seeing such data *if* it were true. And significant doesn't mean important: with a million data points an advantage of 0.001% becomes "highly significant", and is worthless after costs.

**The great danger: asking often.** Whoever tests 20 pointless ideas at 5% finds one "significant" on average. If they only talk about this one, that isn't a lie, yet still false. Hence: say how many you tested, and demand more the more you've tried.

## In detail
A test is like a court case. The accused (**null hypothesis** $H_0$) is presumed innocent until the evidence makes innocence implausible. If the evidence is not sufficient, that is no proof of innocence, so one says "not rejected", never "accepted".

## Six steps
1. **Hypotheses.** What one wants to prove goes into the alternative $H_a$. Two-sided: $\mu\ne0$. One-sided: $\mu>0$.
2. **Test statistic:** $\frac{\text{estimate}-\text{value under }H_0}{\text{standard error}}$.
3. **Significance level** $\alpha$: 5% or 1%.
4. **Critical value** from the distribution.
5. **Calculate and compare.**
6. **Decide,** statistically *and* economically: an excess return of 0.01% may be significant with enough data and still not pay the trading costs.

## Two errors
| | $H_0$ true | $H_0$ false |
|---|---|---|
| Rejected | **type I** (false alarm), $\alpha$ | correct, **power** $1-\beta$ |
| Not rejected | correct | **type II** (missed), $\beta$ |

With the same data, a smaller $\alpha$ means a larger $\beta$. Only more data improve both. Power is larger with a larger effect, smaller dispersion, more data and a one-sided test.

## p-value
The probability of obtaining a result at least this extreme *if $H_0$ is true*. If it is below $\alpha$, reject. It is **not** the probability that $H_0$ is true.

!! Example
36 months, mean 1.2%, $s=4\%$. $t=\frac{1.2}{0.667}=1.80$. Critical value two-sided, 5%, 35 degrees of freedom: 2.03. Not rejected; p-value 8%. One-sided ($\mu>0$): critical 1.69, rejected, p-value 4%. The choice between one- and two-sided must be made *before* looking at the data.
!!
A 95% confidence interval contains exactly those values which a two-sided 5% test does not reject.

## Which test?
| Question | Statistic | Distribution |
|---|---|---|
| One mean | $t=\frac{\bar X-\mu_0}{s/\sqrt n}$ | $t_{n-1}$ |
| Two means, independent, equal variance | $\frac{\bar X_1-\bar X_2}{\sqrt{s_p^2/n_1+s_p^2/n_2}}$ | $t_{n_1+n_2-2}$ |
| Paired observations | mean difference ÷ its standard error | $t_{n-1}$ |
| One variance | $\chi^2=\frac{(n-1)s^2}{\sigma_0^2}$ | $\chi^2_{n-1}$ |
| Two variances | $F=s_1^2/s_2^2$ | $F_{n_1-1,\,n_2-1}$ |
| Correlation | $t=\frac{r\sqrt{n-2}}{\sqrt{1-r^2}}$ | $t_{n-2}$ |
| Two characteristics in a table | $\chi^2=\sum\frac{(O-E)^2}{E}$ | $\chi^2_{(r-1)(c-1)}$ |

**Paired or not?** If two funds are compared in the *same* months, their returns are dependent. Then the differences are tested; the common market drops out, and the test becomes sharper.

## Without assumptions: non-parametric tests
They use ranks instead of values, for data that are not normal, contain outliers, or are only ranks to begin with.
| Parametric | Non-parametric |
|---|---|
| $t$ for one mean, paired | Wilcoxon signed-rank test |
| $t$ for two means | Mann–Whitney U test |
| Pearson correlation | **Spearman rank correlation** $r_s=1-\frac{6\sum d_i^2}{n(n^2-1)}$ |

Price: lower power if the parametric assumptions do hold.

## Contingency table
!! Example: size and style
| | Growth | Value | Sum |
|---|---|---|---|
| Large | 50 | 30 | 80 |
| Small | 30 | 50 | 80 |

Under independence every cell would have $E=\frac{80\cdot80}{160}=40$. $\chi^2=4\cdot\frac{10^2}{40}=10.0$ with one degree of freedom; critical value 3.84. Size and style are related.
!!

## Many tests: the trap
At 5%, one of twenty tests of pure chance is "significant". Whoever tries a hundred strategies finds five that work and is wrong about all of them. Remedies:
Bonferroni :: Use $\alpha/m$ for $m$ tests. Strict.
False discovery rate (Benjamini–Hochberg) :: Sort p-values; the $k$-th must be below $\frac km\alpha$. Limits the *share* of false discoveries.
Higher threshold :: For new factors $t>3$ instead of 2 has been proposed.
Out-of-sample test, economic rationale :: Does it work with other data, and is there a reason why it should?

## One test in five steps
!! Example
Does the fund earn more than its index? 48 months, average difference 0.22% a month, deviation 0.95%. (1) $H_0:\mu\le0$. (2) t test, 47 degrees of freedom. (3) 5%: critical 1.678. (4) $t=\frac{0.22}{0.95/\sqrt{48}}=1.60$. (5) Not rejected (p = 5.8%). *Economically* 2.6% a year would be a lot. Conclusion: "promising but unproven": with the same values 53 months would have been enough.
!!
| Question | Test |
|---|---|
| One mean | t (or z with large n) |
| Two independent means | t with pooled variance |
| Before and after, same objects | paired t |
| One variance | chi-square |
| Two variances | F |
| Correlation | $t=\frac{r\sqrt{n-2}}{\sqrt{1-r^2}}$ |
| Two characteristics independent? | chi-square of the table |
| Ranks, no normal distribution | non-parametric |
` },
    regression: {
      t: 'Linear regression with one variable', d: 'least squares, assumptions, ANOVA, R², tests, prediction, functional forms',
      x: String.raw`
## From the ground up
An estate agent notes down the area and price of 50 flats and draws a point for each. The points form a cloud rising to the right. If you had to draw *one* straight line through it, which? **Regression** gives a precise answer: the one for which the sum of the squared vertical distances is smallest. The line has two numbers: where it begins (intercept), and how steeply it rises (slope: "each square metre costs 4,200 more").

**What is it used for?** To *explain* (how strongly does this share react to the market?), to *predict* (what should this flat cost?), and to *remove* something (what remains of a fund's return after deducting market influence?). The three uses demand different things: for prediction a good fit suffices; for explanation one has to ask whether there really is a cause behind it.

**Correlation isn't causation.** Ice cream sales and drownings rise together: summer is behind both. In finance: companies with a high dividend have less risk. Because of the dividend? Or because only stable companies can afford it? The line can't know.

**How good is the line?** $R^2$ says what share of the ups and downs is explained. 0.3 for a single share is normal, 0.95 for a large fund too. A high value isn't an end in itself: a line of two growing things always has a high one. More important: is the slope *distinguishable from zero* (t test)? Are the leftovers (residuals) pure chance, or can a pattern be seen in them? A pattern means: the line has overlooked something.

**The four assumptions** are easily checked with one picture: plot residuals against the predicted values. Curve? → relationship not straight. Funnel? → spread changes. Waves over time? → dependent errors. One point far away? → look at who it is.

## In detail
Regression explains a **dependent** variable $Y$ by an **independent** variable $X$:
$$Y_i=b_0+b_1X_i+\varepsilon_i$$
$b_0$ is the intercept, $b_1$ the slope (change of $Y$ when $X$ rises by one), $\varepsilon$ all that the model does not explain.

## Least squares
Of all lines take the one for which the sum of the squared vertical distances is smallest:
$$\hat b_1=\frac{\text{Cov}(X,Y)}{\text{Var}(X)},\qquad \hat b_0=\bar Y-\hat b_1\bar X$$
++ Derivation
1. Minimise $S=\sum(Y_i-b_0-b_1X_i)^2$.
2. $\frac{\partial S}{\partial b_0}=-2\sum(Y_i-b_0-b_1X_i)=0$: residuals add up to zero, and the line passes through $(\bar X,\bar Y)$.
3. $\frac{\partial S}{\partial b_1}=-2\sum X_i(Y_i-b_0-b_1X_i)=0$: residuals are uncorrelated with $X$.
4. Insert step 2 into step 3: the formula above.
++

!! Example: five observations
$X$: 2, 3, 5, 6, 8; $Y$: 3, 5, 6, 9, 10. $\bar X=4.8$, $\bar Y=6.6$.
1. $\sum(X-\bar X)(Y-\bar Y)=26.6$, $\sum(X-\bar X)^2=22.8$. $\hat b_1=1.167$, $\hat b_0=6.6-1.167\cdot4.8=1.0$.
2. Residual sum of squares SSE 2.17, total SST 33.2. $R^2=1-\frac{2.17}{33.2}=93.5\%$.
3. Standard error of the regression $s_e=\sqrt{\frac{2.17}{3}}=0.850$.
4. Standard error of the slope $\frac{0.850}{\sqrt{22.8}}=0.178$; $t=1.167/0.178=6.56$, critical value with 3 degrees of freedom 3.18: significant.
!!

## Four assumptions
| Assumption | If violated | How to see it |
|---|---|---|
| **Linearity** | wrong slope | residuals form a curve |
| **Constant variance** (homoskedasticity) | standard errors wrong | residuals form a funnel |
| **Independence** of the residuals | standard errors wrong, usually too small | pattern over time |
| **Normality** of the residuals | tests imprecise in small samples | histogram, Q–Q plot |

$X$ need not be normal.

## Analysis of variance (ANOVA)
$$\underbrace{\sum(Y_i-\bar Y)^2}_{SST}=\underbrace{\sum(\hat Y_i-\bar Y)^2}_{SSR}+\underbrace{\sum(Y_i-\hat Y_i)^2}_{SSE}$$
Total variation = explained + unexplained. $R^2=\frac{SSR}{SST}$; with one variable it equals the squared correlation. $F=\frac{SSR/k}{SSE/(n-k-1)}$ tests whether the model explains anything at all; with one variable $F=t^2$: $42.97=6.56^2$.

A high $R^2$ does not prove that the model is right, and a low one does not make it useless. In regressions of single shares on the market 30% is normal, and the beta may still be precise enough.

## Prediction
$$\hat Y_f\pm t\cdot s_f,\qquad s_f=s_e\sqrt{1+\frac1n+\frac{(X_f-\bar X)^2}{\sum(X_i-\bar X)^2}}$$
For $X=7$: $\hat Y=9.17$, $s_f=1.01$, 95% interval $9.17\pm3.21$. Three sources of uncertainty: the noise (1), the estimated level ($1/n$), and the estimated slope, which grows with distance from the mean. Far outside the data (**extrapolation**) the formula promises more than it can deliver.

## Dummy variable
$X$ takes only 0 or 1, e.g. "months with an earnings report". $b_0$ is then the average without, $b_0+b_1$ with; the test of $b_1$ is the test of the difference of two means.

## Curved relations made straight
| Model | Equation | Meaning of the slope |
|---|---|---|
| lin-lin | $Y=b_0+b_1X$ | units per unit |
| log-lin | $\ln Y=b_0+b_1X$ | relative change of $Y$ per unit of $X$: growth |
| lin-log | $Y=b_0+b_1\ln X$ | change of $Y$ if $X$ rises by a certain percentage |
| log-log | $\ln Y=b_0+b_1\ln X$ | **elasticity**: percent per percent |

Models can be compared by $R^2$ only if the dependent variable is the same.

## The most famous regression in finance
Excess return of a share on excess return of the market: the slope is **beta**, the intercept **alpha**, the residual the company-specific risk.

## Calculated by hand
!! Example
Market $X$ (%): −4, −1, 2, 3, 5; share $Y$: −6, −1, 1, 5, 6. Means 1 and 1. $\sum(X-\bar X)(Y-\bar Y)=35+4+0+8+20=67$; $\sum(X-\bar X)^2=25+4+1+4+16=50$. $b_1=1.34$; $b_0=1-1.34=-0.34$.
Predictions: −5.70; −1.68; 2.34; 3.68; 6.36; residuals −0.30; 0.68; −1.34; 1.32; −0.36. SSE 4.22; SST $49+4+0+16+25=94$: $R^2=0.955$. $s_e=\sqrt{\frac{4.22}{3}}=1.19$; $s_{b_1}=\frac{1.19}{\sqrt{50}}=0.168$; $t=7.98$; for $H_0: b_1=1$: $t=2.0$: not distinguishable from 1 with five points.
!!
Prediction interval :: Wider than the confidence interval of the line, for the individual point fluctuates as well; narrowest at the mean of $X$: whoever extrapolates far beyond gets wide intervals and wide errors.
` },
    multireg: {
      t: 'Multiple regression and its diagnosis', d: 'partial effects, adjusted R², joint tests, heteroskedasticity, serial correlation, multicollinearity, influence, logit',
      x: String.raw`
## From the ground up
Flat prices depend not only on area but also on location, floor and year of construction. If you look only at area, you attribute to it things that belong to others: large flats are often in better areas, so part of the "price per square metre" is really location. **Multiple regression** separates the influences: it asks "what does one more square metre cost *with the same location, floor and year*?" This small addition, *everything else being equal*, is the whole point, and the reason why the method is so valuable.

**The most important mistake: omitting something essential.** If a relevant variable is missing that's connected with the others, the remaining coefficients are wrong, however much data one has (**omitted variable bias**). The opposite mistake, too many, is milder: coefficients become uncertain and the model learns chance. That's why $R^2$, which *always* rises with each variable, is unsuitable for choosing; adjusted $R^2$, AIC or BIC punish superfluous ones.

**Three diseases of the residuals.** *Spread changes* (heteroskedasticity): with large companies errors are larger. Coefficients are still right, but the certainty is overestimated: standard errors have to be corrected (White). *Errors depend on their predecessors* (serial correlation): typical of time series: the same cure (Newey–West). *Explanatory variables resemble each other* (multicollinearity): two people carry a sofa; how much does each carry? The sum is certain, the shares aren't. Sign: high $R^2$, but nothing significant individually.

**Yes or no as a variable.** As a cause: a dummy (0/1) shifts the line. As an outcome (bankrupt or not?): a straight line would predict probabilities above 1; hence the S-curve of **logistic regression**: coefficients act on the *odds*.

## In detail
$$Y=b_0+b_1X_1+b_2X_2+\dots+b_kX_k+\varepsilon$$
Each coefficient is a **partial effect**: change of $Y$ if $X_j$ rises by one *and all other variables stay the same*. This is the strength of the method: it separates influences that occur together in reality.

++ What "holding the others constant" means (Frisch–Waugh)
1. Regress $Y$ on all other variables and keep the residuals: what they cannot explain.
2. Regress $X_1$ on the other variables, keep the residuals: what is *new* in $X_1$.
3. The slope between the two residual series is exactly $b_1$.
++

## How good is the model?
$R^2$ never falls when a variable is added, even if it is the number of storks. Therefore:
$$\bar R^2=1-\frac{n-1}{n-k-1}(1-R^2)$$
AIC :: $n\ln\frac{SSE}{n}+2(k+1)$. Prefer the smallest; suited to *forecasting*.
BIC :: $n\ln\frac{SSE}{n}+\ln(n)(k+1)$. Punishes additional variables more strongly; suited to finding the *true* model.

## Tests
Single coefficient: $t=\hat b_j/s_{b_j}$ with $n-k-1$ degrees of freedom. **Several at once** (nested models): does the restricted model (without $q$ variables) lose explanatory power?
$$F=\frac{(SSE_R-SSE_U)/q}{SSE_U/(n-k-1)}$$
A joint test is necessary because several variables can each be insignificant and still be important together.

!! Example
$n=60$, full model with $k=5$: SSE 80; without two variables SSE 92. $F=\frac{(92-80)/2}{80/54}=4.05$. Critical value (2, 54) at 5%: 3.17. The two variables belong in the model.
!!

## Wrong specification
Omitted variable :: If it is correlated with an included one, that one takes over its effect: the coefficient is **biased**, and more data do not help. Bias = effect of the omitted variable × slope of the omitted on the included one.
Superfluous variable :: No bias, but less precision.
Wrong form :: Logarithm or square missing.
Not scaled, pooled :: Different sizes; two different regimes in one sample.

## Heteroskedasticity
The variance of the residuals depends on $X$. Coefficients remain right, standard errors are wrong, usually too *small*. **Test:** Breusch–Pagan: regress squared residuals on the $X$; $nR^2\sim\chi^2_k$; White's test also uses squares and products. **Remedy:** robust (White) standard errors, logarithms, weighted least squares.

## Serial correlation
Today's residual resembles yesterday's. Positive correlation makes standard errors too small: one sees significance that does not exist. If a lagged $Y$ is among the variables, coefficients are wrong too. **Test:** Durbin–Watson $\approx2(1-r)$, near 2 is good; Breusch–Godfrey for several lags. **Remedy:** Newey–West standard errors, include lags.

## Multicollinearity
The $X$ explain each other. Typical sign: high $R^2$ and significant $F$, but no single $t$ is significant. Measure: $VIF_j=\frac{1}{1-R_j^2}$, where $R_j^2$ comes from the regression of $X_j$ on the other variables; above 5 caution, above 10 serious. **Remedy:** drop one, combine, more data, or do nothing if only the forecast matters.

## Influential points
High leverage :: Extreme $X$ value; $h_{ii}>3\frac{k+1}{n}$.
Outlier :: Extreme $Y$; studentised residual beyond about 3.
Cook's distance :: How much do all fitted values change without this point? Above 1, or above $2\sqrt{k/n}$, examine it. Never simply delete: correct it if it is an error, otherwise report both results.

## Qualitative variables
$n$ categories need $n-1$ dummies (otherwise perfect collinearity, the **dummy trap**). **Intercept dummy** shifts the line, **slope dummy** ($D\cdot X$) tilts it.

**Logistic regression:** if $Y$ is yes/no, a straight line can predict −20% or 130%. Instead:
$$\ln\frac{P}{1-P}=b_0+b_1X_1+\dots,\qquad P=\frac1{1+e^{-(b_0+b_1X_1+\dots)}}$$
$e^{b_1}$ is the **odds ratio**. Estimated by maximum likelihood; quality by likelihood ratio test and pseudo-$R^2$.

## Choosing a model in practice
1. Begin with economic reasoning, not with the computer.
2. **General to specific:** start large, remove the least significant one at a time; or **m-fold cross-validation**: choose what predicts best on data that was not used.
3. Examine the residuals.
4. Test out of sample.

## Reading a printout
!! Example
Rent (euros) = 120 + 9.8·m² + 85·balcony − 2.1·age; t values 1.9; 14.2; 2.3; −3.0; n = 180; $R^2=0.74$; F = 167.
Each m² 9.80 *with the same age and balcony*; a balcony 85; each year −2.10. Flat with 60 m², balcony, 20 years: $120+588+85-42=751$. Is the model as a whole significant? $F=\frac{0.74/3}{0.26/176}=167$: yes. If location is missing and new flats are mostly outside, the effect of age is underestimated.
!!
!! Example: logit
$\ln\frac{p}{1-p}=-4.0+0.6\cdot\text{debt/EBITDA}$. At 3: $-2.2$: odds 0.111: $p=10.0\%$; at 5: $-1.0$: $p=26.9\%$. Each additional unit multiplies the odds by $e^{0.6}=1.82$.
!!
` },
    simul: {
      t: 'Simulation: Monte Carlo and bootstrap', d: 'procedure, random numbers, precision, variance reduction, limits',
      x: String.raw`
## From the ground up
How likely is it to win at solitaire? You could think for weeks. Stanisław Ulam, a mathematician recovering in hospital in 1946, had a better idea: play a hundred times and count. This gave rise to the **Monte Carlo method**. If a question is too complicated for a formula, one lets chance play it through many thousands of times on the computer, and looks at how often something happens.

**The recipe always has the same five steps:** describe the uncertain things (what fluctuates, how, and *together with what*); draw random numbers; calculate the result for this one world; repeat; evaluate: average, spread, how many below the threshold. Whether an option, a retirement plan or a dam: only step three changes.

**How accurate is it?** The error falls with the root of the number: 100 times as many runs give one more decimal place. This sounds weak, but has an enormous advantage: it holds *irrespective of how many* uncertain things there are. With three factors other methods are better, with fifty hardly any other exists.

**Tricks make it cheaper.** Use each random number with a plus and a minus sign (**antithetic**): errors largely cancel out. Or simulate something at the same time for which you know the exact answer, and correct by the error you see there (**control variate**). In favourable cases this saves 90% of the work.

**And if I don't know a distribution?** Then draw from the past itself: days at random, with replacement (**bootstrap**). No assumption about the shape, all peculiarities included, but nothing that has never happened.

**The danger is false precision.** A simulation with a million runs gives five decimals, and is still only as good as the assumption that volatility is 18%. *The computer answers precisely the question you asked it, not the one you meant.*

## In detail
If a problem has no formula, one can let chance play it through many times and count.

## Procedure of a Monte Carlo simulation
1. **Define the question** as an expected value: price of an option, probability of ruin, VaR.
2. **Model:** which variables are random, with which distribution and which dependence?
3. **Random numbers:** uniform numbers $u$ from a generator; $x=F^{-1}(u)$ turns them into any distribution (**inverse transform**).
4. **Calculate** the result for this path.
5. **Repeat** and take the average (and quantiles).

Computers do not draw real random numbers but **pseudo-random numbers**: a formula started from a **seed**. The same seed gives the same series, which is useful for checking and for comparing two variants.

!! Example: an Asian option
Share 100, $r=5\%$, $\sigma=20\%$, one year, strike 100, average of 12 month-end prices.
1. Each month: $S_{t+1}=S_t\,e^{(r-\sigma^2/2)\Delta t+\sigma\sqrt{\Delta t}\,z}$ with a new $z$.
2. Average of the path, payoff $\max(\text{average}-100,0)$.
3. Discount by $e^{-0.05}$, average over all paths.
!!

## How precise is it?
$$\text{standard error}=\frac{s}{\sqrt N}$$
Payoffs with a standard deviation of 8 and 10,000 paths: 0.08. For one more digit one needs a hundred times as many. The error does not depend on the number of dimensions: this is the advantage over trees and grids when there are several underlyings.

## Fewer paths for the same precision
Antithetic variates :: For every $z$ also use $-z$. The errors partly cancel if the payoff is monotonic.
Control variate :: Simulate a similar quantity whose value is known, and correct by its error: $\hat c^*=\hat c+b\,(\text{true}_{known}-\text{simulated}_{known})$. For an arithmetic Asian option the geometric one is ideal. The variance falls by the factor $1-\rho^2$.
Importance sampling :: Draw more often where it matters, e.g. in the tail, and correct with weights.
Stratified sampling, Latin hypercube :: Force an even coverage of the distribution.
Quasi-random numbers :: Points that fill space evenly (Sobol, Halton). The error falls almost with $1/N$ instead of $1/\sqrt N$.

## Dependent random numbers
For correlated normal variables use the **Cholesky decomposition**: for two $x_1=z_1$, $x_2=\rho z_1+\sqrt{1-\rho^2}\,z_2$. For other dependencies copulas.

## Bootstrap
Instead of assuming a distribution, one draws from the actual data *with replacement*. **i.i.d. bootstrap:** single observations; destroys time structure. **Circular block bootstrap:** blocks of consecutive observations; keeps clustering of volatility. Length of the blocks about $\sqrt n$. If several series are drawn, always take the same dates, so that correlation is kept.

| | Monte Carlo | Bootstrap | Historical simulation |
|---|---|---|---|
| Source | assumed distribution | observed data, mixed again | observed data in their order |
| Strength | any scenario possible | no distribution needed | easy to explain |
| Weakness | wrong model, wrong result | nothing that has never happened | only one history |

## Limits
Garbage in, garbage out: a million paths do not improve a wrong assumption. American options are difficult, because at each date one would need to know the expected continuation; the solution is regression on the paths (**Longstaff–Schwartz**). The result explains nothing: *why* the price is what it is has to be found by changing the inputs. And small details of the seed or the discretisation can influence the result, so always state the standard error as well.

## A small simulation
!! Example
Retirement capital in 20 years: 100,000 now, 6,000 a year, return 5.5% ± 11% (independent). 10,000 runs: average about 501,000; median 463,000; 5% quantile 249,000; 95%: 880,000. The deterministic calculation gives $100\cdot2.918+6\cdot34.87=501{,}000$. Nobody should say "you will have 500,000": in more than half of all worlds it's less.
Standard error of the mean with 10,000 runs: $\frac{200{,}000}{\sqrt{10{,}000}}=2{,}000$; with 100: 20,000.
!!
Pseudo-random numbers, seed :: Computers calculate "chance" by a formula; the same starting value gives the same sequence: makes results reproducible.
Inverse transform :: Uniform number $u$ → $F^{-1}(u)$: turns uniform into any distribution.
` },
  },
});
