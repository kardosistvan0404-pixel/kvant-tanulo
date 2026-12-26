/* Vállalati kockázatkezelés, működési kockázat, tőke, Basel, modellkockázat, ellenállóképesség. */
KT.theory('orisk', {
  sym: [
    ['RWA', 'Risk-weighted assets', 'Assets multiplied by weights that reflect their risk; the denominator of capital ratios.'],
    ['EL', 'Expected loss', 'The average loss: probability of default times loss given default times exposure.'],
    ['UL', 'Unexpected loss', 'The deviation of losses from their average.'],
    ['PD', 'Probability of default', 'Probability that a borrower defaults within one year.'],
    ['LGD', 'Loss given default', 'Share of the exposure lost in case of default.'],
    ['EAD', 'Exposure at default', 'Amount outstanding when the default happens.'],
  ],
  mods: {
    basics: {
      t: 'Risk and risk management: the foundations', d: 'risk and uncertainty, types, expected and unexpected loss, process, responses, tools, risk and return, conflicts',
      x: String.raw`
## From the ground up
A farmer sows in spring without knowing what grain will cost in autumn. The baker knows what bread will sell for but not what flour will cost. If the two agree on a price today, *both* sleep better. No one has lost anything, and the risk has disappeared for both. This little story contains the beginning of risk management: risk isn't fate, it can be recognised, shared, transferred, and sometimes dissolved.

**What exactly is risk?** Not the bad event but the *not knowing*. If you're certain to lose 100, that's a cost, not a risk. Economist Frank Knight distinguished further: with *risk* we know the possibilities and roughly their probabilities (dice, car accidents). With *uncertainty* we don't even know these (a new technology, a war). Most mistakes arise when uncertainty is treated as if it were risk, with four decimals.

**Three layers of loss.** *Expected*: a bank knows that about 1% of its credit card customers won't pay. That's a cost and belongs in the price. *Unexpected*: some years it's 3%. For this a cushion is needed: capital. *Extraordinary*: once in a generation 15%. For this neither price nor cushion suffice; here only avoiding, limiting and emergency plans help. Whoever mixes the three makes prices wrong and cushions too small.

**What does one do with a risk?** There are only four answers. *Avoid* it (don't do the business), *reduce* it (controls, diversification), *transfer* it (insurance, derivatives), *keep* it (and hold capital for it). Which is right depends on one question: *are we better at bearing this risk than others, and are we paid for it?* An airline is good at flying and not at forecasting oil prices.

**Why isn't zero risk the goal?** Because without risk there is no profit. A ship is safest in port, but that's not what ships are built for. Risk management doesn't mean braking but having brakes that are good enough for one to drive fast.

## In detail
**Risk** is not the bad result but its *uncertainty*. A certain loss is a cost: it is put into the price. Risk management therefore does not mean avoiding risks, but *choosing* them: which ones do we understand better than others, which ones are we paid for?

## Risk, uncertainty, ignorance
Known knowns :: Costs.
Known unknowns :: Risks with a measurable distribution (Knight: *risk*).
Unknown unknowns :: No distribution (*uncertainty*): only buffers and flexibility help.

## Types
| Type | Loss through | Sub-types |
|---|---|---|
| Market | prices | rates, shares, currency, commodities, volatility; general and specific |
| Credit | counterparty does not pay | default, downgrade, settlement, counterparty |
| Liquidity | cannot pay or cannot sell | funding, trading |
| Operational | people, processes, systems, external events | fraud, cyber, legal, model |
| Business | demand, competition, costs | |
| Strategic | wrong direction | |
| Reputation | trust | usually consequence of others |
They change into each other: a rogue trader (operational) causes market losses; market losses cause margin calls (liquidity); these cause default (credit).

## Expected and unexpected
$$EL=PD\cdot LGD\cdot EAD$$
The expected loss is the average, belongs in the *price* and the provisions. **Capital** is for the *unexpected*: the distance between average and a bad quantile. In normal times losses fluctuate little; in bad ones they come together, because **correlation** rises.
!! Example
1,000 loans of 10,000 each, $PD$ 2%, $LGD$ 50%: $EL=100{,}000$. The interest must include 1% for this. In a bad year (one in a thousand) 12% default: loss 600,000. Capital needed: 500,000 = 5% of the portfolio.
!!

## The process
1. **Identify:** interviews, loss data, process analysis, scenarios. 2. **Measure**, or at least rank. 3. **Decide:** avoid, retain, mitigate, transfer. 4. **Implement.** 5. **Monitor**, report, improve.
| | Method | Suitable |
|---|---|---|
| Avoid | leave the business | no advantage, large loss |
| Retain | capital, self-insurance | small, frequent |
| Mitigate | collateral, limits, controls | always worth examining |
| Transfer | insurance, derivatives, sale | rare and large, others bear it more cheaply |

## Tools of measurement
Qualitative (heat map), sensitivities (duration, Greeks), VaR and expected shortfall, economic capital, stress tests, **enterprise view** adding everything.

## Risk and return
$$RAROC=\frac{\text{income}-\text{costs}-EL}{\text{economic capital}}$$
Businesses are compared by return on the *risk* they use, not on revenue.

## Conflicts and human weaknesses
Those who take risks are paid for profits; those who warn are not popular in good years. Hence independence of the risk function, bonus paid later, several lines of defence. Risk factors interact; models cover only what was measured. "Risk management is asking what might happen the other 1% of the time" (Richard Felson).
**Risk tolerance** (how much can and do we want to bear?) → **risk budget** (how is it distributed?) → **risk governance** (who decides and checks?).

## Expected and unexpected loss
$$EL=PD\cdot LGD\cdot EAD,\qquad UL=EAD\sqrt{PD\,\sigma_{LGD}^2+LGD^2\,PD(1-PD)}$$
!! Example
Loan 1 million, PD 2%, LGD 40% (deviation 20%). $EL=8{,}000$. The unexpected loss:
$$UL=1{,}000{,}000\sqrt{0.02\cdot0.04+0.16\cdot0.0196}=62{,}700$$
This is nearly *eight times* the expected loss.
100 such loans, correlation of defaults 3%: EL 0.8 million; UL $62{,}700\sqrt{100+9900\cdot0.03}=1.25$ million, not 6.27: diversification. With correlation 0: 0.63.
!!
Types: market, credit, liquidity, operational, business and strategic, reputation. They merge into each other: a market loss becomes a liquidity problem, this a loss of reputation, this a bankruptcy.
` },
    firm: {
      t: 'How firms manage risk: appetite, hedging, governance', d: 'risk appetite, arguments for and against hedging, what to hedge, board and committees, incentives, lessons of the crisis',
      x: String.raw`
## From the ground up
A gold mine has to decide whether to sell its production for the next five years today at a fixed price. If it does, it sleeps peacefully, and gains nothing if gold doubles. If it doesn't, its fate depends on a price it can't influence. What do the owners want? Perhaps they bought the share *because* they believe in gold! The question "should we hedge?" therefore isn't answered by mathematics but by asking *who we are and what our owners expect of us*.

**The theoretical starting point:** shareholders can hedge themselves; so it's superfluous for the company to do so. As with capital structure, the point is where this fails. *Bankruptcy costs*: lawyers, lost customers: hedging makes them less likely. *Investments*: whoever has a cash shortage in a bad year has to stop good projects. *Tax*: progressive rates penalise fluctuation. *Employees and suppliers* demand more from shaky companies. So hedging creates value where it prevents *these* costs, and not because it "reduces fluctuation" per se.

**Before acting comes appetite.** The board must say how much risk the company wants to bear, in sentences that mean something. Not "moderate", but: "we want to be able to survive a loss of 200 million in one year without cutting the dividend". From this limits follow for departments, and from limits daily action. Without this chain the traders decide on appetite.

**Who's responsible?** Three lines: those who take risk (business) own it. The risk department measures, sets limits, contradicts. Internal audit checks both. The most common failure isn't the lack of one of the three but that everyone believes the others were taking care of it. And the head of risk has to be able to enter the boardroom without the boss's permission.

**Hedging can go wrong itself:** if you hedge more than you have (speculation in disguise), if margin calls come before the gain, if the hedge covers something similar rather than the same thing (basis risk), or if nobody on the board understood it.

## Should a company hedge at all?
**Against** (Modigliani and Miller): in a perfect world shareholders can diversify themselves; hedging is a zero-sum game with costs; may distract from the business.
**For**, as the world is not perfect:
- **Bankruptcy costs** and loss of customers become less likely.
- **Taxes:** progressive or with limited loss relief: steady profits pay less in total.
- **Investment:** own cash remains available when external money is dear (Froot, Scharfstein, Stein).
- Managers cannot diversify their job; clear evaluation of performance.
- Cheaper debt, more debt capacity.
!! Example: taxes
Profit +100 or −20 with 50% each, tax 25% on profits, no refund for losses. Unhedged average tax 12.5. Hedged profit always 40: tax 10. Hedging saves 2.5, i.e. 6% of the average profit.
!!

## Risk appetite
A written statement approved by the board: which risks do we want, how much, which never? Qualitative ("no business we do not understand") and quantitative (loss of at most 10% of capital in a one-in-25-years event; CET1 above 12%).
Capacity :: maximum before insolvency or breach.
Appetite :: Desired level below.
Limits :: Distribution to units.
Profile :: What we actually have.

## Which risks, with what?
List (rates, currencies, commodities, credit, …) → natural hedges (costs in the same currency) → *rest*: forwards, futures, swaps, options.
Static :: Set once.
Dynamic :: Adjusted constantly: precise, expensive, demands discipline.
Hedge accounting profit or cash? Transaction, translation, or economic exposure? Horizon short (roll risk) or long?
| Instrument | Advantage | Disadvantage |
|---|---|---|
| Forward, swap | tailor-made, free at the start | no share in favourable moves, counterparty |
| Futures | liquid, clearing | margin payments, basis |
| Option | keeps the chance | premium |
**Dangers:** hedging turns into speculation ("we know the market"), liquidity (Metallgesellschaft: the hedge cost cash long before the gain came), documentation, wrong size.

## Governance: who is responsible?
Board :: Represents shareholders, approves appetite, appoints and supervises. Majority *independent*, someone with risk knowledge. Chair separate from CEO.
Risk committee :: Reviews limits, reports.
Audit committee :: Accuracy of figures, compliance.
Compensation committee :: Incentives.
Chief risk officer (CRO) :: Independent, direct access to the board, right of veto, equal to business heads.
**Three lines:** 1. business (owns the risk) 2. risk and compliance (sets rules, challenges) 3. internal audit (checks both).

## Incentives
Bonus = option on profit: encourages risk. Remedies: deferral over 3 to 5 years, payment in shares or debt-like instruments, **clawback**, measurement after cost of risk, no guaranteed bonus.

## Lessons of 2007 to 2009
Boards did not understand complex products; CROs had too little authority; reports were late, by silo; limits raised as soon as they were reached; short-term financing of long-term assets; faith in ratings. Rules since: Basel III, Dodd–Frank (Volcker rule, stress tests, living wills), SREP in Europe, corporate governance principles of the Basel Committee.
**Relationship:** risk management finds, governance decides, culture determines whether anybody listens.

## Does hedging pay?
!! Example
Company, cash flow before investment either 120 or 40 (each 50%), depending on the exchange rate. Investment opportunity: 80 today brings 105 (present value). External money costs 25% extra.
*Unhedged:* at 40 it lacks 40: external costs 10: profit 15 instead of 25; average 20. *Hedged:* always 80: profit always 25. Gain through hedging **5**, although the average cash flow is identical. If hedging costs less than 5, do it.
!!
Risk appetite, capacity, tolerance, profile :: What one wants; what one *could* bear at most; permitted deviation per category; what one actually has. Healthy order: profile ≤ appetite < capacity.
` },
    erm: {
      t: 'Enterprise risk management, culture and data', d: 'silos, framework, five dimensions, culture indicators, scenario analysis, BCBS 239, data architecture, reporting',
      x: String.raw`
## From the ground up
Seven blind people touch an elephant. One feels the leg and says "a tree", another the trunk: "a snake", a third the ear: "a fan". Each is right about their part, and nobody notices that it's an elephant, about to sit down. Large companies used to manage risk like this: loans here, trading there, computers in the basement. **Enterprise risk management (ERM)** means looking at the elephant.

**What does one see that was invisible before?** *Sums*: the loan department finances property developers, the trading desk holds mortgage bonds, the pension fund owns office buildings: three moderate risks that together are one enormous one. *Compensation*: one department needs dollars, another has too many: they pay twice for hedging. *Chains*: a computer failure → customers can't get their money → rumours → deposits flow out.

**Five things that must fit together:** goals and appetite (what do we want?), governance (who decides?), methods (how do we measure in comparable form?), data and systems (do we know it in time?), culture (does anyone speak up?). A chain as strong as its weakest link, and that's almost always the last.

**Culture is what people do when nobody is looking.** It isn't measured by asking whether they agree with the values, but through signs: do people report their own mistakes? How long does it take for bad news to reach the top? What happened to the last person who said "stop"? Were bonuses cut after limit violations? An organisation in which nobody contradicts has no harmony but a problem.

**And the data?** On the weekend when Lehman collapsed, large banks took days to find out *how much Lehman owed them*. Since then rules have required that this be possible in hours: complete, correct, up to date, in crisis too. It sounds like bookkeeping, and is one of the most expensive and least completed projects in the industry.

## In detail
In a silo organisation the loan department limits loans, the trading desk its trades, insurance buys insurance. Nobody sees that all three depend on the same large customer. **Enterprise risk management (ERM)** treats the company as *one* portfolio.

## What is gained?
1. Sees concentrations across departments (region, customer, supplier, product). 2. Uses *offsetting*: 20 currencies, only the net position is hedged. 3. Capital goes where it brings most. 4. Strategy and risk are decided together. 5. Rating agencies and supervisors expect it.
!! Example: insure the whole
Three departments each insure losses above 1 million; premiums 0.6 together. Losses are independent. A group policy above 3 million in total costs 0.25: the retained risk rises slightly, the saving is certain.
!!

## Dimensions of an ERM framework
**Targets** (appetite, linked to strategy) · **structure** (board, CRO, committees, lines) · **identification and metrics** (top-down and bottom-up; VaR, stress, concentration, heat map) · **ERM strategies** (avoid, transfer, bear, price) · **culture**.
Top-down :: From strategy to risks.
Bottom-up :: From process to risks. Neither suffices alone.

## Risk culture
What people *do* when no rule applies. Four indicators (Financial Stability Board): **tone from the top**, accountability, open communication and challenge, incentives. Measured by: breaches of limits and their treatment, staff surveys, time until problems are reported, turnover in control functions. Difficulties: indicators become targets; culture differs between departments; slow change.
!! Example: two banks, one rule
Both prohibit exceeding limits. At bank A a trader who exceeds and makes a profit is congratulated; at B he is spoken to. After a year both have the same handbook and two completely different risks.
!!

## Scenario analysis and ERM
Stress tests as common language: a story in which market, credit, liquidity and operational risks come together. Leads to strategic decisions (sell a division, longer funding), not only to capital.

## Data: the invisible foundation
On the weekend of Lehman's bankruptcy many banks needed days to find out how much they were owed by the group. Hence **BCBS 239**: principles for risk data.
| Group | Principles |
|---|---|
| Governance, infrastructure | 1 governance 2 data architecture and IT |
| Aggregation | 3 accuracy, integrity 4 completeness 5 timeliness 6 adaptability |
| Reporting | 7 accuracy 8 comprehensiveness 9 clarity and usefulness 10 frequency 11 distribution |
| Supervision | 12 to 14 review, remedies, cooperation |
**In practice:** one definition for every term ("customer"), unique identifiers (LEI), responsibility for each data field, **lineage** (from report back to source), reconciliation with accounting, automatic checks, dashboards of quality (missing, late, implausible).
Trade-off: exact or fast? In a crisis 95% tomorrow is better than 100% next week.
!! Example: cost of poor data
Of 40,000 borrowers 3% exist twice, with an average limit of 200,000: apparent diversification, true single exposure up to 1,200 × 200,000 = 240 million not noticed.
!!
**Good report:** short, forward-looking, comments on what has *changed*, and what the reader is supposed to decide.

## Seeing the whole
!! Example
| Unit | Property exposure | Loss at −25% prices |
|---|---|---|
| Developer loans | 900 | 135 |
| Mortgage portfolio | 2,500 | 60 |
| Trading: MBS | 400 | 70 |
| Pension fund (own shortfall) | 300 | 50 |
| Guarantees to a fund | 200 | 40 |
| **Total** | 4,300 | **355** |
Each unit was within its limit. Capital: 800. *Nobody had approved a loss of 44% of capital.* The question for the board: do we want this, and if so, are we paid for it?
!!
Scenario analysis in ERM :: Workshops with people from all departments on *one* story ("cyber attack on the main bank holiday"): the most useful outcome is often who needs whom.
` },
    disasters: {
      t: 'Financial disasters and what they teach', d: 'liquidity, hedging, model, rogue trading, complex derivatives, reputation and governance, cyber, with patterns',
      x: String.raw`
## From the ground up
Anyone who studies aircraft accidents doesn't find thousands of causes, but a dozen, always recurring. That's why flying became so safe: each accident was investigated, each lesson made compulsory for everyone. In finance the same dozen exists, only the lessons are learned less thoroughly. This part is the accident record. For each case ask: *which door was open?*

**Door 1: short-term money for long-term things.** Works for years, until lenders don't renew. Northern Rock, Lehman, Silicon Valley Bank. **Door 2: a hedge that eats cash.** Metallgesellschaft had sold oil for ten years and hedged with one-month futures: economically nearly right; but when oil fell, it had to pay in cash at once, while the gain on the contracts lay in the distant future. **Door 3: a model that nobody questioned.** LTCM's correlations; the London Whale's spreadsheet, in which something was divided by a sum instead of an average, halving the VaR. **Door 4: one person for two tasks.** Nick Leeson traded *and* did the books: Barings, 233 years old, gone within weeks. **Door 5: products the customer didn't understand.** **Door 6: a boss nobody contradicted.** **Door 7: technology.** Knight Capital lost 440 million dollars in 45 minutes due to an old piece of code on one of eight computers.

**The common pattern** has five parts. (1) It goes well for a long time. (2) Profit is unusual, and nobody asks why. (3) There are warnings, which are explained away. (4) Losses are first concealed, then doubled ("I'll get it back"). (5) In the end it isn't the loss that kills, but the loss of trust, and with it the money.

**The most useful question** in any company is therefore not "why are we losing money there?" but: *"why are we making so much there?"*

## In detail
Every great loss has its own story and the same few causes. Learn the *pattern*.

## 1. Funding and liquidity
**Lehman (2008):** long-term, illiquid property financed overnight, leverage about 30:1; confidence went, repo stopped.
**Continental Illinois (1984):** growth through purchased energy loans, 90% wholesale funding: electronic bank run.
**Northern Rock (2007):** mortgages financed in the capital market, first British bank run in over a century.
**Savings and loans (1980s):** lent at a fixed 6% for 30 years, borrowed at 12% short.
*Lesson:* maturity mismatch + doubt = end within days. Solvent is not enough.

## 2. Hedging gone wrong
**Metallgesellschaft (1993):** promised oil at fixed prices for up to ten years, hedged by rolling short futures ("stack and roll"). Prices fell: margin calls of 900 million dollars *now*, gains on customers' contracts *later*; contango made rolling expensive.
*Lesson:* equal value is not equal cash flow.

## 3. Models
**LTCM (1998):** Nobel laureates, leverage 25:1, convergence trades; Russia's default: correlations to one, positions too large to sell.
**London Whale (JPMorgan, 2012):** 6.2 billion; a new VaR model halved the figure through a spreadsheet error (sum instead of average); limits breached 330 times.
**Niederhoffer (1997):** sold far out-of-the-money puts for years; one day sufficed.
*Lesson:* a model breaks when it is most needed; size matters.

## 4. Rogue traders
**Barings (Leeson, 1995):** 1.25 billion; the trader also ran settlement; hidden account 88888. **Société Générale (Kerviel, 2008):** 4.9 billion euros; fictitious hedges. **Allied Irish (Rusnak, 2002)**: 691 million; invented options.
*Lesson:* separate front and back office; examine unexplained *profits*; compulsory holidays; follow up on alarms.

## 5. Products not understood
**Procter & Gamble, Gibson, Orange County (1994):** leveraged bets on falling rates, called financing.
!! Example: leverage in Orange County
Own funds 7.5 billion, borrowed through repo 12.5 billion, average duration 2.7 on assets of 20 billion. Rates +3 percentage points: $2.7\cdot3\%\cdot20=1.6$ billion: over 20% of the capital.
!!
**AIG (2008):** protection sold on senior tranches with no provision for collateral calls upon a downgrade.
*Lesson:* if the yield is higher than the market, ask who is paying for it.

## 6. Governance, reputation, conduct
**Enron (2001):** special entities, board looked away, auditor dependent. **Volkswagen (2015):** software for exhaust tests: over 30 billion. **Wells Fargo:** sales targets, invented accounts. **LIBOR:** false quotations by several banks.
**Silicon Valley Bank (2023):** interest rate risk + uninsured deposits from one industry + social media: 42 billion in one day.

## 7. Cyber and technology
**Bangladesh Bank (2016):** 81 million dollars by forged SWIFT orders; a typing error prevented more. **Equifax (2017):** known gap not closed, 147 million people. **Knight Capital (2012):** 440 million in 45 minutes. **CrowdStrike (2024):** a faulty update paralysed millions of computers.

## The common pattern
| Ingredient | Question for your firm |
|---|---|
| Leverage + short-term funding | how many days without the market? |
| Concentration | which name appears everywhere? |
| Success that nobody questions | which area earns "too well"? |
| Control without authority | when was the last veto? |
| Incentives for volume | who suffers in case of loss? |
| Warnings ignored | which open audit finding is oldest? |

## Barings: arithmetic of doubling
!! Example of the mechanism (own simplified figures)
A trader loses 2 and hides it. To get it back, they double the position each time. With a fair game the chance of recovering everything within six rounds is $1-0.5^6=98.4\%$. With 1.6% probability the loss is $2\cdot(2^7-1)=254$. Expected value: zero. But the *observer* sees in 98 of 100 cases a trader with steady small gains, and gives them more capital.
!!
| Case | Year | Loss (approx.) | Main door |
|---|---|---|---|
| Metallgesellschaft | 1993 | 1.3 bn USD | 2 |
| Barings | 1995 | 1.3 bn USD | 4 |
| LTCM | 1998 | 4.6 bn USD | 1, 3 |
| Société Générale | 2008 | 4.9 bn EUR | 4 |
| London Whale | 2012 | 6.2 bn USD | 3, 6 |
| Archegos (Credit Suisse) | 2021 | 5.5 bn USD | 5, 6 |
` },
    oprisk: {
      t: 'Operational risk: from identification to control', d: 'definition, seven categories, loss data, RCSA, KRI, scenarios, loss distribution, controls, transfer, reporting',
      x: String.raw`
## From the ground up
In 2012 an exhausted bank employee in Germany fell asleep for a moment at the keyboard with a finger on the 2 key, and turned a transfer of 62.40 euros into one of 222 million. It was noticed. **Operational risk** is everything of this kind: people, procedures, computers and events from outside that go wrong. It's the oldest kind of risk and the last to be measured, because it's so *varied*: a fire, a fraud, a mistyped digit, a pandemic, a lawsuit.

**What distinguishes it from market and credit risk?** You don't take it on *in order to* earn. More operational risk doesn't bring more return. It has no upper limit and no price on the market. And it often comes disguised: a loan loss that arose because the security was never registered is, in truth, an operational one.

**Two very different populations.** *Frequent and small*: wrong transfers, card fraud: hundreds a year, predictable, a cost. *Rare and enormous*: rogue trader, billion fine: perhaps once in twenty years, and precisely this determines the capital. The first are managed by better processes, the second by imagination. Whoever only looks at their own loss database sees only the first.

**The cycle of work:** *identify* (what could go wrong?), *assess* (how often, how bad?), *control* (prevent, detect, limit), *monitor* (indicators), *report* and *learn*. The core is the workshop in which people who do the job say what worries them. An auditor from outside finds missing signatures; the clerk knows that everybody uses the same password.

**A control is only worth something if it works on the bad day.** "Four eyes" fails if the second pair signs without looking. That's why controls should be *tested*, not merely described. And the more boring a control, the more probable it is that someone will skip it.

## In detail
> Risk of loss from inadequate or failed internal processes, people and systems, or from external events. Includes legal risk, excludes strategic and reputational risk.

Nobody takes operational risk voluntarily, no one is paid for it, and it cannot be hedged on an exchange. It is the price of doing anything at all.

## Seven categories (Basel)
| Category | Example |
|---|---|
| Internal fraud | hidden trades |
| External fraud | theft, hacking, forged loans |
| Employment, safety | discrimination suits |
| **Clients, products, practices** | mis-selling, money laundering: largest *amounts* |
| Damage to assets | fire, flood |
| Business disruption, systems | outage |
| **Execution, delivery** | wrong transfer: most *frequent* |
Many small, few enormous losses: extremely fat-tailed: the largest single loss can exceed all others together.

## Finding risks
Top-down :: Board: What could endanger the strategy? (Exposures, vulnerabilities, emerging risks, PESTLE.)
Bottom-up :: Process maps, incidents, interviews. **Scenario workshops**: "a rogue trader here: how?" Cause → event → effect (**bow tie**). Common language: **taxonomy**.

## Four instruments
Loss database :: Internal (from 20,000 euros; date of occurrence, discovery, booking; gross, recoveries), external consortia (ORX). Near misses count too.
Risk and control self-assessment (RCSA) :: *Inherent* risk (without controls) → quality of controls → *residual* risk. Heat map of likelihood × impact.
Key risk indicators (KRI) :: Forward-looking: staff turnover, overdue patches, unreconciled items. Good: predictive, measurable, with threshold.
Scenario analysis :: Rare, severe; experts estimate frequency and size: bias (anchoring, availability) reduced by preparation, Delphi, external data.

!! Example: fault tree
A fraudulent payment requires: password stolen (2% a year), second approval bypassed (5%), alarm ignored (10%). Independent: $0.02\cdot0.05\cdot0.10=0.01\%$. If the same employee controls two steps, they are not independent: 0.2%, twenty times more. That is why duties are separated.
!!

## Loss distribution approach
**Frequency** (Poisson with $\lambda$ a year) × **severity** (lognormal, Pareto) → Monte Carlo → distribution of annual losses → 99.9% quantile.
$$E(L)=\lambda\,E(X),\qquad Var(L)=\lambda\,E(X^2)$$
!! Example
$\lambda=3$; size 0.1 (60%), 1 (30%), 5 (10%) million. $E(X)=0.86$; $E(L)=2.58$; $E(X^2)=0.006+0.3+2.5=2.806$; standard deviation $\sqrt{8.42}=2.90$: larger than the average: typical.
!!
**Power law:** $P(X>x)=Kx^{-\alpha}$. If losses above 20 million have probability 4% a year and $\alpha=0.8$... above 100 million: $4\%\cdot5^{-0.8}=1.1\%$.

## Reducing
Preventive (approval, separation), detective (reconciliation), corrective (backup), directive (training). Test: design *and* functioning. **Human error:** slips (automatic), mistakes (wrong rule), violations: better design instead of appeals: checklists, colour, four eyes, automation.
New products: approval process. Projects: risks before go-live.
**Transfer:** insurance (deductible, limit; **moral hazard**, adverse selection; pays late, disputes): lowers severity, not frequency. Outsourcing transfers work, not responsibility.

## Reporting
Losses against appetite, top 10 risks, KRIs with traffic lights, large incidents with **root cause**, progress of measures. Averages mislead with fat tails: show median, largest, trend by category. External events: "Could this happen here?"

## Frequency and severity
!! Example
Category "wrong payments": 40 a year (Poisson), on average 5,000 (lognormal): expected 200,000; 99.9% quantile about 0.4 million. Category "large internal fraud": 0.05 a year, on average 30 million: expected 1.5 million; 99.9%: about 180 million.
First: eight hundred times as frequent. Second: over 400 times as important for capital.
!!
Seven event types :: Internal fraud; external fraud; employment practices; clients, products and business practices (largest losses: fines); damage to physical assets; system failures; execution and process management (most frequent).
Risk and control self-assessment (RCSA), key risk indicators (KRI), loss data, scenarios :: Four sources of information: opinion today; early signs; past; imagination.
` },
    modelrisk: {
      t: 'Model risk and validation', d: 'definition, sources, development, validation, governance, case studies, stress of models, machine learning',
      x: String.raw`
## From the ground up
A map isn't the landscape. It leaves out trees, houses, puddles, and that's why it's useful. It becomes dangerous when someone follows it into a river because the bridge on the map hasn't existed for three years. Financial models are maps. **Model risk** is the loss from trusting a wrong map, or misreading a right one.

**Four ways of going wrong.** *The model is conceptually wrong*: assumes a bell curve where there isn't one. *It's correctly conceived but wrongly built*: a sign, a unit, a formula in cell D14. *It's correct but fed with poor data*. *It's right but used for something for which it wasn't made*: a formula for mortgages in Ohio is used for flats in Florida. The last is the most common and hardest to spot, because the calculation itself is flawless.

**How does one protect oneself?** *Validation*: someone who didn't build it takes it apart: is the theory sensible? Do results fit reality? What happens with extreme inputs? *Challenger model*: a second, simpler one next to it: if the two diverge, there's something to learn. *Inventory*: do we even know which models we have? (Large banks discover thousands.) *Limits of use* in writing. *Reserve*: the more uncertain a price, the more is deducted.

**Why is it so difficult in practice?** Because the validator says "no" to a colleague who has worked on it for a year and is supported by the most profitable department. Independence is thus an organisational question, not a mathematical one.

**With machine learning a further question arises:** what if no one can explain any longer *why* the model decides? It may have learnt something that happens to be correct (ruler on the photo means tumour, since doctors measure tumours). Then testing on different data, simple explanations for individual decisions and monitoring in use are not extras but the minimum.

## In detail
"All models are wrong, but some are useful" (George Box). **Model risk** is the possible loss from decisions based on wrong or wrongly used models. Two sources:
1. **The model is wrong:** assumption, data, mathematics, code.
2. **The model is right but used wrongly:** for another product, market, purpose; output misunderstood.

## Anatomy of a model
Input (data, assumptions) → processing (theory, code) → output → *use*. Errors possible in each part.
Risk grows with complexity, uncertainty of inputs, breadth of use, and size of consequences: **materiality** determines the effort.

## Development
Clear purpose; documented theory; alternatives considered; suitable data (representative? proxies marked?); tests: accuracy, robustness, stability, limits, extreme values; judgement-based **overlays** documented and time-limited.

## Validation: by independent people
**Conceptual soundness:** are assumptions, variables, method plausible, in the literature, documented?
**Ongoing monitoring:** do conditions still apply? Process verification, **benchmarking** (alternative model), overrides: how often is the result overruled?
**Outcome analysis:** backtesting: forecast against reality out of sample; discrimination (AUC) and calibration for credit models.
**Effective challenge** requires *independence, competence, influence*: the validator must be able to stop the model.

## Governance
Inventory of all models (including spreadsheets and purchased ones); classification; owner; policy approved by the board; yearly review; internal audit; limits for use; consequences.
Purchased models: vendor must explain; test yourself; plan for the vendor's disappearance.
The American guidance SR 11-7 (2011) shaped this everywhere; in 2026 it was replaced by a revised one that puts more weight on proportionality. The principles remained.

## Cases
| Case | Error | Lesson |
|---|---|---|
| LTCM | history of a calm period, liquidity missing | stress, size |
| London Whale | spreadsheet, copy by hand, new model approved hurriedly *because* it gave a lower VaR | independence, change control |
| Mars Climate Orbiter | units mixed (pounds, newtons) | interfaces |
| Gaussian copula | one parameter for everything | limits known but ignored |
| NatWest options, 1997 | wrong implied volatilities entered by the trader | independent price verification |
| Zillow, 2021 | price model bought houses at the turning point | feedback, own market share |
!! Example: how much is one parameter worth?
Portfolio of options, vega 2 million per volatility point. Two acceptable methods for the volatility surface differ by 0.8 points: 1.6 million difference in value, with no trade. Such a range belongs in a **model reserve**: price verification with "prudent valuation" (90% confidence).
!!

## Measuring model risk
Difference among plausible models; range under changed parameters; frequency of overrides; capital add-on; limits on dependence on *one* model.

## Learning machines
More parameters, less transparency, change by retraining. Additional checks: explanation (Shapley values), stability over time, **drift**, bias against groups, leakage of data from the future, attack by manipulated inputs. The same principle: whoever cannot say when the model fails must not use it for important decisions.

## How big is the model error?
!! Example
Exotic option, three plausible models, each calibrated to the same market prices: 4.10; 4.65; 5.30. Trader's model 5.30. Reserve: $5.30-\frac{4.10+4.65+5.30}{3}=0.62$ per unit; on 500,000 units 310,000 that aren't shown as profit until the option expires. The spread of 1.2 (26%) *is* the model risk, although every single model fits "perfectly".
!!
!! Example: a simple check with extreme inputs
Volatility 0 → value must be the discounted intrinsic one; price 0 → call 0; term → 0: payoff. A model that fails here needs no further statistics.
!!
` },
    outsourcing: {
      t: 'Third parties, cyber risk and resilience', d: 'outsourcing life cycle, contract, concentration, cyber threats and frameworks, resilience metrics, testing, digital dependence',
      x: String.raw`
## From the ground up
You no longer bake bread yourself but buy it. That is sensible: the baker is better at it. But if the bakery burns down, you have no bread, and your guests don't complain to the baker but to *you*. A bank which has its computing done elsewhere is in the same position. **You can hand over a task, never the responsibility.**

**Why is it done anyway?** Cheaper, better, faster, and for security often even an improvement: a large cloud provider has more experts than any bank. The new risks: dependence (changing takes years), less insight (what are they really doing?), *concentration*: if hundreds of banks use the same three providers, a failure there is a system problem, although every individual bank has decided sensibly.

**The life cycle** of a relationship: *plan* (how critical is this? what if it fails?), *select* (financial strength, security, references), *contract* (service levels, right to inspect, subcontractors, data location, exit), *monitor* (not trust, but measure), *terminate* (how do we get our data back, and who then does it?). The last point is usually forgotten at the first meeting, when negotiating power is greatest.

**Cyber risk** differs from other operational risks in one thing: on the other side there is a *thinking opponent*. Fire doesn't look for the gap in the fire wall. Therefore probability from past data is of little use, and prevention alone isn't enough. One assumes that somebody will get in. The questions are then: how quickly do we notice? How far do they get? How quickly are we back?

**This has given rise to the idea of resilience.** Not "how do we prevent every failure?", but: "which services must never be interrupted for longer than X hours, and do we manage that even if the worst happens?". This sounds like a small change of wording, but it turns the approach around: starting from the customer rather than from the computer.

## In detail
Banks buy computing power, software, call centres and payment processing. The work goes outside, **responsibility stays**. And if a hundred banks use the same provider, its failure is no longer an individual problem.

## Risks of third parties
Compliance, concentration (one provider for much, or all banks with the same one), reputation, country, operational, legal, **subcontractors** (fourth parties), lock-in.

## Life cycle
1. **Planning:** Why? What is critical? What if it fails? 2. **Due diligence:** finances, experience, security, references, continuity plan, insurance. 3. **Contract.** 4. **Monitoring** by importance. 5. **Exit:** transition plan, data back, alternative.
**The contract:** scope, price, service levels, right to audit, data ownership and location, confidentiality, incident report within hours, subcontracting, indemnity, limits of liability, dispute, termination, business continuity, access for supervisors.
!! Example: is it worthwhile?
In-house 5 million a year, provider 3.6. Additional supervision 0.4; expected loss from outages $3\%\cdot10=0.3$; exit reserve 0.2. True saving 0.5 instead of 1.4.
!!

## Cyber risk
**Goals of protection: confidentiality, integrity, availability.** Attackers: criminals, states, insiders, activists. Methods: phishing (most frequent beginning), malware, **ransomware**, denial of service, stolen passwords, supply chain (update poisoned), zero-day gaps, social engineering, deepfake calls.
**Framework (NIST):** govern → identify → protect → detect → respond → recover. Measures: updates quickly, multi-factor login, least rights, segmented networks, encryption, backups offline, training, tests.
Case Equifax :: Known gap in web software, patch available for two months; scan did not find it; expired certificate blinded monitoring for 19 months; 147 million records; costs 1.4 billion. Not one mistake but a *chain*: assets not listed, responsibility unclear.
**Regulators' practices:** board responsibility, own strategy, information sharing (FS-ISAC, voluntary), **penetration tests** led by threat intelligence (TIBER, CBEST), incident reports. EU: **DORA** since January 2025, also supervision of critical providers.

## Resilience: not whether but when
Traditional: prevent. **Operational resilience**: assume that it happens; important services must continue.
1. Identify **important business services** from the *client's* point of view (payments, withdrawals).
2. Set **impact tolerance**: maximum bearable disruption ("payments: 4 hours").
3. Map people, systems, providers behind it. 4. Test severe but plausible scenarios. 5. Close gaps, learn, communicate.
RTO :: *Recovery time objective*: how soon back?
RPO :: *Recovery point objective*: how much data may be lost?
!! Example
Backup every 6 hours, recovery takes 5. $RPO=6$ h, $RTO=5$ h. Tolerance: 4 hours, 15 minutes of data. Both missed: mirrored data centre needed (RPO seconds, RTO 1 hour). Cost against expected loss and *duty* to customers.
!!
Availability of 99.9% = 8.8 hours of failure per year; two independent systems in parallel: $1-0.001^2=99.9999\%$: *if* they are really independent (same software update?).

## The financial system as a whole
Three cloud providers host a large part; payment systems and clearing houses are single points. **Quantum threat:** "harvest now, decrypt later": start changing keys to post-quantum methods (inventory → priority → migration until about 2030 to 2035). AI helps attackers and defenders alike. Policy: designate critical providers, joint exercises, common standards, contingency plans for the *simultaneous* failure of several banks.

## Resilience in figures
!! Example
Service "payments": tolerable interruption 4 hours. Chain: app → network → cloud → core system → clearing. Availability 99.9; 99.95; 99.95; 99.9; 99.99%: together $99.69\%$: 27 hours a year. *A chain is worse than its worst link.*
Second cloud region (independent): 99.95 → $1-0.0005^2=99.99998\%$; duplicating the core system too: total 99.84%: 14 hours. Remaining: app and network. In a test the switch-over took 7 hours, because a certificate was missing: so the tolerance of 4 is *not* met, whatever is on paper.
!!
RTO, RPO :: Recovery time objective (how long?), recovery point objective (how much data may be lost?).
Attack types :: Phishing, ransomware, supply chain, overload (DDoS), insider.
` },
    fincrime: {
      t: 'Financial crime, compliance and investor protection', d: 'money laundering, terrorist financing, customer due diligence, monitoring, sanctions, fraud, MiFID, conduct',
      x: String.raw`
## From the ground up
A drug dealer has two suitcases of cash and a problem: whoever pays for a villa from a suitcase will be asked questions. The money has to receive a *story*. **Money laundering** is the art of inventing a past for money. Three steps: *place* (many small payments; a restaurant with surprisingly good takings), *disguise* (transfer around the world, through companies with nice names), *integrate* (buy a hotel). Banks are the places through which it has to go; so the law makes them watchmen.

**What does the watchman have to do?** Know who the customer really is (**know your customer**), also *behind* the company: which human being ultimately owns it? Understand what is normal for them. Watch whether something is abnormal. Report it, *without* telling the customer. Keep records. Effort according to risk: a pensioner with a savings account needs little; the relative of a minister from a corrupt country, much.

**Terrorist financing** is the mirror image: here clean money is to serve a dirty purpose. Amounts are small, origin legal: hence much harder to detect. **Sanctions** are simple in principle (these people: no), difficult in practice: names in different alphabets, companies with a 49% stake.

**Investor protection** belongs to the same family: protecting those who know less. Is the product suitable? Were costs disclosed? Did the seller receive a commission? The basic idea of modern rules (MiFID II in Europe) is that a warning in small print isn't enough: the seller has to *act* in the client's interest, and product designers have to consider for whom it's meant, before it's sold.

**An uncomfortable figure:** estimates say less than 1% of laundered money is confiscated. The banks' effort costs several times as much as is seized. Whether the system deters or just produces paper is a serious debate.

## Money laundering: three stages
**Placement** (cash into the system) → **layering** (many transfers, companies, countries) → **integration** (house, business). Terrorist financing is the reverse: often clean money for a dirty purpose, small amounts.
Why does it concern banks? They are the door. Penalties run into billions (HSBC 1.9 billion in 2012; Danske Bank 2 billion after suspicious flows of about 200 billion through Estonia; TD Bank 3 billion in 2024).

## Risk-based approach
No unlimited control of everybody, but more effort where risk is higher. **Risk assessment**: customers, products, countries, channels.
**Three lines:** customer adviser (knows the client), compliance (chief anti-money-laundering officer, independent), audit.

**Know your customer (KYC):**
1. **Identify** and *verify* identity from reliable sources; the **beneficial owner** (more than 25%).
2. Purpose of the relationship, origin of funds.
3. Risk profile: *simplified*, normal, or **enhanced** due diligence (politically exposed persons, high-risk countries, correspondent banks).
4. Ongoing: keep data up to date, compare transactions with expectations. If identity cannot be verified: no account.

**Monitoring:** rules (just under 10,000: *smurfing*; sudden activity; round trips) and models; alert → investigation → **suspicious activity report** to the authority, without informing the client (*tipping off* prohibited).
!! Example: precision of alarms
1,000,000 transactions, 100 criminal. The system finds 90% of them and gives a false alarm on 0.5% of the others. Alarms: $90+4{,}999.5\approx5{,}090$; genuine: 1.8%. Of 57 alarms, one is a hit. Reducing false alarms to 0.1% raises the share to 8.3%: that is worth more than raising detection from 90 to 95%.
!!
**Groups:** one policy, worldwide exchange of information, the stricter rule; outsourced checks remain one's own responsibility. **Sanctions lists**: comparison of names, also for payments passing through.

## Fraud
External (card, identity, transfer after deception), internal, loan fraud. Triangle: motive, opportunity, justification. Controls: separation of functions, limits, two-factor, analysis of behaviour, whistleblowing line.
A lesson from supervisory cases: growing quickly without growing the compliance department; backlogs of thousands of alerts; warnings known for years.

## Protecting investors
**MiFID II (EU, 2018):** client categories (retail, professional, eligible counterparty); **suitability** (advice) and **appropriateness** (without advice) tests; product governance (*target market*); no commissions for independent advice; costs disclosed; research paid for separately (eased since); best execution; transparency of trades also for bonds and derivatives; records of calls.
**Dodd–Frank (USA, 2010):** consumer protection bureau, Volcker rule, clearing of swaps, whistleblower rewards (10 to 30% of the penalty). **Regulation Best Interest** (2020).
**Conduct risk:** harm to customers through one's own behaviour: payment protection insurance (UK, about 38 billion pounds in compensation), LIBOR, FX fixing, mis-sold swaps.
Prevent: understand products from the customer's side, sales incentives, language, complaints as an early warning, vulnerable customers.

**Cost of compliance:** 2 to 5% of costs; but the cost of failure includes fines, business restrictions (asset cap at Wells Fargo from 2018 to 2025), supervision by monitors, and years of management attention.

## Why so many false alarms?
!! Example
1 million transactions, 200 of them suspicious (0.02%). System detects 90% of them, and sounds a false alarm in 1% of the others. Alarms: 180 real + 9,998 false: only **1.8%** are justified. Analysts who see 98 false ones in a row will overlook the 99th.
Better system: false alarm 0.2%: 180 of 2,180: 8.3%. So quality is measured by *false alarms*, not by the detection rate.
!!
Typologies :: Smurfing (many payments just below the reporting threshold), trade-based laundering (invoices too high or too low), shell companies, casinos, property, crypto mixers.
` },
    ecap: {
      t: 'Economic capital, RAROC and capital planning', d: 'risk capital, confidence level, aggregation, RAROC and hurdle rate, adjusted RAROC, stress tests, capital plan',
      x: String.raw`
## From the ground up
How much of its own money does a bank need? Accountants say: assets minus debts, this much we *have*. The authority says: at least this much you *must* have. The bank's own risk manager asks a third question: how much would we *need*, given our real risks, so that we'd survive the worst year in a thousand? That's **economic capital**.

**Why three answers?** Because each has a different purpose. Regulatory rules must be the same for everyone, simple, verifiable; so they only roughly match an individual bank. Economic capital fits tightly but depends on one's own models. If the two diverge widely, this is interesting: either the bank carries risks the rules overlook, or vice versa.

**The best thing about it is a common currency.** How do you compare a credit card business (high interest, many small defaults) with currency trading (no loan, but fluctuation)? Convert both into *capital needed*. Then ask: how much does each earn per euro of capital? That is **RAROC**. A business with 20 million profit can be worse than one with 5, if it ties up ten times as much capital.
$$RAROC=\frac{\text{income}-\text{costs}-\text{expected loss}+\text{return on capital}}{\text{economic capital}}$$

**And when is it worthwhile?** When RAROC exceeds what the owners demand. Here is a trap: with *one* hurdle rate for all, the bank prefers risky businesses, since their RAROC is high without anybody noticing that the owners demand more for such risk. Hence the **adjusted RAROC**, which takes beta into account.

**Capital planning** adds time: what will our capital be in three years if a recession comes, profits collapse, and loans worsen at the same time? If it falls below the limit, act today: retain dividends, reduce risks, or raise capital, as long as nobody asks why.

## Three kinds of capital
Book capital :: What accounting shows.
Regulatory capital :: What the supervisor requires.
Economic capital :: What *our own* risk requires in order to remain solvent with a chosen probability.
$$EC=\text{loss at confidence level }\alpha-EL$$
**Which level?** From the target rating: AA ≈ 0.03% default a year → 99.97%; BBB ≈ 0.2% → 99.8%. Horizon normally one year (time to raise new capital or reduce risks).

## Calculating and adding
Market (VaR, scaled), credit (portfolio model), operational (loss distribution), business risk. **Aggregation:**
Sum :: Correlation 1: cautious.
Variance–covariance :: Correlation matrix: simple.
Copulas :: Flexible, data missing.
Full simulation of common drivers :: Best, expensive.
!! Example
Market 30, credit 60, operational 20; correlations 0.5 (M–C), 0.2 (M–O), 0.2 (C–O).
Squares: $900+3{,}600+400=4{,}900$. Cross terms: $2(0.5\cdot1{,}800+0.2\cdot600+0.2\cdot1{,}200)=2{,}520$. Root of 7,420: 86.1. Sum 110: diversification 22%. Who receives this benefit: each unit by its *marginal* contribution (for steering), or *stand-alone* (for judging a unit whose manager does not influence the others)?
!!

## RAROC
$$RAROC=\frac{\text{income}-\text{costs}-EL-\text{taxes}+\text{return on capital}}{\text{economic capital}}$$
Compared with a **hurdle rate**:
$$h=\frac{CE\cdot r_{CE}+PE\cdot r_{PE}}{CE+PE}$$
(common and preferred equity). Above: creates value.
!! Example
Loan portfolio 1,000; interest 7%, funding 5%, costs 6, $EL$ 0.6%; economic capital 75 invested at 4%; tax 25%.
$(70-50-6-6+3)\cdot0.75=8.25$; $RAROC=11.0\%$. With a hurdle of 10%: good.
!!
**Problem:** a fixed hurdle rate treats risky and safe businesses alike: rejects good safe ones, accepts bad risky ones. **Adjusted RAROC:**
$$ARAROC=RAROC-\beta_E(R_M-R_F)\ge R_F$$
Loan with $\beta_E=1.4$, premium 5%: $11-7=4\%$, against $R_F=4\%$: just break-even, no longer good.
**Uses:** pricing, capital allocation, bonuses, decision to enter or leave. **Limits:** all errors in EC and EL are carried over; one year only; horizon and default probability *point in time* or *through the cycle*?

## Good practice in frameworks (Basel Committee)
Risk measure justified (VaR, ES); consistent across risks; correlations tested; **validation** (backtests hardly possible at 99.97%: therefore benchmarking, sensitivity, use test); special difficulties: dependence in credit, counterparty exposure (wrong-way), interest rate risk in the banking book (deposits without maturity, prepayment options).

## Capital planning
**Seven principles** for large banks: 1. sound risk management foundation 2. effective loss estimates 3. solid resource estimation (revenue, capital) 4. sufficient capital adequacy impact (combined) 5. capital policy (targets, triggers, dividends) 6. internal controls 7. governance.
**Stress test of a bank:** scenario → *net revenue before provisions* − credit losses − trading losses − operational losses → profit → capital ratio, quarter by quarter.
!! Example
CET1 60, RWA 500: 12.0%. Two stress years: revenue 18, credit losses 28, trading 7, operational 3, tax relief 4, dividends 0; RWA +8% = 540. Capital $60+18-28-7-3+4=44$; 8.1%. Minimum 4.5%: stays above; buffer used: 3.9 points = **stress capital buffer** (minimum 2.5).
!!
**Before 2008** tests were static, single-factor, without second effects; since **SCAP (2009)** macroeconomic, simultaneous, *disclosed*: publication restored confidence. Trade-off: too much detail of the model lets banks optimise for the test; danger of uniform behaviour. Difference: US supervisor calculates itself, in Europe the banks calculate under constraints.

## Two businesses compared
!! Example
*A: company loans* 1,000; margin 2.2% (22), costs 8, EL 6; capital 60, invested at 3% (1.8); tax 25%: $\frac{(22-8-6+1.8)\cdot0.75}{60}=12.3\%$. *B: trading* income 30, costs 18, EL 0; capital 45 (1.35): $\frac{13.35\cdot0.75}{45}=22.3\%$.
B looks better. *Adjusted* with $R_f=3\%$, market premium 5%: A beta 0.9: $\frac{12.3-3}{0.9}=10.3$; B beta 2.4: $\frac{22.3-3}{2.4}=8.0$. Compared with 5% both create value; A more per unit of market risk.
!!
Diversification benefit :: Sum of individual risks 105, total 84: a fifth less. Distributing it among the units is a political question; mathematically by component contributions.
` },
    basel: {
      t: 'Basel I to III and the final reforms', d: 'history, risk weights, IRB formula, capital definition and buffers, leverage, output floor, LCR and NSFR, operational risk standard, comparison',
      x: String.raw`
## From the ground up
In 1974 a small bank in Cologne, Herstatt, was closed at midday. Partners in New York had already paid their Deutschmarks and were waiting for dollars that never came. The shock led central banks to meet regularly in Basel. Since then they have been working on a question that never ends: *how much of its own money must a bank have so that others need not pay for its mistakes?*

**Why does the state interfere at all?** With a baker creditors take care that he doesn't borrow too much. Depositors can't (too small) and needn't (insured). So a bank has an incentive to run with little capital: gains belong to it, great losses to the public. The capital rule compensates for this lack of discipline.

**The history as a series of repairs.** *Basel I (1988)*: simple: 8% of risk-weighted assets, four drawers (state 0, banks 20, mortgages 50, companies 100%). Too simple: a loan to Siemens weighed the same as one to a kiosk: so banks kept the kiosk. *Market risk (1996)*: own VaR models allowed. *Basel II (2004)*: finer: weights by rating or by the bank's own estimates; plus operational risk; three pillars (rule, supervision, publicity). Too trusting: banks calculated their own requirements, downwards. *Basel III (2010 on)*: after the crisis: *more* capital, *better* capital (real equity instead of hybrid paper), buffers, a simple brake independent of models (**leverage ratio**), and for the first time rules for *liquidity*. *Final reforms (2017)*: own models may save at most 27.5% compared with the standard (**output floor**).

**The pendulum** swings between "simple and cheatable" and "exact and manipulable". Today's answer: use both and let the stricter one count.

## In detail
Why does the state prescribe capital for banks? Because their failure harms others, and because insured depositors do not watch. **Capital** is not money in the vault but the part of financing which need not be repaid.

## Basel I (1988)
Capital ≥ 8% of RWA; five weights: 0% (state), 20% (banks), 50% (mortgages), 100% (companies). Off balance sheet: credit conversion factors; derivatives: replacement value + add-on. 1996: market risk with VaR (10 days, 99%, multiplier 3).
Weakness: AAA company like a start-up: invites regulatory arbitrage.

## Basel II (2004): three pillars
**1 Minimum capital · 2 Supervisory review · 3 Market discipline (disclosure).** Credit risk by standard (external ratings), foundation IRB (own PD), advanced IRB (own PD, LGD, EAD).
$$K=LGD\left[\Phi\left(\frac{\Phi^{-1}(PD)+\sqrt R\,\Phi^{-1}(0.999)}{\sqrt{1-R}}\right)-PD\right]\cdot MA,\qquad RWA=12.5\,K\,EAD$$
Worst default rate in a thousand years minus the expected one; $R$ falls from 0.24 to 0.12 with rising PD; $MA$: maturity adjustment.
!! Example (without maturity adjustment)
$PD=1\%$, $LGD=45\%$, $R=0.12(1+e^{-0.5})=0.193$. $\frac{-2.326+0.439\cdot3.090}{0.898}=-1.080$; $\Phi=14.0\%$. $K=0.45\cdot(0.1403-0.01)=5.86\%$; RWA 73% of exposure.
!!

## After the crisis
**Basel 2.5 (2009):** stressed VaR, incremental risk charge, securitisation dearer.
**Basel III (2010):** better and more capital:
| | % of RWA |
|---|---|
| CET1 | 4.5 |
| Tier 1 | 6.0 |
| Total | 8.0 |
| + conservation buffer | 2.5 (CET1) |
| + countercyclical | 0 to 2.5 |
| + systemically important | 1.0 to 3.5 |
If the buffer is touched: restriction of dividends and bonuses, no failure. **Leverage ratio** Tier 1 ÷ total exposure ≥ 3% (without risk weights, as protection against wrong models). **CVA** charge. **TLAC/MREL**: debt that can be converted to equity in resolution: creditors pay instead of taxpayers. **Contingent convertibles**.
**Liquidity:**
$$LCR=\frac{\text{high-quality liquid assets}}{\text{net outflows in 30 days}}\ge100\%,\qquad NSFR=\frac{\text{available stable funding}}{\text{required stable funding}}\ge100\%$$
!! Example
Liquid assets 90 (level 1) + 20 level 2A (−15%) = 107. Outflows: stable deposits 600 × 5% = 30, other deposits 200 × 10% = 20, wholesale 80 × 100% = 80; inflows 40 × 50% = 20 (max. 75% of the outflows). Net 110. $LCR=97\%$: too low by 3.
!!

## Final reforms (2017, "Basel III endgame")
Reason: the same portfolio gave banks up to four times different RWA.
- Finer standardised approach: mortgages by loan-to-value (20 to 70%), companies with rating BBB 75%.
- Restriction of IRB: no own LGD for large companies and banks, minimum values (PD 0.05%).
- **Output floor:** RWA from models ≥ **72.5%** of standardised RWA (phased in).
- New CVA; leverage surcharge for global banks.
!! Example: floor
Models: 520; standard: 800. Floor 580: capital counts on 580: +11.5%.
!!

## Operational risk: one standard for all
Formerly: basic indicator (15% of gross income), standardised (12 to 18% by business line), internal models (AMA). Now:
$$ORC=BIC\cdot ILM,\qquad ILM=\ln\left[e-1+\left(\frac{LC}{BIC}\right)^{0.8}\right]$$
$BIC$ from the **business indicator** (interest, services, financial component): 12% up to 1 billion, 15% to 30 billion, 18% above. $LC$ = 15 × average yearly losses of ten years.
!! Example
Business indicator 5 billion: $BIC=0.12\cdot1+0.15\cdot4=0.72$. Average losses 0.06: $LC=0.90$. $ILM=\ln(1.718+1.25^{0.8})=\ln2.914=1.069$. $ORC=0.77$ billion. Many countries (EU, UK) set $ILM=1$.
!!
Loss data: ten years, from 20,000 euros, gross, independent review.
Implementation varies: EU from 2025 (market risk later), UK from 2027, USA with its own version: check the state at the time.

## The capital stack today
!! Example
Bank with RWA 500, total assets 1,100. Minimum CET1 4.5% (22.5); conservation buffer 2.5% (12.5); countercyclical 1% (5); surcharge for systemic importance 1.5% (7.5): CET1 total 9.5%: **47.5**. Plus AT1 1.5% (7.5), Tier 2 2% (10): total 13%: 65.
Leverage ratio: Tier 1 $\frac{55}{1100}=5.0\%$ ≥ 3% ✓. If the bank has CET1 of 44 (8.8%): not illegal, but in the buffer: dividends and bonuses limited.
!!
Risk weight :: Loan of 100 at 50% weight requires $100\cdot0.5\cdot0.08=4$ of capital.
Pillar 2 :: Individual surcharge by the supervisor for what Pillar 1 overlooks: interest rate risk in the banking book, concentration, business model.
` },
    ai: {
      t: 'Artificial intelligence and non-banks as systemic questions', d: 'uses, market effects, correlation, supervision; non-bank intermediation, links, fragilities, policy; public debt',
      x: String.raw`
## From the ground up
Three themes that at first glance have little in common: machines that decide; financial companies that aren't banks; states with growing debts. The common question is: *could something that is sensible for each individual become dangerous for everybody together?* That is **systemic risk**, and it can't be recognised by looking at individuals.

**Artificial intelligence.** For an individual bank it brings better fraud detection, quicker loans, cheaper service. For the system, new questions. If all use the same three models and the same data, they decide in the same way at the same time: *a herd without knowing it*. If a program reacts in milliseconds, an error can go round the world before anybody has finished their coffee. If a language model hears a false rumour, it spreads it more fluently than any human being. And fraudsters use it too: cloned voices, forged documents. Conversely: supervisors and defenders also become better.

**Non-banks** (funds, insurers, private lenders, trading firms) now hold about half of all financial assets. They are useful: competition, more sources of finance. But they do things banks do (borrowing short, lending long, leverage) without deposit insurance and access to the central bank. In March 2020 it wasn't the banks that wavered but money market and bond funds and leveraged hedge funds. The banks aren't uninvolved: they lend to them.

**Public debt.** Government bonds are the foundation on which everything stands: collateral, reserve, yardstick. If this foundation itself starts to move, it hits all at once: banks (that hold many), funds (that use them as security), companies (whose interest rates depend on them). Then the *lender of last resort* buys bonds, and must explain that it is saving the market, not financing the state.

**What do supervisors do?** Shed light (data on leverage), dampen (margin, liquidity buffers, limits), prevent monoculture (models, providers), and practise (common stress tests, now including non-banks).

## Artificial intelligence in finance
**Uses:** credit scoring, fraud detection, document reading, customer service, trading, risk models, programming, supervision itself (*suptech*).
**What is new?** Models learn patterns nobody has written in; language models handle text; agents act on their own.

**Four channels of danger to stability:**
1. **Third-party concentration:** few providers of chips, cloud, foundation models.
2. **Market correlation:** similar models with similar data → the same trades at the same time.
3. **Cyber:** better attacks, deepfakes; also better defence.
4. **Model risk, data quality, governance:** opaque, plausible errors (*hallucination*), drift.
!! Example: how similar models move markets
100 funds of 1 billion each reduce shares by 10% when their model signals risk. If the signals are independent (5% a day), 0.5 billion is sold on average, hardly ever more than 1.2. If all use the *same* model: 95 days nothing, on 5 days 10 billion. Same average, completely different tail.
!!
Prices might become more efficient in normal times and jump more in stress. Unclear: collusion without agreement between learning algorithms; responsibility when an agent acts.
**Supervision:** existing principles (model risk, outsourcing, conduct) apply; EU AI Act: credit scoring is *high risk*: documentation, human oversight. Practice: inventory, testing before use, human decision in important cases, monitoring, exit plan.

## Non-bank financial intermediation
Investment funds, hedge funds, insurers, private credit, finance companies, stablecoins: about half of the world's financial assets. **Advantages:** competition, diversity of financing, risk outside insured deposits. **Fragilities:**
| Weakness | Where | Example |
|---|---|---|
| Liquidity mismatch | open-ended bond, property funds | March 2020; gated property funds |
| Leverage, often invisible | hedge funds, family offices | Archegos 2021: banks lost 10 billion |
| Margin spirals | pension funds with LDI | Great Britain, September 2022 |
| Interconnection | banks finance funds, insurers buy loans | |
| Valuation | private credit | |
$$\text{margin call}\approx\text{leverage}\cdot\text{duration}\cdot\Delta y$$
LDI fund with leverage 4 and duration 20: yields +1% cost 80% of capital: must sell government bonds → yields rise further → central bank buys.

**Private credit** in particular: loans migrated from banks, but banks lend to the funds (subscription and NAV lines, leverage): risk returns indirectly, one layer senior. Untested in long recessions; semi-liquid vehicles bring redemption pressure; insurers owned by private equity firms invest in their own loans.
**Policy:** data first (who owes whom?); liquidity tools (swing pricing, notice periods); minimum haircuts; margin preparedness; stress tests of the whole system; a lender of last resort for non-banks? Trade-off with moral hazard. "Same activity, same risk, same rule."

## Debt of the state as a risk for banks
$$\Delta d\approx(r-g)\,d-pb$$
$d$ debt ratio, $pb$ primary surplus. $d=110\%$, $r=4\%$, $g=3\%$: a primary surplus of 1.1% is necessary merely to stabilise. **Doom loop:** banks hold government bonds, the state guarantees banks: weakness of one infects the other. **Fiscal dominance:** central bank keeps rates low for the sake of the state; the opposite: monetary dominance. Basis trades of hedge funds in government bonds connect all three topics: leverage, non-banks, public debt.

## How a herd arises
!! Example
100 investors with 1 billion each. *Different* rules: on a −3% day 8 sell, each 10%: 0.8 billion: price −0.2%: end. *Same* model: 70 sell: 7 billion: price −2% more: next threshold: 90 sell: another 9 … total −9%. Each model was tested individually, and faultless. *What was missing was the question of how many others are using it.*
!!
Explainability, fairness, accountability :: Can the refusal of a loan be justified? Does it disadvantage a group? Who is liable? These three questions underlie almost all rules on AI in finance (in Europe the AI Act classes credit scoring as high-risk).
` },
  },
});
