/* Magántőke, magánhitel, digitális eszközök, különleges stratégiák. */
KT.theory('pe', {
  sym: [
    ['IRR', 'Internal rate of return', 'Rate at which the present value of all cash flows is zero.'],
    ['MOIC', 'Multiple on invested capital', 'Total proceeds divided by the money invested.'],
    ['EBITDA', 'Earnings before interest, tax, depreciation and amortisation', 'A rough measure of operating cash earnings.'],
  ],
  mods: {
    basics: {
      t: 'Private equity: kinds, funds and life cycle', d: 'venture, growth, buyout, others; partners, stages of a fund, terms, valuation, role, secondary market',
      x: String.raw`
## From the ground up
A dairy with 80 employees has belonged to the same family for forty years. The children don't want it. No stock exchange is interested in something so small. A bank lends money but buys nothing. Who takes over the company, invests in new machines, brings in a professional manager, and sells it five years later for more? This is the task of **private equity**: owning companies *directly*, with influence, for a limited time.

**The idea behind it is simple:** an owner who is present, has a plan and a deadline makes more of a company than ten thousand shareholders who don't know it. With a listed company nobody feels responsible. With a fund there are three people on the board who earn if things go well. This **active ownership** is the actual argument for the asset class.

**According to the age of the company** one distinguishes: *venture capital* (an idea, no profits, many failures), *growth capital* (works, needs money for expansion, usually a minority stake), *buyout* (mature, stable cash flows, takeover with borrowed money), *turnaround* (sick, needs surgery).

**How does the fund work?** The managers (**general partner, GP**) collect promises from pension funds, insurers and foundations (**limited partners, LP**). For five years they call the money whenever they find a company. For another five they improve and sell. Then the fund is dissolved. Because everything has an end, the manager is forced to turn paper into money. Meanwhile they have already raised the next fund, for the success of which the current one has to look good: a healthy pressure, and a temptation to value things optimistically.

**What do you need to know as an investor?** You don't pay when you sign but when you're called, within ten days, for years. You get no annual return but irregular amounts. You can't get out. The difference between good and average managers is so great that the average is of little use to you.

## In detail
Private equity means owning companies that are not listed, for a limited time, with the intention of making them more valuable and selling them. Owner, board and management sit at one table: this shortens the distance between owner and manager (**agency problem**) that large listed companies suffer from.

## The kinds, by age of the company
Seed, angel :: Idea; tens to hundreds of thousands.
Venture capital (VC) :: Product, first customers; minority stake, no debt, many failures, few giants.
Growth equity :: Profitable or nearly so, needs capital to expand; minority, little debt.
Buyout (LBO) :: Mature, stable cash flow; majority, much debt.
Turnaround, distressed :: Company in trouble.
Merchant banking :: Banks investing their own capital in clients' companies.
Secondary :: Purchase of existing fund stakes.
| | Venture | Buyout |
|---|---|---|
| Company | young, no profit | mature, steady |
| Stake | minority, preferred shares | majority |
| Debt | none | 50 to 70% |
| Returns | power law | narrower |
| Losses | more than half of the deals | 10 to 20% |
| Source of gain | growth | debt repayment, efficiency, multiple |
| Information | hardly any | good history |

## Partners
**General partner (GP):** finds, decides, supervises. Puts in 1 to 5% of its own money. **Limited partners (LPs):** pension funds, insurers, endowments, families. The contract (LPA) governs economics (fees, waterfall) and control (key person, removal, investment limits, advisory committee).

## Life of a fund: ten years plus two
1. **Fundraising** (1 to 2 years): memorandum, due diligence, *first and final closing*.
2. **Investment period** (years 1 to 5): search, buy; capital calls.
3. **Holding** (3 to 7 years per company): create value.
4. **Exit** and distribution (years 4 to 12).
5. Extension, **wind-up**; tail end → secondary sale or continuation fund.
While a fund is being invested, the next is being raised: results of the last one are thus often known only on paper.

## Value while waiting
Fair value (IPEV guidelines): price of the last round, multiples of comparable companies, discounted cash flow. Quarterly, by the GP, checked by auditors, delayed.
!! Example
Company with EBITDA 40, comparable 9 times, discount for size and illiquidity 15%: $40\cdot9\cdot0.85=306$; net debt 150: equity 156. If the multiple falls to 8: 122, −22%. Many GPs report less, slowly.
!!

## How much does it return?
Long-term net 11 to 14% a year; since about 2006 buyouts have been close to equal with shares on a comparable basis (PME 1.0 to 1.1). Dispersion: top quarter 20% and more, bottom quarter zero. Persistence: VC yes, buyout weaker.

## The secondary market
Sellers: need of liquidity, rebalancing, regulation, end of a relationship. Buyers: shorter **J-curve**, immediate diversification, known portfolio (*look-through*), discount. Price as percentage of NAV, by reference date, adjusted for later cash flows. *Direct secondary*, GP-led, tender offers, preferred equity solutions.
!! Example
Stake with NAV 50 and unfunded 10; price 90%: 45. Expected distributions 80 over four years (evenly), calls 10 in the first year: buyer's return: $-45$; $+10$; $20$; $20$; $20$: 18.3%.
!!
**Listed PE:** shares in management companies (fee machine) or in trusts (portfolio, often at a discount of 10 to 30%).

## The timetable of a fund
| Year | What happens | Cash flow for the LP |
|---|---|---|
| 0 | signing, first closing | 0 |
| 1 to 5 | investment period: calls, fee on commitment | − |
| 4 to 10 | value creation, sales; fee on invested capital | + |
| 10 to 12 | extensions, remainder | + |
!! Example
Commitment 10 million, fee 2% on commitment for five years, then 1.75% on invested capital (halving yearly): 1.0 + about 0.35 = 1.35 million. So only around 8.65 of the 10 go into companies. To give the investor 1.8× on 10, companies must bring $\frac{18+2.0\ (\text{carry})}{8.65}=2.3\times$.
!!
Net asset value of holdings :: Fair value by comparison multiples, last round, cash flow: quarterly by the GP, annually audited.
Dry powder :: Committed but not yet invested money: a lot of it means competition and high purchase prices.
` },
    venture: {
      t: 'Venture capital', d: 'rounds, pre- and post-money, venture method, dilution, option pool, preferred terms, anti-dilution, power law',
      x: String.raw`
## From the ground up
Three students have an app and debts. A bank would ask: what profits, what collateral? Neither exists. But if it works, it could be worth a billion. What contract fits such a situation? No loan: with a failure rate of 60% interest would have to be absurd. But a share: *whoever bears the loss of the many must participate in the triumph of the few*. That's **venture capital**.

**The mathematics of extremes.** Of ten investments about half lose everything, three return the money, one brings five times, one twenty times or more. The average is good, the typical one is poor. This **power law** explains behaviour that seems strange: investors do not ask "how likely is success?" but "how big could it be if it works?". A solid business with safe doubling is uninteresting to them, since it couldn't pay for the other nine.

**Why in stages?** Nobody gives 50 million at the start. One gives one million until the first prototype, then four until the first customers, then fifteen for expansion. At each stage one can stop: a series of options. For founders: every stage passed raises the value, so they give away less for the same amount.

**What is the company "worth"?** If an investor pays 4 million for 20%, the company is worth 20 *after* the investment (**post-money**) and was worth 16 before (**pre-money**). This is less a measurement than the outcome of a negotiation: it results from the money needed and the share the investor wants to have so that it's worthwhile.

**The small print** is almost as important as the price. With a **liquidation preference** the investor gets their money back first, before founders see anything. **Anti-dilution** protects them if the next round is cheaper. A company valued at a "billion" may be worth much less for ordinary shareholders, because the last investor only paid this price *because of* their special rights.

## In detail
A young company has no profits, no collateral and often no product. A bank cannot lend. Venture capital finances what may either become nothing or change the world.

## Rounds
Pre-seed, seed → A (product fits the market) → B (scale) → C, D (expansion) → exit. Each round should reach the next **milestone**; staging is an *option to stop*. Runway = cash ÷ monthly **burn**.
**Convertible note, SAFE:** money now, valuation later, with a cap and a discount.

## Valuation
$$\text{post-money}=\text{pre-money}+\text{investment},\qquad\text{share}=\frac{\text{investment}}{\text{post-money}}$$
Pre-money 8 million, investment 2 million: post 10, share 20%.

**Venture method:** think backwards from the exit.
!! Example
In five years sales 50 million, comparable value 3 times sales: 150. Investor puts in 5 and requires a 10-fold return (58% a year).
1. Needed at the end: 50, i.e. $50/150=33.3\%$ at exit.
2. Later rounds dilute by 25% in total: needed today $33.3/0.75=44.4\%$.
3. Post-money $5/0.444=11.25$, pre-money 6.25 million.
!!
Why 10-fold? Not because every deal brings it, but because most bring nothing. With 20% success the expected multiple is 2, about 15% a year.
Other methods: scorecard, comparable rounds, real options, weighted scenarios.

## Dilution
$$\text{share after}=\text{share before}\cdot(1-\text{new share})\cdot(1-\text{new option pool})$$
Founder 100% → pool 10%, seed 20%: 72% → A 20%: 57.6% → B 15%: 49%. Smaller share of a larger cake: 49% of 60 million is more than 100% of one million.
The **option pool** is normally counted in the *pre-money*, so the founders pay for it.

## Term sheet: not only the price
Liquidation preference :: Money back first: 1× non-participating (either preference *or* conversion), or **participating** (both).
!! Example
Investor 5 million for 25%. Sale for 12 million.
- Non-participating: $\max(5;\,3)=5$; founders 7.
- Participating: $5+0.25\cdot7=6.75$; founders 5.25.
Sale for 100: both convert or share: 25 against 28.75.
!!
Anti-dilution :: If the next round is cheaper (**down round**): *full ratchet* (conversion price falls to the new price) or *weighted average*:
$$CP_2=CP_1\cdot\frac{A+B}{A+C}$$
$A$ shares before, $B$ shares the new money would have bought at the old price, $C$ actually issued. $CP_1=10$, $A=1{,}000$, new 500 shares at 6 (money 3,000: $B=300$): $10\cdot\frac{1{,}300}{1{,}500}=8.67$; full ratchet: 6.
Others :: Vesting of founders (4 years, 1 year cliff), board seats, vetoes, pro rata right, drag-along, tag-along, pay-to-play, dividends, redemption.

## Power law
Returns follow a distribution without a "typical" value: of 100 investments, 60 lose money, 30 return 1 to 5 times, 10 more, and *one* brings more than all others together. Consequences:
- Missing the best deal is worse than ten failures.
- Every investment must be capable of returning the whole fund.
- Median funds disappoint, *access* counts; persistence of good firms (reputation attracts founders).
- Average IRR misleads.
**Corporate venture**: strategic aims. **Venture debt**: loan + warrants between rounds.

## Preference in figures
!! Example
Investor puts in 10 for 25% (post 40), with 1× non-participating preference. Sale for:
*20:* preference 10 against 25% = 5: takes **10**; others 10. *30:* 10 against 7.5: 10. *40:* 10 = 10: indifferent. *100:* converts: 25.
With *participation:* at 100: $10+0.25\cdot90=32.5$. With a 2× preference at a sale for 30: 20, and founders share 10, although "their 75%" would have been 22.5.
!!
!! Example: venture method
Exit in 5 years at 200; required 50% a year: factor 7.59; value today 26.3 (post). Need 5: 19.0%. Later rounds dilute by a further 30%: then $\frac{19.0}{0.7}=27.1\%$ is required today.
!!
Down round, full ratchet, weighted average :: New round below the old price; old price is replaced entirely by the new one; or proportionally.
` },
    buyout: {
      t: 'Leveraged buyouts', d: 'structure, sources and uses, model step by step, value creation, debt capacity, alignment, kinds, critics',
      x: String.raw`
## From the ground up
You buy a flat for 200,000: 60,000 of your own, 140,000 from the bank. The tenant pays the interest and repayments. After seven years the debt has fallen to 90,000. If you sell for the *same* 200,000, 110,000 is left: from 60,000. The value hasn't risen at all, and yet you have gained 83%, because *somebody else repaid your debt*. That is a **leveraged buyout** in miniature. The tenant is the company's cash flow.

**So which companies are suitable?** Those that can reliably pay: stable sales, little investment, sound position, no great cycle, assets for security. A supplier of bandages, not a chip producer. And preferably those with something to improve.

**Where does the profit come from?** Three taps. *Debt repayment* from cash flow. *Higher operating profit*: growth, better purchasing, sale of superfluous things, professional management. *Higher multiple on sale* than on purchase: luck, or because the company is now larger and better. Formerly the first tap was the most important; today, with high purchase prices, the second. Anyone relying on the third is speculating.

**Why is management suddenly so eager?** They have to put in a year or two of salary of their own and receive 10 to 15% of the shares if all goes well. They have a boss who calls every week. And debts create discipline: every month there is a payment date. Critics see the other side: savings at the expense of staff, too little research, bankruptcy in the next recession. Research finds on average higher productivity, slightly lower employment in listed companies taken private, and *more frequent failure with very high debts*. So neither locusts nor angels.

## In detail
A buyout fund buys a company with little of its own money and much borrowed money, and the debt is repaid *from the company's cash flow*. Like buying a house to let: the tenant pays off the mortgage.

## Suitable targets
Stable cash flow, strong market position, low investment, assets as collateral, room for improvement, good management, clear exit, moderate price.

## Structure
| Layer | Multiple of EBITDA | Cost |
|---|---|---|
| Revolving credit, senior secured (TLA, TLB) | 3 to 4.5 | base rate + 3 to 5% |
| Second lien, high yield, mezzanine | 1 to 2 | 9 to 13% |
| Equity (fund, management) | 4 to 6 | 20 to 25% expected |
**Sources and uses:** purchase price + refinancing + fees = debt + equity.

!! Example: a small LBO model
EBITDA 100, purchase price 9×: 900; debt 500, equity 400. Growth 5% a year; five years; free cash flow after interest and tax 40, 46, 52, 58, 65 = 261 used for repayment. Exit at 9×.
1. EBITDA in year 5: 127.6; company value 1,148.7.
2. Remaining debt $500-261=239$.
3. Equity 909.7: $MOIC=2.27$, $IRR=2.27^{1/5}-1=17.9\%$.
Unleveraged (all equity) the return would be about 12.7%: leverage provides the rest.
!!

## Where does the gain come from?
$$\Delta E=\underbrace{(EBITDA_1-EBITDA_0)M_0}_{\text{growth}}+\underbrace{(M_1-M_0)EBITDA_1}_{\text{multiple}}+\underbrace{D_0-D_1}_{\text{debt reduction}}$$
In the example: $27.6\cdot9=248.7$ (49%); 0; 261 (51%). Growth further split into *sales* and *margin*. **Multiple expansion** is often luck of the market. For the pure contribution of the manager calculate the unleveraged return, subtract that of comparable listed companies: what remains is **alpha** of the operation.
In the 1980s financial engineering dominated, today growth and operational improvement: prices of 11× and higher interest leave no other choice.

## How is value created?
Operational :: Purchasing, pricing, working capital, focus, digitalisation, new management; "100-day plan".
Buy and build :: Small acquisitions at 6×, sold as part of the whole at 10× (**multiple arbitrage**).
Governance :: Small, active board; management invests its own money (sweet equity 5 to 15%); long-term aim, cash discipline by debt.
Financial :: Tax advantage, refinancing (**dividend recap**), covenants-lite.

## How much debt?
Debt/EBITDA 5 to 6, interest coverage above 2, free cash flow after interest positive also with EBITDA −25%.
!! Example: sensitivity
If EBITDA stagnates at 100 and the exit multiple falls to 8: value 800; debt paid down by 180 to 320: equity 480, MOIC 1.2, IRR 3.7%. If EBITDA falls to 80 as well: $640-340=300$: loss of 25%.
!!

## Kinds
MBO (by management), MBI (external managers), BIMBO, secondary buyout (fund to fund), take-private (premium 20 to 40%), carve-out, club deal, LBO with vendor loan.
**Conflicts and criticism:** fees charged to portfolio companies, interests of employees (studies: jobs in taken-private companies fall, in private-to-private they rise), insolvency risk about twice as high, tax privilege for carry.
**Large funds with long horizon** (15 years and more): lower costs, moderate returns, core companies.

## The model in eight lines
!! Example
EBITDA 40, price 9× = 360 + costs 10 = 370. Debt 5× = 200 at 8%; own capital 170.
Annually: EBITDA +6%; interest on the respective debt; tax 25% of (EBITDA − depreciation 10 − interest); capex and working capital 12.
| Year | EBITDA | Interest | Tax | Free for repayment | Debt |
|---|---|---|---|---|---|
| 1 | 42.4 | 16.0 | 4.1 | 10.3 | 189.7 |
| 3 | 47.6 | 14.1 | 5.9 | 15.6 | 161.3 |
| 5 | 53.5 | 11.4 | 8.0 | 22.1 | 120.6 |
Sale at 9×: $481.7-120.6=361$: $\frac{361}{170}=2.12\times$, IRR **16.3%**. At 8×: 308: 12.6%. At 10×: 415: 19.5%.
!!
Sources and uses :: Table: where does the money come from (senior, mezzanine, equity), where does it go (price, refinancing, costs)? Both sides equal.
` },
    exit: {
      t: 'Exit from private equity', d: 'trade sale, secondary, IPO, direct listing, SPAC, recapitalisation, preparation, choosing, pre-IPO',
      x: String.raw`
## From the ground up
It's easy to buy a company: one pays. Selling it is an art, and only it determines whether the investment was a success. Until then every value is an estimate. A good investor asks *before* the purchase: "Who will want to have this in five years, and why will they pay more than I do?"

**There are only a few buyers.** *A competitor or supplier* (trade sale): often pays most, because of synergies; but may want to dismiss, and competitors learn a lot when they examine. *Another fund* (secondary buyout): quick, understands the language; critics ask what the next one can still improve. *The stock exchange* (IPO): prestige, high price in good times; but one can't sell everything at once, and it depends on the weather. *The management*: trust, but little money. *The company itself*: takes out a loan and pays a dividend (**recapitalisation**): not a real exit, but money back sooner. *The liquidator*: when nothing else remains.

**Timing.** Sell when the buyer still sees growth, not when all has been harvested. The market has seasons: IPO windows open for months and close for years. A **dual track** (preparing IPO and sale at the same time) puts pressure on bidders.

**Preparation takes one to two years**: clean accounts, resolved lawsuits, second management level, reduced dependency on the largest customer, documents ready. Each hole which the buyer discovers costs more than it would have cost to fill it. Often the seller therefore commissions an examination of their own (**vendor due diligence**).

**What is negotiated beyond the price?** Guarantees and liability; part of the payment dependent on future results (**earn-out**), if opinions on the future differ; how long the founders stay on. The better offer isn't always the higher one: 100 certain beats 115 with a competition authority in the way.

## In detail
Only selling turns paper into money. The exit should already be planned at purchase: "Who will buy this from us, and why?"

## Routes
| Route | Advantage | Disadvantage |
|---|---|---|
| **Trade sale** (strategic buyer) | highest price through synergies, complete, quick | secrets revealed to competitors, management opposed, antitrust |
| **Secondary buyout** | quick, certain, buyer understands | price limited by the return *he* wants; LPs on both sides |
| **IPO** | valuation, publicity, further gains | only partial, costs 5 to 10%, lock-up, window may close |
| Direct listing | no dilution, no underpricing | no new money (usually), no support |
| **SPAC** | certainty of price, forecasts permitted | large dilution |
| Recapitalisation | cash without selling | more debt, not a true exit |
| Sale to management or employees | continuity | financing |
| Continuation fund | time | conflict of interest |
| Liquidation, write-off | clean end | loss |
Trade sales account for about half, secondary buyouts a third, IPOs 5 to 15% according to the market.

## Preparation (12 to 24 months)
Tidy accounts, strengthen management, simple growth story, vendor due diligence, data room, banks. **Dual track:** prepare IPO and sale simultaneously: competition raises the price.
Auction :: Teaser → confidentiality agreement → information memorandum → indicative bids → management meetings → binding bids → contract (price mechanism, warranties, insurance) → closing.
Locked box :: Price fixed at a past date; no adjustment.
Completion accounts :: Final adjustment for debt and working capital.
Earn-out :: Later payment dependent on results: bridges different expectations.
!! Example: earn-out
Seller believes in EBITDA of 12, buyer in 9; multiple 8. Agreement: 72 now + 8 for every unit above 9 next year, at most 24. Buyer's risk falls, seller retains the chance; danger: dispute about how the business is run.
!!

## IPO in detail
Company with 30% new shares; the fund sells only a small part at first, remainder after lock-up (180 days) in blocks with a discount of 3 to 6%. Total time until complete exit: two to three years: the fund remains exposed to the market. Underpricing 15%.
!! Example: IPO or sale?
Sale now at 500. IPO: value 580 on paper; costs and underpricing 12% on the 30% sold; the rest is sold after one year with a discount of 5% and required return of 12%: $0.3\cdot580\cdot0.88+0.7\cdot580\cdot\frac{0.95}{1.12}=153+344=497$. Equal value, but with more uncertainty: sell.
!!

## SPAC
An empty shell raises cash (10 per share + warrant), has two years to find a company. Shareholders may **redeem**. The sponsor receives 20% of shares almost free ("promote").
!! Example: net cash per share
100 million raised in 10 million shares, 2.5 million sponsor shares, costs 6 million, 60% redeem. Cash $40-6=34$; shares $4+2.5=6.5$ million: **5.2 per share** instead of 10. The target must bring the difference; no wonder shares lost over 60% on average after the mergers of 2020 and 2021.
!!

## When?
Too early sacrifices growth, too late lowers IRR: the marginal question each year: *is the expected growth of value next year higher than the required return?* From $MOIC$ 2 in three years (26%) to 2.3 in four years: last year 15%: sell if 20% is required.
**Pre-IPO investments** (one to two years before): discount to the expected issue price, protection by ratchets; risk that the window closes.

## Two offers compared
!! Example
A: trade buyer 120, approval 80% likely, takes 9 months; on refusal the company is damaged (95). B: fund 110, 97%, 3 months (otherwise 105). Rate 15%.
A: $(0.8\cdot120+0.2\cdot95)/1.15^{0.75}=115/1.111=103.6$. B: $(0.97\cdot110+0.03\cdot105)/1.15^{0.25}=109.85/1.036=106.1$. **B**, although the headline is 10 lower. A **reverse break fee** of 8 on failure would add 1.4 to A: still B.
!!
Lock-up and staged sale after an IPO :: 20 to 30% on the first day, the rest over one to three years: exposed to the market during this time.
` },
    credit: {
      t: 'Private credit', d: 'direct lending, unitranche, mezzanine, distressed, terms, covenants, yield, leverage, loss, valuation, growth of the market',
      x: String.raw`
## From the ground up
A medium-sized company needs 60 million to buy a competitor. Its bank says: "Interesting, but our capital rules … perhaps 25." The bond market says: "Below 300 million we don't even begin." Into this gap **private credit** has stepped: funds lending directly, negotiated between two parties, held until repayment.

**Why does a company pay 2 to 3 percentage points more for it?** Because it gets speed (three weeks instead of three months), certainty (one lender, one signature), discretion and flexibility. For the lender: higher interest, usually floating, a place at the front of the queue, and a say if things go badly. This say is written in the **covenants**: for example debt no more than 5 times EBITDA, interest covered at least twice. If a value is missed, both sit down at a table *before* it's too late. In the bond market such early warning systems have largely disappeared.

**The capital structure as a ladder.** At the top the *senior secured loan*: first repaid, lowest interest. Below it *second lien*, then *mezzanine*: subordinated, partly with interest that is only added to the debt (**PIK**) and with a small share in the company. At the bottom equity. The further down, the more chance and the less protection. **Unitranche** merges the upper steps into one loan with a mixed rate.

**What is the real risk?** A lender can't win more than interest but can lose everything: an *asymmetry* that doesn't forgive errors. The class has grown from 300 to about 1,700 billion dollars in 15 years, almost entirely in a good period. Warnings: more PIK (the company can't pay in cash), more frequent changes of conditions, valuations that hardly move. "Default rate of 2%" sometimes only means that maturities have been extended.

## In detail
Until 2008 banks lent to medium-sized companies. Stricter capital rules made this expensive for them; funds filled the gap. Private credit: loans **negotiated directly** between fund and borrower, not traded, held to the end.

## Kinds
| Kind | Security | Return (guide, floating) | Loss |
|---|---|---|---|
| Senior direct lending | first lien | base + 5 to 6% | low |
| **Unitranche** | senior + junior in one loan | base + 5.5 to 7% | low to medium |
| Second lien | subordinate lien | base + 7 to 9% | medium |
| **Mezzanine** | unsecured, + warrants | 11 to 15% | high |
| Distressed | varies | 15% and more | high |
| Special: aviation, consumer, litigation, royalties, NAV loans | object | 8 to 15% | differs |
Compared with syndicated **leveraged loans** (banks arrange, many investors, traded, CLOs buy two thirds): private loans are smaller, faster, confidential, more expensive (1 to 2% more), with closer control.
Vehicles: closed-end funds, **BDC** (listed, max. leverage 2:1), evergreen funds, separate accounts, insurers.

## What the borrower pays
Reference rate (with floor) + margin + **original issue discount** + fees + early repayment premium; part may be capitalised (**PIK**).
!! Example: return
SOFR 4.0% + 5.5%, OID 2%, expected life three years. Yield ≈ $9.5+\frac{2}{3}=10.2\%$. Expected loss: default 2.5% a year × (1 − 60%) = 1.0%. Fund fees 1.5%. Net 7.7% unleveraged.
With 1:1 leverage at 6.5%: $10.2-1.0+(10.2-1.0-6.5)=11.9\%$ before fees.
!!
A PIK share that increases is a warning: the borrower can no longer pay in cash.

## Protection
**Covenants:** *maintenance* (tested each quarter: debt/EBITDA ≤ 6) or *incurrence* (only when acting); "covenant-lite" is normal in syndicated loans. Also: information rights, limits on dividends, security, guarantees, control over collateral (beware of transfer of assets out of reach: **J.Crew**; or later priority of new lenders: **uptiering**).
!! Example: headroom
EBITDA 20, debt 100: 5.0×; covenant 6.25×: EBITDA may fall by 20% to 16 before the lender gets a seat at the table. That is the value of a covenant: not preventing default, but *negotiating early*.
!!

## Analysis
Business, cash flow, **loan-to-value** (40 to 50%), interest coverage (at 10% interest and 5× leverage: only 2.0×), sponsor, documents. *Adjusted* EBITDA with add-backs of 20 to 30%: calculate without.

## Unitranche inside
"First out" and "last out" split among lenders by separate agreement. One contract for the borrower, no dispute among classes.
**Intercreditor agreement:** who receives what, standstill, who may enforce?

## If it goes wrong
Extend, amend, convert into shares, sell, insolvency. Loss = default probability × (1 − recovery). First-lien recovery 60 to 70%, falling with lighter covenants and with all debt in a single layer.

## Concerns
Valuation by the manager itself (little fluctuation), interconnection with banks (which finance the funds) and insurers, competition reduces quality, never tested over a long recession at today's size (about 2 trillion dollars). Strength: closed-end money cannot run; a weakness since retail investors joined through semi-liquid funds.

## What does the lender really earn?
!! Example
Reference rate 4.0% + margin 5.75% + fee 2% over 3 years (0.7) = 10.45%. Expected loss: 3% defaults × 40% = 1.2%. Net 9.25%. Fund with leverage of 1:1 at 6.2%: $9.25+1\cdot(9.25-6.2)=12.3\%$; minus management fee 1.25% (on total assets: 2.5% on capital), minus performance 12.5%: about 8.6%.
Bad year: defaults 8%, loss 50%: 4.0%: $6.45+(6.45-6.2)-2.5=4.2\%$. Two such years with falling valuations of 5%: negative.
!!
Interest coverage :: EBITDA 20, debt 100: at 4.0+5.75=9.75%: 2.05. When reference rates were 0.5%: 3.2. Floating-rate loans protect lenders from rising rates by passing the problem on to borrowers.
` },
    assetlend: {
      t: 'Asset-based and speciality lending', d: 'borrowing base, collateral, advance rates, consumer, aircraft, royalties, litigation, NAV lending, structures',
      x: String.raw`
## From the ground up
A baker gets no loan on the basis of his profit forecast. But he has 200 sacks of flour, two ovens, and invoices to hotels. A lender can say: "I don't care how your business is doing. If you don't pay, I'll take the ovens." This is **asset-based lending**: what counts is not the future but what can be touched and sold.

**How much is lent on what?** Depends on how quickly and certainly it can be turned into money. Invoices to good customers: 80 to 90%. Stock: 50 to 65% of what a clearance sale would bring. Machines: 70 to 80% of auction value. This sum is recalculated each week or month (**borrowing base**): when stock falls, the line falls. For the lender this is a comfortable position: the loan shrinks by itself with the business. For the borrower it's uncomfortable: when things go badly, money becomes scarce.

**The principle can be transferred to anything with a cash flow or resale value.** *Aircraft*: can be flown out of the country of a bankrupt airline. *Royalties*: a loan repaid from the income of a medicine or a song. *Consumer loans*: ten thousand small ones instead of one big one: predictable losses. *Lawsuits*: financing the costs against a share in the proceeds: total loss or multiple, independent of the economy. *Fund stakes*: loans against the value of a private equity portfolio.

**What is special about analysis here?** You need a lawyer and an appraiser more than a business analyst. Does the security really belong to the borrower? Is it registered? Has it been pledged twice? Does it exist? In cases of fraud invoices were invented, or the same barrels of nickel pledged several times. Whoever lends against things must go and count them.

## In detail
Cash flow lending asks: *will the company earn enough?* **Asset-based lending (ABL)** asks: *what will the collateral bring if it does not?*

## The borrowing base
$$\text{availability}=\sum\text{eligible collateral}\cdot\text{advance rate}-\text{reserves}-\text{loan drawn}$$
| Collateral | Advance rate |
|---|---|
| Receivables under 90 days | 80 to 90% |
| Finished goods | 50 to 65% (or 85% of liquidation value) |
| Raw material | 40 to 60% |
| Work in progress | 0 to 20% |
| Machinery | 80% of forced sale value |
| Property | 50 to 65% |
!! Example
Receivables 40, of which 6 overdue, 4 with a single customer over the limit: eligible 30 × 85% = 25.5. Goods 24, eligible 20 × 55% = 11. Reserve 2. Base 34.5; drawn 28; available 6.5. If a customer with 8 goes bankrupt: −6.8: *overdrawn by 0.3*: repay at once. The loan breathes with the business.
!!
Control: weekly report, field audits, **lockbox** (customers pay into an account controlled by the lender), few covenants (often only fixed charge coverage if availability is low). Loss history small: recovery over 90%. Danger: invoices that do not exist or are financed twice.

**Factoring** sells receivables; **supply chain finance** pays suppliers early.

## Speciality finance
Consumer, credit cards, cars, students :: Many small loans; statistics instead of analysis: vintage curves, prepayment, unemployment.
Equipment, aircraft, ships :: Value of the object, remaining life, ability to relocate it. An aircraft can be flown to another airline: **collateral on wings**.
Royalties, music, drugs :: Purchase of a share of sales.
Litigation finance :: Financing a lawsuit for a share of the award: binary, uncorrelated, duration uncertain.
Trade finance :: Short, secured by goods, documents.
Insurance: life settlements, premium finance. **Regulatory capital relief:** funds take the first loss of bank loans (synthetic securitisation), yield 9 to 13%.
Fund finance :: **Subscription lines** (secured by LPs' commitments, very safe), **NAV loans** (secured by the portfolio, LTV 10 to 20%), GP financing.

## Structure as protection
Bankruptcy-remote SPV, true sale, **overcollateralisation**, reserve, triggers for early repayment, servicer replacement.
!! Example: how much loss does it bear?
Pool 100 at 12% interest, loan 80 at 7%. Excess spread per year $12-5.6=6.4$. Over two years 12.8 + equity 20 = 32.8. So cumulative losses may rise from the expected 6% to over 30% before the lender loses anything.
!!

## Comparison
| | Cash flow loan | ABL |
|---|---|---|
| Basis | EBITDA multiple | value of assets |
| Price | higher | lower |
| Monitoring | quarterly | weekly |
| Suitable | profitable, few assets | retail, wholesale, industry, also with losses |

## Risks
Fluctuating collateral values in crises (all sell the same machines), legal defects, mixing with other money, concentration, servicer, fraud, interest rate. Key question in due diligence: *who has actually counted it?*

## Borrowing base
!! Example
| | Amount | Eligible | Rate | Line |
|---|---|---|---|---|
| Receivables | 24 | 20 (without >90 days, foreign, related) | 85% | 17.0 |
| Stock | 18 | 12 (without work in progress) | 55% | 6.6 |
| Machines | 15 | 10 (auction value) | 75% | 7.5 |
| Reserves | | | | −1.5 |
| **Total** | 57 | | | **29.6** |
Drawn 24: available 5.6. A customer owing 5 goes over 90 days: line −4.25: 1.35 left. *Liquidity depends on the punctuality of a third party.*
!!
Litigation finance :: Costs 3, chance 60%, proceeds 30% of 40 = 12 after 3 years: expected 7.2: 2.4×; but 40% of cases: zero. Hence portfolios of 20 and more cases.
` },
    distressed: {
      t: 'Distressed companies: from warning signs to restructuring', d: 'signals, models, out-of-court, chapter 11, priority, valuation, strategies, recovery',
      x: String.raw`
## From the ground up
Bankruptcy doesn't come overnight. Almost always there is a long corridor beforehand, with doors through which one can still get out. At first margins fall. Then payments to suppliers are delayed. Then the credit line is drawn completely, "as a precaution". Then the finance director resigns. Whoever recognises the corridor early loses little.

**The key distinction:** is the *business* sick or only the *balance sheet*? A company with a good product, satisfied customers and too much debt needs different owners, not a funeral. A company that sells typewriters won't be saved by any debt relief. In the first case **restructuring** creates value (whole is worth more than the pieces), in the second **liquidation** is honest.

**Why is an agreement so difficult, although everyone would gain?** Because of the *holdout problem*: if 95 of 100 creditors waive half, the remaining five are paid in full. So everyone wants to be among the five. Insolvency law solves this through compulsion: lawsuits are stopped (**automatic stay**), new money has priority (**DIP financing**), and if enough creditors in a class agree, it binds the others (**cramdown**).

**Who gets what?** Theory: strict order: secured creditors, administrative costs, unsecured ones, subordinated, shareholders. In practice those at the back often receive something to stop them from delaying. The decisive question for investors: where does the value *end*? The class in which it runs out (**fulcrum security**) typically becomes the new owner. Whoever buys it at a low price is buying the company through the back door.

**Forecasting models** such as Altman's Z-score combine profitability, leverage, liquidity and activity into one number. They recognise about 80 to 90% of cases a year beforehand; and give many false alarms: as a filter excellent, not as a judgement.

## In detail
Between "healthy" and "bankrupt" there is a long corridor. Whoever knows it can leave early as a lender, or enter as an investor.

## Two kinds of distress
Financial :: Good business, too much debt: exchange debt for shares.
Economic :: Bad business: even without debt no future: sell, close.
Illiquid :: Cannot pay today.
Insolvent :: Debts exceed value.

## Warning signs by time
*Two years before:* falling margins, market share, debt-financed purchases. *One year:* working capital rises, credit line fully drawn, covenant amendments, changes of auditor or finance chief, bond price below 80, spread above 1,000 basis points. *Months:* suppliers demand prepayment, advisers hired, interest not paid (30 days of grace).
**Models:** Altman $Z=1.2X_1+1.4X_2+3.3X_3+0.6X_4+1.0X_5$ (working capital, retained earnings, EBIT, market equity/debt, sales): below 1.8 danger, above 3 safe; Merton distance to default; logit; market prices.

## Paths
**Out of court:** extension, deferral, exchange offer, debt–equity swap: quick, cheap, private; but **holdout**: whoever does not join is fully paid at the expense of others. Remedy: exit consents, collective action clauses.
**Chapter 11 (USA):** automatic stay; management remains (*debtor in possession*); **DIP** financing with priority; contracts may be rejected; plan within an exclusive period; voting by classes: ⅔ in amount and ½ in number; court confirms: *best interest* (not less than liquidation), *feasible*, *fair* (**cramdown**). Also **prepackaged** (agreed beforehand, weeks) and sale under **section 363**.
Europe: restructuring plan or scheme (UK), StaRUG (Germany), WHOA (Netherlands): follow the American idea.
**Chapter 7:** liquidation.

## Who receives what?
Secured (up to collateral) → DIP, administration → employees, tax → senior unsecured → subordinated → preference → common. **Absolute priority rule**, in practice bent: juniors receive a little for their vote.
!! Example: waterfall
Value 600. DIP 50; first lien 300; second lien 150; unsecured 400.
DIP 50 → 550; first lien 300 → 250; second lien 150 → 100; unsecured 100 of 400 = 25%: **fulcrum**: receives the new shares. The dispute is always about *valuation*: seniors argue for low values (more shares for them), juniors for high ones.
!!

## Strategies
Passive :: Buy cheap bonds, wait for improvement.
Active without control :: Seat on the creditors' committee.
Loan-to-own :: Lend with the aim of becoming owner.
Trading :: Relative value in the capital structure.
Rescue finance :: Fresh money on top of all others.
!! Example: return
Bond bought at 30, plan pays in 20 months: shares worth 38 + new bond worth 12: 50. $\left(\frac{50}{30}\right)^{12/20}-1=35.9\%$. If the procedure lasts 36 months and the value is 42: 11.9%. Time is as important as price.
!!

## Recovery
Depends on seniority, collateral, industry (utilities 70%, technology 30%), economy (**PD and recovery fall together**), share of loans without covenants. Averages: loans 65 to 75%, senior unsecured bonds 40%, subordinated 25%.
**Cyclical:** the opportunity comes in waves (2002, 2009, 2020), capital is called when others are afraid. Skills: law, negotiation, valuation; nerves.

## Finding the fulcrum
!! Example
Enterprise value after restructuring 260. Secured loan 150, unsecured bonds 200, subordinated 80, shares.
Loan: 150: full. Bonds: $260-150=110$ of 200: **55%**: *fulcrum*: receive the shares. Subordinated and shareholders: 0 (perhaps 3 to 5% for agreement).
Investor buys bonds at 35: for 200 nominal 70, receives 110: 57% gain in 18 months: IRR 35%. If the value is only 210: 60: −14%. If 350: bonds 200, 185% gain; the fulcrum moves down to the subordinated.
!!
Out-of-court exchange, prepackaged, chapter 11, chapter 7 :: From quick and cheap to final. Costs of proceedings: 3 to 8% of the value for large, 20% and more for small companies.
` },
    digital: {
      t: 'Blockchain and digital assets', d: 'ledger, hashes, consensus, smart contracts, kinds of tokens, stablecoins, valuation, access, custody, role in a portfolio',
      x: String.raw`
## From the ground up
If I give you a coin, I no longer have it. If I send you a photo, we both have it. This is why digital *money* was long considered impossible without a bank which keeps the books: who prevents someone from spending the same digital coin twice? In 2008 somebody using the name Satoshi Nakamoto published a solution: *let everybody keep the books, and let the rule be: the version on which most work has been spent is valid.*

**The parts, one at a time.** A **hash** is a fingerprint: from any text a fixed series of characters; change one letter and everything changes; it can't be calculated backwards. A **block** is a page with transactions plus the fingerprint of the previous page. Whoever wants to alter an old page has to rewrite all the following ones. That is the **chain**. Who may write the next page? In **proof of work** whoever first solves a pointless but strenuous riddle: cheating would cost more electricity than it brings. In **proof of stake** a person drawn by lot who has deposited their own money and loses it in the event of fraud.

**What are the things that are traded there?** *Bitcoin*: limited to 21 million, no issuer, meant as digital gold. *Platforms* such as Ethereum: a computer that belongs to nobody, on which programs (**smart contracts**) execute automatically; its coin pays for computation. *Stablecoins*: promise one dollar: as good as the reserves behind it. *Tokens*: shares in something: a vote, a right, a picture, often in nothing.

**What is it worth?** Honestly: there is no agreement. No cash flows, so no present value. One can look at use (number of users, fees), cost of production, comparison with gold, or say frankly: it's worth what the next person pays. Volatility 50 to 80% a year, falls of 75% several times. In a portfolio even 1 to 3% noticeably changes the risk.

## In detail
How can strangers agree on who owns what, without a bank? For digital money there is a special problem: a file can be copied: **double spending**. The answer is a register which everybody keeps and nobody can change secretly.

## How it works
Distributed ledger :: The same register on thousands of computers (nodes).
Block :: Bundle of transactions + time + **hash** of the previous block. A hash is a fingerprint: any input → fixed length; a tiny change → completely different; not reversible. Whoever changes an old block breaks every following link.
Keys :: The *public* key is the account number, the *private* one signs. Whoever holds the private key is the owner: lost = gone for ever.

## Who may write the next block?
| | Proof of work (Bitcoin) | Proof of stake (Ethereum since 2022) |
|---|---|---|
| Right by | solving a computing puzzle | depositing coins |
| Attack costs | > 50% of computing power | large share of all deposited coins (lost if caught) |
| Energy | very high | −99.9% |
| Reward | new coins + fees | staking yield 3 to 4% |
**Permissionless** (anyone) or **permissioned** (consortium of banks: fast, less independent).
**Trilemma:** decentralised, secure, scalable: only two fully. Hence second layers.

## Kinds
Cryptocurrency :: Bitcoin: max. 21 million, issue halves every four years. Altcoins.
Stablecoin :: Tied to 1 dollar: backed by reserves (USDC, USDT), by crypto (DAI), or *algorithmic* (Terra collapsed in May 2022: 40 billion).
Tokens: utility, governance, **security tokens** (share in something real), NFT (unique).
CBDC :: Digital central bank money: no private issuer.
**Smart contract:** program on the chain that executes itself: "if price < X, sell collateral". Errors in the code are part of the contract. External data by **oracles**.

## What is it worth?
No cash flow for Bitcoin. Approaches: *quantity theory* $M=\frac{P\cdot Q}{V}$; costs of mining; network value $\propto n^2$ (Metcalfe); scarcity (stock-to-flow, refuted by data); comparison with gold.
!! Example: comparison with gold
Gold worldwide about 20 trillion dollars. If Bitcoin assumes 10% of this role: 2 trillion ÷ 20 million coins = 100,000 dollars each. With 5%: 50,000. The formula is exact, the assumption is a belief.
!!
For platforms with fees: discounted fees like cash flows (Ethereum).

## In a portfolio
Volatility 50 to 80%, drawdowns of 75 to 85% (2014, 2018, 2022), correlation with shares close to 0 before 2020, later 0.3 to 0.6.
!! Example: contribution to risk
60/40 portfolio with 10% volatility + 5% Bitcoin (65%, correlation 0.4): variance $0.95^2\cdot0.01+0.05^2\cdot0.4225+2\cdot0.95\cdot0.05\cdot0.4\cdot0.1\cdot0.65=0.00903+0.00106+0.00247=0.01255$: 11.2%. 5% of capital provides about 18% of risk.
!!

## Access and safety
Direct (own wallet: *hot* online, *cold* offline), exchange (counterparty: FTX 2022), spot ETFs (USA since January 2024), futures (CME; roll costs), trusts (premium/discount), shares of miners, venture funds, hedge funds.
**Risks:** market, custody and theft, legal, manipulation, technology, stablecoin runs, taxes, energy.
Institutional custody: multi-signature or split keys, insurance, segregation, audit.

## A little calculation of risk
!! Example
Portfolio 60/40 with 10% volatility; Bitcoin 65%, correlation 0.35. With 3% the two parts have risks of $0.97\cdot10=9.7$ and $0.03\cdot65=1.95$; together $\sqrt{94.1+3.8+13.2}=10.5\%$; share of risk $\frac{3.8+6.6}{111.1}=9.4\%$ for 3% of the money. For this to be neutral, the expected return must exceed that of the remainder by about $\frac{0.094}{0.03}$: three times the premium per euro.
!!
Halving :: The reward for miners halves about every four years.
Public and private key :: Account number and signature: whoever loses the second has lost everything.
Custody :: Oneself (hot or cold wallet) or with a provider: the failure of an exchange in 2022 showed that customers there were ordinary creditors.
` },
    defi: {
      t: 'Tokenisation, decentralised finance and crypto trading', d: 'Web3, automated market makers, impermanent loss, lending, yields, basis trade, tokenised assets, obstacles',
      x: String.raw`
## From the ground up
Imagine a currency exchange without staff. In a glass cabinet there are 100 apples and 200 pears. A notice says: "The product of the two numbers must always remain 20,000." Whoever takes 10 apples must put in enough pears for that to be true again: $\frac{20000}{90}=222.2$: 22.2 pears. The more apples are taken, the dearer the next. No one has to set a price; the rule does. This is an **automated market maker**, the most ingenious idea of decentralised finance (**DeFi**).

**DeFi tries to replace banks, stock exchanges and brokers by programs.** Lending: deposit coins worth 150, receive 100; if the security falls below a threshold, the program sells it: no reminders, no courts, seconds. Whoever provides goods to the cabinet receives the fees. All of it is open, works around the clock, and can be assembled like building bricks.

**What takes the place of trust?** The program code. "Code is law" is a promise and a threat: if there's an error in it, the money is gone, legally, so to speak. Billions have been lost in this way. In addition there is the **oracle problem**: how does a program know the price of gold? Someone has to tell it, and that someone can be deceived.

**Where do yields of 20% come from?** Always ask this. If they come from fees of real users: fine. If from newly printed coins of the project itself: it's a discount that you pay yourself. "If you don't know where the yield comes from, you are the yield."

**Tokenisation** is the sober brother: real things (government bonds, fund units, property) recorded as digital tokens. Advantages: divisible, transferable in seconds, payment and delivery simultaneously. The limits aren't technical but legal: a token for a house is worth only as much as a court's willingness to recognise it.

## In detail
**Web 1**: read. **Web 2**: read and write, platforms own the data. **Web 3**: read, write, *own*: users hold their identity and assets as tokens. So far partly a promise.

## Decentralised finance (DeFi)
Programs replace intermediaries.
**Automated market maker (AMM)** instead of an order book: a pool of two tokens with the rule
$$x\cdot y=k$$
!! Example
Pool: 100 ETH and 200,000 USDC, $k=20$ million, price 2,000. Somebody buys 10 ETH: 90 remain, so USDC must be $20\text{m}/90=222{,}222$. Pays 22,222: average price 2,222 instead of 2,000: **slippage** 11%. New price 2,469. Small pools are expensive for large orders.
!!
**Impermanent loss** of liquidity providers: if the price changes by factor $r$:
$$IL=\frac{2\sqrt r}{1+r}-1$$
Price doubles: −5.7% compared with holding; times four: −20%. Reason: arbitrageurs take the rising token from the pool. It is a *short gamma* position; fees are the option premium.

**Lending:** deposit 150 in ETH, borrow 100 in stablecoin (**overcollateralised**). If the ratio falls below 125%: automatic liquidation with a penalty. No credit check, thus no credit in the economic sense. **Flash loan**: borrowed and repaid within the same block.
**Yields:** staking 3 to 4% (inflation of coins + fees), lending, liquidity pools, "yield farming" with new tokens (not income, but advertising). Question for every yield: *who pays it, and why?*

## Trading strategies
Basis (cash and carry) :: Buy spot, sell future.
!! Example
Spot 60,000; three-month future 61,500: $2.5\%$, about 10% a year. Risks: margin on the short future if prices rise, exchange default, financing.
!!
Perpetual futures :: No expiry; **funding rate** every 8 hours keeps them near spot: 0.01% per 8 hours = 11% a year paid by longs to shorts.
Arbitrage between exchanges, market making, momentum (strong, but unstable), MEV (ordering transactions in a block), statistical.

## Tokenisation of real assets
A right to a property, fund, bond as a token.
**Structure:** asset → legal vehicle (SPV) → token = share → register on the chain → rules in the smart contract (who may hold it), oracle for value, trading place.
| Benefit | Doubt |
|---|---|
| fractions, small amounts | legal costs remain |
| 24-hour trading, instant settlement | tradable ≠ liquid: who buys? |
| automatic distributions, less administration | errors in code |
| transparency, programmability | privacy; keys lost |
| as collateral | legal recognition on insolvency |
Successful so far: tokenised money market funds and government bonds (several billion), private credit; less so houses.
**Value:** token = share of the asset ± premium for access − platform risk. The chain knows who owns the *token*; only the law knows who owns the *house*.

## Obstacles
Law (what is the token: security, commodity?), interoperability, standards, custody, tax, identity checks (KYC), acceptance by institutions, governance (who can change the code?). Concentration: a few holders vote.
Checks before investing: code audited? Amount locked, for how long, team known, reserves verified, legal claim enforceable, exit under stress?

## Impermanent loss calculated
$$\text{loss vs. holding}=\frac{2\sqrt{k}}{1+k}-1$$
where $k$ is the ratio of the new relative price to the old one.
!! Example
You deposit 1 coin at 2,000 and 2,000 dollars (product 2,000). The price quadruples to 8,000 ($k=4$): the pool then contains 0.5 coins and 4,000 dollars: 8,000. Merely holding: $8{,}000+2{,}000=10{,}000$. Loss **20%** compared with holding. With $k=1.25$: 0.6%; $k=2$: 5.7%. Fees must exceed this. In effect: the provider *sells volatility*, like the seller of an option.
!!
Basis trade :: Buy coin, sell future: collects the premium: annualised 5 to 15% in enthusiastic times; risk: exchange, margin.
` },
    special: {
      t: 'Insurance-linked, volatility and structured strategies; crossing borders', d: 'catastrophe bonds, longevity, variance swaps, VIX, correlation, complexity premium, currency and tax barriers, quantum',
      x: String.raw`
## From the ground up
Three things that at first glance have nothing in common: a bond that isn't repaid if a hurricane hits Florida; a contract that pays when the stock market fluctuates; and a certificate that promises "8% interest, unless the worst of three shares falls by 40%". In each case the investor takes over a *risk that somebody else wants to get rid of*, and is paid for it. To judge them, ask three questions: *Whose risk is it? How often does it occur? Am I paid enough, and at a bad moment?*

**Insurance as an investment.** An insurer in Miami would be bankrupt after a storm of the century. It passes on the peak of the risk to the capital market: investors receive a high coupon; if the storm comes (clearly defined: wind speed, amount of damage), they lose their capital. What's attractive: hurricanes don't know that there is a recession. What's difficult: many small coupons, rare total losses; and climate change makes past frequencies unreliable. Similar: **life settlements** (purchase of insurance policies from the elderly; risk: people live longer) and longevity swaps.

**Volatility as an investment.** On average options cost more than the fluctuation that afterwards occurs, since investors like to buy protection. Whoever sells it earns this premium: 80% of months positive. And in February 2018 or March 2020 loses in days what was collected in years. Whoever buys it instead pays constantly and has fire insurance.

**Structured products** are combinations of a bond and options in pretty paper. They can be sensible (protection someone couldn't build themselves). But the price contains 2 to 5% of invisible margin, and the more complicated the conditions, the greater it usually is (**complexity premium**: for the seller). Remedy: dissect it into parts and price each one.

**Crossing borders** adds taxes, exchange rate, controls on capital, different laws: an investment that is attractive at home may lose half its return on the way to you.

## Insurance risk as an investment
Hurricanes do not care about interest rates: that makes the risk attractive to those who bear financial risk already.
**Catastrophe bond:** investors pay 100 into an SPV; coupon = money market + premium; if the event occurs, the insurer keeps the money.
Triggers: *indemnity* (actual loss: exact, slow, **moral hazard**), *industry index*, *parametric* (wind speed: quick, **basis risk**), *modelled*.
!! Example
Premium 7%, expected loss 2.5%: multiple 2.8. Excess 4.5% for a risk of losing 100% in one of 40 years. Compared with a B-rated bond (spread 4%, loss 2.2%): better paid, and uncorrelated.
!!
Sidecars (share in a reinsurer's portfolio for a year), industry loss warranties, collateralised reinsurance ("trapped" capital after events). **Longevity:** bonds and swaps: fixed against actual survivors; buyer: pension funds. **Mortality** bonds: pandemics. **Life settlements:** buy policies of elderly people at more than surrender value, pay premiums, receive the death benefit: return depends on life expectancy.
!! Example
Benefit 1,000,000, premium 30,000 a year, expected life 8 years, required return 12%: $\frac{1{,}000{,}000}{1.12^8}-30{,}000\cdot4.968=403{,}900-149{,}000=254{,}900$. If the person lives four years longer: return falls to about 6%. The ethical question remains.
!!

## Volatility as an asset
Vega :: change per point of volatility; **gamma** and **theta** as twins: $\theta\approx-\tfrac12\Gamma S^2\sigma^2$.
**Variance swap:** payoff $N_{var}(\sigma_R^2-K^2)$, $N_{var}=\frac{N_{vega}}{2K}$. Strike 20, vega notional 100,000 → 2,500 per variance point; realised 26: $2{,}500\cdot(676-400)=690{,}000$; a volatility swap would pay 600,000: **convexity** in favour of the buyer.
**VIX futures:** normally in contango: long positions lose 3 to 5% a month by rolling: insurance premium. In February 2018 an inverse product lost 96% in one day.
**Correlation:** $\rho_{\text{implied}}\approx\frac{\sigma_I^2}{(\sum w_i\sigma_i)^2}$. Index 18%, average share 30%: 0.36; realised usually lower: premium for sellers of index volatility (**dispersion**).

## Complexity premium
Products few can value (residual CMO tranches, legacy RMBS after 2009) yielded more than their risk. Requirement: genuine analysis capacity. Uncertainty (**Knight**: unknown probabilities) differs from risk (known): ambiguity-averse investors demand a surcharge.

## Across borders
$$1+R_{\text{home}}=(1+R_{\text{local}})(1+R_{FX})$$
Hedge the currency of a private asset: amount and time uncertain: rolling forwards need liquidity. **Law of one price** holds only if one can really arbitrage: twin shares deviated by up to 20% for years.
**Quanto futures:** a foreign index paid in home currency: price is adjusted by $-\rho\,\sigma_S\sigma_{FX}$ in the drift: no exchange rate risk on the gain.
Obstacles: withholding tax on dividends (15 to 30%), capital controls, disclosure, trading hours, settlement, investor protection, home bias. ADRs, ETFs, swaps, participation notes lower them.

## Quantum computing in one paragraph
A **qubit** can be in a superposition of 0 and 1; $n$ qubits describe $2^n$ states; measurement gives only *one*. Advantage arises where interference strengthens the correct answer. Monte Carlo: error falls with $\frac1n$ instead of $\frac{1}{\sqrt n}$ (**amplitude estimation**): 1,000 instead of 1,000,000 runs. Optimisation: promising, unproven. Security: a sufficiently large machine breaks RSA (**Shor**): encrypted data stored today could be read later; hence the change to *post-quantum* standards (NIST, 2024). Today's machines are small and faulty: preparation yes, investment by headline no.

## Dissecting a certificate
!! Example
"One year, 7% coupon, repayment 100, unless the share stands below 70 at the end: then the share instead."
Parts: bond 100 at 4%: worth 96.15 + coupon 6.73 = 102.9. *Sold:* put that pays the entire loss from 100 if below 70. With volatility 32%: value about 5.4. Fair 97.5. Issued at 100: **margin 2.5**.
And the chance: 7% in about 86% of cases; otherwise −30% and worse, on average about −40% before the coupon. Expected return without risk premium: about 2.5% *less* than the government bond.
!!
Catastrophe bond :: Coupon 9% over riskless, expected loss 2.4% a year: multiple 3.75. Triggers: actual loss (indemnity), index, parametric (measured value): the more objective, the more basis risk for the insurer.
` },
  },
});
