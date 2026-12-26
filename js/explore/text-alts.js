/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ altb
"Alternative" is everything outside listed shares, bonds and cash. What unites the group isn't the content but the circumstances: little liquidity, few data, complicated structures, high fees and great importance of the manager.
1 :: Families: private equity, private credit, property, infrastructure, natural resources, hedge funds, digital assets. Returns come from risk premiums, illiquidity premium, skill, or from leverage: one should know which.
2 :: Ways in: fund, co-investment, direct investment. From left to right fees fall, while control, effort and necessary knowledge rise.
4 :: What investors hope for: higher return, diversification, inflation protection. What must be deducted: fees, smoothed figures ([[smooth]]), survivorship in databases.
7 :: Absolute return products aim at a positive result regardless of the market; relative ones at beating an index. The opportunity cost: time, liquidity and attention.
8 :: The history of alternatives is a story of large institutions: insurers and railways at first, then university foundations, today also private investors through semi-liquid funds and platforms.
@@ fund
Most private investments are made through a limited partnership: the manager (GP) decides and is liable, the investors (LP) give money and are liable only for that. How the profit is split stands in the waterfall.
1 :: Committed capital isn't paid immediately but called when needed. Typical: 10 years of life, 5 of them for investing, plus extensions.
2 :: Closed-end (private equity), open-end (hedge funds, evergreen), managed account, fund of one, feeder and master fund, SPV. Side letters give individuals special conditions.
3 :: Waterfall: 1. capital back, 2. preferred return (often 8%), 3. catch-up for the GP, 4. split 80/20. European: calculated on the whole fund; American: deal by deal (GP gets money earlier). Example: 100 in, 150 out after a year, 8% hurdle, full catch-up: LP 140, GP 10.
4 :: Fee load: management 1.5 to 2% first on commitment, later on invested capital; carry 20%; additional costs in companies. 2 and 20 turns 12% gross into about 8%.
5 :: Conflicts: the carry is an option for the manager, tempting to risk or to hold too long; fees on large funds reward collecting more than earning.
6 :: Alignment: own money of the GP (2% and more), clawback, high-water mark for hedge funds, key person clause, removal rights, advisory committee, transparent reports (ILPA).
8 :: Compare terms as a package and calculate them in three scenarios (bad, medium, good). More in [[ddterms]].
@@ altperf
Private funds pay in and out at irregular dates, and the manager determines them. Therefore ordinary return figures don't fit, and each special one can be flattered in a certain way.
1 :: Three numbers together: IRR (speed), multiple (size), comparison with the exchange (PME). None on its own is enough.
2 :: IRR, modified IRR, pooled IRR; TVPI = (distributions + remaining value) ÷ paid in, DPI (only cash), RVPI (only remainder); PME after Long–Nickels, Kaplan–Schoar, Direct Alpha.
3 :: Kaplan–Schoar: discount all payments with the index return: $PME=\frac{\sum\text{distributions, discounted}}{\sum\text{payments in, discounted}}$; above 1 the fund has beaten the exchange. IRR: rate at which the present value is zero.
4 :: 100 becomes 130 after one year: IRR 30%, multiple 1.3. 100 becomes 250 after five: IRR 20%, multiple 2.5. The second makes you richer.
5 :: Tricks and traps: credit lines that delay calls raise the IRR but reduce the multiple; early successes dominate for ever; IRRs can't be averaged; several solutions with changes of sign; the remaining value is an estimate.
7 :: J-curve: at first negative through fees, later rising. A final judgement is possible after about 6 to 8 years; until then compare with funds of the same vintage.
8 :: Leverage also in the denominator: exposure in hedge funds refers to notional, not to capital. State gross and net, before and after fees.
@@ smooth
A house that's valued once a year seems to fluctuate less than a share that's quoted every second. But that's due to the measurement, not the house. Whoever takes the reported figures at face value believes in a miracle.
1 :: Smoothing arises through appraisals, rare transactions, old prices, and sometimes on purpose. Sign: returns correlated with their own predecessor.
2 :: Mechanism: $r^*_t=\alpha\,r_t+(1-\alpha)\,r^*_{t-1}$. Reported = part new information, part yesterday.
3 :: Reverse: $r_t=\frac{r^*_t-(1-\alpha)r^*_{t-1}}{\alpha}$, with $1-\alpha$ = autocorrelation. At 0.5 and reported volatility of 6%, the true one is $6\%\cdot\sqrt{\frac{1.5}{0.5}}=10.4\%$.
4 :: Result: volatility up, beta and correlation with shares up, Sharpe ratio down. Mean remains the same. Tests: Durbin–Watson, Ljung–Box, regression with lagged market returns (sum of betas).
5 :: Consequence without correction: optimiser gives far too much to private assets, risk reports are too calm, investors can enter or leave at old prices at the expense of others. Some call the reported calm "volatility laundering"; some willingly pay for it.
@@ liqprem
Whoever can't sell for ten years should be paid for it. That sounds logical. But whether the reward really exists, and how large it is, is one of the most disputed questions in finance.
1 :: Market liquidity (how easily sold) and funding liquidity (how easily financed). Illiquidity has a price for those who need money early, and is nearly free for those who don't.
2 :: Four sources: private vs public, less liquid shares, off-the-run bonds, locked-up funds. In models: Amihud's measure (price movement per turnover), liquidity as a risk factor (Pastor–Stambaugh).
3 :: As an option: whoever gives up selling for a time gives away a put. A two-year lock-up of volatile assets can be worth 10% and more; for whoever wouldn't have sold anyway it's worth nothing.
4 :: Evidence is mixed: buyout funds of older vintages beat the exchange clearly, more recent ones hardly after fees. Best funds yes, average no.
5 :: In a crisis: distributions fail, calls continue, shares have fallen: the private share grows involuntarily (*denominator effect*), and there's nothing liquid left for rebalancing.
6 :: Ladder of liquidity, limits for illiquid shares, credit lines, secondary market as an emergency exit, commitments spread over years.
7 :: Long-term institutions with stable inflows are the natural owners. For private investors in semi-liquid funds: redemptions limited to 5% a quarter are a feature, not an error.
8 :: Before each lock-up ask: how much more do I need to get for it? And what do I do if I need a third of the money within three months?
@@ pacing
A promise of 100 million to a private fund isn't an investment of 100 million. The money is called over years, and returns flow before everything has been called. Whoever wants 10% invested must promise more, and keep the money ready.
1 :: Terms: commitment, call, distribution, unfunded commitment, net asset value. Actually invested are often only 60 to 80% of the commitment.
2 :: Strategies: steady annual commitments (recommended), based on market opinion (rarely successful), recycling of distributions, overcommitment.
3 :: Takahashi–Alexander model: calls = rate × remaining commitment; value = (old value × growth) + calls − distributions; distributions rise along a curve $\left(\frac{t}{L}\right)^B$.
4 :: A target of 100 invested with commitments spread over years typically needs annual commitments of 20 to 25. After 6 to 8 years the programme finances itself.
5 :: Risk: all call at once and nobody distributes (2008/09). Default on a call can cost half of the stake.
6 :: Three layers: cash for the next months, liquid bonds, shares that can be sold; plus a credit line. Overcommitment ratio under supervision; stress case with calls of 150% and distributions of 30%.
7 :: Where to keep money not yet called? Index funds bring more return but more risk of a shortage; cash is safe but dilutes. The comparison should include it: return on commitments, not just on invested capital.
8 :: Update the plan each quarter with actual calls; diversify by vintage since nobody knows the good ones in advance.
@@ pe
Private equity funds buy companies, improve them, and sell them again after three to seven years. They earn through growth, better management, debt and a favourable purchase price, in changing proportions.
1 :: Advantage over the exchange: control, patience, strong incentives. Disadvantage: high fees, little liquidity, great differences between managers.
2 :: By phase: [[vc|venture capital]], growth, [[buyout|buyout]], turnaround and [[distress|distressed]], secondaries. Relatives: PIPE, listed private equity companies, search funds.
3 :: Values of portfolio companies by multiples, discounted cash flow, last round. Entry multiple × EBITDA = enterprise value; minus debt = equity.
4 :: Sources: $\Delta$EBITDA, $\Delta$ multiple, repayment of debt. The gap between top and bottom quarter of managers is often 10 points and more a year, much larger than with share funds.
5 :: Leverage, valuation without prices, concentration, exit window closed, key persons. See [[perisk]].
6 :: Spread by vintage, stage, region, manager; check before entry ([[ddproc]]), advisory committee, reporting.
7 :: For long-term investors with surplus liquidity. Return in the long run several points above the exchange before 2005; afterwards much disputed. Persistence of good managers: with venture yes, with buyout weaker than before.
8 :: Governance: board seats, 100-day plan, incentive programmes for managers. Politics and public opinion: jobs, taxes on carry, debts from dividends.
@@ vc
Venture capital finances companies that have hardly any sales, no collateral and a high probability of failure. That works because a few are successful beyond all measure. One investment in ten pays for all others.
1 :: Extreme right-skew: out of 10 companies, 5 fail, 3 return the money, 1 brings 3 to 5 times, 1 brings 20 times. Whoever misses it has a bad fund.
2 :: Rounds: seed, A, B, C, late; growth capital for minority stakes in profitable companies. Instruments: convertible preferred shares, convertible notes, SAFEs. Special: corporate venture, venture debt, accelerators.
3 :: Venture method: exit value ÷ target multiple = value after the money. Exit 200, 10 times: 20 post-money; for 5 you get 25%. Dilution through later rounds of 40% → needed at the start $\frac{25\%}{0.6}=41.7\%$.
4 :: Pre-money + investment = post-money. Liquidation preference: 1× non-participating: take the money back *or* convert; participating: both. This makes headline values of "unicorns" too high.
5 :: Technology, market, team, financing of the next round (down round), legal protection of the idea, dependency on founders. Down rounds activate protection against dilution (weighted average or full ratchet).
8 :: Term sheet: price, preference, board, veto rights, vesting of founders, pro rata rights, drag-along. Negotiate the *distribution at exit* in a table for several prices.
@@ buyout
In a leveraged buyout a fund buys an entire company, mostly with borrowed money. The debt is repaid from the company's own cash flow. This works with calm companies and goes wrong with fluctuating ones.
1 :: Ideal candidate: steady cash flow, little investment needed, strong position, separable assets, room for improvement, low debt. Management buyout (from inside) or buy-in (from outside).
2 :: Layers of capital: senior loan, high-yield bonds or [[mezz|mezzanine]], equity (today 40 to 50%). Strategies: buy and build, carve-out, public to private, secondary buyout.
3 :: Buy at 10 × EBITDA of 50 = 500, 300 of it debt. After 5 years EBITDA 70, debt 200, multiple 10: $700-200=500$ on 200 equity: 2.5×, IRR 20.1%.
4 :: Break down the gain of 300: growth of EBITDA $20\cdot10=200$, repayment 100, multiple 0. Improvement in operations is worth more than cheap debt, because it can be repeated.
5 :: Interest rises, sales fall, covenants break. High purchase prices, dividend recapitalisation (debt for payout), agency conflicts. Interest cover below 2 is a warning.
8 :: LBO model backwards: with a desired IRR of 20% and assumed exit, what may I pay today at most? This gives the lower limit at which financial buyers step in in every takeover.
@@ exit
A private investment is worth as much as what someone pays for it at the end. The route out should therefore be known before the way in.
1 :: Four main routes: sale to a company (strategic), sale to another fund (secondary buyout), going public, repayment or recapitalisation. Fifth: write-off.
2 :: IPO: high price, prestige, lock-up of 6 months, sale in stages. Direct listing. SPAC: an empty listed shell merges with the company: fast, but diluted by the founder's 20% and warrants. Newer: continuation fund.
6 :: Weigh: strategic buyers pay for synergies; auction brings price, a single buyer secrecy. Dual track (IPO and sale in parallel) keeps both open. Terms: price adjustment, earn-out, guarantees, escrow.
7 :: Exits come in waves with the stock market. If the window is closed, holding periods extend, investors receive no money and new funds find it difficult.
8 :: SPAC maths: of 10 paid per share, after costs, warrants and founder's shares often only 6 to 7 in cash remain. Whoever stays in after the merger lost on average.
@@ direct
Large investors ask: why pay 2 and 20 if I can invest alongside the manager or on my own? The shorter road saves fees, but demands something other than money: knowledge, speed and good governance.
1 :: Fund → fund of funds → co-investment → solo. Co-investment: next to a fund in a single company, mostly with low or no fees.
2 :: Secondaries: buy a used fund stake (LP-led) or take part in a transfer to a new vehicle (GP-led, continuation fund). Advantages: known content, shorter waiting time, softer J-curve.
3 :: Price of a used stake as a percentage of net asset value: 85% of 100, plus takeover of the open commitment. A discount doesn't mean cheap if the value is out of date.
4 :: Fee saving in co-investments: about 3 to 4 points a year gross to net. An initial gain through purchase below NAV raises the IRR, hardly the multiple.
5 :: Adverse selection (are only the bad deals offered?), concentration, short decision times, conflicts: with a continuation fund the manager sells to itself.
7 :: Programme: core of funds, then co-investments with known managers, solo only with own team. Secondaries to get going quickly and to clean up.
8 :: Governance: who decides within two weeks? What does the team earn? Fairness opinion and competitive offers for GP-led deals.
@@ perisk
The risk of private equity doesn't show itself in daily prices. It lies in failed companies, missing distributions, too many promises, and values that stood on paper only.
1 :: Kinds of risk: market, liquidity, funding (calls), capital (loss at the end), valuation, currency, manager.
2 :: Portfolio design: core–satellite, bottom-up (best managers), top-down (by segments), mixture. Diversify by vintage first, then manager, then stage. 15 to 20 funds remove most specific risk.
3 :: VaR on cash flows instead of values: simulate whole fund lives from historical payments, form a distribution of the final multiple. Alternative: with a listed proxy, beta and unsmoothing.
4 :: Beta after unsmoothing: buyout 1.2 to 1.5, venture 1.5 to 2, instead of 0.5 reported. Single fund: probability of a loss about 30%; portfolio of 20: below 5%.
5 :: Selection without persistence is luck; access to the best is limited; dispersion large.
6 :: Monitoring: content and style of the funds, cash forecasts, watchlists, sale on the secondary market, hedging is difficult (currency at most).
8 :: Rating of a fund before its end: compare with vintage, separate realised from unrealised, examine unrealised companies individually.
@@ pcred
When banks withdraw, others lend. In private credit funds give loans directly to medium-sized companies: faster and more flexible than a bank, more expensive, and without a market in which the loan could be sold.
1 :: Mostly floating rate, secured, 5 to 7 years, held to the end. Growth since 2010 through stricter bank rules and money seeking interest. Size of the market: around 2 trillion dollars.
2 :: Direct lending (senior), unitranche (senior and junior in one), second lien, [[mezz|mezzanine]], [[abl|asset-based]], venture debt, distressed, project and property loans. Vehicle: closed-end fund, BDC, evergreen, CLO.
3 :: Yield = reference rate + margin + original issue discount spread over the term + fees. 4.0% + 5.5% + 2 points on 3 to 4 years: about 10.1%. Minus expected loss of 1% and fees.
4 :: Compared with listed loans 1.5 to 3 points more: for illiquidity, size and effort. Leverage in the fund (1:1) raises it further.
5 :: Default, floating rates that overload the borrower, payment in kind as a hidden sign of weakness, valuation by the manager itself, little experience of long recessions.
6 :: Covenants (debt ratio, interest cover), collateral, control as sole lender, diversification over 50 and more names, early conversations. Covenant-lite removes the alarm.
8 :: Questions: recovery in past defaults? Share of PIK? Who are the owners (sponsors)? Overlap with my private equity funds?
@@ abl
Asset-based lending looks less at the borrower than at what can be sold: receivables, stocks, machines, aircraft, music rights. How much money there is, is recalculated each month.
1 :: Borrowing base: only collateral that qualifies counts, multiplied by an advance rate. If it falls, the loan must be reduced.
2 :: Receivables (80 to 90%), inventories (50 to 65%), machines, leasing, aircraft, consumer loans, royalties, litigation finance, trade finance. Factoring: sale instead of pledge.
3 :: Example: receivables 10 million, 1.5 of them overdue, 85% advance: 7.2; stock 6 million at 50%: 3.0. Line: 10.2 million.
5 :: Fraud (receivables that don't exist, pledged twice), falling liquidation values, dilution by returns, concentration on one customer.
6 :: Field examinations, account control (payments go directly to the lender), regular appraisals, daily or weekly reports.
8 :: Why it's interesting for investors: short terms, collateral that pays itself off, little dependence on the stock market. What it needs: a team that knows how to sell a used excavator.
@@ mezz
Mezzanine lies between a secured loan and equity: subordinated, expensive, often with a share in success. It fills the gap when banks no longer lend and owners don't want to give up shares.
2 :: Subordinated loan with cash interest, with payment-in-kind (PIK) interest, with warrants, convertible, preferred equity, holdco loan.
4 :: Three components: cash interest, accrued interest, equity kicker. 8% cash + 4% PIK + warrants for 3 points: around 15% a year. PIK grows: 100 at 4% becomes 121.7 after five years.
5 :: Little recovery in a default (often 10 to 30%), agreements between lenders prevent action (standstill), long duration through PIK.
8 :: Calculate three cases: repayment as planned, early (is there a prepayment fee?), default. Note the intercreditor agreement: who may do what and when?
@@ hf
A hedge fund isn't a class of investments but a legal form with freedoms: it may sell short, borrow, trade derivatives and charge a performance fee. What it does with this differs from fund to fund.
1 :: Features: private, for qualified investors, flexible, leverage, limited redemption, participation of the manager in success. Aim: return independent of the market; in truth usually a beta of 0.3 to 0.5.
2 :: Families: [[hfeq|equity]], [[hfevent|event-driven]], [[hfrv|relative value]], [[hfmacro|macro and managed futures]], multi-strategy, [[hffund|funds of funds]].
4 :: Fees: 1.5 to 2% and 15 to 20% above the high-water mark, sometimes a hurdle. For the manager the performance fee is a call option: at 100, volatility 15%, one year $20\%\cdot0.4\cdot15\%=1.2\%$ of assets a year in value.
5 :: Risks that volatility doesn't show: sold options (small gains, rare disasters), leverage, crowding, illiquidity. Database errors: survivorship (2 to 4 points a year), backfill, self-selection.
7 :: As a diversifier for shares and bonds; dispersion between managers is large, average after fees since 2009 modest. The strategy determines the character, the manager the result.
8 :: Lock-up, notice, gates, side pockets: read them *before* you want to leave. Since the 2010s more transparency through reports to supervisors.
@@ hfeq
Equity hedge funds buy shares that they consider cheap and sell short those they consider expensive. What's left after deducting the market is the difference between the two: skill or lack of it.
1 :: Net exposure = long − short, gross = long + short. 120 long, 70 short: net 50%, gross 190%. Net determines market risk, gross the risk of selection.
2 :: Fundamental long/short, quantitative, market-neutral (beta zero), short bias, sector specialists, activists.
3 :: Return = beta × market + long alpha − short alpha + interest on short proceeds − borrowing costs − dividends. Beta neutrality requires equal beta-weighted sides, not equal amounts.
4 :: Sources: accounting anomalies (accruals), earnings surprises, issuance of shares, insider trades, momentum and value. Breadth × skill, see [[active]].
5 :: Short squeeze (GameStop in January 2021), crowding, factor risk that isn't noticed, liquidity of small companies.
8 :: Questions for the manager: long and short alpha separately, beta over time, overlap with known favourites, limits per position, capacity.
@@ hfevent
Mergers, bankruptcies, spin-offs, changes of management: events change the value of a company within weeks. Event-driven funds bet on whether and when they happen.
1 :: Risk is that of the event, not of the market, at least in calm times. In crises deals fail together, and suddenly it's the market risk after all.
2 :: Merger arbitrage, distressed, activism, special situations (spin-offs, buybacks), multi-event.
3 :: Cash offer 50, price 48.50, before 40: gain 1.50, loss 8.50. Market-implied probability $\approx\frac{48.5-40}{50-40}=85\%$. In a share deal: buy the target, sell short the buyer in the exchange ratio.
8 :: Character: a sold put. Many small gains, rare large losses. Read the merger agreement: conditions, authorities, financing, termination fee. For [[distress|distressed]]: which class controls?
@@ hfrv
Relative value funds look for two things that ought to cost the same and don't. They buy the cheaper, sell the dearer and wait. The gains are tiny, so leverage has to make something of them.
1 :: Convergence trade: earns when prices approach. It doesn't care whether both rise or fall.
2 :: Convertible arbitrage ([[conv]]), volatility arbitrage ([[volprod]]), fixed income (swap spread, curve, basis between bond and future), asset-backed, statistical, multi-strategy.
3 :: Convertible: long bond, short delta shares, earns coupon + interest on short + gamma. Daily gamma gain $\approx\frac12\Gamma(\Delta S)^2$. Basis trade: buy bond, sell future, finance by [[repo]].
5 :: LTCM 1998: over 25 times leverage, right in the long run, bankrupt in the short. The spread can widen first, then lenders demand more margin, then everybody sells the same thing. See [[spiral]].
8 :: Check: leverage by strategy, financing terms, liquidity, stress with doubled spreads, share of positions that others have too.
@@ hfmacro
Macro funds bet on interest, currencies, commodities and indexes; managed futures do the same by computer. Both can go long and short with equal ease and don't need rising share prices.
1 :: Discretionary macro: judgement on politics and economy. Systematic (CTA): rules on prices, usually trend following. Highly liquid instruments, low capital tied up.
2 :: Thematic, relative value macro, trend following (moving averages, breakout), counter-trend, carry, short-term patterns.
3 :: Signal: price above its average → buy, below → sell. Position size inverse to volatility: $\frac{\text{risk target}}{\sigma\cdot\text{contract value}}$. Exponential average: $\lambda\cdot\text{price}+(1-\lambda)\cdot\text{old average}$.
4 :: Many small losses in sideways markets, few large gains: positive skew, like a bought straddle. Good in long crises (2008, 2022), bad in sudden turns.
5 :: False signals, crowding, overfitted rules, leverage; with macro the dependence on one person.
7 :: "Crisis alpha": low average correlation with shares and negative in long falls. That's the reason to hold it, even if annual return is modest.
8 :: Managed accounts give transparency and daily access. Question for systematic managers: how many rules were tried until this one was found?
@@ hffund
A fund of funds buys hedge funds for you: selection, diversification and access in one step. For this you pay a second layer of fees. Liquid alternatives try the same in the form of a public fund.
1 :: Benefits: diversification over 15 to 30 managers, due diligence, small minimum amount. Costs: 0.5 to 1% plus 5 to 10% performance fee on top.
2 :: Fund of funds, multi-strategy fund (one house, netted fees), multi-manager platforms, UCITS and mutual funds with alternative strategies, indexes.
3 :: Netting risk: fund A +20, fund B −20: total 0, but A collects 4. In a multi-strategy house nothing would be due.
4 :: Liquid versions earn 1 to 2 points less a year: limits on leverage and illiquid investments, daily redemption.
5 :: Liquidity mismatch: investors may leave in 30 days, the underlying funds only in 90. Madoff also reached his victims through funds of funds.
6 :: Spread by strategy and manager, limits per manager, reserve or credit line, ongoing control. More than 20 funds add costs instead of diversification.
8 :: Compare after *all* fees with a simple mixture of index funds with the same volatility.
@@ hfrep
If most of a hedge fund's return comes from known risks, then it can be copied cheaply: with index futures and rules. What cannot be copied would be true skill.
1 :: Three meanings of alpha: selection, timing, and *alternative beta* (premiums that used to be called alpha: value, momentum, carry, sold volatility).
2 :: Factor replication (regression on indexes), algorithmic (follow the strategy's rules, e.g. mechanical merger arbitrage), distribution-based (same shape of returns).
3 :: Regress the last 24 to 36 months of the index on 5 to 8 futures, hold these weights next month. Fung–Hsieh: seven factors including straddles on trends explain about half to 80% of variance.
4 :: Clones achieve correlation of 0.8 to 0.9 with indexes with daily liquidity and fees below 1%.
5 :: Always delayed; doesn't find what's truly unique; the index itself is distorted. If a factor is popular, its premium falls.
7 :: Uses: liquid placeholder, benchmark for the manager ("what do I pay 2 and 20 for?"), hedge of an unwanted beta.
8 :: Separate portable alpha: buy market exposure by futures and put the money in an alpha source; combine both, but don't forget margin.
@@ chain
A blockchain is an account book that nobody owns and everybody can check. Entries are combined in blocks, each linked to the one before by a fingerprint. Changing old entries would mean recalculating everything after them.
1 :: Cryptography: hash (fingerprint), key pair (private to sign, public to check). Whoever has the private key has the asset; if it's lost, the asset is lost too.
2 :: Public or permissioned. Consensus: proof of work (computing power), proof of stake (deposited coins). Assets: coins, stablecoins, utility and security tokens, NFTs, central bank money. Smart contracts execute themselves.
5 :: 51% attack, errors in contracts, forks, energy (proof of work), limited speed: safe, decentralised, fast: only two of the three work well together.
8 :: Finance uses: faster settlement, tokenised securities, digital proof of origin, payments. Question to ask always: would an ordinary database be enough?
@@ crypto
A coin like bitcoin pays no interest and no dividend and promises nothing. Its price rests on scarcity, use and the belief of others. Therefore the size of the position matters more than the opinion about it.
1 :: Bitcoin: supply limited to 21 million, new issues halved every four years or so. Ether: fuel of an application platform. Stablecoins: tied to a currency, as good as their reserves.
2 :: Direct holding, funds and ETFs on spot or futures, shares in companies, futures and options, staking.
3 :: Approaches: network value to users (Metcalfe), cost of production, stock-to-flow, comparison with gold, discounted fees for platforms. All with wide ranges and weak evidence.
5 :: Volatility 50 to 80%, falls of 75% several times, theft, exchange failures (FTX 2022), regulation, stablecoins that lose the peg (Terra 2022), manipulation.
7 :: Correlation with shares low at first, 0.3 to 0.5 since 2020. A share of 2% with a volatility of 70% contributes 1.4 points of stand-alone risk: as much as 9% shares with 16%.
8 :: Custody: hot or cold wallets, several signatures, qualified custodian. Checks: proof of reserves, segregation of client assets, insurance, taxation of each trade.
@@ defi
DeFi rebuilds banks and exchanges as programs: loans, trading and interest without a counter. At the same time classic assets, from government bonds to buildings, are placed on the chain as tokens.
1 :: Smart contract instead of institution; collateral instead of credit check; anyone may take part. Oracles deliver outside prices and are the weakest point.
2 :: Decentralised exchanges, overcollateralised loans, stablecoins, derivatives, liquid staking. Tokenisation: money market funds, private funds, property, debt.
3 :: Automated market maker: $x\cdot y=k$. Pool of 100 ether and 200,000 dollars; buying 10 ether costs $\frac{20{,}000{,}000}{90}-200{,}000=22{,}222$: 2,222 each instead of 2,000. Large orders move the price.
4 :: Income: trading fees, interest, token rewards (often the largest part and the least lasting). Impermanent loss with a doubling of price: −5.7% against holding.
5 :: Program errors and hacks, cascades of liquidations, governance by a few holders, unclear law, bank run on stablecoins.
8 :: Tokenised doesn't mean liquid: a building with 10,000 tokens still needs buyers. Check: what right does the token really give, before which court, against whom?
@@ ils
An earthquake doesn't know where the stock market stands. Insurance-linked securities pass natural disasters and lifespans on to investors: a rare source of return that really has little to do with the economy.
1 :: Insurers transfer peaks of risk to the capital market. Investors receive a high coupon and lose capital if the event occurs.
2 :: Catastrophe bonds (trigger: actual loss, industry loss, parameter, model), sidecars, collateralised reinsurance, longevity swaps, life settlements, policies as securities.
3 :: Spread ≈ expected loss × multiple. Probability of an event 2%, loss on it 80%: expected loss 1.6%; at a spread of 6% the multiple is 3.75. Life settlement: death benefit × probability of dying, discounted, minus premiums; if people live longer than thought, the return falls.
8 :: Parametric triggers pay quickly but perhaps not when the damage occurs (basis risk). Watch: climate change in the models, capital locked up after an event, clustering in one region (Florida wind).
@@ ddproc
Choosing a manager is a decision under incomplete information. A fixed process protects against being convinced by a good story, a good lunch or good past figures.
1 :: Three questions: Is the strategy sensible, can this team do it, and is the operation reliable? One "no" is enough.
2 :: Funnel: universe → screening → questionnaire → conversations → visits → references → investment committee → contract → monitoring. Investment and operational due diligence independent, each with a veto.
3 :: Track record: whose is it, under which conditions, which part is realised? Break down return by deal, year, person; loss ratio; comparison with the public market.
4 :: Good signs: clear edge, consistent story in all conversations, mistakes openly analysed, own money invested. Look for the *source* of return: what must be true for it to continue?
5 :: Traps: chasing past returns, growing fund size, style drift, departures, survivorship, one's own confirmation bias.
8 :: After the investment the work continues: quarterly calls, annual meeting, watchlist with criteria that were written down beforehand, and a rule for leaving.
@@ ddops
Studies of failed hedge funds: about half collapsed not because of bad investments but because of operations: false values, missing separation, fraud. For this risk there's no reward.
1 :: Principle: never rely on what the manager says; check with the third party. Administrator, custodian, auditor, bank are called directly, at a number you find yourself.
2 :: Fields: organisation, trading and settlement, cash controls, valuation, service providers, compliance, IT and cyber, business continuity, reports.
3 :: Follow the cash: who may trigger a transfer? Two signatures? Who checks the balance, how often? Then follow a trade: from idea to booking.
4 :: Valuation: who sets prices, how many are from independent sources, what share is level 3? Test: sale prices compared with last valuation.
5 :: Conflicts of interest, related service providers, personal trades of staff, costs charged to the fund, one person with too many functions.
6 :: Separation of front and back office, independent administrator, reconciliation, written valuation policy, insurance, emergency plan. For private funds also: capital calls verified by a call back (fraud by fake emails).
7 :: Weight the result: critical defects (no independent administrator) mean refusal, moderate ones conditions, small ones notes. Repeat every 1 to 2 years.
8 :: On site: speak with those who do the work, not only with those who present; ask to see an example, not the manual.
@@ ddterms
Documents decide what the investor gets when things go badly. The most important sentences aren't in the presentation but on page 87 of the partnership agreement.
1 :: Set: private placement memorandum (offer), limited partnership agreement (contract), subscription form, side letter, due diligence questionnaire.
2 :: Groups: economics (fees, carry, waterfall), governance (key person, removal, advisory committee), liquidity (lock-up, gate, side pocket), transparency, liability.
3 :: Calculate instead of reading: management fee on commitment or invested? 2% on commitment of 100 over 10 years is up to 20, i.e. only 80 to be invested. Preferred return with or without compounding? Catch-up 50% or 100%?
5 :: Red flags: fee offsets missing, wide expense clauses, no clawback guarantee, liability only for gross negligence, manager may change the strategy alone.
6 :: Negotiate: most-favoured-nation clause, co-investment rights, fee discount for size or early commitment, reporting by ILPA standard, excuse rights.
8 :: Structures depend on taxes and jurisdiction: Delaware, Cayman, Luxembourg; blockers for tax-exempt investors; ask a lawyer before signing.
@@ ddfraud
Afterwards everyone says it was obvious. Large frauds weren't well hidden; the signs were visible, but nobody wanted to be the one who asked.
1 :: Fraud triangle: pressure, opportunity, justification. For an investor only opportunity can be controlled: through separation of tasks and independent confirmation.
2 :: Ponzi schemes (Madoff), false valuations, theft, invented track record, insider trading, unauthorised trades, hidden fees, undisclosed conflicts.
3 :: Numbers that are too beautiful: over 90% positive months, Sharpe above 2 without explanation, no relation to the strategy. Tests: Benford's law, jump at zero (hardly any small losses), autocorrelation.
4 :: Madoff: volume of options claimed was larger than the market; three-person audit firm; own custodian. Three phone calls would have been enough.
5 :: Social mechanisms: exclusivity, famous co-investors, affinity (the same community), complicated answers to simple questions.
6 :: Protection: independent custodian and administrator, background checks (courts, education, former employers), whistleblowers taken seriously, courage to say no without proof.
8 :: Case studies as training: Bayou, Amaranth (risk rather than fraud), Allied Capital, 1MDB. Each time ask: what question would have uncovered it?
`);
