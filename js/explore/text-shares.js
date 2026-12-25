/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ common
A share is a piece of a company. The owner gets what's left when employees, suppliers, lenders and the state have been paid: sometimes a great deal, sometimes nothing. In return, the loss is limited to what was invested.
1 :: Three rights: a share of profit (dividend, if declared), a vote at the general meeting, and a claim on what remains in liquidation. No right to repayment: whoever wants money back must find a buyer.
2 :: Classes with different voting rights (founders often keep the majority of votes with few shares), statutory or cumulative voting, public and private equity, growth and value, large and small companies.
3 :: Value = present value of all future payments to shareholders. As these are uncertain and endless, there are several routes: [[ddm]], [[fcf]], [[resid]], [[mult]] and the value of assets. Good practice uses at least two.
4 :: Total return = dividend yield + price change, for foreign shares also currency. Book value looks back, market value ahead. ROE says how well the company uses its owners' money; the cost of equity says how much they expect ([[capm]]).
5 :: Risk has two parts: the general one (economy, interest, mood) that can't be diversified away, and the company's own. Debt magnifies both. History: broad indexes fell by half in 2000–2002 and 2007–2009.
6 :: Diversify over 30 and more companies, industries and countries; hedge the market part with [[fwd|index futures]]; protect with [[parity|puts]]; limit the size of a single holding.
7 :: The growth engine of nearly every long-term portfolio. The longer the horizon and the more stable the other income, the larger the share can be. See [[eqport]].
8 :: Reading a company in five minutes: what does it sell, who else sells it, how much remains of each euro of sales, how much debt, what has the price already assumed?
@@ pref
Preference shares stand between bonds and common shares: a fixed dividend like a coupon, paid before the common shareholders but after all lenders, usually without a vote.
1 :: The dividend is a preference, not a promise: if it's cancelled, that isn't a default. In liquidation the par value is paid before common shareholders receive anything.
2 :: Cumulative (missed dividends must be made up) or not; participating (extra when profits are high); convertible into common shares, typical in [[vc]]; callable by the issuer; perpetual or with maturity.
3 :: Perpetual with a fixed dividend: $V=\frac{D}{r}$. A dividend of 5 and a required return of 6.25% give 80. If callable, subtract the option as with a [[callput|callable bond]].
4 :: The required return lies between that of the bonds and of the common shares. The interest rate determines the value far more than profit does.
5 :: Three dangers: rising interest rates (long duration, about $\frac1r$, so 16 years at 6.25%), cancelled dividends in trouble, and a call when rates fall. Banks issue most of them, so there is a concentration in one sector.
6 :: Prefer cumulative terms, spread over sectors, hedge rates with futures; watch coverage: profit ÷ (interest + preferred dividends).
7 :: For investors who seek steady income and whose taxes favour dividends over interest. For companies: equity without a loss of votes.
@@ dr
Buying a share abroad means more than another price: different currency, different exchange hours, different law. Depositary receipts pack a foreign share so that it can be traded like a local one.
1 :: Reasons: a larger choice, diversification, growth in other countries. Obstacles: restrictions on foreigners, information, taxes, settlement.
2 :: Direct purchase, depositary receipt (a bank holds the shares and issues receipts), global registered share, basket of receipts as an ETF. Sponsored: with the company's participation, votes with the holder; unsponsored: votes with the bank. In America three levels plus private placement, with increasing disclosure.
4 :: Return in own currency: $(1+R_{local})(1+R_{FX})-1$. A share gains 10% and its currency loses 8%: $1.10\cdot0.92-1=1.2\%$. The receipt doesn't remove the currency risk, it only hides it: it's quoted in dollars, but follows the share's home currency.
5 :: Currency, politics (expropriation, capital controls), weaker shareholder rights, low liquidity, withholding tax.
8 :: Receipt price ≈ ratio × share price × exchange rate. If it deviates, dealers exchange receipts for shares and earn the difference; if exchanging is prohibited, the gap can last.
@@ etf
An exchange-traded fund is a basket that trades like a share. Its trick is the in-kind exchange: large traders swap baskets of shares for fund shares and vice versa. This keeps the price close to the value of the contents, and costs low.
1 :: Two markets. Primary: authorised participants deliver the basket and receive new ETF units (creation), or the reverse (redemption). Secondary: everyone else trades units on the exchange.
2 :: By replication: full, sampling, synthetic with swaps. By content: shares, bonds, commodities, factors, active, leveraged and inverse, single-share. Legal cousins: exchange-traded notes, which are debt of a bank.
3 :: Arbitrage keeps the price near the net asset value: if the ETF costs more than the basket, participants buy the basket, create units and sell them. The band is about as wide as their costs.
4 :: Tracking difference = ETF return − index return, mostly close to the fee. Tracking error = fluctuation of this difference. Causes: fee, sampling, taxes, dates, but also income from securities lending.
5 :: Leveraged ETFs reset daily: over longer periods they don't deliver twice the index. Index 100 → 110 → 99 is −1%; the double daily version goes 100 → 120 → 96, −4%. Further risks: discounts in a crisis (bonds, March 2020), issuer risk with ETNs, closure of the fund.
6 :: Before buying: spread, volume of the *contents*, tracking difference over several years, method of replication, counterparty. Trade large amounts by limit or with an authorised participant.
7 :: Core of a portfolio, quick entry into a market, parking place between managers, tilt towards a factor, rebalancing, hedging. See [[passive]].
8 :: Total cost for a holder = fee × time + half the spread on purchase and sale + deviation from net asset value. Short holding: the spread decides. Long holding: the fee.
@@ issue
Shares come into being when a company needs money and gives up part of itself for it. The first public sale is called an IPO. Later the company can sell further shares, buy its own back, or disappear from the exchange.
1 :: Motives: money for growth, exit for early investors, currency for acquisitions, fame. Price: disclosure, costs of typically 5 to 7%, pressure of quarterly figures.
2 :: IPO with underwriting, direct listing (no new money), merger with a SPAC, private placement, PIPE. Later: secondary offering, rights issue. Reverse: buyback, takeover, delisting.
3 :: Rights issue: with $N$ old shares per new one the price after is $\frac{N\cdot P+S}{N+1}$. Four old at 50 and one new at 40: 48. Whoever takes part or sells the right loses nothing; whoever lets it expire does.
8 :: IPOs are on average issued too cheaply: the first-day gain is a present for the buyer and a cost for the old owners. In the long run many new shares lag. Read the prospectus: use of proceeds, lock-up, voting classes.
@@ payout
A company can give its profit back in two ways: as a dividend to all, or by buying its own shares. In a world without taxes and with fair prices both have the same value. The real world makes the difference.
1 :: Dates: declaration, ex-date (from here the buyer no longer gets the dividend, and the price falls by roughly that amount), record, payment. Payout ratio = dividends ÷ profit.
2 :: Regular, special, liquidating, stock dividend and split (only cut the cake into more pieces). Buybacks: in the market, fixed-price tender, Dutch auction, direct negotiation. Policies: stable, constant payout ratio, residual.
3 :: Buyback with own cash raises earnings per share if the earnings yield exceeds the after-tax return on the cash used. Bought above book value, book value per share falls. More earnings per share isn't automatically more value.
4 :: Theories: irrelevance (Miller–Modigliani), bird in the hand (safe dividend preferred), taxes (capital gains preferred), signals (a raised dividend shows confidence), agency (less money for foolish projects).
5 :: Warning signs: payout above free cash flow, buybacks financed with debt at high prices, buybacks only to offset options for managers.
6 :: Test safety: dividend cover = profit ÷ dividend, and better: free cash flow ÷ (dividend + buybacks). Below 1 for several years can't last.
8 :: Taxes change the comparison: profit is taxed at the company and dividends again at the owner (double taxation), unless there's a split rate or an imputation credit.
@@ industry
Even an excellent company earns little in a terrible industry. Therefore one starts with the field: how large is it, how does it grow, who has the power, and how is profit divided?
1 :: An industry is a group of companies whose products satisfy the same need. Classifications (GICS, ICB) sort by main source of revenue; statistical methods by similar price behaviour.
2 :: By sensitivity to the economy: cyclical, defensive, growth. By phase: embryonic, growth, shake-out, mature, decline. By structure: from perfect competition to monopoly, see [[firms]].
3 :: Size: count from above (market × share) or from below (customers × price × frequency). Concentration: share of the largest four, or HHI = sum of squared shares. Shares of 40, 30, 20 and 10%: 3,000, highly concentrated.
4 :: Porter's five forces: rivalry, new entrants, substitutes, power of suppliers, power of customers. The weaker they are, the longer returns stay above the cost of capital.
7 :: Outside influences: politics, economy, society, technology, law, environment. Strategy for the company: cost leader, differentiation, niche. Whoever is in the middle is squeezed by both sides.
8 :: Practice: build a table with market shares over five years. Stable shares with rising margins suggest protective walls; jumping shares suggest price war.
@@ analysis
The question isn't "is it a good company?", but "how does it earn money, why can't others do the same, and how long will this last?" Only then do numbers make sense.
1 :: Business model: customers, offer, channel, price, costs. Break revenue down: price × quantity, by product, region, new and existing customers.
2 :: Cost structure: fixed or variable. Many fixed costs give high *operating leverage*: with sales up 10% and a DOL of 3, operating profit rises by 30%, and falls just as fast.
3 :: Unit economics: contribution per unit, customer value ÷ acquisition cost, break-even = fixed costs ÷ contribution. ROIC = operating profit after tax ÷ invested capital: above the [[wacc|cost of capital]] value is created, below it destroyed.
4 :: DuPont dissects ROE into margin × turnover × leverage: an increase by leverage is worth less than one by margin. More in [[ratio]].
5 :: Risks: dependence on a few customers or suppliers, outdated technology, debt maturing at the wrong time, management with other goals.
8 :: Sources: annual report, regulatory filings, customers, competitors, trade associations. Always compare what management said three years ago with what happened.
@@ forecast
A forecast isn't prophecy but a chain of assumptions that everyone can check. The goal isn't to be exactly right but to know which assumptions carry the value.
1 :: Four starting points: historical trend, convergence to a base rate (what usually happens to such companies?), management guidance, own judgement. Mix them consciously.
2 :: Order: revenue → operating costs → operating profit → interest and tax → balance sheet (receivables, inventories, assets) → cash flow. Everything is linked: more sales need more working capital. See [[fmodel]].
3 :: Revenue from drivers (price × volume, market × share), costs as fixed and variable, investment as maintenance and growth. Inflation: how much can be passed on to customers without losing them?
4 :: Test plausibility: does the ROIC fit the industry? Is the implied market share possible? Has any company of this size ever grown this fast?
5 :: Thinking errors: overconfidence, anchoring at guidance, clinging to old opinion, illusion of control through too much detail, representativeness instead of base rates.
8 :: Use at least three scenarios with probabilities and name for each the observation that would tell you it's happening.
@@ report
An analysis is only useful if someone else can understand, check and use it. An equity research report is a chain of reasoning: recommendation, reasons, valuation, risks.
1 :: The first page contains everything: buy or sell, target price, current price, the thesis in three sentences, the most important risk. The rest is evidence.
2 :: Sell side: publishes, serves many clients, is rich in contacts. Buy side: works for its own portfolio, short, with clear conclusions. Structure: business, industry, financials, valuation, governance and sustainability, risks.
5 :: Conflicts of interest: the bank that wants a company as customer rarely writes "sell". Regulations and the [[s6|standards]] require disclosure and separation.
8 :: Checks: is it clear what differs from market opinion? Are facts and judgement separated? Do the numbers in text, table and model match? What would refute the thesis?
@@ eqval
Price is what you pay, value what you get. Valuation tries to estimate the second in order to judge the first. All methods are variations of three ideas: what will flow to me, what do similar things cost, what is there?
1 :: Intrinsic value: present value of expected payments. Going concern or liquidation value; fair market value between two informed parties; investment value for one particular buyer.
2 :: Present value models ([[ddm]], [[fcf]], [[resid]]), multiples ([[mult]]), asset-based models. Total value can be found from above (enterprise value minus debt) or directly for shareholders.
3 :: The model must fit the company: stable dividends → DDM; none or unsuitable ones → free cash flow; negative cash flow but reliable accounts → residual income; banks → equity methods, not EV; raw materials and property → assets.
7 :: Sum of the parts for conglomerates, which often trade below that sum. Compare the estimated value with the price and require a margin of safety that matches the uncertainty.
8 :: Do a sensitivity table with the two most important assumptions (usually growth and required return). If the recommendation flips within a plausible range, it isn't one.
@@ ddm
Whoever keeps a share for ever gets nothing but dividends. So its value is the present value of all dividends. The models differ only in how they describe growth in the distant future.
1 :: With sale after a year: $V_0=\frac{D_1+P_1}{1+r}$. Since $P_1$ depends on the following dividends, the chain runs on to infinity.
2 :: Constant growth (Gordon), two stages (fast, then normal), H-model (growth falls gradually), three stages, freely forecast with terminal value.
3 :: $V_0=\frac{D_1}{r-g}$. With $D_1=2.10$, $r=9\%$, $g=5\%$: 52.50. If $g$ is 6%, already 70: one point changes a third of the value. H-model: $V_0=\frac{D_0(1+g_L)+D_0H(g_S-g_L)}{r-g_L}$.
4 :: Turn it around: the price tells you which growth the market assumes. Split of value: $\frac{E_1}{r}$ without growth + PVGO, the value of the growth opportunities. Justified leading P/E $=\frac{1-b}{r-g}$.
7 :: Sustainable growth $g=b\cdot ROE$: whoever retains 40% and earns 15% on it grows at 6% without new shares. No company grows faster than the economy for ever.
8 :: Suitable for mature, dividend-paying companies seen from a minority shareholder's position. Check that the terminal value isn't 90% of the total without you noticing.
@@ fcf
Dividends are what the company pays, free cash flow is what it *could* pay. This makes the model usable for companies without dividends and for buyers who want control.
1 :: FCFF: for all providers of capital, before interest. FCFE: for shareholders, after interest and changes in debt. First with the [[wacc|WACC]], second with the cost of equity.
2 :: One stage, two stages, three stages; the company's value plus non-operating assets (excess cash, stakes) minus debt gives the value of equity.
3 :: $FCFF=NI+NCC+Int(1-t)-FCInv-WCInv$, and $FCFE=FCFF-Int(1-t)+\text{net borrowing}$. Constant growth: $V=\frac{FCFF_1}{WACC-g}$. If debt is stable FCFE is more convenient, if it changes strongly FCFF.
4 :: Compare with reality: how much of the profit becomes cash? A company with rising profit and falling free cash flow needs an explanation.
8 :: Traps: EBITDA isn't cash flow, share-based pay is a real cost, investment must be enough for the assumed growth, and preferred dividends must be subtracted.
@@ mult
A multiple compares the price with something the company produces: profit, book value, sales, cash. It's quick and close to the market, but only as good as the comparison group.
1 :: Law of one price: similar companies should have similar multiples. Method of comparables (against others) or of fundamentals (derived from growth, risk and payout).
2 :: P/E (trailing or forward), P/B, P/S, P/CF, dividend yield; enterprise multiples EV/EBITDA and EV/sales, independent of financing. PEG = P/E ÷ growth. Banks: P/B. Young firms: P/S or users.
3 :: Justified: $\frac{P_0}{E_1}=\frac{1-b}{r-g}$, $\frac{P_0}{B_0}=\frac{ROE-g}{r-g}$. Normalise cyclical profits: average over a cycle, or average ROE × current book value.
5 :: Traps: numerator and denominator must match (EV with EBITDA, price with net income); negative profit makes P/E meaningless (use E/P); different accounting; an outlier spoils the mean, so take the median or harmonic mean.
7 :: Screening: cheap by several multiples plus quality. A low P/E can be a bargain or a warning ("value trap"). Momentum multiples (surprise, relative strength) complete the picture.
8 :: Order: choose peers with the same growth and risk, adjust figures, compare, explain the *difference* in words, only then judge.
@@ resid
A company creates value only if it earns more on its equity than shareholders could earn elsewhere. Residual income is exactly this surplus. The value is book value plus everything that comes in excess.
1 :: $RI_t=NI_t-r\cdot B_{t-1}$. Equity 100, cost of equity 10%, profit 12: residual income is 2. With profit 8 the company destroys value, although it reports a profit.
3 :: $V_0=B_0+\sum\frac{RI_t}{(1+r)^t}$. With constant growth: $V_0=B_0+\frac{(ROE-r)B_0}{r-g}$. Since much of the value is already in $B_0$, the terminal value weighs less than with a DDM.
4 :: Persistence factor $\omega$ between 0 and 1: how quickly competition takes away excess returns. Strong brands: high; ordinary business: low. Relatives: EVA (company-wide with WACC) and MVA (market value − invested capital).
5 :: The clean surplus relation must hold: change in book value = profit − dividends. Items that go directly into equity (currency, securities) violate it and must be corrected.
7 :: Good for companies without dividends or with negative free cash flow, and for banks, whose book value is close to reality. Bad with unreliable accounting.
8 :: From price to assumption: insert the market price and solve for the growth or duration of excess returns that it presupposes.
@@ privval
A private company has no price on a screen. Its accounts mix business and family, and a stake in it can't be sold tomorrow. The valuation uses the same models but needs more corrections.
1 :: Occasions: sale, financing, inheritance, divorce, tax, share plan. The purpose determines the standard of value (fair market, fair, investment value), and that determines the result.
2 :: Income approach (discounted cash flow, capitalised cash flow, excess earnings), market approach (listed comparables, whole transactions, earlier transactions in the same shares), asset approach.
3 :: Normalise first: replace the owner's salary by a market one, remove private expenses, rent at market level. Required return: CAPM with beta of comparable companies, or build-up: riskless + market + size + industry + special surcharge.
6 :: Discounts: no control $DLOC=1-\frac{1}{1+\text{premium}}$, no marketability DLOM (estimated from restricted shares, pre-IPO sales or put options). They multiply: 20% and 25% together are 40%, not 45%.
8 :: Fund managers value every quarter by fair value: last round, multiples, discounted cash flow, scenarios. See [[perisk]] for the effects on reported risk.
@@ eqport
A share portfolio isn't a collection of good ideas. It has a job (growth, income, inflation protection), a yardstick (benchmark), a budget (costs, risk) and an owner with values.
1 :: Roles: capital growth, dividends, diversification, partial protection against inflation. The universe is segmented by size, style, sector, region.
2 :: From passive to active there's a continuum: index fund, factor tilt, moderately active, concentrated. The more active, the higher the fee and the need for real skill.
4 :: Income: dividends, securities lending (typically a few hundredths, more for scarce shares), option writing. Costs: management, performance fee, trading, "slow" costs through price pressure.
6 :: Risk controls: limits for single names, sectors, factors and countries; clear definition of the benchmark.
7 :: Shareholders can improve companies: dialogue, voting, resolutions. Advantage: knowledge and influence. Danger: insider knowledge, cost for one, benefit for all.
8 :: Values and convictions: exclusion, best in class, thematic, impact; see [[esg]]. Write down which goal has priority when return and values collide.
@@ passive
Passive investing means following a rule instead of an opinion. Before costs all investors together earn the market; after costs whoever pays least is ahead of the average.
1 :: "Passive" describes the implementation. The choice of index (market, equal-weighted, value) is an active decision.
2 :: Vehicles: index fund, [[etf]], separate account, futures and swaps as overlay. Strategies: broad market, or rule-based factor strategies ("smart beta") for return, risk or diversification.
3 :: Full replication: all members, minimal deviation as long as they're liquid. Stratified sampling: representatives per cell. Optimisation: with a risk model. With more members tracking error first falls, then rises through costs of tiny positions.
5 :: Sources of deviation: fees, trading costs, cash, sampling, taxes. Concentration: in a cap-weighted index a few giants can make up a third.
7 :: Performance of an index portfolio also needs explanation: which shares, sectors, factors carried it? And voting rights are exercised here too, since you can't sell what you dislike.
8 :: Compare offers by tracking difference and not only fee; test the time of rebalancing, dividends (withholding tax) and lending income.
@@ activeeq
Active managers believe they know something the price doesn't yet show. They find it by reading (fundamental), by calculating (quantitative) or by acting themselves (activist).
1 :: Fundamental: deep knowledge of few companies, judgement, future. Quantitative: small knowledge of many companies, rules, past. Mixtures are becoming the norm.
2 :: Bottom-up (value, growth, quality, income, special situations), top-down (countries, sectors, volatility, themes), factor-based, statistical arbitrage, event-driven, activist.
3 :: Factor test: sort by a characteristic, buy the best fifth, sell the worst, measure the spread. Information coefficient: correlation between forecast and result; 0.05 is already good if there are many bets.
4 :: Style: by holdings (what's inside) or by returns (what does it behave like?). A manager with a "growth" label whose returns look like the index is an expensive index fund.
8 :: Traps: value trap, look-ahead and survivorship bias in the backtest, crowding (in August 2007 many quantitative funds sold the same shares at the same time), costs of frequent trading.
@@ eqcons
Good ideas become a good portfolio only through construction: how much of which position, how much risk, how much distance from the index, and how large may the fund become before its trades ruin the return?
1 :: Three sources of active return: rewarded factors, alpha (skill), luck. Building blocks of the process: factor weights, alpha, position size, breadth.
2 :: Systematic or discretionary, bottom-up or top-down. Long-only, long extension (130/30: 130 long, 30 short), long/short, market-neutral.
3 :: Active share $=\frac12\sum|w_p-w_b|$: how different the holdings are. Active risk: how different the returns are. One doesn't follow from the other: a diversified stock picker has high active share and low active risk.
4 :: Fundamental law: $IR\approx TC\cdot IC\cdot\sqrt{BR}$: skill × square root of the number of independent decisions × how freely they can be implemented. More in [[active]].
5 :: Contribution to variance per position; heuristic limits (maximum per name and sector) and formal ones (VaR, volatility, drawdown). Leverage beyond a certain point reduces geometric return.
6 :: Budget: absolute or relative risk? Fits the strategy: many small positions with a systematic approach, few large ones with conviction. Review whether the risk taken is the one intended.
7 :: Benefits of short positions: bad news can be used, less market risk. Costs: borrowing fee, margin, unlimited loss, and a rising market works against you.
8 :: Trading costs grow with size, turnover and small companies. The market impact limits capacity: a strategy that works with 100 million can die with 5 billion.
`);
