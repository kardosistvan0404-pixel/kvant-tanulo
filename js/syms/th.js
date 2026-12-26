/* Az elméleti modulok képletjelei családonként (th:család*) és közösen (th:*); a modul saját `sym` listája elsőbbséget élvez.
   Olvasó: js/terms.js (KT.symbols), felhasználás: KT.theoryGloss (js/theory.js) */
KT.symbols(String.raw`
@ th:quant:tvm th:bonds:curve th:bonds:yields th:equity:ddm th:equity:shares th:equity:multiples
P | Price, P | What the payments are worth today; with a time in brackets the discount factor for it.
D | Dividend or payment, D | The amount paid in the year shown.
z | Spot rate, z | The yearly rate for a single payment in the year shown.
f | Forward rate, f | The rate for a later year implied by today’s spot rates.
g | Growth rate, g | By how many percent the payment grows each year.
EAR | Effective annual rate, EAR | The interest of a full year including compounding.
A | Regular payment, A | The equal amount paid each period; in f_{A,B} the start of the forward loan.
B | End, B | The end of the forward loan, or the book value of a share.
c | Coupon rate, c | The coupon at which the bond with this maturity costs exactly 100.
E | Earnings, E | The profit per share in the year shown.
S | Sales or high-growth phase, S | In P/S the sales per share, in g_S the growth in the first years.
L | Long run, L | Marks the growth rate after the first years.
H | Half of the transition, H | Half the number of years in which the growth falls to its long-run level.
b | Retention rate, b | The part of the profit that stays in the company.
x | Growth factor, x | One plus growth divided by one plus required return: by how much each present value shrinks.
PVGO | Present value of growth opportunities, PVGO | The part of the price that comes from future growth.
DR | Discount rate, DR | The interest expressed as a percentage of the face value.
AOR | Add-on rate, AOR | The interest expressed as a percentage of the price paid.
d | Number of days, d | The life of the paper in days.
Z | Z-spread, Z | The constant addition to every spot rate that gives the market price.
@ th:quant:moments
L | Position, L | The place of the percentile in the ordered list.
y | Percentile, y | The percentage of the values below the point looked for.
CV | Coefficient of variation, CV | Standard deviation divided by the mean.
B | Target, B | Only values below it count.
@ th:quant:returns
A | Amount or year, A | See the text next to the formula.
R | Return, R | The gain as a percentage of the money invested; the small letter shows which one.
P | Price or portfolio, P | P₀ and P₁ are prices; as an index the portfolio.
I | Income, I | Interest or dividends of the period.
x | Value, x | The numbers of which the average is taken.
D | Debt, D | The borrowed money.
E | Equity, E | The investor’s own money.
V | Money, V | B: borrowed, E: own.
B | Index B: borrowed | Marks the borrowed money.
w | Index w: week | Marks the weekly return.
L | Index L: with leverage | Marks the return after borrowing.
EAR | Effective annual rate, EAR | The interest of a full year including compounding.
@ th:quant:multi
R | Return, R | p: of the portfolio, L: the lowest acceptable one.
SFR | Safety-first ratio, SFR | How many standard deviations the lowest acceptable return lies below the mean.
L | Index L: lowest acceptable | Marks the return that must not be missed.
X | First quantity or portfolio, X | Random.
Y | Second quantity, Y | Random.
A | Asset A | The first asset.
B | Asset B | The second asset.
@ th:quant:testing th:quant:regression th:quant:multireg th:quant:sampling
H | Hypothesis, H | H₀ is the null hypothesis, Hₐ the alternative.
a | Index a: alternative | Marks the alternative hypothesis.
t | t-statistic, t | The estimate minus the assumed value, divided by its standard error.
p | Probability or index, p | The event probability; s_p is the pooled standard deviation.
F | F-statistic, F | The ratio of two variances.
r | Correlation or number, r | The sample correlation; in (r − 1)(c − 1) the number of rows.
c | Number of columns, c | Of the table.
E | Expected frequency or error, E | How many cases there would be without a relation; in the sample size formula the allowed error.
O | Observed frequency, O | How many cases there really are.
d | Difference of ranks, d | Of the observation.
m | Number of tests, m | How many hypotheses are tested together.
R | R-squared, R² | The part of the variation which the model explains. As an index: the restricted model.
Y | Dependent variable, Y | The quantity to be explained.
X | Independent variable, X | A quantity which explains; the bar over a sample means the average.
b | Coefficient, b | b₀ is the intercept, the others are slopes.
S | Sum of squared errors, S | What least squares makes as small as possible.
f | Index f: forecast | Marks the forecast.
U | Index U: unrestricted | The model with all variables.
q | Number of restrictions, q | How many coefficients are tested together.
VIF | Variance inflation factor, VIF | How many times the variance of the estimate grows because the variables are related.
h | Leverage, h | How unusual the X values of the observation are.
D | Dummy variable, D | 1 if the property is present, otherwise 0.
P | Probability, P | Of the event.
k | Number of variables, k | Or the degrees of freedom.
\theta | Parameter, θ | The unknown number; the hat means the estimate.
@ th:quant*
P | Probability, P( ) | How likely the event in the brackets is.
A | Event A | Something that may or may not happen.
B | Event B | Something that may or may not happen.
S | Scenario or share price, S | In P(A|S) a scenario; with a date the share price.
X | Random quantity, X | Its value is not known in advance.
Y | Random quantity, Y | Its value is not known in advance.
x | Possible value, x | One number which X can take.
f | Density or probability function, f( ) | How likely the value in the brackets is.
F | Distribution function, F( ) | The probability of being at most the number in the brackets.
a | Constant, a | A fixed number, or the lower limit of the interval.
b | Constant, b | A fixed number, or the upper limit of the interval.
g | Function, g( ) | Any rule that turns X into another number.
u | Uniform random number, u | Between 0 and 1.
s | Sample standard deviation, s | The typical distance from the mean.
c | Estimate, c | The simulated value; with a star the improved one.
N | Number of simulations, N | How many random runs were made.
p | Probability of success, p | In one trial.
k | Number of successes, k | How often the event happens.
\lambda | Average number of events, λ | In the period.
C | Constant, C | Scales the tail probability.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
@ th:ml*
R | R-squared, recall or reward, R | See the text next to the formula.
P | Precision, P | How many of the cases marked as positive really are positive.
F | F-score, F | The harmonic mean of precision and recall.
Y | True value, Y | The hat means the prediction.
b | Coefficient or constant, b | Its size is punished by the penalty; in networks the constant shift.
\lambda | Penalty weight, λ | The larger, the more the coefficients are pulled towards zero.
p | Share of the class, p | In the group.
k | Number of groups or neighbours, k | Chosen before the learning.
a | Output or action, a | What the neuron passes on; in Q the action.
g | Activation function, g( ) | Turns the weighted sum into the output.
w | Weight, w | How strongly the input acts. Learning changes it.
x | Input, x | The data fed into the network.
\eta | Learning rate, η | How large each correction step is.
A | Action, A | What the agent does.
S | State, S | The situation in which the decision is made.
Q | Value of the action, Q | What the action is worth in this state in the long run.
\alpha | Learning rate, α | How strongly the new experience counts.
\gamma | Discount factor, γ | How much later rewards count.
r | Reward, r | What the action brings at once.
y | Prediction, y | The hat means that it is calculated by the network.
@ th:econ:markets
\varepsilon | Elasticity, ε | By how many percent the quantity changes if the price rises by one percent.
P | Price, P | Δ is its change.
Q | Quantity, Q | Δ is its change.
ATC | Average total cost, ATC | Cost per unit.
AFC | Average fixed cost, AFC | Fixed cost per unit.
AVC | Average variable cost, AVC | Variable cost per unit.
@ th:econ:monetary
M | Money supply, M | The amount of money in the economy.
V | Velocity, V | How often each unit of money is spent in a year.
P | Price level, P | The average price of goods.
Y | Output, Y | The real gross domestic product.
i | Policy rate, i | The interest rate which the rule recommends.
r | Interest rate, r | With a star the neutral real rate.
@ th:econ:growth
A | Technology, A | How much is produced with the same capital and labour.
K | Capital, K | Machines and buildings.
L | Labour, L | The hours worked.
\alpha | Share of capital, α | The part of the income that goes to capital.
\theta | Growth of technology, θ | Per year.
n | Growth of the labour force, n | Per year.
Y | Output, Y | The gross domestic product.
@ th:econ*
d | Debt ratio, d | Government debt as a percentage of output. In S_{d/f}: domestic currency.
r | Real interest rate, r | On the government debt.
g | Real growth, g | Of the economy.
pb | Primary balance, pb | Government revenue minus spending without interest.
t | Tax rate, t | The part of additional income that goes to the state.
X | Exports, X | What the country sells abroad.
M | Imports, M | What the country buys abroad.
S | Saving or spot rate, S | In S − I the saving; with currencies below the exchange rate.
I | Investment, I | Spending on machines, buildings and stocks.
T | Taxes, T | The revenue of the state.
G | Government spending, G | What the state spends on goods and services.
Q | Quantity, Q | D: demanded.
D | Index D: demand | Marks the quantity demanded.
P | Price, P | Of the good.
f | Foreign currency, f | Marks values of the foreign country.
\omega | Share, ω | Of exports or imports in total trade.
\varepsilon | Elasticity, ε | How strongly the demand reacts to the price.
CA | Current account, CA | Exports minus imports, plus income from abroad.
@ th:corp*
CCC | Cash conversion cycle, CCC | How many days the money is tied up.
DOH | Days of inventory on hand, DOH | How long the goods lie in the warehouse.
DSO | Days sales outstanding, DSO | How long customers take to pay.
DPO | Days payable outstanding, DPO | How long the company takes to pay its suppliers.
EAR | Effective annual rate, EAR | The interest of a full year including compounding.
V | Value of the company, V | L: with debt, U: without debt.
L | Index L: levered | With debt.
U | Index U: unlevered | Without debt.
t | Tax rate, t | c: of the company, d: on dividends, D: on dividends, CG: on capital gains.
c | Index c: corporate | Marks the tax on company profits.
d | Index d: dividend or debt | See the text next to the formula.
P | Price, P | Of the share.
D | Dividend, D | Per share.
CG | Capital gain, CG | The rise of the share price.
r | Required return, r | e: equity, d: debt, p: preferred shares, f: riskless.
p | Index p: preferred | Marks preferred shares.
f | Index f: riskless | Marks the riskless rate.
g | Growth rate, g | Of the dividends or of the economy.
DY | Dividend yield, DY | Dividends divided by the price.
P/E | Price-to-earnings ratio, P/E | Share price divided by earnings per share.
i | Inflation, i | The expected yearly rise of prices.
S | Number of shares, S | ΔS is its percentage change.
A | Country A | The first country or currency.
B | Country B | The second country or currency.
@ th:fsa* th:equity:fcf th:equity:residual th:equity:private
N | Number of shares, N | Before the exercise of the options.
P | Share price, P | The market price.
K | Exercise price, K | What the holders of the options pay.
NI | Net income, NI | The profit after interest and taxes.
NCC | Non-cash charges, NCC | Expenses without a payment, such as depreciation.
Int | Interest, Int | The interest expense.
t | Tax rate or year, t | In 1 − t the tax rate; as an index the year.
FC | Investment in fixed assets, FC | Money spent on machines and buildings.
WC | Investment in working capital, WC | Money tied up in inventories and receivables.
Dep | Depreciation, Dep | An expense without a payment.
PBO | Projected benefit obligation, PBO | What the company owes its pensioners, in today’s money.
DTL | Deferred tax liability, DTL | Tax that has to be paid later.
DTA | Deferred tax asset, DTA | Tax that will be saved later.
NOA | Net operating assets, NOA | Operating assets minus operating liabilities.
E | Earnings or equity, E | See the text next to the formula.
\alpha | Constant, α | The part that does not depend on last year.
\beta | Persistence, β | How much of this year’s profit remains next year.
ACC | Accruals, ACC | The part of the profit that has not been received in cash.
CF | Cash flow, CF | The part of the profit received in cash.
Sales | Sales | The revenue of the year.
Assets | Assets | Everything the company owns.
Equity | Equity | The part that belongs to the shareholders.
g | Growth rate, g | In the long run.
b | Retention rate, b | The part of the profit that stays in the company.
A | Assets, A | Everything the company owns.
DR | Debt ratio, DR | The part of the investment paid with borrowed money.
V | Value, V | Of the company or share today.
B | Book value, B | Shareholders’ equity.
r | Required return, r | The return demanded by the shareholders.
\omega | Persistence, ω | How much of the residual income remains in the next year, between 0 and 1.
D | Dividend, D | Paid in the year.
RI | Residual income, RI | Profit minus the required return on the equity.
T | Last year, T | Of the detailed forecast.
MVA | Market value added, MVA | How much the market value exceeds the money invested.
DLOC | Discount for lack of control, DLOC | A minority cannot decide, so its shares are worth less.
DLOM | Discount for lack of marketability, DLOM | Shares that are hard to sell are worth less.
@ th:equity*
P | Price, P | P₀ is the purchase price or the price today.
IM | Initial margin, IM | The part of the price paid with own money.
MM | Maintenance margin, MM | The minimum part of own money.
V | Value, V | Of the index, share or company; E: estimated.
PR | Index PR: price return | Without dividends.
D | Divisor or dividend, D | In the index the number by which the sum is divided; otherwise the dividend.
n | Number of shares, n | In the index or newly issued.
t | t-statistic or tax, t | Alone the t-statistic, in 1 − t the tax rate.
CR | Concentration ratio, CR | The joint market share of the largest companies.
HHI | Herfindahl index, HHI | The sum of the squared market shares.
s | Market share, s | Of the company shown.
CAC | Customer acquisition cost, CAC | What winning a customer costs.
LTV | Lifetime value, LTV | What a customer brings over the years.
L | Operating leverage, L | By how many percent the operating profit rises if sales rise by one percent.
Q | Quantity, Q | The number of units sold.
F | Fixed costs, F | They do not change with the quantity.
Int | Interest, Int | The interest expense.
E | Index E: estimated | Marks the analyst’s value.
NCI | Non-controlling interest, NCI | The part of subsidiaries that belongs to others.
g | Growth rate, g | In the long run.
TERP | Theoretical ex-rights price, TERP | The average price after the new shares have been issued.
N | Number of old shares, N | Before the issue.
S | Subscription price, S | What is paid for a new share.
@ th:bonds*
m | Payments per year, m | How often interest is paid.
A | Accrued or annuity, A | See the text next to the formula.
AI | Accrued interest, AI | Interest since the last coupon date.
T | Length of the coupon period, T | In days; or the maturity.
c | Coupon or index c | In T_c the coupon period.
C | Coupon, C | The interest payment of the period.
MRR | Market reference rate, MRR | The floating rate, for example SOFR.
QM | Quoted margin, QM | The fixed addition promised in the contract.
DM | Discount margin, DM | The addition which the market demands now.
PV | Present value, PV | The price of the bond.
d | Tiny change, d | dPV/dr: how fast the price changes with the yield.
Convexity | Convexity | The curvature of the relation between price and yield.
y | Yield, y | Δy is its change.
V | Value, V | The label shows of what.
D | Duration, D | How strongly the price reacts to the yield.
con | Conversion option | The label of the right to exchange the bond for shares.
@ th:credit:merton
E | Equity, E | The value of the shares: a call on the assets.
V | Value of the assets, V | Of the whole company.
D | Debt, D | The amount to be repaid at T.
B | Value of the debt, B | Today.
s | Credit spread, s | The additional yield for the default risk.
d | d₁, d₂ | Distance of the asset value from the debt in standard deviations.
@ th:credit*
LEQ | Loan equivalent factor, LEQ | The part of the unused line that is drawn before a default.
P | Price, portfolio or discount factor, P | See the text next to the formula.
s | Credit spread, s | The additional yield for the default risk.
d | Debt ratio or tiny change, d | In Δd the debt of the state; in dt an infinitely small change.
i | Interest rate or number, i | In i − g the interest on the debt; as an index the running number.
g | Growth rate, g | Of the economy.
Conv | Spread convexity, Conv | The curvature of the relation between price and spread.
Z | Z-score, Z | Above 3 default is unlikely, below 1.8 likely.
X | Ratio, X | One of the financial ratios.
b | Coefficient, b | How strongly the ratio acts.
x | Ratio or asset value, x | See the text next to the formula.
AR | Accuracy ratio, AR | 1 for a perfect model, 0 for a useless one.
AUC | Area under the curve, AUC | How often the bad borrower gets the worse score.
p | Probability of default, p | Of the borrower.
R | Recovery rate, R | The part that comes back after a default.
\lambda | Default intensity, λ | The probability of default per year, given survival.
E | Expected value, E[ ] | In the risk-neutral world.
BCVA | Two-sided credit value adjustment, BCVA | Takes into account the default of both partners.
DF | Discount factor, DF( ) | The value today of 1 paid at the time in the brackets.
df | Discount factor, df | The value today of 1 paid at the time shown.
\alpha | Multiplier or level, α | See the text next to the formula.
a | Asset value of the borrower, a | In standard deviations.
m | State of the economy, m | Common to all borrowers.
F | Default probability until a time, F( ) | For the time in the brackets.
H | Concentration index, H | The sum of the squared weights.
UL | Unexpected loss, UL | The standard deviation of the loss.
n | Density or number, n | With brackets the height of the bell curve, otherwise a number.
PFE | Potential future exposure, PFE | The exposure not exceeded with the given probability.
EE | Expected exposure, EE | The average exposure.
@ th:secur*
OC | Overcollateralisation test, OC | Value of the loans divided by the debt.
IC | Interest coverage test, IC | Interest received divided by interest owed.
a | Attachment point, a | From this loss on the tranche loses money.
d | Detachment point, d | At this loss the tranche is used up.
L | Loss, L | Of the pool or the tranche.
m | State of the economy or margin, m | See the text next to the formula.
DTI | Debt-to-income ratio, DTI | Debt payments divided by income.
A | Monthly payment, A | Always the same.
M | Mortgage, M | The loan amount.
i | Monthly rate, i | The yearly rate divided by 12.
OAS | Option-adjusted spread, OAS | The spread that remains after the value of the prepayment option.
MRR | Market reference rate, MRR | The floating rate, for example SOFR.
@ th:derivs*
F | Forward price, F | The price agreed today for later delivery. As an index: futures.
S | Spot price, S | The price for immediate delivery.
P | Discount factor, price level or portfolio, P | See the text next to the formula.
s | Swap rate, s | The fixed rate; new: the present one, old: the agreed one.
V | Value, V | Of the contract or position.
N | Notional amount or number, N | With a star the best number of contracts.
B | Value of the bond, B | for: foreign side, dom: domestic side.
h | Hedge ratio, h | The part of the position that is hedged.
b | Basis, b | Spot price minus futures price.
R | R-squared, R² | How much of the risk the hedge removes.
A | Index A: asset | Marks the position to be hedged.
D | Duration, D | P: of the portfolio, F: of the futures.
c | Storage cost, c | As a percentage a year. With y: the cost of carry.
q | Income rate, q | Dividends as a percentage a year.
I | Income, I | Present value of dividends or interest.
U | Storage cost, U | Present value of all storage costs.
u | Storage cost rate, u | As a percentage a year.
y | Convenience yield, y | The advantage of having the goods in the warehouse.
MRR | Market reference rate, MRR | The floating rate at the start of the period.
f | Agreed forward rate, f | Of the forward rate agreement.
z | Spot rate, z | For the maturity shown.
AI | Accrued interest, AI | At the delivery date.
\tau | Length of the period, τ | In years.
\ell | Lease rate, ℓ | What the lender of the metal receives a year.
@ th:options*
D | Dividends, D | Their present value until expiration.
F | Forward price, F | F₀ is the price agreed today for delivery at T.
f | Index f: foreign | Marks the interest rate of the foreign currency.
u | Up factor, u | The price is multiplied by it in a rise.
d | Down factor, d | The price is multiplied by it in a fall.
c | Call price, c | u: after a rise, d: after a fall.
B | Loan, B | The money borrowed or invested in the copy of the option.
n | Density or number of steps, n | With brackets the height of the bell curve.
a | Growth factor, a | The average growth in one step in the risk-neutral world.
\Gamma | Gamma, Γ | By how much delta changes if the price of the underlying rises by 1.
\Theta | Theta, Θ | The change of the value as a year passes.
\nu | Vega, ν | The change of the value if volatility rises by 1.
\rho | Rho or correlation, ρ | With c or p: the change of the value if the interest rate rises by 1. Between two assets: correlation.
V | Value, V | Of the option, or the second asset.
\delta | Small change, δ | Of the quantity that follows.
\Pi | Value of the portfolio, Π | Option and hedge together.
x | Point, x | On the axis of the bell curve.
g | Risk-neutral density, g( ) | How likely the final price in the brackets is in the pricing world.
Q | Fixed payment, Q | Paid if the condition is met.
H | Barrier, H | The price at which the option begins or ends.
i | In, i | The option begins when the barrier is reached.
\lambda | Exponent, λ | Depends on the interest rate and the volatility.
y | Distance, y | Like d₁, but measured from the mirrored price.
m | Number of observations, m | Until expiration.
U | First asset, U | The one given in exchange.
L | Notional amount, L | Money for each unit of variance.
@ th:alts* th:pe* th:hf*
x | Hurdle, return or quantity, x | See the text next to the formula.
i | Incentive fee, i | The manager’s share of the gain.
HWM | High-water mark, HWM | The highest value so far.
KS | Kaplan–Schoar | The usual form of the public market equivalent.
D | Distributions or debt, D | See the text next to the formula.
C | Contributions or conversion price, C | See the text next to the formula.
I | Index level, I | Of the shares at the date shown.
M | Money, multiple or price level, M | See the text next to the formula.
V | Velocity or value, V | See the text next to the formula.
P | Price, P | See the text next to the formula.
Q | Quantity, Q | Of goods paid with the token.
n | Number, n | Of users or assets.
RC | Rate of contribution, RC | The part of the remaining commitment called in the year.
CC | Committed capital, CC | The amount promised to the fund.
PIC | Paid-in capital, PIC | What has already been paid.
RD | Rate of distribution, RD | The part of the value paid out in the year.
G | Growth rate, G | Of the investments of the fund.
Y | Minimum yield, Y | The part paid out at least.
L | Life of the fund, L | In years.
B | Bow or new shares, B | See the text next to the formula.
R | Return, R | The label shows of what.
HF | Hedge funds, HF | Marks the return of the hedge fund index.
\gamma | Risk aversion, γ | How much additional return is demanded for risk.
E | Equity, E | The money of the owners.
t | Tax rate or date, t | In 1 − t the tax rate.
h | Hedge ratio, h | The best amount of the hedge for one unit.
F | Hedge or fixed cost, F | See the text next to the formula.
S | Position or price, S | See the text next to the formula.
p | Portfolio or probability, p | See the text next to the formula.
EMA | Exponential moving average, EMA | Recent prices count more.
SMA | Simple moving average, SMA | All prices count the same.
ATR | Average true range, ATR | The usual size of a day’s movement.
\lambda | Weight of the newest price, λ | Between 0 and 1.
m | Number of days, m | Of the longer window.
A | Size of the fund or old shares, A | See the text next to the formula.
k | Constant, k | See the text next to the formula.
y | Amount of the second token, y | In the pool.
r | Rate or price ratio, r | See the text next to the formula.
IL | Impermanent loss, IL | What the pool brings less than simply holding the two tokens.
f | Index f: riskless | Marks the riskless rate.
\Gamma | Gamma, Γ | How strongly delta changes with the price.
\theta | Theta, θ | What the option loses as time passes.
N | Notional amount or number, N | See the text next to the formula.
K | Agreed volatility, K | The exercise price of the variance swap.
IR | Information ratio, IR | Active return divided by active risk.
IC | Information coefficient, IC | How well the forecasts fit the results.
BR | Breadth, BR | The number of independent bets a year.
Z | Z-score, Z | Above 3 default is unlikely, below 1.8 likely.
X | Ratio, X | One of the financial ratios.
\alpha | Alpha or smoothing, α | See the text next to the formula.
@ th:real*
V | Value, V | Of the property or project today.
NOI | Net operating income, NOI | Rent minus running costs.
r | Required return, r | Per year.
g | Growth rate, g | Of the rents or income.
RAB | Regulated asset base, RAB | The capital on which the regulator allows a return.
LLCR | Loan life coverage ratio, LLCR | Present value of the cash flows divided by the debt.
q | Risk-neutral probability, q | Of the good state.
C | Construction cost, C | The exercise price of the option to build.
W | Value of the land, W | The option to build.
\eta | Exponent, η | Decides how long it pays to wait.
p | Probability, p | Of success.
d | d₁, d₂ | See the option formula: distance from the exercise price in standard deviations.
@ th:port:capm th:port:active th:port:factors th:port:mpt th:port:alloc th:port:perf th:port:construct
U | Utility, U | How attractive the portfolio is to the investor.
R | Return, R | p, P: portfolio, M: market, B: benchmark, A: active, f, F: riskless.
A | Risk aversion or active, A | In U how much additional return is demanded for risk; as an index the difference from the benchmark.
N | Number of assets, N | In the portfolio.
P | Index P: portfolio | Marks the portfolio; in performance attribution its return.
L | Index L: lowest acceptable | Marks the return that must not be missed.
RC | Risk contribution, RC | The part of the total risk that comes from this asset.
M | Index M: market | Marks the market portfolio; in performance attribution its return.
e | Own risk, e | The part of the return that only this share has.
B | Index B: benchmark | Marks the benchmark; in performance attribution its return.
TWR | Time-weighted return, TWR | Not influenced by deposits and withdrawals.
t | t-statistic, t | Above about 2 the result is hardly chance.
IR | Information ratio, IR | Active return divided by active risk.
W | Weight in the benchmark, W | Of the asset class.
F | Factor, F | A common source of return; as an index the riskless rate.
SR | Sharpe ratio, SR | Excess return per unit of risk.
a | Constant, a | The expected return of the share.
b | Sensitivity, b | How strongly the share reacts to the factor.
\lambda | Factor premium or risk aversion, λ | See the text next to the formula.
K | Number of factors, K | How many common sources of risk there are.
MKT | Market factor, MKT | Return of the market above the riskless rate.
SMB | Size factor, SMB | Return of small companies minus return of large ones.
HML | Value factor, HML | Return of cheap companies minus return of expensive ones.
WML | Momentum factor, WML | Return of past winners minus return of past losers.
CV | Contribution to variance, CV | The part of the total variance that comes from this asset.
C | Covariance, C | Of the two assets shown.
\alpha | Alpha, α | The return beyond what the risk explains.
@ th:port* th:wealth*
v | Felt value, v( ) | How good or bad the gain or loss in the brackets feels.
x | Gain, x | Compared with the reference point.
P | Price or view matrix, P | See the text next to the formula.
l | Real riskless rate, l | Per year.
\theta | Expected inflation or premium, θ | For the period shown.
\iota | Inflation, ι | With a star the target of the central bank.
Y | Output, Y | With a star at normal use of capacity.
y | Output or yield, y | See the text next to the formula.
m | Pricing kernel, m | High in bad times, when money is worth more.
u | Utility, u′( ) | How much one more unit of consumption is worth.
C | Consumption or convexity, C | See the text next to the formula.
R | Return, R | The small letter shows of what.
i | Policy rate, inflation or number, i | See the text next to the formula.
D | Dividend or duration, D | See the text next to the formula.
E | Earnings or equity, E | See the text next to the formula.
S | Shares, spending or order size, S | See the text next to the formula.
PE | Price-to-earnings ratio, PE | Share price divided by earnings per share.
RP | Risk premium, RP | The additional return for bearing risk.
GM | Global market portfolio, GM | All investable assets together.
g | Growth rate, g | Per year.
\lambda | Risk aversion, λ | How much additional return is demanded for risk.
\Pi | Equilibrium returns, Π | The returns at which investors hold exactly the market weights.
\tau | Uncertainty, τ | How uncertain the equilibrium returns are; a small number.
\Omega | Uncertainty of the views, Ω | The smaller, the more the view counts.
Q | View or order, Q | The expected return of the view; in trading the number of shares wanted.
MCTR | Marginal contribution to total risk, MCTR | How much the risk grows with a small addition of the asset.
ACTR | Absolute contribution to total risk, ACTR | The part of the total risk that comes from this asset.
L | Liabilities, L | The value of the promised payments.
A | Assets, A | The value of the investments.
z | z-value, z | How many standard deviations the lower limit lies away.
at | Label: after tax | Marks the value after tax.
pt | Label: before tax | Marks the value before tax.
p | Part or portfolio, p | See the text next to the formula.
d | Index d: dividends | Marks the part paid as dividends; in trading the moment of the decision.
a | Index a: appreciation | Marks the part that comes from rising prices; in trading the moment of the order.
cg | Label: capital gains | Marks the tax on capital gains.
t | Tax rate or date, t | In 1 − t the tax rate; as an index the date.
N | Number, N | f: of futures contracts.
f | Index f: futures or riskless | See the text next to the formula.
BPV | Basis point value, BPV | The change of value if the yield falls by one basis point.
V | Value, V | B: borrowed, E: own money.
I | Index I: invested | Marks the return of the investments.
B | Index B: borrowed or basis | See the text next to the formula.
HC | Human capital, HC | The present value of all future wages.
J | Index J: joint | At least one of the two is alive.
IS | Implementation shortfall, IS | The total cost of trading compared with the price at the decision.
s | Spending rate, s | The part of the capital spent each year.
c | Cost, c | As a percentage.
n | Number of years, n | How long the money is invested.
RV | Relative value, RV | Above 1 the gift is better than the bequest.
e | Index e: estate | Marks the return and tax inside the estate.
ie | Label: income, estate | Tax on the income inside the estate.
ig | Label: income, gift | Tax on the income of the receiver of the gift.
T | Transfer tax or years, T | g: on the gift, e: on the estate; under a root the number of years.
@ th:tsm*
p | Probability, p | Of the rise.
x | Unknown or change, x | See the text next to the formula.
y | Unknown or yield, y | See the text next to the formula.
u | Up state, u | Marks the higher rate.
d | Down state or tiny change, d | Marks the lower rate; in dt an infinitely small change.
r | Short rate, r | r₀ is today’s.
k | Speed of return, k | How quickly the rate returns to its long-run level.
\alpha | Speed of return or constant, α | See the text next to the formula.
P | Real probability, P | How likely things really are.
Q | Pricing probability, Q | The probabilities with which prices are averages.
m | Medium-term factor, m | The rate towards which the short rate is pulled.
l | Long-term factor, l | The rate towards which the medium-term factor is pulled.
\mu | Long-run mean, μ | The rate towards which the long-term factor is pulled.
\theta | Long-run level, θ | The rate towards which the short rate is pulled.
R | R-squared, R² | The part of the variation which the regression explains.
F | Face value, F | Of the bond; hedge: of the bond used for the hedge.
D | Duration, D | How strongly the price reacts to the yield.
C | Convexity, C | The curvature of the price.
E | Expected value, E[ ] | The average over all possible rates.
@ th:ts*
Y | Value of the series, Y | At the date shown.
k | Lag, k | How many periods back.
L | Lag operator, L | L·Y is the value of one period earlier.
\delta | Constant or trend, δ | δ₀ is the constant, δ₁ the growth of the trend per period.
\phi | AR coefficient, φ | How strongly an earlier value acts.
\theta | MA coefficient, θ | How strongly an earlier shock acts.
p | Number of AR lags, p | How many earlier values the model uses.
q | Number of MA lags, q | How many earlier shocks the model uses.
Q | Ljung–Box statistic, Q | Tests several autocorrelations together.
R | R-squared, R² | The part of the variation which the model explains.
h | Horizon, h | How many periods ahead.
\gamma | Coefficient or weight, γ | See the text next to the formula.
H | Hypothesis, H | H₀ is the null hypothesis.
X | Other series, X | The one with which the series is compared.
b | Coefficient, b | See the text next to the formula.
a | Constant, a | Of the equation.
c | Speed of correction, c | How quickly the distance from the common trend disappears.
z | Distance from the common trend, z | In the period shown.
u | Return of the day, u | The surprise of the day shown.
m | Number of observations, m | In the window.
x | Return of the first asset, x | On the day shown.
y | Return of the second asset, y | On the day shown.
\omega | Constant, ω | Pulls the variance back to its long-run level.
\lambda | Decay factor, λ | By how much the weight falls with each day further back.
@ th:mr:measures
u | Level, u | Runs over all confidence levels.
d | Small step, d | In the integral: an infinitely small step.
c | Cash, c | A fixed amount added to the position.
\rho | Risk measure, ρ( ) | The risk of the position in the brackets.
A | Position A | The first position.
B | Position B | The second position.
M | Spectral risk measure, M | A weighted average of all quantiles.
w | Weight, w( ) | How much the loss at this level counts.
q | Quantile, q( ) | The loss at this level.
LVaR | Liquidity-adjusted VaR, LVaR | VaR plus the cost of selling.
s | Spread, s | Bid-ask spread divided by the price.
k | Confidence factor, k | How many standard deviations of the spread are added.
P | Value of the position, P | Today.
@ th:mr:mapping
d | d₁, d₂ | See the option formula: distance from the exercise price in standard deviations.
f | Value of the forward or foreign, f | As an index of r: the foreign currency.
K | Agreed price, K | The delivery price of the contract.
R | Return, R | i: of the share, M: of the market.
\alpha | Constant, α | The average return without market movement.
M | Index M: market | Marks the return of the market.
@ th:mr*
P | Portfolio or probability, P | With an event in the brackets a probability.
\delta | Sensitivity, δ | How strongly the value changes with the price.
V | Value, V | ΔV is the gain or loss.
S | Price, S | Of the underlying.
\Gamma | Gamma, Γ | How strongly delta changes with the price.
\xi | Tail index, ξ | Above 0 the tail is fat.
q | Quantile, q | The loss at the level shown.
f | Density or riskless, f | With brackets: how frequent losses of this size are; as an index the riskless rate.
p | Probability, p | Of an exceedance.
\Sigma | Covariance matrix, Σ | s: of the shocked, o: of the other factors.
s | Shocked factors or sensitivity, s | See the text next to the formula.
x | Shock, x | The change of the risk factors.
o | Index o: others | Marks the factors that are not shocked.
d | Distance, d | How unusual the scenario is, in standard deviations.
F | Distribution function, F( ) | The probability of being at most the value in the brackets.
u | Threshold or uniform value, u | See the text next to the formula.
G | Distribution of the excesses, G( ) | Above the threshold.
y | Excess, y | How far the loss lies above the threshold.
\beta | Scale or beta, β | See the text next to the formula.
N | Number of exceedances, N | How many losses lie above the limit.
k | Number of extremes, k | How many of the largest losses are used.
X | Ordered losses or first quantity, X | See the text next to the formula.
w | Weight, w | Of the observation or the asset.
\lambda | Decay or tail dependence, λ | See the text next to the formula.
r | Return, r | With a star: adjusted to the present volatility.
A | Matrix A or position A | See the text next to the formula.
LR | Likelihood ratio, LR | uc: number, cc: number and clustering of the exceedances.
uc | Label: unconditional coverage | Tests only the number of exceedances.
Z | Statistic or random quantity, Z | See the text next to the formula.
L | Loss, L | On the day shown.
I | Indicator or information ratio, I | 1 on a day with an exceedance, otherwise 0.
K | Exercise price or capital, K | See the text next to the formula.
a | Speed or amount, a | See the text next to the formula.
b | Coefficient or class, b | See the text next to the formula.
Y | Second quantity, Y | It depends on X.
C | Copula or index c | Joins the single distributions into a common one; in ES the present data.
M | Joint distribution or marginal, M | See the text next to the formula.
Q | Default probability, Q( ) | Until the time in the brackets.
U | Uniform quantity, U | The probability-transformed loss.
\nu | Degrees of freedom, ν | The smaller, the fatter the tails.
WS | Weighted sensitivity, WS | Sensitivity times risk weight.
RW | Risk weight, RW | Prescribed by the regulation.
c | Second class, c | Another risk class.
\gamma | Correlation of the classes, γ | Prescribed by the regulation.
LH | Liquidity horizon, LH | How many days it takes to get out of the position.
R | Return or reduced set, R | See the text next to the formula.
MVaR | Marginal VaR, MVaR | How much VaR grows with a small addition of the position.
W | Value of the portfolio, W | All positions together.
\omega | Weight of the manager, ω | In proportion to the skill per unit of risk.
IR | Information ratio, IR | Active return divided by active risk.
B | Manager B | The second one.
@ th:orisk* th:op* th:reg*
L | Loss or amount, L | See the text next to the formula.
X | Size of one loss, X | Random.
K | Capital or constant, K | See the text next to the formula.
x | Limit or credit quality, x | See the text next to the formula.
P | Probability, P( ) | How likely the event in the brackets is.
\lambda | Frequency, λ | The average number of losses a year.
F | Distribution function or fees, F | See the text next to the formula.
EC | Economic capital, EC | The capital needed for unexpected losses.
EL | Expected loss, EL | The average loss a year.
h | Hurdle rate, h | The return which the capital must earn at least.
CE | Common equity, CE | The shareholders’ capital.
PE | Preferred equity, PE | Capital with a fixed dividend.
AT | Label: after tax | Marks the rate after tax.
ARAROC | Adjusted RAROC, ARAROC | RAROC corrected for the systematic risk.
E | Index E: equity | Marks the shares of the bank.
M | Common factor or market, M | See the text next to the formula.
RPO | Recovery point objective, RPO | How much data may be lost at most, in hours.
RTO | Recovery time objective, RTO | How long the outage may last at most, in hours.
w | Risk weight, w | How risky the position counts.
C | Credit equivalent, C | The exposure of the contract.
V | Value of the contract, V | A loss arises only if it is positive.
a | Add-on factor, a | For the possible rise of the exposure.
NRR | Net-to-gross ratio, NRR | How much of the exposure remains after netting.
m | Multiplier, m | Set by the supervisor.
c | Index c | Marks the multiplier.
SRC | Specific risk charge, SRC | Capital for the risk of the single issuer.
R | Correlation or return, R | In the credit formula the correlation set by the regulation; with M or F the return.
Z | Own risk, Z | Of the single borrower.
MA | Maturity adjustment, MA | Longer loans need more capital.
b | Slope of the maturity adjustment, b | Larger for good borrowers.
ORC | Operational risk capital, ORC | What the bank must hold.
ILM | Internal loss multiplier, ILM | Raises or lowers the capital according to the bank’s own losses.
LC | Loss component, LC | 15 times the average yearly operational loss.
BI | Business indicator, BI | The size of the business.
ILDC | Interest, leases and dividends, ILDC | The first part of the business indicator.
SC | Services component, SC | The second part of the business indicator.
FC | Financial component, FC | The third part of the business indicator.
y | Yield, y | Δy is its change.
d | Debt ratio, d | Government debt as a percentage of output.
r | Rate, r | An interest rate or return; the small letter shows which one.
g | Growth rate, g | Of the economy.
pb | Primary balance, pb | Government revenue minus spending without interest.
z | z-value | How many standard deviations the result lies from the expected one.
p | Probability, p | Of default in the class.
@ th:lq* th:liq*
q | Position or probability of death, q | See the text next to the formula.
x | Age or amount, x | See the text next to the formula.
X | Age, X | Of the insured person.
c | Cost, c | As a percentage.
s | Relative spread, s | Bid-ask spread divided by the mid price.
\alpha | Amount or level, α | In the cost formula the value of the position; elsewhere the confidence level.
L | Leverage or liabilities, L | Assets divided by equity, or what the bank owes.
E | Equity, E | The bank’s own capital.
A | Assets, A | Everything the bank owns.
D | Debt, deposits or duration, D | See the text next to the formula.
LVaR | Liquidity-adjusted VaR, LVaR | VaR plus the cost of selling.
W | Value of the position, W | Today.
k | Confidence factor, k | How many standard deviations of the spread are added.
h | Realised return, h | Until the planned date.
TSECCF | Cumulated expected cash flows, TSECCF( ) | All expected payments until the date.
b | Date or currency basis, b | See the text next to the formula.
cf | Cash flow, cf | +: received, −: paid.
cfaR | Cash flow at risk, cfaR | How far the payments may fall below the expected ones.
P | Price, P | Of the security in the repo.
d | Number of days, d | The life of the contract.
F | Forward exchange rate, F | The star marks the fair one.
S | Spot exchange rate, S | The price for immediate delivery.
IS | Interest-sensitive, IS | The interest changes within the period.
y | Tax-free yield, y | Of the municipal bond.
t | Time or tax rate, t | In 1 − t the tax rate.
RCR | Redemption coverage ratio, RCR | Assets that can be sold quickly divided by possible redemptions.
@ th:dd* th:ethics*
E | Enterprise value, E | See the text next to the formula.
EV | Enterprise value, EV | Value of the shares plus net debt.
M | Multiple, M | Enterprise value divided by EBITDA.
SR | Sharpe ratio, SR | Excess return per unit of risk.
Z | Standard normal quantity, Z | Mean 0, standard deviation 1.
P | Probability, P( ) | How likely the event in the brackets is.
@ th:orisk:basel th:reg:sma
e | e = 2.71828… | The base of the natural logarithm; it makes the multiplier exactly 1 for a bank with average losses.
@ th:bonds:mm
P | Price, P | What is paid for the paper today.
@ th:equity:efficiency
M | Index M: market | Marks the return of the market.
@ th:port:institutions
AE | Assets divided by equity | How many times the assets exceed the own capital.
@ th:lq:liqrisk
\lambda | Confidence factor, λ | How many standard deviations of the spread are added.
@ th:lq:alm
IS Gap | Interest-sensitive gap | Assets minus liabilities whose interest changes within the period.
Gap | Gap | The difference between the two amounts.
@ th:*
\sigma | Standard deviation, σ | How strongly the quantity fluctuates; the small letter shows which quantity.
\rho | Correlation, ρ | How strongly two quantities move together, between −1 and +1.
\beta | Beta, β | How strongly the quantity reacts to the market or to the factor.
\alpha | Alpha or level, α | See the text next to the formula.
\mu | Mean, μ | The expected value of the quantity.
\varepsilon | Error, ε | The unpredictable part.
\epsilon | Error, ϵ | The unpredictable part.
\Sigma | Covariance matrix, Σ | All variances and covariances together.
\tau | Time, τ | The time that remains.
\chi | Chi-square distribution, χ² | The distribution with which the statistic is compared.
\nu | Degrees of freedom, ν | The smaller, the fatter the tails.
\Phi | Normal probability, Φ( ) | The probability that a standard normal number is below the value in the brackets.
\phi | Height of the bell curve, ϕ( ) | The density of the standard normal distribution.
N | Normal probability, N( ) | The probability that a standard normal number is below the value in the brackets.
E | Expected value, E( ) | The average over all outcomes, weighted by their probabilities.
VaR | Value at risk, VaR | The loss which is not exceeded with the given probability.
ES | Expected shortfall, ES | The average loss in the cases worse than VaR.
r | Rate, r | An interest rate or return; the small letter shows which one.
R | Return, R | The small letter shows of what.
w | Weight, w | The part of the wealth in the asset.
t | Time, t | The date or the number of the period.
T | End, T | The time to maturity in years, or the last period.
S | Price of the underlying, S | At the date shown.
K | Exercise price, K | The price fixed in the contract.
z | z-value | How many standard deviations the value lies away from the mean.
n | Number, n | How many elements or periods there are.
k | Number, k | See the text next to the formula.
i | Running number, i | Shows which element of the list is meant.
j | Running number, j | Shows which element of the list is meant.
m | Number per year, m | How often a year, or a running number.
p | Probability, p | How likely the event is.
f | Index f: riskless | Marks the riskless rate.
g | Growth rate, g | Per year.
d | Tiny change, d | An infinitely small change of what follows.
x | Value, x | See the text next to the formula.
y | Value, y | See the text next to the formula.
`);
