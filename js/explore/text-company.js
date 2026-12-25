/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ forms
A company is a bundle of contracts under one name. Its legal form decides three things: who's liable, who has the say, and how easily money can be raised.
1 :: The more owners and strangers give money, the more the limitation of liability matters. Only with it can a person own shares in 30 companies without fear for the house.
2 :: Sole proprietorship, general and limited partnership, limited company, corporation (public or private). Stakeholders: owners, lenders, staff, customers, suppliers, state. Lenders want safety, owners upside.
3 :: Double taxation: profit 100, corporate tax 25%, dividend tax 20%: 60 remains. In a partnership profit is taxed once, with the partner.
5 :: Business models fail when costs per customer exceed what a customer brings, when dependence on a platform is total, or if copying is easy.
7 :: Business model in five questions: who, what, how, how much, why us? Types: subscription, platform, franchise, licence, razor and blade, freemium. See [[analysis]].
8 :: Changes of form: start-up → limited company → exchange listing → perhaps private again. Free float and majority show who really controls.
@@ corpgov
Those who own a company rarely run it. Governance is the set of rules which makes those who run it act for those who own it, and doesn't forget the others who depend on it.
1 :: Principal–agent: managers know more and have own interests (size, comfort, salary). Further conflicts: majority against minority, owners against lenders.
2 :: Shareholder and stakeholder view. Bodies: general meeting, board (one-tier or two-tier), committees for audit, pay, nomination, risk.
4 :: Good governance: lower cost of capital, fewer scandals, better decisions; bad: discount on the valuation. Environmental and social factors belong to it: see [[esg]].
5 :: Red flags: CEO is also chair, directors for 20 years, related-party business, different voting rights, bonus on size, frequent change of auditor.
6 :: Tools: independent directors, share-based pay with a long horizon, votes, covenants, law, takeover market, activists.
8 :: Check in 15 minutes: who sits on the board, how long, with what stake? What is the bonus paid for? Which transactions with insiders are in the notes?
@@ wc
A profitable company can go bankrupt if customers pay in 90 days and suppliers want money in 30. Working capital is the bridge between them, and it costs money.
1 :: Net working capital = receivables + inventories − payables. More growth usually means more money tied up.
2 :: Sources of liquidity: primary (cash, credit lines, cash flow), secondary (selling assets, renegotiating debts). Financing: supplier credit, lines, factoring, commercial paper.
3 :: Cash conversion cycle = days of inventory + days of receivables − days of payables: $60+45-30=75$ days. Supplier discount 2/10 net 30: $\left(1+\frac{0.02}{0.98}\right)^{365/20}-1=44.6\%$: always take it.
4 :: Current ratio, quick ratio, cash ratio. High isn't automatically good: maybe unsold stock or customers who don't pay.
5 :: Drags on liquidity (slow money in), pulls (money out too early). Signals: longer payables, sale of receivables at the end of the year.
6 :: Conservative (long-term financed), moderate, aggressive (short-term financed: cheaper but dependent on renewal).
7 :: Compare only within an industry: a supermarket has a negative cycle (customers pay before suppliers get theirs), a shipyard hundreds of days.
8 :: One day less in receivables on sales of 365 million releases one million once and for all.
@@ capex
An investment is good if it brings more than the money could have earned elsewhere at the same risk. That's all that net present value says, and it's the most important rule in corporate finance.
1 :: Only cash flows count, only additional ones, after tax, including opportunity costs, without sunk costs and without financing costs (they're already in the discount rate).
2 :: Kinds: maintenance, replacement, expansion, new products, regulatory. Dependencies: independent, mutually exclusive, budget-limited.
3 :: $NPV=\sum\frac{CF_t}{(1+r)^t}-I$; IRR: rate with NPV 0. −100, then 60 and 60 at 10%: NPV 4.1, IRR 13.1%. $ROIC=\frac{\text{operating profit after tax}}{\text{invested capital}}$.
4 :: If NPV and IRR disagree, NPV decides: IRR ignores size and can have several values with changes of sign.
5 :: Errors: ignoring inflation or side effects, pet projects, average instead of marginal return, last year's budget as a basis, ignored alternatives.
6 :: Real options: wait, expand, abandon, switch: their value is added to NPV. Example: a project worth 0 today with a right to stop after a bad first year can be worth it. Compare with [[propdev]].
7 :: Capital allocation shows quality of management: does ROIC on *new* investments exceed the cost of capital? Company value = existing business + value of future projects.
8 :: Procedure: idea → analysis → planning → control afterwards: what was promised, what came?
@@ capstr
Does it matter whether a company is financed by debt or equity? In a perfect world not at all. In the real one there's a middle range in which tax advantage and danger of bankruptcy balance.
1 :: Modigliani–Miller: the cake doesn't become larger when cut differently. More debt makes equity riskier, so dearer; the average remains equal.
2 :: Sources: retained earnings, bank loan, bond, hybrid, shares. By phase: start-up equity, growing some debt, mature the most. Theories: trade-off, pecking order (own money first, then debt, shares last), agency costs.
3 :: Without tax: $r_e=r_0+(r_0-r_d)\frac{D}{E}$. With tax: $V_L=V_U+t\,D$. $r_0=10\%$, $r_d=5\%$, $D/E=1$: 15%.
4 :: Leverage: degree of operating × financial = total. Operating profit 100, interest 40: +10% operating profit becomes +16.7% profit before tax.
5 :: Costs of distress: direct (lawyers) and indirect (customers and staff leave). High for companies with few tangible assets.
7 :: Rating agencies and industry comparison give the practical answer. Managers use market timing: shares when they're expensive.
8 :: Judge debt capacity by stability of cash flows, not by profit in the best year.
@@ wacc
The cost of capital is what investors could earn elsewhere with the same risk. It isn't paid by transfer but anyone who earns less destroys value.
1 :: Weighted from debt (after tax), preferred and common shares, by *market values* or target structure.
2 :: Estimate cost of debt by yield of traded bonds or synthetic rating; equity by [[capm|CAPM]], factor models, bond yield plus premium, implied from price.
3 :: $WACC=w_dr_d(1-t)+w_er_e$. 40% at 6%, tax 25%, 60% at 11%: 8.4%. Beta of comparables: $\beta_U=\frac{\beta_L}{1+(1-t)\frac DE}$, relever with own structure.
5 :: Errors: same WACC for all projects (favours risky ones), book weights, mixing nominal and real, historical premium taken as eternal. Range is ±1 to 2 points: honest sensitivity is better than decimals.
8 :: Country premium for emerging markets, size premium for small companies, flotation costs better as cash outflow than as higher rate.
@@ ma
When one company buys another, it pays a premium. It's only worth it if together they earn more than alone, by more than the premium. For sellers it's usually a good deal, for buyers often not.
1 :: Motives: synergies (costs more reliable than sales), growth, market power, tax, diversification (weak reason), vanity (very weak).
2 :: Growing: merger, acquisition, joint venture, stake. Shrinking: sale, spin-off, split-off, carve-out. Horizontal, vertical, conglomerate. Payment by cash or shares; hostile or friendly.
3 :: Gain for the target = premium. For the buyer: synergies − premium. Synergies 50, premium 30: 20 remains. Paid in shares, the target's owners share in it. EPS accretion shows arithmetic, not value.
4 :: Bootstrapping: buyer with P/E 20 buys one with P/E 10 for shares: profit per share rises without a cent of synergy. Therefore look at value, not EPS.
6 :: Defence before (staggered board, poison pill) and after (white knight, counter-offer, litigation). Antitrust: HHI; more than 100 points increase in a concentrated market attracts scrutiny.
8 :: Judge restructuring by three steps: initial assessment (material?), preliminary valuation, detailed model with pro forma statements. Example fund side: [[hfevent]].
@@ fsa
Three statements describe the same company: what it owns (balance sheet), what it earned (income statement), what it paid (cash flow). They're connected, and whoever knows how can check one with the other.
1 :: Accrual principle: record when it happens economically, not when money flows. This makes profit meaningful and at the same time dependent on estimates.
2 :: IFRS and US GAAP: important differences in inventories, development costs, revaluation, leases. Sources: annual report, notes, management commentary, auditor's report, regulatory filings.
3 :: The links: closing equity = opening equity + net income − dividends + new shares; closing cash = opening cash + the three cash flows. A machine bought for 100 cash changes no profit today; 10 of depreciation a year later changes profit and book value, but no cash.
6 :: Auditor's opinion: unqualified, qualified, adverse, disclaimer. An auditor gives reasonable assurance, not a guarantee; key audit matters show where judgement was greatest.
8 :: Framework in six steps: purpose → collect data → process → analyse → conclude → follow up. Notes first, glossy pages last.
@@ income
The income statement tells how sales become profit. Between the first and the last line stand a dozen decisions: when does revenue count, what's an expense, what's exceptional?
1 :: Levels: revenue → gross profit → EBITDA → operating profit → before tax → net income → comprehensive income (with items that go directly into equity).
2 :: Five steps for revenue: contract, obligations, price, allocation, recognition when control passes. Expenses: match with revenue, by function or by nature.
3 :: Basic EPS = (net income − preferred dividends) ÷ weighted shares. Diluted: options by treasury stock method: 1 million options at 20, price 25: 200,000 additional shares. Long contracts: revenue by progress.
4 :: Common-size statement (everything in % of sales) makes companies of different size comparable. Which margin is falling and why?
8 :: Separate lasting from one-off: discontinued operations, restructuring, changes of method. If "one-off" appears every year, it isn't.
@@ balance
A snapshot of one day: what the company controls and who financed it. Assets are always equal to debts plus equity; that isn't a finding but the definition.
1 :: Current (within a year) and non-current. Equity is a remainder: paid-in capital, retained earnings, other comprehensive income, treasury shares (negative).
2 :: Measurement mixed: cost, amortised cost, fair value. Financial assets in three classes: amortised cost, fair value through OCI, fair value through profit. Intangible: purchased yes, self-created mostly no.
3 :: Goodwill = price − fair value of net assets acquired. It isn't amortised but tested annually; an impairment confesses that too much was paid.
4 :: Ratios: liquidity, debt ratio, share of intangibles. Tangible book value = equity − goodwill − intangibles, important with banks.
8 :: The most valuable things are often missing: brand, people, data. And what's there may be out of date: land bought in 1970 at cost.
@@ cash
Profit is an opinion, cash is a fact. The cash flow statement shows where the money came from and where it went, and it's the best check of whether reported profit is real.
1 :: Three sections: operating, investing, financing. Healthy mature company: + − −. Young: − − +. In trouble: − + + (sells assets, borrows).
2 :: Direct (payments received and made) or indirect (from profit, adjusted). Interest and dividends: IFRS leaves a choice, US GAAP prescribes.
3 :: $CFO=NI+\text{depreciation}-\Delta\text{receivables}-\Delta\text{inventories}+\Delta\text{payables}$. 50 + 20 − 15 − 5 + 10 = 60. Gains on sales are subtracted.
4 :: CFO ÷ net income over years should be about 1 or above. Free cash flow = CFO − investments: see [[fcf]].
8 :: Beautified CFO: sale of receivables, delayed payment, leasing classified as financing, capitalised costs. Compare several years, then the trick turns around.
@@ inv
If you bought the same goods at 10, 11 and 12 and sell one, what did it cost? The accounting method answers, and with rising prices determines profit, tax and stock.
1 :: Costs contained: purchase, processing, transport. Not contained: storage of finished goods, sales, abnormal waste: these are expenses immediately.
2 :: FIFO, weighted average, specific identification; LIFO only under US GAAP. Perpetual or periodic system.
3 :: Buy 100 at 10 and 100 at 12, sell 100. FIFO: costs 1,000, stock 1,200. LIFO: 1,200 and 1,000. Average: 1,100 both. Conversion: FIFO stock = LIFO stock + LIFO reserve.
4 :: Rising prices: FIFO shows higher profit, higher stock, higher taxes, lower turnover. LIFO costs are closer to today's, FIFO's stock is.
5 :: Stock growing faster than sales: demand weak, write-down likely. LIFO liquidation: old cheap layers inflate profit once.
7 :: Write-down to net realisable value; reversal allowed under IFRS, prohibited under US GAAP. Adjust before comparing two companies.
8 :: Read composition: more finished goods and less raw materials = sales falter; the reverse = company expects orders.
@@ longl
A machine lasts ten years. Is it an expense today or spread over ten years? This decision shifts profits between years and is therefore a favourite field for beautification.
1 :: Capitalise if there's future benefit, otherwise expense. Capitalising: profit higher now, lower later; cash flow the same in total, but shifted from operating to investing.
2 :: Tangible, intangible (finite life: amortise; indefinite: test), investment property. Depreciation: straight-line, declining balance, by units. Models: cost or revaluation (IFRS).
3 :: Cost 100, residual 10, 5 years: 18 a year straight-line; double declining: 40, 24, 14.4 … Impairment IFRS: book value > higher of value in use and fair value less costs. US GAAP: first undiscounted test, then fair value.
4 :: Capitalisers show higher margins and at first ROA, later the reverse. Average age = accumulated depreciation ÷ annual depreciation; remaining life = net ÷ annual.
7 :: Compare useful lives with competitors: ten instead of six years for servers adds billions of profit. Development costs: IFRS partly capitalised, US GAAP almost never.
8 :: Sale: gain = price − book value, belongs neither in operating trends nor in the valuation multiple.
@@ liab
Debts are what must be paid, whether business is good or bad. Some have a date and an amount, others are estimates, and still others are only in the notes.
1 :: Bond in the balance sheet: at first the proceeds, then amortised cost with the effective interest method. The interest expense isn't equal to the coupon if issued above or below par.
2 :: Bonds, leases (financing or operating under US GAAP; one model for lessees under IFRS 16), provisions, contingent liabilities (only in the notes if improbable).
3 :: Bond 100, coupon 5%, market 6%, 3 years: issue at 97.33; interest first year 5.84, book value 98.17. Lease: liability = present value of payments; asset depreciated.
7 :: Leases on the balance sheet raise debt, EBITDA and operating cash flow. Adjust when comparing with earlier years or other standards. Look for the maturity schedule in the notes.
8 :: Solvency: debt ÷ equity, debt ÷ EBITDA, interest cover; fixed charge cover including leases.
@@ benefit
Pay later is also pay. A pension promise is a debt with an uncertain amount, and share options are a salary that shareholders pay by being diluted.
1 :: Defined contribution: expense = contribution, done. Defined benefit: the company owes the result and bears the risk; see [[pension]].
2 :: Components of pension cost: service cost, net interest, remeasurements (IFRS: directly in OCI; US GAAP: smoothed). Share-based: options, restricted shares, performance shares, cash-settled.
3 :: Net liability = present value of obligation − plan assets. 120 − 100 = 20 debt. Options: fair value at grant ([[bsm|option model]]), spread over vesting period.
7 :: Adjust: only service cost in operating profit, interest in financing, deficit as debt. Assumptions: a discount rate higher by half a point reduces the obligation by 7–10%.
8 :: Dilution forecast: outstanding options by treasury method plus future grants as an expense. "Adjusted profit before share-based pay" is wishful thinking.
@@ tax
The tax office and the shareholder are given two different profits. The difference is partly permanent, partly only shifted in time. The shifted part becomes deferred tax.
1 :: Taxes payable (to be paid now) and tax expense (in the statement) = payable + change in deferred.
2 :: Deferred tax liability: tax later (faster depreciation for tax). Asset: tax relief later (losses carried forward, provisions). Permanent differences: no deferral, but a different effective rate.
3 :: Machine 100: book 10 years, tax 5: after one year difference 10, at 25%: liability 2.5. If the rate changes to 20%: 2.0, difference to profit.
4 :: Statutory, effective, cash tax rate. A permanent gap requires an explanation: tax-free income, foreign countries, special effects.
7 :: Deferred liability that never falls due: treat like equity; otherwise like debt. Valuation allowance: management doesn't believe in enough future profit.
8 :: Reading the reconciliation in the notes shows in one table why a company pays 14% instead of 25%, and whether that can last (minimum tax of 15% since 2024 in many countries).
@@ interco
From 2% to 100% of another company: the accounting changes with influence. The same economic investment can appear as one line or as added-up balance sheets.
1 :: Influence decides: none (under 20%), significant (20–50%), joint, control (over 50% or in fact). Percentages are signs, not rules.
2 :: Financial asset at fair value; equity method (one line); acquisition method (full consolidation with non-controlling interests); special purpose entities are consolidated if controlled.
4 :: Net income is often equal under equity and full consolidation; sales, assets, debts and thus margins, turnover and leverage differ greatly.
7 :: Equity method: value = cost + share of profit − dividends − amortisation of excess. 30% for 100, profit 40, dividend 10: $100+12-3=109$. Dividends aren't income.
8 :: Goodwill: full (all) or partial (only own share, IFRS choice). Watch for: transactions within the group removed, hidden debts in vehicles.
@@ multinat
A subsidiary keeps its books in pesos, the parent in euros. Which exchange rate applies: today's or that of the purchase? The answer changes profit without anything having happened in business.
1 :: Local, functional and presentation currency. The functional is the one of the main economic environment and determines the method.
2 :: Current rate method (functional = local): assets and debts at current rate, difference in equity. Temporal method (functional = parent's): monetary at current, others at historical rate, difference in profit.
3 :: Current rate: exposed is *net assets*. Temporal: monetary net position, usually a debt. Peso falls 10%, net assets 50: −5 in equity.
4 :: Under the current method ratios within the subsidiary's balance sheet or income statement are preserved, mixed ones change.
5 :: Hyperinflation: IFRS adjusts for prices, US GAAP requires temporal. Transaction gains also arise when nothing has been paid yet.
7 :: Ask for growth in constant currency ("organic"). Tax: mix of countries and transfer prices explain the effective rate.
8 :: Notes show sales and assets by region: compare economic exposure with the hedge.
@@ fininst
For a bank debt isn't financing but raw material, and for an insurer the largest costs are estimates of the future. So ordinary ratios such as EBITDA or current ratio make no sense.
1 :: Specifics: assets close to market value, high leverage, regulation, systemic importance, trust as capital.
2 :: Bank: CAMELS (capital, assets, management, earnings, liquidity, sensitivity). Insurer: premiums, underwriting, investments, reserves, solvency.
3 :: Net interest margin, cost–income ratio, provision ÷ loans, CET1, LCR. Property insurer: loss ratio 65% + expense ratio 30% = combined 95%.
8 :: What CAMELS doesn't cover: state support, competition, culture, off-balance items. Valuation: P/B against ROE, dividend discount, [[resid|residual income]].
@@ ratio
A single number says nothing. Set in relation to another it speaks: profit to capital, debt to income, stock to sales. The art is not calculating but asking "why?".
1 :: Compare: over time, with competitors, with one's own goals. Same definition everywhere.
2 :: Activity (turnover), liquidity, solvency, profitability, valuation. Statement in percentages: vertical and horizontal.
3 :: $ROE=\text{margin}\times\text{turnover}\times\text{leverage}$: $5\%\cdot1.6\cdot2.0=16\%$. In five parts additionally tax burden and interest burden.
5 :: Seasonality, different accounting, averages of one-off events, denominator near zero, ratios improved deliberately on the reporting date.
7 :: Chain of reasoning: ROE falls → margin? turnover? leverage? → gross margin falls → raw materials or prices? → competitor also? That's how a number becomes a finding.
8 :: Segments: margin by segment shows who earns the money and who wastes it. Capital intensity per segment by assets ÷ sales.
@@ quality
Earnings of high quality are lasting and covered by cash. Between correct accounts and fraud lies a broad grey area of legal beautification, and the analyst's job is to recognise its shades.
1 :: Two axes: quality of reporting (is the description correct?) and of earnings (is the result good and lasting?). Motives: bonuses, covenants, expectations.
2 :: Spectrum: good → biased choices → earnings management → violation of rules → invention. Methods: revenue too early, costs deferred, "cookie jar" reserves, one-off items.
3 :: Accruals ratio $=\frac{NI-CFO-CFI}{\text{average net operating assets}}$: high = low quality. Beneish M-score (above −1.78: suspicious), Altman Z for bankruptcy.
4 :: Persistence: the cash part of profit lasts longer than the accrued part. Extremes return to the mean.
5 :: Warning lights: receivables grow faster than sales, CFO lags behind profit, frequent changes of estimate, fourth-quarter surprises, change of auditor, complicated structure.
6 :: Adjust, ask, take a discount, or keep away. Mechanisms: audit, supervision, whistleblowers, pressure from lenders.
8 :: Case pattern: compare with an honest competitor. Whoever permanently earns more with the same business is either better or tells it better. Which one is it?
@@ fmodel
A model of the statements turns opinions into numbers that fit together. Its value isn't the result in cell Z99, but that it forces you to say what must happen for it.
1 :: Drivers instead of growth rates: number of shops × sales per shop; everything else depends on them. More: [[forecast]].
3 :: Circle: sales → margin → operating profit → interest on *average* debt → tax → dividend → financing gap = change in debt → balance. Check: balance sheet balances, cash matches.
5 :: Biases: overconfidence, hockey stick, anchor at guidance; forecasting too precisely; growth without investment.
6 :: Scenarios and sensitivity; base rates; model reviewed by someone else; assumptions on their own page with source.
7 :: The horizon follows from purpose: 3 to 5 years, up to the normal state for valuation. Terminal value with normal margins and growth below that of the economy.
8 :: Technique: inputs blue, formulas black, no numbers in formulas, versions saved, simple rather than clever.
@@ integ
Here the threads come together: a real question (buy? lend? take over?), a stack of reports, contradictory hints, and a decision that someone must justify.
1 :: Start with the purpose: an equity investor, a lender and a buyer read the same report differently.
2 :: Tools joined: [[ratio|DuPont]], [[quality|accruals]], segments, off-balance items, adjustment of standards, cash flow analysis.
3 :: Example of adjustment: add leases to debt, remove investment income from operating margin, bring LIFO to FIFO. Then only compare.
4 :: Does the source of ROE change (leverage instead of margin)? Does capital go where return is highest? Does profit come from associates without cash?
5 :: Contradictions are the most valuable places: growing profit and falling cash, high margin and falling market share.
7 :: Effects of a change in standards on multiples: calculate before and after, distinguish between economic and purely optical change.
8 :: Conclusion in three sentences: what's the decision, which two facts carry it, what would change it?
`);
