/* Portfóliókezelés: portfólióelmélet, CAPM, faktorok, allokáció, aktív kezelés, indexkövetés, kötvényportfóliók, kereskedés, teljesítménymérés. */
KT.theory('port', {
  sym: [
    ['\\sigma_p', 'Portfolio risk', 'Standard deviation of the portfolio return.'],
    ['\\sigma_M', 'Market risk', 'Standard deviation of the market return.'],
    ['\\beta_i', 'Beta', 'Sensitivity of an investment to the market.'],
    ['R_f', 'Risk-free rate', 'Return without risk.'],
    ['R_M', 'Market return', 'Return of the market portfolio.'],
    ['IR', 'Information ratio', 'Active return divided by active risk.'],
    ['IC', 'Information coefficient', 'Correlation between forecasts and results: the skill of the forecaster.'],
    ['BR', 'Breadth', 'Number of independent decisions per year.'],
    ['TC', 'Transfer coefficient', 'How fully forecasts can be turned into positions, between 0 and 1.'],
  ],
  mods: {
    mpt: {
      t: 'Portfolio theory from the ground up', d: 'risk aversion, utility, two and many assets, efficient frontier, capital allocation line, separation theorem',
      x: String.raw`
## What do investors want?
Return, and no risk. **Risk-averse** investors demand compensation, **risk-neutral** ones look only at the mean, **risk-seeking** ones even pay for risk (lottery). A simple description:
$$U=E(R)-\tfrac12A\sigma^2$$
$A$ measures aversion. $U$ is the **certainty equivalent**: the safe return that is just as good. Expected return 9%, volatility 20%, $A=3$: $0.09-0.5\cdot3\cdot0.04=3\%$. If the safe rate is 4%, this person prefers the deposit; with $A=2$ (5%) the risky portfolio.
**Indifference curves**: all combinations of equal utility; steeper for the more cautious.

## Two assets
$$E(R_p)=w_1E(R_1)+w_2E(R_2)$$
$$\sigma_p^2=w_1^2\sigma_1^2+w_2^2\sigma_2^2+2w_1w_2\rho\sigma_1\sigma_2$$
The mean is a simple average, risk is not: this is the only free lunch in finance.
| $\rho$ | $\sigma_p$ with half each of 20% and 10% |
|---|---|
| 1 | 15.0% |
| 0.3 | 12.4% |
| 0 | 11.2% |
| −1 | 5.0% (and zero with weights $\frac13,\frac23$) |

**Minimum-variance weight:**
$$w_1=\frac{\sigma_2^2-\rho\sigma_1\sigma_2}{\sigma_1^2+\sigma_2^2-2\rho\sigma_1\sigma_2}$$
With $\rho=0.3$: $\frac{0.01-0.006}{0.05-0.012}=10.5\%$. The riskier asset *reduces* risk in a small dose.

## Many assets
With $N$ equal weights:
$$\sigma_p^2=\frac{\overline{\sigma^2}}{N}+\frac{N-1}{N}\,\overline{Cov}$$
The first part disappears: **specific risk**. The second remains: **systematic risk**. Volatility 30%, average correlation 0.3: 1 share 30%, 10 shares 18.2%, 30 shares 17.1%, infinitely many 16.4%.

## Efficient frontier
Minimum-variance frontier :: Lowest risk for every return.
Global minimum-variance portfolio :: Its leftmost point.
Efficient frontier :: The part above it. Below, there is always something better with the same risk.

## With a risk-free asset
Mixing it with risky portfolio $P$ gives a straight line, the **capital allocation line**:
$$E(R)=R_f+\frac{E(R_P)-R_f}{\sigma_P}\,\sigma$$
The slope is the **Sharpe ratio**. The best line touches the frontier: **tangency portfolio**. All rational investors with the same expectations hold *the same* risky portfolio, and choose only how much of it: **separation theorem**.
$$w^*=\frac{E(R_P)-R_f}{A\,\sigma_P^2}$$
!! Example
$E(R_P)=9\%$, $R_f=3\%$, $\sigma_P=16\%$, $A=4$: $w^*=\frac{0.06}{4\cdot0.0256}=58.6\%$. Return 6.5%, risk 9.4%. With $A=2$: 117%, i.e. with 17% borrowed.
!!
If borrowing costs more than lending yields, the line has a kink at $P$.

## Assumptions and limits
One period, only mean and variance, known inputs. In reality inputs are estimated, correlations rise in crises, and returns have fat tails. That is why the optimised portfolio in the textbook and the good portfolio in practice differ.
` },
    capm: {
      t: 'CAPM: the price of market risk', d: 'capital market line, beta, security market line, derivation, uses, performance measures, criticism',
      x: String.raw`
If everybody holds the same tangency portfolio, it must be the whole market. From this follows a complete theory of required returns.

## Capital market line (CML)
$$E(R_p)=R_f+\frac{E(R_M)-R_f}{\sigma_M}\,\sigma_p$$
Applies only to *efficient* portfolios (mix of market and safe asset). Risk is measured by total volatility.

## Beta
$$\beta_i=\frac{Cov(R_i,R_M)}{\sigma_M^2}=\rho_{iM}\frac{\sigma_i}{\sigma_M}$$
How much does an investment contribute to the risk of the market portfolio? Total risk: $\sigma_i^2=\beta_i^2\sigma_M^2+\sigma_e^2$; only the first part is rewarded, since the second can be diversified away without cost.
!! Example
$\sigma_i=30\%$, $\sigma_M=16\%$, $\rho=0.6$: $\beta=1.125$. Systematic variance $1.125^2\cdot0.0256=0.0324$ of $0.09$: 36% ($=\rho^2$). The other 64% earns nothing.
!!

## Security market line (SML)
$$E(R_i)=R_f+\beta_i\left[E(R_M)-R_f\right]$$
++ Why?
Increase the weight of share $i$ slightly, financed with the safe asset. Return rises by $E(R_i)-R_f$, variance by $2Cov(R_i,R_M)$. At the optimum the ratio of the two must be equal for all shares and for the market as a whole: $\frac{E(R_i)-R_f}{Cov(R_i,R_M)}=\frac{E(R_M)-R_f}{\sigma_M^2}$. Rearranged: the SML.
++
Applies to *every* asset. Above the line: undervalued (expected return higher than required).
Example: $R_f=3\%$, premium 5%, $\beta=1.125$: required 8.6%. Own forecast 10%: buy.

| | CML | SML |
|---|---|---|
| Horizontal axis | $\sigma$ | $\beta$ |
| Applies to | efficient portfolios | everything |
| Slope | Sharpe ratio of the market | market premium |

## Uses
Cost of equity; valuation; choice of securities; assessment of performance:
$$\text{Sharpe}=\frac{R_p-R_f}{\sigma_p},\qquad\text{Treynor}=\frac{R_p-R_f}{\beta_p},\qquad\alpha=R_p-\left[R_f+\beta_p(R_M-R_f)\right]$$
$$M^2=\left(R_p-R_f\right)\frac{\sigma_M}{\sigma_p}+R_f$$
Sharpe and M² for an entire fortune, Treynor and alpha for a part of a diversified whole.
!! Example
Fund: 12%, $\sigma$ 20%, $\beta$ 1.1; market 9%, 15%; $R_f$ 3%.
Sharpe 0.45 (market 0.40); Treynor 8.18 (6.0); alpha $12-9.6=2.4\%$; $M^2=9\cdot0.75+3=9.75\%$, 0.75 points above the market.
!!

## Assumptions
Risk-averse investors with the same expectations and horizon, no costs or taxes, everything divisible and tradable, no single influence on prices, unlimited lending and borrowing. **Extensions:** *zero-beta* (without a safe asset), taxes, intertemporal (Merton: several risks), consumption-based.

## Does it hold?
Average returns rise with beta, but too weakly: low-beta shares earned more, high-beta less than predicted. Beta changes over time. Size, value, momentum explain differences that beta does not. **Roll's critique:** the true market portfolio (including houses, human capital) is unobservable, so the theory can strictly not be tested. It remains the first approximation and the common language.
` },
    factors: {
      t: 'Factor models', d: 'arbitrage pricing, macro, fundamental, statistical factors, Fama–French, uses: attribution, risk, tracking portfolios',
      x: String.raw`
Shares move together because common forces act on them. A factor model separates these forces from chance.
$$R_i=a_i+b_{i1}F_1+b_{i2}F_2+\dots+\varepsilon_i$$
$b_{ik}$: **sensitivity (loading)** of the asset to factor $k$. Advantage: for 500 shares you need 124,750 covariances; with five factors only 2,500 loadings and 15 factor covariances (plus 500 specific variances).

## Three kinds
| Kind | Factor is | Loading is |
|---|---|---|
| Macroeconomic | *surprise* in growth, inflation, rates, credit spread | estimated by time-series regression |
| Fundamental | return belonging to an attribute (value, size) | standardised attribute, $\frac{\text{value}-\text{mean}}{\sigma}$ |
| Statistical | principal component without a name | estimated |
In a macro model $a_i$ is the expected return; in a fundamental one only an intercept.

## Arbitrage pricing theory (APT)
$$E(R_p)=R_f+\lambda_1\beta_{p1}+\dots+\lambda_K\beta_{pK}$$
$\lambda_k$: premium for one unit of factor $k$. Assumptions: returns follow a factor model; specific risk can be diversified away; no arbitrage remains. Fewer than for CAPM; but the theory does not say *which* factors.
!! Example: finding the premium and an arbitrage
A: $\beta=1.0$, 8%; B: $\beta=0.5$, 5.5%; C: $\beta=0.8$, 8%. From A and B: $\lambda=5\%$, $R_f=3\%$. For C, 7% would be fair; it offers 8%. Buy C, sell 60% A + 40% B ($\beta=0.8$, 7%): 1% without factor risk and without capital.
!!

## Fama, French, Carhart
$$R_i-R_f=\alpha+\beta_{MKT}MKT+\beta_{SMB}SMB+\beta_{HML}HML+\beta_{WML}WML+\varepsilon$$
SMB :: Small minus big.
HML :: High book-to-market minus low (value).
WML :: Winners minus losers (momentum).
Five factors: also profitability (RMW) and investment (CMA). Others: low volatility, quality, liquidity, term, credit, carry.
Every factor is a long-short portfolio without its own capital.
**Why does it pay?** *Risk* (value companies suffer in recessions), *behaviour* (over- and underreaction), *restrictions* (no leverage, so high beta is overbought). If it is error, it can vanish; if it is risk, it will hurt some day.

## What for?
Return attribution :: Active return = Σ (difference in loadings × factor return) + selection.
Risk attribution :: **Active risk²** = active factor risk + active specific risk.
Portfolio construction :: **Factor portfolio**: loading 1 on one factor, 0 on the others. **Tracking portfolio**: the same loadings as the benchmark, but better securities.
!! Example
Active return 2.1%. Loading on value +0.4, value earned 3%: 1.2%. On size −0.2, −1%: 0.2%. Remainder, selection 0.7%. Without a factor model the whole 2.1% would have passed as talent.
!!

## Danger
Hundreds of "factors" were found by searching ("factor zoo"). Demand: economic reason, long history, other countries, survives costs, t-value above 3. Premiums have declined after publication, and can fail for ten years.
**Multiple factors and diversification:** the capital allocation of an investor who dislikes recessions differs from that of a pension fund: accept factor risks that hurt you less than others.
` },
    process: {
      t: 'Portfolio process and investment policy', d: 'planning, execution, feedback; investment policy statement, objectives, constraints, types of investors and funds',
      x: String.raw`
"Don't put all your eggs in one basket": risk and return belong to the *whole portfolio*, not to individual positions.

## Three steps
1. **Planning:** understand the client, write an **investment policy statement (IPS)**.
2. **Execution:** asset allocation, selection, purchase.
3. **Feedback:** monitor, rebalance, measure, report.

## The IPS
A written agreement which protects both sides, above all on bad days. Contents: introduction and client, purpose, duties, procedures, objectives, constraints, guidelines (permitted instruments, leverage), benchmark, review, appendix with strategic allocation and ranges.

**Risk:** absolute ("lose no more than 10% in a year with 95% probability") or relative (tracking error).
Ability :: Objective: wealth, horizon, income, obligations.
Willingness :: Subjective: character, experience. If they differ, the *lower* counts, and advice is needed.
**Return:** absolute or relative, real or nominal, before or after tax; must match the risk.
!! Example
Wealth 2 million, needs 60,000 a year after tax (rising with inflation 2%), tax 25% on returns. Required: spending rate 3% + 2% inflation = 5% after tax, 6.7% before tax. If bonds yield 4%, that requires a considerable share of equities: does this fit the willingness to take risk? If not, cut spending.
!!

## Constraints
Liquidity :: Planned and unplanned withdrawals, emergency reserve.
Time horizon :: Often several stages (work, retirement, heirs).
Taxes :: Income, gains, inheritance; location of assets in accounts.
Legal :: Trust law, limits for pension funds, insider status.
Unique :: Convictions (ESG), concentrated positions, health.
Mnemonic: LLTTU.

## Who invests?
| Investor | Risk | Horizon | Liquidity | Income |
|---|---|---|---|---|
| Individuals | differs | differs | differs | differs |
| DB pension fund | high | long | low (young staff) | high for pensioners |
| Bank | low | short | high | pays deposits |
| Endowment | high | very long | low | spending rule |
| Insurer | low | long (life), short (P&C) | high | low |
| Mutual fund | by prospectus | | high | |

DB plan: the employer bears risk. DC plan: the employee does.

## Vehicles
Mutual fund :: Open-end: shares created and redeemed at net asset value. Closed-end: fixed number, trades with a discount or premium. With or without a sales charge. Money market, bond, equity, balanced, index.
ETF :: Trades on the exchange like a share, creation and redemption in kind by **authorised participants**.
Separately managed account :: Direct ownership, individual taxes.
Hedge fund, private equity :: See alternatives.

## Asset allocation in one paragraph
Strategic allocation: long-term targets from capital market expectations and IPS. **Asset classes** should be homogeneous inside, weakly correlated with each other, and together cover the investable world. **Tactical**: temporary deviations. **Core–satellite**: passive core, active additions. **Risk budgeting**: where is risk worthwhile? Studies: about 90% of the *variation* of a fund's return over time comes from the strategic allocation.
` },
    behav: {
      t: 'Behavioural finance', d: 'cognitive errors and emotional biases one by one, remedies, bounded rationality, investor types, effect on markets',
      x: String.raw`
Traditional finance assumes *homo oeconomicus*: complete information, consistent preferences, no feelings. Behavioural finance describes people.
**Bounded rationality** (Simon): we do not optimise, we **satisfice**, i.e. stop when something is good enough.
**Prospect theory** (Kahneman, Tversky): people value gains and losses from a reference point; losses weigh about twice as much; small probabilities are overweighted. Hence lottery *and* insurance.

## Cognitive errors: thinking goes wrong; can be corrected with information
*Belief perseverance*
Conservatism :: Clings to an earlier view, new data underweighted. *Remedy:* ask how the forecast would look without history.
Confirmation :: Looks for agreement. *Remedy:* actively search for contradictions.
Representativeness :: Judges by similarity; neglects **base rate** and **sample size** ("three good years = talent"). *Remedy:* ask for the probability of the class.
Illusion of control :: Believes in influence where there is chance; trades too much. *Remedy:* keep records.
Hindsight :: "I knew it all along." *Remedy:* write down forecasts beforehand.
*Processing errors*
Anchoring :: Sticks to a first number (purchase price). *Remedy:* begin anew without the number.
Mental accounting :: Puts money in mental boxes; ignores correlations between them. *Remedy:* look at the total portfolio.
Framing :: "90% success" versus "10% failure". *Remedy:* neutral wording.
Availability :: What comes easily to mind seems likely (plane crash). *Remedy:* data instead of memory.

## Emotional biases: feelings; can rarely be corrected, rather adapted to
Loss aversion :: Holds losers, sells winners (**disposition effect**). *Remedy:* rules, stop levels, look forward.
Overconfidence :: Ranges too narrow, too few shares, too much trading. *Remedy:* evaluate one's own trades.
Self-control :: Today instead of tomorrow, saves too little. *Remedy:* automatic savings plan.
Status quo :: Changes nothing out of inertia. *Remedy:* show the cost; good defaults.
Endowment :: What I own is worth more (inherited shares). *Remedy:* "Would you buy it today with cash?"
Regret aversion :: Fear of a wrong decision; follows the herd. *Remedy:* explain long-term evidence.

!! Example: which bias?
"I am not selling this share before it reaches my purchase price again." Reference to the purchase price: *anchoring*; pain of realising a loss: *loss aversion*. The question that solves both: "If you had the money in cash today, would you buy this share?"
!!

## Correct or adapt?
| | Low wealth relative to standard of living | High |
|---|---|---|
| Cognitive | **moderate** (correct) | mixture |
| Emotional | mixture | **adapt** |
Rich clients can afford deviations from the optimum; for others an error endangers the standard of living.
**Goals-based approach:** layers (security, market, aspiration) use mental accounting instead of fighting it.

## Types of client
Passive preserver (emotional, cautious), friendly follower (cognitive, follows trends), independent individualist (cognitive, own opinion), active accumulator (emotional, risk-seeking). Useful as a starting point, but people are mixtures and change under stress.

## Committees, analysts, markets
Groups amplify confidence and suppress dissent: remedy: devil's advocate, votes in writing. Analysts: too much information creates confidence, not accuracy. Markets: momentum (underreaction, then herd), **bubbles** (overconfidence, confirmation, regret), value effect (**halo**: good company = good share), **home bias**.
` },
    cme: {
      t: 'Capital market expectations', d: 'framework, forecasting traps, growth, cycle, building blocks for bonds, shares, property, currencies, volatility',
      x: String.raw`
Asset allocation needs expected returns, risks and correlations: the least certain and most important inputs.

## Seven steps
1. Which expectations, for what horizon? 2. History. 3. Method and model. 4. Data. 5. Interpret current conditions. 6. Document. 7. Check results, improve.
**Consistent**: the assumptions for shares, bonds and currencies must describe the same world.

## Nine traps
Limits of economic data (delayed, revised); measurement errors (**smoothing** by appraisals, survivorship); historical estimates (change of regime); ex post risk as a measure of ex ante risk; biases of the analyst (data mining, time period); ignoring **conditioning information**; misunderstanding correlations; psychology (anchoring, status quo, confirmation, overconfidence, prudence, availability); model uncertainty (parameter, input).

## Growth and cycle
Trend growth = labour (population, participation) + productivity (capital deepening, TFP). In the long run it anchors real bond yields and growth in profits.
| Phase | Bonds | Shares |
|---|---|---|
| Initial recovery | yields low, spreads fall | strong, small and cyclical ones |
| Early expansion | short rates rise | rise |
| Late expansion | yields rise, curve flattens | peak, volatile |
| Slowdown | curve inverts, yields begin to fall | fall; quality |
| Recession | yields fall, curve steepens | bottom before the economy |
**Taylor rule** for central bank rates: $i^*=r_n+\pi+0.5(\text{output gap})+0.5(\pi-\pi^*)$.

## Three methods
Statistics :: Sample values; **shrinkage** mixes them with a target; time series models.
Discounted cash flow :: Bonds: yield to maturity as the first estimate. Shares: see below.
Risk premium :: Safe rate + premiums.

## Bonds: building blocks
$$E(R)=\text{one-period riskless rate}+\text{term}+\text{credit}+\text{liquidity premium}$$
**Horizon effect:** if rates rise, price loss comes first, then higher reinvestment income; at a horizon equal to the Macaulay duration both cancel out. For emerging markets: ability and willingness to pay (deficit, debt above 70 to 80% of GDP, reserves, politics).

## Shares: Grinold and Kroner
$$E(R_e)\approx\frac DP+(\%\Delta E-\%\Delta S)+\%\Delta\frac PE$$
Dividend yield + earnings growth − net issues of shares + change in valuation. Example: $2.2+4.5+0.8-0.5=7.0\%$, if companies buy back 0.8% a year.

## Singer and Terhaar: international CAPM
$$RP_i=w\,\rho_{i,GM}\sigma_i\frac{RP_{GM}}{\sigma_{GM}}+(1-w)\,\sigma_i\frac{RP_{GM}}{\sigma_{GM}}+\text{illiquidity premium}$$
Integrated part (only co-movement counts) and segmented part (own risk counts), $w$ degree of integration.
!! Example
$\sigma_i=22\%$, $\rho=0.6$, world Sharpe ratio 0.30, $w=0.7$. Integrated $0.6\cdot22\cdot0.30=3.96\%$; segmented 6.6%; mixture $0.7\cdot3.96+0.3\cdot6.6=4.75\%$. With a safe rate of 3%: 7.75%.
!!

## Property
$E(R)=$ cap rate + growth of net operating income − change of cap rate effect. Returns are smoothed; correct volatility upwards.

## Currencies
Trade flows, purchasing power parity (long run), current account; capital flows: high real rates attract, but excess returns must be paid for by later depreciation: **overshooting**. Portfolio balance.

## Volatility
Covariance from history, shrinkage, factor models; ARCH: volatility comes in clusters.
` },
    alloc: {
      t: 'Principles of asset allocation', d: 'economic balance sheet, three approaches, governance, strategic allocation, risk budgets, passive or active, glide path',
      x: String.raw`
## The extended balance sheet
Financial assets are only a part. For individuals: **human capital** (present value of future income), pension claims, house; against that: planned consumption, bequests. For institutions: obligations, expected contributions; future payouts.
!! Example
Aged 35, savings 100,000, present value of salary 900,000. Salary safe like a bond (civil servant): total fortune 90% "bond", so invest savings almost wholly in shares. Salary like a share (founder): the reverse. With age human capital becomes financial capital, and the equity share falls: that is the logic of the **glide path**.
!!

## Governance
Who decides what? Investment committee (objectives, strategic allocation), staff (managers), external advisers (check). Write an IPS, rebalancing policy, reporting; regular **audit**. Good governance prevents selling at the bottom.

## Three approaches
| | Asset-only | Liability-relative | Goals-based |
|---|---|---|---|
| Object | assets | surplus = assets − liabilities | goals of a family |
| Risk | volatility | failure to pay, volatility of surplus | probability of missing a goal |
| Typical | endowments, foundations | banks, insurers, DB pensions | individuals |
| Method | mean–variance, risk parity | surplus optimisation, hedging portfolio + return portfolio | sub-portfolio per goal |

## Classes or factors?
Classes should be homogeneous, mutually exclusive, diversifying, together comprehensive, with sufficient capacity. But "US corporate bonds" and "US shares" both contain growth risk: thinking in **factors** (growth, inflation, rates, credit, liquidity) reveals hidden overlap. Can be implemented directly by long-short portfolios.

## Mean–variance as a starting point
$$U=E(R)-\tfrac12\lambda\sigma^2,\qquad\text{or: maximum }\frac{E(R)-R_L}{\sigma}$$
$R_L$ minimum threshold (**Roy's safety-first**).
Result: *strategic allocation*. As a neutral starting point: the **global market portfolio**.

## Implementation
Passive or active? In weights (tactical) or in selection? Factors to consider: available investments, efficiency of the market, costs, conviction, taxes, constraints. **Risk budget:** total, active, residual: optimal if the ratio of excess return to *marginal contribution to risk* is the same everywhere.

## Rebalancing
Without intervention shares grow until they dominate. Rebalancing sells what has risen: harvests a premium for diversification and is psychologically hard. **Calendar** or **range**. A *wide* range suits assets that are expensive to trade or illiquid, that are highly correlated with the rest, or for which momentum is expected. A *narrow* one suits volatile, cheaply traded assets that move independently.

## Simple rules
"120 minus age"; 60/40; endowment model (much illiquid, for the skilled); Norway model (passive, cheap, transparent); equal weights 1/N: astonishingly good, because without estimation error.
` },
    optim: {
      t: 'Optimisation in practice', d: 'weaknesses of mean–variance, reverse optimisation, Black–Litterman, resampling, risk parity, surplus and goals-based methods',
      x: String.raw`
## Why the optimiser disappoints
Mean–variance maximises, and thereby **maximises errors**: it overweights whatever is overestimated. Weaknesses: sensitive to inputs (return above all, about ten times as important as variance), concentrated solutions, only mean and variance (no skewness), no sources of risk, no obligations, one period.

!! Example: how sensitive?
Two shares markets, both volatility 16%, correlation 0.9, $\lambda=2$. Excess returns 5% and 5%: equal weights of 51% each. If the first is raised to 5.5%: 103% and 5%. Half a percentage point, within estimation error, turns everything upside down.
!!

## Remedies
**Constraints:** no short selling, lower and upper limits. Often prescribe the desired result.
**Reverse optimisation:** which returns would make today's market weights optimal?
$$\Pi=\lambda\,\Sigma\,w_{mkt}$$
**Black–Litterman:** starting point $\Pi$, plus own views with confidence:
$$E(R)=\left[(\tau\Sigma)^{-1}+P^\top\Omega^{-1}P\right]^{-1}\left[(\tau\Sigma)^{-1}\Pi+P^\top\Omega^{-1}Q\right]$$
$P$ describes the view (absolute or relative), $Q$ its size, $\Omega$ its uncertainty, $\tau$ the uncertainty of the equilibrium. With no view: market weights. With one: a moderate shift.
!! Example with one asset
Equilibrium 6% with variance of the estimate 0.0004, view 9% with 0.0008. Weights 2:1: $\frac{2\cdot6+9}{3}=7\%$. A weighted average of market and own opinion: that is all the matrix formula does.
!!
**Resampling:** many simulated samples, average of the optimal weights: more stable and better diversified, but still based on the original estimate.
**Shrinkage** of the covariance matrix towards a simple target. **Robust optimisation** against the worst case within a range.
**Non-normal:** skewness, conditional VaR as risk measure.

## Risk budgeting
$$MCTR_i=\beta_{i,p}\,\sigma_p,\qquad ACTR_i=w_i\,MCTR_i,\qquad\sum ACTR_i=\sigma_p$$
60/40: shares 16%, bonds 5%, correlation 0.1. Variance $0.00922+0.0004+0.00038$: $\sigma=10.0\%$, of which shares 94%. Who believes to be balanced owns an equity portfolio.

## Risk parity
Every class contributes the same amount: $w_i\,Cov(R_i,R_p)=\frac{\sigma_p^2}{n}$. For two assets, or equal correlations: $w_i\propto\frac1{\sigma_i}$: in the example 24% shares, 76% bonds; volatility 5.6%, raised with leverage to the target. Criticism: ignores expected returns; lives from bonds with falling rates; leverage is dangerous (2022).

## With liabilities
Surplus optimisation :: $\max E(R_s)-\frac\lambda2\sigma^2(R_s)$, with $R_s=\frac{\Delta A-\Delta L}{A_0}$.
Two portfolios :: Hedging portfolio covers liabilities (immunisation), the rest seeks return. Requires surplus.
Integrated :: Assets and liabilities simulated jointly (banks, insurers).

## With goals
For each goal: amount, date, desired **probability of success** → matching module → sum of the modules. The minimum return at probability $p$: $E(R)-z_p\frac{\sigma}{\sqrt T}$ per year.
!! Example
In 10 years 500,000 with 90%. Module: 5.5%, volatility 9%: $5.5-1.28\cdot\frac{9}{\sqrt{10}}=1.86\%$. Needed today: $500{,}000/1.0186^{10}=415{,}900$.
!!

## Illiquid assets
Smoothed values disguise risk; indexes cannot be invested in. Use listed proxies for modelling; include limits and stress of liquidity.
**Monte Carlo** complements everything: several periods, taxes, withdrawals, rebalancing, path dependency.
` },
    constraints: {
      t: 'Real-world constraints, taxes and tactical shifts', d: 'size, liquidity, horizon, regulation, after-tax optimisation, asset location, tactical allocation, behavioural errors',
      x: String.raw`
## Size
*Too small*: no access to private markets, minimum amounts, few specialists. *Too large*: moves the market, small-cap strategies have no capacity, diseconomies. A fund of 100 billion cannot place 5% in a niche with a volume of 10 billion.

## Liquidity
Of the investor (pension payments, spending) and of the assets. Test under **stress**: in 2008 endowments had to sell bonds and shares at the bottom, because private equity called capital and could not be sold.

## Horizon
Human capital falls, obligations come closer. **Time diversification**: the volatility of the *average annual* return falls with $\frac{1}{\sqrt T}$, but that of *final wealth* rises with $\sqrt T$: shares do not become harmless by waiting; the probability of a loss falls, its possible size does not.

## Regulation
Insurers: capital per risk. Pension funds: limits, funding rules, tax advantage. Endowments: minimum payout. Sovereign funds: public, ethical rules.

## Taxes
$$r_{at}=r_{pt}(1-t),\qquad r_{at}=p_dr_{pt}(1-t_d)+p_ar_{pt}(1-t_{cg})$$
$p_d$ income part, $p_a$ price part. Volatility too is smaller after tax: $\sigma_{at}=\sigma_{pt}(1-t)$, since the state shares losses. Consequence for rebalancing: the permitted range may be wider: $R_{at}=\frac{R_{pt}}{1-t}$.
!! Example
Shares: 8%, of which 2% dividend taxed at 25%, 6% gain at 20% when sold: $1.5+4.8=6.3\%$. Range before tax ±5%, tax 20%: ±6.25%.
!!
**Asset location:** put highly taxed classes (bonds, active trading) in tax-favoured accounts, lightly taxed ones (index funds) in taxable ones. **Tax-loss harvesting**: realise losses to offset gains. After-tax value of accounts: tax-deferred $\times(1-t)$.

## Revising the strategy
Reasons: change in *goals*, *constraints* (horizon, liquidity) or *beliefs*. Not: last year's returns.

## Tactical allocation
Discretionary :: Judgement: valuations, cycle, sentiment.
Systematic :: Rules: value (cheap by yield, P/E), carry, momentum (12 months, moving averages).
Measured against the strategic allocation: excess return, Sharpe ratio, t-statistic. Costs: trading, taxes, risk concentration. Limits as a rule: ±5% per class or tracking error budget.

## Biases of committees
| Bias | Effect | Countermeasure |
|---|---|---|
| Loss aversion | too few shares | liability-driven or goals-based framework |
| Illusion of control | leverage, frequent shifts | start from the market portfolio |
| Mental accounting | irrational sub-portfolios | goals-based approach, but consciously |
| Recency (representativeness) | runs after returns | valuation-based rules, governance |
| Framing | choice depends on presentation | show shortfall risk, VaR, volatility together |
| Availability | home bias | world market as the starting point |
` },
    active: {
      t: 'Active management in theory', d: 'value added, active share, tracking error, information ratio, fundamental law, optimal risk, market timing, limits',
      x: String.raw`
## Value added
$$R_A=\sum\Delta w_iR_i,\qquad\Delta w_i=w_{P,i}-w_{B,i},\qquad\sum\Delta w_i=0$$
Active return = allocation (between classes) + selection (within classes). A deviation from the benchmark is the only way to beat it, and also the only way to lag behind.

## Two ratios
| | Sharpe | Information |
|---|---|---|
| Formula | $\frac{R_P-R_F}{\sigma_P}$ | $\frac{R_P-R_B}{\sigma(R_P-R_B)}$ |
| Unchanged by | cash or leverage | *size* of active positions |
| Changed by | active positions | cash |

Mixed optimally with a benchmark, both combine:
$$SR_P^2=SR_B^2+IR^2,\qquad\sigma_A^*=\frac{IR}{SR_B}\,\sigma_B$$
!! Example
$SR_B=0.40$, $\sigma_B=16\%$, $IR=0.30$. Optimal active risk $\frac{0.30}{0.40}16\%=12\%$; Sharpe rises to $\sqrt{0.16+0.09}=0.50$. A fund with an active risk of only 6% should therefore double its active positions, if its ratio stays the same.
!!

## Fundamental law (Grinold)
$$E(R_A)=TC\cdot IC\cdot\sqrt{BR}\cdot\sigma_A,\qquad IR=TC\cdot IC\cdot\sqrt{BR}$$
Information coefficient :: Correlation of forecast and result. 0.05 is good. With a hit rate $p$ on ups and downs: $IC=2p-1$: 55% gives 0.10.
Breadth :: *Independent* decisions per year. If decisions are correlated: $BR=\frac{N}{1+(N-1)\rho}$.
Transfer coefficient :: Correlation between ideal and actual positions. Without short selling about 0.3 to 0.6.
!! Example: two ways to 0.5
Stock picker: $IC=0.05$, 400 decisions, $TC=0.5$: $0.05\cdot20\cdot0.5=0.50$. Market timer: 4 decisions a year, $TC=1$: needs $IC=0.25$, hit rate of 62.5%. Breadth is often easier to obtain than prophecy.
!!
With 100 shares and correlation 0.1 between decisions, $BR$ is only $\frac{100}{10.9}=9.2$.

**Scaling forecasts:** alpha = $IC\cdot\sigma\cdot\text{score}$. Share with specific risk 25%, $IC$ 0.05, score +2: expected 2.5%. Then positions $\Delta w_i\propto\frac{\alpha_i}{\sigma_i^2}$.

## Two more measures
Active share :: $\frac12\sum|w_P-w_B|$: 0 = index, 100% = nothing in common.
Tracking error :: Volatility of the active return.
| | Low tracking error | High |
|---|---|---|
| **High active share** | diversified stock picking | concentrated |
| **Low** | closet index | bets on factors or sectors |
**Closet indexer**: active fees for a passive portfolio.

## Limits of the law
Skill is overestimated in advance; decisions are rarely independent; IC fluctuates (**strategy risk**); costs and capacity are missing. And over the *whole* market the sum of all alphas before costs is zero.
` },
    passive: {
      t: 'Index investing and ETFs', d: 'reasons, replication, tracking error, factor-based indexes, ETF mechanics, costs, securities lending',
      x: String.raw`
## Why passive?
Low costs, broad diversification, little tax, transparency. Before costs the average active euro earns the market return, after costs less. A cost difference of 1% per year over 30 years consumes about a quarter of the final wealth ($0.99^{30}=74\%$).
Passive does not mean effortless: the choice of the index *is* an active decision.

## Which index?
Market segment (region, size, style) → weighting (capitalisation, equal, fundamental, minimum variance) → rules (number, turnover, **buffer zones** to avoid constant changes). A test for concentration is the *effective number of shares*:
$$N_{\text{eff}}=\frac{1}{\sum w_i^2}$$
500 shares with 30% in seven large ones (4.3% each) and the rest even: $\sum w^2=0.0129+0.0010$, about 72 effective shares.

**Factor-based ("smart beta")**: passive in execution, active in choice. Aims: *return* (value, momentum, dividends), *risk* (low volatility, equal risk), *diversification*. Danger: crowded, unrewarded for years, copied easily.

## Replication
| Method | Procedure | Advantage | Disadvantage |
|---|---|---|---|
| Full | all securities by weight | smallest deviation | expensive with illiquid ones |
| Stratified sampling | cells by size and sector, a few of each | cheaper | deviation |
| Optimisation | model minimises tracking error | few securities, accounts for covariances | model errors |
| Synthetic | swap, futures | cheap, fast | counterparty |

Tracking error is lowest with a *medium* number: with too few the sample deviates, with too many trading costs increase.
**Sources of deviation:** fees, trading costs, cash (**cash drag**), sampling, dividend timing, taxes; positive: **securities lending** income.
!! Example
Index 8.00%; fee 0.10; trading 0.04; 1% cash earning 3%: $-0.05$; lending +0.03. Fund: 7.84%. Tracking *difference* −0.16%. Tracking *error* is the standard deviation of the daily or monthly differences: something else.
!!

## How does an ETF work?
**Authorised participants** exchange a basket of securities for new shares (**creation**) or back (**redemption**). If the ETF trades above its value, they buy the basket, exchange, sell: the price returns. Because of exchange *in kind* no taxable gains arise (USA), and trading costs are paid by those who trade, not by other holders.
Premium and discount :: Price ÷ NAV − 1. Often only apparent: the NAV of foreign shares is stale. In March 2020 bond ETFs traded 5% below NAV: the ETF was right, the NAV was old.
Spread :: Depends on the liquidity of the *underlying*, hedging costs, competition.
**Total cost of ownership:** spread and commission (once, per trade) + fee, tracking difference (yearly). Three months: cost of trading decides; ten years: the annual fee.
$$\text{cost}=\text{round trip}+\text{fee}\cdot\text{years}$$
A: fee 0.05%, round trip 0.20%; B: 0.15%, 0.04%. Break-even $\frac{0.16}{0.10}=1.6$ years.

**Risks:** counterparty (ETNs are unsecured debt), leveraged and inverse ETFs (daily reset, decays in fluctuating markets: +10%, −10% with factor 2: $1.2\cdot0.8=0.96$ against 0.99), closure, concentration, expectations about liquidity.
Uses: efficient cash management, rebalancing, completion, tactical, factor exposure.
` },
    activeeq: {
      t: 'Active equity strategies', d: 'fundamental and quantitative, bottom-up styles, top-down, factor, activist, statistical arbitrage, event-driven, style analysis',
      x: String.raw`
| | Fundamental | Quantitative |
|---|---|---|
| Core | judgement, depth | rules, breadth |
| Information | research, conversations | data, patterns |
| Holdings | few, high conviction | many, small bets |
| Risk | company error | model error, crowding |
| Rebalancing | as required | regular, automatic |

## Bottom-up
**Value.** Buying for less than it is worth. *Relative value* (cheap compared to peers), *contrarian* (unloved), *high-quality value* (Buffett: good company at a fair price), *income* (dividends), *deep value* (below assets), *restructuring*, *special situations* (spin-offs). Danger: **value trap**: cheap because it is dying.
**Growth.** *Consistent*, *earnings momentum*, *GARP* (growth at a reasonable price, PEG). Danger: growth disappoints and the multiple collapses at the same time.

## Top-down
Country, sector, style, volatility, themes (ageing, energy transition). Implemented with ETFs, futures, options.

## Factor-based
Sort, divide into **quantiles**, buy the best fifth, sell the worst (**hedged portfolio**). Weaknesses: middle ignored, equal bets, short side needed. Alternative: **factor-mimicking portfolio** or factor-tilted with an optimiser.
Factors: value (P/B, P/E, cash flow), momentum (12 months without the last one; **momentum crashes** in recoveries), growth, quality (low accruals), low volatility, and new data: satellite pictures, credit cards, text. **Factor timing** rarely succeeds.

## Activist
Buy 5 to 10%, demand changes: board seats, costs, sale of a division, buybacks. Target: low valuation, low growth, much cash, poor governance, dispersed ownership. Defences: staggered board, poison pill, dual-class shares. On average +5 to 7% around the announcement.

## Statistical arbitrage
**Pairs trading:** two shares moving together. If the gap exceeds two standard deviations, sell the expensive one, buy the cheap one.
!! Example
Spread (log ratio) has mean 0, standard deviation 3%, half-life 10 days. Today +7%. Sell A, buy B, 100 each; expected reversion of half: 3.5% on 100 = 3.5 within ten days, minus costs for four trades. Risk: one of the two is taken over tomorrow.
!!
**Microstructure:** exploits short order imbalances; needs speed.

## Event-driven
Merger arbitrage: buy the target, sell the acquirer (exchange of shares). Earns a small spread often, loses much rarely: like selling a put. See hedge funds.

## Building a fundamental strategy
1. Universe. 2. Idea generation (screen, contacts). 3. Industry and company analysis. 4. Forecasts. 5. Valuation. 6. Portfolio with limits. 7. Rebalance with **sell discipline**. *Pitfalls:* behavioural biases, value and growth traps.
**Quantitative:** 1. Define opportunity. 2. Clean data. 3. Backtest (information coefficient, avoid **look-ahead** and survivorship). 4. Risk model, costs. 5. Portfolio. Pitfalls: overfitting, costs, **quant crowding** (August 2007).

## Which style does a manager really have?
Holdings-based :: From the actual positions: size, value score. Precise, needs data.
Returns-based :: Regression of returns on style indexes, weights ≥ 0, sum 1. Simple, averages the past.
Style drift is a breach of an unwritten contract: the client wanted growth and is getting value.
**Self-identification** in the prospectus is only the beginning.
` },
    construct: {
      t: 'Building active portfolios', d: 'three building blocks, risk budget, alpha refinement, costs and capacity, long-only, long-short, market-neutral',
      x: String.raw`
## Three building blocks
$$\text{active return}=\underbrace{\sum(\beta_P-\beta_B)F}_{\text{rewarded factors}}+\underbrace{\alpha}_{\text{skill}}+\underbrace{\varepsilon}_{\text{luck}}$$
Good construction: right factors, alpha in proportion to skill, position size suited to confidence. Breadth reduces the influence of luck.

## Approaches
Systematic or discretionary; bottom-up or top-down; benchmark-aware or agnostic. Objective: maximise alpha with limits on active risk, or absolute: maximise Sharpe with a limit on volatility or drawdown.
!! Example: how much risk?
Active risk budget 4%, per share no more than 3% active weight, no sector beyond ±5%, turnover up to 60%, cap on size factor ±0.15. Constraints express distrust in one's own model; each one costs transfer coefficient.
!!

## Refining raw signals
1. **Scale:** $\alpha=\text{volatility}\cdot IC\cdot\text{score}$.
2. **Trim** extreme values (more than 3 standard deviations).
3. **Neutralise:** remove what is not wanted: benchmark-neutral (alpha of the benchmark 0), cash-neutral, industry-neutral: subtract the industry's average.
4. **No-trade zone:** act only if alpha exceeds costs.

**Techniques:** screens (simple, ignore risk), stratification (by cells), linear programming (matches characteristics), quadratic programming (optimal, but magnifies errors in inputs).

## Risk: marginal contributions
Active risk² = factor part + specific part. A concentrated manager: 80% specific; a diversified factor manager: 80% factor.
$$CV_i=w_i\sum_jw_jC_{ij}$$
Heuristic (leverage limit, position limits) or formal (volatility, VaR, ES, drawdown). VaR alone encourages small regular gains with a rare disaster.
**How much volatility is too much?** Compound return ≈ $\mu-\frac{\sigma^2}{2}$: doubling leverage doubles $\mu$ and quadruples the deduction.

## Costs and capacity
Explicit (commission, tax) and implicit (spread, impact, delay). Impact grows with $\sqrt{\frac{\text{order}}{\text{daily volume}}}$ approximately. Large-cap, slow strategies: large capacity; small-cap momentum: small. **Implementation shortfall** measures everything.
!! Example: where does alpha vanish?
Gross alpha 2.5%, turnover 150% (one way), cost 0.40% per side: $1.5\cdot2\cdot0.40=1.2\%$. Fee 0.8%. Remaining 0.5%. If assets quadruple, impact doubles: nothing is left.
!!

## Long-only or with short positions?
Long-only :: Cannot underweight a share by more than its benchmark weight: for most shares practically no negative opinion possible.
Long extension 130/30 :: 30% short financing 30% more long; total exposure to the market remains 100%.
Market-neutral :: Beta 0, return = safe rate + alpha. Low correlation, much leverage.
Long/short :: Net 20 to 60%.
**Gross** exposure = long + |short| (130/30: 160%), **net** = long − |short| (100%).
Benefits: both opinions usable, higher transfer coefficient. Costs: borrowing shares, unlimited loss, squeeze, **margin**. Portable alpha: market-neutral alpha + futures on any index.

## Good or bad?
Well built: clear philosophy, consistent risk, cost-efficient, no unintended bets, dispersion between accounts explained. Two portfolios with the same shares can have very different risk: weights and *covariances* decide.
` },
    fimanage: {
      t: 'Managing bond portfolios', d: 'roles, mandates, immunisation, duration gap, indexing, return decomposition, leverage, taxes, yield curve strategies',
      x: String.raw`
## Role
Diversification (correlation with shares usually low, except when inflation dominates), regular income, protection against inflation (floaters, linkers).

## Mandates
| Type | Goal |
|---|---|
| Liability-based | cover obligations: matching, immunisation |
| Total return | pure indexing, enhanced (≤ 50 basis points), active |

## Covering obligations
Cash flow matching :: Payments coincide exactly. Safe, inflexible, expensive.
**Immunisation**, one obligation :: 1. Market value ≥ present value of the obligation. 2. **Macaulay duration = due date.** 3. Minimal convexity (cash flows close to the date). Then price effect and reinvestment effect cancel out for a parallel shift.
!! Example
Obligation of 10 million in 6 years. Portfolio yields 4%: needed $10/1.04^6=7.90$ million with duration 6. If rates fall to 3%: higher price, lower reinvestment, and after 6 years still about 10 million. Every year duration must be adjusted, since it does not fall by exactly one year per year.
!!
**Several obligations** :: Match **money duration** (or BPV); convexity of assets slightly greater than that of the liabilities. Contracts: $N_f=\frac{BPV_L-BPV_A}{BPV_f}$. Partial hedge (**hedge ratio** 60%) expresses a view about rates. Alternatives: receiver swap, swaptions (**collar**).
**Risks:** twists of the curve, basis (corporate yields discount liabilities, government futures hedge), model assumptions, credit, liquidity, cash collateral (Great Britain in 2022).

## Tracking an index
Bond indexes contain thousands of issues, so *sampling*: match duration, **key rate durations**, sector and rating weights, **DTS**, cash flow profile, issuer limits, embedded options.

## Expected return
$$E(R)\approx\underbrace{\frac{\text{coupon}}{P}}_{\text{income}}+\underbrace{\frac{P_1-P_0}{P_0}}_{\text{roll-down}}+\underbrace{E(-D\Delta y+\tfrac12C\Delta y^2)}_{\text{yield change}}-\underbrace{PD\cdot LGD}_{\text{credit}}+\text{currency}$$
Example: $3.0+0.4-5\cdot0.25-0.2+0=1.95\%$ (duration 5, yields expected +0.25%).

## Leverage
$$r_p=r_I+\frac{V_B}{V_E}(r_I-r_B)$$
Return 4%, financing 2.5%, debt = equity: 5.5%. Through futures, swaps, repo, structured products, securities lending. Dangerous if collateral loses value and financing is cancelled: forced sales.

## Curve strategies
| Expectation | Position |
|---|---|
| Curve unchanged, steep | **buy and hold, ride the curve, carry trade**, sell convexity (callable bonds, MBS) |
| Yields fall | extend duration |
| Steeper | long short maturities, short long ones (**duration-neutral steepener**) |
| Flatter | the reverse |
| Large movements | **butterfly**: buy the wings (barbell), sell the centre; gains from convexity |
| Quiet market | the reverse: hold the centre (bullet), sell the wings |
Key rate durations show *where* on the curve the risk sits. **Duration-neutral** trade: equal BPV on both sides. Example: long 2-year (BPV 0.019 per 100), short 10-year (0.085): for 100 million ten-year bonds, 447 million two-year ones.
Convexity costs yield; worthwhile with high volatility.
**Between countries:** forward rates, hedged returns: with interest parity all countries earn the same if hedged; differences come only from curve shape and changes.

## Liquidity and taxes
On-the-run government bonds liquid, small corporate issues hardly. Alternatives: ETFs, derivatives. Taxes: sell losers, avoid short-term gains.
` },
    trade: {
      t: 'Trading and transaction costs', d: 'motives, benchmarks, algorithms, implementation shortfall, high-frequency trading, bond and currency markets, abuse, policy',
      x: String.raw`
A good idea badly executed is a bad investment.

## Why trade?
Profit seeking (**alpha decay**: how quickly does the information become worthless?), risk management, cash flows (deposits, withdrawals), corporate actions, index changes, margin. Motive determines **urgency**.
Also relevant: size relative to daily volume, liquidity, volatility, risk aversion.
**The trader's dilemma:** quickly = market impact; slowly = risk of price movement.

## Reference prices
Pre-trade :: Decision price, previous close, opening, **arrival price**.
Intraday :: **VWAP** (volume-weighted), **TWAP** (time-weighted).
Post-trade :: Close (index funds).
Price target :: Fair value.

## Algorithms
| Algorithm | Behaviour | For |
|---|---|---|
| Scheduled (POV, VWAP, TWAP) | portions by volume or time | no opinion, medium size |
| Liquidity seeking | takes when available, uses dark pools | large, illiquid |
| Arrival price | front-loads | urgent |
| Dark aggregator | hidden | large, low urgency, information leakage |
| Smart order routing | best venue | small orders |
For very large ones: high-touch, principal trade with a dealer.

## Implementation shortfall
$$IS=\text{paper return}-\text{actual return}$$
$$=\underbrace{S(P_a-P_d)}_{\text{delay}}+\underbrace{S(\bar P-P_a)}_{\text{trading}}+\underbrace{(Q-S)(P_n-P_d)}_{\text{opportunity}}+\text{fees}$$
$Q$ ordered, $S$ executed, $P_d$ decision price, $P_a$ arrival, $\bar P$ average execution, $P_n$ closing price.
!! Example
Buy 10,000 at decision price 50.00; arrival 50.10; 8,000 executed at 50.30 on average; close 50.80; fees 0.02 per share.
Delay 800; trading 1,600; opportunity $2{,}000\cdot0.80=1{,}600$; fees 160. Total 4,160 = 83 basis points of 500,000. Fees are 4% of the costs, and the only part that appears on the bill.
!!
Effective spread :: $2\cdot|\text{price}-\text{mid}|$. **Price improvement** if smaller than the quoted one. **Realised spread** = what the dealer keeps after the price movement; difference = impact.
**Market-adjusted cost** = cost − $\beta$ × index move during execution.

## Fragmentation and speed
Many venues, electronic. **High-frequency traders:** very short holding periods, small margins, large volume: narrower spreads in normal times, vanish under stress (Flash Crash of 2010). Risks: arms race, false signals, runaway programs (Knight Capital: 440 million dollars in 45 minutes).
**Forbidden:** front-running, spoofing and layering (orders intended to be cancelled), wash trades, quote stuffing, rumours, insider trading.

## Other markets
Bonds :: Dealers, request for quote; most issues rarely trade.
Currencies :: Around the clock, large interbank market, algorithms; benchmark 4 pm London fix.
Futures, options :: Exchange; the liquid contracts are the nearby ones.

## Policy
**Best execution** is a process, not the lowest price: choice of brokers and venues, evaluation, records, treatment of errors, list of approved brokers. **Trade cost analysis** before, during and after.
` },
    perf: {
      t: 'Measuring return and appraising it', d: 'time- and money-weighted, attribution of equity and bond portfolios, benchmarks, risk-adjusted measures, capture, drawdown',
      x: String.raw`
Three questions: **How much?** (measurement) **Why?** (attribution) **Skill or luck?** (appraisal)

## How much?
Time-weighted (TWR) :: Links sub-period returns; independent of deposits: judges the *manager*.
$$TWR=\prod(1+r_i)-1$$
Money-weighted (MWR) :: Internal rate of return; influenced by timing of flows: judges the *investor* or managers who control the flows (private equity).
!! Example
100; first year +20% → 120; deposit of 200 → 320; second year −10% → 288.
TWR: $1.2\cdot0.9-1=8\%$, 3.9% a year. MWR: $100(1+r)^2+200(1+r)=288$: $r=-3.0\%$. The manager was positive, the investor lost: the money arrived just before the fall.
!!
**Modified Dietz** approximates: gain ÷ (opening value + weighted flows).

## A suitable benchmark
Specified in advance, relevant, measurable, unambiguous, investable, accountable, reflecting current opinions. Types: market index, style index, factor model, returns-based, manager universe (weak: not known in advance, survivorship), custom, absolute.
Test: portfolio = benchmark + *style* + *active*: $P=M+(B-M)+(P-B)$; good if style and active are uncorrelated.

## Why? Brinson attribution
$$\text{allocation}=(w_i-W_i)(B_i-B),\quad\text{selection}=W_i(R_i-B_i),\quad\text{interaction}=(w_i-W_i)(R_i-B_i)$$
!! Example
| | $w$ | $W$ | $R$ | $B$ |
|---|---|---|---|---|
| Shares | 70% | 60% | 9% | 8% |
| Bonds | 30% | 40% | 3% | 4% |

Portfolio 7.2%, benchmark 6.4%, difference +0.8%.
Allocation: $0.1\cdot1.6-0.1\cdot(-2.4)=+0.40\%$. Selection: $0.6\cdot1-0.4\cdot1=+0.20\%$. Interaction: $0.1\cdot1+(-0.1)(-1)=+0.20\%$. ✓
!!
Several periods: effects do not simply add up; smoothing methods. Holdings-, transactions-, returns-based: rising accuracy with data: transactions best.
**Bonds:** exposure decomposition (duration, curve, sector, selection), or full repricing: yield income, roll-down, curve, spread, specific.
**Risk attribution** alongside: marginal contributions (absolute mandate) or active risk (relative).
Macro attribution: decisions of the *sponsor*; micro: of the manager.

## Skill or luck?
| Measure | Formula | Suited for |
|---|---|---|
| Sharpe | excess ÷ $\sigma$ | total portfolio |
| Treynor | excess ÷ $\beta$ | part of a diversified one |
| Information ratio | active return ÷ active risk | against a benchmark |
| Appraisal ratio | $\alpha\div\sigma_\varepsilon$ | addition to a passive portfolio |
| Sortino | $\frac{R-T}{\text{downside deviation}}$ | asymmetric returns |
| Calmar | return ÷ maximum drawdown | hedge funds |

**Capture ratios:** upside 90%, downside 70%: ratio 1.29, convex, desirable. **Drawdown:** loss from the peak, and duration until recovery: after −50%, +100% is required.
**How long until one is sure?** $t=IR\cdot\sqrt T$. With $IR=0.5$: 16 years for $t=2$. Most managers are judged much earlier, thus by chance.
**Market timing:** Treynor–Mazuy (squared term), Henriksson–Merton (dummy): positive coefficient = skill; usually found to be zero.
` },
    manager: {
      t: 'Selecting managers', d: 'universe, types of error, quantitative and qualitative due diligence, style, fees as options, terms',
      x: String.raw`
## The process
Universe (suitability, style, active or passive) → quantitative analysis → qualitative: investment and operational **due diligence** → decision → monitoring.

## Two errors
| | Manager has skill | No skill |
|---|---|---|
| **Hired, kept** | right | **type I**: visible, embarrassing |
| **Not hired, dismissed** | **type II**: invisible | right |
Committees fear type I because it shows in the report, and so make many type II errors. Study of pension funds: dismissed managers did better in the following three years than those hired in their place. Reason: people hire after good years and mean reversion follows.

## Quantitative
Style analysis :: Returns-based (regression) and holdings-based; both should agree with the description.
Capture, drawdown, consistency; Sharpe and information ratios. History has little predictive power, except for persistently bad and expensive ones.
!! Example: chance as a competitor
1,000 managers without skill; probability of beating the benchmark in a year 50%. After five years 31 have done so every year. They write books. That is why you ask *how*, not only *how much*.
!!

## Qualitative: the P's
Philosophy :: Which inefficiency is exploited (behavioural, structural)? Will it last? How many opportunities?
Process :: Generate ideas, build, implement, monitor. Repeatable? Repeatable results require a repeatable process.
People :: Experience, turnover, incentives, own money.
Portfolio :: Does it correspond to the process? Position sizes, liquidity.
Business :: Independent administrator, auditor, trading and settlement, compliance, profitability of the firm.
**Vehicle:** separate account (control, custom) or pooled fund (cheap, simple).

## Terms
Liquidity (lock-up, notice, gate, side pocket), fees, reporting, key person clause. The more illiquid the strategy, the longer the terms should be.

## Fees are options
Fixed (ad valorem) :: Encourages growth of assets, not of returns.
Performance-based :: Base + share, usually with a hurdle, cap, **high-water mark**, clawback. Three patterns: symmetrical; bonus with downside of the base only; bonus with cap.
$$\text{fee}=\text{base}+\text{share}\cdot\max(0,R-\text{hurdle})$$
Base 0.25%, share 20%, hurdle 0, cap 0.75%: with active return 2%: 0.65%; 4%: 0.75% (cap). For the manager this is a **call**: its value grows with *volatility*. So the client's net return is less volatile in good years only: Sharpe ratios after fees flatter, since the fee cuts only gains.
**High-water mark** far away: incentive to gamble or to close the fund and open a new one.

## When to part?
Not because of two bad years. But: key people leave, philosophy changes, assets grow beyond capacity, rules broken, style drift. Define the criteria in advance: warning list with dates. Changing costs 1 to 2% for transition.
` },
    gips: {
      t: 'GIPS: honest performance presentation', d: 'principle, firm, composites, calculation, required disclosures, verification, pooled funds',
      x: String.raw`
In the past, managers showed only the best account, the best period, and the performance of dismissed colleagues' accounts not at all. The **Global Investment Performance Standards** are the voluntary answer: fair representation, full disclosure.

## Principles
- Applied by the *whole* firm, or not at all. "In compliance except for…" does not exist.
- The **firm** is defined as it is presented to clients.
- **Discretion**: an account counts if the manager can implement the strategy. Restrictions ("no tobacco") may make it non-discretionary: documented criteria.
- Policies in writing. Total firm assets: all accounts at fair value, without double counting.

## Composites
Composite :: Group of all *actual, fee-paying, discretionary* accounts with a similar strategy. Each belongs to at least one. No simulated ones.
New accounts :: Included promptly, by a fixed rule.
Closed accounts :: Remain in history until the last full period: against survivorship.
Change :: Only if the client changes the strategy, never because of performance.
Large flows :: May be removed temporarily if a rule was set beforehand, or a **temporary new account** used.
Carve-outs :: Only with their own cash (or synthetically allocated, disclosed).

## Calculation
**Time-weighted**, total return including income and cash, after trading costs. Valuation at least monthly and at **large cash flows** (threshold set beforehand). Composite: weighted by opening assets. MWR permitted if the firm controls the flows and the fund is closed-end, illiquid or with fixed commitments.
!! Example: composite
Accounts 50 (+4%), 30 (+2%), 20 (−1%): asset-weighted $2.0+0.6-0.2=2.4\%$; equal-weighted 1.67%. Dispersion: standard deviation of the annual returns of accounts in the composite all year.
!!
Gross of fees :: After trading costs.
Net of fees :: Also after management fees; actual or a model fee.

## Reports
At least five years (or since inception), then built up to ten. For each year: composite and benchmark return, number of accounts (if more than 5), composite assets, firm assets, **internal dispersion**, three-year standard deviation. Text: claim of compliance with exact wording, definition of the firm, description of strategy, benchmark, fee schedule, currency, use of leverage and derivatives, date of creation, significant events. Never show periods under one year annualised.
**Recipients:** *prospective clients* receive the composite report (**GIPS composite report**); for broadly distributed funds local rules apply.

**Portability:** results from a former employer only if (1) nearly all decision-makers came along, (2) process unchanged, (3) records available, (4) no gap.

## Verification
An independent third party checks the *whole firm*: are composite construction and policies compliant, are they applied? Voluntary, recommended. No guarantee for a single report (**performance examination** exists additionally). Self-verification is impossible.

## Why take part?
Clients can compare; the firm gains access to tenders and better internal controls. CFA Institute's Standard III(D) requires fair presentation, GIPS is the best way, not the only one.
` },
    macro: {
      t: 'The economy and asset prices', d: 'consumption-based pricing, real rates, inflation premium, credit cycle, equity premium, valuation over the cycle, property',
      x: String.raw`
Every asset is worth its expected payments, discounted:
$$P=\sum\frac{E(CF_t)}{(1+l_t+\theta_t+\rho_t)^t}$$
$l$: real riskless rate; $\theta$: expected inflation; $\rho$: risk premium. The economy influences all four quantities, often in opposite directions.

## Real rate
People give up consumption today for consumption tomorrow. Marginal utility falls as consumption rises. **Intertemporal rate of substitution** $m=\frac{u'(C_1)}{u'(C_0)}$ (times a factor of patience): price of one unit tomorrow $P=E(m)$, so $1+l=\frac{1}{E(m)}$.
- Higher expected growth: tomorrow I am richer anyway, saving is less attractive: **real rate rises**.
- Greater uncertainty: precautionary saving: **real rate falls**.
This is why real rates in fast-growing economies are higher, and low in 2010 to 2021.

## Risk premium
$$E(R_i)-R_f=-(1+R_f)\,Cov(m,R_i)$$
Assets that pay badly in bad times (when money is urgently needed) must offer a premium: shares, corporate bonds. Those that pay *well* in bad times may even yield less than the safe rate: insurance, government bonds in recessions.
**Equity premium puzzle:** consumption fluctuates too little to explain 5 to 6%.

## Nominal rates and break-even inflation
$$\text{nominal}-\text{real yield}=\underbrace{\theta}_{\text{expected inflation}}+\underbrace{\pi}_{\text{premium for uncertainty}}$$
Break-even 2.3% therefore does not mean that the market expects 2.3%; perhaps 2.0 + 0.3. Short rates follow the central bank (Taylor rule):
$$r=l+\iota+0.5(\iota-\iota^*)+0.5(Y-Y^*)$$
Example: $1+3+0.5\cdot1+0.5\cdot1=5.5\%$.
**Slope of the curve:** steep after recessions (short rates low), inverted before recessions. In every US recession since the 1970s the curve had been inverted beforehand; 2022 to 2024 was a false alarm.

## Credit premium
Expected loss + premium for losing in bad times. Spreads **widen in recessions** and narrow in recoveries; cyclical sectors and low ratings most. Therefore government bonds outperform corporate ones at the start of a recession and the reverse at the start of a recovery.

## Shares
Payments *and* premium react: in recession profits fall and premiums rise, a double blow. P/E: rises when rates and premiums fall; low P/E in high inflation. Cyclical companies suffer more, defensive ones less. **Value** does well in recovery, **growth** when growth is scarce; small companies are more sensitive.
!! Example: equity premium today
Dividend yield 1.5% + net buybacks 1.0% + real growth 2.0% − real bond yield 1.9% = 2.6% real premium. Historically about 5%: either shares are dear or people have become less fearful.
!!

## Property
Rent like a bond coupon, value like a share, illiquid like neither. Discount: real rate + inflation + term + credit of the tenant + equity premium + **illiquidity**. Offices and hotels cyclical, housing and food shops defensive.

## Use
Consider: what does the present price assume? Move only if your view *differs* from it. The market trades expectations, not the state of the economy.
` },
    backtest: {
      t: 'Backtesting and simulation', d: 'steps, rolling window, performance measures, biases, historical and Monte Carlo simulation, scenario and sensitivity analysis',
      x: String.raw`
A backtest asks: what would have happened if I had always followed this rule? It cannot prove that something works, only refute it.

## Steps
1. **Hypothesis** with an economic reason. 2. Universe, frequency, rules. 3. Data as known at the time (**point in time**). 4. **Rolling window**: calibrate on the past (in-sample), trade the next period (out-of-sample), move on. 5. Results after costs. 6. Robustness.
$$\text{walk-forward:}\quad\text{estimate on }[t-T,t]\to\text{invest during }[t,t+1]\to t+1$$
**Combining several factors:** equal weights as benchmark, risk parity as an alternative.

## What to look at
Return, volatility, Sharpe, Sortino, maximum drawdown, hit rate, turnover, capacity; distribution over regimes (recession, high volatility); long and short side separately; information coefficient (Spearman's rank) and its decay over months.

## Traps
| Bias | What happens | Remedy |
|---|---|---|
| Survivorship | bankrupt companies missing | complete database |
| Look-ahead | figures used before publication | lag; point-in-time data |
| Data snooping | one of 100 ideas always works | higher threshold (t > 3), cross-validation |
| Sample selection | only a bull market | long history, other countries |
| Outliers | one day decides | winsorise, medians |
| Costs forgotten | turnover eats gain | realistic impact |
| Short selling | shares cannot be borrowed | check availability |

!! Example: how impressive is a Sharpe ratio of 1?
Ten years: $t=1\cdot\sqrt{10}=3.2$, very significant for *one* test. But as the best of 200 variants without any substance, one would expect about $\frac{2.75}{\sqrt{10}}=0.87$ by pure chance. Always ask how many attempts were made.
!!

## Simulation
Historical (bootstrap) :: Draw at random from actual past periods, with replacement. Keeps fat tails and correlations; contains nothing that has not already occurred.
Monte Carlo :: Draw from assumed distributions. Flexible; stands and falls with the assumption.
**Steps:** target variable → key variables → number of runs → distribution → random numbers (uniform → inverse distribution function) → result → repeat → statistics.
Better distributions than the normal one: **multivariate Student t** (fat tails), **skewed t**; mixtures. Dependence in extremes: **copulas**. In crises many correlations tend to 1, a normal distribution underestimates this.

**Sensitivity analysis:** repeat with another distribution: if risk parity has a drawdown of 12% with normal returns and 21% with skewed t, plan with the second.

**Scenario and stress tests:** real (2008, 2020, 2022) or invented; check at least one in which one's *own* assumptions fail (bonds and shares falling together).

## From test to reality
Expect half of the Sharpe ratio. Start small, trade on paper first, define in advance when to stop. If a strategy earned most of its return in two months, find out why.
` },
    institutions: {
      t: 'Institutional investors', d: 'pension funds, endowments, foundations, sovereign wealth funds, insurers, banks: liabilities, horizon, models of investing',
      x: String.raw`
What they have in common: large sums, long horizon, regulation, governance, dependence on people who invest *other people's* money (**agency**).

## Pension funds
**Defined benefit (DB):** liabilities depend on service, salary, life expectancy; measured with a discount rate.
$$\text{funded ratio}=\frac{\text{fair value of assets}}{\text{present value of liabilities}}$$
Greater ability to take risk: well funded, sponsor strong, sponsor's profits not correlated with the assets, young staff, low share of pensioners. Caution: the *lower* the funding, the greater the temptation and the smaller the ability.
**Defined contribution (DC):** individual accounts, often **target-date funds** with a glide path. The employee bears investment, inflation and **longevity** risk.
Return target: contributions + returns ≥ obligations.

## Sovereign wealth funds
| Type | Purpose | Investment |
|---|---|---|
| Stabilisation | cushion budget against commodity prices | liquid, short, anticyclical |
| Savings | wealth for later generations | shares, private markets |
| Development | infrastructure at home | domestic projects |
| Reserve | return on excess currency reserves | broad |
| Pension reserve | future pension burden | growth |
Governance: **Santiago Principles** (transparency, separation from politics).

## Endowments and foundations
Eternal horizon, preserve purchasing power, spend 4 to 5%. Requirement: return ≥ spending + inflation + costs: $4.5+2.5+0.5=7.5\%$.
Constant growth rule :: Last year + inflation.
Market value rule :: Percentage of the average value over 3 years.
**Hybrid (Yale)** :: $S_t=w\,S_{t-1}(1+\pi)+(1-w)\,s\,V_{t-1}$. Example: $0.7\cdot40\cdot1.03+0.3\cdot0.05\cdot900=28.84+13.5=42.3$ million.
Foundations in the USA must pay out at least 5%, have no new donations as a rule, are therefore more vulnerable.

## Banks and insurers
**Purpose:** pay obligations, earn a margin.
$$\Delta E=\Delta A-\Delta L,\qquad D_E=\frac AED_A-\left(\frac AE-1\right)D_L\frac{\Delta i}{\Delta y}$$
Bank: assets 100, equity 8, durations 2.5 and 1.8, equal rate changes: $D_E=12.5\cdot2.5-11.5\cdot1.8=10.6$. An increase of 1% costs 10.6% of equity.
Volatility of equity rises with leverage and falls with the correlation of assets and liabilities.
**Life insurers:** long duration; general account (conservative) and separate accounts (client bears risk). **Property insurers:** short, uncertain; high liquidity, tax-sensitive.

## Four models
| Model | Idea | Weakness |
|---|---|---|
| Norway | 70/30 public markets, passive, cheap | no premium for illiquidity |
| Endowment (Yale) | much private, external managers | needs access and scale; illiquid |
| Canada | large, internal teams, direct investments, reference portfolio | expensive to build up |
| Liability-driven | hedge + growth | opportunity cost |

## Governance decides
Investment committee, clear delegation, chief investment officer, benchmarks: strategic, policy, active. Costs in basis points. Political pressure, short-term reports and changes of committee are the largest enemies of long-term money.
!! Example of a mismatch
A pension fund with funding of 65%, sponsor from the steel industry, 60% shares (many cyclical). In a recession assets, contributions and jobs fall *together*. Better: fewer cyclical shares, more duration.
!!
` },
    swf: {
      t: 'Case: illiquid investments and enterprise risk', d: 'direct investments, infrastructure and private equity risk, political, currency, environmental and social risk, monitoring',
      x: String.raw`
Long-term investors hold assets that cannot be sold in a day: a toll road, a stake in a factory, a forest. Risk management here is not a formula but a sequence of questions.

## Which risks exist?
Financial :: Valuation (appraisals instead of prices), leverage and refinancing, currency (often not hedgeable for 20 years), interest rates.
Business :: Demand, competition, management, supply chain.
Construction and operation :: Cost overruns, delay, technology.
Political and legal :: Tariffs set by the state, expropriation, change of taxes, unenforceable contracts.
Partner :: Co-investors with other interests, corruption.
Environmental, social :: Pollution, working conditions, resettlement, climate.
Reputational :: Particularly heavy for public funds.

## Climate: two kinds
Physical risk :: Acute (storm, flood) and chronic (sea level, heat).
Transition risk :: New laws, carbon prices, technology, taste: **stranded assets**.
!! Example: carbon price
A cement plant emits 0.6 tonnes per tonne of cement and sells at 100 with a margin of 20. Carbon price 40: cost 24 per tonne. If only half can be passed on, the margin falls from 20 to 8. Value of the stake: −60%.
!!

## Enterprise view
Individually assessed risks add up differently than expected: a harbour in country X, a power plant in country Y, a mining company in Z may all depend on Chinese demand. Therefore aggregate by **drivers**, not by classes.
Tools: risk register, scenarios for each project (base, downside, disaster), limits per country and partner, **sensitivity of the equity value** to discount rate, demand, delay.

## Measuring risk without prices
Listed comparables adjusted for leverage; desmoothing; scenario values; duration of project cash flows. Do not enter "volatility 4%" in the model because the appraiser says so.

## Mitigation
| Risk | Measure |
|---|---|
| Political | investment protection treaty, insurance (MIGA), local partner, development bank as co-lender |
| Currency | local debt, indexed tariffs, partial hedge |
| Construction | fixed-price contract, performance bonds, experienced contractor |
| Demand | availability payments, minimum guarantee |
| Partner | board seats, vetoes, information rights, exit clauses (tag-along, put) |
| Environmental, social | assessment before the purchase, action plan, IFC Performance Standards, monitoring |

## Due diligence and life cycle
Before: site visits, legal opinion, technical report, environmental and social assessment, background check of partners. During: quarterly reports, board seat, covenants. At the end: exit route considered *from the beginning*.

!! Example: deciding under several criteria
Airport in an emerging market: expected return 14% in local currency, expected depreciation 4%, political risk premium required 3%, required return in home currency 9%. $\frac{1.14}{1.04}-1=9.6\%$, less than $9+3=12\%$. Rejected, or negotiated: a lower price, tariffs tied to the dollar, a guarantee.
!!

**Social licence:** a project against the will of the inhabitants is delayed or stopped; stakeholder engagement is risk management, not decoration.
` },
  },
});
