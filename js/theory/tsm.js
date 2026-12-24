/* Kamatlábmodellek: fák, kockázatsemleges árazás, egy- és többfaktoros modellek, a görbe alakja, fedezés főkomponensekkel. */
KT.theory('tsm', {
  sym: [
    ['\\theta', 'Long-run level', 'The rate towards which the short rate is pulled.'],
    ['\\sigma', 'Volatility of the short rate', 'Standard deviation of the change of the short rate per year.'],
    ['\\lambda', 'Risk premium (drift)', 'Additional drift of the rate in the risk-neutral world.'],
    ['k', 'Speed of mean reversion', 'Share of the distance to the long-run level that is closed per year.'],
    ['r_0', 'Short rate today', 'Rate for the shortest maturity today.'],
    ['r', 'Short rate', 'Rate for the shortest maturity.'],
    ['dw', 'Random shock', 'Normally distributed with mean zero and variance dt.'],
    ['dt', 'Short time step', 'For example one month as a fraction of a year.'],
  ],
  mods: {
    trees: {
      t: 'Arbitrage pricing with interest rate trees', d: 'replication, risk-neutral probabilities, calibration, pathwise valuation, OAS, comparison with equity options',
      x: String.raw`
To price a bond with fixed payments, today's curve is enough. As soon as payments *depend on future rates* (options, callable bonds, mortgages), one needs a model of how rates can move.

## A tree with real probabilities does not give prices
!! Example
The one-year rate is 3%. In a year it will be 4.5% or 2.5%, each with a probability of 50%. The two-year zero costs 93.30.
1. Values in one year: $\frac{100}{1.045}=95.69$ and $\frac{100}{1.025}=97.56$. Average 96.63.
2. Discounted: $96.63/1.03=93.81$, not 93.30.

The market price is lower than the discounted expected value: investors demand a **risk premium** for the uncertain intermediate price.
!!

## Risk-neutral probabilities
Look for the probability $p$ (of a rise) at which the tree gives the market price: $\frac{95.69p+97.56(1-p)}{1.03}=93.30$. It follows that $97.56-1.87p=96.10$, thus $p=0.78$. With this probability *every* instrument that depends on the one-year rate can be priced.

++ Why is that allowed? Replication
1. An option on the two-year zero (strike 96) pays 0 or 1.56 in one year.
2. Buy $x$ of the one-year zero (pays 100 in both states) and $y$ of the two-year one: $100x+95.69y=0$ and $100x+97.56y=1.56$.
3. Subtract: $1.867y=1.561$, $y=0.836$, $x=-0.800$.
4. Price: $0.836\cdot93.30-0.800\cdot97.09=0.33$.
5. With risk-neutral probabilities: $\frac{0.78\cdot0+0.22\cdot1.56}{1.03}=0.33$. The same.

The real probabilities do not matter for the price of the option, because they are already contained in the price of the bond.
++

## Calibration
Bonds must not have model prices that differ from their market prices. So the tree is adjusted step by step:
1. First node: today's one-year rate.
2. Year two: choose the *level* of the rates such that the two-year bond is priced correctly. The *distance* is given by volatility. In the lognormal tree $r_u=r_d\,e^{2\sigma}$.
3. Year three: the same with the three-year bond, and so on.

With a flat distance of ±1% and zero rates of 3.0% (one year) and 3.5% (two years): the rates in one year must be 5.01% and 3.01%, about the forward rate of 4.0% ± 1%.

## Working backwards, or along the paths
**Backward induction:** from the end to the front, average, discount, use options at each node. Suitable for callable and putable bonds. **Pathwise valuation:** in a tree with $n$ periods there are $2^{n-1}$ paths; discount along each and average. Same result, and necessary when the payment depends on the path (mortgages); with many periods paths are drawn at random (**Monte Carlo**).

## Option-adjusted spread
If the model price with the calibrated tree is above the market price, add a constant spread to all rates until both agree: the **OAS**. It measures what a security pays *beyond* what the model explains. Whoever hedges correctly and holds an instrument with an OAS of 20 basis points earns the short rate plus 20.

## Why not Black–Scholes for bonds?
1. The price of a bond is limited upwards (rates hardly fall far below zero); lognormal prices are not.
2. The volatility of the price *falls* as maturity approaches.
3. The short rate is not constant: it is the very thing that is uncertain.

For short options on long bonds the error is small, and Black's formula is used in the market for caps, floors and swaptions, because each has a single underlying that is lognormal (or normal) *under its own measure*.

## Finer steps
Smaller steps bring more accuracy but more computing time. Trees for rates are built **recombining**: up-down leads to the same place as down-up. If volatility depends on time or mean reversion is included, this has to be brought about artificially by adjusting probabilities.
` },
    models: {
      t: 'Term structure models: from Ho–Lee to Gauss+', d: 'drift, mean reversion, volatility, equilibrium and arbitrage-free, all common models',
      x: String.raw`
All one-factor models have the same form:
$$dr=\text{drift}\cdot dt+\text{volatility}\cdot dw$$
$dw$ is a random shock with standard deviation $\sqrt{dt}$. The models differ only in what drift and volatility depend on.

## The drift
Model 1: no drift :: $dr=\sigma\,dw$. Rates wander without aim. The curve it produces falls slightly because of convexity. Volatility is the same for all maturities (parallel shifts).
Model 2: constant drift :: $dr=\lambda\,dt+\sigma\,dw$. $\lambda$ is a risk premium (or an expected rise): the curve slopes upwards.
Ho–Lee :: $dr=\lambda_t\,dt+\sigma\,dw$. The drift is chosen for every date so that today's curve is hit exactly (**arbitrage-free**).
Vasicek :: $dr=k(\theta-r)\,dt+\sigma\,dw$. **Mean reversion:** far from the long-run level the pull is strong.
Hull–White :: Vasicek with a time-dependent $\theta_t$: mean-reverting *and* matching the curve.

!! Example: Vasicek
$r_0=3\%$, $\theta=5\%$, $k=0.2$, $\sigma=1\%$.
1. Expected rate in $t$ years: $\theta+(r_0-\theta)e^{-kt}$: 3.36% in one, 4.26% in five, 4.73% in ten years.
2. **Half-life** $\frac{\ln2}{k}=3.5$ years: then half of the distance is gone.
3. Standard deviation $\sigma\sqrt{\frac{1-e^{-2kt}}{2k}}$: 0.91% in one, 1.47% in five, 1.57% in ten years; without mean reversion it would be 3.16% after ten.
4. Zero rates from the formula: 3.19% (one year), 3.71% (five), 4.09% (ten).
!!

Mean reversion has two consequences: long rates fluctuate less than short ones (**volatility falls with maturity**), and a shock makes the curve steeper or flatter instead of shifting it in parallel. Both agree with reality.

## The volatility
Normal (Gaussian) :: Constant $\sigma$ in basis points. Negative rates possible; since 2014 no longer an absurdity.
Cox–Ingersoll–Ross (CIR) :: $dr=k(\theta-r)dt+\sigma\sqrt r\,dw$. Fluctuation shrinks with the rate; never negative.
Lognormal (Black–Derman–Toy, Black–Karasinski) :: $\sigma r\,dw$: proportional to the level. Never negative, but explosive at high rates.
Time-dependent volatility (Model 3) :: $\sigma_t=\sigma e^{-\alpha t}$: adapts to the prices of caps. Risky: it claims that future volatility will be different from today's just so that prices fit.

**Which is right?** Empirically basis point volatility hardly depends on the level in a middle range; at very low rates it falls, at very high ones it rises. So neither purely normal nor purely lognormal. Practitioners quote normal volatility (basis points per year or per day: 80 per year ≈ 5 per day).

## Equilibrium or arbitrage-free?
| | Equilibrium (Vasicek, CIR) | Arbitrage-free (Ho–Lee, Hull–White, BDT) |
|---|---|---|
| Starts from | economic assumptions | today's prices |
| Fits today's curve | only approximately | exactly |
| Good for | relative value: which bond deviates? long-term scenarios | options on bonds that themselves are fairly priced |
| Danger | wrong prices of simple bonds | treats errors in market prices as truth, implausible future curves |

Rule: whoever wants to know whether the *bond* is dear needs a model that may contradict the market. Whoever wants to price an *option on the bond* needs one that agrees with it.

## The two worlds P and Q
$\mathbb P$ is the real world, for forecasts and risk; $\mathbb Q$ the risk-neutral one, for prices. They differ in the drift by the risk premium. A forward rate is a forecast in $\mathbb Q$, not in $\mathbb P$.

## Several factors
With one factor all rates are perfectly correlated; nobody who trades the ten-year against the two-year rate can work with that.
Two-factor Gaussian models :: Two mean-reverting factors with correlation.
Gauss+ :: A **cascade** of three: the short rate is pulled towards a medium-term factor, this towards a long-term one, this towards a constant. $dr=\alpha_r(m-r)dt$, $dm=\alpha_m(l-m)dt+\dots$, $dl=\alpha_l(\mu-l)dt+\dots$. The short rate has *no* noise of its own, because the central bank controls it. This produces the typical **hump**: volatility is largest for maturities of two to three years. Estimated so that model and actual sensitivities of rates (regressions on the two- and ten-year rate) and volatilities agree.
HJM, Libor market model :: Model the whole forward curve instead of the short rate; the drift follows from the volatilities. Fit caps and swaptions directly, need simulation.

> A model is chosen for a task. The questions are: which movements does it permit, does it price the instruments with which I hedge, and how wrong are its hedge ratios if the world is different?
` },
    shape: {
      t: 'What shapes the curve: expectations, convexity, risk premium', d: 'three forces with numbers, forward rates, roll-down, long maturities',
      x: String.raw`
A long-term rate consists of three parts:
$$\text{yield}=\text{expected short rates}-\text{convexity}+\text{risk premium}$$

## 1. Expectations
If the one-year rate is 3% today and is *certain* to be 5% next year, the two-year rate is $\sqrt{1.03\cdot1.05}-1=3.995\%$. Forward rates would then be the future rates. The market's expectations dominate the shape in the first two to three years, because monetary policy is roughly foreseeable for that long. Nobody has a different opinion about year 23 and year 24; at the long end expectations are flat.

## 2. Volatility and convexity
If the rate is *uncertain* with the same average, something remarkable happens.
!! Example
Today 5%, next year 7% or 3% with equal probability, on average 5%.
1. Price of the two-year zero: $\frac{1}{1.05}\cdot\frac12\left(\frac{1}{1.07}+\frac1{1.03}\right)=0.90728$.
2. Its yield: $0.90728^{-1/2}-1=4.981\%$: *lower* than 5%, although everybody is risk-neutral and rates are expected to stay the same.
!!
The reason is **Jensen's inequality**: the average of $\frac1{1+r}$ is larger than $\frac1{1+\bar r}$. A bond gains more from falling rates than it loses from rising ones; for this advantage investors accept a lower yield. The effect grows with volatility and roughly with the *square* of maturity: insignificant at two years, 20 to 50 basis points and more at thirty. That is why curves often fall slightly at the very long end.

With continuous compounding and constant volatility the reduction of the zero rate is $\frac{\sigma^2T^2}{6}$: for $\sigma=1\%$ and $T=30$: $\frac{0.0001\cdot900}{6}=1.5$ percentage points; with mean reversion much less.

## 3. Risk premium
A long bond can fall in price within a year, a bill cannot. Risk-averse investors demand more for it. If the premium is 0.2% per year of duration, a zero with a duration of nine earns 1.8% more than the short rate. In equilibrium the premium per unit of risk is the same for all bonds, because otherwise one could be traded against the other:
$$\frac{E[\text{return}]-r}{\text{volatility}}=\text{constant (Sharpe ratio)}$$

## Together
| Region | Dominant force |
|---|---|
| up to about 3 years | expectations about monetary policy |
| 3 to 15 years | expectations and risk premium |
| beyond 20 years | convexity presses down, demand from pension funds |

An upward-sloping curve can thus mean "rates will rise" *or* "investors demand a premium". Prices alone cannot distinguish between them; one needs a model, surveys, or the historical returns.

## Return of a bond over a short period
$$\text{return}=\underbrace{\text{carry and roll-down}}_{\text{passage of time}}-\,D\,\Delta y+\tfrac12C(\Delta y)^2$$
Whoever holds a bond while the *forward* rates come true earns the short rate, whatever the maturity. Whoever expects rates to rise by *less* than the forwards say should buy long bonds.
` },
    hedge: {
      t: 'Hedging interest rate risk beyond duration', d: 'DV01, key rates and forward buckets, regression hedge, reverse regression, PCA hedge',
      x: String.raw`
## Step 1: DV01-neutral
$$F^{hedge}=F\cdot\frac{DV01}{DV01^{hedge}}$$
A position of 100 million with a DV01 of 0.080 per 100 is hedged with a bond of DV01 0.050: sell 160 million. Assumption: both yields move by the *same* number of basis points. For different maturities or nominal against real yields this is wrong.

## Step 2: several points of the curve
Key rate 01 :: Shift one key rate (2, 5, 10, 30 years) by one basis point; the effect declines linearly to zero at the neighbouring keys. The sum of all key rate shifts is a parallel shift. Hedge with one bond per key: a system of linear equations.
Partial 01 :: Shift one *market quote* (e.g. the five-year swap rate) and rebuild the whole curve. Directly in instruments with which one hedges.
Forward bucket 01 :: Shift the forward rates of one segment of the curve (0–2, 2–5, 5–10 years ...). Shows clearly where on the time axis the risk lies: a forward swap 5y5y has risk only in the segment 5–10.

!! Example: hedging with key rates
Liability with key rate 01s of 20 (5 years) and 60 (10 years), in thousands. Bond A (five years) has 45 per million at the 5-year key. Bond B (ten years) has 80 at the 10-year key and 4 at the 5-year key.
1. B: $60{,}000/80=750$ million.
2. 5-year risk left: $20{,}000-750\cdot4=17{,}000$. A: $17{,}000/45=378$ million.
!!

## Step 3: regression hedge
Measure how the two yields actually move together:
$$\Delta y_t=\alpha+\beta\,\Delta x_t+\varepsilon_t,\qquad F^{x}=F^{y}\,\frac{DV01^{y}}{DV01^{x}}\,\beta$$
If the real yield rises by 0.65 basis points for each basis point of the nominal one, only 65% of the DV01-neutral quantity is needed. The standard deviation of the residuals, multiplied by the DV01, is the **daily risk that remains**: e.g. 2.1 basis points × 80,000 = 168,000 per day. From it one judges whether the trade is worthwhile.

**With two variables:** hedge a 20-year bond with 10 and 30 years: $\Delta y_{20}=\beta_{10}\Delta y_{10}+\beta_{30}\Delta y_{30}+\varepsilon$. The coefficients say what share of the DV01 goes to which bond.

**Changes or levels?** Levels of yields are almost random walks; the regression of levels has strongly autocorrelated errors. Changes are correct for a daily hedge; if one believes that a deviation will close again (cointegration), an error correction term is added.

**Reverse regression:** regressing $x$ on $y$ does *not* give $1/\beta$ but $\rho^2/\beta$. Whoever hedges A with B needs a different ratio from the one who hedges B with A, because in each case the variance of another position is minimised.

## Step 4: principal components
Instead of choosing pairs, PCA uses the whole curve. The first component is approximately level, the second slope, the third curvature. Rule: with $n$ hedging instruments $n$ components can be neutralised.
1. Calculate the profit or loss of the position for one unit of each component.
2. Do the same for the hedging bonds.
3. Solve so that the sum is zero for the first two components.

A **butterfly** (long 5, short 2 and 10 years) hedged in this way has exposure only to curvature. If the residual is large by historical standards, the trade is attractive.

## How stable is it?
$\beta$ changes with monetary policy: at rates near zero the two-year rate hardly moves, and the betas of longer rates on it explode. Therefore re-estimate regularly, look at the subperiods, and be suspicious of hedges with very large opposite positions: they are proof of correlation believed to be exact.

## Barbell and bullet
Two portfolios with the same price and DV01: the **barbell** (2 and 30 years) has more convexity than the **bullet** (10 years) and gains from any *large* parallel shift. In exchange its yield is lower, if the curve is bent as usual. The barbell is thus a bet on volatility, the bullet on calm, and in addition the barbell loses if the curve steepens.
` },
  },
});
