/* További képletjelek magyarázata a CAIA-fejezetekben (olvasó: js/terms.js, KT.symbols; caia* = minden CAIA-fejezet) */
KT.symbols(String.raw`
@ caia1eth/trust caia2reg/esg caia2vc/structured
A | Investor, fund or tranche A | One of the parties compared in the example.
B | Investor, fund or tranche B | One of the parties compared in the example.
C | Investor, fund or tranche C | One of the parties compared in the example.
@ caia1in/environment
B | Borrowed amount, B | The loan; the total must be at least three times as large.
t | Tax rate, t | The part of the income that goes to the state.
@ caia1in/quant
x | Unknown, x | A new name for 1 + r, to make the equation easier to solve.
r | Internal rate of return, r | The one rate at which all payments together are worth zero.
@ caia1in/stats
JB | Jarque–Bera statistic, JB | Measures how far skewness and kurtosis lie from the normal distribution. Above about 6, normality is rejected.
S | Skewness, S | How asymmetric the distribution is.
e | Residual, e | What the model does not explain in the period t.
DW | Durbin–Watson statistic, DW | About 2 without autocorrelation of the residuals, near 0 with strong positive autocorrelation.
k | Lag, k | How many periods lie between the two returns.
a | GARCH coefficient, a | Reaction to the latest shock.
b | GARCH coefficient, b | Persistence of the last variance.
@ caia1in/econ
x | Yield, x | The yield one looks for in the equation.
B | Price of a zero-coupon bond, B( ) | The value today of 1 paid at the time in the brackets.
F | Forward rate, F( , ) | The rate for the period between the two dates, implied by today’s rates.
C | Payment, C( ) | The payment of the bond at the time in the brackets.
y | Yield, y | The one rate at which the payments are worth the price.
V | Growth factor, V | See the calculation next to it.
P | Price, P | P₀ today, P_u after a rise, P_d after a fall.
u | Up state, u | Marks the values if the price rises.
d | Down state, d | Marks the values if the price falls.
m | Compounding periods per year, m | How often interest is added in a year.
@ caia1in/derivatives
y | Convenience yield, y | The advantage of having the goods in the warehouse.
c | Cost of carry or call price, c | With an exponent: interest and storage a year. In put-call parity: the price of the call.
p | Put price, p | The price of the right to sell.
F | Face value of the debt, F | The amount to be repaid at T. In futures formulas: the futures price.
@ caia1hf/macro
SMA | Simple moving average, SMA | The average of the last n prices, all with the same weight.
EMA | Exponential moving average, EMA | An average in which recent prices count more; the weights fall by a constant factor.
WMA | Weighted moving average, WMA | An average whose weights fall evenly from the newest to the oldest price.
RSI | Relative strength index, RSI | Between 0 and 100: high after many rises, low after many falls.
U | Average rise, U | The mean of the rises in the window.
D | Average fall, D | The mean of the falls in the window.
P | Price, P | The futures price at the date shown.
K | Index K: contract | Marks the value of a contract.
PV | Point value, PV | How much money one point of the futures price is worth.
R | Return, R | The return of the fund.
T | Target or number, T | See the text next to the formula.
C | Capital, C | The capital of the fund.
\theta | Part of the capital at risk, θ | How much of the capital one contract position may gain or lose on a usual day.
@ caia1hf/relval
I | Index I: index | Marks the volatility of the index.
N | Number of bonds or notional, N | L: the long position, S: the short position.
D | Duration, D | How strongly the bond price reacts to the yield. L: long, S: short.
y | Yield, y | The small number shows the maturity in years.
@ caia1hf/equity
L | Long position, L | The part of the capital in shares bought.
S | Short position, S | The part of the capital in shares sold short.
w | Weight, w | The part of the capital in the first position.
CA | Current assets, CA | Assets that become money within a year.
CL | Current liabilities, CL | Debts due within a year.
STD | Short-term debt, STD | Loans due within a year; left out because they are financing.
D\&A | Depreciation and amortisation, D&A | The yearly part of the cost of long-lived assets; an expense without a payment.
Cash | Cash | Money and equivalents; left out because they are no accrual.
R | Return, R | R is the fund, R_m the market.
@ caia1hf/funds caia1pe/funds
LP | Limited partners, LP | The investors of the fund.
GP | General partner, GP | The manager of the fund.
T | Number of years, T | How long the investment lasts.
g | Growth, g | See the text next to the formula.
p | Portfolio or price, p | See the text next to the formula.
@ caia1pe/venture
q | Factor q | How the value changes relative to the required return over the years.
n | Number of investments, n | Over how many companies the average is taken.
m | Multiple, m | How many times the money invested came back from this company.
A | Shares outstanding, A | All shares, including those from conversions, before the new round.
N | New shares, N | The shares issued in the new round.
I | Money raised, I | The amount of the new round.
CP | Old conversion price, CP | The price before the adjustment.
P | Conversion price, P | The price at which the preferred shares convert.
@ caia1sp/structuring
IO | Interest-only strip, IO | Receives only the interest payments of the loan pool.
PO | Principal-only strip, PO | Receives only the repayments of the loan pool.
@ caia1da/ledger
n | Number of transactions, n | How many entries the block contains; the proof needs only log₂ n steps.
@ caia2reg/esgalts
p | Probability, p | Δp is how much the measure lowers the probability of the loss.
@ caia2reg/geopolitics
E | Evidence, E | The news that was observed.
H | Hypothesis, H | The event whose probability is updated; H̄ means that it does not happen.
@ caia2mod/credit
Put | Put option, Put | The value of the right to hand over the assets for K; it is the price of the default risk.
K | Face value of the debt, K | The amount due at maturity.
s | Credit spread, s | The additional yield for the default risk.
r | Riskless rate, r | Continuously compounded.
p | Survival probability, p( ) | The probability that there is no default until the time in the brackets.
t | Time, t | In years.
E | Expected value, E[ ] | The average over all outcomes.
@ caia2mod/multifactor
v | Variance, v | The square of the volatility at the date shown.
\varepsilon | Random number, ε | Standard normal: mean 0, standard deviation 1.
\lambda | Factor premium, λ | The additional return for one unit of sensitivity to the factor.
@ caia2mod/approaches
b | Risk sensitivity, b | How strongly the portfolio reacts to the factor.
F | Factor, F | A common source of risk.
@ caia2mod/tpa
x | Unknown weight, x | The amount in the first asset.
@ caia2rm/benchmark
k | Number of attempts, k | How often one tries; the more, the likelier a chance success.
@ caia2rm/hedging
VR | Variance ratio, VR | Compares the variance over a long period with the sum of the short ones; above 1 there is a trend.
c | Call price, c | The price of the right to buy.
p | Put price, p | The price of the right to sell.
S | Price of the underlying, S | S_u after a rise, S_d after a fall.
u | Up state, u | Marks the values if the price rises.
d | Down state, d | Marks the values if the price falls.
@ caia2rm/rebalance
x | Growth factor, x | By how much the shares have to rise until the limit is reached.
E | Equity exposure, E | The amount in risky assets.
m | Multiplier, m | How strongly the distance from the floor is used for risk.
V | Portfolio value, V | The whole wealth.
F | Floor, F | The value that must not be undercut.
@ caia2rm/pacing
RD | Rate of distribution, RD | The part of the value paid out in the year.
Y | Yield, Y | The minimum part paid out each year.
t | Year of the fund, t | Counted from the start.
L | Life of the fund, L | In years.
B | Bow, B | Decides whether the distributions come early or late.
M | Direct alpha multiple, M | See the text next to the formula.
C | Contributions, C | Money called by the fund in the year.
D | Distributions, D | Money paid out by the fund in the year.
n | Payment, n | The net payment of the period.
k | Period, k | The number of the period.
@ caia2me/trees
S | Price, S | The values at the nodes of the tree.
@ caia2me/directional
P | Price, P | The price at the date shown.
SNR | Signal-to-noise ratio, SNR | The net move divided by the sum of all single moves: near 1 in a clear trend.
M | Number of windows, M | Over how many lengths the ratio is averaged.
k | Required return, k | The return demanded by the shareholders; under a sum: running number.
g | Growth rate, g | The long-run growth of the dividends.
NI | Net income, NI | The profit after interest and taxes.
NCC | Non-cash charges, NCC | Expenses without a payment, such as depreciation.
Int | Interest, Int | The interest expense.
Inv | Investment, Inv | In fixed assets and working capital.
t | Date or tax rate, t | As an index the date, in 1 − t the tax rate.
@ caia2me/multivariate
F | Factor, F | A common source of the returns.
e | Residual, e | What the factors do not explain.
\lambda | Eigenvalue, λ | The variance explained by the principal component.
a | Constant, a | The part that does not depend on the past.
b | Coefficient, b | How strongly the earlier return acts.
T | Number of observations, T | The length of the series.
w | Window, w | How many observations are used in each estimate.
@ caia2me/relative
F | Forward rate, F | The exchange rate agreed today for later.
S | Spot rate or short amount, S | In F/S the exchange rate today; in Lβ = Sβ the amount sold short.
L | Long amount, L | The amount bought.
X | First quantity, X | The known quantity.
Y | Second quantity, Y | It depends completely on X, but not in a straight line.
@ caia2me/reval
a | Constant, a | The price of a house without any of the listed features.
b | Coefficient, b | How much the feature adds to the price.
X | Feature, X | A property of the building, for example its area.
@ caia2ac/replication
S | Skewness, S | How asymmetric the returns are.
\lambda | Risk weight, λ | How strongly skewness and kurtosis are corrected for.
K | Kurtosis, K | How often extreme returns occur.
@ caia2dd/active
X | Signal, X | What the investor observes.
P | Price, P | The price at the date shown.
@ caia2dd/process
n | Number, n[ , ] | How many monthly returns lie between the two limits in the brackets.
r | Return, r | The return of the fund; r_M that of the market.
@ caia2dd/standards
n | Number of systems, n | How many parts there are.
m | Number needed, m | How many must work.
@ caia2vc/products
F | Futures price, F | s: the near, l: the later expiry.
w | Weight, w | The part in the near contract.
@ caia2vc/factor
d | Index d: downside | Marks the volatility of the falls.
W | Random movement, W | Brownian motion: small independent shocks.
J | Jump, J | A sudden large movement.
S | Price, S | The price of the asset.
C | Correlation matrix, C | One for calm times, one for turbulent times.
m | Multiplier, m | By how much the volatility rises.
@ caia2vc/insurance
EL | Expected loss, EL | The average loss a year.
S | Survival probability, S( ) | The probability that the insured is still alive after the time in the brackets.
@ caia2et/size
x | Multiple, x | How many times the money came back.
PME | Public market equivalent, PME | Value of the fund’s payments divided by what the same money would have given in shares.
@ caia2et/nlp
p | p-value, p | How likely such a result would be by pure chance.
s | Score, s | The similarity of the word with the word before normalisation.
@ caia2et/liqpremium
s | Standard deviation, s | Volatility over the whole holding period.
\lambda | Premium, λ | The additional return per unit of sensitivity to liquidity.
@ caia2et/quantum
T | Accuracy parameter, T | See the text next to the formula.
@ caia1da/crypto
p | Index p: portfolio | Marks the portfolio.
@ caia2dd/process
M | Index M: market | Marks the return of the market.
@ caia*
/N(?=\s*(?:\\!)?\s*(?:\\left)?\()/ | Normal probability, N( ) | The probability that a standard normal number is below the value in the brackets.
\Phi | Normal probability, Φ( ) | The probability that a standard normal number is below the value in the brackets.
\varphi | Height of the bell curve, φ( ) | The density of the standard normal distribution at the point in the brackets.
/P(?=\s*(?:\\!)?\s*(?:\\left)?\()/ | Probability, P( ) | How likely the event in the brackets is; the vertical bar means “given that”.
\sigma | Standard deviation, σ | How strongly the quantity fluctuates; the small letter shows which quantity.
\rho | Correlation, ρ | How strongly two quantities move together, between −1 and +1.
\beta | Beta, β | How strongly the return reacts to the market or to the factor shown by the small letter.
\mu | Mean, μ | The expected value of the quantity.
\varepsilon | Error, ε | The unpredictable part.
R | Return, R | The small letter shows of which asset or period.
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
