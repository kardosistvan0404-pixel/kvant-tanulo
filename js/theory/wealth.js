/* Magánvagyon: ügyfél, tőkeszükséglet, adó, kockázatok, biztosítás, koncentrált pozíciók, vagyonátadás, családi vagyonkezelés. */
KT.theory('wealth', {
  sym: [],
  mods: {
    client: {
      t: 'Private clients and how they are advised', d: 'differences from institutions, information, wealth tiers, business models, fees, regulation, communication',
      x: String.raw`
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
` },
    capital: {
      t: 'Goals, human capital and capital sufficiency', d: 'life stages, economic balance sheet, saving, retirement mathematics, Monte Carlo, policy statement, goals-based plan',
      x: String.raw`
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
` },
    tax: {
      t: 'Taxes and investing', d: 'kinds of taxes, after-tax returns, accounts, asset location, loss harvesting, withdrawal order, tax efficiency measures',
      x: String.raw`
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
` },
    risks: {
      t: 'Human capital risks, insurance and annuities', d: 'risk management process, life insurance need, property and disability cover, annuity types, inflation, currency',
      x: String.raw`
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
` },
    concentrated: {
      t: 'Concentrated positions, business owners, executives', d: 'risks, sell, monetise, hedge, equity compensation, exit planning, cross-border',
      x: String.raw`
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
` },
    transfer: {
      t: 'Passing on wealth', d: 'legal systems, gifts and bequests compared, exemptions, generation skipping, trusts, foundations, life insurance, philanthropy',
      x: String.raw`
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
` },
    family: {
      t: 'Family wealth and family offices', d: 'three-circle model, generations, governance, family office types and costs, allocation, lifestyle assets, education',
      x: String.raw`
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
` },
  },
});
