/* További képletjelek magyarázata az FRM-fejezetekben (olvasó: js/terms.js, KT.symbols; frm* = minden FRM-fejezet) */
KT.symbols(String.raw`
@ frm1fd/apt frm1fd/mpt
R | Return, R | E(R) is the expected, R the actual return.
I | Factor, I | A common source of risk; I − E(I) is its surprise.
e | Own risk, e | The part of the return that only this share has.
K | Number of factors, K | How many common sources of risk the model has.
M | Index M: market | Marks the market portfolio.
V | Value of the position, V | The amount to be hedged.
SMB | Size factor, SMB | Return of small companies minus return of large ones.
HML | Value factor, HML | Return of cheap companies minus return of expensive ones.
P | Index P: portfolio | Marks the portfolio.
N | Number of periods, N | How many returns the average uses.
T | Target return, T | Only returns below it count as risk.
@ frm1fd/disasters
x | Price move, x | The change of the price that leads to this loss.
@ frm1qa/probability
A | Event A | Something that may or may not happen; Aᶜ means that it does not.
B | Event B | Something that may or may not happen.
C | Event C | The condition that is already known.
D | Event D: default | The company does not pay.
c | Complement, c | The raised c means “not”.
\Omega | Sample space, Ω | All possible outcomes together.
@ frm1qa/probability frm1qa/random frm1qa/distributions frm1qa/multivariate frm1qa/moments
X | Random quantity, X | Its value is not known in advance.
Y | Second random quantity, Y | Its value is not known in advance.
x | Possible value of X, x | One number which X can take.
y | Possible value of Y, y | One number which Y can take.
a | Constant, a | A fixed number.
b | Constant, b | A fixed number that multiplies the random quantity.
c | Constant, c | A fixed number.
d | Constant or small step, d | In the integral: an infinitely small step. Elsewhere: a fixed number.
E | Expected value, E[ ] | The average over all outcomes, weighted by their probabilities.
f | Density or probability function, f( ) | How likely the value in the brackets is.
F | Distribution function, F( ) | The probability that the value is at most the number in the brackets.
g | Function, g( ) | Any rule that turns the random quantity into another number.
p | Probability, p | The probability of success in one trial.
k | Number, k | The power, or the number of successes.
n | Number, n | The number of trials or observations.
@ frm1qa/random
IQR | Interquartile range, IQR | The distance between the first and the third quartile.
Q | Quantile, Q( ) | The value below which the share in the brackets lies.
S | Sum, S | The total of the random quantities.
@ frm1qa/distributions
W | Chi-square quantity, W | The sum of squared standard normal numbers.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
\nu | Degrees of freedom, ν | The smaller, the fatter the tails.
\alpha | Shape, α | The first parameter of the beta distribution.
\beta | Shape or mean, β | The second parameter of the beta distribution; for the exponential distribution the mean waiting time.
@ frm1qa/multivariate
w | Weight, w | The part in the first asset; w* gives the smallest variance.
@ frm1qa/moments
\alpha | Quantile level, α | Times n it gives the place in the ordered list.
\theta | True parameter, θ | The unknown number that is estimated; with a hat the estimate.
M | Third quantity, M | Any quantity in the definition of coskewness.
s | Standardised value or coskewness, s | See the text next to the formula.
@ frm1qa/testing
X | First sample, X | Marks the first quantity.
Y | Second sample, Y | Marks the second quantity.
\delta | True effect, δ | The distance from the null hypothesis, in standard deviations.
\beta | Probability of a type II error, β | Overlooking an effect which is there; 1 − β is the power.
p | p-value, p | How likely such a result would be if the null hypothesis were true. In brackets: ordered by size.
C | Critical value, C | From this value on the null hypothesis is rejected.
m | Number of tests, m | How many hypotheses are tested together.
@ frm1qa/regression frm1qa/multiple frm1qa/diagnostics
t | t-statistic, t | The estimate divided by its standard error. As an index: the date.
C | Critical value, C | How many standard errors the interval extends.
R | R-squared or restricted, R | R² is the explained part of the variation. As an index: the restricted model.
F | F-statistic, F | Tests several coefficients together.
U | Index U: unrestricted | The model with all variables.
X | Independent variable, X | A quantity which explains.
Y | Dependent variable, Y | The quantity to be explained; the hat means the fitted value.
n | Number of observations, n | The size of the sample.
k | Number of variables, k | How many independent variables the model has.
q | Number of restrictions, q | How many coefficients are tested together.
s | Residual standard deviation, s | s² is the variance of the error.
ESS | Explained sum of squares, ESS | The part of the variation which the model explains.
VIF | Variance inflation factor, VIF | How many times the variance of the estimate grows because the variables are related.
D | Cook’s distance, D | How strongly the whole estimate changes without this observation.
b | Bias or index b | See the text next to the formula.
v | Index v: value | Marks the sensitivity to the value factor.
e | Index e: excess | The return above the riskless rate.
@ frm1qa/stationary frm1qa/nonstationary
Y | Value of the series, Y | The small letter shows the date.
\gamma | Autocovariance or seasonal effect, γ | With h: the covariance of values h periods apart. With I: the effect of the season.
h | Distance, h | How many periods lie between two values, or how far ahead the forecast goes.
i | Running number, i | Shows which lag is meant.
L | Lag operator, L | L·Y is the value of one period earlier.
\epsilon | Shock, ϵ | The unpredictable news of the period.
\phi | AR coefficient, φ | How strongly an earlier value acts on the present one.
\theta | MA coefficient, θ | How strongly an earlier shock acts on the present value.
k | Lag, k | How many periods back.
p | Number of lags, p | How many earlier values the model uses.
E | Expected value, E[ ] | With index T: the forecast made at time T.
AR | Autoregressive model, AR( ) | Explains the value by its own past; the number in the brackets is the number of lags.
\delta | Constant or trend, δ | δ₀ is the constant, δ₁ the yearly growth of the trend.
s | Standard deviation, s | Of the residuals.
I | Seasonal dummy, I | 1 in this season, otherwise 0.
\lambda | Lag coefficient, λ | How strongly earlier changes act.
@ frm1qa/returns
r | Log return, r | ln(1 + R).
R | Simple return, R | The change divided by the old price.
P | Price or probability, P | With a date the price, with brackets the probability.
X | Return, X | A random quantity.
x | Limit, x | A large value whose exceedance one studies.
k | Constant, k | Scales the tail probability.
\alpha | Tail index, α | The smaller, the fatter the tail.
JB | Jarque–Bera statistic, JB | Tests normality by skewness and kurtosis.
S | Skewness, S | How asymmetric the returns are.
T | Number of observations or days, T | See the text next to the formula.
n | Number of pairs, n | How many observations are compared.
d | Difference of ranks, d | How far apart the two ranks of the observation are.
a | Factor loading, a | How strongly the quantity depends on the common factor.
@ frm1qa/simulation
E | Expected value, E[ ] | With a hat: the estimate from the simulation.
g | Function, g( ) | What is calculated from the random number, for example the payoff.
b | Number of simulations, b | The error falls with its square root.
S | Share price, S | The simulated price at the date shown.
x | Discounted payoff, x | The result of one simulation.
u | Uniform random number, u | Between 0 and 1.
L | Loss, L | In brackets the place in the ordered list.
\mu | Mean, μ | The expected value of the quantity.
@ frm1qa/mlmethods frm1qa/mlprediction
x | Feature, x | A known property of the observation.
\mu | Mean, μ | The average of the feature.
z | Principal component, z | A weighted sum of the features which carries as much of the variation as possible.
w | Weight, w | How strongly the feature counts.
p | Number or probability, p | As an index the number of features; in the Gini formula the share of the class.
\lambda | Eigenvalue or penalty, λ | The variance explained by the component, or how strongly large coefficients are punished.
b | Distance or constant, b | Silhouette: distance from the next cluster. Networks: a constant shift.
a | Distance or action, a | Silhouette: distance inside the own cluster. In Q(s, a): the action.
s | State, s | The situation in which the decision is made; s′ is the next one.
r | Reward, r | What the action brings at once.
Q | Value of the action, Q( , ) | What the action is worth in this state in the long run.
d | Distance, d | How far the observation lies from the centre.
c | Centre or constant, c | The centre of the cluster, or the constant of the network.
y | Result, y | The value to be predicted; the hat means the prediction.
h | Hidden node, h | The intermediate result of the network.
v | Weight, v | How strongly the hidden node acts on the output.
N | Number of cases, N | All cases in the table.
F1 | F1 score | The harmonic mean of precision and recall.
C | Cost, C | What the wrong decision costs: FP a false alarm, FN a missed case.
\alpha | Constant or learning rate, α | See the text next to the formula.
\beta | Coefficient, β | How strongly the feature acts.
@ frm1fmp/banks
w | Risk weight, w | How risky the asset counts.
A | Assets, A | The amount of the asset.
E | Equity, E | The bank’s own capital.
n | Number of shares, n | How many are sold.
P | Price, P | The label shows which price is meant.
@ frm1fmp/insurance
v | Discount factor, v | The value today of 1 paid in a year.
l | Loss or limit, l | See the text next to the formula.
A | Adjustment, A( ) | See the text next to the formula.
s | Safety factor, s( ) | See the text next to the formula.
w | Weight, w | See the text next to the formula.
q | Probability of death, q | Of a person of the age shown, within a year.
p | Probability of survival, p | From the age x for t years.
x | Age, x | In years.
@ frm1fmp/funds
A | Assets, A | The market value of everything the fund holds.
L | Liabilities, L | What the fund owes.
n | Number of shares, n | Or, in the second formula, the money flowing in or out per unit.
m | New money, m | Paid into the fund during the day.
V | Value of the fund, V | At the start of the day.
@ frm1fmp/clearing frm1fmp/otc
V | Value, V | The value of the contracts with the partner.
P | Price, P | The price of the underlying on the day shown.
@ frm1fmp/hedging frm1fmp/futures
b | Basis, b | Spot price minus futures price.
S | Spot price, S | The price for immediate delivery.
F | Futures price, F | The price agreed today for later delivery.
h | Hedge ratio, h | The part of the position that is hedged; with a hat the best one, estimated from data.
N | Number of contracts, N | How many futures are needed.
V | Value, V | A: of the position to be hedged, F: of one futures contract.
@ frm1fmp/fx
V | Amount, V | The amount to be hedged.
b | Index b: base | Marks the interest rate of the base currency.
q | Index q: quote | Marks the interest rate of the quote currency.
@ frm1fmp/forwards
f | Index f: foreign | Marks the interest rate of the foreign currency.
@ frm1fmp/optmarkets
n | New shares, n | In an n-for-m split, n new shares replace m old ones.
m | Old shares, m | In an n-for-m split, n new shares replace m old ones.
M | New shares, M | Created when the warrants are exercised.
N | Old shares, N | That exist before the exercise.
@ frm1fmp/commodity
c | Cost of carry, c | Interest plus storage minus convenience yield.
u | Storage cost, u | As a percentage a year.
y | Convenience yield, y | The advantage of having the goods in the warehouse.
@ frm1fmp/optprops frm1fmp/strategies
c | Call price, c | The number shows the exercise price: from the lowest to the highest.
p | Put price, p | The price of the right to sell.
@ frm1fmp/exotics
c | Call price, c | do: down-and-out, di: down-and-in.
d | Down, d | The barrier lies below the present price.
o | Out, o | The option ends when the barrier is reached.
i | In, i | The option begins when the barrier is reached.
Q | Fixed payment, Q | The amount a cash-or-nothing option pays.
q | Dividend yield, q | Continuously compounded.
@ frm1fmp/rates
R | Rate, R | R₁, R₂ are zero rates, R_F the forward rate, R_K the agreed rate.
z | Zero rate, z | The rate for a single payment at the date shown.
c | Coupon or payment, c | The interest payment of the bond.
d | Discount factor, d | The value today of 1 paid in the future.
m | Payments per year, m | How often interest is paid.
A | Annuity, A | The value today of 1 on every payment date.
y | Yield, y | The one rate at which the payments are worth the price.
B | Bond price, B | The value today of all payments.
\tau | Length of the period, τ | In years.
@ frm1fmp/corporate
D | Duration, D | D_s: how strongly the price reacts to the spread.
s | Credit spread, s | The additional yield for the default risk.
@ frm1fmp/swaps
V | Value of the swap, V | As an index of σ: volatility of this value.
B | Value of the bond, B | fix: fixed side, fl: floating side, F: foreign, D: domestic currency.
S | Exchange rate, S | The price of the foreign currency.
F | Index F: foreign | Marks the side in the foreign currency.
D | Index D: domestic | Marks the side in the own currency.
d | Discount factor, d | The value today of 1 paid at the date shown.
m | Payments per year, m | How often the fixed rate is paid.
@ frm1fmp/ratefutures
P | Discount rate or value, P | With n/360: the quoted discount rate; as an index: the portfolio.
n | Number of days, n | The remaining life in days.
I | Income, I | Present value of the coupons until delivery.
R | Rate, R | The zero rate for the maturity shown.
F | Forward rate or futures, F | With a running number the forward rate; as an index the futures contract.
B | Bond price, B | The quoted price of the bond that can be delivered.
CF | Conversion factor, CF | Makes the different deliverable bonds comparable.
D | Duration, D | P: of the portfolio, F: of the futures.
V | Value, V | Of one futures contract.
@ frm1vrm/measures
X | Confidence level, X | The percentage of days on which the loss stays below VaR.
\rho | Risk measure or correlation, ρ | With one entry in brackets: the risk of the position. With two indices: the correlation.
L | Loss, L | The random loss of the position.
K | Fixed amount, K | Cash added to the position.
\lambda | Factor, λ | How many times the position is enlarged.
p | Limit probability, p | See the text next to the formula.
u | Percentile, u | Runs from 0 to 1 over all quantiles.
q | Quantile, q | The loss at the percentile u.
w | Weight, w | Of the asset, or w(u) of the quantile.
d | Small step, d | In the integral: an infinitely small step.
@ frm1vrm/var
P | Value of the portfolio, P | Its change is the gain or loss.
r | Return, r | The label shows of which asset.
a | Amount, a | The money in the asset.
X | Confidence level, X | The percentage of days on which the loss stays below VaR.
x | Limit, x | The value one looks for.
@ frm1vrm/ratings
t | Time, t | In years.
Q | Cumulative probability of default, Q( ) | Until the time in the brackets.
h | Hazard rate, h | The probability of default in a year, given survival; the bar means the average.
X | Ratio, X | One of the financial ratios of the Z-score.
Z | Z-score, Z | Above 3 default is unlikely, below 1.8 likely.
P | Transition matrix, P | The probabilities of moving from one rating to another.
A | Rating A | The better of the two ratings.
B | Rating B | The worse of the two ratings.
D | Default, D | The company does not pay.
s | Credit spread, s | The additional yield for the default risk.
@ frm1vrm/volatility
\alpha | Weight of the latest surprise, α | How strongly the last squared return raises the variance.
\beta | Weight of the old variance, β | How long high volatility lasts.
\omega | Constant, ω | The part of the variance that pulls it back to its long-run level.
u | Return of the day, u | The small letter shows the day.
x | Return of the first asset, x | On the day shown.
y | Return of the second asset, y | On the day shown.
w | Weight, w | How much the day counts in the average.
\lambda | Decay factor, λ | By how much the weight falls with each day further back.
n | Number of days, n | The window or the present day.
i | Days back, i | How long ago the day was.
@ frm1vrm/credit
X | Confidence level, X | For example 99.9%.
L | Amount of the loan, L | The exposure.
p | Probability, p | Of moving to this rating.
V | Value, V | Of the bond in this rating.
Q | Risk contribution, Q | The part of the total risk that comes from this loan.
x | Size of the loan, x | The amount lent.
a | Standard deviation of one loan, a | Measured in money.
n | Number of loans, n | In the portfolio.
@ frm1vrm/stress
u | Interest rate, u | One of the risk factors of the example.
s | Share prices or index s: stressed | In the scenario the share index; with VaR the stressed VaR.
k | Multiplier, k | Set by the supervisor, at least 3.
@ frm1vrm/operational
v | Loss, v | The size of one loss.
x | Limit, x | A large loss.
K | Constant, K | Scales the tail probability.
\alpha | Tail index, α | The smaller, the more likely are very large losses.
LC | Loss component, LC | 15 times the average yearly operational loss of ten years.
BIC | Business indicator component, BIC | The capital according to the size of the bank.
ILM | Internal loss multiplier, ILM | Raises or lowers the capital according to the bank’s own losses.
GI | Gross income, GI | The average of three years.
X | Confidence level, X | For example 99.9%.
s | Standard deviation, s | Of the loss itself (not of its logarithm).
m | Mean, m | Of the loss itself (not of its logarithm).
\phi | Normal distribution, φ | Mean and variance stand in the brackets.
@ frm1vrm/discounting frm1vrm/rates frm1vrm/yields
c | Coupon, c | The yearly interest payment.
d | Discount factor, d( ) | The value today of 1 paid at the time in the brackets.
T | Maturity, T | In years.
m | Compounding periods per year, m | How often interest is added.
r | Rate, r | The yearly rate with the compounding shown.
p | Par rate, p( ) | The coupon at which the bond costs exactly 100.
P | Price, P( ) | The price of the bond with the maturity in the brackets.
f | Forward rate, f | The rate for a later period.
s | Swap rate or spread, s | See the text next to the formula.
A | Annuity factor, A( ) | The value today of 1 on every payment date.
y | Yield to maturity, y | The one rate at which the payments are worth the price.
h | Realised return, h | The rate at which the investment really grew.
k | Number of the payment, k | Counted from today.
@ frm1vrm/duration frm1vrm/nonparallel
y | Yield, y | Δy is its change.
C | Convexity, C | The curvature of the relation between price and yield.
P | Price or portfolio, P | As an index: the portfolio.
D | Duration, D | How strongly the price reacts to the yield.
a | Amount of the first bond, a | What one looks for in the two equations. In key rates: the earlier key maturity.
b | Amount of the second bond, b | What one looks for in the two equations. In key rates: the later key maturity.
V | Value, V | The value of the position.
s | Swap rate, s | The fixed rate of the swap.
d | Discount factor, d | The value today of 1 paid at the date shown.
N | Amount of the hedge, N | The face value of the bond with the maturity shown.
KR01 | Key rate 01, KR01 | The change of value if this one rate falls by one basis point.
t | Maturity, t | It lies between two key maturities.
e | Part, e | The share of the principal component in the total.
@ frm1vrm/binomial frm1vrm/greeks
f | Option value, f | u: after a rise, d: after a fall.
q | Dividend yield, q | Continuously compounded.
a | Growth factor, a | How much the price grows on average in one step in the risk-neutral world.
P | Index P: portfolio | Marks the whole portfolio.
w | Number of options, w | How many of each the portfolio contains.
N' | Height of the bell curve, N′( ) | The density of the standard normal distribution.
d | d₁, d₂ | See the option formula: distance from the exercise price in standard deviations.
@ frm2mr/estimating
\alpha | Confidence level, α | For example 99%.
p | Probability, p | In the integral it runs over all confidence levels; in the error formula the tail probability.
d | Small step, d | In the integral: an infinitely small step.
f | Density, f( ) | How frequent losses of this size are.
q | Quantile, q | The estimated VaR.
r | Log return, r | Marks its mean and standard deviation.
R | Return, R | Marks its mean and standard deviation.
n | Number of observations, n | The size of the sample.
@ frm2mr/nonparametric
r | Return, r | With a star: adjusted to the present volatility.
w | Weight, w( ) | How much the observation counts.
\lambda | Decay factor, λ | By how much the weight falls with age.
n | Number of observations, n | The size of the window.
i | Age, i | How many days ago.
@ frm2mr/evt
F | Distribution, F( ) | Of the largest loss (GEV).
G | Distribution, G( ) | Of the excess over the threshold (GPD).
x | Loss, x | The size of the extreme value.
\xi | Tail index, ξ | Above 0 the tail is fat; the larger, the more extreme.
\beta | Scale, β | How widely the excesses spread.
k | Number of extremes, k | How many of the largest losses are used.
X | Ordered losses, X | X₍₁₎ is the largest.
p | Confidence level, p | VaR for one level gives VaR for another.
N | Number of exceedances, N | N_u: how many losses lie above the threshold u.
@ frm2mr/mapping
V | Variance or value, V | V( ) is the variance of the return; V alone the value of the forward.
W | Amount invested, W | In the share with this number.
R | Return or correlation matrix, R | R_P, R_m are returns; between two x it is the correlation matrix.
x | Position, x | The money mapped to the risk factor.
f | Value of the forward, f | What the contract is worth now.
S | Spot exchange rate, S | The price of the foreign currency.
K | Agreed price, K | The delivery price of the contract.
r | Rate, r | With a star: in the foreign currency.
\tau | Time to maturity, τ | In years.
c | Call price, c | The price of the option.
\alpha | Confidence factor, α | How many standard deviations.
N | Notional amount, N | In the foreign currency.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
@ frm2mr/messages
Q | Position size, Q | The number of shares to be sold.
V | Daily volume, V | The number of shares traded a day.
X | First portfolio, X | Its loss is random.
Y | Second portfolio, Y | Its loss is random.
\rho | Risk measure, ρ( ) | The risk of the portfolio in the brackets.
@ frm2mr/corrbasics
w | Weight, w | The part in the asset.
E | Index E: exchange | Volatility of the ratio of the two prices.
S | Price of the asset, S | In the foreign currency.
q | Dividend yield, q | Continuously compounded.
X | Exchange rate, X | The price of the foreign currency.
A | Event A | The default of the first company.
B | Event B | The default of the second company.
p | Probability of default, p | Of the company shown.
x | Position, x | The money in the asset.
@ frm2mr/corrempirical
S | Value of the correlation, S | In the period shown.
a | Speed of return, a | The part of the distance from the mean that disappears in a period.
AC | Autocorrelation, AC | How strongly the value depends on the one before.
Y | Dependent variable, Y | The change that is explained.
X | Independent variable, X | The last value.
k | Lag, k | How many periods lie between.
n | Number of assets, n | In the portfolio.
@ frm2mr/copulas
A | Event A | The default of the first company.
B | Event B | The default of the second company.
M | Multivariate normal distribution, M | The probability that all quantities stay below their limits together.
F | Distribution function, F( ) | Of the single quantity.
C | Copula, C[ ] | Joins the single distributions into a common one.
Q | Probability of default, Q( ) | Until the time in the brackets.
x | Value, x | Of the quantity with this number.
\tau | Time of default, τ | The simulated moment of the default.
\lambda | Default intensity, λ | Per year.
@ frm2mr/reghedge frm2mr/reghedge4
y | Dependent variable, y | The change of the yield to be explained.
x | Independent variable, x | The change of the yield of the hedge.
\alpha | Constant, α | The average change if x does not move.
\beta | Slope, β | By how much y changes if x changes by one.
\nu | New error, ν | The part of the error that does not depend on yesterday.
F | Face value, F | Of the bond shown.
h | Amount of the hedge, h | In the bond with the maturity shown.
A | Bond A | The bond to be hedged.
B | Bond B | The bond used for the hedge.
R | R-squared, R² | The part of the variation which the regression explains.
e | Eigenvector, e | The shape of the principal component.
\lambda | Eigenvalue, λ | The variance of the principal component.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
@ frm2mr/termscience frm2mr/arbtrees
V | Value, V | u: after a rise, d: after a fall of the rate.
P | Price, P | u: after a rise, d: after a fall of the rate.
q | Risk-neutral probability, q | Of a rise of the rate.
@ frm2mr/shortrate frm2mr/drift frm2mr/volmodels frm2mr/shape frm2mr/gaussplus
r | Short rate, r | The interest rate for the next instant; r₀ is today’s.
d | Tiny change, d | dr is the change of r in a very short time dt.
k | Speed of return, k | How quickly the rate returns to its long-run level.
\theta | Long-run level, θ | The rate towards which the short rate is pulled.
\lambda | Drift or risk premium, λ | By how much the rate rises on average a year in the risk-neutral world.
\mu | Drift, μ | The average yearly change.
\sigma | Volatility, σ | How strongly the rate fluctuates, a year.
\alpha | Speed of return, α | How quickly the factor returns to its target.
P | Price, P | Of the zero-coupon bond with the maturity in the brackets.
y | Yield, y | For the maturity shown. In the two equations: the second unknown.
x | Unknown, x | The number one looks for.
p | Probability, p | Of the rise.
f | Forward rate or function, f( ) | See the text next to the formula.
E | Expected value, E[ ] | The average over all possible rates.
a | Drift or parameter, a | See the text next to the formula.
CIR | Cox–Ingersoll–Ross model, CIR | Volatility grows with the square root of the rate.
LN | Lognormal model, LN | Volatility grows in proportion to the rate.
w | Random movement, w | Brownian motion: small independent shocks.
D | Duration, D | How strongly the bond price reacts to the rate.
C | Convexity, C | The curvature of the price.
s | Moment, s | Runs from 0 to T.
A | Function A( ) | The part of the exponent that does not depend on the rate.
B | Function B( ) | How strongly the bond price reacts to the short rate.
m | Medium-term factor, m | The rate towards which the short rate is pulled.
l | Long-term factor, l | The rate towards which the medium-term factor is pulled.
@ frm2mr/frtb frm2mr/frtbfinal
D | Drift or default, D | See the text next to the formula.
S | Stressed, S | See the text next to the formula.
WS | Weighted sensitivity, WS | Sensitivity times risk weight.
W | Risk weight, W | Prescribed by the regulation.
\delta | Sensitivity, δ | The change of value for a small change of the risk factor.
K | Capital, K | Of the risk class shown.
m | Multiplier, m | Set by the supervisor.
IMCC | Capital for modellable factors, IMCC | From the expected shortfall of the internal model.
SES | Stressed capital, SES | For risk factors that cannot be modelled.
DRC | Default risk charge, DRC | Capital for sudden defaults.
SA | Standardised approach, SA | Capital by the prescribed rules.
IMA | Internal models approach, IMA | Capital by the bank’s own model.
A | Index A: approved | Trading desks with an approved model.
@ frm2mr/varvalidation
V | Value of the portfolio, V | ΔV is the gain or loss of the day.
p | Probability, p | The expected share of exceedances.
n | Number of days, n | The two digits: yesterday and today; 1 means an exceedance.
LR | Likelihood ratio, LR | cc: tests number and clustering of the exceedances together.
w | Position, w | The money in the asset.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
f | Density, f | The height of the distribution at the quantile.
T | Number of observations, T | The size of the sample.
@ frm2mr/smile
c | Call price, c( ) | For the exercise price in the brackets.
p | Put price or probability, p | In put-call parity the put price; in the two-state example the probability.
h | Small step, h | The distance between neighbouring exercise prices.
\nu | Vega, ν | How strongly the option price reacts to volatility.
E | Equity, E | The value of the shares.
A | Assets, A | The value of the whole company.
@ frm2mr/pit
U | Transformed value, U | The probability which the model gave to values up to the one observed.
u | Limit, u | Any number between 0 and 1.
X | Observed return, X | Or loss.
F | Distribution function, F( ) | Of the model.
D | Kolmogorov–Smirnov statistic, D | The largest distance between the two curves.
G | Observed distribution, G( ) | The share of the transformed values up to x.
x | Point, x | Where the two curves are compared.
W | Cramér–von Mises statistic, W² | The squared distance between the curves, added over all points.
A | Anderson–Darling statistic, A² | Like W², but the tails count more.
p | Transformed value, p | In brackets: ordered by size.
LR | Likelihood ratio, LR | Tests mean and variance together.
s | Standard deviation, s | Of the values transformed to a normal distribution; should be 1.
m | Mean, m | Of the values transformed to a normal distribution; should be 0.
@ frm2cr/decision
c | Contractual rate, c | The interest the borrower pays.
p | Probability of default, p | Of the borrower shown.
@ frm2cr/analyst
C | Capital, C | The first letter of CAMEL.
A | Asset quality, A | The second letter of CAMEL.
M | Management, M | The third letter of CAMEL.
E | Earnings, E | The fourth letter of CAMEL.
L | Liquidity, L | The fifth letter of CAMEL.
@ frm2cr/ratings
A | Index A: assets | Marks the value of the assets.
x | Ratio, x | One of the financial ratios.
Z | Z-score, Z | Above 3 default is unlikely, below 1.8 likely.
z | Score, z | The weighted sum of the ratios.
ADR | Annualised default rate, ADR | The average yearly rate.
@ frm2cr/capital
UL | Unexpected loss, UL | The standard deviation of the loss.
ULC | Contribution to unexpected loss, ULC | The part of the total UL that comes from this loan.
A | Loan A | The first loan.
B | Loan B | The second loan.
P | Index P: portfolio | Marks the whole portfolio.
n | Number of loans, n | In the portfolio.
\alpha | Shape, α | The first parameter of the beta distribution.
\beta | Shape, β | The second parameter of the beta distribution.
@ frm2cr/derivatives
s | Credit spread, s | The additional yield for the default risk.
F | Face value of the debt, F | The amount to be repaid at T. As an index: the first-year probabilities.
P | Probability, P( ) | Of n defaults.
n | Number of defaults, n | In the portfolio.
J | Index J: junior | Marks the lower tranche.
c | Contractual rate, c | The yearly spread.
@ frm2cr/spread
q | Survival probability, q | Until the date.
R | Recovery rate, R | The part that comes back after a default.
s | Credit spread, s | The additional yield for the default risk.
\alpha | Confidence level, α | For example 99%.
@ frm2cr/portfolio frm2cr/exposure
\alpha | Confidence level, α | For example 99.9%.
@ frm2cr/counterparty frm2cr/cva
s | Credit spread, s | The additional yield for the default risk.
@ frm2cr/margin
C | Cash needed, C | The amount to be covered.
h | Haircut, h | The percentage deducted from the value of the collateral.
\tau | Time, τ | The margin period of risk in years.
@ frm2cr/cva
A | Average, A | See the text next to the formula.
t | Date, t | The dates into which the life of the contract is divided.
@ frm2cr/cpstress
s | Index s: stress | Marks the values in the stress scenario.
DF | Discount factor, DF( ) | The value today of 1 paid at the time in the brackets.
V | Value of the contract, V | A loss arises only if it is positive.
p | Probability of default, p | Of the partner.
ead | Exposure at default | How much is owed at the moment of default.
lgd | Loss given default | The part of it that is lost.
n | Number of the partner, n | The sum runs over all partners.
@ frm2cr/scoring frm2cr/scoringrating
a | Constant, a | The start value of the logarithm of the odds.
b | Slope or bad share, b | How strongly the score acts; with g the share of the bad borrowers in the class.
g | Good share, g | The share of the good borrowers that fall into the class.
A | Area, A | The area under the curve.
c | Contractual rate, c | The interest the borrower pays.
\pi | Default rate, π | The share of the bad borrowers.
G | Share of good borrowers, G | Added up to the class shown.
B | Share of bad borrowers, B | Added up to the class shown.
p | Probability of default, p | Of the class; the bar means the average.
@ frm2cr/transfer
p | Probability of default, p | Of one loan.
@ frm2cr/subprime
B | Loan amount, B | At the start.
r | Yearly interest rate, r | Divided by 12: for a month.
V | House value, V | When the loan was made.
g | Yearly change of house prices, g | As a percentage.
L | Loan, L | The remaining debt.
@ frm2cr/securitisation
O | Amount, O | The volume at the start.
PF | Pool factor, PF( ) | The part of the volume still outstanding.
@ frm2cr/fundamentals
d | Marginal probability of default, d | In the year shown, given survival until then.
s | Year, s | Runs over all earlier years.
@ frm2cr/management
NPL | Non-performing loans, NPL | Loans that are no longer paid as agreed.
A | Allowances, A | Amounts already written off.
E | Equity, E | The bank’s own capital.
EIR | Effective interest rate, EIR | The original yield of the loan.
@ frm2cr/modelling
w | Weight, w | Mixes the two limits of the correlation.
MA | Maturity adjustment, MA | Longer loans need more capital.
q | Probability of default in the bad year, q | At the 99.9% level.
@ frm2cr/countryrisk
E | Index E: equity | Marks the share market.
B | Index B: bonds | Marks the bond market.
f | Index f: riskless | Marks the riskless rate.
\lambda | Exposure to the country, λ | How strongly the company depends on it.
ERP | Equity risk premium, ERP | Of a mature market.
CRP | Country risk premium, CRP | The addition for the country.
@ frm2cr/defaultprob
Q | Cumulative probability of default, Q( ) | Until the time in the brackets.
V | Survival probability or assets, V | V(t): survival until t. In the Merton model: value of the assets.
Z | Z-score, Z | Above 3 default is unlikely, below 1.8 likely.
s | Credit spread, s | The additional yield for the default risk.
E | Equity, E | The value of the shares.
D | Debt, D | The amount to be repaid.
d | d₁, d₂ | See the option formula: distance from the debt in standard deviations.
R | Recovery rate, R | The part that comes back after a default.
@ frm2cr/creditvar
p | Probability parameter, p | Of the negative binomial distribution.
x | Asset return, x | Below the limit the company defaults.
M | Transition matrix, M | The probabilities of moving from one rating to another in a year.
n | Number of years, n | How often the matrix is applied.
@ frm2cr/derivcredit
V | Value, V | Of the contract at the moment of default.
q | Probability of default, q | In the interval shown.
v | Exposure, v | Present value of the expected loss without recovery.
R | Recovery rate, R | The part that comes back after a default.
A | Company A | The first company.
B | Company B | The second company.
@ frm2cr/creditderiv
q | Survival probability, q | Until the date.
d | Discount factor, d | The value today of 1 paid at the date shown.
V | Survival probability, V | At the start of the interval minus at its end is the default probability.
D | Duration, D | Value of 1 a year until the end or default.
s | Market spread, s | The present yearly price of the protection.
c | Fixed coupon, c | 100 or 500 basis points.
a | Attachment point, a | From this loss on the tranche loses money.
b | Detachment point, b | At this loss the tranche is used up.
L | Loss of the pool, L | As a percentage.
@ frm2cr/ccp
\alpha | Confidence level, α | For example 99%.
@ frm2or/governance
a | Availability, a | The part of the time in which the system works.
@ frm2or/identification
n | Number of observations, n | Without any event.
@ frm2or/measurement
X | Event, X | The failure of one control.
q | Probability, q | Of one single event.
m | Median, m | Of the size of the loss.
A | Event A | The one whose probability is looked for.
B | Event B | What was observed.
@ frm2or/integrated
C | Capital, C | For the risk shown.
@ frm2or/cyber
N | Number of computers, N | In the network.
g | Growth rate, g | How fast the infection spreads.
@ frm2or/cybercase frm2or/outsourcing
p | Probability, p | Of the failure in the period.
L | Loss, L | What the failure costs.
x | Index x: external | Marks the price of the outside supplier.
v | Volume, v | The number of units.
@ frm2or/thirdparty
n | Number, n | How many suppliers there are in the class.
d | Days, d | How long the outage lasts.
@ frm2or/bankstress
u | Change of unemployment, u | In percentage points; in the example the unknown.
@ frm2or/raroc
v | Volatility, v | Of the value in the year shown.
CE | Common equity, CE | The shareholders’ capital.
PE | Preferred equity, PE | Capital with a fixed dividend.
R | Revenue, R | Expected income of the business.
C | Costs, C | Of running the business.
EL | Expected loss, EL | The average loss a year.
EC | Economic capital, EC | The capital needed for unexpected losses.
t | Tax rate, t | The part of the profit that goes to the state.
f | Index f: riskless | Marks the riskless rate.
A | First risk, A | The capital for the first risk.
B | Second risk, B | The capital for the second risk.
@ frm2or/planning
O | Volume, O | Of the loans made in the year v.
v | Vintage, v | The year in which the loans were made.
s | Share by age, s | The part of the defaults that falls on this age.
m | Effect of the economy, m | In the year t.
@ frm2or/basel frm2or/sma
GI | Gross income, GI | Only years with a positive value count.
V | Value of the contract, V | Positive values are owed by the partner.
NRR | Net-to-gross ratio, NRR | How much of the exposure remains after netting.
a | Add-on, a | The addition for the future exposure.
m | Multiplier, m | Set by the supervisor, at least 3.
SRC | Specific risk charge, SRC | Capital for the risk of the single issuer.
K | Capital, K | mr: market risk, op: operational risk.
LC | Loss component, LC | 15 times the average yearly operational loss.
L | Yearly loss, L | The bar means the average of ten years.
BIC | Business indicator component, BIC | The capital according to the size of the bank.
@ frm2lq/liquidity
p | Relative spread, p( ) | Bid-ask spread divided by the mid price, for the size in the brackets.
q | Position, q | The number of shares or their value.
\lambda | Confidence factor, λ | How many standard deviations.
x | Amount sold, x | On the day shown.
P | Price, P | On the day shown.
@ frm2lq/monitoring
TSL | Term structure of liquidity, TSL( ) | Payments plus reserves until the date.
TSECCF | Cumulated expected cash flows, TSECCF( ) | All expected payments until the date.
TSLGC | Liquidity generation capacity, TSLGC( ) | The money that can be raised until the date.
cf | Cash flow, cf | e: expected.
s | Date, s | Runs over all days until t.
@ frm2lq/dealer
L | Liquid assets, L | At the end of the day shown.
d | Day, d | d − 1 is the day before.
@ frm2lq/deposits
APY | Annual percentage yield, APY | The interest of a full year including compounding.
@ frm2lq/nondeposit
q | Usable part, q | The part of the money that can be invested.
V | Volume, V | The amount raised from this source.
c | Cost rate, c | The yearly cost of this source.
@ frm2lq/alm
D | Duration, D | The average time of the payments, weighted by present value.
CF | Payment, CF | In the year t.
y | Yield, y | The discount rate.
P | Price, P | The present value of all payments.
@ frm2im/factors frm2im/factortheory
p | Probability or part, p | See the text next to the formula.
s | Sensitivity to size, s | How strongly the fund moves with small companies.
h | Sensitivity to value, h | How strongly the fund moves with cheap companies.
E | Expected value or equity, E | E( ) is the expected value; in A/E the equity.
A | Assets, A | The value of the whole company.
a | Gain or constant, a | See the text next to the formula.
C | Cost, C | Of a wrong decision.
MKT | Market factor, MKT | Return of the market above the riskless rate.
SMB | Size factor, SMB | Return of small companies minus return of large ones.
HML | Value factor, HML | Return of cheap companies minus return of expensive ones.
m | Pricing kernel, m | High in bad times, when money is worth more.
b | Coefficient, b | How strongly the kernel reacts to the factor.
f | Factor, f | A common source of risk. After r: the riskless rate.
K | Number of factors, K | How many common sources of risk there are.
\gamma | Risk aversion, γ | How much additional return is demanded for risk.
x | Unknown, x | The number one looks for.
@ frm2im/alpha
BAB | Betting against beta, BAB | Buys shares with low beta and sells those with high beta, both scaled to beta 1.
L | Index L: low | Marks shares with low beta.
H | Index H: high | Marks shares with high beta.
@ frm2im/construction
\psi | Active risk, ψ | The standard deviation of the return difference from the benchmark.
\lambda | Risk aversion, λ | How strongly active risk is punished.
MCAR | Marginal contribution to active risk, MCAR | How much active risk grows with a small addition of the share.
SC | Selling cost, SC | As a percentage.
PC | Purchase cost, PC | As a percentage.
D | Dispersion, D | The distance between the best and the worst account.
\alpha | Alpha, α | The expected additional return of the share.
@ frm2im/budgeting frm2im/analytical
\alpha | Confidence factor, α | How many standard deviations.
P | Index P: portfolio | Marks the whole portfolio.
W | Wealth, W | The value of the portfolio.
x | Position, x | The money in the asset.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
a | Change of the position, a | The new trade.
B | Asset B | The second asset.
@ frm2im/evaluation
t | t-statistic or time, t | With α: the estimate divided by its standard error. As an index: the period.
\Theta | Manipulation-proof measure, Θ | A riskless return of this size would be as good as the fund.
T | Number of periods, T | The length of the history.
a | Constant, a | The return without timing ability: selection.
b | Beta, b | The basic sensitivity to the market.
c | Timing coefficient, c | Positive if the fund holds more shares when the market rises.
e | Residual, e | The part not explained by the market.
D | Dummy, D | 1 when the market beats the riskless rate, otherwise 0.
M | Index M: market | Marks the return of the market.
B | Index B: benchmark | Marks the benchmark.
P | Index P: portfolio | Marks the portfolio.
@ frm2im/monitoring
TE | Tracking error, TE | The standard deviation of the return difference.
@ frm2im/hedgefunds frm2im/hfstrategies
R | Return, R | Of the fund.
F | Factor, F | The return of the factor with this number.
f | Index f: riskless | Marks the riskless rate.
@ frm2im/fraud
y | True value, y | The hat means the prediction, the bar the average.
@ frm2im/distress frm2im/privatemarkets
x | Payment, x | On the day shown.
V | Value of the fund, V | At the end of the year.
g | Growth rate, g | The yearly return of the investments.
D | Distributions, D | Money paid out in the year.
C | Contributions, C | Money called in the year.
a | Smoothing, a | How strongly the reported return depends on the last one.
@ frm2im/madoff
R | Money in the fund, R | At the start of the year.
C | Cash, C | The money that is really there.
w | Withdrawal rate, w | The part paid out each year.
g | Promised return, g | A year.
c | New deposits, c | A year.
@ frm2im/scenarios
z | z-value, z | The size of the shock in standard deviations.
@ frm2im/fundliquidity
V | Value, V | What the share is worth after the news.
@ frm2ci/resilience
E | Expected yearly loss, E | Frequency times average size.
\lambda | Frequency, λ | The average number of events a year.
@ frm/hedge
h | Hedge ratio, h | How many units are sold for one unit held.
G | Gold price, G | The price at the end.
a | Constant, a | The average change of S if F does not move.
b | Slope, b | By how much S changes if F changes by 1: the best hedge ratio.
V | Variance or value, V | V(h) is the variance of the hedged position; V_A and V_F are the values of the position and of one contract.
F | Futures price, F | The price agreed today for later delivery.
Q | Quantity, Q | A: of the position, F: of one contract.
N | Number of contracts, N | How many futures are needed.
@ frm1qa/multiple
p | Index p: portfolio | Marks the return of the portfolio.
f | Index f: riskless | Marks the riskless rate.
@ frm1qa/distributions
P | Price or probability, P | See the text next to the formula.
@ frm1qa/mlprediction
P | Probability, P | Of the event, between 0 and 1.
@ frm1qa/simulation
p | Estimated price, p | The average of the simulated results.
@ frm1vrm/var frm2mr/corrempirical frm2mr/varvalidation
s | Simulation error, s | The typical error of the estimate.
P | Index P: portfolio | Marks the whole portfolio.
@ frm1vrm/country
y | Yield, y | Of the government bonds of the country shown.
@ frm2mr/termscience
u | Up state, u | Marks the values after a rise of the rate.
d | Down state, d | Marks the values after a fall of the rate.
@ frm2mr/pit
PL | Gain or loss, PL | The result of the day.
@ frm2mr/frtbfinal
fx | Label: foreign exchange | Shows which risk class is meant.
c | Index c | Marks the present multiplier.
@ frm2cr/ratings
cum | Label: cumulative | From the start until the year shown.
fwd | Label: forward | For this one year, given survival until then.
@ frm2cr/management
marg | Label: marginal | For this one year.
@ frm2cr/cpstress
epe | Expected positive exposure | The average exposure over the year.
\alpha | Multiplier, α | The supervisory factor, 1.4.
@ frm2cr/derivcredit
P | Probability of default, P | AB: both companies together.
@ frm2or/basel
\Sigma | Sum, Σ | Add up over all contracts.
cr | Label: credit risk | Shows which risk is meant.
op | Label: operational risk | Shows which risk is meant.
c | Index c | Marks the multiplier of the present.
@ frm2im/construction
p | Index p: portfolio | Marks the portfolio.
@ frm1vrm/operational frm2or/sma
e | e = 2.71828… | The base of the natural logarithm; it makes the multiplier exactly 1 for a bank with average losses.
@ frm*
/N(?=\s*(?:\\!)?\s*(?:\\left)?\()/ | Normal probability, N( ) | The probability that a standard normal number is below the value in the brackets.
/N(?=\^\{-1\})/ | Inverse of the normal distribution, N⁻¹( ) | Gives the point below which a standard normal number lies with the probability in the brackets.
\Phi | Normal probability, Φ( ) | The probability that a standard normal number is below the value in the brackets. With −1 above it, the reverse: the point that belongs to a probability.
\varphi | Height of the bell curve, φ( ) | The density of the standard normal distribution at the point in the brackets.
/P(?=\s*(?:\\!)?\s*(?:\\left)?\()/ | Probability, P( ) | How likely the event in the brackets is; the vertical bar means “given that”.
\chi | Chi-square distribution, χ² | The distribution with which the statistic is compared; the number shows the degrees of freedom.
VaR | Value at risk, VaR | The loss which is not exceeded with the given probability.
ES | Expected shortfall, ES | The average loss in the cases worse than VaR.
\sigma | Standard deviation, σ | How strongly the quantity fluctuates (volatility); the small letter shows which quantity.
\rho | Correlation, ρ | How strongly two quantities move together, between −1 and +1.
\beta | Beta, β | How strongly the quantity reacts to the market, the factor or the variable shown by the small letter.
\mu | Mean, μ | The expected value of the quantity.
\varepsilon | Error, ε | The unpredictable part.
\epsilon | Error, ϵ | The unpredictable part.
r | Rate, r | An interest rate or return; the small letter shows which one.
w | Weight, w | The part of the wealth in the asset.
t | Time, t | The date or the number of the period.
T | End, T | The time to maturity in years, or the last period.
S | Price of the underlying, S | The price of the asset at the date shown.
K | Exercise price, K | The price fixed in the contract.
z | z-value | How many standard deviations the value lies away from the mean.
n | Number, n | How many elements or periods there are.
i | Running number, i | Shows which element of the list is meant.
`);
