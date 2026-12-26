/* Idősorok: stacionaritás, AR/MA/ARMA, trend, egységgyök, kointegráció, volatilitásmodellek. */
KT.theory('ts', {
  sym: [
    ['\\phi_1', 'First autoregressive coefficient', 'How much of today’s value is carried over to tomorrow.'],
    ['\\phi', 'Autoregressive coefficient', 'How much of today’s value is carried over to the next period.'],
    ['\\theta', 'Moving-average coefficient', 'How strongly the last shock still acts today.'],
    ['\\varepsilon_t', 'Shock (white noise)', 'The unpredictable part at time t, with mean zero and constant variance.'],
    ['\\rho_k', 'Autocorrelation at lag k', 'Correlation of the series with itself k periods earlier.'],
    ['\\omega', 'Constant of the GARCH model', 'Long-run variance multiplied by its weight.'],
    ['\\alpha', 'Weight of the last squared return', 'How strongly volatility reacts to news.'],
    ['\\beta', 'Weight of the last variance', 'How persistent volatility is.'],
    ['V_L', 'Long-run variance', 'Level to which the variance returns.'],
    ['\\lambda', 'Decay factor', 'Weight of yesterday’s variance estimate; the closer to 1, the longer the memory.'],
    ['\\sigma', 'Volatility', 'Standard deviation of the return per period.'],
  ],
  mods: {
    stationary: {
      t: 'Stationary time series: AR, MA and ARMA', d: 'stationarity, autocorrelation, white noise, mean reversion, Box–Jenkins, forecasting',
      x: String.raw`
## From the ground up
Look out of the window each morning and note the temperature. After a year you have 365 numbers, but they aren't like 365 rolls of a dice: today resembles yesterday. A **time series** has a memory. If you understand the memory, you can say something about tomorrow. That's all that time series analysis is about: *how much of tomorrow is already contained in today?*

**First the rules must stay the same.** If the climate changes during the observation, the past teaches the wrong thing. A series is called **stationary** if its behaviour (average level, fluctuation, connection between today and tomorrow) does not change over time. It may go up and down, but always according to the same rules. Interest differentials, growth rates and returns are approximately stationary; prices, GDP and price levels aren't: they wander off. For this reason one almost always works with *changes* instead of levels.

**Two simple kinds of memory.** Imagine a swing. *AR (autoregressive)*: today's position depends on yesterday's, plus a push. A push acts for ever but more and more weakly: like echo in a church. *MA (moving average)*: today is a mixture of the current push and the *previous* one. After that the push is completely forgotten: like a splash which has dried after a day. Many real series have both (ARMA).

**How does one tell which it is?** By looking at how strongly the series resembles itself after one, two, three days (**autocorrelation function**). Fades slowly: AR. Drops suddenly to zero: MA. The same picture with "direct influence only" (partial autocorrelation) shows it the other way round.

**What can be predicted?** With a stationary series the forecast for the distant future is always the *mean*. The interesting thing is how fast one gets there. The series pulls like a rubber band back to its average: with an AR coefficient of 0.9 half the distance is covered after 6.6 periods.

## In detail
A **time series** is a sequence of observations in order of time. Its peculiarity: the observations are not independent, and we see each moment only once. To learn from the past, something must remain the same.

## Stationarity
A series is **covariance stationary** if
1. its mean is constant,
2. its variance is constant and finite,
3. its covariance with its own past depends only on the *distance*, not on the date.

Returns and spreads often satisfy this, prices and GDP do not. If it is violated, ordinary regressions give meaningless results.

## Tools
Autocovariance, autocorrelation (ACF) :: $\rho_k=\frac{\text{Cov}(Y_t,Y_{t-k})}{\text{Var}(Y_t)}$: echo of the value $k$ periods earlier.
Partial autocorrelation (PACF) :: Correlation at distance $k$ after the influence of the distances in between has been removed.
White noise :: Mean zero, constant variance, no autocorrelation: nothing left to be explained. The building block of all models, and what residuals should look like.
Lag operator :: $LY_t=Y_{t-1}$. A convenient shorthand: $(1-\phi L)Y_t=\varepsilon_t$.
Wold's theorem :: Every stationary series can be written as a weighted sum of past shocks. This is why ARMA models can approximate all of them.

## Autoregressive model AR(1)
$$Y_t=\delta+\phi Y_{t-1}+\varepsilon_t$$
Today is a part of yesterday plus something new. Stationary only if $|\phi|\lt1$. Then:
$$\text{mean}=\frac{\delta}{1-\phi},\qquad \text{variance}=\frac{\sigma_\varepsilon^2}{1-\phi^2},\qquad \rho_k=\phi^k$$
The series is pulled back to its mean (**mean reversion**): above it, it is expected to fall, below it to rise.

!! Example: forecasting with an AR(1)
$Y_t=1+0.6\,Y_{t-1}+\varepsilon_t$, today 5.
1. Long-run mean $\frac{1}{0.4}=2.5$.
2. Tomorrow: $1+0.6\cdot5=4.0$. Day after: $1+0.6\cdot4=3.4$. Then 3.04. The forecast approaches 2.5, each time by 40% of the distance.
3. **Chain rule of forecasting:** forecasts are inserted for unknown values.
4. Uncertainty grows: the variance of the two-step forecast error is $\sigma^2(1+0.6^2)$, in the long run $\sigma^2/(1-0.36)$.
!!

**AR(p)** uses $p$ past values. ACF declines slowly, PACF breaks off after lag $p$. With two lags cycles are possible.

## Moving-average model MA(1)
$$Y_t=\mu+\varepsilon_t+\theta\varepsilon_{t-1}$$
Shocks act for one more period and then disappear. Always stationary. $\rho_1=\frac{\theta}{1+\theta^2}$, all others zero. Forecast beyond one step: simply the mean. Such series arise from averages over time, for instance from prices of illiquid assets.

## ARMA(p, q)
Both together: often a small ARMA(1,1) explains what would require a long AR model.

| Model | ACF | PACF |
|---|---|---|
| AR(p) | declines gradually | breaks off after $p$ |
| MA(q) | breaks off after $q$ | declines gradually |
| ARMA(p, q) | declines | declines |

## Building a model (Box–Jenkins)
1. Look at the plot. Stationary? If not, transform.
2. ACF and PACF suggest candidates. Limits of significance $\pm\frac{1.96}{\sqrt T}$.
3. Estimate; compare AIC and BIC.
4. Check residuals: are they white noise? **Ljung–Box** test $Q=T(T+2)\sum_{k=1}^{m}\frac{\hat\rho_k^2}{T-k}\sim\chi^2$. (In an AR model Durbin–Watson is not valid; test the autocorrelations of the residuals.)
5. Prefer the simplest model that passes (**parsimony**).
6. Judge by forecasts on data that were not used: **RMSE** out of sample.

## Seasonality
Quarterly sales resemble those of the same quarter last year. Sign: significant autocorrelation at lag 4 (or 12). Add the corresponding lag, or use dummy variables. For quarterly data $Y_t=\delta+\phi_1Y_{t-1}+\phi_4Y_{t-4}+\varepsilon_t$.

## Is the relationship stable?
Coefficients can change over time (**structural break**). A Chow test compares the fit before and after; rolling estimates make the change visible. There is a trade-off: a longer sample gives more precision but may mix different worlds.

## A forecast with memory
!! Example
Inflation (quarterly): $Y_t=0.6+0.7Y_{t-1}+\varepsilon_t$, $\sigma=0.4$. Long-term mean $\frac{0.6}{0.3}=2.0$. Today 3.5. Forecasts: $0.6+2.45=3.05$; 2.74; 2.51; 2.36 … → 2.0. Spread of the forecast error: 0.40; $0.4\sqrt{1+0.49}=0.49$; 0.52; … → $\frac{0.4}{\sqrt{1-0.49}}=0.56$. So beyond a year the forecast is barely better than "about 2, ±1.1".
Half-life $\frac{\ln0.5}{\ln0.7}=1.9$ quarters.
!!
Are the residuals white noise? :: Ljung–Box: $Q=T(T+2)\sum\frac{\hat\rho_k^2}{T-k}$: if significant, there is still memory in them that the model has overlooked.
` },
    nonstat: {
      t: 'Non-stationary series: trend, unit root, cointegration', d: 'deterministic and stochastic trend, random walk, Dickey–Fuller, spurious regression, error correction',
      x: String.raw`
## From the ground up
A drunk leaves the pub. Each step goes in a random direction. Where will they be in an hour? The best forecast is: *where they are now*. Their distance from the pub has no typical size: the longer you wait, the further away they can be. This is a **random walk**, and share prices, exchange rates and many other things resemble it. Nothing calls them back.

**Compare a dog on a lead** whose owner walks straight along the road. The dog runs left and right, but the owner's path pulls it back. That is a series with a **deterministic trend**: shocks pass. With the drunk each shock is permanent. The two pictures may look deceptively similar on paper for 100 days, but have opposite consequences: if output falls in a recession, does it return to the old path (dog), or is the loss for ever (drunk)?

**Why is the difference so important?** Because ordinary statistics is deceived by the drunk. Two drunks who have never met will frequently, purely by chance, stagger in the same direction for an hour: a regression reports a "highly significant relationship" with an $R^2$ of 80%. This **spurious regression** has produced whole libraries of nonsense. Remedy: use changes rather than levels; and test beforehand if there's a unit root (**Dickey–Fuller**).

**The most beautiful special case: a drunk with a dog.** The drunk staggers without a goal, and so does the dog. But the *distance* between them stays limited because of the lead. Two series which each wander, but whose difference returns again and again, are called **cointegrated**: the spot and futures price, short and long rates, shares of two similar companies. Here one may work with levels, and here there's something to be earned: when the lead is taut, bet on it slackening.

**Seasons** are a third kind of non-constancy: ice cream sales rise each summer. Treat with a dummy for each quarter, or compare with the same quarter of the previous year.

## Two kinds of trend
**Deterministic trend:** $Y_t=\delta_0+\delta_1t+\varepsilon_t$. The series follows a line and returns to it after each shock. If growth is constant in percent: **log-linear** $\ln Y_t=\delta_0+\delta_1t+\varepsilon_t$. Remedy: estimate the trend and work with the deviation.

**Stochastic trend (random walk):** $Y_t=Y_{t-1}+\varepsilon_t$, with drift $Y_t=\delta+Y_{t-1}+\varepsilon_t$. It is an AR(1) with $\phi=1$ (**unit root**). Shocks remain for ever, there is no mean to return to, and the variance $t\sigma^2$ grows without limit. The best forecast is today's value (plus drift). Remedy: **differences** $\Delta Y_t=Y_t-Y_{t-1}$. A series that becomes stationary after one difference is **integrated of order one**, I(1).

| | Around a trend line | Random walk |
|---|---|---|
| Effect of a shock | disappears | permanent |
| Forecast uncertainty | limited | grows with $\sqrt h$ |
| Treatment | remove trend | take differences |

Confusing the two is costly: whoever believes that share prices fluctuate around a trend expects a recovery after each fall, for which there is no guarantee.

## Testing: Dickey–Fuller
Subtract $Y_{t-1}$ from both sides of an AR(1):
$$\Delta Y_t=\delta+\gamma Y_{t-1}+\varepsilon_t,\qquad \gamma=\phi-1$$
$H_0$: $\gamma=0$ (unit root) against $\gamma\lt0$ (stationary). The usual t-table does not hold; critical values are more negative (about −2.86 at 5% with a constant instead of −1.65). The **augmented** test (ADF) adds lagged differences, so that the residuals become white noise. If $H_0$ is *not* rejected, that does not prove a unit root: the test has low power against $\phi=0.95$.

## Spurious regression
Two independent random walks regressed on each other often give a high $R^2$ and a large $t$ value. Sign: residuals are strongly autocorrelated. **Rules for regressions between two series:**
1. Neither has a unit root: regression is valid.
2. Only one has: not valid.
3. Both have, and they are *not cointegrated*: not valid; use differences.
4. Both have and are **cointegrated**: valid, describes the long-run relationship.

## Cointegration
Two series wander, but the distance between them does not: like a drunk and a dog on a leash. Formally: $Y$ and $X$ are I(1), but $Y-b_0-b_1X$ is stationary. Examples: spot and futures price, shares of two similar companies, short and long rates.

**Engle–Granger test:** 1. Regress $Y$ on $X$. 2. Test the residuals for a unit root, with special critical values. (**Johansen** for several series.)

**Error correction model:** $\Delta Y_t=a+b\,\Delta X_t-c\,(Y_{t-1}-b_0-b_1X_{t-1})+\varepsilon_t$. $c$ says what part of the deviation is corrected in each period.

**Pairs trading** is based on this: if the spread is two standard deviations from its mean, sell the dear one and buy the cheap one, and wait for the return. **Half-life** of a deviation with AR coefficient $\phi$: $\frac{\ln0.5}{\ln\phi}$; for $\phi=0.9$ per day 6.6 days. The danger: the leash may break (merger, new business model).

## Seasonality
Dummy variables for months or quarters, one fewer than there are seasons. Or seasonal differences $Y_t-Y_{t-4}$. Calendar effects such as the number of working days and movable holidays also belong here.

## Forecasting in levels
If the model was built on logarithms or differences, the way back must be taken: differences are summed up; for logarithms $E(Y)=e^{\mu+\sigma^2/2}$, not $e^\mu$. Forecast intervals are symmetric in the logarithm and hence asymmetric in the level.

## Testing for a unit root and using the lead
!! Example: Dickey–Fuller
$\Delta Y_t=0.24-0.06Y_{t-1}$; standard error 0.028: $t=-2.14$. Critical value with constant (5%): **−2.89**, not −1.96. So not rejected: possibly a random walk. *Ordinary tables mislead, since under the null hypothesis the statistic isn't t-distributed.*
!!
!! Example: pairs trade
Spread between two bank shares: $z_t$, mean 0, deviation 1.8, AR coefficient per day 0.94: half-life 11 days. Today +4.1 (2.3 deviations). Expected in 11 days: +2.05: gain 2.05 per pair before costs. Condition: the lead really exists. If one of the banks is being taken over, it has been cut.
!!
` },
    garch: {
      t: 'Volatility models: moving average, EWMA, GARCH', d: 'clustering, fat tails, formulas with numbers, long-run variance, estimation, correlations',
      x: String.raw`
## From the ground up
Nobody can tell whether the stock market will rise or fall tomorrow. But whether tomorrow will be *wild* or *calm* can be predicted quite well: like today. After an earthquake there are aftershocks. After quiet weeks, quiet weeks. This **clustering** is the best-established regularity of financial markets, and the reason why measuring volatility is worthwhile.

**First attempt: average of the past 250 days.** Problem: a crash from 249 days ago counts as much as yesterday, and disappears overnight on day 251. **Second attempt: more recent days count more.** Each day's estimate = 94% of the old one + 6% of yesterday's squared return. That's all of **EWMA**: a single number (λ = 0.94) to remember, no database, reacts at once. It has only one flaw: it believes that today's level will last for ever. **Third attempt: add a home.** Volatility reacts to news, *but returns to its long-term level*: **GARCH**.
$$\sigma_n^2=\omega+\alpha\,u_{n-1}^2+\beta\,\sigma_{n-1}^2$$
Read as: base + reaction to yesterday's news + memory. α high: nervous. β high: long memory. $\alpha+\beta$ close to 1: slow return home. Typical: 0.08 and 0.90.

**An additional observation:** prices falling raises volatility more than prices rising by the same amount (**leverage effect**, fear). Extended models (GJR, EGARCH) give negative news additional weight.

**What does one get out of it?** Risk figures that breathe with the market. An explanation for fat tails: a mixture of calm and wild days looks peaked with thick ends, although each day on its own is bell-shaped. And a term structure: if today is wild, then volatility for one year is lower than that for one week. Option prices show exactly the same.

**The same idea works for two securities** with the product of their returns: covariance, and thereby a correlation that changes over time.

## In detail
Returns are hardly predictable, their *size* is. Calm days follow calm days, turbulent ones follow turbulent ones (**volatility clustering**). This is the most reliable regularity in financial data.

## What does "volatility" mean here?
Standard deviation of the return on day $n$, estimated at the end of day $n-1$. Usual simplifications: returns in percent, mean set to zero, division by $m$ instead of $m-1$: $\sigma_n^2=\frac1m\sum_{i=1}^{m}u_{n-i}^2$.

## Why simple averages are unsatisfactory
Every day in the window counts equally, and then not at all. A crash raises the estimate for 250 days, and on day 251 it falls suddenly, without anything having happened (**ghost effect**).

## EWMA: exponentially falling weights
$$\sigma_n^2=\lambda\sigma_{n-1}^2+(1-\lambda)u_{n-1}^2$$
Only the last estimate and the last return have to be stored. RiskMetrics used $\lambda=0.94$ for daily data. A squared return that is $k$ days old has weight $(1-\lambda)\lambda^{k-1}$; half of the total weight lies on the last 11 days.

!! Example
Yesterday's volatility 1.0%, return 2.0%. $\sigma^2=0.94\cdot0.0001+0.06\cdot0.0004=0.000118$: volatility 1.09%.
!!
Weakness: the forecast for all future days is today's value; there is no return to normality.

## GARCH(1,1)
$$\sigma_n^2=\omega+\alpha u_{n-1}^2+\beta\sigma_{n-1}^2,\qquad \omega=\gamma V_L,\quad \alpha+\beta+\gamma=1$$
Three sources: a long-run level, news, memory.
$$V_L=\frac{\omega}{1-\alpha-\beta}$$
Condition: $\alpha+\beta\lt1$. This sum is the **persistence**. EWMA is the special case $\omega=0$, $\alpha=1-\lambda$, $\beta=\lambda$.

!! Example
$\omega=0.000002$, $\alpha=0.08$, $\beta=0.90$.
1. Long-run variance: $0.000002/0.02=0.0001$, that is a volatility of 1.0% per day, about 16% per year.
2. Yesterday 1.44%, return 2%: $\sigma^2=0.000002+0.08\cdot0.0004+0.90\cdot0.000207=0.000221$. Volatility 1.49%.
3. In ten days: $E[\sigma^2_{n+10}]=V_L+(\alpha+\beta)^{10}(\sigma_n^2-V_L)=0.0001+0.817\cdot0.000121=0.000199$: 1.41%.
4. Half-life of the deviation: $\frac{\ln0.5}{\ln0.98}=34$ days.
!!

## Estimation by maximum likelihood
Choose the parameters under which the observed returns were most probable: maximise $\sum\left[-\ln\sigma_i^2-\frac{u_i^2}{\sigma_i^2}\right]$. **Variance targeting:** set $V_L$ to the sample variance; then only two parameters remain. **Check:** the standardised returns $u_i/\sigma_i$ squared should no longer be autocorrelated (Ljung–Box).

## Relatives
ARCH(q) :: Only past squared returns, no memory of the variance (Engle 1982, Nobel Prize 2003). Test: regress squared residuals on their own lags.
GJR-GARCH, EGARCH :: Falling prices raise volatility more than rising ones (**leverage effect**).
GARCH-M :: Volatility enters the expected return: reward for risk.
Realised volatility :: Sum of squared intraday returns; measures instead of estimating.
Implied volatility :: From option prices; looks forward.

## Where do fat tails come from?
If volatility changes, a mixture of narrow and broad normal distributions arises, and its tails are fat although each single day is normal. **Conditional** (given today's volatility) returns are much closer to normal than **unconditional** ones. For risk measurement this means: first estimate today's volatility, then calculate the quantile. If the distribution switches between states, one speaks of a **regime-switching** model.

## Covariance and correlation
The same formulas with products: $\text{cov}_n=\lambda\,\text{cov}_{n-1}+(1-\lambda)x_{n-1}y_{n-1}$. Correlation is covariance divided by the two volatilities. All variances and covariances must be calculated with the *same* $\lambda$, otherwise the matrix may become inconsistent (not **positive semidefinite**), and a portfolio with negative variance would be possible.

## Scaling
With constant variance and no autocorrelation: volatility over $T$ days $=\sigma\sqrt T$. If volatility is above its long-run level, this rule overestimates long-term risk, since volatility will fall; if below, it underestimates it.

## Forecast over days
$$E[\sigma_{n+t}^2]=V_L+(\alpha+\beta)^t(\sigma_n^2-V_L),\qquad V_L=\frac{\omega}{1-\alpha-\beta}$$
!! Example
$\omega=0.000002$, $\alpha=0.08$, $\beta=0.90$: $V_L=0.0001$: 1.0% a day. Yesterday volatility 1.5%, return −3%: $0.000002+0.08\cdot0.0009+0.90\cdot0.000225=0.0002765$: **1.66%**. EWMA (0.94): $0.94\cdot0.000225+0.06\cdot0.0009=0.0002655$: 1.63%.
In 20 days: $0.0001+0.98^{20}\cdot0.0001765=0.000218$: 1.48%; in 100 days 1.11%. EWMA would still say 1.63%.
10-day VaR: don't multiply by $\sqrt{10}$ but add up the ten forecasts: 5.11% instead of 5.26%.
!!
` },
  },
});
