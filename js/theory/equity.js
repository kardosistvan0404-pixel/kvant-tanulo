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
## From the ground up
Why do we need a stock exchange? Think of two people. Anna has savings and no idea what to do with them. Ben has an excellent idea and no money. If they find one another, both win. But Anna needs her money back in two years, Ben's factory pays off in ten. The exchange solves this contradiction: Ben receives the money *for ever*, and Anna can sell her share to somebody else at any moment. **Liquidity** (the possibility to get out) is what makes long-term investment possible at all.

**Two kinds of markets.** In the *primary market* a company receives fresh money by issuing new securities. In the *secondary market* they merely change hands: the company receives nothing. Is the second then only a casino? No: nobody would buy in the first without the second, and the price in the second tells managers daily how the world judges them.

**What happens when you click "buy"?** Your order goes into an **order book**: a list of all who want to buy (with prices, the highest is the *bid*) and all who want to sell (the lowest is the *ask*). If you say "at any price now" (**market order**), you take what is there: certain execution, uncertain price. If you say "at most 50" (**limit order**), you wait in the list: certain price, uncertain execution. This is the basic choice of every trader: *immediacy or price*. The gap between bid and ask, the **spread**, is the payment for those who offer immediacy to others.

**Why are there dealers?** Because buyer and seller seldom come at the same minute. A dealer stands ready to buy and to sell at any time, and earns the spread. Their risk: those who come to them may *know more* than they do. Therefore the spread is wide for small unknown companies and tiny for large ones: it is the price for ignorance.

**Buying on credit and selling what you don't own** are the two forms of leverage of a private investor. Both are based on collateral (**margin**), and both can end with someone else deciding when you must sell.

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

## An order book and a margin calculation
!! Example: order book
Sell: 300 at 20.10; 500 at 20.15; 1,000 at 20.25. Buy: 400 at 20.05; 600 at 20.00.
*Market order to buy 900:* 300 at 20.10, 500 at 20.15, 100 at 20.25: average 20.144, although "the price" was 20.10. *Limit order 20.12 for 900:* 300 are bought, 600 now lead the list of buyers: the new bid is 20.12.
!!
!! Example: margin call
Purchase of 1,000 shares at 40 with 50% own money: loan 20,000. Maintenance margin 25%: call when $\frac{1000P-20000}{1000P}=0.25$: $P=\frac{20}{0.75}=26.67$. At 26.67 the own money has shrunk from 20,000 to 6,667: price −33%, loss −67%.
Short sale at 40 with 50% margin, maintenance 30%: funds 60,000: $\frac{60000-1000P}{1000P}=0.30$: $P=46.15$.
!!
Stop order :: Becomes a market order when a price is touched: limits losses, but does not guarantee the price (gaps!).
Hidden, iceberg orders :: Show only part of the quantity, in order not to alarm others.
Execution mechanisms :: Quote-driven (dealer), order-driven (order book), brokered (rare objects such as a building or large block).
` },
    indexes: {
      t: 'Indexes', d: 'price and total return, four weightings, rebalancing and reconstitution, types of index, uses, free float',
      x: String.raw`
## From the ground up
"The market rose by 0.8% today." *Which* market? *How* averaged? An index condenses thousands of prices into one number, and like every summary it contains decisions. Whoever knows these understands why two indexes of the same country can differ by 5 percentage points in a year.

**The central decision: how much does each company count?** Suppose only two companies exist: Giant, worth 900, and Dwarf, worth 100. Today Giant rises 1%, Dwarf 20%. *By price* (as in the Dow Jones): it depends on which share has the higher price in dollars: arbitrary, since a share split alters it. *Equally*: +10.5%. *By market value*: $0.9\cdot1+0.1\cdot20=2.9\%$. Which is "right"? The third shows what all investors together earned: 1,000 became 1,029. That is why most important indexes are weighted by value. The second shows how the average *company* did.

**Every weighting contains a bet.** Weighting by value means that whatever has risen has a growing weight: in a bubble the index is full of what is overpriced. Equal weighting has to be readjusted continually: sell winners, buy losers, and a tilt to small companies. Weighting by fundamentals (sales, dividends) leads to a tilt towards cheap shares. So there is no neutral index, but value weighting has a decisive advantage: *it needs no trading*, because weights adjust by themselves, and everyone can hold it at the same time.

**Why does an index have to be maintained?** Companies merge, disappear, grow. Two activities are distinguished: *rebalancing* (weights back to target) and *reconstitution* (exchange of members). When it becomes known that a share will enter a large index, funds must buy it, and its price rises beforehand: whoever follows the index buys dear and sells cheap. These hidden costs appear on no fee statement.

**Price or total return?** The well-known index levels usually do not contain dividends. Over a year this is 2%, over 40 years more than half of the final wealth. Comparing a fund that includes dividends with an index without them is the oldest trick in advertising.

## In detail
An index is a calculated portfolio that represents a market. Its value has meaning only in comparison with another day.
$$V_{PR}=\frac{\sum n_iP_i}{D}$$
The **divisor** $D$ is chosen so that the starting value is 100 or 1,000, and adapted whenever a composition or split would otherwise cause a jump.
Price return :: Only prices.
Total return :: with reinvested income. Over 30 years with 2% dividends the difference is $1.02^{30}=1.81$ times.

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

## Four weightings with figures
!! Example
| Share | Price old | Price new | Number of shares | Free float |
|---|---|---|---|---|
| A | 50 | 55 | 100 | 100% |
| B | 20 | 19 | 500 | 60% |
| C | 10 | 12 | 200 | 100% |
*Price-weighted:* $\frac{86}{80}-1=+7.5\%$. *Equal:* $\frac{10-5+20}{3}=+8.33\%$. *Market value:* old $5{,}000+10{,}000+2{,}000=17{,}000$; new $5{,}500+9{,}500+2{,}400=17{,}400$: $+2.35\%$. *Free float:* old 13,000; new 13,600: $+4.6\%$.
Between 2.4 and 8.3%: the same day, the same shares.
!!
Bond indexes are harder: many issues, rarely traded, constantly maturing, and *whoever has most debt has the greatest weight*. Commodity indexes contain futures, not goods; hedge fund indexes contain only those who report voluntarily.
` },
    efficiency: {
      t: 'Market efficiency and behaviour', d: 'three forms, tests, anomalies, limits to arbitrage, behavioural explanations, consequences',
      x: String.raw`
## From the ground up
Two economists are walking along the street. One sees a hundred-euro note on the ground. The other says: "Don't bother. If it were real, somebody would already have picked it up." The joke contains the entire theory and its weakness. **Efficiency** means: there are no hundred-euro notes lying about, because thousands of eyes are looking for them. But this holds only *because* people keep looking.

**What does efficient mean, precisely?** Not that prices are right, but that they contain the available information, and that nobody can systematically use it to earn more than the risk warrants. Prices may prove badly wrong afterwards: they should only not be wrong in a *predictable* direction. From this follows something surprising: in an efficient market price changes look *random*. Not because investors are irrational, but because everything foreseeable is already included; only surprises remain, and surprises are random by definition.

**Three degrees.** *Weak*: past prices don't help (chart analysis is useless). *Semi-strong*: public information doesn't help either (reading the annual report is useless). *Strong*: not even insider knowledge helps. The evidence: the first largely holds, the second roughly for large companies, the third does not.

**Why isn't every error corrected at once?** Because correction is work and risk. Whoever notices that a share is 20% too dear must borrow it, pay a fee, and endure it perhaps rising by another 50% first. "Markets can remain irrational longer than you can remain solvent." So there remain limits within which prices can deviate: narrow for large liquid shares, wide for small ones that are hard to borrow.

**What follows for you?** The question is not "is the market efficient?" but "is it, *here, for me, after costs*?". A private investor with an evening's time competes in large American shares with thousands of professionals; for a small company that nobody follows the situation is different. If you believe you have found something, ask: *Why does it exist? Who is on the other side? Why hasn't anyone else taken it?* Without an answer it is probably an error in the data.

## In detail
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

## Testing: abnormal return
!! Example
Share: alpha 0.01% a day, beta 1.2. On the day of the announcement market +0.5%, share +4.6%. Expected $0.01+1.2\cdot0.5=0.61\%$: abnormal **+3.99%**. Usual daily deviation 1.3%: $t=3.1$: significant.
Average of 200 such announcements: day 0 +3.5%, days 1 to 60 together +1.9%. In an efficient market the second figure would be 0: a **post-earnings announcement drift**: the market reacts in the right direction but too slowly.
!!
Joint hypothesis problem :: Every test needs a model of "normal" return. If a strategy earns "too much", either the market is inefficient or the model is wrong. One cannot tell which.
Data snooping :: If you try 100 rules, about five are significant at 5% by accident. Demand higher thresholds, an economic reason, and other countries or periods.
` },
    shares: {
      t: 'Kinds of shares and rights', d: 'common, preference, convertible, voting rights, depository receipts, private and public, book and market value',
      x: String.raw`
## From the ground up
What do you own when you own a share? Not a part of the desks and machines: you cannot fetch a chair. You own a bundle of rights: to a part of what remains *after everyone else has been paid*; to a vote; and to sell this bundle. "After everyone else" is the key: employees, suppliers, tax office, banks and bondholders come first. In a poor year nothing is left for you, in an excellent year everything above the fixed amounts belongs to you. That is why shares fluctuate far more than the business itself.

**Different bundles for different tastes.** *Preference shares* take their dividend before ordinary shareholders, but it is fixed: almost a bond, only without the certainty that it must be paid. *Convertible* ones can be exchanged for ordinary shares: safety first, with a chance of more. *Callable* shares may be taken back by the company: a disadvantage for the holder, hence a higher dividend; *putable* ones may be returned by the holder: the reverse.

**One share, one vote?** Not always. Founders of technology companies like to hold a class with ten votes per share. With 15% of the capital they then decide alone. For investors: as long as the founder is a genius, wonderful; when this changes, there is no way out. Shares with fewer votes often trade a few per cent lower, and in a takeover battle considerably so.

**Book value and market value** answer different questions. Book value: how much money have the owners put in and left there? Market value: what will the company earn in the future? If a company with book value 100 earns 20 a year and investors would be satisfied with 10, it is worth about twice as much as is in the books. So the ratio of the two is a statement about *expected profitability*, not about being dear or cheap.

**Foreign shares at home.** A **depository receipt** is a certificate from a bank which has deposited the foreign share: traded in dollars, on the local exchange, with dividends converted. If the company cooperates it is *sponsored* (with voting rights), otherwise not.

## In detail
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

## Return on a share, thoroughly
$$R=\frac{P_1-P_0+D}{P_0}$$
!! Example: abroad
Bought at 80 dollars when a dollar cost 0.90 euros; sold at 88, dividend 2, dollar now 0.86. In dollars $\frac{90}{80}-1=12.5\%$. In euros $\frac{90\cdot0.86}{80\cdot0.90}-1=7.5\%$. The currency took five points.
!!
!! Example: cumulative voting
100 shares, 3 seats: 300 votes. Under statutory voting at most 100 per seat: whoever has 51% elects all three. Cumulatively a minority with $\frac{1}{3+1}=25\%$ plus one share is able to elect one director with certainty.
!!
Participating preference :: Receives an additional share of profits beyond the fixed dividend: common in venture capital.
Cumulative :: Missed dividends must be made up before ordinary shareholders receive anything.
` },
    issuance: {
      t: 'How shares are issued and returned', d: 'IPO, book-building, underpricing, rights issue, placements, buybacks, splits, dividends calendar',
      x: String.raw`
## From the ground up
A family has built up a company over thirty years. Now it wants to grow, and one of the daughters wants to be paid out. They decide to go public. What follows is a sale in which the seller knows everything and the buyer almost nothing: practically every rule of the process serves to bridge this gap in knowledge.

A bank examines the company (*its* reputation vouches for it), a prospectus lists all risks, managers travel for two weeks from investor to investor. The bank notes who would buy how much at which price: the **book**. From this it determines the price. Large investors are asked to be honest: if they say "we would pay up to 24", they are rewarded with shares *below* this value.

**Why does the price jump on the first day?** On average by 10 to 20%. This is money that the family has given away. Explanations: a reward for honest information; protection against the **winner's curse** (uninformed investors obtain plenty of the poor issues and few of the good ones, so on average the discount has to compensate); banks favour their best clients; a rising first day is advertising. In the long run the opposite: over three to five years, new listings have on average earned less than comparable companies: they are sold when enthusiasm is greatest.

**When an already listed company needs money**, it asks its owners first: a **rights issue** offers new shares at a discount in proportion to the holding. The discount is no gift: the share price falls accordingly. Whoever neither uses nor sells the right loses.

**Splits, stock dividends** cut the cake into more pieces. Nothing else changes, and yet prices often rise a little: a split signals that management expects the high price to last.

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

## Rights issue calculated
!! Example
Share at 60; for every 5 old shares one new at 42. Theoretical price after: $\frac{5\cdot60+42}{6}=57.00$. Value of a right (per old share) $60-57=3.00$; five rights = 15 = $57-42$ ✓.
Owner of 100 shares: *exercises:* 120 shares at 57 = 6,840, minus 840 paid = 6,000. *Sells rights:* $5{,}700+300=6{,}000$. *Does nothing:* 5,700: −300.
!!
Direct listing :: Existing shares are simply admitted: no new money, no underpricing by banks.
SPAC :: An empty shell raises money and then buys a company: costs hidden in founders' shares (usually 20%).
Lock-up :: Insiders may not sell for 90 to 180 days; at the end prices often weaken.
Greenshoe :: Option for the bank to sell 15% more, which it uses to stabilise the price.
Dividend calendar :: Declaration → ex-date (whoever buys from this day on receives nothing: price falls) → record date → payment.
` },
    industry: {
      t: 'Industry and competitive analysis', d: 'classification, five forces, life cycle, concentration, PESTLE, strategies',
      x: String.raw`
## From the ground up
Two swimmers of equal strength: one swims with the current, the other against it. After an hour they are kilometres apart. The industry is the current. Over decades software and pharmaceuticals have earned 20 to 30% on capital, airlines barely their cost of capital, although airlines are run by capable people and nobody can do without flying. Usefulness for society and profit for owners are different things.

**What determines the current?** Michael Porter's answer: profit is a cake that five parties compete for. *Competitors* take it by lowering prices. *New entrants* take it if the door is open. *Substitutes* set an upper limit: if coffee is too dear, people drink tea. *Suppliers* and *customers* take it if they are more powerful than you. The question for each: **how easily can they take something from us?** Airlines: many competitors, equal product, empty seat worthless after take-off, powerful aircraft makers, unions and airports, customers who compare prices in seconds. Five times unfavourable.

**Growth is not protection.** The most common error is to consider a growing industry a good one. Solar panels grew by 30% a year, and almost all manufacturers lost money, since anyone could build a factory. Growth attracts entrants. It is better to have a boring industry with high walls: elevators, whose maintenance contracts run for decades, or credit ratings, with three providers worldwide.

**Industries age.** At birth many try many things, most fail. In growth prices fall and demand explodes. In the **shake-out** too much has been built, weak firms disappear. In maturity a few share the market and mostly leave each other in peace. In decline the question is who leaves first: the last can live well (tobacco!).

**Define carefully.** Is a manufacturer of electric cars competing with other electric cars, with all cars, or with trains? If the definition is too narrow, you miss the substitute that destroys everything (film cameras: not another film manufacturer, but the telephone). If it is too broad, everything is a competitor.

## In detail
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

## Concentration and market share in numbers
$$HHI=\sum s_i^2$$
!! Example
Shares 35, 25, 20, 10, 10: $1225+625+400+100+100=2{,}450$: concentrated. If the third and fourth merge (30): $1225+625+900+100=2{,}850$: +400 = $2\cdot20\cdot10$: authorities will examine it. Equivalent number of equal competitors $\frac{10{,}000}{2{,}450}=4.1$.
!!
High concentration *usually* means more pricing discipline, but not always: two aircraft makers, two cola producers behave quite differently in price. Check: stable market shares? Capacity added slowly? Similar products?
Business cycle sensitivity :: How much do sales fall in a recession? Food −1%, cars −25%, machines −30%.
External influences (PESTLE) :: Political, economic, social, technological, legal, environmental: use it as a checklist for what could shift one of the five forces.
` },
    company: {
      t: 'Company analysis', d: 'business model, revenue and unit economics, operating leverage, return on capital, capital allocation, ownership',
      x: String.raw`
## From the ground up
After the current comes the swimmer. Company analysis tries to answer a simple question honestly: *why should this company, of all companies, earn more than others in ten years' time?* "It has good management" and "the products are popular" are not answers: competitors say that too. An answer names a mechanism.

**There are only a few mechanisms.** *Lower costs* than anyone else, through size, location or a process others cannot copy. *Something customers pay more for*, brand or quality. *Costs of changing*: a hospital does not replace its software because another costs 10% less. *Networks*: everyone is there because everyone is there. *Legal rights*: patents, licences. Whoever says "advantage" should be able to say which of the five it is and how long it lasts.

**And how do you see it in the figures?** In the return on invested capital. A company without an advantage earns its cost of capital in the long run, because competitors come. If a company has earned 25% for fifteen years, *something* is holding others off. If the return drops from 25 to 14% while management speaks of "investment in the future", the wall has a hole.

**Growth is worth something only together with returns.** Company A earns 8% on new capital with a cost of 8%: it can grow as it pleases, its value per share does not change. Company B earns 20%: every euro reinvested becomes about 2.5. So the first question about an expansion plan: at what return?

**What does management do with the money?** Over ten years a CEO decides on an amount as large as the entire value of the company: reinvest, buy others, repay debt, distribute. This **capital allocation** is perhaps the most important and least examined task. Look back: What did the last three takeovers bring? Were buybacks made when the price was low or high? Did investment stop when returns fell?

## In detail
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

## Operating and financial leverage
$$DOL=\frac{Q(P-V)}{Q(P-V)-F},\quad DFL=\frac{EBIT}{EBIT-Int},\quad DTL=DOL\cdot DFL$$
!! Example
Sales 1,000, variable costs 60%, fixed 250, interest 50. Contribution 400, EBIT 150, pre-tax profit 100. $DOL=2.67$, $DFL=1.5$, $DTL=4.0$. Sales −10%: contribution 360, EBIT 110 (−27%), profit 60 (**−40%**). Breakeven sales $\frac{300}{0.4}=750$.
A competitor with variable costs of 80% and fixed of 50 has the same profit, but with −10%: 80: −20%. In a boom you want the first, in a recession the second.
!!
Return on invested capital :: $ROIC=\frac{EBIT(1-t)}{\text{equity}+\text{debt}-\text{excess cash}}$.
Incremental ROIC :: Change in profit ÷ capital invested in the meantime: shows what *new* business brings.
` },
    approaches: {
      t: 'Approaches to valuing shares', d: 'value and price, absolute, relative and asset-based, enterprise value, sum of the parts, choice of model',
      x: String.raw`
## From the ground up
What is a house worth? You can ask in three ways. *What rent does it bring in?* Then its value is the present value of rents. *What did the neighbour's house cost?* Then you compare. *What would building it cost?* Then you add up the parts. For companies there are exactly the same three ways: **absolute** valuation (cash flows), **relative** valuation (multiples), **asset-based** valuation. All methods in this field are varieties of these.

**Why not always use the first, since it is theoretically correct?** Because it depends on assumptions about the distant future, and small changes make a great difference. With 9% cost of capital and 4% growth a cash flow of 1 is worth 20, with 5% growth 25. The second relies on the wisdom of the market: if all neighbours have paid too much, you will too. The third ignores what makes a company more than its parts. So a good valuer uses at least two and thinks about *why they differ*. The difference is the interesting result.

**What fits which company?** A bank or a mature consumer goods group with stable dividends: dividends. A firm that pays little but earns cash: free cash flow. A company with losses: sales multiple or a long scenario. A holding company, a property company or a mine: assets. A conglomerate: value each part by its own method and add up (**sum of the parts**).

**Price is what you pay, value what you get.** The market price is not "wrong" just because your model says something else. It contains the opinion of many well-informed people. The honest approach is the reverse: *what would have to happen for this price to be right?* If the answer is "sales growth of 30% for 15 years", you can judge whether this is plausible, without having to know the future yourself. This is called **reverse engineering of the price** (market-implied expectations).

**Leave room for error.** If the valuation says 50 and the price is 48, there is nothing to do: your inaccuracy is ±20%. A purchase makes sense only with a **margin of safety**.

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

## Three approaches to one company
!! Example
Company with FCFF 60 next year, growth 3%, WACC 9%, net debt 250, 20 million shares.
*Cash flow:* $\frac{60}{0.06}=1{,}000$; equity 750; 37.5 per share. *Multiple:* EBITDA 110, competitors 8.0 to 9.5: 880 to 1,045; equity 630 to 795; 31.5 to 39.8. *Assets at replacement cost:* 700; equity 450; 22.5.
Reading: the company is worth more than its parts (22.5), because it earns above its cost of capital. Price in the market 29: does the market expect lower growth? Growth implied: $250+580=830=\frac{60}{0.09-g}$: $g=1.8\%$.
!!
Conglomerate discount :: Sum of the parts exceeds market value by 5 to 15%: poor allocation of capital, opacity, forced purchase of a mixture nobody wants.
` },
    ddm: {
      t: 'Dividend discount models', d: 'derivation, Gordon model, two-stage, H-model, three-stage, preference shares, value of growth, implied return',
      x: String.raw`
## From the ground up
Suppose somebody offers you a machine that spits out 5 euros every year, for ever. What would you pay? If you could earn 5% elsewhere, 100 euros: they would bring you 5 too. If the machine gave 2% more each year than the year before, it would be worth more: 167. That is already the whole **Gordon model**: a share is a machine that produces growing dividends.
$$V_0=\frac{D_1}{r-g}$$
Why does growth stand in the denominator? Because growth *offsets* discounting: each year you lose $r$ through waiting and gain $g$ through the increase. Only the difference remains.

**"But I'm not going to hold it for ever; I'll sell it in three years!"** That changes nothing. Whoever buys in three years pays you for the dividends *after* that. So the value for you = three dividends + present value of all later ones = the same. The horizon disappears: a satisfying result, and the reason why a formula with infinity can be used by people with plans for next summer.

**"And if the company pays no dividend?"** Then it keeps the money in order to pay more later. If it *never* paid anything to anyone, neither dividend, nor buyback, nor purchase by another company, the share would indeed be worthless: an asset from which nobody ever receives anything.

**The dangers of the formula.** The denominator is a small difference between two estimated figures. $r=8\%$, $g=4\%$: factor 25. $g=5\%$: factor 33. One percentage point changes the value by a third. And $g$ can never permanently exceed the growth of the economy, or the company would one day be larger than the world.

**Real companies do not grow evenly**, but quickly at first, then normally. So one calculates the lively years individually and uses Gordon only from the point at which everything has calmed down: two-stage, three-stage, or with a gentle decline (H-model). The idea always remains the same.

## In detail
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

## Where does growth come from, and is it worth anything?
$$g=b\cdot ROE,\qquad V_0=\frac{E_1}{r}+PVGO$$
!! Example
Earnings 6, $r=10\%$. If everything is paid out, no growth: $\frac{6}{0.10}=60$. Now 40% is retained. *With ROE 15%:* $g=6\%$, $D_1=3.6$: $V=\frac{3.6}{0.04}=90$: opportunities are worth 30. *With ROE 10%:* $g=4\%$: $\frac{3.6}{0.06}=60$: growth without value. *With ROE 7%:* $g=2.8\%$: $\frac{3.6}{0.072}=50$: growth **destroys** 10. "Growing company" is no compliment as long as the return is missing.
!!
!! Example: two stages
$D_0=2$, three years 15%, then 4%, $r=9\%$. Dividends 2.30; 2.645; 3.042. Terminal value $\frac{3.042\cdot1.04}{0.05}=63.27$. $V_0=\frac{2.30}{1.09}+\frac{2.645}{1.09^2}+\frac{3.042+63.27}{1.09^3}=2.11+2.23+51.20=55.54$. 88% of the value lies beyond the third year.
!!
` },
    fcf: {
      t: 'Free cash flow valuation', d: 'FCFF and FCFE from every starting point, which rate for which flow, multistage, terminal value, common errors',
      x: String.raw`
## From the ground up
If you are thinking of buying the whole bakery, you do not care what the previous owner paid out. You want to know: *how much money could I take out each year without the business suffering?* That is **free cash flow**. The dividend is a decision, free cash flow is a possibility.

**How do you arrive at it?** Start with what customers bring in. Deduct the cost of flour and wages. Deduct tax. Deduct the oven that must be replaced, and the additional stock you need because you are growing. What remains is free. The two deductions at the end, *investment* and *working capital*, are what distinguishes it from profit, and are most often forgotten.

**Whose is it?** Here one has to decide. *Before* payments to the bank it belongs to everyone who has given capital: **FCFF** (to the firm). *After* interest and repayment (and plus new loans) it belongs to the owners alone: **FCFE**. Each has its own discount rate: what belongs to all is discounted at the average cost for all (WACC); what belongs to owners at the cost of equity. Mixing them is the most common and most expensive error. Done correctly both lead to the same value of the shares.

**When which?** If the debt ratio is changing, use FCFF: interest and repayments would make FCFE jump wildly. For banks use neither: their debts are raw material; dividends or residual income are suitable.

**The end of the forecast weighs most.** Typically 60 to 80% of the value lies in the terminal value. This is not an error, since companies live long, but it obliges one to be careful: are the margins in the final year normal? Does investment match the growth assumed? An eternally growing company that no longer invests is a favourite trick (or oversight): value rises by a third.

## In detail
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

## The whole calculation once
!! Example
EBIT 200, tax 25%, depreciation 60, capex 95, working capital +15, interest 40, new net borrowing 25.
$FCFF=200\cdot0.75+60-95-15=100$. $FCFE=100-40\cdot0.75+25=95$.
WACC 9%, growth 4%: firm value $\frac{100\cdot1.04}{0.05}=2{,}080$; debt 800: equity 1,280. Check with FCFE: cost of equity which gives the same value: $\frac{95\cdot1.04}{1280}+0.04=11.7\%$: plausible with this leverage.
*Error test:* leaving out investment above depreciation (35): FCFF 135: value 2,808: +35%.
*Growth and investment must match:* $\text{reinvestment rate}=\frac{g}{ROIC}$: with $g=4\%$ and ROIC 12% a third of after-tax profit must be reinvested: $150\cdot\frac13=50$: here $95-60+15=50$ ✓.
!!
Non-operating assets :: Surplus cash, stakes, unused land are added at the end: their returns are not in FCFF.
` },
    multiples: {
      t: 'Price and enterprise value multiples', d: 'P/E, P/B, P/S, P/CF, EV/EBITDA, justified and comparable, normalisation, PEG, averages, pitfalls',
      x: String.raw`
## From the ground up
You are looking for a flat. Do you calculate the present value of rents over fifty years? No, you ask: what does a square metre cost here? Then you correct: better view, worse condition. Valuation by **multiples** does the same: price per "square metre" of profit, sales or cash flow. It is quick, understandable, and used by practically everyone. But it contains two traps: *is the neighbour's flat really comparable?* And *is the whole area perhaps too expensive?*

**What does a P/E ratio of 20 say?** Not "I get my money back in 20 years". It is a compressed statement on three things: growth, risk, and return on capital. From the Gordon model: $\frac{P_0}{E_1}=\frac{1-b}{r-g}$. With 50% payout, 9% required return and 6.5% growth: 20. With 4% growth: 10. So a company with P/E 20 may be cheap and one with 8 expensive. The multiple is not a judgement but a *question*: what justifies it?

**Which denominator?** *Earnings*: what owners care about, but influenced by accounting and sometimes negative. *Book value*: more stable, suited to banks. *Sales*: hard to manipulate, always positive, but ignores whether anything is earned. *Cash flow*: closer to reality. *EBITDA with enterprise value*: before financing and depreciation: allows companies with different debt levels to be compared.

**A rule of consistency:** the numerator and denominator must belong to the same people. Share price goes with profit *after* interest; enterprise value goes with a figure *before* interest. "Price to EBITDA" would compare what belongs to owners with what belongs to everyone.

**Beware of the peak.** For cyclical firms the P/E is *lowest* when profits are highest, that is, just before the fall: it looks cheap when it is dangerous. In the trough the P/E is enormous and the share perhaps a bargain. Therefore average profits over a cycle.

## In detail
"A flat costs 5,000 per square metre here": this is how multiples work. Two reasons to use them:
Method of comparables :: Similar assets should sell at similar prices.
Method of fundamentals (**justified multiple**) :: Derived from a cash flow model: what multiple does this company deserve?

## P/E
Trailing :: Price ÷ earnings of the last four quarters.
Forward :: ÷ expected earnings.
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

## A comparison with correction
!! Example
| | P/E | Growth | ROE | Debt/EBITDA |
|---|---|---|---|---|
| Ours | 14 | 6% | 13% | 3.0 |
| Peer 1 | 18 | 9% | 18% | 1.0 |
| Peer 2 | 16 | 7% | 15% | 1.5 |
| Peer 3 | 20 | 11% | 20% | 0.5 |
"Average 18, ours 14: 22% too cheap." Regression on growth among the peers: about 1 point per percentage point: $P/E\approx9+1.0\cdot g$: for 6%: 15. Higher debt: deduct further. Result: *fairly valued*. The multiple was low for good reasons.
!!
Harmonic mean :: For averages of multiples of a portfolio: P/E of 10 and 40 equally weighted: $\frac{2}{\frac1{10}+\frac1{40}}=16$, not 25: because equal amounts of money buy very different earnings.
Median :: Insensitive to outliers.
PEG :: P/E ÷ growth: practical, but ignores risk, duration of growth and interest rates.
Momentum indicators :: Earnings surprise, relative strength: compare with expectation or the market instead of fundamentals.
` },
    residual: {
      t: 'Residual income and economic profit', d: 'charge for equity, derivation, single- and multistage, persistence, clean surplus, EVA, MVA',
      x: String.raw`
## From the ground up
You lend your brother-in-law 100,000 for his shop. After a year he proudly says: "3,000 profit!" You think: the bank would have given me 4,000 without any risk. In your eyes the shop has made a *loss* of at least 1,000. This feeling is precisely what **residual income** measures: profit minus what the owners could have earned elsewhere with their money. Ordinary accounting deducts interest on debt but treats equity as free. Residual income corrects this.

**From this follows a beautiful model of value.** A company is worth what is *in* it (book value) plus the present value of all future *excess* profits. If it always earns exactly what owners demand, it is worth its book value: no more, no less. If it earns more, a premium; if less, a discount.
$$V_0=B_0+\sum_{t}\frac{(ROE_t-r)B_{t-1}}{(1+r)^t}$$

**Why is this better than discounting dividends?** It isn't better in theory: both yield the same value if calculated correctly. But in practice a large part of the value (book value) is *known today*, and only the rest must be estimated. In the dividend model 80% lies in the uncertain distant future; here perhaps 30%. In addition, it works for companies that pay no dividend or have negative free cash flows for years.

**The crucial question: how long do excess profits last?** Competition eats them away. One uses a **persistence factor** $\omega$ between 0 (gone next year) and 1 (for ever). On average about 0.6: of 10 above normal, 6 are left after one year, 3.6 after two. Strong brands: more; exceptionally high returns, one-off items: less. This is an explicit statement about competition, whereas in other models it is hidden in a growth rate.

**Weakness:** it trusts the books. If profits bypass the income statement (changes in value posted directly to equity), the calculation is wrong. The condition is called **clean surplus**: $B_1=B_0+E-D$.

## In detail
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

## With persistence
!! Example
Book value 50, ROE 16%, $r=10\%$: residual income in the first year 3.0. Persistence 0.6: $V_0=50+\frac{3.0}{1+0.10-0.6}=56.0$. With $\omega=0.9$: $50+\frac{3}{0.2}=65$; for ever without growth ($\omega=1$): 80; for one year only: 52.7.
Market price 70: the market expects $\omega=0.95$: excess returns with a half-life of over 13 years. Is there a reason for that?
!!
Economic value added (EVA) :: $NOPAT-WACC\cdot\text{capital}$: the same for the whole firm; used for bonuses: whoever ties up capital must pay for it.
Market value added :: Market value − capital invested = present value of future EVA.
` },
    private: {
      t: 'Valuing private companies', d: 'why different, normalising, income, market and asset approach, required return, premiums and discounts',
      x: String.raw`
## From the ground up
How do you value a dental practice, a family brewery, a software firm with twelve people? There is no share price, nobody publishes anything, and the owner says: "The business is my life's work." The principles are the same as with listed companies, but each step requires a correction first.

**First correction: what does the company really earn?** The owner draws a salary of only 40,000 although a manager would cost 120,000: profit is too high by 80,000. The family car runs through the company: too low by 12,000. The premises belong to the owner, rent is below market: too high. This **normalisation** answers: *what would a stranger earn who runs the business normally?*

**Second correction: what return does one demand?** A small company with three large customers, dependent on one person, unsaleable at short notice: riskier than its listed competitor. One adds: size premium, premium for special risks. 15 to 25% is not unusual.

**Third correction: what exactly is being valued?** 100% or 5%? Whoever has all of it can sell, change, dismiss: a **control premium**. Whoever has 5% can only wait and hope: *discount for lack of control*. And no one buys the 5% quickly: *discount for lack of marketability* of 15 to 35%. Two discounts are multiplied, not added.

**The most important question comes at the very beginning: what for?** For the tax office, for a divorce, for a sale, for a bank loan? For each purpose there is a different definition of value, defined by law or custom. *Fair market value*: between two arbitrary, well-informed people. *Investment value*: for this particular buyer with its synergies. The same brewery can be worth 4 million to the tax office and 7 million to a competitor, and both are right.

## In detail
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

## From start to finish
!! Example
Reported EBITDA 900; manager's salary −80; private expenses +30; rent at market level −50: normalised 800. Depreciation 150, tax 25%, investments 170, working capital 20: $FCFF=650\cdot0.75+150-170-20=447.5$. WACC 14%, growth 3%: $\frac{447.5\cdot1.03}{0.11}=4{,}190$. Debt 700: equity 3,490.
*Comparison:* listed competitors 8× EBITDA, minus 30% for size: 5.6×: 4,480. Close enough.
*20% stake:* $3{,}490\cdot0.20=698$; without control −15%, not marketable −25%: $698\cdot0.85\cdot0.75=445$. Total discount 36%, not 40.
!!
Excess earnings method :: Value of intangible assets: profit minus normal return on working capital and fixed assets, capitalised. For small firms with much goodwill.
Guideline transactions :: Prices for whole companies already contain a control premium: do not add another.
` },
  },
});
