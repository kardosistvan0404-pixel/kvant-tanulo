/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ rbasic
Risk isn't the same as loss. A loss one expects is a cost and belongs in the price. Risk is the deviation: what one didn't expect but could have imagined. Managing risk doesn't mean avoiding it, but choosing it.
1 :: Known (calculable), uncertain (imaginable, not calculable), unknown (not even imagined). Expected loss → price; unexpected → capital; catastrophe → insurance or abandonment of the business.
2 :: Market, credit, liquidity, operational; also business, strategic, reputational, model, legal. They're connected: a market fall becomes a margin call, a sale, a loss, a default.
3 :: Tools: probability × loss, scenarios, [[var|VaR]], stress tests, risk factors. Each number answers one question and conceals another.
4 :: A good measure is understandable, comparable over time and across units, and leads to a decision.
5 :: Limits: figures from the past, interaction between risks, people who evade measures, tail risks, false security.
6 :: Process: identify → measure → decide (avoid, retain, reduce, transfer) → monitor → report. Risk and return always together: whoever only counts risks closes the company.
8 :: Building blocks in every firm: risk register, limits, independent function, clear escalation, culture in which bad news travels fast.
@@ rgov
How much risk does the owner want, and who makes sure that it stays at that? Governance answers this before the individual transaction, not after it.
1 :: Appetite (what we want), capacity (what we can), tolerance (limits per risk), profile (what we have). They must be in this order: profile < appetite < capacity.
2 :: Board (sets appetite), risk committee, chief risk officer (independent, access to the board), audit. Three lines: business, risk control, internal audit.
3 :: Translate the appetite into figures: maximum loss in a bad year, rating target, limits per desk and risk type. Without translation it remains a sentence in the annual report.
4 :: Whether a company should hedge: in perfect markets it's pointless. In real ones it helps because of costs of distress, taxes, and because investments shouldn't fail due to a chance fluctuation.
5 :: Reward: bonus for the profit of a year with losses in the fifth. Solutions: deferral, clawback, risk-adjusted results.
6 :: Hedging policy: which risks, which part, which tools, who, how measured. Hedging cash flows or profits? Decide once for all.
8 :: Data and limits reports daily to management, monthly to the board; exceptions are explained, not only approved. A board member should be able to ask: "Under what circumstances would we lose everything?"
@@ erm
When each department only manages its own risk, nobody sees that all of them are betting on the same thing. Enterprise risk management puts the pieces together: one appetite, one language, one overall picture.
1 :: Benefits: capital where it's worth most, no double hedging, fewer surprises. It's a way of leading, not a software.
2 :: Components: governance, line management, portfolio management, transfer, analytics, data and technology, stakeholder management. Culture supports them all.
3 :: Aggregate: simple sum (too high), correlation matrix, common scenarios. Three risks of 60, 40 and 30 with correlation 0.2 give about 91 instead of 130.
5 :: Data quality: wrong, missing, late, contradictory. In 2008 many banks couldn't say within a week how much they were exposed to Lehman.
6 :: BCBS 239: 14 principles for data and reports: accuracy, completeness, timeliness, adaptability; also in a crisis, also with acquired companies.
8 :: Risk culture can be observed: who speaks first in the meeting, what happens to the bearer of bad news, are breached limits without consequence? Surveys and indicators supplement this.
@@ disaster
Financial disasters have different names and the same patterns: too much leverage, too short funding, too much trust in a person or a model, and a warning that nobody wanted to hear.
1 :: Three kinds: misled lenders and investors (false figures), traders who concealed their losses, and market surprises that hit a legitimate but too large strategy.
2 :: Barings (Leeson, 1995): one person trades *and* books. LTCM (1998): 25 times leverage, everybody in the same trade. Metallgesellschaft (1993): sound hedge without liquidity. Orange County: leverage by repo on falling interest. Enron: hidden debts.
3 :: London Whale (2012): VaR was halved by a new model with a spreadsheet error, while the position grew. Loss 6 billion.
5 :: Newer: Archegos and Credit Suisse (2021), Silicon Valley Bank (2023: long bonds, fast deposits), Volkswagen (emissions), Boeing. Reputation and governance rather than mathematics.
8 :: Lessons as a checklist: separate trade and settlement, question unusually high profits, limit concentration, fund long, stress test the hedge, protect whistleblowers.
@@ gfc
The crisis began with bad mortgages and became a world crisis because of how they were financed. The losses on subprime were tolerable; the run on short-term funding was not.
1 :: Boom: low interest, capital inflows, rising house prices, new products, thin capital. Warning signs: credit growth above income, balance sheets with short funding.
2 :: Chronology: August 2007 ABCP market stops; March 2008 Bear Stearns; September: Fannie and Freddie, Lehman, AIG, run on money market funds; October: capital for banks. Details of the products: [[subprime]].
5 :: Amplifiers: maturity transformation in shadow banks, haircuts in [[repo]] from 2 to 25%, uncertainty about who holds the losses, forced sales, liquidity hoarding.
6 :: Answers: interest to zero, facilities for banks and markets, guarantees, recapitalisation, stress tests with publication (2009), purchase of bonds. Afterwards: [[basel3]], clearing, resolution plans.
8 :: For Europe a second act followed 2010–2012: banks and states dragged each other down. Lesson: solvency problems disguise themselves as liquidity problems, and vice versa.
@@ var
Volatility says how much something fluctuates. VaR asks: what loss will not be exceeded on 99 of 100 days? Expected shortfall continues: and if it is exceeded after all, how bad is it on average?
1 :: VaR has three parts: amount, horizon, confidence. "VaR 1 million, 1 day, 99%": on about 2 to 3 days a year the loss will be *larger* than 1 million. It isn't the maximum loss.
2 :: Volatility, drawdown, VaR, expected shortfall, spectral measures, in assets relative or absolute, for insurers also at 99.5% over a year.
3 :: Normal distribution: $VaR=z\,\sigma\,W-\mu W$, $ES=\sigma W\frac{\phi(z)}{1-c}$. With $\sigma=1\%$, 100 million, 99%: 2.33 and 2.67 million. Ten days: × $\sqrt{10}$ if days are independent.
4 :: Coherent measures satisfy four rules: monotone, translation, homogeneous, subadditive (merging doesn't raise risk). VaR can violate the last one, ES never.
5 :: Blind for size beyond the limit; invites sold options that lose just outside the 1%; similar models lead to equal behaviour and thus to crises.
6 :: Limits by VaR at desk, division, firm; supplemented by position limits, stop-loss, sensitivities and [[stress|stress tests]].
7 :: Uses: capital, comparison of desks, risk budgets, reports to clients. A fund compares relative VaR with tracking error.
8 :: Statement without parameters is worthless: method, history length, weights, holding period. A precise confidence interval for the VaR is honest: it's often ±20%.
@@ varcalc
There are three ways to a VaR: assume a distribution (parametric), replay the past (historical), or invent futures by computer (Monte Carlo). They differ in speed, accuracy and in what they overlook.
1 :: Common steps: identify risk factors, estimate their distribution, determine effect on the portfolio, read off the quantile.
3 :: Parametric: $\sigma_p=\sqrt{w'\Sigma w}$. Historical: sort 500 daily losses, 99% = the 5th or 6th worst. Monte Carlo: draw thousands of scenarios, revalue, sort.
4 :: Options: delta-normal ignores curvature; delta–gamma corrects: $\Delta P\approx\Delta\,dS+\frac12\Gamma\,dS^2$; full revaluation is exact and slow. For a bought straddle delta VaR is zero, though it can lose.
5 :: Parametric: thin tails. Historical: only what has happened, ghost effect when a day leaves the window. Monte Carlo: model risk and calculation time.
8 :: Choice: linear and many positions → parametric; many options → Monte Carlo or historical with full revaluation. Many banks use historical because it's easy to explain.
@@ nonparam
Historical simulation is simple: the past repeats itself. But is a day 499 days ago really as important as yesterday, and a calm day usable for a stormy tomorrow? Improvements answer these questions.
1 :: No assumption on distribution, but a hidden one: every day in the window is equally likely, every other impossible.
2 :: Age-weighted (recent days count more), volatility-weighted (losses scaled to today's level), correlation-weighted, filtered (GARCH + bootstrap), kernel smoothing.
3 :: Volatility weighting: $r^*=r\,\frac{\sigma_{today}}{\sigma_{then}}$. A loss of 2% on a day with 1% volatility counts as 3% when today's is 1.5%. Bootstrap: draw with replacement, gives also the uncertainty of the VaR.
4 :: Standard error of a quantile: $\sqrt{\frac{p(1-p)}{n\,f(q)^2}}$: larger the further out in the tail and the less data.
8 :: Read the density by histogram and kernel first; choose the window deliberately (long = stable but sluggish). Filtered simulation is a good standard with changing volatility.
@@ evt
Dams aren't built for the average year. Extreme value theory deals only with the largest events and says something surprising: whatever the original distribution, extremes follow one of a few forms.
1 :: The centre of the data says nothing about the tail. So use only the tail, with theory as support where there are hardly any data.
2 :: Block maxima (largest loss of each year) → GEV distribution. Peaks over threshold → generalised Pareto distribution. Shape $\xi$: >0 heavy tails (finance), =0 thin, <0 limited.
3 :: POT: $VaR=u+\frac{\beta}{\xi}\left[\left(\frac{n}{N_u}(1-c)\right)^{-\xi}-1\right]$, $ES=\frac{VaR+\beta-\xi u}{1-\xi}$. With $u=2\%$, $\beta=0.8\%$, $\xi=0.25$, 4% above: VaR 99.9% = 6.85%, ES 9.53%.
4 :: Interpretation of $\xi$: moments above $\frac1\xi$ don't exist; with 0.25 the fourth (kurtosis) is infinite.
5 :: Choice of the threshold (stable range in the plot), clusters of extremes (dependence), wide confidence intervals, extrapolation beyond the data.
8 :: Uses: capital for operational risk, reinsurance, stress values, margins of clearing houses. Several dimensions require [[copula|copulas]].
@@ backtest
A VaR of 99% should be exceeded on one day in a hundred. If it's exceeded on ten, it's wrong; if never, probably also. Backtesting counts and decides whether the deviation can still be chance.
1 :: Exception: loss greater than VaR of the previous day. Compare clean (positions unchanged) or actual profit; the first tests the model.
2 :: Coverage (number correct?), independence (clustered?), both together (Christoffersen), entire distribution (PIT), expected shortfall.
3 :: Kupiec: $LR=-2\ln\frac{(1-p)^{T-x}p^x}{(1-\hat p)^{T-x}\hat p^x}$, critical 3.84. 250 days, 99%, expected 2.5: 1 to 6 is acceptable at the 5% level.
4 :: Basel traffic light: 0–4 green, 5–9 yellow (multiplier rises from 3 by up to 1), 10 and more red. Two errors: rejecting a good model, accepting a bad one.
5 :: Test power is small: with 250 days a model with real 97.5% is often not recognised. Independence matters: 5 exceptions in one week mean something different from 5 spread over a year.
6 :: After exceptions ask for the reason: model, data, bad luck, intraday trading? Record and improve.
8 :: PIT: insert each actual result into the forecast distribution; the values must be evenly spread between 0 and 1. If they pile up at the edges, the forecast is too narrow.
@@ mapping
A bank has 100,000 positions. Nobody estimates 100,000 volatilities and five billion correlations. So positions are translated into a few hundred risk factors, and what's lost in the process should be known.
1 :: A risk factor: something with a time series that influences many positions (interest rate for 5 years, index, exchange rate). New instruments can be mapped although they have no history.
2 :: Bonds: by principal, by duration, or by cash flow (the most accurate). Forwards and swaps: into bonds and spot. Options: by delta (plus gamma, vega). Shares: beta to the index.
3 :: Forward on currency = spot currency + foreign zero bond − domestic zero bond. Interest rate swap = fixed-rate bond − floating.
4 :: Error check: specific risk (what the factor doesn't explain) must be added. Two shares in the same index aren't the same thing.
5 :: Correlation matrices must remain valid (positive semi-definite); too many factors create noise, too few hide risk.
7 :: Benchmark: relative VaR against an index shows whether tracking error comes from duration, curve or credit.
8 :: Pitfall seen often: long and short positions mapped to the same factor cancel to zero, although a real basis risk remains.
@@ vardec
Total risk isn't the sum of the individual risks. If you want to know where it comes from and what a new position adds, you need a decomposition that adds up.
1 :: Undiversified VaR (sum) − diversified VaR = benefit of diversification. With correlation 1 it's zero.
2 :: Marginal VaR (one more unit), component VaR (share of the total, adds up to 100%), incremental VaR (with minus without the whole position).
3 :: $MVaR_i=\frac{VaR}{W}\beta_i$, $CVaR_i=MVaR_i\cdot w_iW$, where $\beta_i$ is measured against the portfolio. Minimum risk: all marginal VaRs equal. Best portfolio: ratio of excess return to marginal VaR equal everywhere.
7 :: A position with negative component VaR is a hedge. Sell where contribution to risk is high and expected return low: that's how [[riskbud|risk budgeting]] works.
8 :: Contributions are valid for small changes. When selling a large position completely, recalculate instead of subtracting.
@@ volest
Volatility isn't constant: calm days follow calm ones, stormy ones follow stormy ones. Models that take this into account give a better forecast for tomorrow than an average over the year.
1 :: Clustering of volatility: returns can hardly be forecast, their size can. Reason why annual averages are too low in a storm and too high afterwards.
2 :: Moving average, EWMA (RiskMetrics, $\lambda=0.94$), ARCH, GARCH(1,1), asymmetric (falls raise volatility more), implied volatility, realised volatility from intraday data.
3 :: EWMA: $\sigma_t^2=\lambda\sigma_{t-1}^2+(1-\lambda)r_{t-1}^2$. GARCH: $\sigma_t^2=\omega+\alpha r_{t-1}^2+\beta\sigma_{t-1}^2$, long-term variance $\frac{\omega}{1-\alpha-\beta}$. Yesterday 1%, return 3%: EWMA 1.22%.
5 :: If $\alpha+\beta$ is close to 1, shocks last long; EWMA knows no return to the mean, so it's unsuitable for long horizons, where also the $\sqrt t$ rule is wrong.
8 :: Correlation works in the same way (EWMA of products); with the same $\lambda$ for all, the matrix remains valid. Check quality: are standardised returns free of clustering?
@@ corr
Correlation says how closely two things move together. It's the ingredient that makes diversification possible, and the one that changes worst when it's needed most.
1 :: Correlation measures only *linear* relationship: with $Y=X^2$ it can be zero although $Y$ is completely determined by $X$.
2 :: Pearson, Spearman (ranks), Kendall (concordant pairs), default correlation, implied correlation of indexes. Between assets, in time, between default and interest.
3 :: Behaviour: high in recessions, fluctuating most in normal times, returning quickly to the mean (about 78% within a month according to one long study of the Dow).
4 :: With a rise in correlation from 0.3 to 0.8 the risk of ten equal shares grows by almost 50%, without any single one becoming riskier.
5 :: Traps: spurious correlation in trends, nonlinear dependency, breaks. Modelling: mean reversion, dynamic, stochastic. Trades: [[volprod|dispersion]], correlation swaps, pairs.
8 :: In stress tests change correlation *and* volatility together, and check that the matrix remains valid.
@@ copula
Two default times each have their own distribution. How do they hang together? A copula separates the two questions: the edges describe the individuals, the copula only the connection.
1 :: Sklar's theorem: every joint distribution can be divided into edges and a copula. So any edges can be combined with any dependence.
2 :: Gauss (no tail dependence), Student t (tails together), Clayton (falls together), Gumbel (rises together). One-factor Gauss as market standard for CDOs.
3 :: Recipe: draw correlated normal numbers → transform with $N(\cdot)$ to uniform ones → insert into the inverse of each edge → default times. Formula of the conditional PD as in [[cport]].
5 :: Tail dependence: with the Gaussian copula and correlation below 1, extremes are independent in the limit. This underestimated in 2007 how many mortgages would fail together: "the formula that killed Wall Street".
7 :: Uses: tranches, first-to-default, aggregation of risk types, joint extremes in portfolios.
8 :: Calibrate edges from CDS, dependence from tranche prices or shares; test result against several copulas: if they differ a lot, that's the model risk.
@@ stress
VaR says how it is on a normally bad day. A stress test asks about the day on which everything breaks. It gives no probability, but an answer to "would we survive that?"
1 :: Complement to VaR, not a replacement: imagination against statistics. Also thinks of what isn't in the data.
2 :: Sensitivity (one factor), historical (1987, 2008, 2020), hypothetical, macroeconomic over several years, reverse (what would destroy us?), climate.
3 :: Chain: scenario → risk factors → losses, income, risk-weighted assets → capital ratio per quarter. Unmentioned factors follow by regression on those mentioned.
4 :: Results: loss, capital ratio at the lowest point, liquidity. Stressed VaR: the same model with the parameters of a crisis year.
5 :: Traps: scenarios too mild, too many without a story, correlations unchanged, no second-round effects, results without consequences.
6 :: Use: limits, capital plan, emergency plans, reduction of concentrations. If a test never changes anything, it's a ritual.
7 :: Supervisory tests since 2009 (America: DFAST/CCAR, Europe: EBA) with published results have become a tool for trust.
8 :: Basel principles: involvement of the board, clear goals, documentation, validation, regular review, independent challenge. See also [[capplan]].
@@ frtb
Banks must hold capital for trading losses. The rules went through three stages: own VaR models allowed (1996), supplements after the crisis (2009: stressed VaR), completely rewritten (FRTB).
1 :: Trading book (intention to sell, daily value) versus banking book. The border is guarded strictly, since banks otherwise shift to where capital is cheaper.
2 :: Basel 1996: standard or internal model with 10-day VaR 99% × at least 3. Basel 2.5: plus stressed VaR, incremental risk charge, comprehensive risk. FRTB: expected shortfall 97.5%, stressed, liquidity horizons 10 to 120 days.
3 :: Standardised FRTB: sensitivities (delta, vega, curvature) × risk weights, aggregated with correlations + default charge + residual risk surcharge. ES over horizons: $\sqrt{ES_{10}^2+\sum(\ldots)^2}$ with nested groups of factors.
4 :: Why 97.5% ES? For normal distribution it's almost equal to 99% VaR (2.34 against 2.33σ), with heavy tails higher.
5 :: Non-modellable risk factors (fewer than 24 real prices a year) have their own charge. Costs of complexity lead many banks to choose the standard method.
6 :: Approval by *desk*: backtest and profit attribution test. Whoever fails uses the standard method.
8 :: Introduction staggered: some countries since 2024, Europe postponed parts, America finished its rules late. Check the current state in your country.
@@ liqrisk
Liquidity is like oxygen: you notice it only when it's missing. Two kinds belong together: can I sell quickly without ruining the price, and can I pay my bills today?
1 :: Trading liquidity (market) and funding liquidity. Solvent companies can fail for lack of the second: Northern Rock, Bear Stearns.
2 :: Exogenous (spread, equal for all) and endogenous (my own size moves the price). Sources: transactions, balance sheet structure, contracts (margin, guarantees, credit lines).
3 :: Cost of liquidation $=\frac12\sum s_i\,V_i$; stressed: $\frac12\sum(\mu_i+\lambda\sigma_i)V_i$. Position 50 million with spread 0.4%: 100,000. Add to the VaR = LVaR.
5 :: Measures: depth, resilience, turnover, hours or days until sale. Signs: widening spreads, bond–CDS basis, end-of-quarter jumps, lost arbitrage relationships.
8 :: Case: from 2007 to 2009, 2020 and 2023 the same sequence: loss or rumour → funding withdrawn → sale → price falls → next one. See [[spiral]].
@@ spiral
Leverage makes a small loss a large one and forces a sale. If many are leveraged and own similar things, one's sale becomes the other's loss. Thus a problem becomes a crisis.
1 :: Leverage = assets ÷ equity. With 25, a loss of 4% wipes out everything. Whoever wants to keep leverage constant must sell when prices fall.
2 :: Loss spiral (equity falls → sell) and margin spiral (haircuts rise → sell even more). Actors: banks, hedge funds, funds, insurers, clearing houses.
3 :: Assets 100, equity 10, target leverage 10. Loss 2: equity 8, so assets must fall to 80: sale of 18 from a loss of 2.
5 :: Contagion: direct (claims), indirect (same assets, prices), information (if this one, then also that one). Systemic: size, interconnection, similarity.
6 :: Counterforces: capital buffers, liquidity reserves, minimum haircuts, clearing, central bank as last resort, limits on concentration.
8 :: Measures: CoVaR (system VaR when an institution is in distress), marginal expected shortfall, network analyses. More on macroprudential instruments: [[basel3]].
@@ liqfund
An open-end fund promises its investors money daily. If it owns things that need weeks to be sold, whoever leaves first gets the full price and the last pays the bill. This is how a run starts without a bank.
1 :: Two risks: asset side (how fast can be sold?) and liability side (who might leave, how much, how soon?).
2 :: Tools: swing pricing, redemption fees, gates, notice periods, side pockets, redemption in kind, suspension, credit line.
3 :: Swing pricing: net outflow 5%, trading costs 1%: price reduced so that those leaving bear the costs, not those staying.
5 :: Forced selling, concentration of investors, margin calls on derivatives, leverage. March 2020: even funds with government bonds under pressure.
6 :: Liquidity buckets, stress tests of outflows, matching redemption terms to assets, ownership analysis, plan with order of sale (pro rata instead of the best first).
8 :: Regulation: American rule of 2016 (maximum 15% illiquid), European LMTs under UCITS and AIFMD from 2026: at least two tools per fund.
@@ op
Operational risk is loss through people, processes, systems and external events. Nobody is paid for it, it grows with complexity, and it ranges from a mistyped number to ruin.
1 :: Includes legal risk, not strategic or reputational (though they often follow). Frequent and small (typing errors) or rare and huge (fraud, disaster).
2 :: Seven event types: internal fraud, external fraud, employment practices, clients and products, damage to assets, system failure, process errors. By loss amounts "clients and products" (fines) leads.
3 :: Framework: identify → assess → mitigate → monitor → report, carried by governance and three lines. Appetite with qualitative statements and indicators.
4 :: Resilience shifts the question from "how do we prevent it?" to "how long can this service be down?": impact tolerance per important service.
5 :: Subject to human psychology: errors aren't reported, controls become habit, growth faster than infrastructure.
6 :: Lines of defence, segregation of duties, business continuity plan, insurance, exercises. See [[opmit]].
8 :: Basel's 2021 principles: culture, framework, board responsibility, change management, technology, continuity, disclosure.
@@ opmeas
How do you measure something that hardly ever happens and is different every time? By combining four sources: own losses, those of others, workshops with experts, and early indicators.
1 :: Loss database: date, amount, cause, type, recovered; with threshold (e.g. 20,000). Near misses belong to it: they're free lessons.
2 :: RCSA (self-assessment of risks and controls), key risk indicators, scenario analysis, external data, bow-tie analysis, fault tree, FAIR for cyber.
3 :: Loss distribution approach: number of cases (Poisson) and amount (lognormal, generalised Pareto) combined by simulation; the 99.9% quantile shows the capital need. Fault tree: independent failures multiply: $0.1\cdot0.05\cdot0.02=0.01\%$.
7 :: Results feed capital ([[opcap]]), insurance, investment in controls. One must compare cost of control with expected loss avoided.
8 :: Workshop traps: overconfidence, anchoring, loud voices. Remedies: anonymous estimates (Delphi), ranges, external cases as a starting point.
@@ opmit
Each risk can be avoided, reduced, passed on or accepted. In operations most is done by reduction: controls that prevent, detect or limit damage.
1 :: Good controls cost less than they save and are tested. Four eyes only help if both really look.
2 :: Preventive (access rights), detective (reconciliation), corrective (backup), directive (instructions). Manual or automatic. Transfer: insurance, outsourcing.
3 :: Residual risk = inherent risk − effect of controls. Test in two parts: design (would it work?) and operation (does it work each time?).
5 :: Failures: optimistic controls ("signed off" in a pile), duplicates of the same control, new products without checks, projects under time pressure.
6 :: Root cause analysis (five whys), action plans with date and owner, new product approval, change management. Insurance has gaps: exclusions, delay, insurer's default.
8 :: Reports: few indicators with thresholds (green, amber, red), trend, top risks, losses, open measures. Regulatory reports by COREP and others; what isn't read isn't a report.
@@ cyber
Attackers need to succeed once, defenders always. Cyber risk is therefore not a question of whether but of when, and good companies are recognised by how quickly they get up again.
1 :: Three goals of protection: confidentiality, integrity, availability. Attackers: criminals, states, insiders, activists.
2 :: Ransomware, phishing, denial of service, supply chain (one supplier infects thousands), theft of data, fraud by fake voices and images.
3 :: Quantify: frequency × loss per event, as a distribution (FAIR): 0.3 events a year × 4 million = 1.2 million expected, but 1 in 100 years 40 million.
5 :: Concentration on few cloud providers, old systems, humans. Quantum computers will break today's public-key encryption: "harvest now, decrypt later" makes data with long confidentiality urgent.
6 :: Identify, protect, detect, respond, recover (NIST); multi-factor authentication, segmentation, offline backups, exercises, red-team tests (TIBER). Migration to post-quantum cryptography with inventory first.
8 :: Rules: in the EU DORA since January 2025: incident reports, tests, register of IT providers. Board members bear responsibility, not only IT.
@@ third
You can outsource the work, not the responsibility. If the cloud fails, customers don't call the cloud provider.
1 :: Reasons: cost, expertise, flexibility. New risks: dependency, access to data, foreign law, subcontractors of subcontractors.
2 :: Life cycle: planning → due diligence → contract → ongoing monitoring → exit. Critical services get the most attention.
5 :: Concentration (all banks at three cloud providers), insolvency of the provider, quality, knowledge lost in one's own house, hidden chain.
6 :: Contract: service levels, right to audit, data location, incident reporting, subcontracting only with consent, exit plan that's been practised.
8 :: Register of all relationships with criticality; annual check; for critical ones a scenario "what if they're gone tomorrow?" International standards increasingly demand exactly this.
@@ aml
Money laundering makes dirty money look clean. Banks are the gate through which it must pass, so the law makes them gatekeepers. Those who look away pay fines in billions.
1 :: Three stages: placement, layering, integration. Terror financing: often small and from clean sources, thus even harder to see.
2 :: Risk-based approach: customers, countries, products, channels. Related fields: sanctions, fraud, bribery, tax evasion.
3 :: Know your customer: identity, beneficial owner, source of funds; simplified, normal, enhanced checks (politically exposed persons). Ongoing: transaction monitoring, alerts, reports of suspicion.
5 :: 95% of alerts are false; the art is to reduce them without overlooking the real ones. Correspondent banking and cash businesses are particularly vulnerable.
6 :: Governance: money laundering officer with access to the board, training, group-wide standards, no "tipping off" of customers, freezing of assets.
8 :: Case: a branch in Estonia through which about 200 billion euros of doubtful money flowed: signs were there for years, reports were written, nobody acted.
@@ conduct
After every crisis it turns out that products were sold to people who didn't understand them. Conduct rules protect investors: disclose, advise suitably, execute well, separate conflicts.
1 :: Goal: fair treatment. Risk for the company: fines, compensation, reputation, loss of licence.
2 :: Europe: MiFID II (suitability, product governance, costs, best execution, transparency), PRIIPs (key information sheet). America: Dodd–Frank (consumer protection, derivatives, Volcker rule), Regulation Best Interest.
5 :: Patterns: sales targets without control (Wells Fargo: millions of invented accounts), manipulation of reference rates, insurance nobody needed, hidden fees.
6 :: Target market per product, incentives without harmful sales bonuses, recording of conversations, complaint analysis, whistleblowing.
8 :: The simple test: would we explain this product and this fee the same way if the customer had our knowledge?
@@ model
Every model is a simplification and thus wrong; the question is whether it's useful and for how long. Model risk arises when a wrong model or a right one in the wrong place leads to decisions.
1 :: Sources: wrong assumption, faulty data, programming error, outdated calibration, use outside the intended purpose.
2 :: Pricing, risk, scoring, planning, and lately [[ai|AI]] models. Graded by importance: strict rules for the critical, light for the small.
3 :: Life cycle: development with documentation → independent validation → approval → use with monitoring → change or retirement. Inventory of all models.
5 :: Cases: LTCM (correlations), London Whale (spreadsheet), CDOs (copula), scoring that disadvantages groups. Valuation without market prices tempts to optimism.
6 :: "Effective challenge" by independent, knowledgeable people with power to say no. Reserves for model uncertainty, limits, alternative models for comparison.
8 :: American guideline SR 11-7 shaped the field from 2011 and was revised in 2026; the core idea remains. Questions for each model: what does it do badly, who noticed, what do we do then?
@@ ai
Machines that learn from data and write texts change the work of banks and funds. They're quick, cheap, tireless, and at times convincingly wrong. Therefore risk management needs more than enthusiasm.
1 :: Uses: credit assessment, fraud detection, documents, trading, customer service, programming. Generative AI adds text, summaries, code.
5 :: Hallucination, bias, no explanation, leaked data, dependence on few providers. For the system: many similar models act alike (herding), faster runs, more convincing fraud.
6 :: Rules by risk: human in the loop for important decisions, tests for fairness, documentation, monitoring for drift. The EU AI Act classes credit scoring of persons as high-risk.
7 :: For investors: productivity gains, but also high investment and concentration in few companies. Markets might become more efficient in calm times, more fragile in stress.
8 :: Start with an inventory: where is AI already used, including inside purchased software, on what data, who's responsible?
@@ nonbank
Half of the world's financial assets are now outside banks: funds, insurers, pension funds, private credit. They lend, leverage and transform maturities, without deposit insurance and mostly without central bank access.
1 :: Why it's growing: stricter rules for banks, low interest, search for yield, technology. Benefits: more sources of finance, losses borne by investors instead of deposits.
2 :: Money market and bond funds, hedge funds, private credit, finance companies, stablecoins, securitisation vehicles.
5 :: Vulnerabilities: liquidity mismatch, hidden leverage (repo, swaps), links with banks (credit lines, financing of funds), valuation without a market, few data. March 2020 and the British pension funds in 2022 showed it.
6 :: Proposals: liquidity tools for funds, minimum haircuts, better data, activity-based rules, stress tests across the whole system, central bank access against conditions.
8 :: For risk managers in a bank: add up all exposures to one fund *group* (loans, derivatives, settlement), not separately by department. Archegos was exactly this gap.
`);
