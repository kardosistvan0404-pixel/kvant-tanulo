/* További képletjelek magyarázata az egyetemi fejezetek angol változatában (olvasó: js/terms.js, KT.symbols; bnp/* = a tárgy minden fejezete) */
KT.symbols(String.raw`
@ bnp/penz
M | Money, M | M1 is the money of the public, M0 the money created by the central bank.
C | Cash, C | Banknotes and coins held by the public.
SD | Sight deposits, SD | Money on current accounts.
R | Reserves, R | Money of the banks at the central bank.
c | Cash ratio, c | Cash divided by sight deposits.
sd | Deposits per deposit, sd | Equal to 1: sight deposits divided by themselves.
r | Reserve ratio, r | Reserves divided by sight deposits.
D | Deposits, D | Money on bank accounts.
L | Loans, L | What the banks lend.
\gamma | Function γ( ) | The upper limit that follows from the banks’ side.
B | Banks’ reserves, B | What the banks have available.
g | Function g( ) | A second limit from the banks’ side.
T | Transactions, T | What the public can pay.
\varphi | Function φ( ) | The upper limit that follows from the money of the public.
H | Money of the public, H | What households and companies have available.
f | Function f( ) | A second limit from the side of the public.
@ bnp/makro
S | Saving, S | p: private saving.
I | Investment, I | Spending on machines, buildings and stocks.
X | Exports, X | Goods and services sold abroad.
IM | Imports, IM | Goods and services bought abroad.
H | Households, H | The first sector.
W | Index W: world | Marks the whole world.
RoW | Rest of the world, RoW | All other countries.
p | Index p: private | Marks households and companies.
G | Government spending, G | What the state spends on goods and services.
T | Taxes, T | The revenue of the state.
ex | Label: ex | “ex post” means looking back, “ex ante” planned in advance.
F | Production function, F( , ) | How much can be produced with this capital and labour.
K | Capital, K | Machines and buildings.
L | Labour, L | The hours worked.
Y | Output, Y | The gross domestic product.
d | Change, d | The change of the exchange rate as a percentage.
E | Expected value, E( ) | What the market expects today.
e | Exchange rate, e | The price of the foreign currency.
C | Consumption, C | What households spend.
terv | Label: planned | Shows that planned spending is meant.
@ bnp/hozamgorbe
f | Forward rate, f | The rate for the period between the two dates, implied by today’s rates.
s | Moment, s | Runs from 0 to t.
P | Discount factor, P( ) | The price today of 1 paid at the time in the brackets.
E | Expected value, E[ ] | What the market expects today.
eff | Label: effective | With yearly compounding.
@ bnp/hozamok
V | Value, V | The money after the number of periods shown.
x | Small number, x | Any number near 0; here the return.
z | Return, z | The return needed to make up for x.
m | Compounding periods per year, m | How often interest is added.
A | Index A: arithmetic | Marks the usual average.
G | Geometric average, G | The equal yearly return which leads to the same end value. G with a time below: growth factor.
P | Price, P | The price of the bond, or the discount factor for the time in the brackets.
c | Coupon rate, c | The yearly interest as a percentage of the face value.
C | Coupon, C | The yearly interest payment.
n | Number of periods, n | How many returns are averaged, or years to maturity.
@ bnp/kotvenyek
P | Price, P | The value of the bond at the yield in the brackets.
W | Wealth, W | The value of the bond and the reinvested payments at the horizon H.
H | Horizon, H | The date at which the money is needed.
c | Coupon rate, c | The yearly interest as a percentage of the face value.
N | Face value, N | The amount repaid at the end.
A | Bond A | The first bond of the example.
B | Bond B | The second bond of the example.
C | Bond C | The third bond of the example.
D | Duration, D | The average time of the payments, weighted by present value.
CF | Payment, CF | The payment at the date shown.
n | Quantity, n | How many bonds of this kind are held.
@ bnp/swap
L | Reference rate, L | The floating rate fixed at the start of the period.
N | Notional amount, N | The amount on which the interest is calculated.
B | Value of the bond, B | The floating or fixed leg seen as a bond.
A | Assets, A | Fixed or floating, as the label shows.
G | Gap, G | Floating assets and liabilities compared with fixed ones.
c | Swap rate, c | The fixed rate at which the swap is worth zero.
P | Discount factor, P( ) | The price today of 1 paid at the time in the brackets.
S | Exchange rate, S | S₀ is today’s price of the foreign currency.
F | Forward exchange rate, F | Agreed today for the date shown.
V | Value, V | The value of the swap.
\delta | Length of the period, δ | In years.
\tau | Time to the next payment, τ | In years.
@ bnp/faktor
M | Index M: market | Marks the market portfolio.
s | Sensitivity to size, s | How strongly the share moves with small companies.
h | Sensitivity to value, h | How strongly the share moves with cheap companies.
E | Expected value, E( ) | The average return one expects.
A | Portfolio A | One of the portfolios of the example.
B | Portfolio B | One of the portfolios of the example.
C | Portfolio C | One of the portfolios of the example.
D | Portfolio D | One of the portfolios of the example.
P | Portfolio P | The portfolio that is examined.
K | Number of factors, K | How many common sources of risk there are.
\lambda | Factor premium, λ | The additional return for one unit of sensitivity.
SV | Small value, SV | Small companies with a low price compared with book value.
SN | Small neutral, SN | Small companies in the middle group.
SG | Small growth, SG | Small companies with a high price compared with book value.
BV | Big value, BV | Large companies with a low price compared with book value.
BN | Big neutral, BN | Large companies in the middle group.
BG | Big growth, BG | Large companies with a high price compared with book value.
f | Index f: riskless | Marks the riskless rate.
r | Return, r | The small letters show the asset and the month.
y | Dependent variable, y | The return to be explained; the bar means the average.
e | Residual, e | The part of the return that the factors do not explain.
X | Matrix of the factors, X | One row for each month, one column for each factor.
b | Coefficient, b | The estimated sensitivities.
a | Constant, a | The part of the return which the factors do not explain.
u | Error, u | The unpredictable part.
@ bnp/capm
A | Risk aversion or portfolio, A | In U: how much additional return is demanded for risk. Elsewhere: portfolio A.
U | Utility, U | How attractive the portfolio is to the investor.
E | Expected return or equity, E | E( ) is the expected return; as an index the share fund, in D/E the equity.
D | Bond fund or debt, D | As an index the bond fund, in D/E the debt.
M | Index M: market | Marks the market portfolio.
d | Tiny change, d | dE/dσ is the slope of the curve.
R | Excess return, R | The return above the riskless rate.
y | Part in the risky portfolio, y | Or, in the regression, the return to be explained.
e | Own risk, e | The part of the return that only this share has.
T | Tax rate, T | The part of the profit that goes to the state.
x | Explaining variable, x | The return of the market; the bar means the average.
f | Index f: riskless | Marks the riskless rate.
N | Number of assets, N | In the portfolio.
@ bnp/kifizetes bnp/crr bnp/bsm bnp/gorogok
c | Call price, c | The price of the right to buy.
p | Put price or probability, p | The price of the right to sell; in the tree the real probability of a rise.
q | Risk-neutral probability or dividend yield, q | In the tree the probability of a rise used for pricing; elsewhere the dividend yield.
F | Forward price, F | The price agreed today for delivery at T.
D | Dividends, D | Their present value until T.
V | Value of the option, V | At the date and price shown.
f | Forward value, f | What the forward contract is worth now.
u | Up factor, u | The price is multiplied by it in a rise.
d | Down factor or tiny change, d | In the tree the factor of a fall; in dV, dS, dt an infinitely small change.
j | Number of rises, j | In the tree.
n | Number of steps or simulations, n | The error falls as it grows.
BS | Label: Black–Scholes | The exact value of the formula.
P | Discount factor or probability, P( ) | With two dates the discount factor; with an event in the brackets its probability.
\Pi | Hedged portfolio, Π | The option together with the shares sold against it.
E | Expected value, E[ ] | In the world shown by the small letter.
Q | Index Q: risk-neutral world | The probabilities used for pricing.
W | Brownian motion, W | The random movement of the price.
x | Unknown or number, x | See the text next to the formula.
\varphi | Height of the bell curve, φ( ) | The density of the standard normal distribution.
B | Loan, B | The money borrowed or invested in the copy of the option.
s | Standard deviation, s | Of the simulated results; e: hedging error.
h | Quantity of the hedge, h | How many units of the hedging instrument are bought.
w | Number of options, w | Needed to remove gamma or vega.
i | Running number, i | Shows the price step or the simulated path.
Z | Random number, Z | Standard normal: mean 0, standard deviation 1.
k | Time step, k | Its number in the grid.
a | Weight in the grid, a | How strongly the lower neighbour counts.
b | Weight in the grid, b | How strongly the middle point counts.
M | Number of price steps, M | In the grid.
N | Normal probability or number of steps, N | With brackets: the probability that a standard normal number is below the value in them. As an exponent: the last time step.
@ pkk/t01
x | Vector of returns, x | One number for each asset.
u | Independent random numbers, u | Standard normal, one for each asset.
L | Lower triangular matrix, L | L·Lᵀ gives the covariance matrix; it turns independent numbers into related ones.
f | Function f( ) | The value that depends on the price.
y | Log return, y | The logarithm of the growth.
m | Mean, m | Of the log return.
s | Standard deviation, s | Of the log return.
R | Correlation matrix, R | All correlations together.
D | Diagonal matrix, D | The volatilities, one for each asset.
I | Identity matrix, I | Ones in the diagonal, zeros elsewhere: independent quantities.
l | Element of L, l | The row and column are shown by the small letters.
V | Value of the position, V | The money in the asset.
q | Quantile, q | The value below which the share shown lies.
@ pkk/t02
Y | Quantile, Y | The point of the standard normal distribution that belongs to the level.
p | Probability, p | Of the tail or of a loss.
x | Value, x | A possible value of X.
q | Quantile, q | The value below which the share shown lies.
f | Density, f( ) | How frequent returns of this size are.
c | Cash, c | A fixed amount added to the position.
A | Position A | The first position.
B | Position B | The second position.
L | Loss, L | The random loss.
N | Number or normal distribution, N | Number of shares; with brackets the normal distribution.
n | Number of observations, n | The size of the window.
F | Distribution function, F( ) | The probability of being at most the number in the brackets.
@ pkk/t03 pkk/t04 pkk/t05 pkk/t06 pkk/t07
D | Duration or volatility matrix, D | With a star the modified duration. In Σ = D R D the diagonal matrix of the volatilities.
R | Correlation matrix, R | All correlations together.
N | Number or normal, N | Number of units; with brackets the normal distribution.
v | Positions, v | The money in each asset.
m | Number, m | Of observations or of payments a year.
u | Return of the day, u | The surprise of the day shown.
\omega | Constant, ω | Pulls the variance back to its long-run level.
V | Value, V | Of the position or contract; V_L is the long-run variance.
c | Payment or call price, c | See the text next to the formula.
p | Put price or probability, p | See the text next to the formula.
P | Price, value or probability, P | With an event in the brackets a probability, otherwise the price or the portfolio.
f | Function or forward value, f | See the text next to the formula.
x | Risk factor, x | Δx is its change.
y | Yield, y | Δy is its change.
s | Spread or standard deviation, s | See the text next to the formula.
B | Bond, B | Its value.
h | Part or horizon, h | The share that goes to the longer key maturity, or the number of days.
a | Coefficient, a | Of the quadratic equation.
b | Coefficient, b | Of the quadratic equation.
X | Random quantity or strike, X | See the text next to the formula.
L | Factor curve, L( ) | How strongly the yield of this maturity moves with the factor.
e | Sensitivity, e | To the factor with this number.
Q | Risk-neutral probability, Q( ) | Used for pricing.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
q | Quantile, q | The value below which the share shown lies.
w | Weight or corrected quantile, w | See the text next to the formula.
k | Number or index, k | See the text next to the formula.
\theta | Decay, θ | How quickly the correlation falls with the distance of the maturities.
WS | Weighted sensitivity, WS | Sensitivity times risk weight.
RW | Risk weight, RW | Prescribed by the regulation.
W | Risk weight, W | Prescribed by the regulation.
S | Price or net sensitivity, S | With a risk class below: the sum of its weighted sensitivities.
j | Class of liquidity or running number, j | See the text next to the formula.
@ pkk/t08
R | Asset return or correlation, R | R_i is the return of the company; under the root the correlation of the regulation.
w | Weight of the common factor, w | The larger, the more the companies move together.
X | Common factor, X | The state of the economy.
Z | Default limit, Z | Below it the company defaults.
L | Loss, L | In the state of the economy given in the brackets.
C | Collateral or current value, C | See the text next to the formula.
V | Value of the contracts, V | With the partner.
a | Add-on factor, a | For the possible rise of the exposure.
E | Exposure, E | Towards the partner; the label shows which.
CF | Payment, CF | In the year shown.
x | Argument, x | The number put into the normal distribution.
G | Inverse of the normal distribution, G( ) | Gives the point that belongs to a probability.
S | Sales, S | In millions of euros.
@ pkk/t09
V | Survival probability, V( ) | Until the time in the brackets.
s | Credit spread, s | The additional yield for the default risk.
R | Recovery rate, R | The part that comes back after a default.
q | Confidence level, q | For example 99.9%.
E | Expected value, E | In the risk-neutral world.
Q | Risk-neutral world, Q | The probabilities used for pricing.
k | Number of defaults, k | In the portfolio.
x | Unknown or number, x | See the text next to the formula.
c | Coupon, c | The yearly interest.
N | Notional amount or normal, N | N(1 − R) is the payment after a default.
@ pkk/t10
D | Debt, D | The amount to be repaid at T: the exercise price.
E | Equity, E | The value of the shares.
B | Value of the debt, B | Today.
V | Value of the assets, V | Of the whole company.
W | Brownian motion, W | The random movement of the value.
f | Function f( , ) | The value of the shares as a function of the assets and time.
y | Yield of the debt, y | Continuously compounded.
s | Credit spread, s( ) | For the maturity in the brackets.
g | Function g( ) | Translates the distance to default into a frequency observed in data.
p | Probability, p | Estimated by simulation.
@ pkk/t11
V | Value, V | V₁ is the value in a year.
q | Confidence level, q | For example 99.9%.
P | Transition matrix, P | The probabilities of moving from one rating to another.
m | Number of defaults, m | In the portfolio.
p | Probability, p | Of the rating or of the negative binomial distribution.
L | Loss, L | The sum over all defaulted loans.
R | Recovery rate, R | The part that comes back after a default.
X | Asset return, X | Below the limit the company defaults.
x | Limit or value, x | See the text next to the formula.
@ pkk/t12
V | Value, V | Of the contracts with the partner.
C | Collateral, C | Received from the partner.
f | Value of the contract, f | nd: without default risk.
s | Credit spread, s | The additional yield for the default risk.
R | Recovery rate, R | The part that comes back after a default.
q | Probability of default, q | In the interval shown.
v | Value of the exposure, v | Present value of the expected exposure in the interval.
y | Yield, y | With a star: with default risk.
p | Path, p | The number of the simulated path.
E | Exposure, E | Positive value of the contracts.
A | Partner A | One of the parties.
B | Partner B | One of the parties.
X | Position, X | The amount of the contract.
m | Drift, m | The average change a year.
x | Credit quality, x | Of the partner; below the limit there is a default.
Z | Common factor, Z | Joins the exposure and the quality of the partner.
H | Haircut, H | The percentage deducted for changes in value.
M | Maturity or period, M | See the text next to the formula.
MF | Maturity factor, MF | Shortens the exposure to the period until the loss is closed out.
@ pkk/t13
v | Loss, v | The size of one loss.
x | Limit, x | A large loss.
K | Constant, K | Scales the tail probability.
X | Size of a loss, X | The number shows which one.
L | Total loss, L | Of one simulated year.
A | Bank A | The own bank.
B | Bank B | The bank from which the data come.
n | Number of losses, n | In the year.
@ pkk/t15
X | First quantity, X | The loss of the first position.
Y | Second quantity, Y | The loss of the second position.
a | Vector of the position, a | How strongly each risk factor acts.
x | Scenario, x | The changes of the risk factors.
y | Result, y | See the text next to the formula.
c | Limit, c | How far away the scenario may be.
q | Probability level, q | For example 99%.
n | Number, n | v: of the VaR days, s: of the stress days.
p | Probability, p | Of the scenario.
v | Index v: VaR | Marks the normal period.
s | Index s: stress | Marks the stress period.
\nu | Degrees of freedom, ν | The smaller, the fatter the tails.
k | Number of standard deviations, k | Of the shock.
K | Capital, K | Required by the regulation.
m | Multiplier, m | Set by the supervisor.
S | Share price, S | At the horizon.
@ pkk/t14
Z | Limit, Z | How many failed banks a bank survives.
c | Coreness, c | How far the bank belongs to the core of the network.
A | Matrix of connections, A | 1 if the two banks are connected, otherwise 0.
k | Number of partners, k | Of the bank.
\gamma | Exponent, γ | The smaller, the more very large hubs there are.
m | Number, m | See the text next to the formula.
S | Error, S( ) | What the core model does not explain.
f | Part of the partners, f | That has failed.
\theta | Part of the balance sheet, θ | Lent to other banks.
E | Equity, E | The bank’s own capital.
X | Loan or return, X | X_ij: loan from i to j. Xⁱ: return of the bank i.
q | Level, q | Of the VaR or CoVaR.
D | Value of the default, D | See the text next to the formula.
x | Value, x | A possible value of the return.
z | z-value, z | Of the probability level.
a | Limit, a | Below it lies the bad state.
L | Number of connections, L | In the network.
p | Probability, p | Of a connection.
\delta | Distance, δ | See the text next to the formula.
u | Bank u | The start of the path.
v | Bank v | The end of the path.
B | Bank B | One of the banks.
C | Bank C | One of the banks.
w | Index weight, w | In the systemic importance score.
@ pkk/t16
x | Risk factors, x | Their joint change.
L | Lower triangular matrix, L | L·Lᵀ gives the covariance matrix.
l | Element of L, l | The row and column are shown by the small letters.
p | Confidence level or probability, p | See the text next to the formula.
a | Constant, a | The part that does not depend on the risk factors.
b | Sensitivities, b | How strongly the payment reacts to each risk factor.
CF | Payment, CF | The cash flow of the company.
g | Function g( ) | Any relation between price and payment.
m | Mean, m | Of the log return.
I | Identity matrix, I | Independent quantities with variance 1.
A | Event A | The one whose probability is looked for.
B | Event B | What is already known.
D | Volatility matrix, D | The volatilities in the diagonal.
R | Correlation matrix or return, R | See the text next to the formula.
N | Number of simulations, N | How many paths are made.
q | Quantile, q | The value below which the share shown lies.
y | Simulated value, y | In brackets: ordered by size.
@ pfm*
P | Real probability, P | How likely the event in the brackets really is.
Q | Pricing probability, Q | Under it all discounted prices are fair games (martingales).
E | Expected value, E | Under the probability shown above it.
S | Share price, S( ) | At the time in the brackets.
B | Bank account, B( ) | The value of 1 invested at the riskless rate; as a coefficient see the text.
V | Value, V | Of the portfolio or of the option at the time shown.
r | Riskless rate, r | Per step or continuously compounded.
f | Payoff or function, f | What the contract pays, or any function.
b | Up return or drift, b | In the tree the return in a rise; in dX = b dt + … the drift.
a | Down return or drift, a | In the tree the return in a fall; in dX = a dt + … the drift.
p | Probability of a rise, p | With a star: the risk-neutral one.
q | Probability of a fall or dividend yield, q | In the tree 1 − p; elsewhere the dividend yield.
C | Price of the contract, C | Its value today.
X | Random quantity or process, X | Its value is not known in advance.
Y | Random quantity, Y | Its value is not known in advance.
Z | Envelope or density, Z | For American options the smallest supermartingale above the payoff; when the probability is changed the density.
M | Martingale, M | A fair game: its expected value is its present value.
A | Event or growing part, A | An event, or the predictable increasing part of the Doob decomposition.
x | Value, x | A possible value, or the logarithm of the price.
s | Moment, number of rises or price, s | See the text next to the formula.
v | Starting capital or value function, v | See the text next to the formula.
g | Function g( ) | The payoff or any other function.
h | Length of a step, h | In years.
w | Brownian motion, w( ) | Independent normal changes with variance equal to the time passed.
d | Tiny change or dimension, d | dt, dS: infinitely small changes. In ℝᵈ the number of dimensions.
\omega | Outcome, ω | One possible course of events.
\Omega | Sample space, Ω | All possible outcomes together.
F | Information, F | Everything that is known at the time shown.
R | Real numbers, ℝ | The number above shows how many coordinates there are.
D | Variance, D² | The squared standard deviation.
N | Number of steps or numeraire, N | How finely the time is divided, or the asset in which prices are measured.
k | Running number, k | Shows the step or the path.
j | Running number, j | Shows the element of the list.
O | Order of size, O( ) | The error is at most a constant times the quantity in the brackets.
o | Smaller order, o( ) | Vanishes faster than the quantity in the brackets.
e | Error or unit vector, e | See the text next to the formula.
c | Constant, c | See the text next to the formula.
u | Upper neighbour or number, u | See the text next to the formula.
m | Middle value or mean, m | See the text next to the formula.
y | Variable, y | See the text next to the formula.
z | Number, z | A value of the normal distribution.
\tau | Stopping time or time to maturity, τ | The moment of exercise; in the equations the remaining time.
\gamma | Number of shares, γ | Held in the portfolio; in the proofs an exponent.
\varepsilon | Small number, ε | As small as one likes.
\Phi | Normal probability, Φ( ) | The probability that a standard normal number is below the value in the brackets.
\Theta | Theta, Θ | The change of value as time passes.
\mu | Drift, μ | The average yearly growth.
L | Function or density, L | See the text next to the formula.
I | Integral, I | Its simulated value; the bar means the average.
G | Growth factor of the error, G | At most 1: the method is stable.
K | Exercise price, K | The price fixed in the contract.
T | Maturity, T | The last date.
t | Time, t | The present date.
n | Number, n | How many elements, steps or paths there are.
i | Running number, i | Shows the element of the list.
U | Value of the game, U | Of the best strategy from here on.
W | Wealth, W | See the text next to the formula.
\Psi | Tail probability, Ψ( ; , ) | The probability of at least so many rises, for the number of steps and probability shown.
diff | Label: diffusion | The random part of the equation.
drift | Label: drift | The average change.
med | Median | Half of the cases lie below it.
@ kamat*
r | Short rate, r | The interest rate for the next instant.
d | Tiny change, d | dt, dr: infinitely small changes.
p | Price of a zero-coupon bond, p( , ) | Today is the first date, the payment of 1 comes at the second.
P | Price of a zero-coupon bond or probability, P | With two dates a bond price, with an event its probability.
T | Maturity, T | The date of the payment.
t | Time, t | The present date.
W | Brownian motion, W | The random movement; with a star in the risk-neutral world.
A | Function A | The part of the bond price that does not depend on the rate.
B | Function B | How strongly the bond price reacts to the short rate; B(t) alone: the bank account.
k | Constant of the drift, k | k/θ is the long-run level.
\theta | Speed of return, θ | How quickly the rate returns to its long-run level.
\alpha | Constant of the drift, α | α/β is the long-run level.
\beta | Speed of return, β | How quickly the rate returns to its long-run level.
\sigma | Volatility, σ | How strongly the rate fluctuates.
b | Level or coefficient, b | See the text next to the formula.
a | Speed or constant, a | See the text next to the formula.
x | First factor or value, x | The random part of the short rate; elsewhere a possible value.
y | Yield or second factor, y | With two dates the yield; otherwise the second random part of the short rate.
\varphi | Shift, φ( ) | Added so that the model gives exactly today’s prices.
f | Forward rate or density, f | With two dates the rate agreed today for the instant T; with one the density.
F | Value function or information, F | The price of the contract as a function of time and rate; after a bar the information known.
X | Process or strike, X | A random process; in option formulas the exercise price.
N | Normal distribution or number, N | With brackets mean and variance; otherwise the number of steps or the notional.
s | Moment, s | Runs between the two dates; also a standard deviation.
u | Moment or up, u | Runs between the two dates; as an index the upward branch.
v | Variance, v( ) | Of the rate at the time in the brackets.
m | Mean or middle, m( ) | Of the rate at the time in the brackets; as an index the middle branch.
h | Step or distance, h | The length of the period, or the limit in the option formula.
\mu | Drift, μ | The average change per year.
\lambda | Market price of risk, λ | The additional return per unit of volatility.
V | Value, V | Of the contract.
K | Exercise rate or price, K | Fixed in the contract.
S | Swap rate, S | The fair fixed rate for the dates shown.
E | Expected value, E | Under the probability shown above it.
L | Market rate or likelihood, L | The rate for the period; in estimation the likelihood function.
D | Discount factor or matrix, D | See the text next to the formula.
Q | Survival probability or matrix, Q | See the text next to the formula.
R | Recovery rate or function, R | See the text next to the formula.
M | Label M: market | Marks prices observed in the market.
C | Coefficient or event, C | See the text next to the formula.
G | Matrix G | Part of the system of linear equations.
H | Matrix H | Part of the system of linear equations.
Y | Matrix block, Y | Part of the larger matrix.
Z | Matrix block, Z | Part of the larger matrix.
U | Matrix block, U | Part of the larger matrix.
I | Identity matrix, I | Ones in the diagonal, zeros elsewhere.
\Sigma | Volatility matrix, Σ | How strongly each random movement acts on each factor.
\chi | Chi-square distribution or indicator, χ | As an exponent-2 sign the distribution; with a set below: 1 if the event happens, otherwise 0.
\gamma | Exponent or coefficient, γ | How strongly the volatility depends on the level of the rate.
\ell | Log-likelihood or vector, ℓ | See the text next to the formula.
c | Coefficient, c | See the text next to the formula.
e | Error, e | The distance from the middle point of the tree.
i | Running number, i | Shows the time step or the element.
j | Running number, j | Shows the level in the tree.
l | Running number, l | Shows the level in the tree.
n | Number, n | How many elements there are.
z | Random number, z | Standard normal.
\tau | Time to maturity, τ | T − t, or the length of a period.
ZBP | Put on a zero-coupon bond, ZBP | The right to sell the bond at the price X.
@ aring/evt
G | Limit distribution, G( ) | Of the normalised largest value.
u | Threshold, u | Only losses above it are used.
M | Largest value, M | Of n observations.
L | Slowly varying function, L( ) | Changes so slowly that it does not matter for the tail.
a | Shift, a | With it the maximum is centred.
b | Scale, b | With it the maximum is made comparable.
\ell | Log-likelihood, ℓ | How well the parameters fit the data; the larger, the better.
\vartheta | Parameters, ϑ | All unknown numbers together; the hat means the estimate.
D | Deviance, D( ) | How much worse the fit becomes when the parameter is fixed.
A | Anderson–Darling statistic or dependence function, A | See the text next to the formula.
H | Hill estimate or spectral measure, H | See the text next to the formula.
m | Number of blocks, m | How many largest values are used.
C | Constant, C | Scales the tail probability.
y | Excess, y | How far the loss lies above the threshold.
e | Mean excess, e( ) | The average amount by which losses exceed the threshold in the brackets.
Z | Limit quantity, Z | It has the limit distribution.
\theta | Extremal index, θ | 1 for independent values; smaller if extremes come in clusters.
v | Second threshold, v | Higher than u.
p | Probability, p | Of being exceeded.
N | Number of exceedances, N | Above the threshold.
@ aring/stabilis
X | Random quantity, X | Stable distributed.
a | Constant, a | Multiplies the first quantity.
b | Constant, b | Multiplies the second quantity.
c | Constant, c | The scale of the sum.
d | Constant or tiny change, d | The shift of the sum; in integrals an infinitely small step.
\varphi | Characteristic function, φ( ) | The Fourier transform of the distribution; describes it completely.
\gamma | Scale, γ | How wide the distribution is.
\delta | Location, δ | Shifts the distribution.
\beta | Skewness, β | Between −1 and 1; 0 means symmetric.
\alpha | Stability index, α | Between 0 and 2; the smaller, the fatter the tails.
L | Slowly varying function, L( ) | Does not matter for the tail.
C | Constant, C | Scales the tail probability.
G | Normal quantity, G | Or the limit distribution.
Z | Limit quantity, Z | The limit of the normalised sum.
i | Imaginary unit, i | i² = −1. As an index: running number.
W | Exponential quantity or Brownian motion, W | See the text next to the formula.
U | Uniform quantity, U | Evenly distributed on the interval.
\Theta | Uniform angle, Θ | Used in the simulation.
V | Function V( ) | Of the angle, in the integral formula.
\psi | Function ψ( ) | The exponent for one direction.
I | Exponent, I( ) | Of the characteristic function.
A | Mixing quantity, A | A positive stable random variance.
Unif | Uniform distribution, Unif( , ) | Every value between the two limits is equally likely.
Exp | Exponential distribution, Exp( ) | The number in the brackets is its rate.
T | Turning point or transposed, T | See the text next to the formula.
@ aring/lasso oko/lasso
X | Matrix of the variables, X | One row for each observation, one column for each variable.
y | Dependent variable, y | The quantity to be predicted.
Y | New value, Y | The quantity to be predicted.
I | Identity matrix or interval, I | Ones in the diagonal, zeros elsewhere; with k: the k-th part of the data.
T | Transposed or length, T | Above a matrix: rows and columns exchanged. Otherwise the number of periods.
L | Norm or likelihood, L | L₁: sum of absolute values, L₂: root of the sum of squares. In ln L: the likelihood.
S | Shrinkage or matrix, S | S( , ) pulls the first number towards zero by the second; S alone is a matrix or the set of chosen variables.
z | Number, z | The estimate before shrinkage.
s | Position or factor, s | See the text next to the formula.
t | Limit, t | The largest allowed sum, or the amount of shrinkage.
A | Start point, A | On the line between two solutions.
B | End point, B | On the line between two solutions.
D | Direction, D | From A to B.
Q | Loss function, Q( ) | What is made as small as possible.
b | Coefficient, b | One single coefficient.
x | Variable, x | One of the explaining quantities.
r | Residual or return, r | What is still unexplained; or the return of the index.
R | Matrix of returns, R | Of the shares.
w | Weight, w | Of the share or of the penalty.
c | Correlation, c | Of the variable with the residual.
G | Matrix G | Inner products of the variables.
K | Number of parts, K | In cross-validation.
k | Part or number of parameters, k | See the text next to the formula.
m | Number of observations, m | In the test set.
d | Forecast horizon or choice, d | The one with the smallest error.
\gamma | Vector or exponent, γ | See the text next to the formula.
C | Covariance matrix, C | Of the variables in the sets shown.
O | Order of size, O( ) | At most a constant times the quantity in the brackets.
P | Probability, P( ) | How likely the event in the brackets is.
E | Expected value, E( ) | The average over all samples.
@ aring/bootstrap oko/bootstrap
X | Observation, X | With a star: drawn again from the sample.
B | Number of repetitions or coefficients, B | How many samples are drawn; in the VAR model the coefficient matrix.
b | Repetition or block length, b | See the text next to the formula.
x | Value, x | An observation or a point on the axis.
y | Value, y | With a star: drawn again.
F | Distribution, F | With a hat: the distribution of the sample itself.
t | Statistic or date, t | See the text next to the formula.
bias | Bias | The systematic error of the estimate.
o | Smaller order, o( ) | Vanishes faster than the quantity in the brackets.
O | Order of size, O( ) | At most a constant times the quantity in the brackets.
C | Constant or part, C | See the text next to the formula.
E | Expected value, E | With a star: over the repeated drawings.
p | Polynomial or probability, p | See the text next to the formula.
med | Median | The middle value.
a | Acceleration or coefficient, a | Corrects for a standard error that depends on the parameter.
m | Transformation or number, m | See the text next to the formula.
z | z-value or transformed value, z | See the text next to the formula.
r | Correlation or return, r | See the text next to the formula.
q | Factor or quantile, q | See the text next to the formula.
j | Running number, j | Shows the step.
H | Hypothesis, H | H₀ is the null hypothesis, H_A the alternative.
\lambda | Weight or limit, λ | See the text next to the formula.
U | Uniform distribution, U( , ) | Every value between the two limits is equally likely.
Exp | Exponential distribution, Exp( ) | The number in the brackets is its rate.
\theta | Parameter, θ | The unknown number.
Y | Observation, Y | With a star: drawn in blocks.
mod | Remainder, mod | What remains after the division.
D | Constant, D | Shows how the variance depends on the block length.
G | Constant, G | Shows how the bias depends on the block length.
R | Autocovariance or R-squared, R | R(k): covariance of values k periods apart; R²: the explained part.
A | Event A | Or the alternative hypothesis.
\delta | Small number, δ | Larger than zero.
f | Spectral density or forecast, f | See the text next to the formula.
M | Largest lag, M | Taken into account.
Z | Random sign, Z | With mean 0 and variance 1.
\Gamma | Gamma function, Γ( ) | Extends the factorial to all numbers.
s | Moment or logarithm, s | See the text next to the formula.
L | Loss, L( , ) | How large the error of the prediction is.
e | Error, e | Of the model; the hat means estimated.
c | Constant, c | Of the model.
W | Wald statistic, W | Tests several coefficients together.
N | Number of simulations or normal, N | See the text next to the formula.
P | Probability, P( ) | How likely the event in the brackets is.
\chi | Chi-square distribution, χ² | The small number shows the degrees of freedom.
@ aring/varcvar
X | Loss, X | Random; positive means a loss.
x | Limit, x | A possible value of the loss.
C | Candidate for VaR, C | The number over which one minimises; at the minimum it is VaR.
V | Value, V | V₀ is the money invested today.
r | Return, r | Its negative is the loss.
F | Distribution function, F( ) | The probability of being at most the number in the brackets.
R | Risk measure, R( ) | The risk of the position in the brackets.
Y | Second position, Y | Its loss is random.
f | Density, f( ) | How frequent losses of this size are.
g | Function g( ) | The shape of the elliptical distribution.
T | Transposed or horizon, T | See the text next to the formula.
c | Cash, c | A fixed amount.
a | Factor or parameter, a | How many times the position is enlarged; in I( , ) the first parameter.
b | Parameter, b | The second parameter of the beta distribution.
Z | Indicator, Z | See the text next to the formula.
q | Quantile, q | At the level shown.
h | Horizon, h | In days.
I | Incomplete beta function, I( , ) | The share of the beta distribution up to the number below.
W | Weight, W | Of the ordered observation.
N | Index N: normal | Calculated with the normal distribution.
s | Standard deviation, s | Of the sample.
v | Limit, v | See the text next to the formula.
D | Density, D | The worst change of the probabilities that is allowed.
k | Scale, k | Of the t distribution.
L | Likelihood, L | How well the parameters fit the data.
cl | Cluster length, cl | How many days belong to one block.
nn | Number of blocks with an exceedance, nn | Counted in the sample.
p | Probability, p | Of an exceedance.
u | Auxiliary variable, u | The excess of the scenario over VaR.
K | Exercise price, K | The price fixed in the contract.
S | Share price, S | At the end.
E | Expected value, E | The average over all outcomes.
@ aring/kopula
F | Distribution function, F | F₁, F₂ … of the single quantities, F of all together.
C | Copula, C( ) | Joins the single distributions into a common one.
c | Copula density, c( ) | How the dependence changes the joint density.
f | Density, f | How frequent values of this size are.
d | Dimension, d | How many quantities there are.
x | Value, x | A possible value.
y | Value, y | A possible value.
X | Random quantity, X | The number shows which one.
Y | Random quantity, Y | The number shows which one.
U | Uniform quantity, U | The probability-transformed X: evenly distributed between 0 and 1.
V | Uniform quantity, V | The probability-transformed Y: evenly distributed between 0 and 1.
u | Probability level, u | Between 0 and 1.
v | Probability level, v | Between 0 and 1.
h | Conditional distribution or bandwidth, h | See the text next to the formula.
g | Function g( ) | An increasing transformation: it does not change the copula.
D | Discordant pairs, D | Pairs in which the two quantities move in opposite directions.
r | Linear correlation, r | Between −1 and +1.
R | Correlation matrix, R | Of the copula.
T | Transposed, T | Rows and columns exchanged.
\Psi | Generator, Ψ( ) | The shape of the elliptical distribution.
\psi | Generator, ψ( ) | Its shape decides the dependence.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
S | Direction, S | A random point on the unit sphere.
K | Kernel or number, K | See the text next to the formula.
E | Transformed value, E | Evenly distributed if the copula is right.
e | Transformed value, e | Evenly distributed if the copula is right.
q | Quantile, q | At the level in the brackets.
p | Probability, p | Of the tail.
M | Common factor, M | The state of the economy.
L | Loss, L | With [a,b]: the loss of the tranche between a and b.
a | Attachment point, a | From this loss on the tranche loses money.
b | Detachment point, b | At this loss the tranche is used up.
o | Smaller order, o( ) | Vanishes faster than the quantity in the brackets.
P | Probability, P( ) | How likely the event in the brackets is.
i | Imaginary unit or running number, i | See the text next to the formula.
j | Running number, j | Shows the element of the list.
@ aring/randommatrix
N | Number of assets, N | The size of the matrix.
T | Number of days or transposed, T | See the text next to the formula.
A | Matrix, A | Its eigenvalues are examined.
v | Eigenvector, v | The matrix only stretches it.
X | Matrix of returns, X | One row for each day, one column for each asset.
W | Covariance matrix, W | Estimated from random numbers.
x | Eigenvalue as variable, x | The point on the axis of the density.
E | Expected value, E | The average over all random matrices.
C | Catalan number or quantity, C | See the text next to the formula.
Y | Moment, Y | The average of the k-th powers of the eigenvalues.
c | Constant, c | See the text next to the formula.
\mu | Moment or return, μ | See the text next to the formula.
Z | Random number, Z | Standard normal.
M | Common factor, M | The market.
I | Identity matrix, I | Ones in the diagonal, zeros elsewhere.
w | Weight, w | Of the asset in the portfolio.
R | Real numbers, ℝ | The number above shows how many coordinates there are.
B | Quantity B | A combination of the returns and the inverse covariance matrix.
m | Target return or number, m | See the text next to the formula.
S | Estimated covariance matrix, S | From the returns.
u | Direction, u | A vector of length 1.
r | Dimension ratio, r | See the text next to the formula.
@ oko/kauzalitas oko/kiserlet
x | Treatment, x | 1 if the person received it, 0 if not.
y | Outcome, y | y¹ with, y⁰ without the treatment.
z | Known property or assignment, z | See the text next to the formula.
N | Number of cases or normal, N | See the text next to the formula.
m | Mediator, m | Lies on the path from cause to effect.
c | Common effect, c | Influenced by both; must not be held fixed.
a | Constant, a | The start value of the equation.
b | Coefficient, b | By how much y changes if the variable rises by one.
e | Error, e | What the equation does not explain.
T | Transposed, T | Rows and columns exchanged.
n | Group size, n | n₁ with, n₀ without the treatment.
p | Probability, p | Of the treatment or of the success.
L | Variance of the difference, L | The sum of the two variances divided by the group sizes.
K | Number of tests, K | How many comparisons are made.
H | Hypothesis, H | H₀ is the null hypothesis: no effect.
j | Group, j | The number of the cluster.
u | Common effect of the group, u | All members share it.
\gamma | Coefficients, γ | How strongly the known properties act.
@ oko/panel
T | Number of periods, T | For each unit.
G | Number of units, G | How many groups there are.
k | Coefficient, k | Of the property that does not change in time.
z | Fixed property, z | Does not change in time.
@ oko/phacking
K | Number of tests, K | How many are carried out.
p | p-value, p | How likely such a result would be if nothing were there; in brackets: ordered by size.
T | Test statistic, T | As a random quantity.
t | t-statistic, t | The value actually observed.
A | Event, A | A false discovery in this test.
N | Number of managers, N | Skilled or lucky, as the label shows.
m | Rank, m | The place of the p-value in the ordered list.
M | Number of tests, M | How many are carried out.
V | False discoveries, V | Number of wrongly rejected hypotheses.
R | Discoveries, R | Number of rejected hypotheses.
r | Correlation, r | In the sample.
@ oko/dy oko/granger
H | Horizon or hypothesis, H | How many steps ahead; H₀ is the null hypothesis.
Y | Vector of the variables, Y | All series of the system at the date shown.
y | Series, y | The small letters show which one and when.
I | Identity matrix or information, I | I(t − 1): everything known until the day before.
A | Coefficient matrix or number, A | How a shock acts after h steps; in the exponent the number of variables.
B | Coefficient matrix, B | How strongly the earlier values act.
P | Cholesky factor or probability, P | P·Pᵀ gives the covariance matrix of the shocks.
e | Unit vector, e | Picks out one variable.
\Theta | Table of the shares, Θ | How much of the forecast error comes from which variable.
c | Constant, c | Of the equation.
p | p-value or number of lags, p | See the text next to the formula.
s | Date, s | Any date before t.
N | Number of variables, N | In the system.
h | Step, h | How many steps after the shock.
T | Number of observations, T | The length of the series.
i | Variable i | The one that is influenced.
j | Variable j | The one from which the influence comes.
@ oko/ic
y | Dependent variable, y | The quantity to be explained.
x | Variable, x | One of the explaining quantities.
g | True distribution, g( ) | Unknown in practice.
f | Model distribution, f( ) | With the parameters after the line.
E | Expected value, E | Under the true distribution.
p | Probability, p | Of the data under the model.
M | Model, M | One of the candidates.
L | Likelihood, L( ) | How well the parameters explain the data.
k | Number of parameters, k | In the model.
O | Order of size, O( ) | At most a constant times the quantity in the brackets.
P | Probability, P( ) | How likely the event in the brackets is.
S | Partial sum or set, S | See the text next to the formula.
R | Risk, R( ) | The average squared error at the true value in the brackets.
t | True value, t | Of the coefficient.
z | Estimate, z | Normally distributed around t.
c | Critical value, c | Above it the variable is kept.
j | Number of variables, j | Added to the model.
n | Number of observations, n | The size of the sample.
@ oko*
P | Probability, P( ) | How likely the event in the brackets is.
E | Expected value, E( ) | The average over all cases.
n | Number of observations, n | The size of the sample.
N | Number, N | How many cases there are.
i | Running number, i | Shows which case is meant.
j | Running number, j | Shows which case is meant.
p | p-value, p | How likely such a result would be if the null hypothesis were true.
t | Time, t | The date of the observation.
@ bnp* pkk* aring*
P | Probability, P( ) | How likely the event in the brackets is.
E | Expected value, E( ) | The average over all outcomes, weighted by their probabilities.
N | Normal distribution, N( ) | The probability that a standard normal number is below the value in the brackets; with two entries mean and variance.
\Phi | Normal probability, Φ( ) | The probability that a standard normal number is below the value in the brackets.
\varphi | Height of the bell curve, φ( ) | The density of the standard normal distribution at the point in the brackets.
\phi | Height of the bell curve, ϕ( ) | The density of the standard normal distribution at the point in the brackets.
\sigma | Standard deviation, σ | How strongly the quantity fluctuates; the small letter shows which quantity.
\mu | Mean, μ | The expected value of the quantity.
\rho | Correlation, ρ | How strongly two quantities move together, between −1 and +1.
\beta | Beta, β | How strongly the quantity reacts to the market or to another variable.
\varepsilon | Error, ε | The unpredictable part.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
\tau | Time, τ | A length of time or a moment.
\nu | Degrees of freedom, ν | The smaller, the fatter the tails.
\chi | Chi-square distribution, χ² | The small number shows the degrees of freedom.
\Gamma | Gamma, Γ | How strongly delta changes with the price; in integrals the spectral measure.
R | Real numbers or return, R | In ℝᵈ the number above shows how many coordinates there are.
X | Random quantity, X | Its value is not known in advance.
Y | Random quantity, Y | Its value is not known in advance.
S | Price of the asset, S | At the date shown.
K | Exercise price, K | The price fixed in the contract.
V | Value, V | Of the position.
r | Rate, r | An interest rate or return; the small letter shows which one.
w | Weight, w | The part of the wealth in the asset.
t | Time, t | The date or the number of the period.
T | End, T | The time to maturity in years, or the last period.
n | Number, n | How many elements or periods there are.
d | Tiny change, d | In dt, dS, dx: an infinitely small change.
e | Residual, e | The unexplained part.
x | Value, x | See the text next to the formula.
z | z-value | How many standard deviations the value lies away from the mean.
i | Running number, i | Shows which element of the list is meant.
j | Running number, j | Shows which element of the list is meant.
k | Running number, k | Shows which element of the list is meant.
@ bnp/makro
post | Label: ex post | Looking back: what really happened.
ante | Label: ex ante | In advance: what was planned.
@ pkk/t02
y | Point, y | The point of the standard normal distribution that belongs to the level.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
@ pkk/t03
D | Volatility matrix, D | The volatilities in the diagonal.
@ kamat/tobbfaktor
\delta | Coefficient, δ | How strongly the second factor acts.
C | Set of events, C | See the text next to the formula.
@ aring/evt
s | Variable, s | See the text next to the formula.
S | Stable quantity, S | Only positive values; its transform is given.
F | Distribution function, F( ) | The probability of being at most the number in the brackets.
\omega | Direction, ω | How the extreme divides between the quantities.
@ aring/stabilis
p | Limit, p | Or the quantile at the level p.
q | Level, q | See the text next to the formula.
f | Density, f( ) | How frequent values of this size are.
F | Distribution function, F( ) | The probability of being at most the number in the brackets.
s | Direction or moment, s | See the text next to the formula.
y | Variable, y | Over which one integrates.
u | Variable, u | A new name for t·x.
g | Function g( ) | Turns uniform into stable numbers.
\theta | Angle, θ | The variable of the integral.
@ aring/lasso
a | First weight, a | See the text next to the formula.
@ aring/kopula
s | Variable, s | Of the generator.
@ oko/bootstrap aring/bootstrap
CV | Cross-validation, CV | The error estimated on parts of the data left out.
@ oko/granger
k | Lag, k | How many days lie between the two series.
@ oko/dy
w | Window, w | How many days each estimate uses.
@ aring/randommatrix
l | Running number, l | Shows the eigenvalue.
`);
