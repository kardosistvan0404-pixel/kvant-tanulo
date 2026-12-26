/* Közös angol szótár a felugró magyarázatokhoz (js/glossary.js használja minden angol oldalon, a helyi meghatározások után).
   names: képletben álló nevek és rövidítések; csak olyan, amelynek egyetlen szokásos jelentése van.
   syms:  általános műveleti jelek [TeX-minta, cím, magyarázat].
   terms: szakszavak a szövegben, "szó | cím (ha más) | magyarázat" soronként; a cím elhagyható. */
(function () {
  const rows = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
  const names = {}; rows(`
NPV|Net present value|All future cash flows in today’s money, minus what is paid today. Positive means that the project creates value.
IRR|Internal rate of return|The discount rate at which the net present value is zero: the yearly growth rate earned by the money while it is invested.
PV|Present value|What a later payment is worth today.
FV|Future value|What an amount of today grows to by a later date.
PMT|Regular payment|The equal amount paid in every period.
CF|Cash flow|Money received (plus) or paid (minus) in a period.
VaR|Value at risk|The loss that is not exceeded with the chosen probability over the chosen period.
CVaR|Conditional value at risk|The average loss in the cases in which value at risk is exceeded. Also called expected shortfall.
CoVaR|CoVaR|The value at risk of the whole system, or of another institution, given that this institution is in distress.
CFaR|Cash flow at risk|The shortfall of the cash flow against the plan that is not exceeded with the chosen probability.
sVaR|Stressed value at risk|Value at risk calculated with market data from a crisis period.
PD|Probability of default|How likely it is that the borrower does not pay within the period, usually a year.
LGD|Loss given default|The part of the exposure that is lost if the borrower defaults: 1 minus the recovery rate.
EAD|Exposure at default|The amount owed at the moment of default.
EL|Expected loss|The average loss: PD · LGD · EAD. It is covered by the interest margin and by provisions.
UL|Unexpected loss|How far the loss can exceed the expected loss. It is covered by capital.
RWA|Risk-weighted assets|Assets multiplied by their risk weights. The capital requirement is a percentage of this amount.
CVA|Credit valuation adjustment|The deduction from the value of a derivative because the counterparty may default.
DVA|Debit valuation adjustment|The addition to the value of a derivative because the bank itself may default.
FVA|Funding valuation adjustment|The correction for the cost of funding the hedge of an uncollateralised derivative.
EE|Expected exposure|The average positive value of the contract at a future date: what would be lost on average if the counterparty defaulted then.
EPE|Expected positive exposure|The average of the expected exposure over time.
PFE|Potential future exposure|The exposure at a future date that is not exceeded with a high probability, for example 95%.
WCDR|Worst case default rate|The default rate of a large portfolio in a very bad year, in the Basel formula with a probability of 99.9%.
EDF|Expected default frequency|The probability of default derived from the distance to default and past data.
Var|Variance|The average squared distance from the mean. Its square root is the standard deviation.
var|Variance|The average squared distance from the mean. Its square root is the standard deviation.
Cov|Covariance|Measures whether two quantities move together: positive if they typically rise together.
cov|Covariance|Measures whether two quantities move together: positive if they typically rise together.
Corr|Correlation|The covariance divided by the two standard deviations: a number between −1 and +1.
corr|Correlation|The covariance divided by the two standard deviations: a number between −1 and +1.
SE|Standard error|The typical error of an estimate caused by the randomness of the sample.
se|Standard error|The typical error of an estimate caused by the randomness of the sample.
sd|Standard deviation|The typical distance of the values from their mean.
stdev|Standard deviation|The typical distance of the values from their mean.
RSS|Residual sum of squares|The sum of the squared errors of the model: what it does not explain.
SSE|Sum of squared errors|The sum of the squared differences between the actual and the fitted values: what the model does not explain.
SST|Total sum of squares|The sum of the squared distances of the actual values from their mean: everything there is to explain.
TSS|Total sum of squares|The sum of the squared distances of the actual values from their mean: everything there is to explain.
MSE|Mean squared error|The average of the squared errors.
RMSE|Root mean squared error|The square root of the mean squared error: the typical size of an error, in the unit of the data.
MAE|Mean absolute error|The average size of the errors, without sign.
SEE|Standard error of estimate|The typical distance of the actual values from the regression line.
AIC|Akaike information criterion|A score for comparing models: it rewards a good fit and punishes additional parameters. Smaller is better.
BIC|Bayesian information criterion|Like the AIC, but with a larger penalty for additional parameters. Smaller is better.
OLS|Ordinary least squares|The method that draws the line with the smallest sum of squared errors.
LASSO|LASSO|A regression with a penalty on the absolute size of the coefficients. It sets unimportant ones exactly to zero.
ATE|Average treatment effect|The average change caused by the treatment over everybody.
ATET|Average treatment effect on the treated|The average change caused by the treatment among those who received it.
FWER|Family-wise error rate|The probability of at least one false discovery among several tests.
SSR|Sum of squares|A sum of squared differences in the regression; see the text for which one is meant here.
TPR|True positive rate|The share of the real positives that the model finds.
FPR|False positive rate|The share of the negatives that the model wrongly marks as positive.
plim|Probability limit|The value which the estimate approaches as the sample becomes larger and larger.
sign|Sign|Plus one for positive numbers, minus one for negative ones.
sgn|Sign|Plus one for positive numbers, minus one for negative ones.
tr|Trace|The sum of the diagonal elements of a matrix.
rank|Rank|The number of independent rows of a matrix.
ROE|Return on equity|Net income divided by shareholders’ equity.
ROA|Return on assets|Net income divided by total assets.
ROIC|Return on invested capital|After-tax operating profit divided by the invested capital.
WACC|Weighted average cost of capital|The average return required by lenders and shareholders, weighted by market values.
EPS|Earnings per share|Net income available to common shareholders divided by the number of shares.
EBIT|Earnings before interest and taxes|Operating profit.
EBITDA|EBITDA|Earnings before interest, taxes, depreciation and amortisation.
EBT|Earnings before taxes|Profit after interest, before taxes.
NOPAT|Net operating profit after taxes|Operating profit after taxes, as if the company had no debt.
COGS|Cost of goods sold|What it cost to make or buy the goods that were sold.
SGA|Selling, general and administrative expenses|The running costs of sales and administration.
CFO|Cash flow from operations|The cash produced by the ordinary business.
CFI|Cash flow from investing|Cash paid for and received from long-term assets.
CFF|Cash flow from financing|Cash exchanged with lenders and shareholders.
FCFF|Free cash flow to the firm|Cash left for all providers of capital after investments.
FCFE|Free cash flow to equity|Cash left for the shareholders after investments and payments to lenders.
FCF|Free cash flow|Cash left after the necessary investments.
DPS|Dividends per share|The dividend paid on one share.
BVPS|Book value per share|Shareholders’ equity divided by the number of shares.
DOL|Degree of operating leverage|By how many percent the operating profit changes if sales change by one percent.
DFL|Degree of financial leverage|By how many percent the net income changes if the operating profit changes by one percent.
DTL|Degree of total leverage|By how many percent the net income changes if sales change by one percent.
ERP|Equity risk premium|The return expected from shares above the riskless rate.
CRP|Country risk premium|The additional return required for investing in a riskier country.
SMB|Size factor (small minus big)|The return of small companies minus the return of large ones.
HML|Value factor (high minus low)|The return of cheap companies (high book-to-market) minus that of expensive ones.
CPI|Consumer price index|The price of a typical basket of consumer goods, as an index.
GDP|Gross domestic product|The value of all final goods and services produced in a country in a period.
YTM|Yield to maturity|The one interest rate at which all payments of a bond are together worth its price.
ModDur|Modified duration|By how many percent the price falls if the yield rises by one percentage point.
MacDur|Macaulay duration|The average time until the payments arrive, weighted by their present values.
EffDur|Effective duration|The interest rate sensitivity measured by moving the whole curve up and down and repricing.
AnnDur|Modified duration|By how many percent the price falls if the yield rises by one percentage point.
BPV|Basis point value|The change in price for a yield change of 0.01 percentage point.
PVBP|Price value of a basis point|The change in price for a yield change of 0.01 percentage point.
DV01|DV01|The change in value for a rate change of 0.01 percentage point.
MDuration|Money duration|Modified duration times the full price: the change in money terms.
IRS|Interest rate swap|An agreement to exchange fixed for floating interest payments.
CDS|Credit default swap|Insurance against the default of a borrower, paid by a regular premium.
FX|Foreign exchange|The exchange rate, or what depends on it.
AUM|Assets under management|The money which the manager looks after.
NAV|Net asset value|The assets of the fund minus its debts, often per share.
HWM|High-water mark|The highest value so far. A performance fee is due only on gains above it.
DPI|Distributions to paid-in capital|What investors have received so far, divided by what they have paid in.
RVPI|Residual value to paid-in capital|What is still in the fund, divided by what investors have paid in.
TVPI|Total value to paid-in capital|What has been received plus what is still in the fund, divided by what has been paid in.
MOIC|Multiple of invested capital|How many times the invested money has come back or is still there.
PME|Public market equivalent|Compares a private fund with putting the same money, on the same dates, into a stock index.
NOI|Net operating income|Rents minus the running costs of the property, before interest and taxes.
LTV|Loan to value|The loan divided by the value of the property.
DSCR|Debt service coverage ratio|Net operating income divided by interest and repayment.
FFO|Funds from operations|Net income of a REIT with depreciation added back and gains on sales removed.
AFFO|Adjusted funds from operations|Funds from operations minus the regular maintenance investments.
LCR|Liquidity coverage ratio|Liquid assets divided by the net outflows of 30 days of stress. At least 100%.
NSFR|Net stable funding ratio|Available stable funding divided by required stable funding. At least 100%.
HQLA|High-quality liquid assets|Assets which can be sold quickly even in a crisis, such as cash and government bonds.
ASF|Available stable funding|Funding that is expected to stay with the bank for at least a year.
RSF|Required stable funding|The part of the assets that needs stable funding, because it cannot be sold quickly.
RAROC|Risk-adjusted return on capital|Profit after expected losses, divided by the economic capital.
EVA|Economic value added|Profit after the cost of all capital, including that of the shareholders.
SCR|Solvency capital requirement|The capital which an insurer needs to survive a year with a probability of 99.5%.
MCR|Minimum capital requirement|The lower limit of an insurer’s capital, below which it loses its licence.
bp|Basis point|One hundredth of a percentage point: 0.01%.
bps|Basis points|Hundredths of a percentage point: 0.01%.
HUF|Hungarian forint|The currency of Hungary.
Ft|Hungarian forint|The currency of Hungary.
EUR|Euro|The currency of the euro area.
GBP|British pound|The currency of the United Kingdom.
USD|US dollar|The currency of the United States.
JPY|Japanese yen|The currency of Japan.
CHF|Swiss franc|The currency of Switzerland.
`).forEach(([k, t, d]) => { names[k] = [t, d]; });

  const syms = [
    [String.raw`\ln`, 'Natural logarithm, ln', 'The opposite of e to a power: ln(e^x) = x. It turns multiplication into addition.'],
    [String.raw`\log`, 'Logarithm', 'The power to which the base must be raised to get the number.'],
    [String.raw`\exp`, 'exp', 'e to the power of the expression in the brackets, with e = 2.71828….'],
    [String.raw`\max`, 'max', 'The largest of the values in the brackets.'], [String.raw`\min`, 'min', 'The smallest of the values in the brackets.'],
    [String.raw`\sup`, 'sup', 'The largest value, or the smallest upper limit if there is no largest one.'], [String.raw`\inf`, 'inf', 'The smallest value, or the largest lower limit if there is no smallest one.'],
    [String.raw`\Pr`, 'Pr: probability', 'How likely the event in the brackets is, between 0 and 1.'], [String.raw`\lim`, 'Limit', 'The value which the expression approaches.'],
    [String.raw`\sin`, 'Sine', 'The sine function; it moves between −1 and +1.'], [String.raw`\cos`, 'Cosine', 'The cosine function; it moves between −1 and +1.'], [String.raw`\tan`, 'Tangent', 'Sine divided by cosine; the slope that belongs to an angle.'],
    [String.raw`\arcsin`, 'Arcsine', 'The angle whose sine is the number in the brackets.'], [String.raw`\arctan`, 'Arctangent', 'The angle whose tangent is the number in the brackets.'],
    [String.raw`\sinh`, 'Hyperbolic sine', '(e^x − e^(−x)) / 2.'], [String.raw`\cosh`, 'Hyperbolic cosine', '(e^x + e^(−x)) / 2.'], [String.raw`\tanh`, 'Hyperbolic tangent', 'An S-shaped function between −1 and +1.'], [String.raw`\det`, 'Determinant', 'A number calculated from a square matrix; it is zero if the rows are not independent.'],
    [String.raw`\sum`, 'Sum, Σ', 'Add up the expression that follows, once for each value of the index, from the lower to the upper limit.'], [String.raw`\prod`, 'Product, Π', 'Multiply the expression that follows, once for each value of the index, from the lower to the upper limit.'],
    [String.raw`\int`, 'Integral, ∫', 'A sum over infinitely many tiny pieces, from the lower to the upper limit: an area under a curve.'], [String.raw`\infty`, 'Infinity, ∞', 'Without an end: all larger values are included.'],
    [String.raw`\partial`, 'Partial derivative, ∂', 'The speed of change if only one quantity moves and all others stay fixed.'], [String.raw`\nabla`, 'Gradient, ∇', 'The list of all partial derivatives: the direction of the steepest rise.'],
    [String.raw`\arg`, 'arg', 'Not the value itself, but the place at which it is reached.'],
  ];
  // általános jelentés, ha a fejezet mást nem mond: a hatványozott e és a változás jele
  const soft = { e: ['e = 2.71828…', 'The base of continuous growth. A sum of 1 grows to e^r in a year at the rate r, if interest is added at every instant.'], Delta: ['Change, Δ', 'The new value minus the old value of the quantity that follows.'], pi: ['π = 3.14159…', 'The number known from the circle.'],
    N: ['Normal probability, N( )', 'The probability that a standard normal number is below the value in the brackets. N(0) = 0.5.'], E: ['Expected value, E( )', 'The average over all possible outcomes, each weighted by its probability.'],
    r: ['Rate per period', 'The interest rate, return or discount rate of one period. 1 plus the rate is the growth factor.'], n: ['Number of observations, n', 'The size of the sample. The error falls with its square root.'], per: ['Number of periods', 'How many periods the growth or the discounting lasts.'] };
  // szavak alsó vagy felső indexben
  const labels = {}; rows(`
conv|from the convertible securities
opt|from the options, or optimal
pref|of the preferred shares
new|the new value
old|the old value
est|estimated
true|the true value
before|before the payment
after|after the payment
close|closing price
offer|offer price
local|in local currency
price|price currency
base|base currency
fix|fixed
fixed|fixed
float|floating
fund|funding
inv|investing
bid|the price at which the dealer buys
ask|the price at which the dealer sells
real|after deducting inflation
nom|nominal
max|largest
min|smallest
equity|of the shares
bond|of the bonds
debt|of the debt
re|real
hedged|hedged
target|target value
total|total
mkt|market
market|market
port|portfolio
bench|benchmark
call|of the call
put|of the put
short|of the short position
long|of the long position
low|lower
high|higher
up|upwards
down|downwards
up/down|upwards or downwards
small|small
large|large
avg|average
eff|effective
def|default
sys|systematic
res|residual
tot|total
net|net
gross|gross
start|at the start
end|at the end
crit|critical value
obs|observed
exp|expected
act|actual
MVP|of the minimum-variance portfolio
INF|of inflation
GDP|of economic growth
index|of the index
BSM|by the Black–Scholes–Merton formula
FIFO|first in, first out
LIFO|last in, first out
default|in default
in|in
out|out
ex|excluding
adj|adjusted
ann|annualised
day|per day
year|per year
`).forEach(([k, d]) => { labels[k] = d; });
  const terms = rows(`
absolute return|An investment goal: a positive return in every market, instead of beating an index.
accrued interest|The part of the next coupon that already belongs to the seller of a bond, because time has passed since the last payment.
active return|The return of the portfolio minus the return of its benchmark.
active risk|The standard deviation of the active return. Also called tracking error.
adverse selection|The worse risks are the ones most eager to sign, because one side knows more than the other.
agency problem|The person who decides is not the person who bears the consequences, for example manager and owner.
alternative hypothesis|What one accepts if the data contradict the null hypothesis.
amortising|The loan is repaid in parts during its life, not all at the end.
American option|An option that can be exercised on any day until expiration.
arbitrage|A gain without risk and without own money. Because everybody would take it, it disappears quickly.
arbitrage-free|Prices are such that nobody can gain without risk and without own money.
asset allocation|The division of wealth between large groups such as shares, bonds and cash.
asymmetric information|One side of a deal knows more than the other.
autocorrelation|The correlation of a series with its own earlier values.
backtest|Trying out a rule or a risk model on past data.
backtesting|Comparing the forecasts of a risk model with what really happened.
backwardation|The futures price is below the spot price, or later futures are cheaper than earlier ones.
balance sheet|The list of what a company owns and owes on one day.
basis point|One hundredth of a percentage point: 0.01%.
basis risk|The hedge and the hedged position do not move exactly together.
bear market|A longer period of falling prices.
benchmark|The yardstick with which a portfolio is compared, usually an index.
bid–ask spread|The difference between the price at which one can buy and the price at which one can sell immediately.
binomial tree|A model in which the price can move to only two values in each step.
book value|The value according to the balance sheet, not the market price.
bootstrapping|Calculating step by step, using each result for the next one. In statistics: drawing new samples from the sample itself.
bull market|A longer period of rising prices.
business cycle|The alternation of expansion and recession in the economy.
call option|The right, but not the obligation, to buy something at a price fixed today.
callable bond|A bond which the issuer may repay early. Good for the issuer, bad for the holder.
cap rate|Capitalisation rate|Yearly net operating income divided by the value of the property.
capital call|The request of a private fund to pay in part of the promised money.
capital expenditure|Money spent on long-term assets such as machines and buildings.
capital structure|The mixture of debt and equity with which a company is financed.
carried interest|The share of the profit that goes to the manager of a private fund, often 20%.
cash flow|Money received or paid, in contrast to profit on paper.
cash settlement|At the end only the difference in value is paid; nothing is delivered.
central counterparty|An institution that steps between buyer and seller, so that neither depends on the other.
clean price|The price of a bond without accrued interest: the price that is quoted.
clearing house|An institution that steps between buyer and seller and guarantees both sides.
clawback|The manager of a private fund must give back carried interest if later results are worse.
collateral|Assets given as security. The lender keeps them if the borrower does not pay.
common stock|Ordinary shares, with voting rights and a claim on whatever is left after all others are paid.
confidence interval|A range that contains the true value in, for example, 95 of 100 samples.
confidence level|How often the statement is true: for example in 95 of 100 cases.
contango|The futures price is above the spot price, or later futures are dearer than earlier ones.
convenience yield|The advantage of having the physical commodity at hand instead of only a contract.
conversion ratio|The number of shares received for one convertible bond.
convertible bond|A bond which the holder may exchange for shares.
convexity|The curvature of the relation between price and yield. It makes gains larger and losses smaller than duration alone says.
copula|A function that joins single distributions into a joint one: it describes only the dependence.
correlation|How strongly two quantities move together, between −1 and +1.
cost of capital|The return which lenders and shareholders require.
cost of equity|The return which shareholders require.
counterparty risk|The danger that the other side of a contract does not perform.
counterparty|The other side of a contract.
coupon rate|The yearly interest of a bond as a percentage of its face value.
covariance|Measures whether two quantities move together. Divided by the two standard deviations it gives the correlation.
covenant|A promise of the borrower in the loan contract, for example to keep debt below a limit.
credit default swap|Insurance against the default of a borrower, paid by a regular premium.
credit rating|A grade for the ability of a borrower to pay, from AAA down to D.
credit risk|The danger that a borrower does not pay in full and on time.
credit spread|The additional yield of a risky bond above a safe one.
critical value|The limit which the test statistic must exceed for the null hypothesis to be rejected.
current ratio|Current assets divided by current liabilities.
default|The borrower fails to pay as agreed.
degrees of freedom|The number of values that can still vary freely after the parameters have been estimated.
depreciation|The cost of a long-term asset, spread over the years of its use. No cash is paid.
derivative|A contract whose value depends on the price of something else. In mathematics: the speed of change.
dirty price|The price that is actually paid for a bond: clean price plus accrued interest.
discount factor|What 1 paid later is worth today.
discount rate|The interest rate with which later payments are converted into today’s money.
diversification|Spreading wealth over many assets that do not move together exactly, which lowers the risk.
dividend yield|The dividends of a year as a percentage of the price.
drawdown|The loss from the highest value so far. In private funds: paying in promised money.
due diligence|The careful examination before an investment.
duration|By how many percent the price of a bond falls if yields rise by one percentage point; also the average time until the payments arrive.
economic capital|The capital needed to survive very bad years, by the bank’s own calculation.
economic profit|Profit after deducting the cost of all capital, including that of the shareholders.
efficient frontier|The portfolios with the highest expected return for each level of risk.
efficient market|Prices contain all available information, so nobody can beat the market systematically.
enterprise value|The value of the whole business: shares plus debt minus cash.
equity risk premium|The return expected from shares above the riskless rate.
European option|An option that can be exercised only on the last day.
excess kurtosis|Kurtosis minus 3. Positive: extreme values are more frequent than in the normal distribution.
excess return|The return above the riskless rate or above a benchmark.
exercise price|The price fixed in an option contract, at which the holder may buy or sell.
expected loss|The average loss, covered by the interest margin and provisions.
expected return|The return one earns on average.
expected shortfall|The average loss in the cases in which value at risk is exceeded.
expected value|The average over all possible outcomes, each weighted by its probability.
exposure at default|The amount owed at the moment of default.
face value|The amount on which the interest is calculated and which is repaid at the end.
fair value|The price at which knowledgeable, willing parties would trade.
fat tails|Extreme values happen more often than in the normal distribution.
fiduciary duty|The duty to act in the interest of the client, not in one’s own.
financial leverage|Using debt, which makes gains and losses of the owners larger.
fiscal policy|The spending and taxing decisions of the government.
fixed income|Investments with agreed payments: bonds, loans, money market papers.
floating rate|An interest rate that is reset regularly to the market level.
forward contract|An agreement to buy or sell later at a price fixed today, directly between two parties.
forward price|The price agreed today for a later delivery.
forward rate|The interest rate agreed today for a loan that starts later.
free cash flow|Cash left after the necessary investments.
futures contract|A standardised agreement on an exchange to buy or sell later at a price fixed today, with daily settlement.
futures price|The price agreed today on an exchange for a later delivery.
general partner|The manager of a private fund, who decides and is fully liable.
goodwill|The part of the purchase price of a company above the fair value of its separate assets.
haircut|The percentage deducted from the value of collateral as a safety margin.
hedge fund|A lightly regulated fund for qualified investors that may borrow, sell short and use derivatives.
hedge ratio|How many units of the hedging instrument are needed for one unit of the position.
hedging|Holding a second position whose gains and losses cancel those of the first.
heteroskedasticity|The size of the errors is not the same everywhere, for example larger for larger values.
high-water mark|The highest value so far. A performance fee is due only on gains above it.
high-yield|Bonds with a rating below investment grade: more interest, more risk.
historical simulation|Applying the price changes of past days to today’s portfolio, one by one.
hurdle rate|The minimum return before the manager receives a performance fee.
illiquid|Hard to sell quickly without lowering the price.
implied volatility|The volatility that must be entered in the option formula to get the market price.
in the money|Exercising the option now would bring a gain.
income statement|The list of revenues and costs of a period, ending with the profit.
inflation|The general rise of prices.
information ratio|Active return divided by active risk.
initial margin|The security deposit paid when a futures position is opened.
initial public offering|The first sale of a company’s shares to the public.
interest rate risk|The danger that the value changes because interest rates change.
interest rate swap|An agreement to exchange fixed for floating interest payments.
intrinsic value|The value according to one’s own analysis; for options, the gain from exercising now.
investment grade|Ratings from AAA down to BBB−: default is unlikely.
kurtosis|Measures how heavy the tails are. The normal distribution has 3.
law of one price|Two things with the same payments must cost the same.
leverage|Using borrowed money, which makes gains and losses larger.
leverage ratio|Shows how large the assets or debts are compared with the equity.
leveraged buyout|The purchase of a company mostly with borrowed money.
limited partner|An investor in a private fund who can lose only the money promised.
linear regression|Fitting a straight line that explains one quantity by others.
liquidity risk|The danger of not being able to pay, or not being able to sell without a large discount.
lock-up|The period in which investors cannot take their money out of a fund.
log return|The logarithm of the new price divided by the old one. Log returns of several periods can be added.
lognormal|The logarithm of the quantity is normally distributed, so it can never be negative.
long position|One owns the asset or has agreed to buy it: gains when the price rises.
loss given default|The part of the exposure that is lost if the borrower defaults.
maintenance margin|The lower limit of the margin account. Below it a margin call follows.
management fee|The regular fee for managing the money, a percentage of the assets.
margin call|The demand to pay additional money into the margin account.
mark-to-market|Valuing at today’s market price.
market capitalisation|Share price times number of shares.
market maker|A dealer who is always ready to buy and to sell at quoted prices.
market risk|The danger of losses from price changes in the market.
market risk premium|The expected return of the market above the riskless rate.
maturity|The day on which a bond or loan is repaid, or the time until then.
mean reversion|After large deviations the value tends to return to its average.
mean-reverting|After large deviations the value tends to return to its average.
median|The middle value: half of the values are smaller, half larger.
modified duration|By how many percent the price falls if the yield rises by one percentage point.
momentum|What has risen lately tends to go on rising for a while.
monetary policy|The decisions of the central bank on interest rates and the quantity of money.
Monte Carlo|Letting a computer draw thousands of random futures and evaluating them all.
moral hazard|Someone takes more risk, because others bear the consequences.
mortgage-backed security|A security paid from the interest and repayments of many mortgages.
multicollinearity|The explaining variables move so closely together that their separate effects cannot be told apart.
mutual fund|A fund open to everybody, which buys and sells its shares at net asset value.
net asset value|The assets of a fund minus its debts, often per share.
net income|The profit after all costs, interest and taxes.
net present value|All future cash flows in today’s money, minus what is paid today.
netting|Claims in both directions are set against each other; only the difference counts.
no-arbitrage|The condition that nobody can gain without risk and without own money.
normal distribution|The bell curve: values near the mean are frequent, values far away are rare, both sides alike.
notional|The amount on which payments are calculated, but which is not itself exchanged.
null hypothesis|The statement that is tested; it is kept until the data clearly contradict it.
open interest|The number of futures or option contracts that exist at the moment.
operational risk|Losses from failed processes, people, systems or outside events.
opportunity cost|What one gives up by not choosing the best alternative.
option premium|The price of the option, paid at the start.
out of the money|Exercising the option now would bring nothing.
out-of-sample|Tested on data which were not used for building the model.
overfitting|The model has learned the noise of the sample, so it fails with new data.
over-the-counter|Agreed directly between two parties, not on an exchange.
p-value|How likely a result at least this extreme would be if the null hypothesis were true. Small values speak against it.
par value|The amount on which the interest is calculated and which is repaid at the end.
payout ratio|The part of the profit that is paid out as dividends.
performance fee|A share of the gains which the manager keeps.
preferred stock|Shares with a fixed dividend that is paid before the ordinary dividend, usually without votes.
prepayment risk|Borrowers repay early, typically when rates have fallen and the money can be reinvested only at less.
present value|What later payments are worth today.
price-to-earnings|Share price divided by earnings per share.
primary market|Where new securities are sold for the first time.
prime broker|The bank that lends money and securities to hedge funds and settles their trades.
private equity|Investments in companies that are not listed on an exchange.
probability of default|How likely it is that the borrower does not pay within the period.
put option|The right, but not the obligation, to sell something at a price fixed today.
putable bond|A bond which the holder may give back early. Good for the holder.
put–call parity|A call plus the money for the exercise price is worth the same as a put plus the share.
random walk|Each step is random and independent of the earlier ones.
real estate|Land and buildings.
real option|The possibility to change a project later: to wait, expand or stop.
real rate|The interest rate after deducting inflation.
recovery rate|The part of the claim that is still paid after a default.
regression|Explaining one quantity by others with a fitted line or function.
regulatory capital|The capital which the rules demand, in contrast to the bank’s own calculation.
reinvestment risk|Payments received can be reinvested only at lower rates than hoped.
repo|Repurchase agreement|Selling a security and agreeing to buy it back shortly afterwards at a slightly higher price: a secured loan.
required return|The return an investor demands for the risk of the investment.
residual|What the model does not explain: the actual value minus the fitted value.
risk appetite|How much risk an institution is willing to take to reach its goals.
risk aversion|How much an investor dislikes risk: the additional return needed to accept it.
risk budget|The division of the allowed total risk between positions or managers.
risk factor|A quantity whose changes move the value of the portfolio, such as a rate or a price.
risk premium|The additional expected return for bearing risk.
risk-free rate|The interest on a loan that is certain to be repaid.
risk-neutral|Calculated as if every asset grew on average at the riskless rate. Right for pricing, not a forecast.
risk-weighted assets|Assets multiplied by their risk weights; the capital requirement is a percentage of them.
riskless rate|The interest on a loan that is certain to be repaid.
roll yield|The gain or loss from replacing an expiring futures by a later one.
scenario analysis|Calculating the result for a few complete pictures of the future.
secondary market|Where existing securities are traded between investors.
securitisation|Many loans are pooled, and securities paid from their payments are sold.
Sharpe ratio|Excess return divided by the standard deviation: return per unit of total risk.
short position|One has sold something borrowed, or has agreed to sell: gains when the price falls.
short selling|Selling a borrowed asset in order to buy it back later, hopefully for less.
significance level|The probability with which one is willing to reject a true null hypothesis, often 5%.
skewness|Measures whether the distribution has a longer tail on the left (negative) or on the right (positive).
special purpose vehicle|A separate company founded only to hold certain assets, so that they are safe from the bankruptcy of the seller.
spot price|The price for immediate delivery.
spot rate|The yield of a single payment at a given date: the rate of a zero-coupon bond.
standard deviation|The typical distance of the values from their mean.
standard error|The typical error of an estimate caused by the randomness of the sample.
standard normal|The bell curve with mean 0 and standard deviation 1.
stationary|Mean, variance and dependence stay the same over time.
stop-loss|A rule to close the position when the loss reaches a limit.
stress test|Calculating what would happen in an extreme but plausible crisis.
strike price|The price fixed in an option contract, at which the holder may buy or sell.
subordinated debt|Debt that is repaid only after the senior creditors.
survivorship bias|Only the successful ones are still in the data, so the past looks better than it was.
swap rate|The fixed rate at which a swap is worth nothing at the start.
systematic risk|Risk that affects the whole market and cannot be diversified away.
systemic risk|The danger that the failure of one institution pulls down the whole system.
t-statistic|The estimate divided by its standard error: how many standard errors it lies away from zero.
tail risk|The danger of rare but very large losses.
term structure|Interest rates (or volatilities) for all maturities at one moment.
time value|The part of the option price above the gain from immediate exercise: the price of what may still happen.
time value of money|Money today is worth more than the same amount later, because it can earn interest.
tracking error|The standard deviation of the return difference from the benchmark.
tranche|A slice of a securitisation with its own rank: the lower ones bear the losses first.
transaction costs|Everything a trade costs: fees, bid–ask spread, price impact.
Type I error|Rejecting a null hypothesis that is true: a false alarm.
Type II error|Keeping a null hypothesis that is false: a missed discovery.
underwriter|The bank that organises an issue and often guarantees its sale.
unexpected loss|How far the loss can exceed the average loss. It is covered by capital.
unit root|Shocks never fade away, as in a random walk; the series has no fixed mean.
unlevered|Without debt.
unsystematic risk|Risk of a single company, which disappears in a large portfolio.
value at risk|The loss that is not exceeded with the chosen probability over the chosen period.
variance|The average squared distance from the mean. Its square root is the standard deviation.
variation margin|The daily payment that settles the gains and losses of a derivative.
venture capital|Money for young companies with high risk and high potential.
volatility|The typical size of price movements: the standard deviation of the returns.
volatility clustering|Turbulent days follow turbulent days, quiet days follow quiet days.
volatility smile|Options with different exercise prices have different implied volatilities.
vintage year|The year in which a private fund makes its first investment.
white noise|A series of independent random values around zero, without any pattern.
working capital|Current assets minus current liabilities: the money tied up in the daily business.
write-down|Lowering the value in the books because the asset is worth less.
yield curve|The yields of bonds of the same quality, drawn against their maturity.
yield spread|The difference between two yields.
yield to maturity|The one interest rate at which all payments of a bond are together worth its price.
zero-coupon bond|A bond with a single payment at the end; the interest is hidden in the lower price.
`).map(r => r.length === 2 ? [r[0], r[0][0].toUpperCase() + r[0].slice(1), r[1]] : r).sort((a, b) => b[0].length - a[0].length);
  // fejezetenkénti további képletjelek: js/syms/<csoport>.js; "@ fejezet fejezet" után soronként "jel | név | magyarázat"
  KT.symTable = {};
  KT.symbols = src => { let ids = []; src.trim().split('\n').forEach(l => { if (!l.trim()) return; if (l[0] === '@') { ids = l.slice(1).trim().split(/\s+/); return; } const [t, n, d] = l.split(' | ').map(x => x.trim()); ids.forEach(id => (KT.symTable[id] = KT.symTable[id] || []).push([t, n, d || ''])); }); };
  const got = {}, GROUP = [[/^cfa/, 'cfa'], [/^caia/, 'caia'], [/^frm/, 'frm'], [/./, 'uni']];
  KT.loadSyms = id => { const f = GROUP.find(g => g[0].test(id))[1]; return got[f] || (got[f] = new Promise(r => { const s = document.createElement('script'); s.src = `js/syms/${f}.js`; s.onload = s.onerror = r; document.body.appendChild(s); })); };
  KT.dict = { labels, names, syms, soft, terms };
})();
