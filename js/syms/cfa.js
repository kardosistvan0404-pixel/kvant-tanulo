/* További képletjelek magyarázata a CFA-fejezetekben (olvasó: js/terms.js, KT.symbols) */
KT.symbols(String.raw`
@ cfa1/rates cfa1/tvm cfa1corp/capex cfa1fsa/liabilities cfa1eq27/dcf cfa1q27/tvm cfa1alt/performance cfa2corp/costcapital
r | Rate, r | The required return or interest rate per period, used to convert later payments into today’s money.
@ cfa1/rates cfa1/tvm cfa1corp/capex cfa1fi/features cfa1fi/yields cfa1fi/curves cfa1alt/performance cfa1q27/tvm cfa1q27/benchmark cfa1eq/valuation cfa1eq27/dcf cfa1eq27/industry cfa2eq/ddm cfa2eq/residual cfa2corp/costcapital cfa3mp/debt cfa3pc/wealth cfa2alt/reits cfa2econ/growth
t | Time, t | The number of the period (usually the year) in which the payment arrives.
@ cfa1/rates
R | Return, R | The gain of the period as a percentage of the money invested at the start.
T | Number of periods, T | How many periods are averaged.
X | Value, X | The numbers of which an average is taken; here usually returns or prices.
n | Number of values, n | How many numbers are averaged, or how many periods there are.
\sigma | Standard deviation, σ | How strongly the returns fluctuate around their mean.
x | Growth factor, x | A new name for 1 + r, to make the equation easier to solve.
D | Debt, D | The borrowed money.
m | Compounding periods per year, m | How often interest is added in a year: 12 for monthly, 4 for quarterly.
N | Number of years, N | How long the money is invested.
V | Money, V | V₀ is the investor’s own money, V_B the borrowed money.
B | Index B: borrowed | Marks the borrowed money and its interest rate.
@ cfa1/statistics cfa1q27/stats
s | Sample standard deviation, s | The typical distance of the values from their mean, calculated from a sample.
\sigma | Standard deviation, σ | The typical distance of the values from their mean, for the whole population.
E | Expected value, E[ ] | The average over all possible samples.
r | Sample correlation, r | Covariance divided by the two standard deviations; between −1 and +1.
@ cfa1/statistics
n | Number of observations, n | The size of the sample.
y | Percentile, y | The percentage of the values that lie below the point one looks for.
L | Position, L | The place of the percentile in the ordered list; the decimals show how far to go towards the next value.
X | Values, X | The observations of the sample.
B | Target, B | The lowest return one accepts; only values below it count for the target semideviation.
@ cfa1/tvm
P | Price, P | What the payments are worth today.
n | Number of periods, n | How many periods lie between today and the payment.
A | Regular payment, A | The equal amount paid each period.
D | Dividend, D | The money paid out per share.
q | Factor q | The growth factor of the dividend divided by the discount factor: by how much each present value shrinks compared with the one before.
g | Growth rate, g | By how many percent the payment grows each year.
S | Spot price, S | The price for immediate delivery. With a small number as index it is a spot rate.
F | Forward price, F | The price agreed today for a later delivery.
h | Hedge ratio, h | How many shares are held for one option sold.
m | Longer maturity, m | The later of the two dates in the forward rate calculation.
@ cfa1/trees
P | Probability, P( ) | How likely the event in the brackets is; the vertical bar means “given that”.
E | Expected value or event, E | E( ) with a quantity in the brackets is an average. In Bayes’ formula E is the event one is interested in.
I | Information, I | The news that has arrived and with which the probability is updated.
A | Event A | Something that may or may not happen.
B | Event B | Something that may or may not happen; Bᶜ means that it does not happen.
c | Complement, c | The raised c means “not”: the event does not happen.
n | Number of outcomes, n | How many different results are possible.
x | Outcome, x | One possible value of the random quantity X.
S | Scenario, S | One of the possible states, for example a boom.
X | Random quantity, X | Its value is not known in advance.
D | Default, D | The event that the company defaults.
R | Red flag, R | The event that the warning signal appears.
@ cfa1/portfolio cfa1q27/portfolio
w | Weight, w | The part of the wealth held in the asset. All weights together are 1.
A | Asset A | The first of the two assets.
B | Asset B | The second of the two assets.
d | Deviation, d | How far the return lies from its mean.
P | Index P: portfolio | Marks the value of the whole portfolio.
a | First number, a | Any number; this is the well-known rule for the square of a sum.
b | Second number, b | Any number; this is the well-known rule for the square of a sum.
n | Number of assets, n | How many assets the portfolio contains.
R | Return, R | The return of an asset; the small letter shows which one.
\sigma | Standard deviation, σ | How strongly the return fluctuates.
T | Index T: tangency portfolio | The risky portfolio with the highest Sharpe ratio.
e | Excess return, e | The expected return above the riskless rate.
E | Expected return, E | The average return.
r | Return, r | The return of the portfolio.
y | Risky part, y | The part of the wealth placed in the risky portfolio; the rest is riskless.
@ cfa1/simulation
P | Price, P | The number shows the date: P₀ today, P₁ one period later.
X | Normal random number, X | Here the log return of the share.
T | Number of periods, T | Mean and variance both grow in proportion to it.
z | Standard normal number, z | A random number with mean 0 and standard deviation 1.
n | Number of simulations, n | How many random runs were made.
r | Return, r | The log return of a period.
e | e = 2.71828… | The base of continuous growth.
s | Standard deviation of the results, s | How strongly the simulated results differ from each other.
@ cfa1/estimation cfa1/hypothesis cfa1/independence cfa1/regression cfa1q27/inference cfa1q27/regression cfa2q/regression cfa2q/diagnostics
n | Number of observations, n | The size of the sample.
@ cfa1/estimation cfa1/hypothesis cfa1q27/inference cfa2q/diagnostics
s | Sample standard deviation, s | The typical distance of the values from their mean, calculated from the sample.
@ cfa1/estimation
X | Observation, X | One value of the sample; the bar means the average of the sample.
z | z-value | How many standard errors the value lies away from the mean.
@ cfa1/hypothesis cfa1/independence cfa1/regression cfa1q27/inference cfa1q27/regression cfa2q/regression cfa2q/diagnostics cfa2pm/backtest
t | t-statistic, t | The estimate minus the assumed value, divided by its standard error. Far from zero speaks against the null hypothesis.
F | F-statistic, F | The ratio of two variances. A value far above 1 means that the difference is hardly chance.
df | Degrees of freedom, df | The number of values that can still vary freely. It decides which column of the table applies.
@ cfa1/hypothesis
z | z-value | How many standard errors the value lies away from the assumed one.
d | Difference, d | The difference between the two values of each pair.
@ cfa1/independence
r | Sample correlation, r | Or, in the test of independence, the number of rows of the table.
X | Quantity X | The first of the two quantities.
Y | Quantity Y | The second quantity; here the square of X: fully dependent, but uncorrelated.
i | Row number, i | Shows the row of the table.
j | Column number, j | Shows the column of the table.
c | Number of columns, c | How many columns the table has.
E | Expected frequency, E | How many cases there would be in the cell if the two properties were independent.
O | Observed frequency, O | How many cases there really are in the cell.
@ cfa1/regression cfa1q27/regression cfa2q/regression cfa2q/diagnostics
Y | Dependent variable, Y | The quantity that is to be explained.
X | Independent variable, X | The quantity which explains.
b | Coefficient, b | b₀ is the intercept, the others are slopes: by how much Y changes if X rises by one.
@ cfa1/regression
H | Hypothesis, H | H₀ is the null hypothesis, Hₐ the alternative.
a | Index a: alternative | Marks the alternative hypothesis.
Q | Quantity sold, Q | The dependent variable of the example.
P | Price, P | The independent variable of the example.
r | Correlation, r | Its square is R² in a regression with one variable.
@ cfa1econ/markets
q | Quantity of one company, q | How many units the company produces.
P | Price, P | The price at which the quantity can be sold.
a | Highest price, a | The price at which nothing is sold any more.
b | Slope, b | By how much the price must fall to sell one more unit.
Q | Quantity, Q | The number of units sold on the whole market.
D | Index D: dominant or demand | Marks the quantity of the leading company, or the demand.
@ cfa1econ/fiscal
t | Tax rate, t | The part of additional income that goes to the state.
D | Debt, D | The debt of the state.
Y | Output, Y | The gross domestic product.
r | Real interest rate, r | The interest on the government debt after inflation.
g | Growth rate, g | The real growth of the economy.
b | Primary balance, b | Government revenue minus spending without interest, as a percentage of output.
@ cfa1econ/trade
t | Tariff, t | The tax on each imported unit.
P | Price, P | The price of the good.
@ cfa1econ/fx cfa3aa/cme1
P | Price currency, P | The currency in which the price is given; in P/B the first letter.
B | Base currency, B | The currency of which one unit is priced; in P/B the second letter.
X | Exports, X | What the country sells abroad.
M | Imports, M | What the country buys abroad.
S | Saving, S | What households and companies do not consume.
I | Investment, I | What companies spend on machines, buildings and stocks.
T | Taxes, T | The revenue of the state.
G | Government spending, G | What the state spends on goods and services.
@ cfa1econ/fx
x | Change, x | The percentage change of the base currency; the other currency changes by 1/(1+x) − 1.
@ cfa1econ/rates cfa2econ/fx
A | Currency A | The first currency.
B | Currency B | The second currency.
C | Currency C | The third currency, through which one calculates.
S | Spot exchange rate, S | The exchange rate for immediate delivery.
F | Forward exchange rate, F | The exchange rate agreed today for a later date.
@ cfa1econ/rates
r | Interest rate, r | The yearly rate of the currency shown by the index.
@ cfa1corp/governance cfa1corp/structure cfa1fsa/ratios
V | Value of the company, V | The value of all assets.
D | Debt, D | The money owed to the lenders.
E | Equity, E | The part that belongs to the shareholders.
A | Assets, A | Everything the company owns.
r | Rate, r | r_d is the interest rate on debt, r_e the return required by the shareholders.
@ cfa1corp/forms
n | Number of shares, n | In thousands.
@ cfa1corp/working
d | Discount, d | The percentage deducted for early payment.
c | Credit period, c | The day on which the full amount is due.
b | Discount period, b | The last day on which the discount applies.
@ cfa1corp/capex
x | Growth factor, x | A new name for 1 + r, to make the equation easier to solve.
@ cfa1corp/structure cfa2corp/costcapital cfa1fsa/income cfa1fsa/cashflow cfa1fsa/ratios cfa1eq/company cfa1eq27/sources cfa1eq27/multiples cfa1eq27/company cfa1eq27/factors cfa1fsa/taxes cfa1pm/planning
t | Tax rate, t | The part of the profit or income that goes to the state.
@ cfa1corp/structure
X | Operating profit, X | The yearly profit before interest.
d | Index d: debt | Marks the interest rate or the weight of debt.
e | Index e: equity | Marks the required return or the weight of the shares.
w | Weight, w | The part of the financing that comes from this source.
@ cfa1fsa/income
N | Number of shares, N | The average number of shares during the year.
I | Interest, I | The interest on the convertible bonds; it would no longer be paid after conversion.
@ cfa1fsa/cashflow
I | Interest paid, I | The interest expense of the year.
@ cfa1fsa/inventory
NRV | Net realisable value, NRV | The expected selling price minus the costs of finishing and selling.
@ cfa1fsa/liabilities
i | Period, i | The number of the payment.
C | Regular payment, C | The equal lease payment of each period.
n | Number of payments, n | How many payments are still due.
@ cfa1fsa/quality
n | Useful life, n | The number of years over which the cost is spread.
@ cfa1fsa/ratios cfa1eq27/company cfa2fsa/integration
R | Revenue, R | The sales of the year.
S | Sales, S | The revenue of the year.
A | Assets, A | Everything the company owns.
E | Equity, E | The part that belongs to the shareholders.
@ cfa1fsa/modeling
DSO | Days sales outstanding, DSO | How many days customers take on average to pay.
Q | Quantity, Q | The number of units sold.
\varepsilon | Price elasticity, ε | By how many percent the quantity changes if the price rises by one percent.
p | Price, p | The price of the product.
r | Discount rate, r | The return required for the cash flows.
g | Growth rate, g | The yearly growth after the forecast period.
@ cfa1eq/markets
P | Price, P | P₀ is the purchase price; below the call price a margin call follows.
D | Demand, D( ) | How many shares are wanted at the price in the brackets.
S | Supply, S( ) | How many shares are offered at the price in the brackets.
@ cfa1eq/indexes
I | Index value, I | The level of the index at the date shown by the small number.
w | Weight, w | The part of the index which the share makes up.
r | Return, r | The return of the share shown by the small number.
V | Value, V | The value of the index at the date shown by the small number.
R | Return, R | The return of the period or of the share.
d | Divisor, d | The number by which the sum of prices is divided; it is adjusted so that a split does not move the index.
P | Price, P | The price of the share.
Q | Number of shares, Q | How many shares of the company count.
n | Number of shares in the index, n | How many different companies the index contains.
@ cfa1eq/efficiency cfa1alt/hedge
R | Return, R | R_f is the riskless rate, R_m the return of the market.
r | Return, r | r_f is the riskless rate, r_m the return of the market.
@ cfa1eq/efficiency
n | Number of fund managers, n | How many tests are made; by chance some look successful.
@ cfa1eq/securities
N | Number of shares, N | All shares with a vote.
P | Price, P | The price of the foreign share.
@ cfa1eq/company
g | Growth rate, g | The yearly growth of sales.
Q | Quantity, Q | The number of units sold.
P | Price per unit, P | The selling price of one unit.
VC | Variable cost per unit, VC | The cost that arises with every additional unit.
NI | Net income, NI | The profit after interest and taxes.
I | Interest, I | The interest expense of the year.
@ cfa1eq/industry
s | Market share, s | The part of the sales of the industry that belongs to the company.
V | Size, V | Sales or value at the start (0) and after n years.
n | Number of years, n | How long the growth lasted.
@ cfa1eq/forecast
g | Growth rate, g | The expected growth of the market.
x | Difference, x | By how many percentage points the industry grows faster than the economy.
@ cfa1fi/markets cfa1econ/rates cfa2der/commitments cfa2econ/fx
d | Number of days, d | The life of the loan or contract in days.
@ cfa1eq/valuation
n | Number of years, n | The last year of the detailed forecast.
D | Dividend, D | The dividend paid in the year shown by the small number.
q | Factor q | Growth factor divided by discount factor: by how much each present value shrinks compared with the one before.
R | Return, R | R_f is the riskless rate, R_m the return of the market.
f | Index f: riskless | Marks the riskless rate.
\beta | Beta, β | How strongly the share reacts to the market.
@ cfa1fi/pricing
y | Yield, y | The yield of the bond with the maturity shown by the small letter.
a | Shorter maturity, a | The known bond with the shorter life.
b | Longer maturity, b | The known bond with the longer life.
n | Maturity looked for, n | It lies between a and b.
@ cfa1fi/yields
N | Number of years, N | The life of the bond.
m | Payments per year, m | How often interest is paid under the first convention.
n | Payments per year, n | How often interest is paid under the second convention.
I/Y | Interest per period, I/Y | The key of the financial calculator for the rate per period, in percent.
@ cfa1fi/curves
N | Last year, N | The life of the bond.
a | Start, a | The number of years until the forward loan begins.
b | Length, b | The number of years for which the forward loan runs.
@ cfa1fi/duration
P | Index P: portfolio | Marks the value of the whole portfolio.
N | Number of periods, N | The key of the financial calculator for the number of payments.
I/Y | Interest per period, I/Y | The key of the financial calculator for the rate per period, in percent.
@ cfa1fi/credit cfa2fi/credit
y | Yield, y | The yield to maturity that belongs to the price in the brackets.
@ cfa1fi/abs
L | Loss, L | The total loss of the loan pool.
@ cfa1fi/mbs
r | Yearly mortgage rate, r | Divided by 12 it is the rate for a month.
n | Number of months, n | The remaining life of the loan.
M | Remaining maturity, M | The remaining life of the loan with this number.
c | Mortgage rate, c | The interest rate of the loan with this number.
@ cfa1der/markets
h | Hedge ratio, h | The part of the quantity Q that is hedged.
@ cfa1der/instruments cfa1der/swaps
N | Notional amount, N | The amount on which the interest is calculated. It is not exchanged itself.
m | Payments per year, m | 4 for quarterly, 2 for half-yearly.
r | Rate, r | The fixed rate agreed in the contract.
@ cfa1der/forwards cfa1der/carry
T | Expiration, T | The date of delivery, in years from today.
t | Today, t | The moment of valuation, in years since the contract was made.
C | Costs, C | Storage and other costs of holding the asset until T.
I | Income, I | Dividends or interest received while holding the asset.
F | Forward price, F | F₀(T) is the price agreed at the start for delivery at T.
@ cfa1der/forwards
MRR | Market reference rate, MRR | The floating market rate, for example SOFR or EURIBOR, for the number of months shown.
m | Number of months, m | The length of the interest period; divided by 12 it is the part of a year.
N | Notional amount, N | The amount on which the interest is calculated.
A | Start, A | Number of periods until the forward loan begins.
B | End, B | Number of periods until the forward loan ends.
@ cfa1der/carry
r | Riskless rate, r | Continuously compounded.
c | Cost rate, c | Storage costs as a percentage a year.
i | Income rate, i | Income of the asset as a percentage a year.
S | Spot price, S | The price for immediate delivery.
@ cfa1der/swaps
i | Period, i | The number of the payment.
F | Forward rate, F | Or, for a bond, the face value repaid at the end.
V | Value of the swap, V | What the contract is worth to the holder now.
@ cfa1der/options cfa1der/parity
T | Time to expiration, T | In years.
@ cfa1der/parity
c | Call price, c | The price of the right to buy.
S | Share price, S | The price of the underlying.
p | Put price, p | The price of the right to sell.
D | Dividends, D | The present value of the dividends until expiration.
@ cfa1der/binomial cfa1q27/tvm
h | Hedge ratio, h | How many units of the underlying are held for one option sold.
S | Price of the underlying, S | S₀ is today’s price.
@ cfa1der/binomial
X | Exercise price, X | The price fixed in the contract.
u | Up state, u | Marks the values if the price rises.
d | Down state, d | Marks the values if the price falls.
f | Value of the derivative, f | fᵘ after a rise, fᵈ after a fall.
@ cfa1alt/structures
p | Performance fee, p | The manager’s share of the gain, for example 20%.
r | Return of the fund, r | The gain of the year before the performance fee.
h | Hurdle rate, h | The minimum return from which the performance fee is paid.
V | Value of the fund, V | Before the performance fee.
@ cfa1alt/performance
m | Management fee, m | The yearly fee as a percentage of the assets.
p | Performance fee, p | The manager’s share of the gain.
V | Value, V | V₀ is the investors’ own money at the start, V_B the borrowed money, V₁ the value at the end.
@ cfa1alt/realassets
r | Rate, r | The internal rate of return one looks for.
@ cfa1alt/private
P | Probability, P( ) | How likely the event in the brackets is.
n | Number of years, n | How long the money was invested.
@ cfa1alt/resources
r | Riskless rate, r | The interest for the time until delivery.
S | Spot price, S | The price for immediate delivery.
@ cfa1alt/hedge
p | Probability, p | How likely the merger is to succeed.
@ cfa1pm/risk2 cfa1pm/risk1 cfa1pm/planning cfa1pm/overview
E | Expected value, E( ) | The average return one expects.
R | Return, R | R_f is the riskless rate, R_m the return of the market, R_p that of the portfolio.
\sigma | Standard deviation, σ | How strongly the return fluctuates: the total risk.
w | Weight, w | The part of the wealth held in the asset.
@ cfa1pm/risk2
n | Number of assets, n | How many assets the portfolio contains.
\rho | Correlation, ρ | How strongly two returns move together, between −1 and +1.
\beta | Beta, β | How strongly the asset reacts to the market: the systematic risk.
M^2 | M-squared, M² | The return the portfolio would have had with the risk of the market.
@ cfa1pm/risk1
s | Sample standard deviation, s | Calculated from past returns.
T | Number of periods, T | How many past returns were used.
p | Index p: portfolio | Marks the value of the risky portfolio.
A | Risk aversion, A | How much additional return the investor demands for risk. Typical values are between 2 and 6.
@ cfa1pm/planning
s | Real riskless rate, s | The interest after inflation, without risk.
c | Risk premium, c | The additional growth demanded for risk.
y | Return before tax, y | The interest or dividend received.
@ cfa1pm/biases
x | Gain, x | The amount won compared with the reference point.
b | Base rate, b | How frequent the property is in the whole group.
h | Hit rate, h | How often the signal appears when the property is present.
e | False alarm rate, e | How often the signal appears when the property is absent.
v | Felt value, v( ) | How good or bad the gain or loss in the brackets feels.
a | Curvature, a | Below 1: a gain twice as large does not feel twice as good.
@ cfa1pm/riskmgmt
z | z-value | How many standard deviations the limit lies away from the mean.
w | Weight, w | The part of the wealth in the first asset.
p | Probability, p | How likely the damage is.
L | Size of the loss, L | What the damage costs if it happens.
@ cfa1eth/gips
n | Number of years, n | The length of the period.
@ cfa1q27/types
S | Share price, S | The value of the underlying.
P | Portfolio value or price, P | See the table next to the formula.
R | Return, R | The gain as a percentage of the money invested.
r | Return, r | The small letter shows the portfolio or asset.
@ cfa1q27/returns
R | Return, R | The gain of the holding period as a percentage of the money invested.
r | Rate, r | r_a is the yearly return, r_t the log return of a period.
a | Index a: annual | The return converted to a year.
c | Periods per year, c | How often the holding period fits into a year.
T | Number of periods, T | How many periods are averaged.
X | Value, X | The numbers of which an average is taken.
n | Number of values, n | How many numbers are averaged.
RP | Risk premium, RP | The additional return for bearing risk.
D | Debt, D | The borrowed money.
E | Equity, E | The investor’s own money.
@ cfa1q27/benchmark
r | Return, r | The return of the subperiod or asset.
V | Value of the portfolio, V | Before or after the payment, as the label shows.
R | Return, R | The return of the period.
I | Index value, I | At the start (0) and at the end (1).
P | Price, P | The price of the share.
D | Dividend, D | The dividend of the year.
@ cfa1q27/tvm
n | Number of periods, n | How many periods lie between today and the payment.
P | Price, P | What the payments are worth today.
E | Earnings, E | Earnings per share of the year shown by the small number.
f | Forward rate, f | The rate for a loan that starts later. As an index: foreign.
F | Forward exchange rate, F | The exchange rate agreed today for a later date.
c | Call price, c | The price of the option; c_d is its value after a fall.
D | Dividend, D | The dividend of the year shown by the small number.
@ cfa1q27/stats
p | Percentile, p | The percentage of the values that lie below the point one looks for.
IQR | Interquartile range, IQR | The distance between the first and the third quartile: the width of the middle half.
MAD | Mean absolute deviation, MAD | The average distance from the mean, without sign.
CV | Coefficient of variation, CV | Standard deviation divided by the mean: risk per unit of return.
k | Lag, k | How many periods lie between the two returns.
\rho | Correlation, ρ | How strongly two quantities move together, between −1 and +1.
x | First quantity, x | One value; the bar means the average.
y | Second quantity, y | One value; the bar means the average.
T | Number of periods, T | The standard deviation grows with its square root.
@ cfa1q27/distributions
N | Normal distribution, N( , ) | The first entry is the mean, the second the variance.
T | Number of years, T | The length of the period.
F | Distribution function, F( ) | The probability that the value is at most the number in the brackets.
x | Possible value, x | One value which the random quantity can take.
P | Probability, P( ) | How likely the event in the brackets is.
X | Random quantity, X | Its value is not known in advance.
E | Expected value, E[ ] | The average over all outcomes, weighted by their probabilities.
p | Probability, p | How likely one outcome, or one success, is.
n | Number of trials, n | How often the experiment is repeated, or the size of the sample.
S | Scenario or share price, S | In E[X|S] a scenario; S₀ and S_T are share prices.
k | Number of successes, k | How often the event happens.
t | Length of time, t | Together with λ it gives the average number of events.
z | z-value | How many standard deviations the value lies away from the mean.
m | Mean of the logarithm, m | The mean of the normal quantity in the exponent.
A | Event A | Something that may or may not happen.
B | Event B | Something that has already been observed.
@ cfa1q27/inference
X | Observation, X | The bar means the average of the sample.
N | Normal distribution, N( , ) | The first entry is the mean, the second the variance.
d | Difference, d | The difference between the two values of each pair.
\chi^2 | Chi-square statistic, χ² | Measures how far a variance or a table lies from what the null hypothesis says.
r | Sample correlation, r | Between −1 and +1.
E | Expected frequency, E | How many cases there would be if the null hypothesis were true.
O | Observed frequency, O | How many cases there really are.
P | Probability, P( ) | How likely the event in the brackets is.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
@ cfa1q27/simulation
p | Percentile, p | The percentage of the simulated results that lie below.
n | Number of simulations, n | How many random runs were made.
k | Position or lag, k | The place in the ordered list, or the distance between two months.
s | Standard deviation, s | How strongly the simulated results differ.
h | Allowed error, h | How precise the result should be.
\varphi | Height of the bell curve, φ( ) | The density of the standard normal distribution at the point in the brackets.
m | Average of the paths, m | The mean of the simulated values.
@ cfa1eq27/features
r | Return, r | The label shows whether the estimated or the true return is meant.
u | News of the period, u | The unpredictable part.
@ cfa1q27/datascience cfa2q/bigdata
P | Precision, P | How many of the cases marked as positive really are positive.
R | Recall, R | How many of the real positives were found.
F1 | F1 score | The harmonic mean of precision and recall; high only if both are high.
@ cfa1q27/regression
r | Correlation, r | Between X and Y.
s | Standard deviation or standard error, s | The small letter shows of what.
MSR | Mean square of the regression, MSR | The explained sum of squares divided by the number of variables.
\sigma | Standard deviation, σ | The small letter shows of what.
f | Index f: forecast | Marks the forecast and its standard error.
@ cfa1eq27/voting
b | Free float, b | The percentage of shares in the hands of the other shareholders.
s | Ownership share, s | The percentage held at each level of the pyramid.
r | Return, r | In local currency, or of the exchange rate (X).
X | Exchange rate, X | The price of the foreign currency.
@ cfa1eq27/issuance
N | Number of old shares, N | The shares that exist before the issue.
P | Price, P | The share price; the label shows at which moment.
M | Number of new shares, M | The shares created by the issue.
X | Subscription price, X | What is paid for a new share.
n | Number of shares sold, n | In the offer.
V | Demand, V | The size of the order of one investor.
@ cfa1eq27/valintro
n | Number of shares or years, n | See the text next to the formula.
C | Cash, C | The liquid assets of the company.
q | Quantity, q | How much there is of the asset.
A | Price of the asset, A | What one unit is worth.
D | Debt, D | The money owed to the lenders.
V | Value, V | The estimated value of the share.
P | Price, P | The market price of the share.
@ cfa1eq27/sources
P | Price, P | The price of the share.
D | Dividend, D | The dividend of the year per share.
E | Earnings, E | The profit per share.
r | Interest rate on debt, r | What the loan for buying back shares costs.
n | Number of shares, n | Before the buyback.
L | Loan, L | The amount spent on buying back shares.
@ cfa1eq27/dcf cfa1eq27/multiples cfa1eq27/reports cfa1eq27/forecasting
r | Required return, r | The yearly return demanded by the investors.
g | Growth rate, g | The yearly growth in the long run.
n | Number of years, n | The length of the detailed forecast.
b | Retention rate, b | The part of the profit that stays in the company.
@ cfa1eq27/dcf
P | Price, P | The share price at the end of the year shown.
D | Dividend, D | The dividend of the year shown.
V | Value, V | The estimated value of the share.
Int | Interest, Int | The interest expense of the year.
B | Book value, B | Shareholders’ equity per share.
@ cfa1eq27/multiples
m | Profit margin, m | Profit divided by sales.
d | Depreciation, d | As a percentage of sales.
c | Capital expenditure, c | As a percentage of sales.
w | Increase of working capital, w | As a percentage of sales.
@ cfa1eq27/industry
n | Number of years, n | How long the growth lasted.
V | Size, V | Sales at the start (0) and after n years.
a | Share of the first company, a | Its market share before the merger.
b | Share of the second company, b | Its market share before the merger.
@ cfa1eq27/forecasting
S | Sales, S | The revenue of the year.
v | Variable cost ratio, v | Variable costs as a percentage of sales.
FC | Fixed costs, FC | They do not change with the quantity.
q | Reinvestment rate, q | The part of the profit that is invested again.
I | Investment, I | The money invested today.
V | Value, V | What the investment is worth after n years.
@ cfa1eq27/company
Q | Quantity, Q | The number of units sold.
P | Price per unit, P | The selling price of one unit.
V | Variable cost per unit, V | The cost of each additional unit.
FC | Fixed costs, FC | They do not change with the quantity.
@ cfa1eq27/factors
r | Return, r | r_f is the riskless rate, r_m the return of the market.
w | Weight, w | The part of the wealth held in the share.
\beta | Beta, β | How strongly the share reacts to the market.
n | Number of years, n | How many years of data are needed.
g | Growth rate, g | The expected growth of the dividends.
s | Default spread, s | The additional yield of the country’s bonds.
\sigma | Standard deviation, σ | How strongly the returns fluctuate; the label shows of what.
@ cfa1eth27/s5
x | Size of the order, x | As a percentage of the daily trading volume.
@ cfa2q/regression
k | Number of variables, k | How many independent variables the model contains.
q | Number of restrictions, q | How many coefficients are tested together.
@ cfa2q/diagnostics
p | Probability, p | The probability that the event happens.
\varepsilon | Error, ε | What the model does not explain.
d | Dummy variable, d | 1 if the property is present, 0 if not.
r | Autocorrelation of the errors, r | The correlation of one error with the next.
\rho | Autocorrelation, ρ | The small letter shows of what: of the errors or of X.
e | Index e: errors | Marks the errors of the model.
R | R-squared, R² | The part of the variation which the model explains.
h | Leverage, h | How unusual the X values of the observation are.
k | Number of variables, k | How many independent variables the model contains.
D | Cook’s distance, D | How strongly the whole estimate would change without this observation.
odds | Odds | The probability that it happens divided by the probability that it doesn’t.
M | Number of categories, M | How many groups there are.
LR | Likelihood ratio, LR | Compares the fit of the small and the large model.
@ cfa2q/ml
x | First feature, x | One of the known properties of the observation.
y | Second feature, y | Another known property of the observation.
b | Constant, b | Shifts the dividing line.
w | Weight, w | How important the feature is for the decision.
d | Distance, d | How far apart two observations are.
k | Number of correct votes, k | How many of the 25 models are right.
@ cfa2q/timeseries
x | Value of the series, x | The small letter shows the period.
y | Value of the series, y | The small letter shows the period; the hat means a forecast.
t | Time, t | The number of the period.
b | Coefficient, b | b₀ is the constant, b₁ shows how strongly the last value acts.
p | Number of lags, p | How many earlier values the model uses.
T | Number of observations, T | The length of the series.
n | Number of forecasts, n | How many forecasts are compared with reality.
g | Coefficient of the Dickey–Fuller test, g | b₁ − 1. If it is zero, the series has a unit root.
\varepsilon | Error, ε | The unpredictable part of the period.
a | Coefficient, a | Of the variance equation (ARCH).
u | Random part, u | What the variance equation does not explain.
Y | Dependent variable, Y | The quantity to be explained.
X | Independent variable, X | The quantity which explains.
R | R-squared, R² | The part of the variation which the model explains.
@ cfa2q/neural
h | Output of the hidden node, h | What the neuron passes on.
f | Activation function, f( ) | Turns the weighted sum into the output, for example ReLU: negative values become zero.
b | Constant, b | Shifts the point at which the neuron becomes active.
w | Weight, w | How strongly the input acts. The network learns these numbers.
v | Weight, v | How strongly the hidden node acts on the output.
x | Input, x | The data fed into the network.
L | Loss, L | Measures how wrong the prediction is. Learning makes it smaller.
z | Weighted sum, z | What arrives at the neuron before the activation function.
y | True result, y | 1 if the event happened, 0 if not.
p | Predicted probability, p | The output of the network.
o | Output, o | The result of the network.
n | Number of visits, n | How often this choice was tried.
r | Reward, r | What the last choice brought.
e | e = 2.71828… | The base of continuous growth.
@ cfa2q/bigdata
x | Value, x | One number of the data column.
s | Standard deviation, s | Of the data column.
y | Result, y | The true value; the hat means the forecast.
n | Number of observations, n | The size of the data set.
@ cfa2econ/fx
V | Value of the forward, V | What closing the contract would bring or cost now.
R | Interest rate, R | Of the currency shown by the index.
E | Expected value, E( ) | What one expects on average.
@ cfa2econ/regulation
q | Quantity, q | How many units are produced or cleaned.
Q | Quantity, Q | The number of units on the market.
@ cfa2econ/growth
Y | Output, Y | The gross domestic product.
P | Stock market value, P | The value of all shares.
E | Company profits, E | The profits of all companies.
g | Growth rate, g | The small label shows of what.
y | Output per worker, y | Output divided by the number of workers.
k | Capital per worker, k | Machines and buildings per worker.
s | Saving rate, s | The part of the income that is saved.
n | Growth of the labour force, n | A year.
c | Output per unit of capital, c | How much one unit of capital produces.
@ cfa2fsa/quality
\varepsilon | Error, ε | The unpredictable part of next year’s earnings.
@ cfa2fsa/integration
w | Ownership share, w | The percentage of the associate that belongs to the company.
V | Value of the associate, V | The market value of all its shares.
@ cfa2corp/costcapital
P | Price, P | The share price.
E | Earnings, E | The profit per share.
\Delta S | Change of the number of shares, ΔS | New issues dilute, buybacks concentrate the profit.
i | Inflation, i | The expected yearly rise of prices.
D | Dividend, D | The dividend of the year shown by the small number.
RP | Risk premium, RP | The additional return shareholders demand above the bond yield.
@ cfa2eq/process
V | Value, V | The value of the part of the company with this number.
@ cfa2eq/ddm
n | Number of years, n | The length of the detailed forecast.
@ cfa2eq/fcf
V | Value, V | The value of the shares today.
@ cfa2eq/multiples
E | Earnings, E | The reported profit per share.
SUE | Standardised unexpected earnings, SUE | The surprise divided by its usual size.
P | Price, P | The price of the share.
y | Required return, y | The yield demanded.
d | Growth weight, d | How strongly the market rewards growth.
@ cfa2eq/private
E | Normalised earnings, E | The profit without unusual items.
r | Required return, r | Of working capital (w) or fixed assets (a).
WC | Working capital, WC | Current assets minus current liabilities.
FA | Fixed assets, FA | Machines, buildings and equipment.
@ cfa2fi/term
j | Start, j | Number of years until the forward loan begins.
k | Length, k | Number of years for which the forward loan runs.
S | Spot rate, S | The yield of a single payment in the year shown.
f | Forward rate, f | The rate for a loan that starts later.
F | Forward price, F( , ) | The first number shows when the contract starts, the second how long the bond then runs.
P | Discount factor, P( ) | The price today of 1 paid in the year in the brackets.
y | Yield to maturity, y | The one rate at which all payments are worth the price.
r | Rate, r | The rate for the maturity shown by the small number.
@ cfa2fi/embedded
V | Value of the bond, V( ) | Calculated on the tree in the brackets.
@ cfa2fi/trees
r | Short rate, r | The interest rate for the next instant.
t | Time, t | In years.
a | Speed of return, a | How quickly the rate returns to its long-run level.
b | Long-run level, b | The rate towards which the short rate is pulled.
n | Number of the period, n | After n periods there are 2^(n−1) paths.
@ cfa2fi/credit
P | Price, P | The price of the bond.
D | Duration or value of the debt, D | In ΔP/P the spread duration; in the formula with K the value of the debt.
d | Distance, d | How many standard deviations the asset value lies above the debt.
E | Value of the equity, E | A call on the assets of the company.
p | Probability of default, p | In the risk-neutral world.
h | Hazard rate, h | The probability of default in a year, given survival until then.
t | Year, t | The year of the default.
K | Face value of the debt, K | The amount to be repaid at T.
r | Riskless rate, r | Continuously compounded.
T | Maturity of the debt, T | In years.
@ cfa2alt/commodities
F | Futures price, F | Agreed today for delivery at T.
S | Spot price, S | The price for immediate delivery.
r | Riskless rate, r | Continuously compounded.
T | Time to delivery, T | In years.
@ cfa2der/commitments cfa2der/claims
T | Time to expiration, T | In years.
@ cfa2der/commitments
t | Today, t | The moment of valuation.
QFP | Quoted futures price, QFP | The price of the standard bond, before the conversion factor.
R | Rate, R | The floating rate with which the payment is calculated.
@ cfa2alt/reits
n | Number of years, n | The length of the detailed forecast.
@ cfa2der/claims
N | Normal probability, N( ) | The probability that a standard normal number is below the value in the brackets.
r | Riskless rate, r | Continuously compounded.
B | Loan, B | The money placed at or borrowed from the bank in the copy of the option.
K | Exercise price, K | The price fixed in the contract.
S | Price of the underlying, S | At the nodes of the tree, or today (0).
p | Put price, p | The price of the right to sell.
\Gamma | Gamma, Γ | By how much delta changes if the price of the underlying rises by 1.
@ cfa2alt/retypes
WALE | Weighted average lease expiry, WALE | How many years the leases still run on average, weighted by rent.
r | Cap rate or discount rate, r | See the text next to the formula.
R | Rent, R | R₁ is the rent of the first year.
P | Price, P | The price of the property at the date shown.
@ cfa2alt/relisted
N | Number of old shares, N | Before the issue.
n | Number of new shares, n | Created by the issue.
P | Issue price, P | What is paid for a new share.
@ cfa2alt/hedge cfa2pm/factors
F | Factor, F | The return or surprise of the factor shown by the label.
\beta | Beta, β | How strongly the asset reacts to the factor.
@ cfa2alt/hedge
d | d₁ | See the option formula: the distance of the price from the exercise price in standard deviations.
\sigma | Volatility, σ | σ² is the realised, K² the agreed variance.
K | Agreed volatility, K | The exercise price of the variance swap.
D | Crisis indicator, D | 1 in a crisis, otherwise 0.
@ cfa2pm/factors
b | Standardised value, b | How many standard deviations the share lies above the average.
\sigma | Standard deviation, σ | The label shows of what.
P/E | Price-to-earnings ratio, P/E | Share price divided by earnings per share.
w | Weight, w | The active weight or the part of the portfolio.
\varepsilon | Index ε: residual | Marks the risk of the single share, which the factors do not explain.
s | Standard deviation, s | Of the return difference in the brackets.
R | Return, R | R_p is the return of the portfolio, R_b that of the benchmark.
p | Index p: portfolio | Marks the portfolio.
Q | Portfolio Q | One of the two portfolios of the example.
@ cfa2pm/var
D | Duration, D | By how many percent the price falls if the yield rises by one point.
y | Yield, y | The yield to maturity of the bond.
C | Convexity, C | The curvature of the relation between price and yield.
S | Price of the underlying, S | Its change moves the option.
\Gamma | Gamma, Γ | By how much delta changes if the price of the underlying rises by 1.
@ cfa2pm/backtest
R | Return, R | R_p is the return of the portfolio, R_i that of the asset, R_f the riskless rate.
p | Index p: portfolio | Marks the whole portfolio.
w | Weight, w | The part of the wealth in the asset.
\sigma | Standard deviation, σ | How strongly the return fluctuates.
@ cfa2pm/macro
y | Output, y | y* is the output at normal use of capacity; the difference is the output gap.
@ cfa2pm/active
w | Weight, w | Δw is the difference from the weight in the benchmark.
R | Return, R | R_A is the active return, R_P that of the portfolio, R_B that of the benchmark.
B | Index B: benchmark | Marks the benchmark.
P | Index P: portfolio | Marks the portfolio.
N | Number of decisions, N | How many separate bets are made in a year.
\sigma | Standard deviation, σ | σ_A is the active risk.
p | Hit rate, p | How often the decision is right.
@ cfa3aa/cme1
n | Number of observations, n | The length of the history in years.
\sigma | Standard deviation, σ | How strongly the yearly returns fluctuate.
V | Value of the stock market, V | All shares together.
PE | Price-to-earnings ratio, PE | Share price divided by earnings.
r | Interest rate, r | r_n is the neutral rate of the central bank.
Y | Growth, Y | Y* is the trend growth of the economy.
@ cfa3aa/cme2
P | Price, P | The price of the shares.
D | Dividend, D | The dividends of the year.
S | Number of shares or Sharpe ratio, S | ΔS is the change of the number of shares; SR_M is the Sharpe ratio of the market.
\rho | Correlation, ρ | Between the asset and the market portfolio.
SR | Sharpe ratio, SR | Excess return per unit of risk.
M | Index M: market | Marks the global market portfolio.
@ cfa3aa/overview
HC | Human capital, HC | The present value of all future wages.
@ cfa3aa/principles
\beta | Beta, β | How strongly the asset moves with the market portfolio.
w | Weight, w | The part of the portfolio in the asset.
z | z-value | How many standard deviations the lower limit lies below the mean.
T | Number of years, T | Fluctuations of the average shrink with its square root.
A | Assets, A | The value of the investments.
L | Liabilities, L | The value of the promised payments.
@ cfa3aa/constraints
IR | Information ratio, IR | Active return divided by active risk.
n | Number of managers, n | With independent managers the ratio grows with the square root.
@ cfa3pc/trading
P | Price, P | The price of the trade with this number.
Q | Quantity, Q | The number of shares of the trade with this number.
@ cfa3perf/evaluation
T | Number of years, T | The longer the history, the more reliable the result.
@ cfa3der/options
c | Call price, c | The price of the option.
S | Price of the underlying, S | Its change moves the option.
@ cfa3pm/active
E | Earnings, E | The profit per share.
P | Price, P | The price of the share.
@ cfa3pm/construct
R | Return, R | R_A is the active return of the period.
A | Index A: active | Marks the difference from the benchmark.
T | Number of periods, T | How many past returns are used.
\beta | Beta, β | Δβ is the difference of the factor sensitivity from the benchmark.
w | Weight, w | The active or total weight of the asset.
C | Covariance, C | C_ij is the covariance of assets i and j.
CV | Contribution to variance, CV | The part of the total variance that comes from this asset.
@ cfa3pm/ldi
t | Time, t | The number of years until the goal is reached.
@ cfa3pm/credit
w | Weight, w | The part of the portfolio in the bond.
D | Spread duration, D | By how many percent the price falls if the spread rises by one point.
@ cfa3pm/case
k | Trading cost factor, k | How strongly trading moves the price.
V | Volume, V | The number of shares traded in the period.
\lambda | Risk weight, λ | How much the trader fears the price risk of waiting.
@ cfa3mp/special
D | Debt, D | The face value of the debt, which acts as the exercise price.
r | Riskless rate, r | Continuously compounded.
T | Maturity of the debt, T | In years.
@ cfa1/simulation cfa1/portfolio cfa1/hypothesis cfa1eq27/valintro cfa1eth27/s1 cfa3pm/case cfa3mp/structures
N | Normal probability, N( ) | The probability that a standard normal number is below the value in the brackets.
@ cfa1/portfolio cfa1q27/portfolio
w | Weight, w | The part of the wealth held in the asset. All weights together are 1.
@ cfa1/estimation
N | Size of the population, N | The label shows of which stratum; without a label, of the whole population.
@ cfa1econ/trade
X | Country or good X | The first of the two in the example.
Y | Country or good Y | The second of the two in the example.
@ cfa1corp/structure
r | Required return, r | r_d is the interest rate on debt, r_e the return demanded by the shareholders.
D | Debt, D | The borrowed money.
@ cfa1fsa/income
X | Exercise price, X | What the holder of the option pays for a share.
N | Number of options, N | How many shares can be bought with the options.
NX | Money received, NX | Number of options times exercise price; with it the company buys back shares.
@ cfa1pm/risk1 cfa1q27/types
A | Asset A | The first of the two assets.
B | Asset B | The second of the two assets.
@ cfa1q27/stats
s | Sample standard deviation or covariance, s | One letter below: standard deviation of this quantity; two letters: covariance of the two.
@ cfa1eq27/issuance
V | Demand, V | The size of the order of one investor.
@ cfa2q/regression
d | Durbin–Watson or effect, d | See the text next to the formula.
@ cfa2q/timeseries cfa2q/neural
x | Value, x | The small letter shows the period or the number of the input.
@ cfa2corp/restructuring
A | Index A: acquirer | The company that buys.
T | Index T: target | The company that is bought.
@ cfa2eq/private
d | d₁ | See the option formula: the distance from the exercise price in standard deviations.
@ cfa2der/claims
K | Exercise price, K | The price fixed in the contract.
@ cfa2alt/hedge
F | Factor, F | The return of the factor shown by the label.
@ cfa2pm/factors
a | Index a: active | Marks the difference from the benchmark.
P | Portfolio P | One of the two portfolios of the example.
@ cfa2pm/active
R | Return, R | R_A is the active return, R_P that of the portfolio, R_B that of the benchmark.
@ cfa3aa/cme1
e | Index e: expected | Marks an expected value.
@ cfa3pc/trading
P | Price, P | The price of the trade with this number.
@ cfa3pm/construct
C | Covariance, C | C_ij is the covariance of assets i and j.
@ cfa3pm/credit
D | Spread duration, D | By how many percent the price falls if the spread rises by one point.
@ cfa3mp/special
D | Debt, D | The face value of the debt, which acts as the exercise price.
`);
