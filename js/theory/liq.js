/* Likviditás részletesen: tartalék, előrejelző jelek, napközbeni likviditás, készenléti terv, repo, dollárfinanszírozás, kamatparitás, betétárazás, értékpapír-portfólió. */
KT.theory('liq', {
  sym: [],
  mods: {
    lever: {
      t: 'Leverage and liquidity: how they reinforce each other', d: 'leverage effect derived, three ways of borrowing, margin spiral, liquidity-adjusted VaR, constant and stressed spreads, optimal liquidation, worked figures',
      x: String.raw`
Two funds own the same bonds. One has borrowed, the other has not. The price falls by 5% and recovers after three months. The first fund no longer exists; the second has forgotten the matter. **Leverage** turns a passing price movement into a final loss, because someone else decides when one must sell. That is why leverage and liquidity are one subject.

## The leverage effect
Assets $A$, own capital $E$, debt $D=A-E$; leverage $L=\frac AE$.
$$r_E=L\,r_A-(L-1)\,r_D$$
++ Derivation
Profit = income from assets minus interest: $r_A A-r_D D$. Divide by $E$: $r_A\frac AE-r_D\frac{A-E}{E}=L\,r_A-(L-1)r_D$. ∎ Risk: since $r_D$ is fixed, the volatility of $r_E$ is $L$ times that of $r_A$.
++
!! Example
Assets earn 6%, debt costs 4%. $L=1$: 6%; $L=5$: $30-16=14\%$; $L=10$: $60-36=24\%$. Assets −3%: $L=5$: $-15-16=-31\%$; $L=10$: $-66\%$.
Leverage helps as long as assets earn more than the debt costs, and multiplies everything else.
!!

## Three ways to obtain leverage
Margin loan :: Purchase financed by the prime broker: initial margin 50% → $L\le2$.
Repo :: Bonds as collateral, haircut 2% → $L\le50$.
Short sale :: Proceeds remain with the lender plus 50% margin: balance sheet grows without a "loan".
Derivatives :: No loan visible at all: a future with margin of 5% is twenty-fold leverage. *Gross notional ÷ capital* tells more than the balance sheet.

## The spiral
!! Example: how one shock becomes three
Capital 10, assets 100, target leverage 10. Prices −2%: capital 8, assets 98: leverage 12.3. Back to 10: sell 18. Everybody holds the same; selling 18 depresses the price by another 1%: capital 7.2, assets 79.2: leverage 11: sell 7.2 more … At the same time the lender raises the haircut from 10 to 12%: permitted leverage 8.3: another 12.
From a loss of 2 come forced sales of nearly 40% of the portfolio.
!!
**Loss spiral** (capital falls) and **margin spiral** (haircut rises) reinforce each other; both work only downwards at this speed.

## Liquidity in the measurement of risk
Ordinary VaR assumes that one can sell at the middle price. For sale one receives the bid price, and in stress a poor one.
$$LVaR=VaR+\tfrac12\,W\,(\bar s+k\,\sigma_s)$$
$W$ position, $\bar s$ average relative spread, $\sigma_s$ its volatility, $k$ factor for stress (2 to 4.5, as spreads do not follow a normal distribution).
!! Example
Position 50 million, daily volatility 1.2%: VaR 99% $=2.33\cdot0.012\cdot50=1.40$. Spread on average 0.4%, volatility 0.3%, $k=3$. Constant spread: $+\frac12\cdot50\cdot0.004=0.10$. Stressed: $+\frac12\cdot50\cdot0.013=0.33$: LVaR 1.72: 23% more. For small company shares or emerging market bonds the addition exceeds the VaR itself.
!!
This is **exogenous** liquidity: spread as the market offers it. **Endogenous**: one's own size moves the price: selling 20% of daily volume costs more than 1%.

## How quickly should one sell?
Quickly: high market impact. Slowly: price risk. For linear sales over $T$ days the variance of the remaining position adds up to
$$\sigma_T=\sigma\sqrt{\tfrac{(1+T)(1+2T)}{6T}}$$
!! Example
$T=1$: factor 1; $T=5$: 1.48; $T=10$: 1.96. Holding everything for ten days and then selling would be 3.16: so spreading reduces the risk compared with waiting, but it is almost double that of selling immediately. With impact costs of 1.0, 0.35, 0.2 for 1, 5, 10 days, the optimum lies in the middle.
!!

## What follows
Match financing term to selling time; free cash of 10 to 30% in hedge funds ("unencumbered cash"); committed terms with several brokers; limit leverage by the *stressed* haircut, not today's; ask in every position: *who has to sell when I want to?*
` },
    monitor: {
      t: 'Monitoring liquidity: cash-flow term structures', d: 'classification of cash flows, term structure of expected cash flows and cumulative, liquidity generation capacity, term structure of expected liquidity, cash flow at risk',
      x: String.raw`
To say "we have 80 in liquid assets" is like saying "I have half a tank". It depends on where one is driving and where the next filling station is. **Monitoring liquidity** therefore means comparing two time profiles: *what flows in and out when*, and *what can be procured by when*.

## Classifying cash flows
Two questions: Do we know **when**? Do we know **how much**?
| | Amount certain | Amount uncertain |
|---|---|---|
| **Date certain** | fixed-rate bond coupon, repayment of a loan | floating coupon, dividend, European option |
| **Date uncertain** | callable bond, drawing a line in full | current accounts, credit cards, margin calls |
Date and amount of the first field are simply entered in the calendar. The others need models: forward curves, behavioural statistics, scenarios. A further cause of uncertainty is default: 2% of loans do not pay.

## Term structure of expected cash flows (TSECF)
For every date $t_i$ add up all expected inflows and outflows; the sum over time is the **cumulative** structure (TSECCF).
$$TSECCF(t_b)=\sum_{i\le b}\big(cf^{+}(t_i)-cf^{-}(t_i)\big)$$
!! Example
| Day | 1 | 7 | 30 | 90 | 180 |
|---|---|---|---|---|---|
| Inflows | 10 | 15 | 40 | 60 | 90 |
| Outflows | −18 | −30 | −35 | −50 | −65 |
| Net | −8 | −15 | +5 | +10 | +25 |
| Cumulative | −8 | **−23** | −18 | −8 | +17 |
After half a year all is well. Between day 7 and day 30, 23 are missing. If nothing is done, the bank does not reach the good end.
!!

## Term structure of liquidity generation capacity (TSLGC)
What can be done about it?
**Sale:** liquid bonds, or parts of a loan book. The balance sheet shrinks. **Borrowing:** repo with own bonds, unsecured lines, central bank. The balance sheet grows. **New deposits.**
*Balance sheet liquidity* (coming from selling or pledging own assets) and *collateralised or unsecured* funding differ in reliability: the unsecured disappears first.
!! Example, continued
Government bonds 20 available from day 1 (repo, haircut 2%: 19.6); corporate bonds 15, from day 5, haircut 15%: 12.75; prepared loans at central bank 10 from day 2, haircut 30%: 7.
| Day | 1 | 7 | 30 |
|---|---|---|---|
| Capacity cumulative | 19.6 | 39.35 | 39.35 |
| Need | 8 | 23 | 18 |
| **Expected liquidity** | +11.6 | +16.35 | +21.35 |
The sum of the two is the **term structure of expected liquidity (TSL)**. It must be positive at *every* date. The smallest value (11.6 here on day 1!) is the true reserve: not the 16 on the day with the greatest need.
!!
Mind: bonds in repo return on maturity; the same bond must not be counted twice; bonds received can be passed on (**term structure of available assets**, TSAA: how many pieces of *each* bond do we really have at each date?).

## Cash flow at risk
Expected values are exceeded half of the time. For uncertain flows determine a quantile:
$$cfaR_\alpha(t)=cf_\alpha(t)-\mathbb E[cf(t)]$$
For outflows: unexpectedly *high*; for inflows: unexpectedly *low*. The liquidity reserve should cover expected gaps plus these deviations.
!! Example
Withdrawals over 30 days: expected 12, standard deviation 4: 99% quantile 21.3: 9.3 additional. Undrawn lines: expected 3, 99%: 11: 8 more. If both do not occur on the same day independently: $\sqrt{9.3^2+8^2}=12.3$; in stress together: 17.3.
!!

## In daily operation
By currency and by legal entity; daily for 30 days, then weekly, then monthly; compare forecast with reality (which model errs regularly?); limits for the smallest value of TSL; for trading desks: maximum use of capacity. The report on one page has one curve: *days on the horizontal axis, liquidity on the vertical*, for the normal case and for stress.
` },
    stresst: {
      t: 'Liquidity stress testing in depth', d: 'deterministic outflow table with calculation, scenarios, five types of liquidity cost, haircuts, results over time, second-round, governance',
      x: String.raw`
Capital stress tests ask: *how large is the loss?* Liquidity stress tests ask: *on which day do we run out?* The difference is not a detail. A bank can lose a great deal and carry on for years; without cash it closes at 4 pm.

## Scenarios
Own crisis (idiosyncratic) :: Rumour, downgrade by three notches, fraud. The market works, but not for us.
Market crisis :: Funding dries up for all; haircuts rise; customers flee *to* strong banks.
Combined :: Both: the decisive test.
Currency or country :: Transfers out of subsidiaries blocked.
Slow :: Months of rising costs, no dramatic day: tests planning rather than reflexes.
Time horizons: one day (operations), 30 days (survival), 12 months (business model).

## Building the table
!! Example: combined scenario, 30 days
| Item | Balance | Outflow rate | Outflow |
|---|---|---|---|
| Insured retail | 300 | 5% | 15 |
| Uninsured retail, small firms | 120 | 15% | 18 |
| Companies, operational | 80 | 25% | 20 |
| Companies, other | 60 | 60% | 36 |
| Interbank, due | 25 | 100% | 25 |
| Undrawn lines | 90 | 15% | 13.5 |
| Downgrade: collateral | – | – | 12 |
| New lending that cannot be stopped | | | 8 |
| **Total** | | | **147.5** |
Inflows: loans due 40, of which half must be renewed for the sake of customers: 20. Net **127.5**.
Buffer: central bank 60; government bonds 50 less 5%: 47.5; covered bonds 30 less 15%: 25.5: **133**.
Remaining 5.5: passed on day 30. But the progression: 45% of outflows in the first week (66 against 60 in cash plus bonds that can be sold within two days): enough only if the sale of bonds *works operationally*.
!!

## Where do the rates come from?
History (own data are usually too calm), cases: Northern Rock 5% per day at the counters; Washington Mutual 9% in ten days; Silicon Valley Bank 25% in **one** day, 60% more announced for the next; Credit Suisse 40% of client deposits in a quarter. The new speed: uninsured, connected by social media, moved by app. Whoever still uses 10% in 30 days for uninsured company deposits is testing the past.

## Connections often forgotten
**Market and funding liquidity:** those who sell depress the price of the buffer. **Interest rate risk:** bonds have hidden losses which become visible on sale: from a liquidity problem comes a capital problem, visible to all. **Reputation:** repaying voluntarily (bonds, funds in one's own name) in order not to frighten. **Derivatives:** margin on hedges, although the loss is compensated by the gain on the (illiquid) underlying. **Intraday:** partners pay later. **Group:** money at the subsidiary is not money at the parent.

## The other approach: simulation
Instead of a fixed table, random paths: rates, spreads, behaviour, defaults with dependency; output: distribution of the smallest liquidity, *liquidity at risk*. Elegant, but the parameters of runs cannot be estimated from calm data: use alongside, not instead.
**Reverse:** Which combination uses up everything in seven days? If the answer is "20% of uninsured deposits leave and one market is closed", then this is the plan for next year.

## What happens with the result
Buffer size; limits (survival horizon ≥ 60 days in the combined test); structure of funding; *prices* (whoever causes outflows pays); input for the contingency plan. **Governance:** designed by treasury, challenged by risk, approved by the board; annually new scenarios, monthly calculation, weekly or daily in unrest. A test that is always passed has been set too mildly. And it must never happen that after failing a test one changes the assumption instead of the balance sheet.
` },
    reports: {
      t: 'Liquidity reporting', d: 'who needs what, essential reports with content, deposit tracker, survival horizon, funding matrix, regulatory reports, quality, example of one page',
      x: String.raw`
On Friday afternoon the board asks: "Are we safe over the weekend?" The bank has 400 pages of liquidity data. If nobody can answer in two sentences, there is no reporting, only data. Good reports begin from the *decision* of the reader.

## Readers and questions
| Reader | Question | Frequency |
|---|---|---|
| Treasury desk | What do I have to raise today? | intraday, daily |
| CRO, CFO | Are limits observed, what changes? | daily, weekly |
| ALCO | Does the structure fit? What does it cost? | monthly |
| Board | Are we within our appetite? What if? | quarterly, in crisis daily |
| Supervisor | Ratios, comparison | daily to monthly |

## The basic set
Daily cash position :: Opening, expected in and out, forecast for the evening, actual yesterday: *deviation explained*.
Cash-flow gap :: By maturity bands; contractual and behavioural.
Deposit tracker :: Change by day, 5 days, 30 days; by segment; insured and uninsured; ten largest movements with names.
Wholesale maturity profile :: What must be renewed, when, from whom?
Funding concentration :: Top ten lenders, instruments, currencies.
Liquidity buffer :: Composition, haircuts, *location*, encumbered or free, tested?
Survival horizon :: Buffer against stress outflow per day.
LCR, NSFR :: With drivers of the change.
Early warning indicators :: Traffic lights.
Funding costs :: Own spread, compared to peers.
Contingent obligations :: Lines, downgrade clauses, margin.
Intraday :: Maximum usage, late payments.

## One page
!! Example: report to the board in seven lines
1. **Status: amber.** 2. Survival in the combined stress 47 days (limit 45, previous month 58). 3. Reason: two companies withdrew 160; term of new funding shortened from 95 to 70 days. 4. LCR 124% (internal limit 115). 5. Buffer 890, of which 610 cash and central bank; 60 cannot be used within 24 hours. 6. Measures taken: 250 for 18 months, cost +12 basis points. 7. **Decision requested:** reduce the limit for undrawn company lines by 10%.
Whoever reads only this knows more than after 40 pages of tables.
!!

## From data to figure
The data come from a dozen systems: loans, deposits, trading, collateral, payments. Typical faults: collateral counted twice; closing dates of different days; undrawn lines missing; subsidiaries in another time zone; manual spreadsheets. BCBS 239 requires: complete, accurate, timely *also in crisis*: test: can the buffer by currency and location be produced within three hours on a Sunday?
**Reconciliation** with accounting monthly; definitions written down ("deposit", "available"); one owner per figure.

## Presentation
Show *development* rather than status; always place the limit beside the figure; deviations from plan with cause; the same order each month; no averages that hide the worst day. "LCR on average 130%, lowest day 109%".
!! Example: what an average hides
Month-end values 131, 128, 130. Daily: every quarter-end +12 points through short-term deposits, in between down to 108. The board sees 130 and is reassured. Rule: show maximum, minimum, average, end.
!!

## Regulatory reports
In the USA FR 2052a (daily, by product and maturity, for the largest banks); in the EU LCR, NSFR and additional monitoring metrics (maturity ladder, concentration, prices, renewal); intraday reports monthly; disclosure of LCR quarterly as an average of daily values. In a crisis supervisors ask for several additional reports a day: whoever has automated the normal ones has staff for these.
**A thought to conclude:** the most important report is the one that arrives unasked: someone at a branch calls because three good customers have asked the same strange question. Make sure that this call goes somewhere.
` },
    dealerfail: {
      t: 'How a dealer bank fails', d: 'business lines of a dealer bank, five channels of the run with figures, sequence of weeks, policy answers, resolution',
      x: String.raw`
An ordinary bank fails when savers queue at the door. A **dealer bank** (large securities and derivatives house) has hardly any savers. It fails when professionals who wish to be polite send their business elsewhere, one after another, until the clearing bank declines on Monday morning. Darrell Duffie described this mechanism after 2008. Those who know it recognise the steps.

## What does such a bank do?
Securities trading and underwriting :: Holds stocks of securities, financed by repo.
OTC derivatives :: Counterparty for thousands of contracts: with positive and negative values and collateral.
Prime brokerage :: Accounts, loans, securities lending for hedge funds.
Asset management :: Funds, also money market funds, partly with implicit support.
Off-balance-sheet vehicles :: With credit and liquidity lines.
Leverage formerly 25 to 35 times; a large part of the funding overnight. A capital loss of 3 to 4% of the assets is enough. But long before that liquidity runs out.

## Five exits
!! Example: a dealer bank with 600 in assets
Capital 25; bonds 75; repo 250 (150 overnight); prime brokerage balances 120; derivatives collateral received 60; other 70. Free liquidity **45**.
**1 Repo.** Lenders of 150 overnight: a quarter does not renew: −37.5. Haircut on the rest from 3 to 8%: −5.6.
**2 Prime brokerage.** Hedge funds move 30% of their balances: −36. This money had financed *other* clients' positions, which continue to exist: the bank must finance them itself.
**3 Derivatives.** Customers reduce exposure: they take new contracts in which they are *paid* cash at the beginning, or have contracts transferred to another bank (*novation*). Downgrade: additional collateral 8.
**4 Reputation.** The bank buys back own bonds and supports its fund so as not to show weakness: −10.
**5 Clearing bank.** Withdraws the intraday credit and holds back balances as security: −15.
Sum $37.5+5.6+36+8+10+15=112$ against 45. Duration: three to five days. The capital is still positive in the accounts.
!!

## Why is each step rational?
A repo lender earns 0.1% more, and in the event of failure has to sell bonds it does not want. The hedge fund manager loses nothing by moving; if he stays and the balances are frozen (as with Lehman in London), he loses his fund. The derivatives client asks: "will I receive my money in ten years?" So everybody leaves at the *first* doubt; nobody needs to believe in the failure; it suffices to believe that *others* are leaving.
**And the bank itself?** It could say "no" to novations: this confirms the rumour. It could sell assets: this shows losses. Each defence is a signal.

## Two chronicles
Bear Stearns, March 2008 :: Liquidity 18 billion on Monday, 2 billion on Thursday evening; on Sunday sold for 2 (later 10) dollars per share after 170 a year before.
Lehman, September 2008 :: 6 days between the last quarterly figures and insolvency; 900,000 derivatives contracts; some client balances frozen for years.

## What has been changed since
| Channel | Answer |
|---|---|
| Repo | LCR, reform of tri-party repo (less intraday credit), clearing |
| Prime brokerage | separation of client money, limits on reuse |
| Derivatives | clearing houses, two-way margin, **stay** of 48 hours on termination rights |
| Capital | leverage ratio, surcharges for large banks, TLAC |
| Failure | orderly resolution, bail-in, living wills |
| Lender of last resort | access for dealers in March 2008 and 2020 |
Still open: money market funds; clearing houses as new concentration points; non-banks (hedge funds, trading firms) that have taken over part of the business without the rules.

## Lessons for risk managers
Watch not only your own ratio but your *clients' behaviour*: requests for novation, transfers of free balances, shorter terms. Diversify clearing banks. Assume that all five channels open at once. And: whoever finances long positions with overnight money has granted other people the right to decide the date of his own end.
` },
    ewi: {
      t: 'Early warning indicators in depth', d: 'why early, qualities of a good indicator, list with thresholds, from signal to action, false alarms, supervisory guidance, case',
      x: String.raw`
A liquidity crisis has a peculiar timetable: for months nothing happens, then within days everything. In the quiet phase remedies are cheap (borrow for longer, sell something), in the loud one they are expensive or impossible. **Early warning indicators (EWI)** are intended to extend the quiet phase in which one can still act.

## What makes an indicator good?
1. **Forward-looking:** moves before the problem, not together with it. 2. **Relevant** for *this* bank's business: a deposit bank watches different things from a dealer. 3. **Measurable** quickly and without argument. 4. **With threshold** and direction. 5. **Connected with an action** and a person. 6. **Few enough** to be read: 15 good ones rather than 80.
A useful grouping is by *measure* (what do we watch?), *escalation* (from what value do we tell whom?), and *monitoring* (how often?).

## A set to begin with
| Indicator | Green | Amber | Red | What does it tell? |
|---|---|---|---|---|
| Deposit outflow, 5 days | < 1% | 1 to 3% | > 3% | confidence |
| Share of uninsured deposits | < 35% | to 50% | > 50% | speed of a run |
| Ten largest depositors | < 8% | to 15% | > 15% | concentration |
| Average term of new funding | > 90 days | to 45 | < 45 | lenders become cautious |
| Spread of own bonds over peers | < 20 bp | to 60 | > 60 | market's opinion |
| LCR, internal survival horizon | > 120% | to 105% | < 105% | buffer |
| Intraday peak usage | < 50% | to 75% | > 75% | payments |
| Share price against peers, 1 month | > −5% | to −15% | < −15% | rumours |
| Requests for early repayment of bonds | none | some | many | direct sign |
| Use of central bank facility | none | test | need | |
Some signs cannot be counted: a partner reduces its limit; a counterparty asks for collateral it never required before; a journalist calls. Whoever hears of it must know whom to tell.

## From signal to action
!! Example
On Tuesday two indicators go amber: large-customer deposits −2.1% in five days; average term of new funding falls from 100 to 60 days.
*Within an hour:* treasury informs the CRO. *Same day:* cause? One company has paid for a takeover (harmless); two banks have shortened limits "for technical reasons" (not harmless). *Decision:* raise 200 million for one year although it costs 15 basis points more (300,000 a year); postpone the purchase of illiquid bonds; daily instead of weekly report.
Three weeks later the market is closed to all. The 300,000 were the premium of an insurance that paid.
!!

## False alarms and missed ones
A threshold that is too sensitive makes people deaf, one that is too tolerant blind. Test with the past: would the indicator have warned in 2008, 2020, 2023? How often would it have warned for nothing? *Combinations* are more reliable than single signs: "two amber from different groups" as a trigger.
**Beware of comfortable indicators:** stock figures (buffer today) say little; *changes* and *terms* say more. Averages at month-end are embellished: ask for daily values.

## What supervisors want
Principles of the Basel Committee: indicators for negative trends in liquidity positions and potential needs; internal and market-based; integration with stress tests and contingency plan; reports to management. The same thresholds that turn an indicator red should *activate a stage of the contingency plan*: otherwise there are two systems that know nothing of each other.

**Case: a warning that nobody counted.** At Silicon Valley Bank deposits had been falling since spring 2022, own stress tests failed several times, and the time of survival was below the target. The assumptions were then changed. Indicators worked; the reaction to them did not.
` },
    reserve: {
      t: 'Estimating liquidity needs and managing reserves', d: 'four methods with full examples, legal reserves and averaging, clearing drafts, factors in choosing sources, central bank balances',
      x: String.raw`
Each morning the treasurer has the same question: *Will we have too much or too little tonight?* Too little is expensive or fatal; too much earns nothing. The art lies in estimating, since customers do not announce when they will come.

## Method 1: sources and uses of funds
Liquidity comes when deposits rise or loans are repaid; it goes when loans rise or deposits fall. So forecast both for each week.
**Trend + season + cycle:** e.g. deposits grow 6% a year (trend), are 2% lower every December (season), and are 1% above their usual path this year (cycle).
!! Example
| Week | Δ loans | Δ deposits | Δ required reserves | Surplus/deficit |
|---|---|---|---|---|
| 1 | +12 | +5 | +0.05 | −7.05 |
| 2 | +4 | −9 | −0.09 | −12.91 |
| 3 | −3 | +10 | +0.10 | +12.90 |
| 4 | +2 | +6 | +0.06 | +3.94 |
The month as a whole: −3.1: harmless. But at the end of week 2 the cumulative gap is **−20.0**. Needed: 20 for about two weeks, not a loan for a year. *The low point counts, not the end.*
!!

## Method 2: structure of funds
Divide deposits by how likely they are to leave (hot, vulnerable, stable), and keep a corresponding share in liquid form. Add 100% of the *possible* loan demand: a good customer must never be refused, as they bring deposits and other business for years (**customer relationship doctrine**). Then calculate several cases with probabilities.

## Method 3: indicators
Ratios compared with similar banks and with one's own past:
Cash position :: (Cash + balances with banks) ÷ assets.
Liquid securities :: Government bonds ÷ assets.
Net federal funds position :: (Lent − borrowed overnight) ÷ assets.
Capacity ratio :: Loans and leases ÷ assets: *higher = less liquid*.
Pledged securities ratio :: Pledged ÷ all securities: higher = less available.
Hot money ratio :: Short-term assets ÷ volatile liabilities.
Core deposit ratio :: Small deposits ÷ assets.
Unused commitments ÷ assets, deposit brokerage index.

## Method 4: the market's signals
No calculation knows everything. Whether the bank is liquid *enough* is judged by others: Do depositors remain? Is the share price stable? Do we pay more than peers for the same term? Must we sell at a loss? Can we meet all loan requests? How often do we borrow from the central bank? If several answers are bad, the calculation was wrong.

## Legal reserves
Central banks can demand that a share of deposits be held with them. The rule usually applies to the **average** over a period.
!! Example: the freedom of the average
Requirement: average of 30 million over 14 days = 420 million "euro-days". After ten days the bank has held 26 on average: 260. For the remaining four days it needs $\frac{160}{4}=40$ a day. If the treasurer expects rates to rise next week, it would have been better to hold more at the beginning and less now. Averaging is a small option on the overnight rate.
!!
In the USA the requirement has been zero since 2020; banks hold reserves voluntarily, because central banks pay interest on them and because they are the best liquid asset. In the euro area 1%.
**Clearing:** cheques and transfers move reserves between banks. A large customer transferring 50 million at 4 pm can turn a calm day upside down: so agree on advance notice.

## If money is missing: which source?
Consider five things: **How soon** is it needed? **How long?** **Is the market accessible** to us at all? **What does it cost, and with what certainty?** **What are the rules?** For one night: interbank or repo; for two weeks: certificates or term repo; for ever: more deposits or fewer loans. The classic mistake is to cover a *lasting* need with overnight money, because it is cheapest today.
**If there is too much:** lend overnight, buy short bonds, repay debt. Surpluses too must be managed quickly: 100 million at 3% for one weekend are worth 25,000.
` },
    intraday: {
      t: 'Intraday liquidity in depth', d: 'payment systems, sources and uses, measures, a day in figures, limits, tactics and gridlock, governance',
      x: String.raw`
In the evening the bank's account is balanced. But at noon it was 3 billion short. **Intraday liquidity** is money needed for hours. It does not appear on any balance sheet, was free for decades, and is therefore often overlooked. Yet some dealer banks failed at exactly this point: their clearing bank refused credit during the day.

## Why is it needed at all?
Large payments today run through **real-time gross settlement (RTGS)**: each payment is final and settled individually, immediately, from the balance at the central bank. This eliminates the risk that a bank fails before the evening's netting. The price: one must have the money *at the moment* of payment. Banks turn over their reserves many times a day; payments worth a year's national product pass through within a week or two.

## Uses and sources
| Uses | Sources |
|---|---|
| Own and customers' payments | balance at the start |
| Settlement of securities | incoming payments |
| Currency settlement (CLS): fixed times | central bank intraday credit against collateral |
| Margin for clearing houses: within an hour | credit lines with other banks |
| Correspondent customers who draw on us | overnight borrowing |
Incoming payments are the largest and most uncertain source: they depend on the *others* paying on time.

## Measures
Maximum usage :: Largest net negative position of the day.
Usage ratio :: Maximum usage ÷ available credit.
Time-specific obligations :: Payments with a deadline; missing one means default towards the system.
Payment throughput :: Share of payments sent by 10, 12, 2 pm.
Client usage :: How much do correspondent customers draw?
!! Example: one day
Balance at the start 20, central bank line 60.
| Time | Out | In | Position |
|---|---|---|---|
| 9:00 | 25 | 10 | 5 |
| 11:00 | 48 | 15 | −28 |
| 13:00 | 30 | 22 | −36 |
| 15:00 | 12 | 40 | −8 |
| 17:00 | 10 | 46 | 28 |
Maximum usage 36 at 13:00: 60% of the line. Total outgoing 125: more than six times the opening balance has passed through the account. The bank is *on balance* rich (28 in the evening) and at noon dependent.
Stress: the largest partner (payment of 22 at 13:00) is late: −58: 97% of the line. One more surprise and payments stop.
!!

## Tactics, honest and less honest
**Throttling:** queue payments, let urgent ones go first, wait for money coming in. Sensible in moderation. If everybody waits for the others, nobody pays: **gridlock**. Systems counter this with rules ("50% by noon"), with fees by time, and with algorithms that settle mutual payments simultaneously.
Free riding harms reputation: partners recognise who always pays last.
**In stress:** partners delay payments *to us*, clearing banks shorten lines, more collateral is demanded, customers withdraw more quickly. All four at the same time.

## Setting limits
For each counterparty and customer: line, warning level at 75%, person authorised to exceed. *Total* over all systems and currencies. Collateral positioned *before* the need: pledging takes hours, sometimes a day.
**Price it:** whoever causes peaks (certain customers, trading desk) should bear the cost, otherwise nobody shifts payments to the afternoon.

## Governance
Senior management must know: Which systems, which roles (direct member, customer of a member, provider for others)? Clear responsibility between treasury, operations, credit, risk. Monitoring in **real time**: a report on the next day is history. Regular tests with failure of the system, of the largest payer, of a currency. Supervisors ask for monthly data: maximum use, available sources, total payments, time-specific obligations.
**Digital change:** instant payments around the clock, also at weekends, when money markets are closed: buffers must be there on Friday evening for two days.
` },
    cfp: {
      t: 'Writing a contingency funding plan', d: 'purpose, stages, team, menu of measures with figures, communication, operational preparation, testing, mistakes, connection with recovery plan',
      x: String.raw`
A fire brigade that starts looking for the hose when it burns is useless. A **contingency funding plan (CFP)** is the hose: written in calm times, for the days when nobody can think clearly. It answers four questions: *When does it apply? Who decides? What do we do, in what order? What do we say?*

## 1. When? Stages and triggers
| Stage | Situation | Triggers | Character |
|---|---|---|---|
| 1 Attention | tension, own bank or market | two amber indicators | daily monitoring, quiet precautions |
| 2 Stress | outflows, dearer funding | one red, or survival below 30 days | crisis team, measures without signal |
| 3 Severe | access to markets lost | below 10 days, or run | all measures, supervisor constantly |
Triggers *recommend* a stage; a person decides: also upwards without a trigger, if intuition warns. Going back needs a decision too.

## 2. Who? The team
Treasurer (leads operationally), CEO or CFO (decides), CRO, operations (are payments still working?), legal, communication, heads of business, technology. Substitutes for each. Telephone list on paper. Fixed meeting times in a crisis (8:00, 13:00, 18:00), a log, one single version of the figures.

## 3. What? The menu
For every measure four things must be known *beforehand*: how much, how fast, at what cost, with what signal; and: has it ever been tried?
!! Example: a menu in order
Need according to stress scenario: 95 in ten days.
| Measure | Amount | Days | Cost | Signal | Cumulative |
|---|---|---|---|---|---|
| Stop buying securities | 8 | 0 | none | none | 8 |
| Repo with government bonds | 35 | 1 | low | none | 43 |
| Pledged loans to central bank | 30 | 1 (prepared) | medium | some | 73 |
| Repo with corporate bonds, haircut 15% | 14 | 2 | medium | little | 87 |
| Reduce lines of dealers, trading book | 10 | 5 | medium | visible | 97 |
| Securitise mortgages | 40 | **60** | high | – | too late |
| Sell subsidiary | 50 | **120** | high | strong | too late |
97 against 95: just enough, *without* any reserve. Consequence for today: prepare another 25 of loans for pledging. The most valuable result of the plan is this list of homework.
!!
**Do not count on:** uncommitted lines; the parent company in the same trouble; markets that are closed when everybody sells; the same bond in two measures.
Repayment is part of it too: *calling* an own bond early costs liquidity, *not* calling it when expected costs reputation.

## 4. What do we say?
Prepared texts for customers, staff, press, investors, supervisor, rating agencies. Rule: quick, true, the same to all. Staff at the counter are the most important voice: "I don't know anything" is the most dangerous sentence. A denial ("we have no problem") awakens suspicion; figures calm ("available today: 120; due in the next 30 days: 60"). Watch social media: in 2023 a rumour needed hours, not weeks.

## Preparation
Legal: agreements with the central bank signed, collateral *delivered*, limits set. Technical: can we post 5,000 individual loans as collateral in one day? Is the data on them complete? Geographical: money in a subsidiary abroad may be locked by its supervisor.

## Testing
Table-top exercise (discuss a scenario for three hours), simulation with surprise messages, *real* small transactions: draw on each line once a year, sell part of the buffer, borrow a test amount from the central bank. What did not work goes on the list.
!! What tests typically reveal
The person with the signature is on holiday; the password for the central bank portal has expired; the collateral list contains bonds that have already been pledged; the press office learned nothing.
!!

## Neighbouring plans
The **recovery plan** goes further (capital, sale of business areas), the **resolution plan** is that of the authorities if it fails. Indicators and stages should fit together: liquidity stage 3 = activation of recovery.
Main mistakes: too general ("we will raise funds"), figures from last year, not known to the board, written for the supervisor instead of for the night in question.
` },
    repo: {
      t: 'Repurchase agreements in depth', d: 'both sides, uses, prices, general and special, haircuts, tri-party, crisis behaviour, repo to maturity, central banks',
      x: String.raw`
A pension fund has cash for a week and wants no risk. A bank has bonds and needs money for a week. The bank sells the bonds to the fund and undertakes in the same contract to buy them back in a week for a little more. That is a **repurchase agreement (repo)**. From the fund's point of view it is a **reverse repo**. Legally a sale (ownership passes), economically a secured loan: if the bank fails, the fund simply keeps the bonds.
$$P_{\text{back}}=P_0\left(1+\frac{r\,d}{360}\right)$$

## Three users, three reasons
**Those with cash** (money market funds, companies): short, secured, better than an uninsured deposit of 200 million. They accept any good collateral.
**Those with bonds** (dealers, hedge funds): finance their holdings.
!! Example: how one finances a bond
Purchase of 100 million at par; repo with haircut 3%: 97 million borrowed, 3 million own money. Coupon 4.5%, repo rate 4.0%. Income per year $4.5-0.04\cdot97=0.62$ million on 3 million: 20.7%. If the bond falls by 1%: −1 million: a third of the capital lost. A **repo is the quiet engine of leverage** in the financial system.
!!
**Those who need a particular bond** (short sellers, dealers after a sale): borrow it by reverse repo.

## Two kinds of rates
General collateral (GC) :: "Any government bond will do." The rate is close to the overnight rate.
Special :: "I need exactly *this* bond." The owner of a sought-after bond lends it and receives cash at a *lower* rate, invests it at the GC rate, and earns the difference: the **special spread**.
!! Example: what is a sought-after bond worth?
GC 4.2%, special rate 2.7% on the newest 10-year bond, expected to last 60 days. Advantage $100\cdot0.015\cdot\frac{60}{360}=0.25$ per 100. That is how much dearer the newest bond may be than an older twin without creating an arbitrage. Afterwards the advantage disappears: whoever buys the newest and sells the older bond pays for the liquidity.
!!
Specialness is highest shortly before the next auction. The rate can even become negative; if the bond is not delivered (*fail*), a penalty applies.

## Protection in the contract
**Haircut (margin):** the loan is smaller than the value of the collateral. Government bonds 1 to 3%, corporate bonds 5 to 10%, shares 8 to 20%, structured products formerly 5%, in 2008 45% and more.
**Variation margin:** daily revaluation. **Substitution**, **rights on default** (exempt from the automatic stay). Legal basis: GMRA. Danger: wrong-way collateral (bonds of the borrower's own country or industry).

## Three market forms
Bilateral :: Direct between two parties, also for special bonds.
Tri-party :: A custodian bank chooses, values, exchanges collateral according to a list: for large GC amounts.
Cleared :: Through a clearing house, *netting* saves balance sheet; compulsory in the USA for most government bond repos in future.

## Why repo can run
Cash lenders do not want to own bonds and sell them in a storm. At the first doubt about the *borrower* they simply do not renew, however good the collateral. In 2007/08 the entire market for structured collateral shrank by raising haircuts: from 5 to 20%: the borrower must find 15% of its balance sheet within days.
Bear Stearns :: Lost its overnight repo within four days.
Lehman :: Moved 50 billion off the balance sheet for quarter-ends, calling repos "sales" (*Repo 105*).
MF Global (2011) :: Financed European government bonds until their maturity by repo: accounting treated it as sold, no risk visible; but margin calls came, and the liquidity ended the firm.
**The basis trade today:** hedge funds buy government bonds, financed by repo at tiny haircuts, and sell futures: volume over 1,000 billion dollars. In March 2020 its unwinding required the intervention of the Fed.

## Central banks as the largest user
Monetary policy operates by repo: lend against collateral to raise reserves; reverse repo to absorb them (floor for rates). Standing facilities prevent jumps such as in September 2019, when tax payments and a bond settlement coincided and the overnight rate rose from 2 to 10%.
` },
    dollar: {
      t: 'Dollar funding and covered parity', d: 'why banks outside the US need dollars, funding gap measure, crisis, swap lines step by step, basis and its causes, arbitrage calculation, policy',
      x: String.raw`
Half of world trade is invoiced in dollars; aircraft, oil and ships are paid for in dollars; and banks in Frankfurt, Tokyo and Zurich lend dollars. But their savers bring them euros, yen and francs. Where do the dollars come from? And what happens when nobody lends any?

## Measuring the gap
Look at the balance sheet *by currency*, and separate by customer:
$$\text{dollar gap}=\text{dollar claims on non-banks}-\text{dollar liabilities to non-banks}$$
A positive gap must be financed by banks, central banks, or **currency swaps** (exchange euros for dollars now, and back later).
!! Example: a European bank
Dollar assets 300 (loans and bonds, on average 5 years). Dollar deposits of customers 110. Gap 190: borrowed from banks 70 (2 months), from money market funds by commercial paper 50 (1 month), by swaps 70 (3 months).
*Accounting shows nothing unusual*: assets = liabilities in total and in each currency. But 190 must be renewed about five times a year. If only a fifth of the lenders refuse, 38 are missing, and the assets cannot be sold in a crisis.
!!
Before 2007 this gap for European banks together amounted to about 1,000 to 1,200 billion dollars, and up to several times that if one takes the different maturities into account.

## The crisis of 2007 to 2009
Doubts about structured bonds → banks hoard → interbank market dries up → money funds suffer a run after Lehman and buy no more paper of European banks → everybody turns to swaps → dollars there cost 2 to 4 percentage points more than the official rate. Selling assets was impossible, as nobody bought.

## Swap lines of the central banks
1. The ECB gives euros to the Fed at today's rate and receives dollars. 2. It lends them to its banks against collateral, by auction. 3. The banks repay with interest; the ECB returns the dollars at the *same* rate and pays the interest to the Fed.
Who bears what? The credit risk of the banks: the ECB. Exchange rate risk: nobody. The Fed's risk: practically nil. Advantage for the USA: less forced selling of American assets. At the peak in December 2008 about 580 billion; in March 2020 450 billion. The mere *existence* of the lines calms: since 2013 permanent among six central banks. Countries without a line (many emerging markets) hold reserves instead.

## Covered interest parity: the textbook and the world
Two ways to have dollars for three months: borrow them directly, or borrow euros and swap. Without friction both cost the same.
$$F^*=S\cdot\frac{1+r_{USD}\,t}{1+r_{EUR}\,t}$$
The **cross-currency basis** $b$ is the deviation, expressed as a surcharge on the euro rate: a *negative* basis means that whoever wants dollars pays more by the detour.
!! Example: calculating the basis
$S=1.1000$; three-month rates USD 4.40%, EUR 2.40%. Fair forward $1.1000\cdot\frac{1.0110}{1.0060}=1.10547$. Actual 1.10640.
Dollars via swap: borrow 1 euro at 2.40% → 1.1000 dollars; repay 1.0060 euros, which cost $1.0060\cdot1.10640=1.11304$ dollars: rate $\left(\frac{1.11304}{1.1000}-1\right)\cdot4=4.74\%$. Directly 4.40%. Basis about **−34 basis points**.
!!

## Why does no one take the money?
**Demand:** institutional investors hedge dollar investments, banks finance dollar loans, companies issue in euros and swap to dollars. This need is fairly constant and insensitive to price.
**Supply:** an arbitrageur borrows dollars, lends them by swap. Risk minimal, but the *balance sheet* expands: with a leverage ratio of 3 to 5% and required return of 10% this costs 30 to 50 basis points. Only those with spare balance sheet offer it. On reporting dates, balance sheets are kept small: the basis jumps at year-ends.
So the deviation is not an unexploited chance but the **price of balance sheet space**. Rule of thumb: basis ≈ −(leverage requirement × required return) when demand is high.

## Consequences
Hedging costs of a European investor in American bonds = interest differential + basis: 2.0% + 0.34%: at a yield of 4.5% only 2.2% remain. The basis is a barometer: widening = scarcity of dollars. For banks: monitor liquidity separately for each important currency, extend dollar funding, limit dependence on swaps, use dollar deposits or a US branch, include dollars in the contingency plan.
` },
    deposit: {
      t: 'Deposits and nondeposit funding in depth', d: 'types, stability, deposit franchise value, pricing methods step by step, promotions, large funding instruments, cost comparison, mix',
      x: String.raw`
For a customer a deposit is money; for a bank it is raw material. It costs not only interest but branches, cards, employees and insurance; and it is stable or fleeting depending on *whose* it is. Understanding deposits means knowing three things: **what do they cost, how long do they stay, what do they bring along?**

## The franchise
Many customers do not react, or react slowly, when market rates rise. A bank pays 1% on savings while the market pays 4%: the difference is the value of convenience, and of trust.
$$\text{value of a deposit}\approx\sum_t\frac{D_t\,(r_{\text{market}}-r_{\text{paid}}-c)}{(1+r)^t}$$
$c$ handling costs, $D_t$ balance remaining at time $t$.
!! Example
100 million of savings; market 4%, paid 1.2%, costs 1.3%: margin 1.5%. 15% leave each year; discount rate 4%: value $\frac{1.5}{0.15+0.04}=7.9$ million. With market rates of 1% (paid 0.1%, costs the same) the margin is −0.4%: **negative**. The franchise is worth much with high rates and nothing with low ones; it therefore protects the bank against rising rates (like a fixed-rate liability), but only if the customers *stay*.
!!
**Deposit beta** in a rise is low at first, then higher (customers wake up): model it asymmetrically and with delay.

## Pricing
**Cost-plus.** Fee = operating cost + overhead + planned profit. Easy, looks inwards, ignores competitors.
**Marginal cost.** Ask for each possible increase: *how much more do we pay in total, for how much new money?* Existing customers receive the higher rate as well: therefore marginal cost rises much more quickly than the offered rate. Continue as long as the last euro costs less than it earns.
!! Example: the hidden price of a promotion
Savings 500 at 1.5%. A campaign offers 2.5%; it brings 100 new. *Apparent* cost 2.5%. True: before 7.5, afterwards $600\cdot0.025=15.0$: 7.5 more for 100: **7.5%**. If the offer applies only to new customers: 2.5% plus 40 of old customers who open a "new" account: $(140\cdot0.025-40\cdot0.015)=2.9$ for 100: 2.9%. That is why banks separate products (online account with another name), and why loyal customers often earn the least.
!!
**Conditional pricing:** interest and fees depend on balance, number of transactions, term. **Upscale** (few wealthy customers) or mass market? **Relationship pricing:** whoever has a mortgage, card and salary account pays less, and stays longer.

## What customers actually look at
For current accounts: location, app, recommendations, availability, fees; interest is far down the list. For savings: familiarity, then rate. For companies: financial strength of the bank, service, access to credit.

## Money outside deposits
If loans grow faster than deposits, large amounts are purchased. Advantage: any amount, any term, within hours. Disadvantage: price-sensitive and flighty.
Interbank overnight :: Unsecured; for smoothing.
Repo :: Secured; larger, cheaper.
Certificates of deposit (large) :: Tradable; fixed or floating.
Commercial paper :: Often through a holding company.
Central bank :: For emergencies and season.
Covered bonds :: Secured by mortgages *that remain on the balance sheet*: cheap, long, stable even in 2008.
Bonds, subordinated debt :: Long; also as regulatory capital.
!! Example: comparing sources honestly
| | Overnight | CD 6 months | Bond 3 years |
|---|---|---|---|
| Interest | 4.00% | 4.20% | 4.60% |
| Other costs | 0.02% | 0.10% | 0.15% |
| Must be replaced by buffer | 25% | 5% | 0% |
| Effective | $\frac{4.02}{0.75}=5.4\%$ | $\frac{4.30}{0.95}=4.5\%$ | 4.75% |
The cheapest source becomes the dearest as soon as one takes into account that a quarter of it has to be kept in liquid form. (Interest on the buffer reduces the effect but does not remove it.)
!!

## The mixture
No more than x% from one source, one country, one lender, one maturity month. Core deposits first. Market presence even when not needed. In good times lengthen terms: the dearest money is that raised on the day on which everybody needs it.
**Overdrafts and basic services:** fees of 35 dollars for 20 dollars of overdraft correspond to an annual rate in the thousands of per cent: legally disputed, socially questionable, and for some banks an uncomfortably large share of income.
` },
    invest: {
      t: 'The bank\'s investment portfolio', d: 'purposes, instruments, factors of choice with calculation, maturity strategies compared, duration as tool, accounting categories',
      x: String.raw`
A quarter of an average bank's balance sheet consists of securities. Why does a *lender* hold bonds? Because a loan cannot be sold on Tuesday afternoon. The portfolio fulfils several tasks at once, and they contradict one another.
| Task | Demands |
|---|---|
| Liquidity reserve | short, first-class, unpledged |
| Income when loan demand is weak | long, higher yield |
| Balancing interest rate risk of the loans | the opposite term |
| Diversification of credit risk | other regions, issuers |
| Collateral for public deposits, repo, derivatives | eligible |
| Tax planning | losses and gains at the right time |
| Flexibility for capital ratios | low risk weights |

## The shelf
**Money market:** treasury bills, repo, certificates, commercial paper, bankers' acceptances. **Capital market:** government bonds, agency bonds, municipal bonds (partly tax-exempt), corporate bonds, MBS, ABS, structured notes. New ones are always tempting: whoever buys must be able to value it *without* the seller.

## Factors of choice, in figures
**Expected return:** yield to maturity if held; **holding period yield** if sold earlier.
!! Example: selling early
Bond, 5 years, coupon 4%, bought at par. After two years sold at a yield of 3.2%: price $\frac{4}{1.032}+\frac{4}{1.032^2}+\frac{104}{1.032^3}=102.25$. Holding period yield: $100=\frac{4}{1+h}+\frac{106.25}{(1+h)^2}$: $h=5.1\%$. If the yield had risen to 5%: price 97.28, $h=2.7\%$.
!!
**Tax:** compare after tax. A municipal bond with 3.1% tax-free against a corporate bond with 4.0% at 25% tax: 3.0%. The former is better by a hair.
**Interest rate risk** (duration), **credit risk** (rating; own analysis!), **business risk** of the region (do not hold only bonds of the town in which all customers live), **liquidity** (can it be sold within a day without a discount?), **call risk** (is repaid exactly when rates have fallen), **prepayment risk** (MBS: *extension* when rates rise), **inflation**, **pledging** (what is pledged no longer counts as a reserve).

## Which terms? Five strategies
!! Example: the same 100 under two scenarios
| Strategy | Distribution | Duration | Income | Rates +2% | Rates −2% |
|---|---|---|---|---|---|
| Ladder | 10 in each of years 1 to 10 | 4.9 | 3.5 | −8.9 | +10.3 |
| Front-end | all under 2 years | 1.0 | 3.0 | −1.9 | +2.0 |
| Back-end | 8 to 10 years | 7.7 | 3.9 | −13.6 | +16.4 |
| Barbell | 50 short, 50 long | 4.5 | 3.5 | −8.0 | +9.6 |
| Expectations | by forecast | varies | | ? | ? |
The figures are approximate. The ladder is no compromise out of laziness: it supplies a tenth of the portfolio as cash each year, requires no forecast, and earns the average of all rates over time.
!!
**Riding the curve:** if the curve is steep, buy longer bonds than needed and sell them as they come closer to maturity.

## Duration as a tool
If loans are short (duration 1.5) and deposits long in behaviour (3), bonds with a long duration *reduce* the risk of the bank as a whole: judge the portfolio never on its own, always together with the balance sheet. The reverse mistake is more common: in 2020 and 2021 banks bought ten-year bonds with 1.5%, financed by deposits which they *believed* to be stable.

## Accounting creates temptations
Held to maturity :: At cost: losses invisible, but selling a part destroys the category for all.
Available for sale :: At market value in equity.
Trading :: In profit.
At the end of 2022 American banks had unrealised losses of about 620 billion dollars, half of them in the first category: legally correct, economically real. Ask for every bank: *what would equity be if everything were valued at market prices?*
**Governance:** written policy (permitted instruments, limits by term, rating, issuer), separation of trading and settlement, analysis before purchase, report on market value. Gains taken by selling the good bonds while keeping the bad (**gains trading**) embellish today's profit and weaken tomorrow's income.
` },
    price: {
      t: 'Liquidity transfer pricing in depth', d: 'the internal market for money, comparison of three methods with the same loan, behavioural terms, buffer costs distributed, trading desks, governance and politics',
      x: String.raw`
Suppose the canteen were free: everyone would take three meals and leave two. Before 2008 liquidity was free inside many banks. Traders bought long, hard-to-sell bonds, paid the overnight rate internally, showed a profit of 1%, and received their bonus. The bank as a whole carried an enormous financing risk that appeared in *nobody's* result. **Liquidity transfer pricing (LTP)** puts a price tag on the meal.

## The internal market
The treasury "buys" money from those who collect it (deposits) and "sells" it to those who use it (loans, trading). The price has two components: a **base rate** for the interest rate term (swap curve), and a **liquidity premium** for how long the money is tied up. A floating-rate loan over ten years has no interest rate risk but a great liquidity risk: only the second component makes this visible.

## The same business, three methods
!! Example
Five-year floating-rate loan with a margin of 1.3% over the reference rate; expected loss 0.3%, costs 0.4%. The bank's own funding spreads: 3 months 0.1%, 1 year 0.3%, 5 years 1.1%; average over all its debt 0.5%.
| Method | Charged | Result | Judgement |
|---|---|---|---|
| Zero cost | 0 | +0.60% | "excellent" |
| Average cost | 0.5% | +0.10% | "acceptable" |
| **Matched maturity, marginal** | 1.1% | **−0.50%** | rejected, or a higher margin |
The same loan, the same customer. Only the third method shows what the bank would have to pay *today* for money over the same term.
!!
The average has a second fault: it follows slowly. In spring 2008 the average was still 0.2% when new five-year money already cost 1.5%: the bank went on lending too cheaply for a year.

## Terms: contract or behaviour?
A current account may be withdrawn tomorrow, but experience shows that 80% is still there after five years. A mortgage runs for 25 years, but is repaid after 9 on average. Use statistical life in normal times, *plus* caution for stress.
!! Example: crediting a deposit
Current account balance 100: 20 volatile (overnight), 80 stable with an average life of 4 years. Credit: $0.2\cdot0+0.8\cdot0.9\%=0.72\%$ in addition to the base rate. The branch is rewarded for loyal customers and not for hot money. If the same deposit comes from an investment fund: 0.
!!
Amortising loans are divided in slices: each repayment has its own term.

## Who pays for the buffer?
The bank holds liquid assets only for emergencies. They earn less than their funding: say, buffer 150, difference 0.7%: 1.05 million a year. Whose emergency? Distribute by contribution to outflows in the stress scenario:
| Cause | Stress outflow | Share | Cost |
|---|---|---|---|
| Undrawn credit lines | 45 | 30% | 0.315 |
| Uninsured deposits | 60 | 40% | 0.420 |
| Derivatives: collateral upon downgrade | 30 | 20% | 0.210 |
| Retail | 15 | 10% | 0.105 |
Suddenly the credit line "that is never used anyway" has a price, and the free collateral clause for a large customer, too.

## Trading desks
"We can sell it within a week" is what everybody says. Therefore: charge by the *market's* behaviour in stress: haircut part (15% for corporate bonds) at the long-term rate, the rest at repo cost; if a position has been there for over 90 days, treat it as long-term. This makes stale stock expensive, which is intended.

## Governance and politics
Everyone wants cheap money and expensive deposits; the treasury is the judge. Hence: rules approved by the board; one curve for all; updated at least monthly, daily in unrest; independent check by risk management; treasury without its own profit target from transfer prices; *subsidies permitted but visible*: if the board wants to promote mortgages, it writes a cheque, and does not falsify the curve.
**Signs that it is not working:** business units argue about the curve every month (or never), bonus figures and LTP figures differ, new products are launched before anyone has determined their price.
**Effect:** studies after 2008 found that banks with consistent transfer pricing had fewer illiquid positions before the crisis. The price does not forbid: it merely makes people think.
` },
  },
});
