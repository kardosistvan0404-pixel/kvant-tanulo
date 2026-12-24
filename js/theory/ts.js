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
` },
    nonstat: {
      t: 'Non-stationary series: trend, unit root, cointegration', d: 'deterministic and stochastic trend, random walk, Dickey–Fuller, spurious regression, error correction',
      x: String.raw`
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
` },
    garch: {
      t: 'Volatility models: moving average, EWMA, GARCH', d: 'clustering, fat tails, formulas with numbers, long-run variance, estimation, correlations',
      x: String.raw`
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
` },
  },
});
