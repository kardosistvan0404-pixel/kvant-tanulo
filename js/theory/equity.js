/* Részvények: piacok, megbízások, indexek, hatékonyság, részvényfajták, kibocsátás, iparág, vállalat, értékelés. */
KT.theory('equity', {
  sym: [
    ['D_1', 'Next dividend', 'The dividend expected one year from now.'],
    ['D_0', 'Current dividend', 'The dividend just paid.'],
    ['EPS', 'Earnings per share', 'Net income available to common shareholders divided by the number of shares.'],
    ['WACC', 'Weighted average cost of capital', 'The average return required by all providers of capital.'],
    ['FCFF', 'Free cash flow to the firm', 'Cash available to all providers of capital after investment.'],
    ['FCFE', 'Free cash flow to equity', 'Cash available to shareholders after investment, interest and net borrowing.'],
    ['ROE', 'Return on equity', 'Net income divided by equity.'],
    ['EV', 'Enterprise value', 'Market value of the whole operating business: equity plus net debt.'],
  ],
  mods: {
    markets: {
      t: 'Markets and how trading works', d: 'functions, assets, intermediaries, order types, market structures, short selling, margin, regulation',
      x: String.raw`
## What is a financial system for?
1. **Saving and borrowing**: moving money through time. 2. **Raising equity**. 3. **Managing risk**. 4. **Exchange** of currencies and goods. 5. **Trading on information**. In addition it finds the rate at which savings and investment match, and directs capital to its best use (**allocative efficiency**).

## Who stands in between?
Broker :: Finds a counterparty, acts for the client, earns commission.
Dealer :: Trades on own account, quotes bid and ask, earns the spread, bears the risk of the inventory.
Exchange, alternative trading system :: Place for matching. **Dark pools** do not display orders.
Arbitrageur :: Buys cheaply here, sells dearly there, and so connects markets.
Clearing house, depository :: Settlement, custody, guarantee. Delivery against payment; one to two days after the trade.
Investment bank, insurer, securitiser, fund :: Create and transform risks and claims.

## Orders: three instructions
**How?** (execution)
Market order :: At once at the best available price. Certain execution, uncertain price.
Limit order :: Only at the limit or better. Certain price, uncertain execution. A limit at the best bid *makes the market*, one beyond the ask is **marketable**.
All or none, hidden, iceberg :: Only in full; invisible; only a part visible.
**When?** (validity) Day, good till cancelled, immediate or cancel, at the close; **stop order**: becomes active when a price is reached.
**Clearing:** how is it settled (buying, selling long, selling short).

!! Example: a stop order is not insurance
Bought at 40, stop-sell at 36. Bad news overnight, opening at 31: the order becomes a market order and executes at about 31, not at 36. A *stop-limit* at 36 would not have been executed at all.
!!

## Buying on margin
Leverage = 1 ÷ equity share. **Maintenance margin**: below it a margin call follows.
$$P_{\text{call}}=P_0\,\frac{1-IM}{1-MM}$$
!! Example
100 shares at 50, $IM=50\%$, $MM=25\%$, interest on the loan 5%, commission none, sale after a year at 60, dividend 1.
1. Own money 2,500, loan 2,500.
2. Gain: $1{,}000+100-125=975$. Return $975/2{,}500=39\%$, instead of 22% without borrowing.
3. Margin call at $50\cdot\frac{0.5}{0.75}=33.33$.
!!

## Short selling
Borrow, sell, buy back later, return. The lender receives dividends from the short seller; collateral stays deposited; the lender may demand the shares back. The gain is limited to 100%, the loss is unlimited. **Short squeeze**: rising prices force buying back, which drives prices up further.

## Market structures
Call market :: All orders are collected and executed at one price (opening and closing auction). Bundles liquidity.
Continuous market :: Trading at any time.
Quote-driven :: Dealers quote (bonds, currencies).
Order-driven :: Order book with rules: price, then display, then time.
Brokered :: For unique items: property, large blocks.
**Uniform price** in an auction, **discriminatory** in continuous trading.

## A good market
Operationally efficient (low costs), liquid (tight, deep, resilient), informationally efficient, complete. **Regulation** protects against fraud, unequal information and insolvency: disclosure, ban on insider trading, capital requirements, settlement rules.
**Primary market** (new issues) and **secondary market** (trading): without the second nobody would like to buy in the first.
` },
    indexes: {
      t: 'Indexes', d: 'price and total return, four weightings, rebalancing and reconstitution, types of index, uses, free float',
      x: String.raw`
An index is a calculated portfolio that represents a market. Its value has meaning only in comparison with another day.
$$V_{PR}=\frac{\sum n_iP_i}{D}$$
The **divisor** $D$ is chosen so that the starting value is 100 or 1,000, and adapted whenever a composition or split would otherwise cause a jump.
Price return :: Only prices. **Total return** :: with reinvested income. Over 30 years with 2% dividends the difference is $1.02^{30}=1.81$ times.

## How much weight for whom?
| | Method | Tilted towards | Rebalancing |
|---|---|---|---|
| Price-weighted | one share each | high *price per share* (meaningless) | hardly; splits change the divisor |
| Equal-weighted | same amount each | small companies | constantly, expensive |
| Capitalisation | by market value (mostly **free float**) | large, and those that have risen (momentum) | almost by itself |
| Fundamental | sales, dividends, book value | value; contrarian | periodically |

!! Example: three shares
| | Price before → after | Number |
|---|---|---|
| A | 10 → 12 | 1,000 |
| B | 50 → 50 | 100 |
| C | 100 → 90 | 100 |

- Price-weighted: $160\to152$: −5.0%.
- Equal-weighted: $\frac{20+0-10}{3}=+3.3\%$.
- Capitalisation: $25{,}000\to26{,}000$: +4.0%.

The same day, "the market" fell by 5% or rose by 4%.
!!
**Splits:** if C splits 2:1, its price of 90 becomes 45. The divisor changes from 3 to $D'$ with $\frac{12+50+45}{D'}=\frac{152}{3}$, so $D'=2.112$. The company has become half as important in a price-weighted index without any change in the business.

## Rebalancing and reconstitution
Rebalancing :: Weights back to target.
Reconstitution :: Members enter and leave. Those added often rise before the date, because index funds *must* buy: a cost for these funds.

## Kinds
Broad, multi-market, sector, style (value, growth, small), strategy and factor indexes. **Bond indexes** are difficult: many issues, little trading, changing duration, weighting by debt (whoever owes most weighs most). **Commodity indexes** consist of futures, so roll yield is included, and weights differ widely. **Property**: appraisals or repeated sales. **Hedge funds**: voluntary reporting, hence bias upwards (**survivorship**).

## What are they used for?
Mood of the market; benchmark for managers; basis for index funds and ETFs; proxy for the market portfolio (beta, CAPM); model for asset allocation.
A **good benchmark** is investable, transparent, chosen in advance, and suitable for the style of the manager.
` },
    efficiency: {
      t: 'Market efficiency and behaviour', d: 'three forms, tests, anomalies, limits to arbitrage, behavioural explanations, consequences',
      x: String.raw`
A market is informationally efficient if prices reflect information quickly and rationally. Then only *unexpected* news moves prices, and no one can systematically earn more than the risk deserves.

**Paradox** (Grossman and Stiglitz): if prices contained everything, no one would pay for research, and then they would not contain everything. So there must be just enough inefficiency to pay for the search.

## Market value and intrinsic value
Intrinsic value :: What someone with complete understanding would pay.
In an efficient market both agree on average; deviations are random.

## Three forms (Fama)
| Form | Prices contain | Useless | Evidence |
|---|---|---|---|
| Weak | past prices, volumes | technical analysis | largely confirmed; momentum is a counterexample |
| Semi-strong | + all public information | fundamental analysis of public data | mostly confirmed in large markets |
| Strong | + private information | insider knowledge | refuted |

**Event study:** abnormal return = actual − expected return ($\alpha+\beta R_M$) around a date. In an efficient market the reaction takes place on the day of the news, and nothing afterwards.
!! Example
Announcement: the share rises 6%, the market 1%, beta 1.2. Abnormal: $6-1.2=4.8\%$. In the three following weeks another +2.5% abnormal: the market underreacted (**post-earnings announcement drift**).
!!

## What makes markets efficient?
Many participants, available information, low trading costs, permitted short selling. Large company shares: very efficient; small ones, emerging markets, private markets: less.

## Anomalies
Calendar :: January effect (tax-loss selling), turn of the month: mostly vanished.
Momentum :: Winners of the last 3 to 12 months continue; over 3 to 5 years reversal.
Size and value :: Small and cheap companies earned more; dispute: risk or error?
Closed-end funds :: Trade below net asset value.
IPOs :: Rise on the first day, disappointing over three years.
Before believing: **data mining** (try 100 ideas, five will be significant), risk not measured, trading costs, disappearance after publication.

## Why does arbitrage not correct everything?
Limits: fundamental risk (no perfect substitute), noise trader risk (it can become even more wrong), costs, restrictions on short selling, clients withdrawing at the worst moment. "Markets can remain irrational longer than you can remain solvent."

## Behavioural explanations
Loss aversion, herding, overconfidence, representativeness, **information cascades** (following others instead of one's own information). They explain bubbles after the event; making money from them is something else. Markets can be efficient although many participants behave irrationally, if errors cancel out.

## Consequences
If markets are efficient, a manager still has tasks: diversification, risk suitable for the client, low costs, taxes. Passive management wins on average after costs: before costs, active investors as a whole earn exactly the market return (**Sharpe's arithmetic**).
` },
    shares: {
      t: 'Kinds of shares and rights', d: 'common, preference, convertible, voting rights, depository receipts, private and public, book and market value',
      x: String.raw`
A share is a **residual claim**: owners receive what is left after everyone else. In return they have unlimited chances, limited liability and the right to vote.

## Common shares
Statutory voting :: One vote per share per seat.
Cumulative voting :: All votes can be bundled on one candidate: protects minorities.
!! Example
1,000 shares, five seats. A minority with 200 shares has $200\cdot5=1{,}000$ votes. To be sure of one seat you need more than $\frac{1{,}000}{5+1}=166.7$ shares: the minority gets a seat under cumulative voting and none under statutory voting.
!!
Dual class :: Founders hold shares with 10 or 20 votes. Protects long-term plans, and also bad managers. Often traded with a small discount.
Callable and putable common shares :: The company may buy back, the holder may return at a fixed price. Callable: worth less to the holder; putable: more.

## Preference shares
Fixed dividend before common shares, usually no vote, priority in liquidation. Between bond and share.
| Variety | Meaning |
|---|---|
| Cumulative | missed dividends must be made up for first |
| Non-cumulative | lost is lost |
| Participating | additional share in good profits |
| Convertible | exchange into common shares: protection plus chance; typical of venture capital |
| Callable | company can repay when rates fall |

Value of a perpetual one: $V=\frac{D}{r}$; dividend 5, required 6.5%: 76.92.
!! Example: participating
Par 100, dividend 4%, plus half of the common dividend exceeding 2 per share. Common dividend 5: preference receives $4+0.5\cdot3=5.5$.
!!

## Public and private
Private: not listed, little information, hardly any liquidity, close control, time for restructuring. **Venture capital** (young companies), **LBO/MBO** (takeover with debt), **PIPE** (listed company places privately with a discount).

## Investing abroad
Direct purchase :: Foreign exchange, foreign rules, foreign currency.
Depository receipt :: A bank holds the shares and issues certificates. **Sponsored** (company takes part, votes passed on) or unsponsored.
| | Trading | Raising capital |
|---|---|---|
| ADR level I | over the counter | no |
| Level II | exchange | no |
| Level III | exchange | yes |
| Rule 144A | private | yes, qualified investors |
GDRs trade outside the home market and the USA. The currency of the receipt changes, but the currency *risk* remains. Also: baskets (ETFs), global registered shares.

## Risk of the kinds
Preference shares are less risky than common ones (fixed dividend), cumulative less than non-cumulative, putable less than callable. The return of common shares comes from price gains, dividends, currency, and the reinvestment of dividends: over long periods the largest part.

## Book value and market value
Book value grows with retained earnings; market value depends on *expected* cash flows. Management can influence the first directly, the second only through good decisions. $ROE=\frac{\text{net income}}{\text{average equity}}$ can also rise when equity falls through buybacks or losses: a rise in ROE does not always mean progress. The **cost of equity** is the minimum return that owners demand.
` },
    issuance: {
      t: 'How shares are issued and returned', d: 'IPO, book-building, underpricing, rights issue, placements, buybacks, splits, dividends calendar',
      x: String.raw`
## Going public
Reasons: capital, exit for early investors, currency for acquisitions, publicity. Costs: fees (up to 7% in the USA), disclosure, pressure from quarter to quarter.
**Procedure:** choose banks → due diligence, prospectus → roadshow and **book-building** (investors state quantities and prices) → pricing and allocation → first trading day → stabilisation.
Firm commitment (underwritten) :: The bank buys and bears the risk.
Best efforts :: It only tries.
Greenshoe :: Option for up to 15% more shares; the bank sells short and either buys in the market (supporting the price) or exercises.
Lock-up :: Insiders may not sell for usually 180 days.

!! Example: the money left on the table
Ten million shares at 20, first closing price 26. Underpricing $30\%$; the old owners gave away $10\cdot6=60$ million, more than the fee of 14 million (7%).
!!
**Why so cheap?** Uninformed investors must be compensated (**winner's curse**: they get everything of the bad issues and little of the good ones); reward for honest information in book-building; protection against lawsuits; favours to clients.

**Alternatives:** direct listing (no new shares, no bank guarantee), auction, SPAC (merger with an empty listed shell; its dilution is often hidden).

## Capital increases by listed companies
Rights issue :: Existing shareholders may buy in proportion, at a discount.
$$TERP=\frac{N\cdot P+n\cdot S}{N+n}$$
!! Example
One new share at 30 for every four old at 40. $TERP=\frac{4\cdot40+30}{5}=38$. Value of a right: $\frac{38-30}{4}=2$, or $40-38$. Whoever exercises or sells the right loses nothing; whoever lets it lapse loses 2 per share.
!!
Private placement :: Fast, to a few investors, with a discount.
Shelf registration :: Registered in advance, sold in portions.
Accelerated book-build, block :: Overnight.
Price reaction: on average −2 to −3%, because investors suspect shares are overvalued.

## The way back
Buyback :: Open market, tender offer, negotiated. EPS rises only if the earnings yield exceeds the after-tax cost of financing.
Split, stock dividend, reverse split :: Change the number, not the value. One 200 becomes two 100s. A reverse split mostly signals trouble.

## Dividend calendar
Declaration → **ex-date** (from here the buyer no longer receives it) → record date → payment. On the ex-date the price falls by about the dividend, a little less if dividends are taxed more heavily. For options: calls lose, puts gain.
Regular, special ("extra"), liquidating (return of capital).

## Sources of return for shareholders
$$\text{return}\approx\text{dividend yield}+\text{growth of earnings}+\text{change in P/E}+\text{net buybacks}$$
Example: $2\%+5\%-1\%+1.5\%=7.5\%$. Only the change of the multiple is speculation; the rest is business.

## Liquidity
Measured by spread, depth, turnover, price impact. A share that trades 1% of its value daily cannot be sold by a large fund in a week. Illiquid shares require a higher return.
` },
    industry: {
      t: 'Industry and competitive analysis', d: 'classification, five forces, life cycle, concentration, PESTLE, strategies',
      x: String.raw`
Even an excellent company earns little in a bad industry. Industry explains part of the return that no management can change.

## Grouping
By product or service (GICS, ICB, official statistics); by sensitivity to the economy (**cyclical**: cars, steel; **defensive**: food, electricity; growth); statistically (correlated returns). A **peer group** consists of companies with similar business, not only with the same code: look at segments, competitors named in the report, size, leverage.

## Porter's five forces
| Force | Strong if |
|---|---|
| Threat of **new entrants** | low capital needs, no brand, no licences |
| Threat of **substitutes** | switching easy, similar benefit (video call instead of flight) |
| Power of **customers** | few, large, standard product |
| Power of **suppliers** | few, unique input, unions |
| **Rivalry** | many of equal size, slow growth, high fixed costs, high exit costs |

The stronger the forces, the smaller the profit. Airlines: all five strong, hardly ever a return above the cost of capital. Credit card networks: weak forces, operating margins of over 50%.

Barriers to entry :: Capital, patents, brand, network effect, licences, economies of scale. High barriers alone do not guarantee profits: rivalry between those inside can destroy them.

## Concentration
$CR_4$ and Herfindahl index. Concentrated industries often have pricing power, unless products are identical and capacity is excessive.
**Capacity:** if new plants come on stream in three years, today's margins are not those of the future. Physical capacity lasts for decades, financial capacity comes and goes quickly.
**Stability of market shares:** stable = switching is expensive (medical devices); unstable = constant fight (smartphones).

## Life cycle
| Phase | Growth | Profit | Strategy |
|---|---|---|---|
| Embryonic | slow, uncertain | losses | convince, develop |
| Growth | fast | rising, falling prices | build brand and capacity |
| Shakeout | slowing | under pressure | cut costs, survive |
| Mature | like the economy | stable, concentrated | efficiency, dividends |
| Decline | negative | falling | withdraw or harvest |
Not every industry goes through them in order: regulation, technology and social change interfere.

## The environment: PESTLE
Political, economic, social, technological, legal, environmental. Question for each: does it change *demand*, *costs* or *entry*?

## Strategies
Cost leadership :: The cheapest producer with sufficient quality. Needs scale and discipline.
Differentiation :: Customers pay more because it is unique. The surcharge must exceed the additional costs.
Focus :: One niche, cheap or special.
"Stuck in the middle": neither. Characteristics of a moat: network effects, switching costs, cost advantage, intangible assets, efficient scale.

!! Example: how to size a market
Electric bicycles in a country with 4 million households: 30% interested, replacement every 8 years, price 2,000. Annual market $4\text{m}\cdot0.3/8\cdot2{,}000=300$ million. A company with 15% share: 45 million. Compare with the reported sales: is there still room?
!!
` },
    company: {
      t: 'Company analysis', d: 'business model, revenue and unit economics, operating leverage, return on capital, capital allocation, ownership',
      x: String.raw`
The aim: to understand *how* this company earns money, *why* it will continue to do so, and *what* could stop it.

## Business model
Who is the customer? What is offered? Through which channel? How is payment made (sale, subscription, licence, advertising, commission)? What does it cost to deliver? A good description fits on half a page.

## Revenue drivers
$$\text{sales}=\text{price}\cdot\text{quantity}=\text{market}\cdot\text{market share}$$
**Pricing power** shows in margins that hold when costs rise. Look for the split of growth into price, volume, mix, currency, acquisitions.

## Unit economics
Contribution margin :: Price − variable costs per unit.
Customer lifetime value (LTV) :: Margin per period ÷ **churn** (share of customers lost).
Customer acquisition cost (CAC) :: Marketing and sales ÷ new customers.
!! Example: subscription service
Price 12 a month, variable costs 4, churn 2.5% per month, CAC 110.
1. Contribution 8 a month.
2. Average life $1/0.025=40$ months, $LTV=8\cdot40=320$.
3. $LTV/CAC=2.9$; payback $110/8=13.75$ months.
If churn rises to 4%, LTV falls to 200 and the ratio to 1.8. Customer loyalty is worth more than advertising.
!!

## Operating leverage
$$DOL=\frac{Q(P-V)}{Q(P-V)-F}=\frac{\%\Delta EBIT}{\%\Delta\text{sales}}$$
With fixed costs of 60 and a contribution of 100: $DOL=2.5$. Sales +10%, operating profit +25%; and the reverse.
Analysts often see fixed and variable costs only indirectly: compare changes of costs with changes of sales over several years.

## Is growth worth anything?
$$ROIC=\frac{EBIT(1-t)}{\text{invested capital}},\qquad\text{economic profit}=(ROIC-WACC)\cdot\text{invested capital}$$
Growth with ROIC below the cost of capital *destroys* value. Example: ROIC 6%, WACC 9%, growth of capital by 100: value lost each year 3.
Incremental ROIC (additional profit ÷ additional capital) shows whether new projects are as good as the old ones.

## Capital allocation
What does management do with cash? 1. Maintain. 2. Invest in the business. 3. Acquire. 4. Repay debts. 5. Dividends, buybacks. Judge by results, not by words: goodwill impairments, buybacks at high prices, acquisitions at the peak.

## Capital structure and people
Stable cash flows bear more debt. Who owns the company (founder, state, activists)? How is management paid: for growth, for returns, for share price? How honest was it about earlier mistakes?

## Forecast
What to forecast: drivers, items, summary figures or qualitative ones. With what method: historical result, historical base rate, management guidance, own estimate. **Base rates** are a good antidote: only a small minority of companies manages to grow by more than 15% a year for ten years. Scenarios with probabilities instead of a single number.

## The report
Initial report: business, industry, financials, forecasts, valuation, risks. Later: what has changed? The recommendation should follow from the analysis, and the reader must be able to understand every assumption.
` },
    approaches: {
      t: 'Approaches to valuing shares', d: 'value and price, absolute, relative and asset-based, enterprise value, sum of the parts, choice of model',
      x: String.raw`
## What is value?
Intrinsic value :: Of a going concern with complete knowledge.
Market price :: What was paid last.
Going concern value :: The company continues.
Liquidation value :: It is broken up. The higher of the two counts.
Fair market value :: Between willing, informed, unforced parties.
Investment value :: For a *particular* buyer with synergies.
$$\underbrace{V_E-P}_{\text{perceived error}}=\underbrace{(V-P)}_{\text{true error of the market}}+\underbrace{(V_E-V)}_{\text{own error}}$$
Before betting against the market: which of the two is more probable?

## Families of models
| Family | Idea | Suitable |
|---|---|---|
| **Dividends** | what owners receive | stable payers, minority view |
| **Free cash flow** | what could be paid | irregular payers, control view |
| **Residual income** | book value + excess profit | banks, negative cash flow |
| **Multiples** | like similar companies | quick, comparable companies available |
| **Asset-based** | sum of assets minus debts | commodity companies, holdings, liquidation |
| **Option value** | right without obligation | mines, patents, nearly bankrupt companies |

## Enterprise value
$$EV=\text{market value of shares}+\text{preference shares}+NCI+\text{debt}-\text{cash}$$
What would the entire operating business cost? The buyer takes over the debts and receives the cash.
!! Example
20 million shares at 30: 600; debt 250; minority 20; cash 70. $EV=800$. EBITDA 100: multiple 8. With an industry multiple of 9: $900-250-20+70=700$, or 35 per share. +12.5% in EV is +16.7% in the share: leverage works also in valuation.
!!

## Asset-based
Market value of the individual assets minus liabilities. Works if assets have a market price (property, securities, oil in the ground); fails for software and advisers whose assets go home in the evening.

## Sum of the parts
Every segment with its own multiple or model, minus net debt, minus central costs. **Conglomerate discount** (often 10 to 15%): inefficient allocation of capital, little transparency.
!! Example
Division A: EBITDA 60 × 10 = 600; B: 40 × 6 = 240; central costs −10 × 7 = −70; net debt 180. Equity 590.
!!

## Top-down or bottom-up
Economy → industry → company, or the other way round: individual companies regardless of industry.

## Which model?
1. Suitable for the *company* (does it pay dividends? are cash flows positive?). 2. Suitable for the *available data*. 3. Suitable for the *purpose* (minority or takeover). Use two or three; if they disagree widely, one assumption is wrong. Adjust: control premium, discount for illiquidity.

A **valuation is only as good as its most uncertain input.** Give a range, and say what the present price assumes.
` },
    ddm: {
      t: 'Dividend discount models', d: 'derivation, Gordon model, two-stage, H-model, three-stage, preference shares, value of growth, implied return',
      x: String.raw`
Whoever buys a share receives dividends and a selling price. The selling price depends on the dividends thereafter, and so on: in the end **only dividends count**.
$$V_0=\sum_{t=1}^{\infty}\frac{D_t}{(1+r)^t}$$

## Gordon: constant growth
$$V_0=\frac{D_0(1+g)}{r-g}=\frac{D_1}{r-g}$$
++ Derivation
With $x=\frac{1+g}{1+r}\lt1$ the sum is $D_0(x+x^2+\dots)=D_0\frac{x}{1-x}$. Multiply numerator and denominator by $1+r$: $D_0\frac{1+g}{r-g}$.
++
Conditions: $r\gt g$, $g$ not above the nominal growth of the economy, stable payout.
!! Example
$D_0=2$, $r=8\%$, $g=4\%$: $V_0=\frac{2.08}{0.04}=52$. With $g=5\%$: 70. One percentage point is worth 35%. That is why the model is a lever as much as a formula.
!!
**Where does the return come from?** $r=\frac{D_1}{P_0}+g$: dividend yield 4% + price growth 4%.

## Growth and its value
$$g=b\cdot ROE$$
$$V_0=\frac{E_1}{r}+PVGO$$
The **present value of growth opportunities** is what exceeds the value without growth. With $P=52$, $E_1=4$, $r=8\%$: $50+2$: the market pays almost nothing for growth. Growth creates value only if $ROE\gt r$.

## Two stages
Fast at first, then stable:
$$V_0=\sum_{t=1}^{n}\frac{D_0(1+g_S)^t}{(1+r)^t}+\frac{D_0(1+g_S)^n(1+g_L)}{(1+r)^n(r-g_L)}$$
!! Example
$D_0=1$, three years 15%, then 4%, $r=9\%$.
1. Dividends 1.150; 1.3225; 1.5209.
2. Terminal value in year 3: $\frac{1.5209\cdot1.04}{0.05}=31.63$.
3. $\frac{1.150}{1.09}+\frac{1.3225}{1.09^2}+\frac{1.5209+31.63}{1.09^3}=1.055+1.113+25.60=27.77$.
88% of the value lies in the terminal value.
!!

## H-model
Growth falls linearly from $g_S$ to $g_L$ over $2H$ years:
$$V_0=\frac{D_0(1+g_L)+D_0\,H\,(g_S-g_L)}{r-g_L}$$
$D_0=1$, $g_S=15\%$, $g_L=4\%$, six years of decline ($H=3$), $r=9\%$: $\frac{1.04+0.33}{0.05}=27.40$. The first term is the value without fast growth, the second the bonus.

## Three stages
Growth, transition, maturity: as a table, with different payout ratios. In maturity, ROE usually approaches the cost of equity and the payout rises: $\text{payout}=1-\frac{g}{ROE}$.

## Other uses
Preference shares: $g=0$, $V=\frac Dr$. Buybacks: use total payout, not per share. **Implied return:** find $r$ at the market price: $\frac{D_1}{P}+g$, or for the H-model $r=\frac{D_0}{P}\left[(1+g_L)+H(g_S-g_L)\right]+g_L$. **Justified P/E:** $\frac{P_0}{E_1}=\frac{1-b}{r-g}$.
Not suitable: no dividend, dividend unrelated to earnings, or a buyer who gains control.
` },
    fcf: {
      t: 'Free cash flow valuation', d: 'FCFF and FCFE from every starting point, which rate for which flow, multistage, terminal value, common errors',
      x: String.raw`
Dividends are what the board *pays*, free cash flow is what it *could* pay. Whoever can take control is interested in the second.

## Two flows, two rates
| | FCFF | FCFE |
|---|---|---|
| Belongs to | all providers of capital | shareholders |
| Discount at | **WACC** | **cost of equity** |
| Result | value of the firm; minus debt = equity | value of equity |
| Advantageous | leverage changes, FCFE negative | leverage stable |
Mixing them up is the most frequent mistake.

## Four paths to FCFF
$$FCFF=NI+NCC+Int(1-t)-FC_{inv}-WC_{inv}$$
$$FCFF=EBIT(1-t)+Dep-FC_{inv}-WC_{inv}$$
$$FCFF=EBITDA(1-t)+Dep\cdot t-FC_{inv}-WC_{inv}$$
$$FCFF=CFO+Int(1-t)-FC_{inv}$$
and
$$FCFE=FCFF-Int(1-t)+\text{net borrowing}$$
!! Example
EBITDA 500, depreciation 100, interest 50, tax 25%, capital expenditure 180, working capital +20, net borrowing 30.
1. EBIT 400, pre-tax 350, net income 262.5.
2. $FCFF=400\cdot0.75+100-180-20=200$. Check: $262.5+100+37.5-180-20=200$. ✓
3. $FCFE=200-37.5+30=192.5$.
!!
Dividends, buybacks and share issues do **not** change FCFE: they are uses of it. More debt raises FCFE this year and lowers it later through interest.

**Shortcut with a target debt ratio $DR$:**
$$FCFE=NI-(1-DR)(FC_{inv}-Dep)-(1-DR)WC_{inv}$$

## Special non-cash items
Deferred tax: add only if it lasts. Gains on sales: deduct. Share-based pay: cash is spared, but dilution remains: adding back without counting new shares is wrong. Amortisation of a bond discount: add.

## Valuation
Constant growth: $V=\frac{FCFF_1}{WACC-g}$. Two stages: forecast 5 to 10 years, then terminal value.
!! Example
FCFF next year 200, growing by 8% until year 5, then 3%; WACC 9%; debt 1,000; 100 shares.
1. Flows 200; 216; 233.3; 251.9; 272.1. Present value 901.
2. Terminal value: $\frac{272.1\cdot1.03}{0.06}=4{,}671$; present value 3,036.
3. Firm 3,937; equity 2,937; 29.37 per share.
!!
**Terminal value** alternatively by a multiple; check each against the other: $4{,}671/\text{EBITDA}$ in year 5 should correspond to a normal multiple.

**In the stable phase** investment must fit growth: with $g=3\%$ and ROIC 12%, 25% of after-tax profit must be reinvested. Capital expenditure *below* depreciation for ever is impossible.

## Adding and subtracting at the end
Plus: excess cash, securities, unused land. Minus: debt, pension deficit, leases, minority interests, options. Divide by *diluted* shares.

**FCFE and dividends:** if FCFE permanently exceeds dividends, cash piles up, a target for activists; if it is below, dividends are financed by debt.
` },
    multiples: {
      t: 'Price and enterprise value multiples', d: 'P/E, P/B, P/S, P/CF, EV/EBITDA, justified and comparable, normalisation, PEG, averages, pitfalls',
      x: String.raw`
"A flat costs 5,000 per square metre here": this is how multiples work. Two reasons to use them:
Method of comparables :: Similar assets should sell at similar prices.
Method of fundamentals (**justified multiple**) :: Derived from a cash flow model: what multiple does this company deserve?

## P/E
Trailing :: Price ÷ earnings of the last four quarters. **Forward** :: ÷ expected earnings.
$$\frac{P_0}{E_1}=\frac{1-b}{r-g},\qquad\frac{P_0}{E_0}=\frac{(1-b)(1+g)}{r-g}$$
Higher with growth, lower with risk. Payout 50%, $r=9\%$, $g=5\%$: 12.5 forward, 13.1 trailing.
**Normalised earnings** for cyclical companies, for which P/E is highest at the bottom (*Molodovsky effect*): average of EPS over a cycle, or average ROE × current book value.
!! Example
EPS over five years: 3.0; 4.2; 0.8; 2.0; 3.5; average 2.70. Average ROE 13.5%, current book value 24: 3.24. The second method takes into account that the company has grown. Price 40: P/E 14.8 or 12.3, instead of 11.4 on the latest figure.
!!
Losses: use the **earnings yield** E/P: it can be negative and still be ranked.
**PEG** = P/E ÷ growth in percent. Simple, but ignores risk, duration of growth, and that the relation is not linear.

## P/B
$$\frac{P_0}{B_0}=\frac{ROE-g}{r-g}$$
Greater than 1 only if $ROE\gt r$. ROE 12%, $r$ 9%, $g$ 4%: 1.6. For banks and insurers, for companies with losses. Adjust: goodwill, inventories at LIFO, off-balance-sheet items. Useless where value lies in people.

## P/S
$$\frac{P_0}{S_0}=\frac{\text{net margin}\cdot(1-b)(1+g)}{r-g}$$
Positive even with losses, hard to manipulate, but blind to costs. **EV/sales** is more logical, since sales belong to all providers of capital.

## P/CF
Cash flow less manipulable than earnings. "Earnings + depreciation" is an approximation; better CFO or FCFE.

## EV/EBITDA
Independent of leverage, depreciation methods and tax; often positive when earnings are not. Weakness: ignores investment ("does management think the tooth fairy pays for capital expenditure?"). Justified: lower WACC, higher growth, higher ROIC → higher.

## Dividend yield
$\frac{D_0}{P_0}=\frac{r-g}{1+g}$. A very high one often means the market expects a cut.

## Procedure for comparison
1. Choose peers: business, growth, risk, returns. 2. Same definition, same period. 3. Average: the **harmonic mean** corresponds to a portfolio of equal amounts and dampens outliers; the **median** is robust. 4. Explain differences by fundamentals (perhaps by regression), and only the remainder is "cheap" or "expensive".
!! Example
P/E 10, 20, 60: arithmetic mean 30, median 20, harmonic $3/(0.1+0.05+0.0167)=18$.
!!
**Pitfalls:** the whole industry may be overvalued; accounting differences between countries; inflation (P/E falls, because accounting profits are inflated and required returns rise); **momentum** measures (earnings surprise, relative strength) are signals, not valuations.
**SUE** = (actual − expected EPS) ÷ standard deviation of earlier surprises.
` },
    residual: {
      t: 'Residual income and economic profit', d: 'charge for equity, derivation, single- and multistage, persistence, clean surplus, EVA, MVA',
      x: String.raw`
A company with a profit of 10 and equity of 200 seems profitable. But if owners demand 8%, they should have had 16. **Residual income** is $10-16=-6$: value was destroyed.
$$RI_t=NI_t-r\cdot B_{t-1}=(ROE_t-r)\,B_{t-1}$$

## The model
$$V_0=B_0+\sum_{t=1}^{\infty}\frac{RI_t}{(1+r)^t}$$
++ Derivation from dividends
**Clean surplus:** $B_t=B_{t-1}+E_t-D_t$, so $D_t=E_t+B_{t-1}-B_t=RI_t+(1+r)B_{t-1}-B_t$. Insert in $\sum D_t/(1+r)^t$: the book values cancel in pairs, and only $B_0$ and the present values of $RI$ remain.
++
It is thus the dividend model in another language: same assumptions, same value.

!! Example
$B_0=20$, EPS 3.0; 3.2; 3.4, dividend 1 each year, $r=10\%$, afterwards residual income zero.
| Year | Opening book value | EPS | Charge | RI |
|---|---|---|---|---|
| 1 | 20.0 | 3.0 | 2.00 | 1.00 |
| 2 | 22.0 | 3.2 | 2.20 | 1.00 |
| 3 | 24.2 | 3.4 | 2.42 | 0.98 |

$V_0=20+0.909+0.826+0.736=22.47$. 89% of the value is already on the balance sheet: little depends on the distant future. That is the main advantage.
!!

## Constant growth
$$V_0=B_0+\frac{ROE-r}{r-g}\,B_0$$
$B_0=20$, ROE 13%, $r$ 10%, $g$ 4%: $20+\frac{0.03}{0.06}20=30$. Compare Gordon: $D_1=20\cdot0.13\cdot(1-\frac{4}{13})=1.8$; $\frac{1.8}{0.06}=30$. ✓

## What happens to the excess in the long run?
Competition erodes it. **Persistence factor** $\omega$ between 0 and 1:
$$\text{value at the end of the forecast}=\frac{RI_T}{1+r-\omega}\ \text{(as of year }T-1)$$
| $\omega$ | Meaning |
|---|---|
| 0 | disappears at once |
| 0.6 | about the average |
| 1 | remains for ever |
High with brands, patents, low payout, strong industry; low with extreme ROE, large one-off items, high accruals. Alternatively: at the end add a premium of market price over book value.

## Economic value added
$$EVA=NOPAT-WACC\cdot\text{capital employed}$$
$$MVA=\text{market value}-\text{capital invested}$$
NOPAT 120, capital 1,000, WACC 9%: EVA 30. MVA is the present value of all expected EVAs. EVA is popular for bonuses, because it charges for capital; consultants make dozens of adjustments (research as an asset, no goodwill amortisation).

## When to use?
**Suitable:** no dividends, negative free cash flow for years, uncertain terminal value; banks.
**Unsuitable:** clean surplus violated (large items bypass profit: currency translation, securities at fair value through OCI), unreliable book value.
Adjust: intangible assets, off-balance-sheet items, one-off effects. Aggressive accounting shifts profit forward but raises book value: errors partly cancel out.

**Justified P/B:** $\frac{P}{B}=1+\frac{ROE-r}{r-g}$. **Implied growth:** solve for $g$: $g=r-\frac{B(ROE-r)}{V-B}$.
` },
    private: {
      t: 'Valuing private companies', d: 'why different, normalising, income, market and asset approach, required return, premiums and discounts',
      x: String.raw`
Private companies are smaller, depend on individuals, have no market price, and mix business with private affairs. Shares are hard to sell, information is scarce, taxes influence the figures.

## Why value them?
Transactions (sale, financing, IPO, insolvency), compliance (accounting, inheritance tax), disputes (divorce, squeeze-out). The purpose determines the **standard of value**: fair market value, fair value, investment value, intrinsic value.

## Step 1: normalise
What would a neutral owner earn?
!! Example
Reported EBIT 2,000. The owner takes a salary of 200, a manager would cost 500; private car and flat 80; rent to a family company 150 instead of the market rent of 230; one-off lawsuit 120.
$2{,}000-300+80-80+120=1{,}820$.
!!
A strategic buyer adds synergies: *investment value*.

## Step 2: three approaches
**Income.**
Free cash flow method :: Forecast and discount.
Capitalised cash flow :: $\frac{FCFF_1}{WACC-g}$ if growth is stable.
Excess earnings :: Profit minus normal return on working capital and fixed assets = return on **intangible** assets; this is capitalised separately. For small companies.
!! Example: excess earnings
Working capital 200 (5%), fixed assets 800 (11%), normalised profit 160. Excess $160-10-88=62$; discount rate 14%, growth 3%: $\frac{62\cdot1.03}{0.11}=580$ for intangibles. Company value 1,580.
!!
**Market.**
Guideline public companies :: Multiples of listed peers, adjusted for size and growth.
Guideline transactions :: Prices paid for entire companies: contain a control premium.
Prior transactions :: Earlier trades in the same shares.
**Asset-based.** Sum of values; lower limit. For holding companies, or if a break-up would bring more.

## Required return
CAPM often without a beta of its own: beta from peers, unlevered and relevered. **Expanded CAPM:** + premium for small size + company-specific premium. **Build-up method:** risk-free + market premium + size + industry + specific, without a beta. Example: $4+5+3+1+2=15\%$.
Lower debt capacity, higher cost of debt: WACC higher than for the listed peer.

## Step 3: control and marketability
| Situation | Adjust |
|---|---|
| Value comes from listed prices (minority, liquid), stake is control | + control premium |
| Value from takeover prices, stake is minority | − discount for lack of control |
| Shares not saleable | − discount for lack of marketability |
$$DLOC=1-\frac{1}{1+\text{control premium}}$$
**DLOM** from: restricted shares compared with free ones (13 to 45%), prices before an IPO, price of a **put option** for the holding period.
Discounts are multiplied, not added:
!! Example
Value of the whole company with control 10,000; stake 10%; control premium 25%, so $DLOC=20\%$; $DLOM=15\%$.
$1{,}000\cdot(1-0.20)(1-0.15)=680$. Total discount 32%, not 35%.
!!
> A tenth of a private company is not worth a tenth of the company.
` },
  },
});
