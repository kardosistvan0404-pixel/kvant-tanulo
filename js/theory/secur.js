/* Értékpapírosítás: folyamat, ABS-fajták, jelzálog, CMO, CDO/CLO, hitelkockázat-átadás, subprime válság. */
KT.theory('secur', {
  sym: [
    ['SMM', 'Single monthly mortality', 'Share of the remaining principal that is repaid early in one month.'],
    ['CPR', 'Conditional prepayment rate', 'Share of the principal repaid early, stated per year.'],
    ['DSCR', 'Debt service coverage ratio', 'Net operating income divided by interest and scheduled repayment.'],
    ['LTV', 'Loan-to-value ratio', 'Loan amount divided by the value of the property.'],
  ],
  mods: {
    process: {
      t: 'Securitisation step by step', d: 'parties, true sale, waterfall, credit enhancement, kinds of asset-backed securities',
      x: String.raw`
## From the ground up
A baker has 500 regular customers who pay at the end of the month. The money is certain, but only comes in four weeks, and the oven has to be replaced today. So the baker sells the unpaid bills: somebody pays a little less today and collects the money at the end of the month. That's the basic idea of **securitisation**: *turn future payments into money today*. Only that it isn't 500 bills but 5,000 mortgages, and that the buyer isn't one person but many investors, each of whom gets a small share.

**Why the detour through a separate company?** Suppose the bank sold investors only a promise: "you'll get the payments from these mortgages". If the bank then fails, the insolvency administrator says: "The mortgages belong to me." So they're sold to an empty shell with no employees, no other debts and no purpose other than to hold these mortgages (**special purpose vehicle**). Now the bank may fail: the mortgages aren't there any more (**bankruptcy remote**). This only works if the sale is a real one (**true sale**) and not a disguised loan.

**Then comes the clever part.** Investors differ: a pension fund wants certainty, a hedge fund return. Instead of giving all of them the same, you form a queue. All payments received go first to the front (*senior*), then to the middle (*mezzanine*), and what's left to the end (*equity*). Losses hit in the reverse order. From loans with a medium risk come some very safe and some very dangerous securities. No risk has disappeared: it has been *sorted*.

**What does everybody get out of it?** The bank: money for new loans, less capital tied up, less risk. The investor: access to something they'd otherwise never be able to buy. The borrower: often lower interest.

**And what can go wrong?** Whoever grants a loan and resells it tomorrow no longer looks so closely. This one sentence explains half of the crisis of 2008. Since then the seller has usually had to keep 5% of the risk.

## In detail
**Securitisation** turns illiquid claims (mortgages, car loans, card balances) into tradable bonds. A bank that would have waited thirty years for its money gets it today, and an investor can take part in thousands of loans without ever seeing a borrower.

## The steps and the parties
1. The **originator** (a bank, a car maker) grants loans.
2. It sells a pool of loans to a **special purpose entity** (SPE, SPV), a company with no employees and no other business.
3. The SPE pays with money from the sale of bonds, the **asset-backed securities (ABS)**.
4. The **servicer** (often the originator, for a fee) collects payments and deals with late payers.
5. The **trustee** guards the rights of investors and distributes the money according to the contract.
6. The **underwriter** structures and places the bonds, **rating agencies** judge them, and sometimes a guarantor or a swap partner takes part.

## Why a separate company?
The heart of the matter is the **true sale**. The loans no longer belong to the originator, so if it goes bankrupt, its creditors cannot touch them (**bankruptcy remoteness**). The ABS can therefore have a better rating than the bank that created it. A secured bond of the company itself would not achieve this: in a bankruptcy its collateral could be blocked for years.

## Who gains?
| Originator | Investor | Economy |
|---|---|---|
| cheaper funding, capital is released | access to new risks | more credit, lower costs |
| fee income | choice of the risk level (tranche) | risk is spread |
| risk transfer | liquidity | dangers: opacity, weaker incentives |

## Two ways to pass on the money
Pass-through :: Every investor receives a proportional share of all payments. All have the same risk.
Pay-through, tranched :: Payments are distributed by priority: the **waterfall**.

**Credit tranching** (subordination): losses hit the lowest slice first. **Time tranching**: repayments of principal are directed so that short and long bonds arise.

!! Example: waterfall of losses
Pool 100 million: senior tranche A 80, mezzanine B 14, equity C 6.
| Loss in the pool | C loses | B loses | A loses |
|---|---|---|---|
| 4 | 4 (67%) | 0 | 0 |
| 10 | 6 (100%) | 4 (29%) | 0 |
| 25 | 6 | 14 (100%) | 5 (6%) |

The senior tranche is safe as long as fewer than 20% of the principal is lost. The equity tranche is the first loss; its reward is what remains at the end.
!!

## Credit enhancement: sources of safety
**Internal**
Subordination :: See above.
Overcollateralisation :: The pool is larger than the bonds: 105 of loans for 100 of bonds.
Excess spread :: Borrowers pay 7%, bonds and costs need 5%: the difference of 2% covers losses first.
Reserve account :: Cash set aside at the start or from the excess spread.
Shifting interest, triggers :: If losses exceed a limit, repayments go only to the senior tranche (**early amortisation**, lockout).

**External:** guarantee of a bank, letter of credit, bond insurance. Only as good as the guarantor, which shows precisely in a crisis.

## Kinds of ABS
| Collateral | Repayment | Special features |
|---|---|---|
| Residential mortgages (RMBS) | amortising, early repayment possible | see mortgages |
| Commercial mortgages (CMBS) | balloon at the end, **call protection** | few large loans; DSCR and LTV of the property count; servicer for problem loans |
| Car loans | amortising, short, little early repayment | value of the car falls quickly |
| Credit card receivables | **revolving**: during a lockout period repayments buy new receivables, then they go to investors | monitored: payment rate, yield, losses |
| Student loans | long, deferral | partly guaranteed by the state |
| Solar and equipment leases | regular payments | long lives, environmentally motivated investors |
| Corporate loans (CLO) | actively managed | see CDO |
| Trade receivables, royalties, whole businesses | various | wherever future payments can be estimated |

If the pool amortises, principal returns continuously. If it does not (cards), the originator can replace what has been repaid.

## Covered bonds: the older alternative
Issued by the bank itself; the loans stay on its balance sheet but are separated legally (**cover pool**). The investor has a claim on the bank **and** on the pool (**dual recourse**). Bad loans must be replaced. In case of trouble: *hard bullet* (default if not paid on the day), *soft bullet* (extension by about a year), *conditional pass-through*. Because the bank keeps the risk, it chooses borrowers carefully; losses for investors have practically not occurred in over 200 years. In return yields are low and the bank saves no capital.

## How the performance is measured
Delinquency (30, 60, 90 days), cumulative losses, **weighted average coupon** (WAC), **weighted average maturity** (WAM), **weighted average life** (WAL: average time until a unit of principal is repaid), excess spread as a three-month average, and prepayment speed.

## The waterfall in numbers
!! Example
Pool 100 million, average interest 7%. Senior 80 at 4%, mezzanine 14 at 7%, equity 6. Fees 0.5%.
*Good year* (loss 0.5): income 7.0 − fees 0.5 = 6.5; senior 3.20; mezzanine 0.98; left 2.32; minus loss 0.5: equity 1.82 = **30%**.
*Bad year* (loss 5): 6.5 − 4.18 = 2.32: absorbs 2.32 of the 5; the remaining 2.68 reduce equity from 6 to 3.32. Mezzanine and senior notice nothing.
*Two more like that:* equity is gone, mezzanine starts to lose; senior only after losses of around 20 plus excess spread.
!!
Excess spread :: The difference between income and what investors receive: the first line of defence.
Overcollateralisation :: More loans than bonds: 104 for 100.
Servicer :: Collects payments, sends reminders: if it fails, a backup must be ready.
` },
    mortgage: {
      t: 'Mortgages, prepayment and mortgage-backed securities', d: 'kinds of loans, payment formula, prepayment, pass-throughs, OAS, negative convexity',
      x: String.raw`
## From the ground up
You buy a house and borrow 200,000 for thirty years. Each month you pay the same amount: about 1,013 at 4.5%. In the first month 750 of this is interest and only 263 repayment. In the last month it's the other way round. This shifting mixture is called an **annuity**, and it explains why after ten years people are astonished at how little they've repaid.

**What makes a mortgage special as an investment?** You, the borrower, have a right that costs you nothing in many countries: to repay whenever you want. You move house: repaid. Interest rates fall to 3%: you take out a cheaper loan and repay the old one. For you it's a gift. For whoever has *lent* the money, it's an annoyance: they get their money back exactly when it can only be reinvested at a lower rate. And if rates rise, you of course keep your cheap loan as long as possible: then the lender would like the money back but doesn't get it. *Whatever happens to interest rates, the timing is wrong for the lender.* This is called **negative convexity**.

**How do you estimate how fast people repay?** You observe large numbers. Per year perhaps 6% move or sell, regardless of rates. If market rates are 1.5 points below the old one, it's 30 to 40%. But not everyone reacts: some don't notice, don't have the creditworthiness, or have already had several opportunities (**burnout**). The measure: **CPR** (share repaid early per year) or relative to a standard pattern (**PSA**).

**A bundle of these mortgages** is called a **mortgage-backed security**. In the simplest version (**pass-through**) everything that comes in is passed on in proportion. In the US the big agencies guarantee that the loans are repaid: then there's no credit risk, *only* the timing risk just described. For this investors want a surcharge. Which part of the surcharge is payment for the option and which part is a real extra? The **option-adjusted spread** separates the two, with the help of thousands of simulated interest paths.

## The loan
A **mortgage** is a loan secured by property. If the borrower stops paying, the lender may have the property sold (**foreclosure**). In a **recourse** loan the lender may also reach for other assets; in a **non-recourse** loan it may not, and a borrower whose house is worth less than the debt has a reason to hand over the keys (**strategic default**).
$$LTV=\frac{\text{loan}}{\text{value of the property}},\qquad DTI=\frac{\text{debt payments}}{\text{income}}$$
**Kinds:** fixed rate for the whole term (usual in the USA); adjustable (**ARM**), often after some fixed years; interest-only for a period; negative amortisation, where the debt grows; balloon. **Quality:** prime, Alt-A (weak documentation), subprime. **Agency** loans meet the standards of Fannie Mae, Freddie Mac or Ginnie Mae.

## The payment
$$A=\frac{M\cdot i}{1-(1+i)^{-n}}$$
with loan $M$, monthly rate $i$, number of months $n$.

!! Example
200,000 at 5% over 30 years: $i=0.4167\%$, $n=360$: $A=1{,}073.64$. First month: interest 833.33, repayment 240.31. In total 386,512 are paid, almost half of it interest. After ten years 162,684 are still owed: in a third of the time less than a fifth has been repaid.
!!

## The option in every mortgage
American borrowers may repay early at any time, usually free of charge. That is a **call option** in the hands of the borrower.

**Why are loans repaid early?**
- *Refinancing*: rates have fallen. By far the strongest reason. The relation is S-shaped: up to an advantage of about half a percentage point little happens, then a great deal, and in the end everyone who is able to has reacted.
- *Sale of the house* (**turnover**): new job, divorce, season (more in summer).
- *Default*: the guarantor repays.
- *Voluntary partial repayment* (**curtailment**).

**Burnout:** a pool that has already lived through a period of low rates reacts more weakly to the next one: those who react quickly have already gone. **Media effect, ageing (seasoning)**: new loans are rarely repaid.

## Measuring speed
$$SMM=\frac{\text{early repayments of the month}}{\text{opening balance}-\text{scheduled repayment}},\qquad SMM=1-(1-CPR)^{1/12}$$
A CPR of 6% corresponds to an SMM of 0.514%. The **PSA** benchmark: CPR rises by 0.2 points per month up to 6% in month 30, then stays constant. "150 PSA" is one and a half times that.

For our loan, first month with SMM 0.514%: $0.00514\cdot(200{,}000-240.31)=1{,}027$ are repaid early, four times the scheduled amount.

## Pass-through securities
Loans are pooled, and investors receive interest and principal in proportion. The **pass-through rate** is lower than the mortgage rate by the fees for servicing and guarantee. Agency securities carry no credit risk, but prepayment risk remains:
Contraction risk :: Rates fall, borrowers repay, and the money has to be reinvested at low rates.
Extension risk :: Rates rise, nobody repays, and the investor is stuck with a low coupon for longer.

Both hurt. So the price curve is bent the wrong way at low rates: **negative convexity**. The price hardly rises above 105 or so, however far rates fall.

**TBA market** ("to be announced"): agency securities are traded forward, without naming the pool. Only six data are agreed (issuer, term, coupon, price, amount, date). The seller delivers the least valuable pools that qualify. **Dollar roll:** sale for this month, purchase for the next one: a kind of repo in which other pools may be returned. **Specified pools**, for example with small loans, cost more, since they are repaid more slowly.

## Pricing: simulation with a prepayment model
A tree is not enough, because the payment today depends on the history of rates (burnout). Therefore:
1. Simulate many paths of interest rates, consistent with today's curve and volatility.
2. For each path, calculate monthly prepayments with the model, and from them the payments.
3. Discount along the path: rates plus a constant spread.
4. Average over all paths. The spread at which the average equals the market price is the **OAS**.

$$\text{option cost}=\text{zero-volatility spread}-OAS$$
A security with a Z-spread of 130 and an OAS of 45 basis points loses 85 to the option of the borrowers. The OAS depends on the prepayment model: different houses obtain different figures for the same bond.

**Effective duration** is calculated with the same model by shifting rates. For high coupons it can be very short, for interest-only strips even negative.

## Two borrowers, two interest worlds
!! Example
200,000 at 4.5%, 30 years: payment $\frac{200{,}000\cdot0.00375}{1-1.00375^{-360}}=1{,}013.37$. After 5 years the balance is 182,316; after 10: 160,179.
*Rates fall to 3%:* new loan over the remaining 25 years of 182,316: 864.56 a month: 149 less for 300 months. Even with fees of 4,000 worth it after 27 months.
*Investor's view:* expected to receive 4.5% for 25 more years; receives 182,316 back and now earns 3%.
!!
CPR 12% :: Single monthly mortality $1-0.88^{1/12}=1.06\%$.
100 PSA :: 0.2% CPR in month 1, rising by 0.2 each month to 6% in month 30, then constant.
` },
    cmo: {
      t: 'CMO tranches', d: 'sequential, PAC and support, floaters, IO and PO, and what each is good for',
      x: String.raw`
## From the ground up
Imagine ten people sharing a taxi. Nobody knows exactly how long the ride will take. A wants to be home quickly, B isn't in a hurry, C would be happy with anything if it's cheap. Instead of everyone bearing the same uncertainty, they agree: "A gets out first, whatever happens. C goes on until the end." The overall journey is the same, but each has something that suits them. A **collateralised mortgage obligation (CMO)** does this with repayments from mortgages.

**Sequential:** the first class gets *all* repayments until it's completely paid off, then the second, then the third. The first is short, the last long. The uncertainty about the speed remains but each class only bears a section of it.

**Two dangers have names.** *Contraction*: rates fall, everyone repays, the investment is over too soon. *Extension*: rates rise, nobody repays, your money is tied up for longer than you thought. Short classes fear the second, long ones the first.

**PAC and support:** some investors want a fixed timetable. This can be promised if somebody else absorbs the deviations. The *planned amortisation class* gets its fixed plan as long as the speed stays within a certain band. If more comes in, the *support class* gets it; if less, the support class waits. The support class therefore bears double uncertainty and needs a much higher yield. When it's used up the PAC loses its protection too (*broken PAC*).

**Splitting interest and principal.** *Principal only (PO)*: you pay 60 for the right to 100, and the sooner it comes the better: you love falling rates. *Interest only (IO)*: you get interest as long as the loans exist: if everybody repays, nothing remains. An IO is one of the few securities whose price *rises* when interest rates rise: hence popular as a hedge.

## In detail
A pass-through has the same uncertain repayment for all. A **collateralised mortgage obligation (CMO)** redistributes this uncertainty: some investors get more certainty, others less. The total risk does not disappear, any more than a cake becomes smaller by cutting.

## Sequential pay
Tranches A, B, C, D: all receive interest, but *all* repayments go to A until it is repaid, then to B, and so on. A is short (contraction risk), D is long (extension risk). Banks buy A, insurers D. A **Z-tranche** (accrual) receives no interest at first; it is added to its principal, and the money goes to the others.

## Planned amortisation class (PAC) and support
The **PAC** has a fixed repayment schedule that is kept as long as prepayment speed stays inside a band, for example between 100 and 300 PSA. The **support** (companion) tranche absorbs the rest:
- faster than planned: the support receives the surplus and shrinks;
- slower: the support waits, the PAC goes first.

As long as there is a support, the PAC is stable. Once it has been used up, the PAC becomes an ordinary tranche ("busted PAC"). The support has the largest risk and the highest yield. **TAC** (targeted): protected only against faster repayment. **VADM**: financed from the interest of the Z-tranche, thus very certain not to be extended.

!! Example
Payments of the month: 12 million of principal. PAC schedule: 5 million. The support gets 7. If only 4 million arrive: the PAC gets all 4, and the missing 1 million is made up later; the support gets nothing. If 20 arrive: PAC 5, support 15.
!!

## Floater and inverse floater
A tranche with a fixed coupon can be split into a floater and an inverse floater: the sum of both coupons, weighted with their sizes, must be the fixed coupon. With 60 of floater and 40 of inverse floater on a 6% tranche: inverse coupon $=\frac{6\%-0.6\,(MRR+m)}{0.4}$; it falls by 1.5 points if the reference rate rises by one. The inverse floater has a very long duration.

## Interest-only (IO) and principal-only (PO)
All interest goes to one investor, all principal to the other.
| | PO | IO |
|---|---|---|
| Receives | principal, bought at a discount | interest on what is still outstanding |
| Rates fall, borrowers repay | gets money earlier: **gains strongly** | interest stops: **loses strongly** |
| Rates rise | loses | often gains |
| Duration | very long, positive | **negative** |

An IO is one of the few bonds whose price rises with interest rates. It serves as a hedge for a mortgage portfolio, and it can lose everything without anybody having defaulted.

## Commercial mortgage-backed securities
Loans on offices, shops, hotels: few, large, non-recourse, with a balloon payment. Prepayment is prevented by a **lockout**, penalties (**yield maintenance**, points) or **defeasance**: the borrower replaces the building by government bonds that produce the same payments. Remaining risks: default, and **balloon risk**: at maturity nobody wants to refinance the building, and the term is extended. The figures to look at are the DSCR (net operating income ÷ debt service, should be well above 1.2) and the LTV.

## Who gets how much, when?
!! Example
Pool 300 million, classes A, B, C of 100 each. Repayments per year at normal speed 40, at double speed 80, at half speed 20 (simplified, constant).
| Speed | A is paid off after | B | C |
|---|---|---|---|
| Half | 5.0 years | 10.0 | 15.0 |
| Normal | 2.5 | 5.0 | 7.5 |
| Double | 1.25 | 2.5 | 3.75 |
*IO on 100 at 5% interest:* with an average life of 7 years about 35 in total; with 3 years 15. If you paid 24: $+46\%$ or $-38\%$ *in total*, without a single borrower having defaulted.
!!
Weighted average life (WAL) :: $\frac{\sum t\cdot\text{principal}_t}{\text{total principal}}$: the usual measure instead of maturity.
Z-tranche :: Receives nothing until the others are paid; interest accumulates.
` },
    cdo: {
      t: 'CDOs and CLOs', d: 'kinds, structure, coverage tests, pricing with one factor, implied correlation, risks',
      x: String.raw`
## From the ground up
You own 100 lottery tickets, but reversed ones: each has a 5% chance of costing you 1. On average you lose 5. Now you divide the pain between three friends: Anna pays the first 5 losses, Béla numbers 6 to 15, Cili everything above. If the tickets are drawn independently, Cili will practically never have to pay: more than 15 out of 100 is almost impossible. Cili would be happy with tiny compensation. That's the magic of a **collateralised debt obligation**: from mediocre loans something almost perfectly safe has been created.

**But now one little thing changes:** the tickets aren't drawn individually but in blocks: either a year is good and hardly any lose, or it's bad and thirty lose *at once*. The average remains exactly 5! But Cili suddenly has to pay. And Anna, who pays the first five, is even slightly better off: in good years she pays nothing. **Correlation moves the danger from the front to the back of the queue**, without changing the total. Whoever sells protection for the senior tranche is really selling a bet on correlation. This was the misunderstanding of 2007.

**Even worse: a CDO of CDOs.** Take the middle tranches of a hundred securitisations and slice again. But middle tranches either survive almost completely or are wiped out together. The "diversification" was an illusion; 80% of it had AAA.

**What remains today:** the **CLO**: loans to around 150 to 250 companies, actively managed, senior parts with little and equity with a lot of risk. Its AAA tranches have never made a loss, even in 2008 and 2020. The reason: real companies from different industries, sound cushions and *tests*: if the value of the loans falls below a threshold, the lower tranches' interest is redirected to the top until things are right again.

## In detail
A **collateralised debt obligation** is a securitisation of corporate debt or of other bonds. Three questions classify it.

## Kinds
| By | Types |
|---|---|
| Collateral | loans: **CLO**; bonds: **CBO**; tranches of other ABS: **structured finance CDO**; CDO tranches: **CDO²** |
| Purpose | **balance sheet** CDO: a bank wants to get rid of risk and capital requirements; **arbitrage** CDO: a manager wants to earn the difference between the yield of the loans and the cost of the tranches |
| Transfer of risk | **cash**: loans are bought; **synthetic**: risk is taken over by CDS, and the investors' money lies in safe securities |
| Management | static or managed (reinvestment period of usually four to five years) |
| Valuation | **cash flow** CDO: coverage tests by par values; **market value** CDO: by market prices, sells when they fall |

## Structure of a typical CLO
!! Example: arbitrage in numbers
500 million of loans with a yield of reference rate + 3.8%.
| Tranche | Size | Cost over the reference rate |
|---|---|---|
| AAA | 310 | 1.3% |
| AA to BBB | 100 | 2.4% |
| BB | 40 | 6.0% |
| Equity | 50 | rest |

Spread income: $500\cdot3.8\%=19.0$. Spread costs: $4.03+2.40+2.40=8.83$. Fees 0.5% of 500: 2.5. In addition the equity is itself invested in loans and thus earns the reference rate on its 50, for example 4%: 2.0. Left for equity: $19.0-8.83-2.5+2.0=9.67$, that is 19% before losses. If 1.5% of the loans per year are lost net, that is 7.5, only 2.17 remain: 4%. The equity holder is the one who lives from good loans.
!!

**Coverage tests** protect the senior tranches:
$$OC=\frac{\text{par value of performing loans}}{\text{tranche}+\text{all senior to it}},\qquad IC=\frac{\text{interest income}}{\text{interest of the tranche}+\text{all senior to it}}$$
If a ratio falls below its limit, payments to the lower tranches are stopped, and AAA is repaid until the ratio is right again.

## What is a tranche worth? The one-factor model
A tranche with **attachment point** $a$ and **detachment point** $d$ loses
$$L_{tr}=\frac{\min(L,d)-\min(L,a)}{d-a}$$
of its principal if the portfolio loses $L$. It is a call spread on the portfolio loss.
1. Take a state $m$ of the economy; the conditional default rate is $PD(m)=N\left(\frac{N^{-1}(PD)-\sqrt\rho\,m}{\sqrt{1-\rho}}\right)$.
2. Given $m$, defaults are independent: the number is binomial (large portfolio: the rate is certain).
3. Calculate the expected tranche loss in each state, and average over all $m$.
4. The fair spread sets the premium leg equal to the protection leg, as for a CDS.

## What does correlation do?
The expected loss of the whole portfolio does not depend on correlation; its distribution among tranches does.
| Higher correlation | Effect |
|---|---|
| Equity | **gains**: more years without any loss |
| Mezzanine | ambiguous |
| Senior | **loses**: more often very many defaults at once |

The equity investor is *long* correlation, the senior investor *short*.

**Implied correlation:** the correlation that makes the model price equal to the market price. *Compound correlation* is taken for each tranche separately; for mezzanine tranches there are sometimes two solutions or none. **Base correlation** is calculated for the equity tranches 0–3%, 0–7%, 0–10%, and rises with the detachment point: the "correlation skew". It shows that the Gaussian copula with one correlation does not describe the world.

## Mezzanine is not "medium"
!! Example: thin tranches
A tranche from 5% to 6%. If the portfolio loses 5%, it loses nothing, with 6% everything. A corporate bond with the same rating would in the event of default lose perhaps 60%. The rating describes the probability (or the expected loss) but not this "all or nothing" character. If such BBB tranches of similar mortgages are packed into a new CDO, all of them survive or all of them fail together: the AAA tranche of the second level is much riskier than it looks. That was the core of the losses of 2007 and 2008.
!!

## Risks
Default of the loans; correlation; interest rate and currency differences between assets and tranches (hedged with swaps); reinvestment at lower spreads; liquidity; quality of the manager; **model risk** in the rating; and conflicts of interest between manager, equity and senior holders. CLOs with corporate loans came through the crisis of 2008 far better than mortgage CDOs: no AAA tranche of a CLO suffered a loss, because the loans were diversified and the tests worked.

## The lottery ticket example calculated
!! Example
100 loans, PD 5% each, loss 1 per default. Tranches 0–5, 5–15, 15–100. Independent, and with one common factor (correlation 0.3):
| Expected loss | Independent | Correlation 0.3 |
|---|---|---|
| Total | 5.00 | 5.00 |
| Anna (0–5) | 4.14 | 2.59 |
| Béla (5–15) | 0.86 | 1.68 |
| Cili (15–100) | 0.00005 | 0.73 |
| Probability that Cili pays | 0.004% | 7.8% |
!!
Overcollateralisation test :: Loans ÷ senior debt, e.g. $\frac{400}{310}=1.29$ against a limit of 1.22.
Arbitrage and balance sheet CDO :: Earns the difference between loan income and financing; frees up the bank's capital.
Synthetic :: Risk not through purchase but through CDS sold.
` },
    transfer: {
      t: 'Ways to pass on credit risk', d: 'loan sales, syndication, guarantees, derivatives, securitisation, originate to distribute',
      x: String.raw`
## From the ground up
Once a bank was like a farmer who eats what they grow: grant loans, keep them, live on the interest. Today many are more like a factory: produce, package, sell. Between these two poles there are many ways of getting rid of a risk that you've taken on, and each answers a different question.

**Do I want to share the risk or get rid of it?** *Syndicate*: ten banks lend together from the outset, because 2 billion is too much for one. *Sell*: the loan goes to somebody else, with or without the customer's consent. *Participation*: the customer notices nothing: the bank passes on payments; the buyer then has *two* risks: customer and bank.

**Do I want to keep the loan, but not the danger?** *Guarantee*, *credit insurance*, *CDS*. The customer stays, the relationship isn't disturbed, only the default is passed on. For this a new danger arises: will the insurer pay?

**Do I need money or just less risk?** With a sale or a securitisation cash comes in. With a CDS or a guarantee it doesn't: the loan still has to be financed. In a **credit-linked note** the investor pays in cash up front and gets back less if the borrower fails: thus no risk of the insurer not paying.

**Do I want to reduce capital?** The regulator accepts this only if the risk is *really* gone. Securitisations in which the bank silently stood ready to buy everything back in an emergency were a trick, and in 2007 it came home: the banks had to take back hundreds of billions.

**The human side** of all these ways: whoever passes on risk has less reason to be careful (*moral hazard*), and whoever sells knows more than the buyer (*adverse selection*). The remedies are always the same: keep a share, disclose data, have the right to give back bad loans.

## In detail
Traditionally a bank kept a loan until it was repaid (**buy and hold**). Since about the 1980s it has been able to separate the *relationship* with the customer from the *risk*.

## The traditional tools
Guarantee and insurance :: A third party pays if the borrower does not.
Netting :: Claims and debts with the same partner are set off.
Collateral, marking to market :: Losses are settled regularly.
Early termination, put :: The bank may end the loan after a downgrade.
Reassignment :: The claim is passed on to another.
Loan sale :: The loan is sold. *Assignment*: the buyer becomes a contractual partner. *Participation*: the buyer has a claim only on the bank and does not appear to the borrower.
Syndication :: Several banks grant the loan together from the start. **Firm commitment**: the lead bank guarantees the amount. **Best efforts**: it only tries. Fees for the arranger.

## The modern tools
| Tool | Transfers | Stays with the bank |
|---|---|---|
| CDS | default | interest rate risk, customer, funding |
| Total return swap | default and all price changes | customer, legal ownership |
| Credit-linked note | default, and the investor's cash serves as collateral | customer |
| Credit spread option | widening of the spread | rest |
| Cash securitisation | everything including funding | servicing, reputation, perhaps the equity tranche |
| Synthetic securitisation | default of a slice | funding, customer |
| Covered bond | *nothing*: only funding | the whole risk |

**Significant risk transfer (SRT):** the bank keeps the loans, and investors sell protection for the first or second slice of losses. It lowers the capital requirement without the customer noticing. Popular again in recent years, with credit funds as investors.

## Originate to distribute
**Advantages:** banks grant more loans with the same capital; risks go to those who can carry them better; borrowers obtain lower rates; liquid prices exist.
**Dangers:** whoever passes on the risk examines less (**moral hazard**); the chain between borrower and investor becomes long, nobody knows the borrower any more; banks earn from volume instead of quality.

**Did it go wrong in 2007?** Strictly speaking, much of the risk had *not* been passed on. Banks had kept senior tranches, had promised liquidity to their own vehicles (**conduits, SIVs**), and took loans back to protect their reputation. If the risk had really been spread, banks would have been less affected.

## What was changed afterwards
- **Risk retention** of at least 5% by the originator ("skin in the game").
- Data on each single loan for investors, who must examine it themselves.
- Higher capital requirements for resecuritisation.
- A simpler standard: "simple, transparent, comparable" (STC) with lower capital.
- Central clearing and reporting for CDS.

## When does transfer make sense?
If (1) the market pays more for the risk than it costs the bank in capital; (2) concentration is reduced; (3) the information problem is small, that is, the buyer can judge the loan; and (4) relations with the customer do not suffer. For small companies without public data the third point usually fails, which is why such loans stay in banks or go to private credit funds that examine them on their own.

## Which tool for which problem?
| Problem | Tool | Money comes in? | Remaining risk |
|---|---|---|---|
| Loan too large for one bank | Syndication | only your share goes out | your share |
| Concentration in one customer, relationship important | Single-name CDS, guarantee | no | protection seller |
| Needs funding | Securitisation, covered bond | yes | first loss piece; with covered bonds everything |
| Too much capital in good company loans | Synthetic securitisation | partly | senior part |
| Bad loans | Sale to a specialist | yes, at 20 to 50% | none |
| Export to a difficult country | Export credit agency | no | 5 to 15% deductible |
!! Example: saving capital
Loans of 1,000 million, capital 8% = 80. Investors take over losses between 0 and 7% for 9% a year: costs 6.3 million. Remaining capital for the senior part about 15: 65 freed. If the bank earns 12% on capital: 7.8 against 6.3: just worth it, *and* it's insured against losses of up to 70 million.
!!
Covered bond :: The loans stay in the bank's balance sheet but are reserved for holders of the bond: two claims at once: against the bank and the cover pool.
` },
    subprime: {
      t: 'Subprime: how a chain of incentives broke', d: 'the seven frictions, structure of the deals, ratings, short-term funding, course of the crisis',
      x: String.raw`
## From the ground up
Follow *one* mortgage. In 2006 Maria, who earns 2,200 dollars a month, wants to buy a house for 300,000. A **broker** earns a commission as soon as she signs; whether she'll pay isn't his concern. He suggests a loan: 7% for the first two years, 10% thereafter, no down payment. "And after two years you simply refinance, houses are always rising." The **lender** sells the loan after three weeks to an investment bank. It earns from quantity. The **investment bank** puts 4,000 such loans together, and earns from packaging. The **rating agency** earns only if the deal goes through, and its model knows data from years in which prices always rose. The **fund manager** buys because it's AAA and brings 0.3% more than the others. The **pensioner**, whose money it is, knows nothing about any of this.

**Everybody behaved sensibly from their own point of view.** No conspiracy was needed. Each link knew a little less than the one before, each was paid for *volume* and not for *quality*, and each relied on somebody else having checked.

**The structure rested on a single assumption**: house prices don't fall throughout the country at the same time. As long as they rose, Maria could always refinance or sell. No default, therefore excellent statistics, therefore easier credit, therefore higher prices. When prices stood still in 2006, the machine ran in reverse: no refinancing, 10% interest, default, forced sale, falling prices, more defaults.

**Why did it become a world crisis?** Total losses on these loans were of the order of a few hundred billion: comparable to a bad day on the stock market. But they sat in institutions with 30-fold leverage, financed *from day to day*, and nobody knew who had how much. When you don't know who's ill, you shake hands with no one. The loss was the match; short-term funding was the straw.

## In detail
Between 2001 and 2006 lending to American borrowers with weak credit grew from under 200 to over 600 billion dollars a year. In the end almost all mistakes came together that are possible in securitisation.

## The borrowers and their loans
Subprime: FICO score below about 620 to 660, late payments in the past, small down payment. Typical loan: **2/28 hybrid ARM**, two years with a lower fixed rate, then 28 years with reference rate + 6%. After two years the payment jumped by a third or more. The plan was to refinance before, with a house that had become more expensive. As long as prices rose, this worked, and defaults remained low: the data looked wonderful. When prices stopped rising in 2006, refinancing was no longer possible.

Predatory lending :: Loans that harm the borrower: excessive fees, false information, repeated refinancing (**loan flipping**).
Predatory borrowing :: The reverse: false information by the borrower about income or use ("liar loans").

## Seven frictions along the chain (Ashcraft and Schuermann)
| Between | Problem | Remedy |
|---|---|---|
| 1. Borrower and originator | borrower does not understand the loan, or lies | consumer protection, checks |
| 2. Originator and arranger | originator knows more about loan quality | due diligence, buy-back obligation, originator's capital |
| 3. Arranger and third parties | arranger knows more than rating agency, warehouse lender, manager | reputation, haircuts |
| 4. Servicer and borrower | borrower does not maintain the house if it will be lost anyway | escrow accounts for taxes and insurance |
| 5. Servicer and third parties | servicer earns longer if a case is drawn out | rating of the servicer, master servicer |
| 6. Asset manager and investor | investor relies on the manager, who buys on ratings alone | mandates, performance control |
| 7. Investor and rating agency | agency paid by the issuer; models are published and can be optimised against | reputation, disclosure |

All seven have the same root: **one side knows more than the other, and is paid for volume, not for quality.**

## The structure of a deal
Tranches from AAA to BB, protected by subordination, overcollateralisation and excess spread. Because a subprime pool brings 2 to 2.5% of excess spread, only a small equity tranche was needed. Weak point: *the first loss was borne by a spread* that disappears as soon as loans are repaid early or default. About 80% of a pool of poor loans became AAA.

**How were the ratings obtained?** Agencies estimated expected loss from the characteristics of the loans and multiplied it by a factor for bad times. Two assumptions were wrong: that house prices do not fall *nationwide*, and that mortgages in California and Florida are nearly independent. Both were true for 60 years of data.

## The second stage
BBB tranches, for which there were few buyers, were collected into CDOs, and 70% or more of these became AAA again. Losses of about 20 to 25% in the subprime pools were enough to destroy the BBB slice completely, and with it "AAA" of the second stage.

## The fuel: short-term money
SIVs and conduits held long-term ABS and financed them with commercial paper of some weeks. Investment banks financed themselves with overnight repo. When doubts arose, nobody extended:
- **June 2007:** two Bear Stearns hedge funds collapse.
- **August 2007:** BNP Paribas freezes funds, "no price can be found"; ABCP market shrinks by a third.
- **September 2007:** run on Northern Rock, financed largely on the market.
- **March 2008:** Bear Stearns is sold with help from the central bank.
- **September 2008:** Fannie Mae and Freddie Mac are taken over by the state, Lehman files for bankruptcy, AIG is rescued, a money market fund "breaks the buck", the interbank market stands still.
- **After that:** capital injections, guarantees, near-zero interest rates, purchases of securities by central banks, and a worldwide recession.

## What was learnt
1. A rating is no substitute for one's own examination.
2. Incentives matter more than models: who loses if the loan fails?
3. Diversification does not help against a common cause.
4. Long-term assets financed with overnight money are a bank without deposit insurance.
5. What has never happened in the data can still happen, all the more if everyone relies on its not happening.

## Maria's arithmetic
!! Example
300,000 without a down payment, 30 years. At 7%: 1,996 a month: 91% of her income. (In the application 5,500 was stated: "stated income".) At 10% after two years: 2,608 a month: impossible.
*House +10% a year:* after two years 363,000: refinance, even with 60,000 left over. *House ±0:* balance about 293,700 plus fees: no new lender. *House −20%:* 240,000 against 293,700: she'd be paying for something that isn't there: hands in the keys. Loss for the pool after foreclosure costs of 20%: $293{,}700-192{,}000=101{,}700$: **35%**.
If 40% of 4,000 borrowers do this: pool loss 14%: a BBB tranche from 4 to 7% is *entirely* gone; AAA with 20% cushion still intact but unsaleable.
!!
ABCP conduit, SIV :: Vehicles that financed long-term securities with paper of 30 to 90 days: a bank run without a bank.
` },
    eqlinked: {
      t: 'Equity-linked and other structured products', d: 'building blocks, principal protection, reverse convertibles, wrappers, how the bank prices them',
      x: String.raw`
## From the ground up
A customer comes to the bank: "I'd like to profit when shares rise, but not lose anything if they fall." The adviser smiles: "We have something." It sounds like magic but is a kit. Take 100 euros. For about 86 you buy a zero-coupon bond that will be worth 100 in five years: that's the *protection*. The remaining 14 buy an option on the share index: that's the *opportunity*. After costs perhaps 12 are left for it, and if a full option costs 20, the customer gets 60% of the increase. A **structured product** isn't more than this: bond plus options, in one wrapper.

**The second family is the opposite.** "I'd like more interest." The bank offers 9% instead of 3%. Where do the 6% come from? The customer has *sold* an option without this being stated clearly: if a certain share falls below 70, they get the share instead of their money. They have written insurance against a crash, and the interest is the premium. This is called a *reverse convertible*. It's not a bad product, but it's not a "bond with high interest" either.

**How to look through every such product.** Three questions. *When do I receive less than my money back?* (Then you've sold an option.) *What do I give up?* (Dividends, everything above a limit.) *Who owes me?* It isn't the share but the *bank*: those who held "100% protected" certificates from Lehman lost almost everything in 2008.

**What does it cost?** The sum of the parts is typically 1 to 4% lower than the selling price; the difference is the bank's income. It doesn't have to be disclosed everywhere, but can be calculated. And the more complicated the conditions (worst of three shares, barrier, early redemption), the harder it is to compare, and the higher the margin on average.

## In detail
A **structured product** packages a bond and one or more derivatives into one security. For small investors it opens doors to options; for the bank it is a well-paid source of funding.

## The building kit
$$\text{product}=\text{zero-coupon bond}+\text{options bought}-\text{options sold}$$
| Product | Components | Behaviour |
|---|---|---|
| **Principal-protected note** | zero + call on an index | no loss at maturity, part of the gain |
| **Capped note** | zero + call − call with a higher strike | larger participation, but limited |
| **Reverse convertible** | bond with a high coupon − put | high interest; if the share falls, the investor receives shares |
| **Discount certificate** | share − call | cheaper than the share, limited gain |
| **Bonus certificate** | share + down-and-out put | bonus as long as a barrier is not touched |
| **Autocallable (express)** | bond − knock-in put + digital options | repaid early with a premium as soon as the index stands above its starting level |
| **Range accrual** | bond with digitals | interest only on days when a rate lies in a range |
| **Credit-linked note** | bond − protection | principal falls if a third party defaults |
| **Leveraged (constant leverage)** | daily adjusted multiple | loses in choppy markets through daily adjustment |

!! Example: how much participation?
Five years, rate 4%. A zero with a face value of 100 costs 82.19. Of the remaining 17.81 the bank keeps 2 for costs. An at-the-money call on the index costs 20. So $\frac{15.81}{20}=79\%$ of a call can be bought: the investor gets back 100 plus 79% of the rise. If rates are at 1%, the zero costs 95.15, only 2.85 is left, and after costs almost nothing. That is why such notes vanish in times of low rates, or replace the call by a cheaper one: capped, on an average (Asian), or on an index without dividends.
!!

**"Protected" is relative:** protected is the nominal amount at maturity, not its purchasing power, and only if the bank survives. Buyers of Lehman certificates learned this in 2008. Before maturity the price can be well below 100.

## Wrappers
The same payoff can be a bond, a certificate, a deposit, a fund or a life insurance policy. The wrapper decides on taxation, access for private investors, protection by deposit insurance, and transparency. Tax reasons are often the true origin: turning interest into a capital gain, postponing taxation, avoiding a transaction tax.

## Products in the world
In the USA: notes with buffer, autocallables, registered annuities linked to an index. In Europe: certificates of all kinds, with millions of listed series in Germany. In Asia: accumulators (the buyer has to take shares at a discount every day, twice as many if the price falls: "I kill you later"), equity-linked notes on the worst of several shares.

## How the bank prices
1. Decompose into elementary parts.
2. Value each part: closed formulas for vanilla and simple barriers, otherwise a grid (partial differential equation) or simulation.
3. Use the volatility surface, since barriers and digitals depend on the skew.
4. Add the funding advantage: the bank pays its investors less than on an ordinary bond.
5. Add costs for hedging and a margin.

Studies regularly find issue prices 2 to 5% above the fair value, and more with greater complexity. The value estimated by the issuer has to be stated in many countries today.

## Questions before buying
1. Which options am I *selling*? A high coupon always means that I am.
2. What do I get in the worst case, and in the most probable one?
3. Who owes me the money?
4. What would the parts cost separately?
5. Can I sell before maturity, and at what spread?

## Taking a product apart
!! Example: "9% bond" on a share
Price 100, one year, coupon 9, share at 100, barrier-free strike 85: if the share is below 85 at the end, the customer receives 1.176 shares (= 100 ÷ 85) instead of 100. Rate 3%, volatility 35%.
*Components:* bond $\frac{109}{e^{0.03}}=105.78$; sold: 1.176 puts with strike 85: $1.176\cdot5.76=6.78$. Fair value **99.0**: margin 1.0.
| Share at the end | Receives | Total return |
|---|---|---|
| 130 | 109 | +9% |
| 90 | 109 | +9% |
| 78.0 | 91.8 + 9 | +0.8% |
| 60 | 70.6 + 9 | −20.4% |
Probability of being below 85: about 35% risk-neutrally: "9% interest" is paid for with a one in three chance of shares in a loser.
!!
Autocallable :: Ends early if the share is above a mark on an observation day: the most common structure: high coupon, but it ends when things go well and lasts when they go badly.
Participation rate, cap, buffer :: Share of the increase; upper limit; first X% loss borne by the bank.
` },
  },
});
