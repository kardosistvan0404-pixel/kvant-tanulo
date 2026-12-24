/* Piaci kockázat: kockázati mértékek, VaR-módszerek, EVT, visszamérés, leképezés, felbontás, korreláció, kopulák, FRTB, stressz. */
KT.theory('mr', {
  sym: [
    ['VaR', 'Value at risk', 'Loss that is not exceeded with a given probability over a given period.'],
    ['ES', 'Expected shortfall', 'Average loss in the cases in which the VaR is exceeded.'],
    ['\\Phi', 'Normal distribution function', 'Probability that a standard normal variable is below the given value.'],
  ],
  mods: {
    measures: {
      t: 'Measuring risk: volatility, VaR, expected shortfall', d: 'definitions, formulas, coherence, spectral measures, choice of parameters, scaling, liquidity adjustment, limits',
      x: String.raw`
How can the danger of a portfolio be put in one number? Every answer omits something. It is therefore worth knowing what each measure sees and what it does not.

## Volatility
Average deviation from the mean. Treats gains and losses alike and is sufficient only for a normal distribution. Two portfolios can have the same volatility, and one of them loses a little often, the other hardly ever, but then everything.

## Value at risk
> With probability $\alpha$ (say 99%) the loss over the horizon will not exceed VaR.
It is a **quantile** of the loss distribution. If gains are normally distributed with mean $\mu$ and standard deviation $\sigma$:
$$VaR_\alpha=-\mu+z_\alpha\,\sigma$$
with $z_{95\%}=1.645$ and $z_{99\%}=2.326$. For a longer horizon with independent days $VaR_T=VaR_1\sqrt T$; the mean grows with $T$, so over a year it may no longer be ignored.
If the *log* returns are normal, a price cannot fall below zero: **lognormal VaR** $=P\,(1-e^{\mu-z\sigma})$, somewhat smaller.
!! Example
Portfolio 10 million, daily volatility 1.2%. $VaR_{99\%}=2.326\cdot1.2\%\cdot10=0.279$ million. Over ten days $0.279\sqrt{10}=0.883$ million. In words: on one day in a hundred we lose more than 279,000. *How much* more, VaR does not say.
!!

## Expected shortfall
The average of the losses beyond VaR:
$$ES_\alpha=\frac{1}{1-\alpha}\int_\alpha^1VaR_u\,du,\qquad\text{normal: }ES_\alpha=-\mu+\sigma\,\frac{\phi(z_\alpha)}{1-\alpha}$$
For 99%: factor 2.665 instead of 2.326; for 97.5%: 2.338, almost the same as the 99% VaR. That is why the supervisors changed from the one to the other without a jump in the normal case. With fat tails the gap widens: this is exactly the information we want.

## What should a good measure be able to do? Coherence
1. **Monotonicity:** whoever always loses more has more risk. 2. **Translation invariance:** adding cash $c$ reduces risk by $c$. 3. **Homogeneity:** twice the position, twice the risk. 4. **Subadditivity:** together no riskier than separately: $\rho(A+B)\le\rho(A)+\rho(B)$.
VaR can violate the fourth.
!! Example: VaR punishes diversification
Two independent bonds, each loses 100 with probability 4%, otherwise nothing. 95% VaR of each: 0, since a loss has probability of only 4%. Together: probability of at least one default $1-0.96^2=7.84\%$: VaR is 100. $100>0+0$. Expected shortfall: each $\frac{0.04\cdot100}{0.05}=80$; together: $\frac{0.0016\cdot200+0.0484\cdot100}{0.05}=103.2\le160$. ES recognises the benefit.
!!
**Spectral measures** weight the quantiles: $M=\int_0^1w(u)\,q(u)\,du$. Coherent if the weights never fall for worse losses. ES gives equal weight in the tail, exponential weights correspond to increasing risk aversion. VaR puts all weight on a single point: not coherent.

## Which parameters?
Level :: 95% for daily control (enough exceptions to test), 99% for limits and capital, 99.9% for credit and solvency (hardly testable). Horizon: as long as it takes to close or hedge the position.
**Liquidity:** add the cost of closing:
$$LVaR=VaR+\tfrac12\,P\,(\mu_s+k\,\sigma_s)$$
$\mu_s$ average relative spread, $\sigma_s$ its volatility. For 10 million, spread 0.5% ± 0.2%, $k=3$: $+0.055$ million: 20% more.

## Limits of VaR
Says nothing about the size beyond; depends on the past window; invites to hide risks just behind the limit (sale of far out-of-the-money options); procyclical: calm times → low VaR → more positions. A number for *ordinary bad* days. Extraordinary ones need stress tests.
` },
    methods: {
      t: 'Three ways to calculate VaR', d: 'delta-normal, delta-gamma, historical simulation, Monte Carlo, with a worked example, precision, comparison',
      x: String.raw`
VaR requires a distribution of gains and losses. The three methods differ only in *where they get it from*.

## 1. Parametric (delta-normal, variance–covariance)
Assume: risk factors normally distributed, position linear in the factors.
$$\sigma_P^2=\sum_i\sum_j\delta_i\delta_j\,\rho_{ij}\sigma_i\sigma_j,\qquad VaR=z_\alpha\,\sigma_P$$
$\delta_i$: change in value of the portfolio in money per unit (or per 100%) of factor $i$.
!! Example
6 million in shares (daily volatility 1.5%) and 4 million in bonds (0.5%), correlation −0.2.
1. In money: 90,000 and 20,000.
2. Variance $90^2+20^2+2(-0.2)90\cdot20=8{,}100+400-720=7{,}780$, root 88.2 thousand.
3. $VaR_{99\%}=2.326\cdot88.2=205{,}000$. Sum of the individual ones: 255,900. **Diversification benefit** 50,900.
!!
Quick, transparent, can be split into contributions. Fails with options and fat tails. **Delta–gamma:** $\Delta V\approx\delta\,\Delta S+\tfrac12\Gamma(\Delta S)^2$; the distribution becomes skewed; quantile by **Cornish–Fisher** from skewness $\xi$: $z'=z+\tfrac16(z^2-1)\xi$.
Volatility from equal weights or **EWMA/GARCH**: today's instead of average weather.

## 2. Historical simulation
Take the last $n$ days (500, say), apply each day's changes in the factors to *today's* portfolio, sort the losses.
$$VaR_{99\%}\text{ with }n=500:\text{ the 6th largest loss (or 5th, by convention)}$$
No assumption about the distribution, correlations and fat tails contained automatically, easily explained. Weakness: the future resembles exactly this window; few data in the tail; **ghost effect**: when an extreme day leaves the window, VaR jumps without reason.
!! Example
The six largest losses among 500 days: 412, 365, 330, 301, 284, 270 (thousand). $VaR_{99\%}=270$; $ES$ = average of the five larger ones: $338.4$.
!!

## 3. Monte Carlo
Choose processes and parameters, simulate thousands of paths, revalue the portfolio, sort. Can do everything: paths, options, time-varying volatility, fat tails. Price: computing time, model risk ("garbage in…").
Full revaluation :: Every derivative is repriced in each scenario: exact, slow. **Grid** or delta–gamma approximation: fast.
Correlated random numbers with Cholesky: see simulation.

## How exact is the number?
Every VaR is an *estimate*. Standard error of a quantile:
$$SE(q)=\frac{1}{f(q)}\sqrt{\frac{p(1-p)}{n}}$$
$f(q)$: density at the quantile. For the normal distribution, 99%, 500 days: $f=0.0267/\sigma$: $SE=\frac{1}{0.0267}\sqrt{\frac{0.0099}{500}}\,\sigma=0.167\,\sigma$: a VaR of 2.33σ has a range of ±0.33σ, i.e. ±14%. With 97.5% the range would be smaller. Stating VaR to six digits therefore is self-deception.
ES is harder to estimate than VaR when tails are fat, since it depends on a few extreme values.

## Which one?
| | Parametric | Historical | Monte Carlo |
|---|---|---|---|
| Options | poor | good | good |
| Fat tails | no | as in the window | if modelled |
| Speed | very high | medium | low |
| Explained to the board | medium | easy | hard |
| Danger | normality | window | model |
**QQ plot:** sample quantiles against theoretical ones: straight line = distribution fits; an S-shape at the ends = fat tails.
In practice banks usually use historical simulation with extensions, and stress tests in addition.
` },
    nonparam: {
      t: 'Better historical simulation', d: 'bootstrap, density estimation, age-, volatility-, correlation-weighted, filtered simulation with examples',
      x: String.raw`
Plain historical simulation treats a day 499 days ago like yesterday, and a day from a calm year like one from a crisis. The refinements correct this *without* giving up the advantage of having no distribution assumption.

## Bootstrap
Draw at random with replacement $n$ values from the sample, calculate VaR (or ES); repeat 1,000 times; average. Gives a smoother estimate and, for free, a **confidence interval**.
Requires independent data; if volatility clusters, draw *blocks* of days.

## Smoothing the density
The histogram has steps: between the 5th and 6th largest loss there is nothing. Connect the midpoints by lines (or use **kernel density**) and VaR can be read for *every* level.

## Four kinds of weights
**Age** (Boudoukh, Richardson, Whitelaw): weight of a day $i$ days ago
$$w_i=\frac{\lambda^{i-1}(1-\lambda)}{1-\lambda^n}$$
Sort losses, add weights until 1% is reached.
!! Example
$\lambda=0.98$, $n=100$: denominator 0.8674. Largest loss 30 days ago: weight $\frac{0.98^{29}\cdot0.02}{0.8674}=1.28\%$: alone more than 1%: VaR 99% = this loss. In 40 days its weight is 0.57%: VaR falls gradually instead of jumping.
!!
**Volatility** (Hull and White): scale old returns to today's volatility:
$$r_i^*=r_i\,\frac{\sigma_{today}}{\sigma_i}$$
A fall of 3% on a day with volatility 1% corresponds, with today's 2%, to one of 6%. So VaR can exceed the largest loss of the sample. Usually the most successful of the simple methods.
**Correlation:** in addition adapt the correlation matrix to today's: $r^*=r\,\bar A A^{-1}$ ($A$, $\bar A$: matrix roots of the old and new covariance).
**Filtered simulation:** 1. Fit a GARCH model. 2. Divide returns by the volatility of the day: standardised residuals, nearly independent. 3. Draw from these (bootstrap). 4. Multiply with volatility forecast by the model, step by step for several days.
!! Example: two days, filtered
Forecast volatility today 1.5%. Drawn residual −2.1: return −3.15%. GARCH: $\sigma^2=0.000002+0.08\cdot0.0315^2+0.90\cdot0.015^2=0.000284$: 1.68%. Second draw +0.4: +0.67%. Total −2.5%. After 10,000 such pairs we have the two-day distribution, with *volatility reacting to shocks* and without the root-of-time rule.
!!

## Advantages and disadvantages of the non-parametric
**For:** intuitive, no distribution, uses existing data, fat tails and skewness contained, also for options, easy to report, can be refined.
**Against:** dependent on the sample (too calm or too stormy), slow with structural breaks, no loss beyond the largest one (except volatility-weighted), long history needed: 99% ES with 250 days rests on two or three values.
| Property of the method | plain | age | volatility | filtered |
|---|---|---|---|---|
| Reacts to today's volatility | hardly | somewhat | yes | yes |
| Ghost effect | yes | small | small | small |
| Losses above the historical maximum | no | no | yes | yes |
| Several days | root rule | root rule | root rule | directly |

A compromise with **extreme value theory**: middle of the distribution from history, the outermost tail from a fitted function.
` },
    evt: {
      t: 'Extreme value theory', d: 'block maxima, GEV, peaks over threshold, GPD, tail index, Hill, VaR and ES formulas, multivariate, limits',
      x: String.raw`
Dykes are built for a flood that occurs once in a thousand years, although only a hundred years of data exist. The mathematics behind it also answers the question of how large a loss can be on a day worse than any yet seen.

**Basic idea:** averages obey the central limit theorem, whatever the distribution. *Extremes* also obey a limit theorem, but a different one. So one need not know the entire distribution in order to describe its end.

## Way 1: block maxima
Divide the data in blocks (years, quarters), take the largest loss of each. The distribution of these maxima tends to the **generalised extreme value distribution (GEV)**:
$$F(x)=\exp\left[-\left(1+\xi\,\frac{x-\mu}{\sigma}\right)^{-1/\xi}\right]$$
$\mu$ location, $\sigma$ scale, and $\xi$ (**tail index**) decides on everything:
| $\xi$ | Name | Tail | Examples |
|---|---|---|---|
| > 0 | Fréchet | heavy (power law) | shares, currencies, operational losses |
| 0 | Gumbel | light | normal, lognormal |
| < 0 | Weibull | finite end | |
For financial data typically $\xi=0.2$ to 0.4. Moments of order higher than $1/\xi$ do not exist: with $\xi=0.35$ no kurtosis, hardly skewness.
Disadvantage: wastes data (the second-worst day of a year is ignored although worse than another year's maximum).

## Way 2: peaks over threshold (POT)
Take *all* losses above a high threshold $u$. The distribution of the excesses tends to the **generalised Pareto distribution (GPD)**:
$$G(y)=1-\left(1+\frac{\xi y}{\beta}\right)^{-1/\xi}$$
With $n$ observations, $N_u$ of them above $u$:
$$VaR_\alpha=u+\frac\beta\xi\left[\left(\frac{n}{N_u}(1-\alpha)\right)^{-\xi}-1\right]$$
$$ES_\alpha=\frac{VaR_\alpha}{1-\xi}+\frac{\beta-\xi u}{1-\xi}$$
!! Example
Losses in per cent: $u=2$, 5% of days above it, $\beta=0.8$, $\xi=0.25$.
1. 99%: $\left(\frac{0.01}{0.05}\right)^{-0.25}=1.495$; $VaR=2+3.2\cdot0.495=3.59$.
2. $ES=\frac{3.59}{0.75}+\frac{0.8-0.5}{0.75}=4.78+0.40=5.18$.
3. 99.9%: $0.02^{-0.25}=2.659$: $VaR=7.31$. A normal distribution with the same 99% value would have $3.59\cdot\frac{3.09}{2.326}=4.77$. The further out, the larger the error of normality.
!!

**The threshold** is a compromise: high = theory applies, but few data (variance); low = many data, theory does not apply (bias). Aid: *mean excess plot* (becomes a straight line where the GPD holds), usually 5 to 10% of the data.

**Hill estimator** for $\xi$ from the $k$ largest losses:
$$\hat\xi=\frac1k\sum_{i=1}^{k}\ln X_{(i)}-\ln X_{(k+1)}$$
Hill plot against $k$: choose where it is stable. For losses 9, 7, 6, 5 and next 4: $\frac{2.197+1.946+1.792+1.609}{4}-1.386=0.500$.

## Dependence
Extremes come in clusters: either first remove volatility (GARCH) and apply EVT to the residuals (**conditional EVT**), or use the **extremal index** for the number of independent clusters.
**Several risks:** what matters is whether extremes occur *together*: **tail dependence**. Correlation says little about it; extreme value copulas do.

## What EVT cannot do
It extrapolates from the known tail; a change of regime or an event without precedent is not in it. Results at 99.97% have enormous confidence intervals: report them. It helps to be honest: with EVT one says *how* one extrapolates; without it one does so without noticing.
` },
    backtest: {
      t: 'Checking VaR models', d: 'exceptions, binomial test, Kupiec, Christoffersen, Basel zones, power, PIT, tests of ES, validation',
      x: String.raw`
A VaR forecast is a claim that can be examined: at 99%, losses should exceed it on 1% of days. More often: the model underestimates risk. *Rarer* is also a fault: capital is wasted.

## Counting exceptions
With $T$ days and probability $p$ the number $N$ is binomially distributed: mean $pT$, variance $p(1-p)T$. For large $T$:
$$z=\frac{N-pT}{\sqrt{p(1-p)T}}$$
!! Example
250 days, 99%: expected 2.5. Observed 6: $z=\frac{3.5}{1.573}=2.22>1.96$: reject. Exactly calculated, the probability of six or more is 4.1%.
!!
**Which profit?** *Clean* (hypothetical: yesterday's portfolio unchanged) or *dirty* (actual, with new trades and fees). The model describes the frozen portfolio, therefore test the clean one too.

## Two possible errors
| | Model right | Model wrong |
|---|---|---|
| Accepted | ✓ | **type II** (dangerous) |
| Rejected | **type I** (unfair) | ✓ |
With one year of data at 99% tests have little **power**: a model with a true coverage of only 98% would pass often. Remedies: longer period, 95% level for testing, more desks.

## Basel's traffic light (250 days, 99%)
| Zone | Exceptions | Addition to the multiplier 1.5 (formerly 3) |
|---|---|---|
| Green | 0 to 4 | 0 |
| Yellow | 5 to 9 | 0.20 to 0.42 (formerly 0.40 to 0.85) |
| Red | 10 and more | 0.50 (formerly 1.00) |
For yellow the cause decides: model integrity, insufficient accuracy, intraday trading, or bad luck.

## Likelihood ratio tests
**Kupiec (unconditional coverage):**
$$LR_{uc}=-2\ln\frac{(1-p)^{T-N}p^N}{(1-\hat p)^{T-N}\hat p^N}\sim\chi^2(1),\qquad\hat p=\frac NT$$
Reject above 3.84. In the example: 3.56: not quite: two tests, two answers near the limit.
**Christoffersen (independence):** exceptions must not come in clusters. Probability of an exception after an exception $\pi_{11}$ equal to that after a normal day $\pi_{01}$? $LR_{ind}\sim\chi^2(1)$. **Conditional coverage:** $LR_{cc}=LR_{uc}+LR_{ind}\sim\chi^2(2)$, limit 5.99.
!! Example of clustering
Five exceptions in a year seem fine. But all five occurred in the same two weeks of March: the model reacts too slowly to rising volatility: the bank was unprotected precisely when it mattered.
!!

## More than yes or no: PIT
Counting discards information: a loss of 1.01 VaR and of 5 VaR count the same. **Probability integral transform:** what probability did yesterday's forecast assign to values below today's result?
$$u_t=F_{t}(R_t)$$
If the distribution is right, all $u_t$ are *uniform* between 0 and 1 and independent. Histogram: U-shape = tails underestimated; hump = overestimated; sloping = mean wrong. Tests: Kolmogorov–Smirnov, Anderson–Darling (emphasises the tails), **Berkowitz**: $z_t=\Phi^{-1}(u_t)$ should be standard normal without autocorrelation: likelihood ratio test for mean 0, variance 1, $\rho=0$: $\chi^2(3)$; also only for the tail.

## Testing expected shortfall
Not *elicitable* by itself, therefore jointly with VaR. Simple: average of loss ÷ ES on exception days should be 1. Acerbi–Székely: $Z=\frac{1}{T(1-\alpha)}\sum\frac{L_t\,I_t}{ES_t}-1$: zero expected, positive: underestimated. Or several VaR levels at the same time (97.5%, 99%, 99.5%), as an approximation.

## Validation is more than a backtest
Data (missing values, proxies for new products, stale prices); method; implementation (independent recalculation); **sensitivity** (window, weighting); **benchmarking** against another model on the same portfolio; use (limits understood?). A model may pass its test and yet be wrong for the portfolio one will have tomorrow.
` },
    mapping: {
      t: 'Mapping positions to risk factors', d: 'why, principles, bonds in three ways, forwards, FRA, swaps, options, shares, tracking error',
      x: String.raw`
A bank has a hundred thousand positions, but not a hundred thousand independent risks. **Mapping** replaces each position by exposures to a few hundred **risk factors**: like describing any colour by red, green and blue.

## Why?
Complete histories are missing (new bond, unlisted share); the number of correlations would explode ($\frac{n(n-1)}2$); risk should be aggregated in the same language.
**Steps:** 1. Choose factors. 2. Exposure of every position to each factor. 3. Add exposures. 4. VaR from factor covariances.
How many factors? Too few: specific risk disappears from view; too many: slow, unstable. Test: is the remainder small?

## Bonds: three degrees of precision
| Method | Representation | Weakness |
|---|---|---|
| **Principal** | only repayment at average maturity | ignores coupons: overstated |
| **Duration** | one zero bond with the same duration | better |
| **Cash flow** | every payment on its own node | exact |
!! Example
Portfolio: 80 million of a two-year and 120 million of an eight-year bond (coupon 4%, both at par, flat curve). Average maturity 5.6 years; duration 4.99.
Risk of zero bonds by year (95%, monthly): 1y 0.42%, 2y 0.86%, 3y 1.28%, 4y 1.68%, 5y 2.05%, 6y 2.40%, 7y 2.72%, 8y 3.01%.
- Principal (5.6 years, interpolated 2.26%): $200\cdot2.26\%=4.52$.
- Duration (4.99 years, 2.045%): 4.09.
- Cash flow, all nodes moving together: 3.87; with correlations slightly below one between neighbouring years: 3.81.
!!
The remainder between the last two is diversification along the curve.

## Derivatives are packages
**Currency forward** (long): foreign bill + short domestic bill + spot currency: $f_t=Se^{-r_f\tau}-Ke^{-r\tau}$. Three factors, spot dominates.
**FRA** $T_1\times T_2$: long one zero, short the other. **Swap:** fixed bond minus floating bond; the floating one has hardly any rate risk just after a reset. **Commodity forward:** price of the relevant maturity (short ones fluctuate more: *Samuelson*).
**Options:** locally $\Delta$ shares and a loan $K e^{-rT}N(d_2)$: delta mapping. Only valid for small movements: for a straddle it says "no risk". There use gamma, vega or full revaluation.

## Shares
$R_i=\alpha+\beta_iR_M+\varepsilon$: map $\beta_i\times$ amount to the index. Specific risk is missing: fine for 500 shares, not for five.
!! Example
Five shares of 2 million each, betas 0.8; 1.0; 1.1; 1.3; 1.5: market exposure $2\cdot5.7=11.4$ million. Market volatility 1.1% a day: 125,400. Specific 1.5% each: $2\text{m}\cdot1.5\%\sqrt5=67{,}100$. Together 142,200: without the specific part 12% too low.
!!

## Relative to a benchmark
Subtract the benchmark positions, map the *difference*: **tracking error VaR**. A portfolio can have the same duration and still differ (barbell instead of bullet): risk relative to the index then comes only from twists of the curve. Minimum absolute VaR and minimum relative VaR are different portfolios.

## Stress on the mapping
Each factor moved to its worst quantile *simultaneously* (correlation 1): undiversified VaR. If this is 40% above the diversified one, much depends on correlations staying as they are.

**The most dangerous sentence** in a risk department is "we use a proxy": in 2007 AAA mortgage tranches were mapped to AAA corporate bonds. The mapping was simple, and the risk invisible.
` },
    decomp: {
      t: 'Splitting risk: marginal, incremental, component VaR and budgets', d: 'definitions, two-asset example, best hedge, optimum, risk budgeting for funds, monitoring, guidelines',
      x: String.raw`
"Our VaR is 2 million." The next question is always: *Where does it come from, and what should I change?*

## Individual and diversified
Individual VaR :: $VaR_i=z\,\sigma_i\,|w_i|\,W$. Undiversified: their sum (all correlations 1). Diversified:
$$VaR_P=\sqrt{\sum_i\sum_jVaR_i\,VaR_j\,\rho_{ij}}$$
With $\rho=0$: $\sqrt{VaR_1^2+VaR_2^2}$. For short positions the sign of the correlation reverses.

## Three questions, three measures
**Marginal VaR:** what does *one more* unit do?
$$MVaR_i=\frac{\partial VaR}{\partial x_i}=z\,\frac{Cov(R_i,R_P)}{\sigma_P}=\frac{VaR_P}{W}\,\beta_i$$
**Component VaR:** how much of the total belongs to position $i$?
$$CVaR_i=MVaR_i\cdot x_i=VaR_P\,w_i\beta_i,\qquad\sum CVaR_i=VaR_P$$
**Incremental VaR:** how does VaR change if I add trade $a$? Exact: recalculate everything; approximation for small trades: $MVaR\cdot a$.

!! Example
Position A: 4 million with volatility 6%; position B: 1.5 million with 12%; uncorrelated, 95%.
1. $\sigma$ in money: 240,000 and 180,000; together $\sqrt{240^2+180^2}=300$ thousand. $VaR=1.645\cdot300{,}000=493{,}500$. Individual: 394,800 and 296,100; sum 690,900.
2. $MVaR$: A $1.645\cdot\frac{0.0036\cdot4\text{m}}{300{,}000}=0.0790$; B $1.645\cdot\frac{0.0144\cdot1.5\text{m}}{300{,}000}=0.1184$.
3. Components: 315,800 (64%) and 177,700 (36%). Sum 493,500. ✓
B has 27% of the money but 36% of the risk, and one more euro in B adds 1.5 times as much risk as one in A.
!!

**Best hedge:** the amount at which the risk is lowest: $a^*=-W\,\beta_a\frac{\sigma_P^2}{\sigma_a^2}$.

## From minimum risk to the optimal portfolio
Minimum risk: all *marginal* VaR equal. Optimum (highest Sharpe ratio): ratio of excess return to marginal VaR equal for all:
$$\frac{E(R_i)-R_f}{MVaR_i}=\text{constant}$$
If one position has more return per unit of marginal risk than another: increase it.

## Risk budgeting
The board decides *how much risk*, not only how much money, each part may use.
!! Example: fund with 1,000 million
Total volatility allowed 10%, i.e. VaR 95% $=164.5$. Allocated to classes as *individual* VaR: shares 130, bonds 60, alternatives 50: sum 240, and with the actual (slightly positive) correlations diversified 164. Within shares manager A gets tracking error 4% on 200, B 6% on 100: with independent managers $\sqrt{8^2+6^2}=10$ million volatility.
Optimal distribution among independent managers: $\omega_i\propto\frac{IR_i}{\text{TE}_i}$: the best information ratio receives the most risk.
!!
Absolute risk :: loss in money.
Relative :: Against the benchmark.
Policy-mix risk :: From the strategic allocation (usually 90%+).
Active-management risk :: From deviations.
Funding risk (pension fund) :: Assets against liabilities: surplus at risk.

## Three legs of the stool
**Plan** (what do we expect, which losses can we bear?), **budget** (how much where?), **monitoring** (is it within the plan?). Alarm bands: tracking error green up to 4%, amber 6%, red above. *Liquidity duration* = shares held ÷ (15% of average daily volume): days until sold: 3 million shares, volume 2 million: 10 days.
**Questions for each deviation:** intentional? Within competence? Rewarded?

VaR in guidelines complements classic limits ("no more than 5% per issuer"), which ignore leverage, correlation and derivatives. Hedge funds: positions change quickly, leverage, illiquidity: here VaR from monthly returns is misleading; need position data.
` },
    corr: {
      t: 'Correlation risk', d: 'where it hides, wrong-way, multi-asset options, correlation swap, empirical behaviour, mean reversion, stress',
      x: String.raw`
Correlation is not a price, does not appear on any screen, and yet decides on the value and risk of whole classes of products. **Correlation risk**: loss from an unfavourable change in how things move together.

## Where does it hide?
| Place | Effect of rising correlation |
|---|---|
| Portfolio of shares | diversification falls, VaR rises |
| Pairs trade, long/short | risk falls |
| Loan portfolio, senior tranche | more joint defaults: worse; equity tranche: better |
| CDS with a related guarantor | protection worth less (**wrong-way risk**) |
| Basket options | dearer (call on an average); worst-of options: change |
| Bank as a whole | everything goes wrong at once |
!! Example: CDS with the wrong partner
Protection on a Spanish bank bought from another Spanish bank. If the correlation of their defaults rises, protection loses value although the spread of the reference rises. In the extreme it is worthless exactly when it is needed.
!!

## Options on several assets
| Option | Payoff | Correlation higher |
|---|---|---|
| Better of two | $\max(S_1,S_2)$ | cheaper |
| Call on the maximum | $\max(\max(S_1,S_2)-K,0)$ | cheaper |
| Exchange | $\max(S_2-S_1,0)$ | cheaper |
| Call on the minimum | | dearer |
| Basket call | $\max(\sum w_iS_i-K,0)$ | dearer |
| Quanto | foreign payoff at a fixed rate | depends on sign |
Exchange option volatility: $\sqrt{\sigma_1^2+\sigma_2^2-2\rho\sigma_1\sigma_2}$: 20% and 25%, $\rho$ 0.5 → 22.9%; $\rho$ 0.9 → 11.2%: value halves.

**Correlation swap:** pays $N(\rho_{realised}-\rho_{fixed})$ with
$$\rho_{realised}=\frac{2}{n^2-n}\sum_{i>j}\rho_{ij}$$
Three shares with pairwise 0.45, 0.25, 0.35: average 0.35; fixed 0.22, notional 2 million: 260,000. Alternatively: buy call on the index and sell calls on the shares, or variance swaps.

## How does correlation behave? Data of the Dow, since 1972
- **Level** depends on the economy: about 27% in expansions, 33% in normal times, 37% in recessions.
- **Volatility of correlation** highest in normal times and recessions, lowest in expansions.
- Strong **mean reversion**: about 78% a month; autocorrelation 22%: together 100%.
- Distribution: neither normal nor lognormal: *Johnson SB* (bounded) fits best for shares; for default probabilities also; bond correlations: higher, mean reversion weaker (26%), generalised extreme value distribution.
$$\Delta\rho_t=a\,(\bar\rho-\rho_{t-1})\Delta t+\sigma_\rho\,\varepsilon\sqrt{\Delta t}$$
Regression $\rho_t-\rho_{t-1}=\alpha+b\,\rho_{t-1}$: slope $-a$. If $b=-0.60$, $\alpha=0.21$: long-term mean $0.21/0.60=0.35$. From 0.50: expected next month $0.50-0.60\cdot0.15=0.41$.

## Practice of crises
In October 2008 almost everything rose to 0.8 and above; in 2022 the correlation of bonds and shares changed sign. Consequence: use correlations of *stress periods* for capital, test ±0.2 and "all to 0.9", limit concentrations (**concentration ratio**: 1/number of equal debtors: 100 debtors 0.01), and hold hedges that do not depend on correlation.
!! Example: concentration and correlation
Ten loans of 1 million, each with default probability 5%, independent: probability that all fail $0.05^{10}\approx10^{-13}$. With perfect dependence 5%. The *expected* loss is the same in both cases: 0.5 million. Only the shape differs.
!!
**Limits of Pearson's coefficient:** measures only *linear* connection ($Y=X^2$: zero), depends on outliers, says nothing about the tail. Alternatives: rank correlations, copulas.
` },
    copulas: {
      t: 'Copulas and joint default', d: 'idea, Sklar, Gaussian and t copula, step-by-step example, default times, one-factor model, tail dependence, 2008',
      x: String.raw`
We know how each of two companies behaves on its own. How do we join them to a *common* distribution if they do not follow the normal law? A **copula** is the glue: it separates the *behaviour of each* from their *dependence*.

## Sklar's theorem
Every joint distribution can be written as
$$F(x_1,\dots,x_n)=C\left(F_1(x_1),\dots,F_n(x_n)\right)$$
$C$ is a distribution on the unit cube with uniform margins. So: turn each variable into its own quantile $u_i=F_i(x_i)$ (a number between 0 and 1), and connect the quantiles.

## Gaussian copula
Transform the quantiles to normal ones and use the multivariate normal distribution:
$$C(u_1,u_2)=M_2\left(\Phi^{-1}(u_1),\Phi^{-1}(u_2);\rho\right)$$
!! Example: probability of joint default
Company X defaults within a year with probability 5%, company Y with 12%. Correlation of their asset values 0.35.
1. Quantiles: $\Phi^{-1}(0.05)=-1.645$; $\Phi^{-1}(0.12)=-1.175$.
2. $M_2(-1.645,-1.175;0.35)=1.58\%$.
Independent: $0.05\cdot0.12=0.60\%$. Correlation multiplies the danger by more than two and a half. (In a table of cumulative probabilities one can read off any combination of years in this way.)
!!

## Time to default
1. Draw correlated normal numbers $x_1,x_2$ (Cholesky). 2. $u_i=\Phi(x_i)$. 3. Find in the default curve the time with $Q_i(\tau_i)=u_i$.
!! Example
Cumulative probabilities: year 1 5%, year 2 11%, year 3 16.5%. Random number $u=0.08$: between year 1 and 2: $1+\frac{0.08-0.05}{0.06}=1.5$ years. If $u$ is above the ten-year value: no default in this run.
!!
Repeat 100,000 times: distribution of losses, prices of CDO tranches.

## One factor for many debtors
$$x_i=\sqrt\rho\,M+\sqrt{1-\rho}\,Z_i$$
Common factor $M$ (economy), own part $Z_i$. *Conditional on* $M$ all are independent:
$$PD(M)=\Phi\left(\frac{\Phi^{-1}(PD)-\sqrt\rho\,M}{\sqrt{1-\rho}}\right)$$
$PD=2\%$, $\rho=0.15$, terrible year $M=-3.09$: $\Phi\left(\frac{-2.054+1.197}{0.922}\right)=\Phi(-0.929)=17.6\%$. This is the core of the Basel formula for credit risk.

## Tail dependence: the weakness
$$\lambda=\lim_{u\to0}P(U_2<u\mid U_1<u)$$
For the **Gaussian copula** $\lambda=0$ for all $\rho<1$: in the furthest corner events become independent. Reality is the opposite.
**Student t copula:** a common random denominator produces joint extremes: with $\nu=4$, $\rho=0.5$: $\lambda=0.25$. Others: Clayton (dependence below), Gumbel (above), Frank (none). Archimedean ones have only one parameter: too few for many different debtors.

## What happened in 2008
Li's article (2000) made CDO pricing simple: *one* number, the correlation. The market used it like implied volatility: **compound** and **base correlation**; different for each tranche (*smile*): a sign that the model was wrong. Errors were human: calibrated on a few calm years, house prices only rising, static (no change over time), only one correlation for hundreds of debtors, and results believed because everybody used the same formula.
**Better:** stochastic correlation, dynamic factor models, t copula, stress of $\rho$; and to ask what the model cannot see.

**Rank correlations** needed for copulas: Spearman, Kendall: $\tau=\frac{\text{concordant}-\text{discordant}}{\text{pairs}}$; for the Gaussian copula $\rho=\sin\left(\frac\pi2\tau\right)$.
` },
    frtb: {
      t: 'Trading book rules (FRTB)', d: 'boundary, standardised approach, sensitivities, internal models, liquidity horizons, desk approval, NMRF, default risk',
      x: String.raw`
In 2007 and 2008 banks lost several times the capital held for their trading books. The first repair (Basel 2.5: additional stressed VaR) was a patch; the **Fundamental Review of the Trading Book** is the rebuilding.

## What was wrong?
VaR does not see the tail; every asset had ten days, as if a tranche could be sold like a share; banks moved positions between banking and trading book according to where less capital was needed; standard and internal model had nothing to do with each other.

## The boundary
Trading book: held for resale, price differences, hedging; fair value daily. Banking book: held to collect. Lists of presumption (market making, listed shares: trading); **change only with permission of the supervisor and without capital advantage**. Internal risk transfers are regulated.

## Standardised approach: three parts
**1. Sensitivities:** delta, vega, curvature in seven risk classes (rates, credit in three forms, equity, commodities, FX).
$$WS_k=RW_k\,s_k,\qquad K_b=\sqrt{\sum_kWS_k^2+\sum_{k\ne l}\rho_{kl}WS_kWS_l},\qquad\text{Delta}=\sqrt{\sum_bK_b^2+\sum_{b\ne c}\gamma_{bc}S_bS_c}$$
Calculated with low, medium and high correlation; the *largest* counts.
!! Example
Two bonds of the same bucket: sensitivities (value change per 1.00 = 100% rate change) +50 million and −40 million; risk weights 1.1% and 1.1%; correlation 0.97. $WS$: 0.55 and −0.44. $K=\sqrt{0.3025+0.1936-2\cdot0.97\cdot0.242}=\sqrt{0.0266}=0.163$ million. A hedge, but not a perfect one: that costs capital.
!!
**2. Default risk charge:** jump to default: LGD × notional (senior 75%, shares 100%), net long and short, risk weight by rating.
**3. Residual risk add-on:** 1% of notional for exotic underlyings, 0.1% for others (gap, correlation, behavioural risk).

## Internal models approach
**Expected shortfall at 97.5%** instead of 99% VaR, calibrated to the worst year in the past (since 2007).
$$ES=ES_{R,S}\cdot\max\left(\frac{ES_{F,C}}{ES_{R,C}},1\right)$$
$R$ reduced set of factors with long history, $F$ full set, $S$ stressed period, $C$ current.
**Liquidity horizons** 10, 20, 40, 60, 120 days:
$$ES=\sqrt{\sum_j\left(ES_j\sqrt{\frac{LH_j-LH_{j-1}}{10}}\right)^2}$$
$ES_1$ all factors, $ES_2$ only those with horizon ≥ 20, etc.
!! Example
$ES_1=10$ (all), $ES_2=6$ (≥ 20 days), $ES_3=4$ (≥ 40). $\sqrt{10^2+6^2\cdot1+4^2\cdot2}=\sqrt{168}=12.96$. Large listed shares 10 days, small ones 20; high-yield spreads 60; exotic credit 120.
!!
Total = half with full diversification, half as sum of the separate risk classes, × multiplier 1.5.

## Permission desk by desk
1. **Backtest:** 99% VaR no more than 12 exceptions, 97.5% no more than 30, in 250 days.
2. **P&L attribution:** does the risk model explain the desk's actual theoretical result? Spearman correlation and Kolmogorov–Smirnov: green (above 0.80 and below 0.09), amber, red (below 0.70 or above 0.12) → standardised.
3. **Modellable risk factors:** at least 24 real prices a year, without a gap of 90 days with fewer than 4 (or 100 prices). Otherwise **NMRF**: own stress charge without diversification: often the most expensive part.
Default risk: separate model with 99.9% over a year.

## Consequences
Standardised approach must always be calculated (monthly) and forms a **floor** (72.5% of total RWA). Smaller banks: simplified approach. Fewer internal models, more expensive securitisation, exotic trades. Introduction differs in time from country to country, so check the state in each jurisdiction.
` },
    stress: {
      t: 'Stress tests and scenarios', d: 'purpose, kinds, historical and hypothetical, reverse, plausibility, conditional expectation, stressed VaR, governance',
      x: String.raw`
VaR asks: *What happens on 99 out of 100 days?* A stress test asks: *What happens to us if …?* No probability necessary, but imagination and honesty.

## Kinds
Sensitivity :: One factor: rates +200 basis points. Quick, without a story.
Historical :: October 1987, autumn 2008, March 2020, rates 2022. Credible, but the next crisis is different.
Hypothetical :: War over a shipping lane, collapse of a large bank, cyber attack on payments.
Reverse :: Backwards: *what would have to happen for us to fail?* Finds hidden concentrations.
Worst day of a VaR window, or **stressed VaR/ES**: calibration to a stress year instead of the present: reacts not to calm times.

## Building a scenario
1. Story: what triggers it? 2. **Core factors** (oil +60%). 3. All others: how do they respond? (*Peripheral* factors must fit in.) 4. Revalue the portfolio *fully*. 5. Second round: margin calls, funding, counterparties, behaviour of competitors. 6. Actions of the management: conservative! 7. Conclusion.

**How do the others respond? Conditional expectation.** With mean zero and covariance matrix $\Sigma$, if factors $s$ are set to $x_s$:
$$E(x_o\mid x_s)=\Sigma_{os}\Sigma_{ss}^{-1}x_s$$
!! Example
Shares −30%. Volatility of shares 20%, credit spreads 80 basis points, correlation −0.6: expected change $-0.6\cdot\frac{80}{20}\cdot(-30)=+72$ basis points. With correlations and volatilities of a *stress* period (0.8 and 150 at 35%): +103. Leaving the spread unchanged ("everything else equal") would describe a world that does not exist.
!!

**How plausible is it? Mahalanobis distance:**
$$d^2=x^\top\Sigma^{-1}x$$
Distance from the centre in units that take correlation into account; with $n$ normal factors $d^2\sim\chi^2(n)$. Shares −30% and government bonds −15% at the same time: each alone 1.5 standard deviations, but together with a correlation of −0.3 far less plausible: $\frac{2.25+2.25+2\cdot0.3\cdot2.25}{0.91}=6.43$ instead of 4.5; probability 4% instead of 10.5%.
**Worst scenario** of a given plausibility for a linear portfolio $\delta$: $x^*=-\frac{d\,\Sigma\delta}{\sqrt{\delta^\top\Sigma\delta}}$. Instead of guessing, one lets the portfolio itself say what it fears most. Danger: correlations from calm times.

## What does one do with it?
Set limits; capital buffer; contingency plan; reduce concentration; communicate. A test that never changes a decision is theatre.
VaR and stress combined: assign probability to each scenario (say 0.5%) and add to the historical distribution: then VaR/ES including the unprecedented.
!! Example
500 historical days with total weight 99%, each 0.198%; three scenarios with losses 500 (0.4%), 350 (0.3%), 250 (0.3%). Sorted: 500 (0.4%), 350 (0.7%), largest historical 340 (0.898%), 300 (1.096%): $VaR_{99\%}=300$ instead of 270 without scenarios.
!!

## Supervisory tests
USA: DFAST (yearly, large banks) and CCAR/SCB; Europe: EBA; also ECB climate tests. Severe scenario: unemployment +4 to 6 points, shares −50%, house prices −30%. Result: lowest CET1 ratio over nine quarters.

## Governance
Board approves scenarios and draws conclusions; management performs; independent validation; internal audit. Principles: clear aims, sufficient severity, whole bank, documented, regularly updated, models challenged.
**Typical weaknesses before 2008:** separate per department, too mild ("the board would laugh"), history too short, no second-round effects, results ignored.
` },
  },
});
