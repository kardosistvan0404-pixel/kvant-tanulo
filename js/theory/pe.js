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
` },
    venture: {
      t: 'Venture capital', d: 'rounds, pre- and post-money, venture method, dilution, option pool, preferred terms, anti-dilution, power law',
      x: String.raw`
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
` },
    buyout: {
      t: 'Leveraged buyouts', d: 'structure, sources and uses, model step by step, value creation, debt capacity, alignment, kinds, critics',
      x: String.raw`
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
` },
    exit: {
      t: 'Exit from private equity', d: 'trade sale, secondary, IPO, direct listing, SPAC, recapitalisation, preparation, choosing, pre-IPO',
      x: String.raw`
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
` },
    credit: {
      t: 'Private credit', d: 'direct lending, unitranche, mezzanine, distressed, terms, covenants, yield, leverage, loss, valuation, growth of the market',
      x: String.raw`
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
` },
    assetlend: {
      t: 'Asset-based and speciality lending', d: 'borrowing base, collateral, advance rates, consumer, aircraft, royalties, litigation, NAV lending, structures',
      x: String.raw`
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
` },
    distressed: {
      t: 'Distressed companies: from warning signs to restructuring', d: 'signals, models, out-of-court, chapter 11, priority, valuation, strategies, recovery',
      x: String.raw`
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
` },
    digital: {
      t: 'Blockchain and digital assets', d: 'ledger, hashes, consensus, smart contracts, kinds of tokens, stablecoins, valuation, access, custody, role in a portfolio',
      x: String.raw`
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
` },
    defi: {
      t: 'Tokenisation, decentralised finance and crypto trading', d: 'Web3, automated market makers, impermanent loss, lending, yields, basis trade, tokenised assets, obstacles',
      x: String.raw`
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
` },
    special: {
      t: 'Insurance-linked, volatility and structured strategies; crossing borders', d: 'catastrophe bonds, longevity, variance swaps, VIX, correlation, complexity premium, currency and tax barriers, quantum',
      x: String.raw`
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
` },
  },
});
