/* Magánvagyon: ügyfél, tőkeszükséglet, adó, kockázatok, biztosítás, koncentrált pozíciók, vagyonátadás, családi vagyonkezelés. */
KT.theory('wealth', {
  sym: [],
  mods: {
    client: {
      t: 'Private clients and how they are advised', d: 'differences from institutions, information, wealth tiers, business models, fees, regulation, communication',
      x: String.raw`
## From the ground up
A pension fund never rings at eleven at night because it has read something on the internet. It never divorces, doesn't quarrel with its brother about the inheritance, and doesn't die. A private client does all of this. That is the difference between institutional and private asset management: mathematics is the same, but the "investor" is a person whose life changes, who has feelings about money, and who pays tax on it.

**The most important tool is the conversation.** What a client says ("I want a good return with little risk") is almost useless: everybody wants that. What helps are questions about experiences: *What did you do in March 2020? What would you do differently today? What should the money make possible? What are you afraid of? Who else decides?* Behind the wish for "security" there may be the childhood of someone whose parents lost everything; behind the wish for "return" the comparison with a brother-in-law. Whoever doesn't know this will recommend the right portfolio to the wrong person.

**Three measures of risk that should not be confused.** *Capacity*: how much loss can the plan bear before goals are at stake? This is calculated. *Tolerance*: how much is somebody willing to bear? Is asked and observed. *Perception*: how risky does it seem to them right now? Changes with the news. An adviser has to change perception by explanation, respect tolerance, and never exceed capacity.

**What is good advice worth?** Studies estimate that less comes from selecting securities than from three other things: tax, discipline (not selling at the bottom) and a sensible plan. The adviser's most profitable hour in ten years is probably the one in which they talked the client out of something.

**How is it paid for?** By commission (cheap for those who do nothing, but tempts to trade), as a percentage of assets (aligned, but tempts not to recommend paying off debts), by hourly fee or lump sum (neutral, but deters small clients). No model is free of conflict: what matters is that it is *disclosed*.

## In detail
Private wealth management is finance with a face: the same theory, but with taxes, feelings, families and a finite life.

## Private or institutional?
| | Private | Institution |
|---|---|---|
| Goals | several, unclear, changeable | defined |
| Horizon | life, then heirs | often endless |
| Taxes | decisive | often none |
| Decision | one person or a couple | committee, policy |
| Behaviour | emotions | procedures |
| Size | small, less access | large |

## What must be known?
Personal :: Family, health, education, plans, values, experience with money, source of wealth (also because of **money laundering** rules).
Financial :: Assets, debts, income, spending, pension claims, insurance, property, business.
Tax and legal :: Residence, citizenship, wills, marital property.
**Risk tolerance** = willingness (questionnaire, conversation, past behaviour), **risk capacity** = ability (objective), **risk perception** = subjective view of a situation, changes with mood. Questionnaires without conversation measure the weather of the day.

## Tiers
Mass affluent :: About 0.1 to 1 million: standard solutions, digital advice.
High net worth :: 1 to 30 million: individual portfolios, tax planning.
Very high :: From about 5 to 10 million: several specialists, alternatives.
Ultra high :: Above 30 million: **family office**, companies, cross-border, philanthropy. Limits differ by provider.

## Who offers advice?
Private banks, wirehouses, independent advisers, trust companies, multi-family offices, **robo-advisers** (questionnaire → ETF portfolio → automatic rebalancing).
| Fee | Conflict |
|---|---|
| Percentage of assets | against repaying debt or buying a house |
| Commission | against little trading |
| Hourly, fixed | against long conversations |
| Performance-based | in favour of risk |
**Fiduciary** (best interest of the client) or **suitability** (product merely suitable): an important difference that few clients know. Europe (MiFID II): independent advice without commissions; suitability test; disclosure of costs.

## Communication
Plain words, amounts instead of percentages ("a loss of 120,000 in a bad year"), pictures of outcomes rather than volatility. Educate: what is inflation, why diversify? Listen first. Difficult moments: crash, death, divorce, sale of the company.
!! Example: reading between the lines
"I want no risk, but 6%." Not a contradiction to be laughed at, but the beginning: what is the 6% for? If the goal needs only 3%, the wish disappears. If it needs 6%, the discussion is about saving more, working longer, or spending less.
!!

## Success
Client: goals reached (probability), process understood. Adviser: retention, referrals, share of the client's assets, growth, compliance. **Ethics:** elderly clients with declining faculties need prior arrangements (power of attorney, trusted contact).

## A risk profile from three sides
!! Example
Client: 52, surgeon, 1.4 million invested, income 180,000, wants to stop at 62 with 90,000 a year.
*Capacity:* need at 62 about 2.2 million; at 3.5% growth and 40,000 saved a year: $1.4\cdot1.411+0.04\cdot11.73=2.44$: reserve about 10%: moderate. *Tolerance* (questionnaire): "growth-oriented". *Behaviour:* sold half in 2020 at the bottom. Conclusion: observed behaviour outweighs the questionnaire: 45% shares instead of 70, with a separate safe reserve for the first three years.
!!
Client segments :: Mass affluent (roughly 0.1 to 1 million), high net worth (above 1), very high (above 5), ultra high (above 30 to 50): different services and different problems (from "will it be enough?" to "how do we remain a family?").
Robo-advice :: Questionnaire → ETF portfolio → automatic rebalancing: 0.2 to 0.5%. Strong in discipline, weak in unusual lives.
` },
    capital: {
      t: 'Goals, human capital and capital sufficiency', d: 'life stages, economic balance sheet, saving, retirement mathematics, Monte Carlo, policy statement, goals-based plan',
      x: String.raw`
## From the ground up
What is the most valuable thing a 28-year-old owns? Not the 8,000 in the bank account, but the ability to work for another 37 years. If the salary is 45,000 and rises a little, its present value is over a million. This **human capital** appears on no statement, and yet it determines everything: how much one may borrow, how boldly invest, how much insurance is necessary.

**Life as an exchange.** At the beginning one has much human and hardly any financial capital. Each year of work transforms some of the first into the second. On the day of retirement the first is used up, and the second must last. Saving is therefore not "sacrifice" but the translation of labour into later freedom. That is why the *savings rate* is more important than return for the first fifteen years, and return more important than the savings rate for the last ones.

**Human capital has a character too.** The salary of a civil servant resembles a bond: whoever has it can hold more shares. The income of a stockbroker is itself a share: they should be cautious with the rest. And whoever invests savings in the shares of their own employer doubles the same bet: if it goes wrong, job *and* savings are gone.

**Will it be enough?** This is the question clients really have. The simplest answer: calculate with average return. It is dangerous, because the *order* of returns matters. If one withdraws money and the bad years come first, one has to sell a lot at low prices, and the recovery finds little left. Two people with the same average return may end with 2 million and with nothing (**sequence risk**). Hence one simulates thousands of lives and asks: in how many does the money last? 85% is not a grade but a conversation: "in 15 of 100 futures you would have to reduce expenses; would that be possible?"

**Goals instead of a mean value.** People don't think in volatility but in purposes. The roof over one's head should be safe with 97%, the trip around the world with 60. For each goal its own portfolio: together it isn't mathematically optimal, but everybody understands it and sticks to it.

## The life-cycle model
People wish to consume steadily, but earn unevenly. So: borrow when young, save in the middle, spend in old age.
| Stage | Financial capital | Human capital | Focus |
|---|---|---|---|
| Education | small | highest | invest in oneself |
| Early career | begins | high | life insurance, emergency reserve |
| Career, family | grows | falling | house, children, pension |
| Peak | large | small | save much, reduce risk |
| Pre-retirement | largest | nearly nil | tax, pension planning |
| Early, late retirement | shrinks | nil | withdrawal, longevity, care, heirs |

**Human capital:** present value of future income, weighted with survival:
$$HC_0=\sum_{t=1}^{N}\frac{p_t\,w_{t-1}(1+g)}{(1+r_f+y)^t}$$
$p_t$: probability of being alive, $y$: surcharge for the risk of the occupation (2% civil servant, 8% start-up employee).
!! Example
Salary 60,000, growing 3%, five more years, discount rate 6%, survival about 99.5% each year. $HC\approx58{,}010+56{,}087+54{,}227+52{,}429+50{,}690=271{,}440$.
!!
**Economic net worth** = financial + human capital + present value of pension claims − present value of planned spending and bequests.

## How much is enough?
**Deterministic:** spending 60,000 today, inflation 2%, return 5%, 30 years. Real rate $\frac{1.05}{1.02}-1=2.94\%$. With payments at the beginning of each year:
$$60{,}000\cdot\frac{1-1.0294^{-30}}{0.0294}\cdot1.0294=1.22\text{ million}$$
**Mortality tables:** each year's spending × probability that at least one spouse is alive: $p_J=p_A+p_B-p_Ap_B$.
**Monte Carlo:** thousands of paths; result a **probability of success**: 75 to 90% is usual. 100% means leaving too much unused.
Rules of thumb: withdraw 4% at the beginning, then adjust for inflation.

## Sequence risk
!! Example: the same returns in a different order
100 of assets, withdrawal of 6 at the end of each year, returns −20%, +5%, +25%: $74\to71.7\to83.6$. Reversed +25%, +5%, −20%: $119\to118.95\to89.2$. The average return is identical, the difference is 5.6. In the savings phase it is the other way round.
!!
Protection: cash reserve for two to three years, flexible spending, annuity.

## Goals
Planned (retirement, house, education) and unplanned (illness, repair). Quantify: amount, date, priority (need, wish, dream), acceptable probability. The adviser puts the unclear ones into words and points out conflicts.

## Portfolio
Traditional: one portfolio according to average tolerance. **Goals-based:** a module per goal; security layer (bonds), market layer, aspiration layer. The sum may be less efficient but is understood and kept to.

## Policy statement for a private person
Background, objectives, parameters (risk, horizon, taxes, liquidity, constraints), strategic allocation, duties (who decides, reviews, monitoring), appendix with modelling. Review yearly and at every turning point in life.

## Sequence of returns
!! Example
500,000, withdrawal of 40,000 at the *end* of each year, returns over three years −20%, +5%, +25% (average +3.3%).
*Bad first:* $500\to360\to338\to382.5$. *Good first* (+25, +5, −20): $500\to585\to574.3\to419.4$. The same three numbers, a difference of 37,000 after three years, and over 25 years perhaps between "legacy" and "ruin". Without withdrawals the order wouldn't matter.
!!
4% rule :: Withdraw 4% in the first year, then adjust for inflation: survived 30 years in nearly all American historical periods; with lower expected returns or longer life 3 to 3.5% is more cautious.
Mortality table :: Weight each future expense by the probability of still being alive: a couple aged 65: that at least one reaches 90: about 45%.
` },
    tax: {
      t: 'Taxes and investing', d: 'kinds of taxes, after-tax returns, accounts, asset location, loss harvesting, withdrawal order, tax efficiency measures',
      x: String.raw`
## From the ground up
Two sisters invest 100,000 for thirty years at 6%. One pays 25% tax on the gain every year, the other only at the end. The first has 375,000, the second 456,000. They had the same investment and the same tax rate. The difference of 81,000 comes solely from *when* tax is paid. The deferred tax remains in the account and works: an interest-free loan from the state. This is the heart of tax-aware investing: **not avoiding, but postponing and placing cleverly**.

**Which gains are taxed how?** Interest and rents usually fully and every year. Dividends often at a reduced rate, but also every year. Price gains only on sale. So a bond fund with 5% interest and a share that rises 5% without a dividend are two completely different investments after tax.

**Three kinds of drawers.** *Taxable account*: pay all the way. *Deferred account*: contributions deducted, withdrawals taxed. *Exempt account*: contributions from taxed money, then never again. With equal tax rates the second and third are mathematically the same! The decision depends on whether your tax rate will be higher or lower later. Whoever is a student today and will be a consultant tomorrow should choose the third.

**What into which drawer?** What is taxed heavily every year (bonds, high-turnover funds, property funds) into the protected ones; shares held for a long time into the taxable one. This **asset location** costs nothing and can bring 0.2 to 0.5% a year.

**Use losses.** If one of ten shares is down, sell it, offset the loss against gains, and buy something similar (not the *same*: "wash sale" rules). The tax isn't cancelled but postponed, because the new purchase price is lower. One should not overestimate it: the gain is the interest on the deferral.

**A warning.** The tax tail must not wag the investment dog. Those who refuse to sell a single share with 40% of their assets because of tax have often saved 20% tax and lost 60% of the price.

## In detail
Not what you earn counts, but what you keep. The aim is not the lowest tax, but the highest wealth after tax.

## What is taxed?
Income (salary, interest, dividends), **capital gains** (when realised, often at a lower rate), wealth or property, consumption, transfer (gift, inheritance). Systems: residence, source, worldwide citizenship (USA).

## Growth under different regimes
$$\text{tax every year: }FV=\left[1+r(1-t)\right]^n$$
$$\text{tax at the end on the gain: }FV=(1+r)^n(1-t)+t\cdot B$$
$$\text{tax-deferred account: }FV=(1+r)^n(1-t)\qquad\text{tax-exempt account: }FV=(1+r)^n$$
$B$ share of the tax basis (1 for a new purchase).
!! Example: 100, 7%, 25 years, tax 25%
| Regime | Final value |
|---|---|
| Yearly (interest) | $1.0525^{25}$: 359 |
| Gain at the end | $542.7\cdot0.75+25=432$ |
| Tax-exempt | 543 |

Paying tax at the end instead of yearly is worth 73: an interest-free loan from the state. **Tax drag** of the first: $\frac{543-359}{443}=41\%$ of the gain although the rate is only 25%.
!!
**Tax-deferred or exempt account?** The first saves tax today, pays at withdrawal; the second is paid from taxed money. With the same rate they are equal; choose deferred if the rate will be *lower* in retirement.

## Where to put what? (asset location)
| Taxable account | Tax-favoured account |
|---|---|
| index funds, ETFs, growth shares, municipal bonds | corporate bonds, high-dividend shares, active trading, REITs |

## Loss harvesting and lot management
Realise losses, offset with gains, buy something similar (not the same: **wash sale** rules). Gain from deferral, not from the loss itself: later the lower basis is taxed. Sell the lots with the highest purchase price first (HIFO).
!! Example
Loss 20,000, rate 20%: saves 4,000 today. New basis 20,000 lower: 4,000 later. If later is 10 years away and money earns 5%: value of the postponement $4{,}000-4{,}000/1.05^{10}=1{,}544$.
!!
Death or donation: in some countries the basis is **stepped up**; then do not sell before.

## Which account first in retirement?
Usually taxable → deferred → exempt, but fill low brackets with withdrawals from the deferred account. Compulsory withdrawals from a certain age.

## Measures
After-tax return :: Pre-liquidation: tax on realised items; post-liquidation: as if everything were sold.
Tax-efficiency ratio :: after-tax ÷ pre-tax return: 0.85 is good for active funds, 0.95 for index funds.
Potential capital gains exposure :: Unrealised gains ÷ fund assets: a hidden tax bill for new buyers.
Tax alpha :: excess after tax − excess before tax.

**Boundaries:** *avoidance* is legal use of the rules, *evasion* a crime. Substance over form.

## The calculation of the sisters
$$FV_{\text{annual}}=\left(1+r(1-t)\right)^n,\qquad FV_{\text{deferred}}=(1+r)^n(1-t)+t$$
!! Example
$1.045^{30}=3.745$; $1.06^{30}\cdot0.75+0.25=4.558$. Tax drag of the first: gain without tax 4.743, after tax 2.745: 42% of the gain gone, although the rate is 25%. *The longer and the higher the return, the greater the damage of annual taxation.*
Effective annual return after tax: 4.5% against $4.558^{1/30}-1=5.19\%$.
!!
Tax alpha :: Additional return through location, loss harvesting, choosing the tax lot (sell the most expensive shares first, **HIFO**), and through the sequence of withdrawals (usually: taxable, deferred, exempt; but fill up low tax brackets beforehand).
` },
    risks: {
      t: 'Human capital risks, insurance and annuities', d: 'risk management process, life insurance need, property and disability cover, annuity types, inflation, currency',
      x: String.raw`
## From the ground up
If you have a million and a house burns down, that is a pity. If you have only the house, it is a catastrophe. The same event, different meaning. **Insurance** is not an investment and must not be judged like one: on average you lose by it, for the insurer has costs. One buys it nevertheless, and rationally, when the possible loss would be *unbearable*. From this follows a simple rule: insure what is rare and terrible; bear yourself what is frequent and small. Many do the opposite: they insure the telephone and forget their ability to work.

**What is the greatest risk of a young family?** Not a stock market crash, but the loss of the income of the person who earns it: death, more often illness and disability. The amount insured should replace the *human capital* the family would lose, less what the person would have consumed themselves. With age the need falls, since human capital turns into savings.

**The opposite risk is called living too long.** It sounds strange, but at 95 running out of money is a serious misfortune. A single person must save for the age of 100, although on average they will die at 85: much too much for most and just enough for a few. If a thousand people join together, each needs only enough for the *average*: whoever dies early finances whoever lives long (**mortality credit**). That is a life annuity. It pays more than any bond with the same safety, *because one gives up the capital in the event of death*. Nevertheless few people buy one voluntarily: the idea of "losing" the money if you die tomorrow is stronger than the calculation (**annuity puzzle**).

**The household as an enterprise.** Write down: what do we own (including human capital)? What could destroy it? How likely, how bad? What do we do: avoid, reduce, transfer, or bear? Four columns on one sheet, once a year.

## The process
Specify goals → identify risks → evaluate → choose method → monitor.
Avoid :: No motorbike.
Reduce :: Helmet, diversification.
Retain :: Small losses, high deductible.
Transfer :: Insurance.
| | Low severity | High severity |
|---|---|---|
| Rare | retain | **transfer** |
| Frequent | reduce | avoid |

## What can happen?
Earnings (loss of job, disability), premature death, longevity, property, liability, health.

## Life insurance
Term :: For a period, pure risk, cheap.
Permanent :: Whole life, universal life: with savings part (cash value).
Premium = net premium (mortality, investment return) + load.
!! Example: how is a price made?
Man aged 40, death within the year 0.2%, sum insured 300,000, interest 4%: $\frac{0.002\cdot300{,}000}{1.04}=577$. With costs about 700.
!!
**How much?**
Human life value method :: Present value of income the family would lose (after tax, minus own consumption, plus fringe benefits).
Needs analysis :: What does the family need (debts, education, living costs until the spouse retires, final costs), minus what exists?
!! Example: needs
Immediate: funeral 15,000, mortgage 180,000, education 100,000 = 295,000. Living costs 30,000 a year net for 20 years, real rate 2%: 490,500. Existing: 250,000. Cover: 535,500.
!!
**Cost comparison:** net payment cost index and surrender cost index: discounted premiums minus dividends (and minus cash value) per 1,000 insured.

Disability :: Own occupation, any occupation, or income-related definition. For the young more important than life insurance.
Property :: Replacement value or actual value; **coinsurance** clause (insured for less than 80%: partial payment). For liability an **umbrella policy**.
Health, long-term care.

## Annuities: insurance against living too long
Fixed or variable; immediate or deferred; period certain, joint and survivor.
$$\text{income yield}=\frac{\text{annual payment}}{\text{price}}$$
**Mortality credit:** those who die early finance those who live long; so an annuity can pay more than a bond. Fixed: secure, but inflation. Variable: participation, high fees. Advanced life deferred: begins at 80 or 85, cheap.
Suitable for: long life expectancy, little other pension, high risk aversion, no wish to bequeath. **Annuity puzzle:** they are useful but rarely bought: loss of control, distrust.
!! Example
At 65: 200,000 buys 12,800 a year for life (6.4%). Drawing the same amount from bonds with 4%, the money lasts 25 years, until 90. The probability of living beyond this is about one in four: exactly this risk is insured.
!!

## Inflation and currency
Protection: linkers, shares, property, commodities, floating rates; personal inflation differs (care costs rise faster). Currency: match assets with the currency of *spending*: whoever lives in Hungary and will retire in Spain needs euros. Hedge bonds fully, shares partly.

## Human capital in the allocation
Safe income acts like a bond → more shares. Income linked to one industry → avoid this industry. Employees with shares of their employer bear the same risk twice (Enron).

## How much life insurance?
!! Example: human life value
Person of 38, after-tax income 52,000 rising 2%, own consumption 16,000; until 65: 27 years; rate 4%.
Net to the family 36,000 growing at 2%: $PV=36{,}000\cdot\frac{1-\left(\frac{1.02}{1.04}\right)^{27}}{0.04-0.02}\approx734{,}000$.
*Needs analysis:* mortgage 180,000 + children's education 60,000 + living costs for 20 years 420,000 − savings 90,000 = 570,000. Reasonable: 600 to 700,000 as a *term* policy for 25 years; costs perhaps 500 a year. The same cover as whole life insurance: eight to ten times as much, since it contains a savings plan.
!!
Term, whole life, universal life :: For a fixed period without savings; for ever with guaranteed build-up; flexible premium.
Annuities :: Immediate or deferred; fixed, variable, inflation-linked; single or joint life; with guaranteed period (lower pension). Payment rate rises with age and interest rates.
` },
    concentrated: {
      t: 'Concentrated positions, business owners, executives', d: 'risks, sell, monetise, hedge, equity compensation, exit planning, cross-border',
      x: String.raw`
## From the ground up
Someone founded a company thirty years ago. It is now worth 40 million, and that is 95% of their wealth. To every adviser it is clear: diversify! And the client smiles: "This company made me rich. Your diversified portfolio never made anyone rich." Both are right. *Concentration creates wealth, diversification preserves it.* The question is which phase a person is in.

**How dangerous is a single share really?** More than most believe. Of all American shares since 1926 more than half earned less than treasury bills over their life; the entire gain of the market came from about 4% of the companies. About 40% of all companies experienced a fall of 70% from which they never recovered. The average is brought by a few giants; the *typical* share is a disappointment. Whoever holds one doesn't have the average but a lottery ticket.

**Why don't people sell?** Tax ("a quarter would go!"), control, loyalty, gratitude, signals to employees, overconfidence through familiarity. Some of these are real reasons, some are feelings. An adviser does not argue with "you must" but asks: *If you had 40 million in cash today: would you buy only this share with it?*

**It isn't all or nothing.** *Sell in steps* according to a fixed plan (which also protects against accusations of insider trading). *Protect*: put, collar, prepaid forward: price risk gone, tax postponed, voting right retained. *Borrow*: use it as collateral and invest the loan elsewhere. *Exchange*: contribute it to a fund together with other owners of concentrated positions. *Give away*: to a charitable foundation: no tax on the gain. And first of all determine: how much do I need so that my family is safe *whatever* happens to the company? This amount must be outside it. With the rest one may be brave.

## In detail
Fortunes arise from concentration and are preserved by diversification. Between them lies tax, control and emotion.

## Three kinds
Listed shares (inherited, earned), private company, property. Common: **specific risk** without reward (a typical single share fluctuates 30 to 40%, and about four of ten American shares have at some time fallen by 70% without recovering), illiquidity, low tax basis.
**Psychology:** endowment, loyalty, overconfidence, status quo. Question: "Would you buy this today with your whole fortune?"

## Goals
Reduce risk · create liquidity · optimise tax · keep control. Not all are attainable at once.
**Goal-based view:** personal risk (secure home), market risk, aspirational risk. The concentrated position belongs in the third box, and the first must be filled independently.

## Tools for listed shares
| Tool | Effect | Tax |
|---|---|---|
| Staged sale | simple, certain | immediate |
| **Collar** (buy put, sell call, zero cost) | loss and gain limited | usually deferred |
| **Prepaid variable forward** | cash now, shares later, number depends on price: collar + loan | deferred |
| **Total return swap** | economically sold | often counted as a sale |
| Short against the box | the same | in the USA a sale |
| **Exchange fund** | swap for a share in a pool of shares | deferred, 7 years |
| Covered calls | income, limited gain | |
| Completion portfolio, tax-loss harvesting | diversify around the position | gradual |
| Donation | charitable remainder trust | exempt |

!! Example: zero-cost collar and loan
100,000 shares at 80 = 8 million, basis 10. Put 72, call 92 at zero cost for two years. Worst value 7.2 million. The bank lends 85% of it: 6.1 million, invested broadly. Immediate sale would have cost $0.20\cdot7\text{m}=1.4$ million tax.
!!

## Business owners
Exit: sale to a competitor (highest price), private equity, managers (**MBO**), employees (ESOP), family, IPO, **recapitalisation** (sell a part, stay). Before: tidy accounts, reduce dependence on the owner, order personal and business matters. Bridge: loan on shares, dividends. Property: sale and leaseback, mortgage.
!! Example
A company is worth 20 million = 90% of the wealth. Recapitalisation: a fund buys 60%, financed by 8 million debt. Equity $20-8=12$: owner keeps 40% = 4.8 and receives 15.2 million cash. After tax of 20% about 12 million for a diversified portfolio, plus the "second bite of the apple" in five years.
!!

## Executives
Options (non-qualified: taxed at exercise; incentive: at sale, if held), restricted shares (RSU: taxed at vesting), performance shares. Rules: insiders with **trading windows**, prearranged plan (10b5-1), minimum holdings, clawback.
Exercise early? Gives up time value; reasonable only if risk is too large or the option is far in the money. Total dependency: salary + bonus + shares + pension of the same company.

## Several countries
Tax residence (183 days, centre of life), exit tax, double taxation treaties: exemption, credit, deduction. Reporting (CRS, FATCA). Match currency with liabilities. Complex families: stepchildren, special needs, divorce: separate planning for each branch.

## Three ways compared
!! Example
Shares worth 10 million, purchase price 0.5; tax 20%; annual volatility 40%.
*Sale:* tax 1.9: 8.1 million diversified. *Zero-cost collar for 2 years* (floor 90, cap 118): keeps between 9.0 and 11.8, tax later; costs hidden in the cap; loan up to 80% of the floor: 7.2 million can be invested. *Do nothing:* standard range after two years about 5.7 to 17.6 million; probability of falling below 8.1: about 35 to 40%.
If the family needs 6 million for security, the sale secures it, the collar as well for two years, and doing nothing doesn't.
!!
Private business :: Sale to strategic buyer (highest price), financial investor, management, employees (ESOP), children; or partial: recapitalisation (pay out through debt), sale of the property and leaseback.
Property :: Mortgage without personal liability is a kind of put option: worst case hand over the keys.
` },
    transfer: {
      t: 'Passing on wealth', d: 'legal systems, gifts and bequests compared, exemptions, generation skipping, trusts, foundations, life insurance, philanthropy',
      x: String.raw`
## From the ground up
"The only certain things are death and taxes," and here they meet. **Estate planning** answers who receives what, when, in what form, and how much of it goes to the state. Those who don't answer leave it to the law, and the law doesn't know their family.

**Before giving anything away, ask the most important question: how much do I need myself?** Many give too early, out of fear of taxes, and later depend on their children. The amount that will suffice with high certainty for the rest of life, including care and bad markets, is **core capital**. What exceeds it can be passed on.

**Give today or bequeath later?** With equal tax rates it makes no difference *mathematically* if both are taxed identically. In practice much speaks for giving: annual tax-free amounts are lost if they aren't used; future growth takes place with the recipient; in some systems the tax paid is itself no longer part of the estate; and one can see what they do with it. Against it: loss of control, and that purchase values are carried over (a bequest often resets them to today's value and thus deletes the tax on capital gains).

**What is a trust?** An idea from English law: A gives something to B so that B manages it *for C*. The property belongs to B on paper, the benefit to C. This separates three things that usually go together: owning, deciding, enjoying. So one can provide for a grandchild without giving a nineteen-year-old a million; protect assets from creditors or a divorce; care for a disabled child for life. *Revocable*: may be changed, but counts as one's own property for tax and creditors. *Irrevocable*: gone, and therefore protected. In countries with civil law foundations and life insurance do similar things.

**The law sets limits.** Under English-influenced law one is largely free in one's will. In much of Europe children and spouses have a right to a **compulsory portion**. In marriage there is community of property or separation. With two passports and three houses, several laws apply at once: this is not a task for amateurs.

## In detail
Three questions: to whom, when, in what form? And one before that: what do I need myself?

## Own needs first
**Core capital**: present value of own spending until the end of life, with safety reserve (or capital with 90 to 95% probability from simulation). Only **surplus capital** can be given away without regret.

## Law
Common law :: Freedom of will; trusts.
Civil law :: **Forced heirship** (compulsory shares), trusts often unknown.
Sharia :: Fixed shares.
Marital property: community property (half each of what was acquired) or separate property.
**Probate:** court procedure: slow, public, expensive; avoided by joint ownership, designated beneficiaries, trusts.

## Give now or bequeath?
$$RV=\frac{FV_{\text{gift}}}{FV_{\text{bequest}}}=\frac{\left[1+r_g(1-t_{ig})\right]^n(1-T_g)}{\left[1+r_e(1-t_{ie})\right]^n(1-T_e)}$$
$r$ return, $t_i$ tax on returns, $T_g$ gift tax (paid by the recipient), $T_e$ estate tax. Above 1: give.
!! Example
Tax-free gift; estate tax 40%; both earn 6%, donor's tax 30%, recipient's 20%, 15 years.
$\frac{1.048^{15}}{1.042^{15}\cdot0.6}=\frac{2.020}{1.854\cdot0.6}=1.82$. The gift is worth 82% more to the heir, 67% from estate tax alone.
!!
If the *donor* pays the gift tax, this tax no longer belongs to the estate: additional advantage $T_g\cdot T_e$.
**Yearly exemptions** used over 20 years remove large sums. **Growing assets first.** **Generation skipping:** avoids one round of tax: factor $\frac{1}{1-T_1}$ (often subject to a special tax). **Valuation discount:** minority stakes in a family company are worth less on paper.

## Trust
The **settlor** transfers assets to a **trustee**, who manages them for **beneficiaries**.
| | Revocable | Irrevocable |
|---|---|---|
| Control | remains | given up |
| Tax | settlor's | trust's or beneficiaries' |
| Creditors | no protection | protection |
Fixed (payments prescribed) or **discretionary** (trustee decides); *spendthrift* clause protects against creditors and the beneficiary's own weakness. Special forms: exemption trust, grantor retained annuity trust (GRAT: annuity back to the donor, growth above the official rate passes tax-free), charitable remainder and lead trusts.
**Foundation:** legal person with a purpose, civil law. **Life insurance** in a trust: liquidity for estate tax, exactly on the day it is needed.
!! Example: GRAT
10 million for two years, official rate 4%, annuity of 5.302 million a year (present value 10 million, so gift = 0). Growth 12%: $10\cdot1.2544-5.302\cdot2.12=1.304$ million go to the children free of tax. If growth is under 4%, nothing is lost but the fees.
!!

## Philanthropy
| Form | Control | Effort | Deduction |
|---|---|---|---|
| Direct donation | none afterwards | small | immediate |
| **Donor-advised fund** | recommendation | small | immediate |
| **Private foundation** | full | high, minimum payout 5% | limited |
| Charitable trusts | shared use | medium | partial |
Donating shares with large gains: no gains tax, full deduction. Impact, visibility, involvement of the next generation: motives other than tax are usually stronger.

## Gift or bequest in figures
$$RV=\frac{FV_{\text{gift}}}{FV_{\text{bequest}}}=\frac{[1+r_g(1-t_g)]^n(1-T_g)}{[1+r_e(1-t_e)]^n(1-T_e)}$$
!! Example
1 million, 15 years, 6% before tax. Parent's income tax 30%, child's 15%; gift tax and inheritance tax both 40%, exempt gift 300,000.
*Exempt part:* gift $1.051^{15}=2.109$; bequest $1.042^{15}\cdot0.6=1.112$: ratio **1.90**: use exemptions as early as possible. *Taxed part* (tax paid by the recipient): $\frac{2.109\cdot0.6}{1.112}=1.14$: still advantageous, only because of the child's lower tax rate.
!!
Generation skipping :: Direct gift to grandchildren avoids one round of tax. Relief: credit, exemption, deduction method for double taxation between countries.
Philanthropy :: Donor-advised fund (simple), private foundation (control, 5% payout, costs), charitable trusts (income for oneself, remainder to charity, or the other way round).
` },
    family: {
      t: 'Family wealth and family offices', d: 'three-circle model, generations, governance, family office types and costs, allocation, lifestyle assets, education',
      x: String.raw`
## From the ground up
Wealthy families don't usually lose their money on the stock exchange. They lose it at the dining table. Research on families over several generations finds the same causes again and again: lack of trust and communication, heirs who were never prepared, no shared purpose. Bad investments come far behind. So whoever wants to preserve wealth over generations has to look after *people* first.

**Why does it become more difficult with each generation?** Numbers: two founders, three children, eight grandchildren, twenty cousins. The founders had one opinion; twenty cousins have twenty, and among them somebody who needs money, someone who wants to run the company, someone who wants nothing to do with it. Expenses grow with heads. For wealth *per head* to remain equal over 30 years with eight heirs instead of two, it must quadruple beyond inflation: 4.7% a year in real terms *after* taxes and expenses. That hardly works. Those who understand this make decisions differently: education instead of dependence, and a shared idea of what the money is for.

**Three circles** help to sort out conflicts: *family*, *ownership*, *management*. The son who is a manager without shares wants reinvestment; the daughter with shares but no job wants dividends; the uncle who has neither wants to be asked. No one is malicious: they stand in different circles. Good governance provides each circle with its own place for discussion: family council, shareholders' meeting, board.

**Family office**: once wealth exceeds a certain size, a company of one's own takes over investments, taxes, property, education, travel. Its costs amount to 0.5 to 1.5% a year: worthwhile from about 100 to 250 million; below that several families share one. Its greatest advantage is independence, its greatest risk is that nobody controls it: precisely because "we are among ourselves", theft and errors go unnoticed for longer.

## In detail
"From shirtsleeves to shirtsleeves in three generations": the proverb exists in many languages. Causes are rarely bad investments, much more often missing trust, unprepared heirs, taxes, spending and arithmetic: with 3 children each generation, 30 million become 1.1 million per great-grandchild without growth.

## The arithmetic of growth
$$\text{required return}=\text{spending}+\text{inflation}+\text{growth of family}+\text{costs, taxes}$$
$2.0+2.5+2.5+1.5=8.5\%$: a family that wants to keep every member equally wealthy must earn like an entrepreneur.

## Three circles: family, ownership, business
A person can stand in one, two or all three circles. A cousin who owns shares but does not work wants dividends; a daughter managing the business wants to reinvest. Most conflicts are *roles*, not characters.

## Governance
Family constitution (charter) :: Values, purpose, rules for work in the business, marriage contracts, exit. Morally rather than legally binding.
Family assembly, council, board :: Discussion, decision, supervision. Independent members help.
Conflict resolution :: Mediation, purchase price formula, voting trust.
Succession :: Ability before birth, plan ten years ahead.
Education of heirs :: Budget, own projects, small foundation as a training ground. The question "how much is good for our children?" comes before "how do we save tax?".

## Family office
Single-family :: One family, full control, from about 100 to 250 million on, costs 0.5 to 1.5% a year.
Multi-family :: Several families share costs, more professional, less exclusive.
Embedded :: Within the family's company: cheap, mixes interests, tax problems.
Tasks: investments, reporting across all accounts, tax, law, insurance, philanthropy, property, travel, security. *Models:* administrative; hybrid; comprehensive.
Risks: dependence on few people, weak controls, cyber attacks, hiring by friendship.

## Investing
Long horizon, few rules, quick decisions: advantages with **direct investments** and private equity. Disadvantages: small teams, emotions, few checks.
First generation: concentrated, enterprising. Second, third: preserve, spend, more members with different wishes: **pools** by risk class with free choice.
!! Example of a tiered plan
Wealth 200 million, spending 4. Safety: 12 (three years). Core: 100, 50/50 shares and bonds. Growth: 60 private equity and family business. Philanthropy: 20. Lifestyle: 8. In a crash (shares −45%, growth −30%) wealth falls by about 41 million; the spending of three years remains untouched.
!!

## Lifestyle assets
House, art, yacht, vineyard: *consumption* with possible gains. Costs of art: insurance, storage, restoration 1 to 5% a year, auction 20 to 25%. No income; illiquid; valuation subjective. Do not count them as part of the portfolio that must earn the living.

## Taxes and mobility
Residence, trusts, holding companies, life insurance; step-up; inheritance rules of several countries. Structures must have substance and must be understood by the next generation.
**Behaviour:** founder overconfident, heirs loss-averse: **the same adviser needs two languages.**

## Growing apart: an example
!! Example
Family wealth 80 million, real return after tax 3.5%, spending 1.5 million rising by 3% a year in real terms (more members). After 10 years: about 93; after 20: about 104; after 30: about 111, then the growth of spending catches up. Per head (members from 4 to 16): 20 → 6.9 million. With external costs of 1% a year more: about 69 after 30 years.
The lever isn't cleverer investment but the rule for spending: 1.5% of assets instead of a fixed growth.
!!
Family constitution :: Values, rules for employment of family members, dividends, sale of shares, resolving conflicts: not legally binding, but the *writing* of it is the benefit.
Succession of knowledge :: From 12: pocket money and its division; from 18: a small shared portfolio; from 25: seat as an observer; from 30: responsibility.
Lifestyle assets :: Yacht, aircraft, art, farm: usually cost 5 to 10% of their price per year: they belong to spending, not to investments.
` },
  },
});
