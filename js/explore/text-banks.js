/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ bank
A bank borrows short and lends long, takes many small deposits and makes large loans, promises safety and takes risks. This transformation is useful and fragile, so banks are more strictly supervised than any other industry.
1 :: Balance sheet: left loans and securities, right deposits, borrowed money, thin equity of 5 to 10%. Income: interest margin, fees, trading.
2 :: Commercial bank, investment bank (issues, advice, trading), universal bank, savings bank and cooperative. Conflicts of interest between departments demand separation.
5 :: Credit, interest, liquidity, market, operational risk. With 8% equity, a loss of 8% of assets is enough for ruin. Bank run: rational for the individual, disastrous for all.
6 :: Deposit insurance prevents runs but creates moral hazard; therefore capital rules, supervision, resolution plans. Originate-to-distribute shifts risk, not responsibility.
7 :: For analysts: capital ratio, quality of loans, funding mix, sensitivity to interest. Methods: [[fininst]].
8 :: Case Silicon Valley Bank (2023): long bonds, uninsured deposits of a single industry, interest rise: 42 billion withdrawn in one day. No fraud, no complicated product.
@@ insur
An insurer takes premiums today and pays losses later. It lives from the law of large numbers: nobody knows whose house burns down, but how many will burn can be estimated quite well.
1 :: Fair premium = expected loss × discount + costs + profit. Requirement: many independent, similar, measurable risks. Life: long duration, interest. Property: short duration, catastrophes.
2 :: Life (term, whole, unit-linked, annuity), non-life, health, reinsurance. Pension promises as relatives.
3 :: Premium for one year of life insurance: $q_x\cdot S\cdot v$: 0.2% × 100,000 ÷ 1.03 = 194. Combined ratio = losses + costs relative to premiums; below 100% the insurance business itself is profitable.
5 :: Moral hazard (insured are more careless), adverse selection (the endangered insure themselves), catastrophe, longevity, interest guarantees, underestimated reserves.
7 :: Investments follow obligations: bonds with suitable duration, some property and shares from the surplus. Solvency II: capital for a 1-in-200-year loss, thus shares are "expensive".
8 :: Remedies in the contract: deductible, co-payment, limits, medical examination, experience rating. Peaks are passed on: reinsurance, [[ils]].
@@ funds
A fund collects money from many and invests it together. The investor receives diversification, management and simple access, and pays fees that count for more over decades than most suspect.
1 :: Net asset value = (assets − debts) ÷ shares. Open-end: shares are created and redeemed at NAV; closed-end: fixed number, price on the exchange with discount or premium.
2 :: Mutual funds, [[etf|ETFs]], closed-end, [[hf|hedge funds]], [[pe|private equity]], money market. Managers: active or passive, retail or institutional.
4 :: Costs: 1.5% a year reduce 7% over 30 years from 7.6 times to 5.0 times the money. Undesirable practices: late trading, market timing, front running, directed brokerage.
8 :: Industry trends: fee pressure, concentration on giants, active ETFs, private assets for everyone, sustainability, technology.
@@ dealer
Large dealer banks finance trillions overnight, hold securities for hedge funds and settle payments for half the world. They don't fail through a queue at the counter but through five quiet exits used at the same time.
1 :: Business: market making, repo, derivatives, prime brokerage, asset management. Funding short and secured; the franchise rests on trust.
2 :: Five exits: hedge funds withdraw balances; derivative partners move contracts (novation); repo lenders don't renew; clearing bank blocks intraday credit; short-term paper isn't bought.
5 :: Self-reinforcing: whoever helps customers in order not to look weak uses up cash; whoever refuses looks weak. Bear Stearns lost 18 billion of liquidity in a week.
6 :: Counter: more capital, liquidity rules (LCR), central clearing, longer repo, stay on derivative termination, resolution plans, loss-absorbing debt.
8 :: Early sign: rising CDS spread, clients asking to transfer, shorter terms, margins demanded. See [[ewi]].
@@ deposit
Deposits are the cheapest and most peculiar funding: repayable at any time, but mostly remaining for years. A bank that understands how long money stays and what it really costs has half the battle won.
1 :: Reasons for stability: habit, payments, insurance up to 100,000 euros. Unstable: large, uninsured, interest-sensitive, digital.
2 :: Current account, savings, time deposit, brokered; other funding: interbank, repo, commercial paper, central bank, covered bonds, bonds, securitisation.
3 :: Pricing: cost-plus, marginal cost, by conditions, by relationship. If the rate for 100 million rises from 2.0 to 2.5% and 50 come in addition, marginal costs are $\frac{3.75-2.0}{50}=3.5\%$, not 2.5%.
4 :: Deposit beta: how much of a market rate rise is passed on. 0.3 means +1 point market rate, +0.3 deposit rate: the margin grows.
5 :: Runs today are digital: hours instead of days. Concentration by industry, competition from money market funds, brokered money that leaves for the highest bidder.
6 :: Mix of sources and maturities, funding gap plan = planned loans − expected deposits, limits for large depositors, unused lines.
7 :: Choice of non-deposit funding: cost, risk (rate and availability), length of need, size, rules. Cheap overnight money is dear when it disappears.
8 :: Rules: insurance, disclosure of effective interest, reserves. Compute all-in cost including reserve, insurance premium, service costs.
@@ alm
If market interest rises, a bank earns more on new loans but also pays more for deposits, and its old fixed-rate loans lose value. Asset–liability management asks which effect is larger.
1 :: Two perspectives: net interest income (earnings of the next 1 to 2 years) and economic value (present value of all payments). They can point in opposite directions.
3 :: Repricing gap = interest-sensitive assets − liabilities; $\Delta NII=\text{gap}\cdot\Delta r$. Gap −200 million, +1%: −2 million. Duration gap: $D_A-D_L\frac{L}{A}$, $\Delta E\approx-\text{gap}\cdot\frac{\Delta r}{1+r}\cdot A$.
4 :: Assets 1,000 with 4 years, liabilities 900 with 2: gap 2.2; +1% costs about 2.1% of assets, that's 21 of 100 equity.
6 :: Close gaps through swaps, futures, change of terms, floating rates. Behavioural options (prepayment, withdrawal) must be modelled. Supervisory shock: 200 basis points; a loss above 15% of core capital draws attention.
8 :: Reality of 2022–23: hidden losses in held-to-maturity bonds don't show in profit, but become real as soon as deposits leave.
@@ binv
A bank's securities have several jobs: liquidity reserve, income, collateral, counterweight to loan risk, tax. If all jobs are given to the same bonds, they'll fail at one of them.
1 :: Usually 15 to 30% of assets. Mostly government and agency bonds, municipal bonds, mortgage securities.
2 :: Money market and capital market instruments, securitised ones, structured notes. Accounting: trading, available for sale, held to maturity.
3 :: Compare after tax: municipal bond 3.0% against taxable at 25% tax: 4.0%. With total return: coupon + reinvestment + sale price at the end of the horizon.
5 :: Interest, credit, prepayment, call, inflation, liquidity, concentration. Long bonds bring income in calm times and losses at the wrong time.
6 :: Diversify, limit duration, shift with swaps, sell when liquidity is needed *before* the crisis.
7 :: Maturity strategies: ladder (simple, steady), front-end (liquidity), back-end (income), barbell (both), rate expectations (speculation).
8 :: Securities must match pledges: public deposits require collateral. Check: how much is unencumbered and can be turned into cash today?
@@ ltp
Inside a bank the deposit department delivers money and the loan department uses it. What price does one charge the other? If it's wrong, the bank makes long loans that look profitable and aren't.
1 :: Liquidity costs, benefits and risks have to be charged to whoever causes them. Before 2008 many banks charged zero.
2 :: Zero cost, pooled average, matched maturity marginal cost (the best). Also contingent liquidity: credit lines pay for the reserve that they require.
3 :: Transfer price = swap rate + the bank's own funding spread for the maturity. 5-year loan at 6.0%, swap 3.5%, spread 0.9%: 1.6% remains for credit risk, costs, profit.
6 :: Treasury as centre, own balance; daily updated curve; stress additions; same rule for all, no exceptions for favourites.
7 :: It steers behaviour: with an average price long loans are too cheap and stable deposits underpaid, so the bank attracts the wrong business.
8 :: Governance: responsibility with ALCO, documented, checked independently, linked to bonuses. Supervisors see this as a mark of quality.
@@ liqman
A bank fails on the day it can't pay, not on the day it makes a loss. Liquidity management asks each day: what comes in, what goes out, what's left in reserve?
1 :: Demand (withdrawals, credit lines, maturities) and supply (new deposits, repayments, sales, loans). The balance per day is the net liquidity position.
2 :: Strategies: from assets (store reserves), from liabilities (borrow), balanced. Reserve: cash, central bank balance, government bonds, unencumbered.
3 :: Cash-flow ladder: payments by time bands, cumulative gap. Methods: sources and uses, structure of funds (volatile 95%, vulnerable 30%, core 15% reserve), indicators, scenario-weighted average.
6 :: Limits for cumulative gaps, counterbalancing capacity = what can be turned into cash how quickly at which price. Term structure of expected and stressed liquidity.
8 :: Sensible order when money is lacking: excess balances → repo → deposits at a higher rate → sale of securities → central bank. Whoever begins with the last sends a signal.
@@ intraday
A bank sends and receives trillions during a single day. At closing time everything balances, but at 11 o'clock it may be missing billions. Intraday liquidity is about these hours.
1 :: Sources: opening balance, incoming payments, credit from the central bank (against collateral), money market. Uses: payments, settlement of securities, margin, clearing houses.
2 :: Gross systems settle each payment individually (safe, needs much liquidity), net systems balance at the end (saves, but risky); hybrids combine.
3 :: Indicators: largest net debt during the day, share of time-critical payments, turnover ÷ peak use, share paid by noon.
6 :: Prioritise, throttle, limits per customer, reserve, real-time monitoring. Everyone waiting for others' payments: gridlock.
8 :: Basel requires monthly reports; stress cases: own trouble, partner, customer bank, market-wide.
@@ ewi
No liquidity crisis comes from nothing. Beforehand small things change: a lender shortens the term, the spread rises, a large deposit isn't renewed. Early warning indicators collect these things.
1 :: Good indicators look ahead, are measured daily, have thresholds and an owner. Too many is as bad as too few.
2 :: Internal (concentration, growth, outflow, limit breaches), market (CDS spread, share price, funding costs), macro (interest, volatility).
3 :: Set traffic lights by history: amber at the 90%, red at the 99% quantile; test whether they'd have rung before past crises.
4 :: Read direction, not only level: three amber lights rising together say more than one red. A widening CDS spread with unchanged peers means "it's about us"; if everyone's widens, it's the market.
5 :: Case Continental Illinois (1984), Northern Rock (2007), SVB (2023): each time funding concentration was high and known.
6 :: Escalation: who's called at amber, what is decided at red? Connection to the [[lstress|contingency plan]].
8 :: Reports: liquidity ladder, reserve, stress result, largest lenders, LCR, funding costs by term. One page for the board, details for treasury.
@@ lstress
How many days would we survive if deposits left, markets closed and customers drew their lines at the same time? The stress test answers with a number of days, the contingency plan with a list of deeds.
1 :: Horizon of 30 days and up to a year; own trouble, market-wide, both combined. Result: survival period and remaining reserve.
2 :: Deterministic (assumptions), stochastic, reverse. Contingency plan: trigger, team, communication, sources by speed and cost.
3 :: Outflow rates: insured deposits 3–5%, uninsured 10–40%, short-term wholesale 100%, unused lines 10–40%. Reserve after haircuts − net outflow = surplus or gap.
4 :: Example: reserve 90 after haircut, stressed outflow 120, inflow 45: surplus 15; without the inflow, a gap of 30: this is the assumption that decides.
5 :: Forgotten: intraday, collateral after downgrade, off-balance vehicles that must be supported for reputation, currencies that can't be exchanged.
6 :: Act early: actions that are harmless in quiet times (longer funding) are impossible in the storm. Practise the plan, including the telephone list and access to the central bank.
8 :: Integrate with solvency: losses raise funding costs, sales create losses. Independent validation of assumptions.
@@ basel
Why must a bank have equity, and how much? Basel I answered in 1988 with one simple number: 8% of risk-weighted assets. Basel II made it more precise, and thus more vulnerable to optimism.
1 :: Capital absorbs losses so that depositors don't have to. International rules prevent a race for the lowest requirement.
2 :: Basel I: four weights (0, 20, 50, 100%). Amendment 1996: market risk. Basel II (2004): three pillars: minimum capital, supervisory review, disclosure. Credit: standard, foundation and advanced internal ratings.
3 :: Internal ratings: the formula takes the default rate of a very bad year (one in a thousand), multiplies it by the loss rate and subtracts the expected loss.
$$K=LGD\left[N\!\left(\frac{N^{-1}(PD)+\sqrt\rho\,N^{-1}(0.999)}{\sqrt{1-\rho}}\right)-PD\right]\cdot MA$$
Then $RWA=12.5\cdot K\cdot EAD$. The model behind it: [[cport]].
5 :: Weak points: weights invite shifting, ratings outsourced, procyclical (capital requirement rises in recession), liquidity forgotten altogether.
6 :: Pillar 2 closes gaps: interest risk in the banking book, concentration. Solvency II transfers the pillars to insurers.
8 :: Read a capital ratio in both parts: 12% can mean a lot of capital or simply low risk weights. Therefore look at unweighted too.
@@ basel3
The crisis had shown: too little real equity, too much leverage, no liquidity. Basel III (2010) responds to each with a number of its own.
1 :: Common equity (CET1) counts, since only it absorbs losses in ongoing operation. Tier 2 only in insolvency.
2 :: Minimum: CET1 4.5%, Tier 1 6%, total 8%; plus conservation buffer 2.5%, countercyclical buffer 0–2.5%, surcharge for global banks 1–3.5%. CoCos convert or are written down.
3 :: Leverage ratio: Tier 1 ÷ total exposure ≥ 3%. $LCR=\frac{\text{HQLA}}{\text{net outflows in 30 days}}\ge100\%$. $NSFR=\frac{\text{available stable funding}}{\text{required}}\ge100\%$.
4 :: Example: CET1 60, RWA 600, exposure 1,500: 10% and 4%. With a density of 40% the leverage ratio isn't binding; with 25% it might be.
5 :: Side effects: less market making, [[cip|basis]] at quarter end, migration to [[nonbank|non-banks]]. Buffers aren't used for fear of the market.
6 :: Whoever falls into the buffer may still operate but pay out less. Living wills, bail-in, loss-absorbing capacity (TLAC) for resolution without taxpayers.
8 :: CVA capital and rules for clearing houses supplement. Compare across countries carefully: details are national.
@@ baselfin
Two banks calculated for the same portfolio risk weights that differed by a factor of two or more. The final reform of 2017 therefore limits what models may do, and improves the simple methods.
1 :: Aim: comparability and trust, not primarily more capital in total.
2 :: New standard approach for credit (finer weights, also without ratings), limits for internal models (no advanced approach for large companies and banks, minimum values for PD and LGD), new CVA rules, one method for operational risk.
3 :: Output floor: $RWA=\max(RWA_{model},\,72.5\%\cdot RWA_{standard})$. Model 50, standard 80: 58. The advantage of models is capped at 27.5%.
5 :: Banks with many low-risk loans (mortgages) are most affected. Implementation at different speeds: Europe from 2025 with transition, America delayed for years and then revised.
8 :: What to look for: where does the floor bind, how does it change pricing per product, which business moves to non-banks?
@@ opcap
How much capital for errors, fraud and lawsuits? Three methods under Basel II ranged from very simple to very complicated. Basel ended up with one for all.
1 :: Requirement: loss of a year with 99.9% certainty. The data for this simply don't exist, hence the history of trial and error.
2 :: Basic indicator (15% of gross income), standardised (12–18% by business line), AMA (own models: abolished), new standardised approach.
3 :: New: $K=BIC\cdot ILM$. The business indicator from interest, services and financial income, with marginal rates 12, 15, 18%: 1.5 billion → $0.12\cdot1+0.15\cdot0.5=0.195$ billion. ILM from ten years of losses: $\ln\left(e-1+\left(\frac{15\cdot loss}{BIC}\right)^{0.8}\right)$.
8 :: Many countries set ILM = 1: own losses then don't matter. Consequence: capital steers behaviour less, so internal measurement ([[opmeas]]) remains necessary.
@@ ecap
Regulatory capital says what a bank must have, economic capital what it needs in its own estimation. It turns different risks into one currency and makes businesses comparable.
1 :: Economic capital = quantile of the loss distribution (e.g. 99.95% for rating AA) − expected loss, over one year.
2 :: Per risk type: credit, market, operational, business; then aggregated. Measures of return: RAROC, RORAC, economic profit.
3 :: $RAROC=\frac{\text{income}-\text{costs}-EL+\text{return on capital}}{\text{economic capital}}$. (4.0 − 1.2 − 0.6 + 0.2) ÷ 16 = 15%. Compared with the hurdle, the cost of equity, adjusted: $\frac{RAROC-r_f}{\beta_E}$ against market premium.
5 :: Aggregation: correlation between risk types uncertain, often copied from others; different horizons; missing interactions (interest rise → defaults).
7 :: Uses: price of a loan, limits, bonus, buying and selling divisions, comparison of loan with bond. Capital allocated by contribution, not stand-alone.
8 :: Basel's list of concerns: confidence level, data, validation, use by management. A measure that's calculated only for the supervisor is wasted.
@@ capplan
After the crisis supervisors no longer ask "how much capital do you have?", but "how much will you have if things go badly for nine quarters?" The capital plan answers with forecasts, not with a snapshot.
1 :: Start with capital, plus earnings, minus losses, dividends and buybacks, divided by RWA under stress. The lowest point counts.
2 :: America: DFAST (common assumptions), CCAR (plus plan), stress capital buffer. Europe: ICAAP (own), SREP (supervisory), EBA test. Seven principles for good planning.
3 :: Pre-provision net revenue − loan losses − trading losses ± tax. PD 2% × LGD 45% × 500 billion: 4.5 a year, in the stress case PD 5% and LGD 55%: 13.75. CET1 ratio 12% → 8.5% at the low.
6 :: Actions prepared: suspend dividends, issue shares, sell divisions, reduce RWA; each with amount, duration, feasibility *in* the crisis.
8 :: Weak spots found by supervisors: insufficient risk identification, assumptions too favourable, models not validated, missing documentation, board not involved.
@@ fundreg
Who may manage a fund, to whom may it be sold, what has to be disclosed? The answers differ by region, but the pattern is similar: retail investors get much protection, professionals much freedom.
1 :: Reasons: protect investors, prevent market abuse, limit systemic risk. Exceptions depend on wealth, knowledge, number of investors.
2 :: Europe: UCITS (retail, diversified, daily liquid), AIFMD (alternative managers, passport), national private placement. America: Securities Act, Investment Company Act (exemptions 3(c)(1), 3(c)(7)), Advisers Act, form PF. Asia: Singapore, Hong Kong, Japan, China each their own.
4 :: Marketing rules: past returns only net and gross alike, no cherry-picking, hypothetical results only with explanations. For private wealth: more protection, new vehicles (ELTIF, interval funds).
7 :: For investors: where is the fund based, what custodian duties, who supervises, which reports are due? Equal strategy as a UCITS or hedge fund = different freedom, different costs.
8 :: Rules change faster than books; check the current state with the authority before you base a decision on it.
`);
