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
## From the ground up
An island has two shops: one sells umbrellas, the other sun cream. Each is a gamble: umbrellas earn 20 in a rainy year and nothing in a sunny one; for sun cream it is the reverse. Whoever owns one of the shops sleeps badly. Whoever owns half of each earns 10 *every* year, whatever the weather. Nobody has done anything to the shops. The risk has simply disappeared. That is the entire discovery of Harry Markowitz (1952): **risk is a property of the combination, not of the individual thing.**

In reality assets are not perfectly opposed; most rise and fall partly together. The measure of this is **correlation** $\rho$ between −1 and +1. The lesson is nevertheless robust: as long as $\rho$ is less than 1, the risk of the mixture is less than the average of the individual risks, while the return is exactly the average. The difference is free. It is often called the only free lunch in finance.

**From this follows a new question.** Not "is this share good?" but "what does it do to my portfolio?". A volatile asset that moves independently of everything else may *lower* total risk, a calm one that moves with the rest may not help at all.

**Drawing the picture.** Put risk on the horizontal axis and return on the vertical one. Each possible mixture is a point. The points form a cloud, whose upper left boundary is the **efficient frontier**: for this risk no more return is possible. Everything inside is waste. Now add a riskless investment. From it one can draw a straight line to any point; the steepest that still touches the frontier defines the **tangency portfolio**. And here something remarkable follows: *all investors, cautious or bold, should hold the same risky mixture*, and differ only in how much they keep in safe assets. The decision separates into two: what is the best mixture (mathematics), and how much of it do I tolerate (character).

**What does one need for it?** Expected returns, volatilities, correlations: for 100 shares 5,150 numbers. None of them is known. That the theory is so convincing and its application so difficult is a contradiction that accompanies all of portfolio management.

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

## How quickly does diversification work?
$$\sigma_p^2=\frac{\bar\sigma^2}{n}+\frac{n-1}{n}\,\overline{cov}$$
!! Example
Shares with 30% volatility each and correlation 0.25 to one another: covariance 0.0225. $n=1$: 30.0%; $n=5$: $\sqrt{0.018+0.018}=19.0\%$; $n=20$: 16.1%; $n=100$: 15.2%; limit $\sqrt{0.0225}=15.0\%$.
Half of the risk disappears with around 20 to 30 shares. The other half remains, however many are added: that is **systematic risk**, and only for this can one expect a reward.
!!
` },
    capm: {
      t: 'CAPM: the price of market risk', d: 'capital market line, beta, security market line, derivation, uses, performance measures, criticism',
      x: String.raw`
## From the ground up
Portfolio theory says what a wise investor should do. The **CAPM** asks: *what happens to prices if everybody does it?* If everyone holds the same risky mixture, it must be the market itself, for all existing shares are held by somebody. And if everyone owns the market, then only one thing matters about a single share: how much risk does it *contribute to the market*?

This is where beta comes from. A gold mine may be extremely volatile, but if it often rises when everything else falls, it makes the portfolio calmer. Investors are happy to pay for this, that is, content with a low expected return. An airline that falls doubly in every recession worsens the worst moments: nobody holds it without additional reward. So what counts is not how much something fluctuates but *with whom*.
$$E(R_i)=R_f+\beta_i\,[E(R_m)-R_f]$$

**Read the formula as a sentence:** "You receive the riskless rate for waiting, plus a payment for bearing risk which nobody can diversify away." Risk that can be diversified away is not rewarded: a doctor doesn't get paid extra for refusing to wear a seat belt.

**What is it good for?** As a yardstick: if a fund with a beta of 1.3 earned 11% while the market earned 9% and money 3%, then $3+1.3\cdot6=10.8$ would have been normal: alpha of 0.2: not a genius but leverage. As a price for projects: what return should a hotel investment bring?

**Is it true?** Only partly. Shares with low beta have earned more than predicted, those with high beta less. Small and cheap companies did better than the model permits. The "market" of the theory would include houses, education, and everything else, and cannot be observed (**Roll's critique**). And yet it is still used everywhere, as a map that omits a great deal but shows the direction: more risk that cannot be avoided, more return required.

## In detail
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

## CML and SML: two lines that are often confused
| | CML | SML |
|---|---|---|
| Horizontal axis | total risk $\sigma$ | beta |
| Who lies on it? | only efficient mixtures of market and money | *every* asset, if correctly priced |
| Slope | Sharpe ratio of the market | market risk premium |
| Used for | allocation | valuation of individual assets |
!! Example: above or below the line?
$R_f=3\%$, market 8%. Share X: beta 0.8, your forecast 8.2%; required $3+0.8\cdot5=7.0$: above the line: alpha +1.2: *too cheap*. Share Y: beta 1.5, forecast 9.5%; required 10.5: below: *too dear*, although its forecast return is higher.
!!
Beta estimate :: Slope of a regression of the share's returns on the market's: $\beta=\frac{cov(R_i,R_m)}{\sigma_m^2}=\rho\frac{\sigma_i}{\sigma_m}$. With $\rho=0.5$, $\sigma_i=36\%$, $\sigma_m=15\%$: 1.2.
` },
    factors: {
      t: 'Factor models', d: 'arbitrage pricing, macro, fundamental, statistical factors, Fama–French, uses: attribution, risk, tracking portfolios',
      x: String.raw`
## From the ground up
If you know the height of parents, you can predict that of children fairly well. If you know that oil has risen by 10%, you can predict something about airlines. Behind thousands of share prices there are a few common causes; a **factor model** makes them visible. It says: a return consists of what comes from common forces, plus what is peculiar to this company.

**Why is that useful?** First for *counting*: with 1,000 shares there are half a million correlations, impossible to estimate. With five factors there remain 5,000 sensitivities and 15 correlations. Second for *understanding*: a portfolio of 40 shares may look varied, but if all 40 depend on low interest rates, it is one bet. Third for *judging*: a manager who beat the market by 3% by holding small cheap companies can be replaced by an inexpensive index of small cheap companies.

**Three ways to find factors.** *Macroeconomic*: growth, inflation, interest rates: the factors are known, sensitivities are estimated. *Fundamental*: properties of companies: size, valuation, profitability, momentum: here the sensitivities (properties) are known and the factor returns estimated. *Statistical*: a computer searches for common movements without knowing names: fits perfectly, explains nothing.

**Arbitrage pricing theory** replaces the bold assumption of CAPM ("all optimise the same way") with a modest one: *two things with the same risk must have the same price*. If a portfolio with sensitivities (1.0; 0.5) yields more than another with the same, buy the first, sell the second: profit without risk. Hence expected returns must be linear in the sensitivities. What the factors are, the theory leaves open: a strength and a weakness.

**Why do factors pay?** Two explanations. *Risk*: cheap companies are fragile and suffer in recessions; the premium is a wage for discomfort. *Behaviour*: people overpay for exciting stories. In the first case the premium remains; in the second it can vanish as soon as everybody knows. Whoever invests in a factor should have decided which explanation they believe, because in the tenth bad year they will need it.

## In detail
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

## Building with factors
!! Example: arbitrage step by step
Two factors. Portfolios: A (b₁ 1.0, b₂ 0.5) expected 9.0%; B (0.4, 1.1) 9.0%; money 3%. Premiums: $1.0\lambda_1+0.5\lambda_2=6$; $0.4\lambda_1+1.1\lambda_2=6$. Solution: $\lambda_1=4.0$, $\lambda_2=4.0$.
Portfolio C (0.7, 0.8) should yield $3+2.8+3.2=9.0\%$. If C is offered at 9.8%: buy C, sell half A and half B: sensitivities cancel out: 0.8% without factor risk (and without own money).
!!
Pure factor portfolio :: Sensitivity 1 to one factor, 0 to the others.
Fama–French :: Market, size (SMB), value (HML); later profitability (RMW), investment (CMA).
Carhart :: Adds momentum (UMD).
Active risk split :: $\text{active risk}^2=\text{active factor risk}+\text{active specific risk}$: shows whether a manager bets on styles or on companies.
` },
    process: {
      t: 'Portfolio process and investment policy', d: 'planning, execution, feedback; investment policy statement, objectives, constraints, types of investors and funds',
      x: String.raw`
## From the ground up
Before a doctor prescribes something, there is a conversation. Investing without it is common, and the cause of most disappointments: the product was not bad, it did not suit the person. That is why portfolio management starts not with securities but with two questions: *what is the money for?* and *what can and will you bear?*

**The second question consists of two**, which are regularly confused. *Ability* is arithmetic: how long is the horizon, how large is wealth compared with expenses, how secure is income? *Willingness* is character: does someone sleep at −25%? A wealthy young doctor can have high ability and little willingness; an elderly gambler the opposite. The more cautious of the two decides. If willingness is lower than ability, one may explain; if ability is lower, one must protect.

**Why write it down?** The **investment policy statement** looks like bureaucracy. Its purpose becomes clear in the worst week of a decade. Then everybody wants to sell, and there is a document, written on a calm day by the same person, that says: "If shares fall below 50%, we buy." It protects clients from their feelings, and advisers from complaints.

**Planning, execution, feedback** is a cycle. Planning: goals, limits, long-term weights. Execution: choose securities, buy cheaply. Feedback: Has the life of the client changed? Have weights drifted? Did the result come from where we expected? Many think execution is the main thing. Studies show the opposite: the long-term division between asset classes explains by far the largest part of a portfolio's fluctuations over time.

## In detail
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

## Objectives and constraints in one example
!! Example
Couple, both 50; savings 600,000; save 30,000 a year; from 65 they want 48,000 a year beyond their pension, in today's money; inflation 2%; house paid off.
*Need at 65:* $48{,}000\cdot1.02^{15}=64{,}600$ a year; at a withdrawal rate of 3.7%: 1.75 million. *Required return:* with 5% nominal: $600\cdot2.079+30\cdot21.58=1{,}895$ thousand ✓; with 4%: $600\cdot1.801+30\cdot20.02=1{,}681$: just short. So about 4.3% is needed: 40 to 50% shares are sufficient; 80% would be taking a risk that brings nothing they need.
!!
Constraints (LLTTU) :: Liquidity, legal, time horizon, taxes, unique circumstances.
Pooled investments :: Mutual funds (open: shares issued and redeemed daily at net asset value; closed: fixed number, traded on the exchange at a premium or discount), ETFs, separately managed accounts, hedge funds, private equity.
` },
    behav: {
      t: 'Behavioural finance', d: 'cognitive errors and emotional biases one by one, remedies, bounded rationality, investor types, effect on markets',
      x: String.raw`
## From the ground up
Answer quickly: a bat and a ball cost 1.10 together; the bat costs 1 more than the ball. What does the ball cost? Most say 0.10. The correct answer is 0.05. What is interesting is not the mistake but how *certain* it feels. Our mind has a fast system, which recognises faces and catches balls, and a slow one, which calculates. The fast one answers first, and the slow one is lazy. **Behavioural finance** studies what happens when the fast system makes money decisions.

**Two kinds of errors.** *Cognitive* errors arise from faulty thinking: wrong statistics, wrong memory. They can be corrected: explanation, checklist, a calculation. *Emotional* biases arise from feelings: fear of loss, pride, greed. They cannot be argued away; one can only arrange matters so that they do less harm (automatic saving, fixed rules, smaller positions).

**Loss hurts twice as much as gain pleases.** Kahneman and Tversky found in experiments: people reject a bet with 50% chance of +100 and 50% of −100, and most accept only at about +200. From this follow half of the known oddities. We sell winners too early (secure the pleasure!) and keep losers too long (as long as I don't sell, it isn't a loss). We look at the purchase price, although the market does not know it. We become *reckless* when we are behind.

**We see patterns in chance.** Three good years are "talent". After five times red, black is "due". We remember our successes as skill, failures as bad luck, and so conclude after ten years that we are above average. In one survey three quarters of fund managers thought so.

**And the market?** One might hope that errors cancel out. They do not if everybody makes the *same* mistake at the *same* time: then bubbles and crashes arise. This does not mean that beating the market is easy: knowing that a bubble exists does not tell you when it bursts.

## In detail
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

## Prospect theory in figures
$$v(x)=x^{0.88}\ (x\ge0),\qquad v(x)=-2.25\,(-x)^{0.88}\ (x\lt0)$$
!! Example
Gain of 100: $+57.5$. Loss of 100: $-129.5$. A bet with equal chances of +100 and −100 *feels* like −36; for it to feel neutral, the gain must be about 251.
Who looks at the portfolio daily sees losses on 47% of days, who looks once a year in 25% of cases: the *same* investment feels worse the more often one looks (**myopic loss aversion**). Advice: look less often.
!!
**Which bias is it?**
- "I knew it would happen": hindsight.
- "I only read what confirms me": confirmation.
- "It was 80 once, so it's cheap at 50": anchoring.
- "I inherited it from my father": endowment.
- "Everybody has it": herding.
- "I'd rather do nothing": status quo, regret aversion.
` },
    cme: {
      t: 'Capital market expectations', d: 'framework, forecasting traps, growth, cycle, building blocks for bonds, shares, property, currencies, volatility',
      x: String.raw`
## From the ground up
Every plan for the next twenty years needs an answer to an impossible question: what will shares, bonds and property bring? Nobody knows. But "nobody knows" is not an excuse for simply taking the average of the past ten years, because that is also a forecast, and usually a bad one. **Capital market expectations** are the art of being *reasonably* wrong.

**Why the past misleads.** Between 1982 and 2020 bond yields fell from 15 to below 1%. Prices rose; a bond investor earned about 8% a year. Whoever extrapolated this expected 8% from something that yielded 1%: mathematically impossible. The best estimate for the return on a bond over ten years is almost trivial: *its yield today*. Similarly with shares: what they brought in the past includes the increase in valuation, which cannot be repeated without limit.

**Better: assemble from building blocks.** Shares give you three things: dividends (and buybacks), growth in profits, change in valuation. The first you can read off, the second is limited by the economy, the third is best assumed to be zero, or slightly towards the normal. Bonds: real rate + expected inflation + premium for term + premium for credit − expected defaults. Each block can be discussed separately, and nobody can sneak in 12% without saying where it is to come from.

**Rules of modesty.** *Consistent*: do not expect high inflation for shares and low for bonds. *Shrink* estimates towards a common value: extreme historical figures are mostly chance. *Distinguish regimes*: before and after the change of a monetary policy are different worlds. *Give ranges*, not decimals. And look for what has not yet happened: whoever measures volatility in quiet years underestimates.

**The cycle for shorter horizons.** Over one to three years the state of the economy counts more than valuation: early recovery favours small companies and cyclical ones, late boom commodities, recession government bonds. Over ten years valuation dominates. Whoever does not state the horizon of a forecast has not said anything.

## In detail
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

## Building blocks with figures
!! Example
*Shares:* dividend yield 1.8% + net buybacks 0.7% + inflation 2.2% + real profit growth 1.5% + change in valuation (P/E from 21 to 18 over ten years: $\left(\frac{18}{21}\right)^{0.1}-1=-1.5\%$) $=4.7\%$.
*Corporate bonds:* real rate 1.4% + inflation 2.2% + term 0.5% + spread 1.5% − defaults 0.4% $=5.2\%$.
Surprise: in this example bonds bring more. Not a printing error, but a consequence of a high starting valuation. Whoever does not like it should say *which block* is wrong.
!!
Grinold–Kroner :: $E(R)\approx\frac DP-\Delta S+i+g+\Delta PE$.
Risk premium approach :: $RP_i=\sigma_i\cdot\rho_{i,m}\cdot\text{Sharpe}_m$ plus illiquidity premium (Singer–Terhaar).
Shrinkage :: Weighted average of historical covariance matrix and a simple target matrix.
` },
    alloc: {
      t: 'Principles of asset allocation', d: 'economic balance sheet, three approaches, governance, strategic allocation, risk budgets, passive or active, glide path',
      x: String.raw`
## From the ground up
Imagine two people with identical portfolios of 500,000. One is a tenured teacher of 35, the other a self-employed estate agent of 58. Should they invest alike? Clearly not, although their *financial* wealth is the same. What is missing is the invisible part of the balance sheet: the teacher's future salaries are worth perhaps 900,000 and behave like a bond. The agent's income over seven years behaves like shares in property. **Asset allocation** begins with this *complete* balance sheet, not with the bank statement.

**Three ways of thinking.** *Assets only*: how do I get the best mixture of return and risk? The most common, suits those without fixed obligations. *With liabilities*: a pension fund does not have the aim of being rich but of being able to pay. What counts is the difference between assets and obligations; a long bond that fluctuates violently may be *riskless* for it, since the obligation fluctuates likewise. *By goals*: a family has several purses: safe money for necessities, balanced for desired things, adventurous for dreams. Mathematically not optimal, humanly convincing: each part has a purpose and a deadline.

**Strategic and tactical.** The strategic mix is the answer to "what suits us for ten years?". Tactical deviations answer "is something unusual now?". The first is indispensable. The second is optional, and one should ask who on the other side of the trade is wrong.

**Why rebalance?** Without intervention the portfolio follows what has risen: 60% shares become 75% after good years, that is, *most risk just before the fall*. Going back to the target is uncomfortable, since one sells what is loved and buys what is hated. That is precisely why it works. How wide the range? Wider with high costs and volatile *remaining* assets with high correlation; narrower with a volatile class.

**Who decides?** Many poor results come not from poor ideas but unclear responsibilities. Good **governance** says: the board decides on goals and long-term mix, the investment staff on implementation, specialists on securities; and everyone knows by what they are judged.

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

## Risk budget
$$RC_i=w_i\,\frac{cov(R_i,R_p)}{\sigma_p}$$
!! Example
60% shares (16%), 40% bonds (6%), correlation 0.1. Variance $0.6^2\cdot256+0.4^2\cdot36+2\cdot0.24\cdot0.1\cdot96=92.2+5.8+4.6=102.5$: $\sigma=10.1\%$. Contribution of shares $\frac{92.2+2.3}{102.5}=92\%$. A "balanced" portfolio is in truth a portfolio of shares. Equal contributions would need weights of about 27% to 73%.
!!
Glide path :: Share quota falls with age (rule of thumb "110 minus age"), because human capital, the bond-like part, is being used up.
` },
    optim: {
      t: 'Optimisation in practice', d: 'weaknesses of mean–variance, reverse optimisation, Black–Litterman, resampling, risk parity, surplus and goals-based methods',
      x: String.raw`
## From the ground up
Give a computer expected returns, risks and correlations, and it will give you the best portfolio. The result is usually absurd: 73% in Danish bonds, 27% in a commodity, nothing in anything else. Why does correct mathematics give foolish advice? Because the machine takes the inputs literally. If you estimate shares at 7.1% and property at 7.3%, for you this is the same; for the optimiser it is an invitation to buy only property. It doesn't find the best investment, but *the one whose return you have overestimated most*.

**Ways out**, sorted by idea. *Forbid extremes*: minimum and maximum weights. Works, but then the result is mainly the limits. *Think backwards*: if the market as a whole is reasonably priced, its weights reveal which returns would make them optimal (**reverse optimisation**). One starts from these and only changes where one has an opinion of one's own, more strongly the more certain one is: this is **Black–Litterman**. *Roll the dice often*: draw many possible inputs, optimise each time, average the results (**resampling**): smoother, more diversified. *Do without returns entirely*: everything receives the same share of risk (**risk parity**), or simply 1/n. Remarkable: 1/n has beaten most complicated methods in tests, because it makes no estimation errors.

**What is one really optimising?** Volatility treats a surprise upward like one downward. For someone with obligations, the surplus counts; for someone with goals, the probability of reaching them. The method should follow the question, not the software.

**How should an optimiser be used?** As a conversation partner: What would have to be true for 10% property to be right? What happens if correlation rises? Near the optimum the curve is flat: portfolios that look very different are almost equally good. That is good news: *you don't need to be exact, but you shouldn't be far off.*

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

## Backwards from the weights
$$\Pi=\lambda\,\Sigma\,w$$
!! Example
Two classes, weights 60/40, volatilities 16% and 6%, correlation 0.1; risk aversion $\lambda=3$. $\Pi_1=3\,(0.0256\cdot0.6+0.00096\cdot0.4)=4.7\%$; $\Pi_2=3\,(0.00096\cdot0.6+0.0036\cdot0.4)=0.6\%$ above the riskless rate. So whoever holds 60/40 implicitly believes in these premiums.
Now your view: "bonds will bring 1.5%", certainty 50%: the estimate moves halfway: 1.05%. New optimal weights rise moderately towards bonds, instead of jumping to 100%.
!!
Goals-based :: For each goal a module with the lowest cost at the required probability of success: 95% for the children's education, 60% for the holiday house.
Surplus optimisation :: Maximise $E(R_s)-\frac{\lambda}{2}\sigma_s^2$ with $R_s=\frac{\Delta A-\Delta L}{A_0}$: reveals long bonds as low-risk for pension funds.
` },
    constraints: {
      t: 'Real-world constraints, taxes and tactical shifts', d: 'size, liquidity, horizon, regulation, after-tax optimisation, asset location, tactical allocation, behavioural errors',
      x: String.raw`
## From the ground up
In theory everybody can buy anything, in any amount, at any time, without tax. In practice there is a foundation with 8 million that would like private equity but receives no access; a pension fund with 200 billion that would move the price itself; an insurer whom the law forbids certain things; and a private person who loses a quarter of each gain to the tax office. An allocation that ignores this is not a plan but a drawing.

**Size cuts both ways.** Small: no access, high fees per euro, no staff of one's own. Large: good conditions, but each good idea is too small. If a manager can invest 200 million sensibly and you need to invest 50 billion, this idea does not change your result. Large investors therefore end up with index funds, their own teams, and direct investments.

**Liquidity is not a property of an asset but a relationship** between it and your obligations. A forest is illiquid; for a university which spends 4% a year it does not matter; for a fund with daily redemption it is a disaster. So determine first how much money could be needed in the worst year, and from this the upper limit for what is hard to sell.

**Tax changes risk as well as return.** If the state takes 25% of gains and shares in losses, it is a silent partner: both return *and* risk fall by a quarter. This is why a taxable investor may hold *more* risky assets before tax for the same risk after tax. And one can choose where to put what (**asset location**): what produces heavily taxed income in the tax-free account, what grows quietly in the taxable one.

**Leaving the plan on purpose.** Tactical shifts promise additional return, but their costs (trading, tax, error) are certain and gains uncertain. Rules help: maximum deviation, reasons in writing, an end date. *Time horizon* finally is no permission to disregard risk: over twenty years the *average* return becomes more certain, but the range of *final wealth* wider.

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

## After-tax thinking
!! Example
Taxable account 600,000, retirement account 400,000 (taxed at 30% on withdrawal). Before tax 60/40. After tax the second is worth only 280,000. If all bonds are in the retirement account: true allocation $\frac{600}{880}=68\%$ shares rather than 60%.
Rebalancing bands: before-tax ±5%; at 20% capital gains tax: $\frac{5}{1-0.2}=6.25\%$, because each percentage point before tax changes less after tax.
!!
Statutory limits :: Insurers (capital charges for shares), pension funds (funding ratio), foundations in the USA (5% minimum payout), sovereign funds (politics).
` },
    active: {
      t: 'Active management in theory', d: 'value added, active share, tracking error, information ratio, fundamental law, optimal risk, market timing, limits',
      x: String.raw`
## From the ground up
For every person who beats the market there must be one who is beaten: before costs active management is a **zero-sum game**, after costs a negative one. This is not an opinion but arithmetic. Hence anyone who pays an active manager should have an answer to two questions: *why should this one win?* and *against whom?*

**What is to be measured?** Not return but the *difference* from a passive alternative. Every active manager can be thought of as an index fund plus a list of bets: "2% more of this, 3% less of that". These differences add up to zero. If the bets go well: positive **active return**. How bold were they? **Active share** counts how much of the portfolio differs from the index; **active risk** (tracking error) how strongly the result fluctuates because of it. Someone who charges high fees and has an active share of 25% sells an index fund with a fancy name (**closet indexing**).

**What does success depend on?** Grinold's **fundamental law** gives a surprisingly simple answer: on *how good* the forecasts are (information coefficient), on *how many independent ones* are made (breadth), and on *how freely* they can be implemented (transfer coefficient). Think of a casino: its advantage per game is tiny, but it plays a million times. A manager with one big idea a year needs to be a prophet; one with a thousand small ones merely has to be slightly better than chance.

**The word "independent" is the trap.** Buying forty bank shares because one expects rising rates is *one* bet. Increasing breadth by looking more often at the same signal does not increase it.

**How much risk to take?** For a given skill there is an optimum: active risk = information ratio ÷ (2 × aversion). Whoever is better may be bolder. And because a client can combine index and active fund as desired, only the information ratio of the active part matters, not how high its risk is.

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

## The law in figures
$$IR=TC\cdot IC\cdot\sqrt{BR},\qquad E(R_A)=IR\cdot\sigma_A,\qquad SR_P^2=SR_B^2+IR^2$$
!! Example
*Stock picker:* IC 0.05, 200 independent decisions, TC 0.6 (no short selling): $IR=0.6\cdot0.05\cdot14.1=0.42$. With active risk of 4%: 1.7% extra return. *Market timer:* IC 0.15, 4 decisions a year: $0.15\cdot2=0.30$. Three times as skilful, less successful.
Combined with a benchmark whose Sharpe ratio is 0.40: $\sqrt{0.16+0.18}=0.58$. Optimal active risk $\frac{0.42}{0.40}\cdot16\%=16.8\%$ if the market's volatility is 16%: far more than any committee tolerates; with 4% only part of the potential is used.
An IC of 0.05 corresponds to being right in 52.5% of cases.
!!
` },
    passive: {
      t: 'Index investing and ETFs', d: 'reasons, replication, tracking error, factor-based indexes, ETF mechanics, costs, securities lending',
      x: String.raw`
## From the ground up
In 1975 John Bogle founded a fund that didn't even try to be good. It simply bought everything. Competitors laughed: "Who wants to be average?" The answer took decades to sink in: *average before costs is above average after costs*. If the market brings 7% and the average active fund charges 1%, the "average" index fund with 0.05% beats most of them, year after year, without anyone having to be clever.

**What does "passive" mean?** To follow a rule that is transparent and requires no judgement. It does not mean "without decisions": the choice of index is an active decision, and so-called *smart beta* indexes (cheap, small, low-risk, high-dividend) are active ideas in passive packaging.

**How do you copy an index?** *Fully*: buy all in the right proportions: easy with 500 large companies. *By sample*: with 8,000 bonds, half of which are never traded, one buys 600 which together have the same properties (duration, rating, countries). *Synthetically*: a bank promises the return by swap: exact, but there is a counterparty. The remaining deviation (**tracking error**) comes from fees, cash lying around, sampling, taxes, and it is reduced by lending securities.

**What is the trick with ETFs?** Ordinary funds are bought from the company once a day. ETFs are traded all day like shares. What prevents the price from drifting away from the content? *Authorised participants*: when the ETF is dearer than its contents, they buy the shares, exchange them for new ETF units and sell these. The profit from this keeps the price in line. As a side effect no securities need to be sold, which in some countries saves tax.

**Is there a downside?** If everybody were passive, nobody would look for right prices. We are far from this, but certain effects are real: shares that enter an index rise without reason; a few large providers vote at nearly all general meetings; and in an index weighted by value one holds most of what is currently most expensive.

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

## Sources of deviation
!! Example
Index 8.00%. Fee −0.10; taxes on foreign dividends −0.12; transaction costs of rebalancing −0.04; cash (0.5% at 8% less 3%) −0.03; sampling +0.02; securities lending +0.05. Fund **7.78%**: **tracking difference** −0.22. Whoever compares only fees (0.10 against 0.07) overlooks the larger items.
Over 30 years on 100,000: 8.00% → 1,006,000; 7.78% → 947,000; an active fund with 6.8%: 720,000.
!!
Full replication versus number of securities: with more small, illiquid ones the error falls at first and then *rises*, as trading costs outweigh the benefit.
Derivatives overlay :: Futures provide market exposure for incoming money immediately; rolled quarterly; basis risk.
` },
    activeeq: {
      t: 'Active equity strategies', d: 'fundamental and quantitative, bottom-up styles, top-down, factor, activist, statistical arbitrage, event-driven, style analysis',
      x: String.raw`
## From the ground up
Two people examine the same share. One has visited the factory, spoken to former employees and read twelve annual reports. The other has never heard the name of the company; it was number 37 on a list computed from 3,000 shares according to 40 characteristics. Both buy. They represent the two great schools of active management: **fundamental** (deep, few, judgement) and **quantitative** (broad, many, rules).

**Neither is superior; they make different mistakes.** The visitor may fall in love with the story and be charmed by the boss. The list knows no love, but neither does it know that the factory burned down yesterday. The first has few decisions with (hopefully) large advantage, the second a thousand with a tiny one. The fundamental manager worries about the *individual* company, the quantitative one about whether the *rule* still works.

**What do they look for?** *Value*: price low against what is there; earns when pessimism was exaggerated; dangerous if it was justified (**value trap**). *Growth*: high price for even higher future; earns if reality exceeds expectations. *Quality*: solid companies at any price? *Momentum*: what has risen continues for some months: probably because news is digested slowly. *Special situations*: mergers, separations, restructuring. *Activism*: do not wait for improvement but force it: buy 5%, demand seats on the board, sell a division.

**Style is a question of environment.** Over ten years value may lag growth by 60% and then make it all up in two. Someone who chooses managers by the last three years always chooses the style that has just ended. So: know which style a manager follows, and judge by comparison with it.

**How does one recognise the true style?** Do not read the brochure; calculate. *From holdings*: what price-earnings ratio, what size do the shares have? Exact, but a snapshot. *From returns*: which mixture of style indexes best explains the monthly returns? Rough, but available for everyone.

## In detail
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

## Building a quantitative factor
!! Example
500 shares, sorted by price/book. Buy the cheapest tenth, sell the dearest: the difference is the factor's return. Test: average 0.35% a month, standard deviation 3.4%, 240 months: $t=\frac{0.35}{3.4/\sqrt{240}}=1.6$: not enough. Combined with quality (correlation −0.4) each half: average 0.33, deviation about 1.9%: $t=2.7$. Combination achieves what no single one manages.
Pitfalls: **look-ahead** (annual figures were known only in March), **survivorship** (bankrupt firms are missing in the database), **costs** (turnover 60% a year at 0.4% = 0.24).
!!
Statistical arbitrage, pairs trading :: Two related shares drift apart; bet on return. The danger: they had a reason.
Market microstructure :: Imbalance between buy and sell orders over seconds or minutes.
` },
    construct: {
      t: 'Building active portfolios', d: 'three building blocks, risk budget, alpha refinement, costs and capacity, long-only, long-short, market-neutral',
      x: String.raw`
## From the ground up
You have twenty good ideas. Is a good portfolio made by simply buying all twenty equally? No: just as a team isn't created by hiring the twenty best strikers. **Portfolio construction** decides how ideas become positions, and it can halve or double the result with the same ideas.

**First: how sure am I, and how much does it fluctuate?** An idea with twice the conviction deserves more weight; one with twice the volatility less. Rule: position ∝ alpha ÷ variance. Second: *what do the ideas have in common?* If fifteen of twenty benefit from a weak currency, you have not twenty bets but six. Third: *what does implementation cost?* An idea with 1% advantage in a share that costs 1.2% to buy and sell is not an idea.

**The straitjacket "long only".** Someone who may not sell short can express a negative opinion about a company with 0.1% weight in the index only by... 0.1%. Positive opinions can be expressed fully, negative ones hardly at all. Half of the knowledge is wasted (that is the *transfer coefficient*). *130/30* funds loosen this: sell 30 short, use the money for 30 additional purchases. *Market-neutral* funds go to the end: equal amounts long and short, only the difference between good and bad counts.

**But short selling is not a mirror image of buying.** A share you own can fall by 100% at most; one you have sold can rise without limit. When you're right with a purchase, the position grows; when you're *wrong* with a short sale, it grows. Added to this are borrowing fees and the risk of recall. So short positions are smaller and more numerous.

**Capacity** is the quiet enemy: with 100 million the strategy works; with 10 billion the manager moves the price itself. Many excellent records come from the time when the fund was small.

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

## From idea to weight
!! Example
Refined alpha: $\alpha=IC\cdot\sigma\cdot\text{score}$. Share A: specific volatility 25%, score +1.5; B: 40%, score +1.5; IC 0.06. $\alpha_A=2.25\%$, $\alpha_B=3.6\%$. Weights ∝ $\frac{\alpha}{\sigma^2}$: A $\frac{0.0225}{0.0625}=0.36$; B $\frac{0.036}{0.16}=0.225$. B has the higher expected gain but the *smaller* position.
Costs: B 0.9% in and out, holding period 6 months: 1.8% a year: half of the alpha is gone.
!!
Risk limits: heuristic (maximum 3% per share, 20% per sector) and formal (VaR, active risk). The former are cruder but survive if the model is wrong.
Well-constructed :: Achieves the promised exposure with the least risk: compare two portfolios with the same return and factor exposure: the one with lower absolute and active risk is better.
` },
    fimanage: {
      t: 'Managing bond portfolios', d: 'roles, mandates, immunisation, duration gap, indexing, return decomposition, leverage, taxes, yield curve strategies',
      x: String.raw`
## From the ground up
Someone who manages shares thinks about *companies*. Someone who manages bonds mainly thinks about *time*: when does money arrive, when is it needed? A bond is a schedule. That is why bond management has its own logic and its own craft.

**Two tasks.** *Fulfil obligations*: an insurer has to pay 100 million in seven years. It doesn't want to be rich but certain. *Beat (or match) an index*: a fund is to earn as much as the bond market, or a little more.

**For the first task there are two ways.** The simple one: buy bonds whose payments exactly match the obligations: **cash-flow matching**. Then interest rates don't matter. Expensive and inflexible, but one sleeps well. The clever one: make assets and obligations *equally sensitive* to rates: **duration matching**. If rates fall, both rise. Why does it work? When rates rise, bonds lose value, but coupons are reinvested at better rates; at one particular horizon the two effects cancel out exactly: this horizon is the Macaulay duration. The price: one has to adjust constantly, because duration changes with time and rates, and it protects fully only against parallel shifts.

**For the second task** there are only a few levers, and it is useful to know them by name: *duration* (longer than the index if one expects falling rates), *curve* (short and long, or the middle?), *sectors and credit* (more corporate bonds?), *selection*, and *rolldown*: with a steep curve a bond gains simply by growing older. Most managers earn over decades mainly by a constant surplus of credit risk, which works well until it doesn't.

**A practical difference:** shares are on the exchange. Of 50,000 bonds most don't trade at all on a given day. The price on the screen is an estimate; whoever has to sell will find out what it is worth. So a good part of bond management consists of not having to sell.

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

## Return of a bond portfolio dissected
!! Example
Yield 4.2%, duration 5.5, convexity 38, steep curve: rolldown +0.4%. Expected change of yield +0.3%, spread widening 0.1% (spread duration 5.0), expected defaults 0.15%, currency −0.5%.
$4.2+0.4-5.5\cdot0.3+\tfrac12\cdot38\cdot0.003^2\cdot100-5.0\cdot0.1-0.15-0.5=1.8\%$.
The convexity term adds 0.02. Largest item: −1.65 from the rate forecast: so whoever is unsure should ask what happens at ±0.5.
!!
!! Example: leverage
Return on assets 4.8%, repo at 4.1%, 40% borrowed relative to own capital: $4.8+0.4\cdot(4.8-4.1)=5.08\%$: a small gain, but duration 7.7 instead of 5.5.
!!
` },
    trade: {
      t: 'Trading and transaction costs', d: 'motives, benchmarks, algorithms, implementation shortfall, high-frequency trading, bond and currency markets, abuse, policy',
      x: String.raw`
## From the ground up
You see a price of 50.00 and want to buy 100,000 shares. When you are done, you have paid 50.31 on average. Where did 31,000 go? Nobody sent an invoice. These are **implicit costs**, and for large investors they far exceed commissions.

**Three things happen at once.** You cross the *spread*. You *move the market*: after buying the first 5,000 the cheap offers are gone, and others notice that somebody is hungry. And *time passes*: while you buy slowly in order not to be noticed, the price may run away. So the trader's dilemma: **haste costs impact, patience costs risk.** The right speed depends on why you are trading. News that will be public tomorrow: quickly. Rebalancing of a pension fund: slowly.

**How does one measure whether trading was good?** Compare with an honest reference. The closing price is easily influenced; the average price of the day (VWAP) can be reached simply by trading in proportion, and hides one's own influence. The most honest method: compare with the price at the *moment of decision*, and count everything, even what was *not* bought: **implementation shortfall**. It forces one to recognise that hesitation costs too.

**Machines do most of the work.** An algorithm divides the order: evenly over the day (TWAP), with the volume (VWAP, participation), hurrying at the beginning (arrival price), or hidden in places without display (**dark pools**). Choice depends on size compared with daily volume: below 5% harmless, above 25% delicate.

**Bonds and currencies** have no central exchange: you ask three dealers for quotes. Who asks reveals an intention. Hence size and silence matter there even more.

## In detail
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

## Implementation shortfall
!! Example
Decision to buy 100,000 at 50.00. Order placed the next morning at 50.10. Bought: 80,000 at an average of 50.30; commission 0.02 per share. Close 50.80: rest cancelled.
Paper gain: $100{,}000\cdot0.80=80{,}000$. Real: $80{,}000\cdot(50.80-50.30)-1{,}600=38{,}400$. Shortfall **41,600** = 83 basis points of 5 million.
*Delay* $80{,}000\cdot0.10=8{,}000$; *trading* $80{,}000\cdot0.20=16{,}000$; *opportunity* $20{,}000\cdot0.80=16{,}000$; *fee* 1,600. Sum 41,600 ✓. The opportunity cost is as large as the impact: trading more quickly would have been better.
!!
Market-adjusted cost :: Shortfall − beta × market movement: if the market rose by 0.6%, a large part of the 83 basis points isn't the trader's fault.
Abuse :: Front running, spoofing, layering, marking the close: see the ethics chapters.
` },
    perf: {
      t: 'Measuring return and appraising it', d: 'time- and money-weighted, attribution of equity and bond portfolios, benchmarks, risk-adjusted measures, capture, drawdown',
      x: String.raw`
## From the ground up
A fund advertises "+100%, −50%: average +25%!" Whoever invested 100 had 200, then 100. Actual return: zero. Before one discusses whether a manager is good, one has to be able to calculate without being fooled. **Performance measurement** answers three questions in this order: how much, why, and was it skill?

**How much?** There are two correct answers, depending on whom you ask about. If money comes in and goes out, the *manager* should not be responsible for its timing: calculate the return of each sub-period and link them: **time-weighted**. The *investor's* experience, however, depends on when they invested how much: **money-weighted** (IRR). If a fund earned 40% with 10 million and then lost 10% with 1 billion, the manager's figure is +26%, and the investors as a group lost a fortune.

**Why?** Attribution dissects the difference from the benchmark. For shares: did the manager *weight* the right sectors (allocation), and choose the right shares *within* them (selection)? For bonds: duration, curve, spreads. The dissection should fit how decisions are made: a manager who picks companies should not be judged by sectors that merely result from this.

**Skill or luck?** Here it gets uncomfortable. A coin tossed by 1,000 people ten times: on average one person throws heads ten times, and gives interviews. An information ratio of 0.5 (very good!) needs *sixteen years* to be statistically distinguishable from chance. This is why one looks not only at figures but at the process behind them.

**The wrong benchmark ruins everything.** It should be known in advance, investable, measurable, unambiguous, and suitable for the style. "Better than 90% of competitors" isn't one: nobody can buy it.

## In detail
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

## Attribution calculated
!! Example
| Sector | Weight P | Weight B | Return P | Return B |
|---|---|---|---|---|
| Technology | 40% | 25% | 14% | 12% |
| Banks | 20% | 35% | 5% | 6% |
| Consumer | 40% | 40% | 9% | 7% |
Fund $5.6+1.0+3.6=10.2$; benchmark $3.0+2.1+2.8=7.9$; difference **+2.3**.
*Allocation* $\sum(w_P-w_B)(R_{B,i}-R_B)$: $0.15\cdot4.1+(-0.15)(-1.9)+0=0.90$. *Selection* $\sum w_B(R_P-R_B)$: $0.5-0.35+0.8=0.95$. *Interaction* $0.15\cdot2+(-0.15)(-1)=0.45$. Sum 2.30 ✓.
!!
Appraisal ratio, Sortino, capture ratio, drawdown :: Four different questions: skill per specific risk; per downside deviation; participation in good and bad months; worst period. If they contradict each other, the return distribution isn't normal.
` },
    manager: {
      t: 'Selecting managers', d: 'universe, types of error, quantitative and qualitative due diligence, style, fees as options, terms',
      x: String.raw`
## From the ground up
Choosing a manager is like choosing a surgeon: you can't judge the operation, only the signs. Everyone looks first at past results. They are the least reliable guide: among the best quarter of funds over five years, barely more than a quarter are among the best again in the following five.

**So what should one look at?** At what comes *before* results. *Philosophy*: what does the manager believe about why prices are wrong? If this isn't clear, success was chance. *Process*: is the belief translated into repeatable steps? *People*: who does it, do they stay, what are they paid for? *Portfolio*: does it contain what the philosophy promises? The four should fit together like a story without contradictions. Results come last, as a check: do they look as the process would lead one to expect? A value manager who shone in a growth boom should make you suspicious.

**Two kinds of mistakes, unequally painful.** Hiring a poor one: visible, expensive, embarrassing. Not hiring (or dismissing) a good one: nobody ever notices. Therefore committees lean toward known names and towards dismissing after bad years. On average the dismissed do better afterwards than those hired in their place, because luck reverses in both cases.

**Fees are the only thing you know in advance.** Fixed percentages reward collecting money, performance fees reward success but also risk: they are an *option* that the client gives: the manager participates in gains but not in losses. The more it fluctuates, the more valuable this option: that must be limited by a high-water mark, a hurdle and own money in the fund.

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

## Fees as an option
!! Example
Base fee 0.4%, 20% of active return, maximum 1.2%. Active return −3%: fee 0.4%, net −3.4%. +2%: 0.8%, net +1.2%. +6%: 1.2% (capped instead of 1.6), net +4.8%.
Manager's view at 4% or 8% active risk with an average of zero: the expected performance fee is about $0.2\cdot0.4\,\sigma$: 0.32% or 0.64%: *doubling risk doubles income without any skill*.
!!
Style analysis, active share, tracking error, capture ratios :: Quantitative screens; compare with the claimed style.
Investment vehicle :: Separate account (control, tax) or pooled fund (cheaper, less control): part of the decision.
` },
    gips: {
      t: 'GIPS: honest performance presentation', d: 'principle, firm, composites, calculation, required disclosures, verification, pooled funds',
      x: String.raw`
## From the ground up
Imagine each restaurant could decide for itself which of its reviews are shown to guests. For a long time that was the situation with asset managers. Client A earned 18%, client B 3%: guess who appeared in the brochure. The **GIPS** standards are an agreement for honest presentation: voluntary, but whoever claims to comply must comply *entirely*.

**The decisive idea is the composite.** All accounts with the same strategy that are actually managed (with discretion and for a fee) must go into the same pot, including poor ones, and including those of clients who have since left. Only the average of the pot is shown. So one cannot select afterwards. When an account belongs in which pot is fixed *beforehand* by criteria.

**The second idea: the firm as a whole.** Not one product complies but the *firm*, defined as it appears to the public. Otherwise one would simply declare the poor department to be another firm.

**The third: enough history.** At least five years at the start (or since inception), growing to ten. The good three years alone are not allowed.

**The fourth: context.** Beside each annual return stand the benchmark, number of accounts, dispersion among them, volatility over three years, assets, fees. If the average is 9% but individual accounts lie between 2 and 16%, the average says little about what *you* would have received.

**What GIPS doesn't do.** It doesn't say that a manager is good, only that the figures are comparable. *Verification* by an outsider confirms that the processes are suitable, not each figure. And: whoever doesn't comply is not dishonest: but it's worth asking why not.

## In detail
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

## Calculating a composite
!! Example
| Account | Start value | Return |
|---|---|---|
| 1 | 50 | 8.0% |
| 2 | 120 | 6.5% |
| 3 | 30 | 11.0% |
Asset-weighted: $\frac{50\cdot8+120\cdot6.5+30\cdot11}{200}=7.55\%$. Simple average 8.5%: not permitted as composite return, but useful information. Internal dispersion (equal-weighted standard deviation) 1.9%.
Account 4, for which the client forbids arms *and* tobacco shares so that the strategy can't be implemented: non-discretionary: *not* included. If the restriction hardly matters: included.
!!
Net of fees :: After actual or model fees.
Carve-out :: Part of a mixed account: only with its own cash.
Portability :: Past results may be taken to a new firm if the same people decide, records exist, and no gap arises.
` },
    macro: {
      t: 'The economy and asset prices', d: 'consumption-based pricing, real rates, inflation premium, credit cycle, equity premium, valuation over the cycle, property',
      x: String.raw`
## From the ground up
Why does an asset have the price it has? The deepest answer is: *because of when it pays.* An umbrella is worth most when it rains. Money is worth most when you have little. An asset that pays in bad times is like an umbrella: everybody wants it, it is expensive, hence yields little. One that fails precisely in bad times must be cheap, and hence yields a lot. All risk premiums in the world follow from this sentence.

**From people to interest rates.** Why do real interest rates exist at all? Because people prefer today to tomorrow, and because they expect to be richer tomorrow: whoever will have more later must be bribed not to spend today. So if the economy grows faster, real rates rise. If the future is uncertain, people save as a precaution: rates fall. That is why safe rates are *lowest* in crises.

**Then inflation.** Someone who lends 100 for ten years wants compensation for expected inflation and, in addition, a premium for the possibility of being wrong. This premium is high when inflation comes together with recession (1970s), and small or negative when bonds rise in recessions (2000 to 2020): then they are the umbrella.

**Then credit and shares.** Companies fail in bad times: spreads contain the expected loss plus a premium for the *wrong time*. Shares come last and fluctuate most: hence the largest premium. Property is a mixture: rent like a bond, value like a share, hard to sell.

**What follows for the cycle?** In a recession three things happen: profits fall, safe rates fall, premiums *rise*. Shares lose by the first and third; government bonds win by the second. Around the trough premiums are highest: expected returns are best when one least wants to buy. At the peak it's the reverse.

## In detail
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

## The curve as an opinion about the economy
$$\text{Taylor: }r=r^*+\pi+0.5(\pi-\pi^*)+0.5(y-y^*)$$
!! Example
Boom: inflation 3.5%, output gap +2%, neutral 0.5%, target 2%: $0.5+3.5+0.75+1.0=5.75\%$. Market expects in three years inflation 2%, gap 0: 2.5%. So the average of expected short rates over ten years is about 3.2%, plus term premium 0.5: ten-year yield 3.7% < 5.75%: **inverted curve**: the market expects rates to be cut. That is why inversion so often preceded recessions.
!!
Break-even inflation :: Nominal yield − real yield = expected inflation + inflation risk premium − liquidity effect. 4.1 − 1.8 = 2.3% doesn't mean that the market expects 2.3%.
Equity premium puzzle :: Historical premium of 5 to 6% is far greater than plausible risk aversion explains: explanations: rare disasters, habits, survivorship.
` },
    backtest: {
      t: 'Backtesting and simulation', d: 'steps, rolling window, performance measures, biases, historical and Monte Carlo simulation, scenario and sensitivity analysis',
      x: String.raw`
## From the ground up
"This strategy would have turned 10,000 into 4 million since 1990." Perhaps. But how many strategies were tried before this one was found? A **backtest** lets a rule act in the past. It is indispensable, and one of the most reliable ways to deceive oneself, because the past is lying on the table and one can see where the gains were.

**Think of an exam** for which the questions are known. If a pupil gets 98%, that proves little. Give them new questions. Hence the most important rule: develop on one part of the data, test *once* on another. "Once" is meant literally: whoever returns after a bad result, changes something and tests again has turned the test into training.

**Three ways of accidentally looking into the future.** *Look-ahead*: annual accounts for 2015 are used on 1 January 2016, although they appeared in March. *Survivorship*: the list of today's companies contains only the survivors: a strategy "buy what has fallen by 80%" looks brilliant, since those that went to zero are missing. *Revised data*: economic figures are corrected later; in the past nobody knew them.

**And one of not being able to see:** the past is *one* path. Perhaps rates had to fall for 40 years for the rule to work. Therefore complement it by simulation: *historical* (draw past months at random), *Monte Carlo* (draw from an assumed distribution), *scenario* (what if it happens as in 1973?), *sensitivity* (how much changes if I alter one parameter slightly?). If the result collapses when 12 months become 11, it was chance.

**A healthy attitude:** a backtest can *refute* an idea, never prove it. Reduce the result by half, deduct double the costs, and ask whether you still want it.

## In detail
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

## How many attempts?
!! Example
200 rules with no value, tested on 20 years; Sharpe ratio of each has a standard error of $\frac{1}{\sqrt{20}}=0.22$. The best of 200 is expected to be 2.75 standard errors above zero: **0.61**: looks convincing and is pure chance. So the best of 200 must be *far* above 0.6 to say anything.
Correction (Bonferroni): instead of 5% demand $\frac{5\%}{200}=0.025\%$ significance: $t\gt3.5$.
!!
Rolling window (walk-forward) :: Estimate on 5 years, invest for 1, move on: imitates reality.
Bootstrapping :: Draw with replacement: keeps the shape of the distribution; block bootstrap also keeps dependencies over time.
Metrics :: Return, volatility, Sharpe, Sortino, VaR, CVaR, maximum drawdown, turnover, by regimes (recession, high volatility).
` },
    institutions: {
      t: 'Institutional investors', d: 'pension funds, endowments, foundations, sovereign wealth funds, insurers, banks: liabilities, horizon, models of investing',
      x: String.raw`
## From the ground up
A university has existed for 400 years and wants to exist for another 400. A car insurer must pay for an accident tomorrow. A central bank fund is to benefit the grandchildren of its citizens. All three have billions and buy the same shares and bonds, and yet each invests quite differently. The reason lies not in opinions about markets but in the question: **whom do they owe what, when?**

**Pension funds** owe pensions for decades. Young members: long horizon, risk possible. Many pensioners: money flows out, caution. The sponsor's strength matters: a sick company should not have a risky pension fund, or both will fail together. **Endowments and foundations** live for ever and spend 4 to 5% a year. Their goal: spending + inflation + costs, about 7 to 8% nominal: impossible with bonds alone, hence much equity and private investments (**endowment model**). **Sovereign wealth funds** differ according to purpose: stabilise the budget (liquid, cautious), save for generations (bold), develop the country. **Banks and insurers** invest mainly to balance their liabilities, under strict supervision.

**Four models of investing** can be distinguished. *Norway*: almost everything passive in listed shares and bonds, cheap, transparent. *Endowment (Yale)*: many alternatives, external managers, access decides. *Canada*: own large teams buying airports and companies directly. *LDI*: everything geared to liabilities. Each works for whoever fulfils its conditions. The most frequent mistake is to copy Yale without its access, staff and patience.

**The human problem:** those who decide rarely decide about their own money. The board fears headlines more than low returns. Hence the preference for doing what others do: "it's better for one's reputation to fail conventionally than to succeed unconventionally" (Keynes).

## In detail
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

## What does an endowment have to earn?
$$\text{required}=(1+s)(1+\pi)(1+c)-1$$
!! Example
Spending 4.5%, inflation of university costs 3%, costs 0.6%: $1.045\cdot1.03\cdot1.006-1=8.3\%$.
*Smoothing of spending:* 70% previous year's amount (adjusted for inflation) + 30% of 4.5% of current assets. Assets 1,000 → 780 (−22%). Simple rule: $45\to35.1$: −22% in the university's budget. With smoothing: $0.7\cdot46.35+0.3\cdot35.1=43.0$: −4.5%. The shock is distributed over years.
!!
Funding ratio :: Assets ÷ present value of liabilities.
Duration gap :: Rates −1%: assets with duration 6 rise 6%, liabilities with 14 rise 14%: ratio 95 → 88%.
Surplus :: For banks and insurers: equity; volatility $\approx$ leverage × asset volatility, reduced by correlation with liabilities.
` },
    swf: {
      t: 'Case: illiquid investments and enterprise risk', d: 'direct investments, infrastructure and private equity risk, political, currency, environmental and social risk, monitoring',
      x: String.raw`
## From the ground up
Whoever owns a listed share can sell on Monday if something bothers them. Whoever owns a toll road in another country cannot. They must live with a new government, with falling traffic, with a flood, with angry residents. For **long-term direct investors** risk is not a fluctuation on a screen but a series of events in the real world. Accordingly their risk management resembles that of an entrepreneur rather than that of a trader.

**Why do it anyway?** Because patience is a scarce resource. If you really won't need the money for 30 years, you can be paid for giving up something you don't need: saleability. Added to this: no fund managers taking 2 and 20, influence on management, incomes linked to inflation. But only if patience is *real*: many discovered in 2008 that their "long horizon" lasted until the next board meeting.

**Which risks do not appear in any volatility figure?** *Political*: the concession is changed after an election. *Regulatory*: the permitted return on the electricity network is reduced. *Currency*: income in pesos, obligations in euros, and nobody offers a hedge over 25 years. *Construction*: twice as expensive, two years late. *Environmental and social*: permits, protests, contamination, all of which can stop a project that is financially perfect. *Counterparty*: the only customer goes bankrupt.

**How does one deal with it?** Before the purchase: careful due diligence, contracts with clear distribution (who bears cost overruns?), insurance against political risk, local partners with influence, purchase price with room for error. Afterwards: seat on the board, monthly figures, early talks with authorities. In the portfolio: no country, sector or customer too large; phases staggered. And always the question: *how do we get out?* before going in.

## In detail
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

## Risk in numbers for something without a price
!! Example
Port, 200 of equity, expected cash flows 18 a year for 25 years (IRR 7.5%). Scenario tree: normal 65%; trade slump 20% (13 a year); change of regulation 10% (11 a year); expropriation in year 8 with 50% compensation 5%.
Present values at 8%: 192; 139; 117; about $103+54=157$. Expected $125+27.8+11.7+7.9=172$: below the price of 200. The IRR of 7.5% was that of the *good* case. Either the price falls to 170, or contracts must remove part of the risk.
!!
Appraisal-based smoothing :: Reported volatility of 6% corresponds to perhaps 12 to 14%: use the latter when comparing with listed assets.
Reputation :: State-owned investors are also judged politically: transparency (Santiago Principles).
` },
  },
});
