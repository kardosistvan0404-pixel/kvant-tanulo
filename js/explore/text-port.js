/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ mpt
If you mix two investments that don't move in step, risk falls but return doesn't. This is the only free lunch in finance, and portfolio theory calculates how large the portion is.
1 :: The return of a mixture is the average of returns; its risk is *less* than the average of risks, as long as correlation is below 1. An individual investment should be judged by its contribution to the whole.
3 :: Two assets: $\sigma_p^2=w_1^2\sigma_1^2+w_2^2\sigma_2^2+2w_1w_2\rho\sigma_1\sigma_2$. Shares 20%, bonds 8%, correlation 0.2, half each: $\sigma_p=11.5\%$ instead of the average 14%.
4 :: All mixtures form the opportunity set; its upper edge is the efficient frontier. With a riskless investment the best line touches the frontier at the tangency portfolio: everyone should hold the same risky mixture, only in different quantities.
5 :: What diversification can't remove is market risk: with many shares variance approaches the average covariance. In crises correlations rise: protection weakens when it's needed.
7 :: Choice on the line: $w=\frac{E(R)-r_f}{A\,\sigma^2}$ with risk aversion $A$. Premium 5%, volatility 20%, $A=3$: 42% in the risky portfolio.
8 :: The weak point is input: small errors in expected returns turn the weights upside down. See [[optim]].
@@ capm
If everyone diversifies, only the risk that remains after diversification should be paid. The CAPM measures it with a single number, beta: how strongly does the asset move with the market?
1 :: Beta 1 = moves like the market, 0.5 = half, negative = insurance. $\beta_i=\frac{Cov(R_i,R_m)}{\sigma_m^2}=\rho\frac{\sigma_i}{\sigma_m}$.
2 :: Capital market line (total risk, only efficient portfolios) and security market line (beta, everything). Extensions: zero beta, several periods, taxes, liquidity.
3 :: $E(R_i)=r_f+\beta_i\,[E(R_m)-r_f]$. With 3%, beta 1.2, premium 5%: 9%. If an analyst expects 11%, the share is undervalued: alpha 2 points.
5 :: Assumptions are heroic: same expectations, no costs, unlimited lending. Empirically low-beta shares earn more than predicted, high-beta ones less; size and value aren't explained. The market portfolio itself can't be observed (Roll).
7 :: Uses: [[wacc|cost of capital]], performance measurement ([[perf]]), control of market risk. Beta estimated from 5 years of monthly returns, adjusted towards 1.
8 :: For private or illiquid assets take betas of listed comparables, remove their leverage, and add your own.
@@ factor
The market isn't the only source of return. Small companies, cheap ones, winners of the past year, quiet and profitable ones have deviated from the market for decades. Factors are the vitamins, investments the food.
1 :: APT: if returns come from a few common factors, then arbitrage forces expected return to be the sum of factor exposures × premiums.
2 :: Macro factors (growth, inflation, volatility, interest), fundamental ones (value, size, momentum, quality, low risk), statistical ones (principal components). Models: Fama–French 3 and 5, Carhart 4.
3 :: $E(R)-r_f=\sum\beta_k\lambda_k$. With betas 1.1 / 0.3 / −0.2 and premiums 5 / 3 / 6%: $5.5+0.9-1.2=5.2\%$. Betas come from a [[mreg|regression]].
5 :: Why premiums exist: reward for bad times (value falls in recessions) or persistent behaviour errors (momentum). They can be absent for ten years, as with value 2010–2020; momentum crashes in turnarounds.
6 :: Combine several factors with low correlation; watch costs, crowding and unintended side exposures; don't overestimate premiums after publication.
7 :: Investing: long-only tilt, long/short, multi-factor. The Norwegian fund found in 2009 that 70% of its *active* return had been factors, available more cheaply.
8 :: The factor zoo: over 400 published. Demand a story, evidence across countries and periods, implementability after costs, [[manytest|correction for many tests]].
@@ active
Active management means deviating from a benchmark in the hope of beating it. The theory answers how much deviation skill justifies, and shows that number of good decisions counts as much as their quality.
1 :: Active return = $\sum(w_p-w_b)\cdot R$. For the average of all investors it's zero before costs. Whoever wins does so at others' expense.
2 :: Alpha (expected residual return), residual risk $\omega$, information ratio $IR=\frac{\alpha}{\omega}$. Good: 0.5; exceptional: 1.
3 :: $IR=IC\cdot\sqrt{BR}\cdot TC$. IC 0.05 with 400 independent bets: 1.0; a market timer with 4 bets a year needs IC 0.5. Forecast: $\alpha=IC\cdot\text{volatility}\cdot\text{score}$.
4 :: Optimum: residual risk $\omega^*=\frac{IR}{2\lambda}$. Combining: $SR_p^2=SR_b^2+IR^2$: with 0.4 and 0.3 you get 0.5.
5 :: Independence is mostly overestimated: 100 bets on cheap shares are one bet. Costs and prohibition of short sales reduce the transfer coefficient, often to 0.3–0.6.
6 :: Construct: screens, stratification, linear or quadratic programs; no-trade range as long as marginal gain is less than cost.
7 :: Benefit of a long/short structure: negative opinions can be used fully. Horizon of information: quickly fading signals need trading, slow ones patience.
8 :: Refine raw forecasts: shrink towards zero according to IC, neutralise unwanted bets (market, sectors), avoid double counting of related signals.
@@ behav
Textbook investors calculate; real ones feel, copy and remember selectively. The errors aren't random but systematic. Knowing them helps with others and, with much discipline, with oneself.
1 :: Two groups: cognitive errors (faulty thinking, correctable through information and process) and emotional ones (feelings, better adapted to).
2 :: Conservatism, confirmation, representativeness, illusion of control, hindsight; anchoring, mental accounts, framing, availability; loss aversion, overconfidence, self-control, status quo, endowment, regret.
5 :: Prospect theory: a loss of 100 hurts about twice as much as a gain of 100 pleases. Result: winners sold too early, losers kept (disposition effect), too much trading, home bias.
6 :: Aids: written rules, checklists, opposing opinions, decision diary, automatic savings, investment committee with different characters. Nudging: good defaults instead of prohibitions.
7 :: Goals-based layers: security, needs, dreams. Rather a slightly suboptimal portfolio that's kept than a perfect one that's sold in a panic.
8 :: Markets: bubbles, momentum and value effects can be partly explained by behaviour. That doesn't mean they're easy to exploit: others' errors may last longer than one's money.
@@ ips
Before anyone buys, the question should be answered: for what, for how long, with what risk? The investment policy statement writes this down so that it still applies when markets fall.
1 :: Process: planning (goals, policy) → implementation (allocation, selection, trade) → feedback (monitoring, performance). It's a circle.
2 :: Investor types: private, pension fund, foundation, bank, insurer, state fund. Forms: funds, mandates, ETFs, hedge funds.
3 :: Goals: return ("inflation + 4%") and risk (absolute or relative). Ability to bear risk (wealth, time, income) and willingness (character): the *lower* one counts.
5 :: Constraints: liquidity, time horizon, taxes, law, unique circumstances (faith, values, a block of shares).
6 :: Contents: purpose, responsibilities, goals, constraints, strategic allocation with ranges, benchmarks, rebalancing, reviews. Risk management from the overall view.
7 :: Core–satellite: cheap index core plus few active ideas. Tactical deviations only within written ranges.
8 :: Good test: could a stranger manage the portfolio with this document alone? Review annually and after changes in life, not after changes in the market.
@@ cme
Every allocation rests on expectations about return, risk and correlation. They're always wrong, but some methods are much less wrong than others, and consistency is more important than precision.
1 :: Requirements: complete for all asset classes, consistent with each other, over the same horizon, documented. Ten-year averages can be forecast better than the next year.
2 :: Statistical (history, shrinkage), discounted cash flow, risk premium, surveys, judgement. Economic: trend growth, cycle, monetary policy, inflation.
3 :: Shares (Grinold–Kroner): dividend yield − change in number of shares + inflation + real growth + change of P/E: $2.0+0.5+2.0+1.5-0.5=5.5\%$. Bonds: starting yield explains most over ten years. Property: cap rate + growth.
5 :: Traps: data errors, regime changes, extrapolation, ex post risk as measure of ex ante, transferring correlations of quiet times to crises, thinking errors.
8 :: Procedure: define question and horizon → research history → choose method → form expectations → document → observe → compare. Always with ranges instead of points.
@@ alloc
The division between shares, bonds and others explains most of the fluctuation of a portfolio over time. That's why it deserves more attention than the choice of individual shares.
1 :: An asset class: similar inside, different from others, investable in large quantities. Economic balance sheet: count human capital and future obligations as well.
2 :: Approaches: asset-only (best Sharpe ratio), liability-relative (surplus), goals-based (one sub-portfolio for each goal). Rules of thumb: 60/40, 120 − age, endowment model, 1/N, risk parity.
3 :: Mean–variance: maximise $E(R_p)-\frac{\lambda}{2}\sigma_p^2$. Surplus optimisation: the same with assets − liabilities. Goals: which return is reached with 90% probability over the horizon?
6 :: Strategic allocation as an anchor with ranges, tactical as limited deviation; rebalancing as discipline ([[rebal]]). Limits for illiquid shares.
7 :: By asset classes or by risk factors? Factors avoid double counting (shares, credit and private equity all share growth risk), asset classes are easier to buy. Many use both.
8 :: Real limits: size of assets, liquidity, taxes, law, governance ability. A complicated allocation that the committee sells in a crisis is worse than a simple one.
@@ optim
The optimiser finds the portfolio with the best ratio of return and risk; unfortunately only for the numbers that were put in. As these are uncertain, it loves exactly those assets whose return has been overestimated the most.
1 :: Mean–variance optimisation as a quadratic program: weights with a sum of 1, limits, target. Solution without limits: $w\propto\Sigma^{-1}\mu$.
2 :: Improvements: reverse optimisation, Black–Litterman, resampling, limits, shrinkage of the covariance, robust optimisation. Without expected returns: minimum variance, hierarchical risk parity, CVaR.
3 :: Reverse: $\Pi=\lambda\,\Sigma\,w_{market}$: which returns would justify the market weights? Black–Litterman combines them with own opinions, weighted by confidence.
4 :: Example of sensitivity: two similar markets with correlation 0.9; half a point more expected return shifts dozens of points of weight.
5 :: Corner solutions, extreme long/short positions, normal distribution assumption, one period, underestimation of illiquid risk.
6 :: Check: compare the proposed mixture with equal weights out of sample. If the gain disappears, simplify.
8 :: Order in practice: clean data → shrink covariance → equilibrium returns → few opinions with justified confidence → limits → stress test → decision by people.
@@ riskbud
A 60/40 portfolio seems balanced, but about 90% of its fluctuation comes from shares. Whoever distributes risk instead of money sees a different picture and builds different portfolios.
1 :: Risk budget: how much total risk, and which position may use how much. Contributions add up to the total: see [[vardec]].
2 :: Equal risk contribution (risk parity), volatility targeting, tail-risk parity, active risk budgets for managers.
3 :: Contribution of $i$: $w_i\frac{(\Sigma w)_i}{\sigma_p}$. For uncorrelated assets: weights ∝ $\frac1\sigma$. Shares 16%, bonds 5%: weights 24% and 76%, volatility 5.4%; with leverage 1.86 up to 10%.
6 :: An optimal budget has the same ratio of expected excess return to marginal contribution for each position; if not, shift.
8 :: Criticism of risk parity: needs leverage, rests on bonds as diversifiers (2022: both fell), and volatility isn't all risk. CPPI as a relative: stock share = multiplier × (value − floor).
@@ altalloc
Private equity, property and hedge funds don't fit into a normal optimiser: their risk is smoothed, their weights can't be adjusted, their return depends on the manager. Whoever ignores that gets 60% private equity as a recommendation.
1 :: Roles: capital growth (private equity), income (private credit, infrastructure), inflation protection (real assets, commodities), diversification (hedge funds).
2 :: Endowment model (many illiquid), Norway model (public, cheap), Canadian (direct, own team), risk-based, liability-driven.
3 :: Steps: unsmooth the data, translate into factors, add liquidity costs, set limits, simulate with calls and distributions.
4 :: Expected return after fees and for the *accessible* manager, not the median of a database. Every point of fee is certain, the premium isn't.
5 :: Liquidity: calls in a crisis, denominator effect; model and valuation risk; complexity.
6 :: Ranges instead of fixed weights, [[pacing|commitment planning]], secondary sales, liquid substitutes (REITs, listed infrastructure) for fine adjustment.
7 :: Shares of 20 to 50% are common with foundations, 10 to 25% with pension funds, 0 to 15% with private persons. The right number depends on liquidity needs and governance, less on models.
8 :: Suitability for private clients: horizon, minimum sum, taxes, understanding, manager access. Rather nothing than a mediocre fund.
@@ tpa
Traditionally each department fills its bucket: shares, bonds, private equity. The total portfolio approach dissolves the buckets: every investment competes with every other for its contribution to the whole.
1 :: Four principles: one goal instead of many benchmarks, risk factors as common language, competition for capital, one team with one responsibility.
2 :: Spectrum: strategic allocation with fixed weights → with reference portfolio → completely total. Pioneers: funds in Canada, New Zealand, Australia, Singapore.
3 :: Reference portfolio, e.g. 80/20 in cheap indexes, defines the risk. Every active idea must say what it's financed by: 100 of property from 50 shares and 50 bonds, and must earn more than these.
6 :: Common risk system, central liquidity and currency management, completion portfolio that closes unintended gaps, stress tests.
7 :: Advantages: no gaps and duplications, quick reaction. Price: high demands on data, culture and trust of the board; success is difficult to assign.
8 :: The CIO's toolbox: scenarios, culture, communication with the board, principal–agent problems with managers, technology. Artificial intelligence helps with reading and checking, decides nothing.
@@ rebal
When shares rise, their share of the portfolio grows, and with it the risk. Rebalancing means returning to the plan: selling what has risen and buying what has fallen. It feels wrong and is mostly right.
1 :: Purpose is control of risk, not higher return. Without it 60/40 became 80/20 by the end of a long upswing.
2 :: By calendar, by range (e.g. ±5 points), mixed; fully or only to the edge; with cash flows, futures or trades. Payoff: selling rising ones = concave; buy and hold = linear; CPPI = convex.
3 :: Width of the range: wider with high costs and high correlation to the rest, narrower with high volatility and low risk tolerance.
4 :: Gain from rebalancing in fluctuating sideways markets, loss in long trends. For two uncorrelated assets with 20% volatility, half and half: roughly 1% a year at most.
5 :: Private assets can't be adjusted; [[altalloc|liquid ones]] have to compensate. In a panic discipline fails: therefore automate.
7 :: Tactical: value signals (slow), momentum (quick), cycle. Small deviations, several signals, and a measured result, otherwise it's opinion.
8 :: Taxes and costs: first use new money and distributions, then sell in tax-free accounts, then futures.
@@ tcost
Between a good idea and a good result stands the trade. Its costs are only partly visible: the commission is on the bill, the price that you moved yourself isn't.
1 :: Reasons to trade set the urgency: information that fades (quick), rebalancing (patient), cash need (fixed date).
2 :: Strategies: VWAP, TWAP, POV, implementation shortfall, arrival price, close, dark pools, limit orders. Direct (by hand) or algorithmic.
3 :: Shortfall = paper return − real return. Order 10,000 at 50.00; 8,000 bought at 50.30, end price 51, fee 400: execution 2,400 + missed 2,000 + 400 = 4,800 = 96 basis points.
4 :: Benchmark determines judgement: VWAP can be influenced by yourself; arrival price is hard. Added value = own costs − expected costs by a model.
5 :: Trader's dilemma: quick trading moves the price, slow trading risks that it moves away. Impact grows about with the square root of size.
6 :: Split, vary size, find natural counterparties, compare brokers, set limits. Liquidity-adjusted optimum: concede as much as risk reduction is worth.
7 :: Costs belong in portfolio construction: a strategy with 200% turnover and 40 basis points per trade begins the year with minus 0.8% (1.6% for buy and sell).
8 :: Best execution is a duty: written policy, regular analysis, oversight of brokers, records.
@@ perf
Is a manager with 12% better than one with 9%? Only if it wasn't simply more risk. Performance measures divide return by risk; they differ in which risk they mean.
1 :: First the correct return ([[ret]]), then compare with a suitable benchmark, then adjust for risk.
2 :: Sharpe and M² (total risk), Treynor and Jensen's alpha (beta), information ratio (tracking error), Sortino (downside), Calmar (drawdown), capture ratios.
3 :: $SR=\frac{R_p-r_f}{\sigma_p}$. 11%, 3%, 16%: 0.50. M²: scaled to market volatility of 20%: $3+0.5\cdot20=13\%$. Jensen: $\alpha=R_p-[r_f+\beta(R_m-r_f)]$.
4 :: Which one? Entire wealth: Sharpe. Part of a diversified whole: Treynor or alpha. Active mandate: information ratio. Significance: $t\approx IR\cdot\sqrt{\text{years}}$: with IR 0.5 it takes 16 years to reach 2.
5 :: Manipulation: sold options, smoothing, leverage changes. Non-normal: a high Sharpe with rare disasters is no quality mark. Timing distorts beta: Treynor–Mazuy with a square term.
8 :: Always state period, currency, gross or net, and all three: absolute, relative and risk-adjusted.
@@ attrib
Attribution breaks down the difference from the benchmark: where did it come from, allocation, selection, currency, interest? This shows whether the manager earned money with what they claim to be good at.
1 :: Three questions: What was achieved (measurement)? How (attribution)? Was it skill (appraisal)? Attribution of return and of risk.
2 :: Brinson (sectors), factor-based (regression), fixed-income (duration, curve, spread, selection), macro (whole fund), holdings- or transaction-based.
3 :: Brinson: allocation $(w_p-w_b)(R_{b,i}-R_b)$, selection $w_b(R_p-R_b)$, interaction $(w_p-w_b)(R_p-R_b)$. The sum is the active return.
5 :: A good benchmark: unambiguous, investable, measurable, appropriate, reflective of opinions, set in advance, accepted. Medians of peers fulfil hardly any of this; custom benchmarks the most.
8 :: For private assets: replacement by PME, breakdown into industry, timing, leverage. Report briefly: the three largest contributions and the three largest errors, with reasons.
@@ manager
Most active managers lose to their index after fees. Selecting a good one is therefore a bet of its own: on people, process and costs, not on last year's ranking.
1 :: Two possible errors: employing a bad one (type I) and rejecting a good one (type II). Committees fear the first and thus change managers after bad years, mostly at the wrong time.
2 :: Universe by style and mandate; quantitative screening; qualitative: philosophy, process, people, portfolio; operational due diligence ([[ddops]]).
3 :: Skill or luck: $t=\frac{\bar\alpha}{s/\sqrt n}$. Alpha 2%, tracking error 6%, 5 years: 0.75: says practically nothing. Therefore the judgement needs process and not only numbers.
4 :: Style analysis by returns or holdings: does the name match the content? Capture ratio: up 105, down 90 is valuable.
5 :: Capacity, style drift, departures, own flows, closet indexing.
6 :: Fees: by value (certain, tempts to collect), performance-related (base + share, with limits and high-water mark). A performance fee is an option: check symmetry.
7 :: Few strong convictions instead of many managers that together form an expensive index. Total active risk under supervision.
8 :: Watchlist with reasons written in advance; termination costs 1 to 2% through transition: only change if the reason for hiring no longer exists.
@@ gips
If each firm showed only its best client accounts, no figure could be compared. The GIPS standards are a voluntary promise: complete and honest presentation by the same rules worldwide.
1 :: Claim compliance only for the entire firm, never for a product. Core: all fee-paying discretionary portfolios belong to at least one composite.
2 :: Composite: portfolios with the same strategy. Pooled fund reports. Fair value, external cash flows, trade date accounting.
3 :: [[ret|Time-weighted]] returns, geometrically linked; money-weighted allowed where the manager controls the cash flows (private equity). Composite: asset-weighted.
4 :: Presentation: at least 5 years, extended to 10, with benchmark, dispersion, three-year standard deviation, number of portfolios, assets.
6 :: Policies in writing, correction of errors, records kept, verification by third parties (whole firm, optional but recommended).
8 :: Frequently wrong: "calculated in accordance with GIPS", closed accounts omitted from history, model results mixed with real ones, new accounts added immediately and withdrawn accounts removed retroactively.
@@ inst
Institutions invest other people's money for a purpose. What differs isn't the market but the obligation: whoever must pay pensions thinks differently from a foundation that wants to live for ever.
1 :: Common: large sums, long horizon, law, professional governance, principal–agent problems.
2 :: [[pension|Pension funds]], [[endow|foundations]], [[swf|state funds]], [[insur|insurers]], [[bank|banks]]. Common approaches: Norway, endowment, Canada, liability-driven.
6 :: Governance: board sets policy, staff implements, advisers check; conflicts of interest disclosed; decisions documented. Good governance is worth more than a point of return a year according to surveys.
8 :: Read each institution with the same five questions: obligation, horizon, liquidity need, law, risk capacity. The allocation then almost explains itself.
@@ pension
A pension fund promises money in 40 years. In a defined benefit plan the employer bears the risk that it won't be enough, in a defined contribution plan the employee does. Everything else follows from this difference.
1 :: Funded ratio = assets ÷ present value of obligations. Below 100% someone must pay more in, earn more or promise less.
2 :: Defined benefit, defined contribution, hybrids (cash balance), state systems (pay-as-you-go). Obligations: accumulated (today's salary) or projected (future salary).
5 :: The obligation behaves like a long bond: duration 12 to 20. If rates fall by one point, it grows by 15%; assets with duration 5 only by 5%. Then longevity, wages, inflation.
7 :: Allocation: liability-matching part (long bonds, swaps, see [[ldi]]) plus growth part. Glide path: the better funded, the fewer shares. DC: target-date funds that become more cautious with age.
8 :: Reaction of the sponsor counts: a weak company with a large plan shouldn't take risks in it. Exit: buyout by an insurer. Accounting: [[benefit]].
@@ endow
A foundation wants to spend something each year and still be just as rich in real terms in 100 years. That only works if real return after costs covers the spending rate.
1 :: Intergenerational justice: today's students shouldn't be better off than later ones. No taxes, few legal constraints, very long horizon.
2 :: Spending rules: constant (x% of the average of three years), growing with inflation, hybrid (Yale: 80% last year, 20% target). Universities, foundations (America: at least 5%), hospitals.
3 :: Required return: $(1+4.5\%)(1+2.5\%)(1+0.5\%)-1=7.6\%$ for spending, inflation and costs. This can't be achieved with bonds alone.
4 :: The endowment model: many shares, much illiquid, external managers. It worked excellently for the first movers with access; imitators achieved far less.
5 :: Liquidity in crises (2008/09: Harvard had to borrow), dependency of the budget on payments, group thinking, leverage from obligations.
6 :: Bands, liquidity ladder, tail protection (expensive in the long term), tactical shifts only with rules.
7 :: Typical: 30–40% listed shares, 30–40% private, 10–20% hedge funds, 10% bonds and cash.
8 :: Donations, debts and share of the budget determine capacity: a university that finances 40% of its budget from it must invest more cautiously than one with 5%.
@@ swf
When a state earns more than it can sensibly spend, it saves: from oil, trade surpluses or privatisation. Sovereign wealth funds are the largest single investors in the world.
1 :: Origin: raw materials (Norway, Gulf) or currency reserves (Singapore, China). The purpose decides the horizon.
2 :: Stabilisation (short, liquid), savings for future generations (long, shares), reserve investment (excess reserves), development (domestic economy), pension reserve.
5 :: Dutch disease: raw material income strengthens the currency and suppresses industry. Politics: raids on the fund, corruption, foreign distrust. Unhedged: shares of oil companies alongside oil income.
6 :: Santiago principles: clear mandate, separation from government, transparency, accountability. Fixed withdrawal rule, such as Norway's 3%.
8 :: Compare Norway (indexes, public, 0.04% costs) with Singapore or Abu Dhabi (active, private). Both can work if governance fits.
@@ client
Institutions have obligations, families have lives. Private clients think in goals, react emotionally, pay taxes and die: all four make advice different from textbook portfolios.
1 :: Stages: education, early career, accumulation, pre-retirement, retirement. Human capital sinks while financial capital grows.
2 :: Segments by wealth: mass, affluent, high net worth, ultra. Services: asset management, planning, tax, estate, credit. Models: discretionary, advisory, digital; fee by assets, hourly, commission.
3 :: Personal balance sheet: also house, pension rights, present value of income. Capital needed for a goal: [[tvm|present value]] of payments.
4 :: Report: not only return but "how far on the way to each goal?" Client satisfaction depends on expectations set at the beginning.
5 :: Risk: tolerance (character), capacity (numbers), perception (mood of the day). Questionnaires measure the first, only imprecisely. Biases: [[behav]].
6 :: Know your client, suitability, protection of vulnerable older clients, confidentiality, conflicts of interest (own products).
7 :: Construct: per goal a sub-portfolio, account type by tax, simple products. Monitor and speak *before* the crisis about the crisis.
8 :: Good conversation: questions before answers, plain language, written summary. Two spouses can have two risk profiles.
@@ wplan
"How much do I need?" The answer comes from three numbers: what's spent, how long it lasts, and what return is likely. Uncertainty in the second and third makes planning more than arithmetic.
1 :: Human capital: present value of future income. A civil servant has something like a bond, an entrepreneur a share. The financial portfolio should compensate for it.
2 :: Goals: needs, wishes, dreams, legacy; each with date, amount and priority (required probability of 95%, 80%, 60%).
3 :: Sum needed: $\frac{\text{spending}-\text{pension}}{\text{withdrawal rate}}$: 40,000 − 16,000 = 24,000 at 4%: 600,000. Exactly: weighted with survival probabilities, or Monte Carlo.
4 :: "85% success" means: in 15 of 100 simulated lives the money doesn't last. Adjusting spending slightly helps more than a bolder portfolio.
5 :: Sequence risk: a slump in the first years of retirement is far worse than later, since shares are sold at low prices. Longevity: half of couples aged 65 have one partner who reaches 90 and more.
6 :: Reserve for 2 to 3 years, flexible withdrawals, annuity for basic needs, working longer, delayed pension.
7 :: Per goal the portfolio that achieves it with required probability at the lowest cost: secure for needs, bold for dreams. Added together this is the allocation.
8 :: Annual review: changes in life, tax, assumptions. Education costs: short horizon, thus little risk.
@@ wtax
What counts is what remains. Two investors with the same portfolio can end up with quite different wealth, only because of the type of account, the timing of sales and the place of residence.
1 :: Types: on income (interest, dividend, gain), on wealth, on transactions, on inheritance. Interest is mostly taxed the hardest, unrealised gains not at all for the time being.
2 :: Accounts: taxable, tax-deferred (deduct now, pay later), tax-exempt (pay now, never again). Systems: worldwide or territorial, credits for foreign taxes.
3 :: Annual tax: $(1+r(1-t))^n$; at the end: $(1+r)^n(1-t)+t$. 7%, 25%, 20 years: 2.78 against 3.15. Deferral is an interest-free loan from the state.
4 :: Tax drag, tax alpha, after-tax return and after-tax Sharpe ratio. Deferred money belongs partly to the state: 100 in a deferred account at 30% is worth 70.
7 :: Asset location: highly taxed (bonds, active trading) in protected accounts, shares with low turnover in taxable ones. Harvest losses, sell expensive lots first, hold for long.
8 :: Never let the tax tail wag the investment dog: a tax-free loss is a loss. Laws change: diversify by account type too.
@@ wrisk
The greatest risk for a young family isn't the exchange but the death or illness of the one who earns. For a retired couple it's a long life. Insurance is for what's rare and ruinous.
1 :: Four forms of capital: human, financial, real, social. Risks by phase: earning, death, longevity, health, property, liability.
2 :: Term life (cheap, pure protection), whole life (with saving), disability, health, long-term care, annuities (immediate, deferred, fixed, variable), liability.
3 :: Needs: human life value (present value of net income) or needs analysis (what do survivors need?) minus wealth. 40,000 for 25 years at 3%: 697,000. Cost comparison: net payment and surrender cost index.
5 :: Inflation, sequence of returns, loss of purchasing power of fixed annuities, creditworthiness of the insurer, being over-insured against trifles.
6 :: Avoid, reduce, retain, transfer: rare and large → insure; frequent and small → pay yourself. Annuity as insurance against living long: the pool pays those who live longer.
7 :: Annuitised part covers basic needs, the rest stays flexible. Whoever has much human capital like a bond can hold more shares.
8 :: Case studies: single parent, entrepreneur with key person risk, retired couple with house and little cash. List risks, estimate loss, then choose instruments.
@@ conc
Wealth is created through concentration and preserved through diversification. Whoever has 80% in one share, their own company or a building must decide how much of what made them rich they'll let go.
1 :: Reasons for holding: tax on sale, control, loyalty, restrictions, overconfidence. Risk: a single share has twice to three times the volatility of the index, and four in ten large ones fell by 70% without recovering.
2 :: Sell in stages, monetise (collar + loan, prepaid forward), hedge (put, collar), exchange fund, completion portfolio, charitable gift. Company owners: sale to outsiders, managers or employees, recapitalisation, partial sale. Property: mortgage, sale and lease back.
7 :: First determine core capital that secures life ([[wplan]]); only the surplus may stay concentrated. A location in low-tax accounts and a written schedule help against emotions.
8 :: Zero-cost collar: buy a put at 90, sell a call at 112: range −10 to +12%. Check whether tax law treats it as a sale, and whether insiders may do it at all.
@@ transfer
Handing over wealth is a question of law, tax and family peace, in ascending order of difficulty. Whoever decides nothing leaves the decision to the law.
1 :: Will, intestate succession, probate, forced heirship (many civil law countries: children receive a compulsory share), community property.
2 :: Gift in lifetime, inheritance, trust (revocable or not, fixed or discretionary), foundation, insurance, company. Charity: direct, donor-advised fund, own foundation.
3 :: Gift versus inheritance: $\frac{[1+r_g(1-t_g)]^n(1-T_g)}{[1+r_e(1-t_e)]^n(1-T_e)}$; above 1 the gift is better. Core capital: spending weighted with survival probability; what's in excess may be given away.
7 :: Trusts separate ownership from benefit: protection from creditors, control beyond death, skip a generation, but costs and loss of control.
8 :: Cross-border: residence, nationality, location of assets each trigger tax; treaties prevent double taxation only partly. Automatic exchange of information has replaced secrecy.
@@ family
"The first generation builds, the second keeps, the third loses": the proverb exists in many languages. Mostly it isn't the market that destroys family fortunes but conflicts, unprepared heirs and lack of rules.
1 :: Family wealth has four parts: financial, human, intellectual, social. Governance makes decisions possible when 30 cousins are involved.
2 :: Single family office (worthwhile from about 250 million), multi-family office, private bank, virtual office. Tools: family constitution, council, assembly.
5 :: Conflicts between branches, concentration in the family company, cyber attacks, dependency on one adviser, lavish spending, lack of successors.
6 :: Separate roles of owner, manager and family member; voting and exit rules; insurance; independent members on the committee; education of the young with small own budgets.
7 :: Long horizon and tolerance for illiquidity are advantages: many invest directly in companies. Collective wealth needs one policy with room for different needs.
8 :: Succession plan in writing, tested in small steps: first observe, then vote, then lead. Philanthropy is often the best training ground.
`);
