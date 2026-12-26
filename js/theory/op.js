/* Működési kockázat részletesen: azonosítás, mérés, csökkentés, jelentés, ellenállóképesség, kiber, pénzmosás, harmadik felek, befektetővédelem, modellvalidálás. */
KT.theory('op', {
  sym: [],
  mods: {
    ident: {
      t: 'Finding operational risks', d: 'cause, event, effect; top-down and bottom-up tools; scenario workshops and their biases; taxonomy and three levels',
      x: String.raw`
You cannot manage what you have not noticed. Operational risks are hidden in everyday routine: the employee who has always done it like this, the spreadsheet only one person understands. Identification therefore needs a *method*, not only attention.

## Speaking precisely: cause, event, effect
Take the sentence "There is a risk of poor training". It names a **cause**, not a risk. "There is a risk of a fine" names an **effect**. The **event** lies in between: "an employee transfers money to the wrong customer". The chain is: *insufficient training → wrong transfer → loss and complaint*. The distinction is practical: causes are treated by *prevention*, events by *detection*, effects by *limiting damage*. A **bow tie** diagram shows causes on the left, consequences on the right, and controls on both sides.

## From above: what threatens the goals?
Management asks a few large questions, two to four times a year.
Exposures :: What do we depend on heavily? (One main customer, one provider, one product.)
Vulnerabilities :: Where are we weak? (Old systems, high turnover, much manual work.)
Risk wheel :: A circle of themes (people, technology, law, environment, reputation) as a stimulus for discussion.
Emerging risks :: What is new or changing? Politics, technology, climate, society.
The advantage is the view of the whole. The disadvantage: details do not appear at this height.

## From below: where can a process go wrong?
**Process mapping** draws every step, asks at each "what could happen here, and what prevents it?". The right level of detail: about as many steps as fit on one page.
**Event analysis:** own losses and near misses, and those of others. Clusters show weaknesses.
**Interviews** with experienced staff: "What keeps you awake? What has nearly gone wrong? If you wanted to steal from us, how would you do it?"

## Scenarios: the rare and the terrible
For events that have not yet occurred there are no data, only imagination and judgement.
1. **Prepare:** collect external losses, results of self-assessment, weaknesses. 2. **Workshop** with experts from business, risk, technology, law: collect ideas without judging them. 3. **Select** 10 to 15 relevant ones. 4. **Describe:** cause, course, controls failing, consequences, cost in items (compensation, fine, overtime, lost customers). 5. **Estimate** frequency and size. 6. **Validate**, document, repeat yearly.

People estimate badly, and in predictable ways:
| Bias | In the workshop | Remedy |
|---|---|---|
| Availability | the event in last week's news seems likely | data from many years |
| Anchoring | first figure pulls all others | everyone writes down their own estimate first |
| Group pressure | nobody contradicts the boss | Delphi: anonymous rounds |
| Overconfidence | range too narrow | ask for a 90% interval, then test it |
| Motivation | small losses, small capital | independent moderator |
!! Example: estimating by parts
"How often does a serious data theft occur?" Hardly anyone can answer. Split up: attempts that reach an employee: 40 a year; employee is deceived: 5%; technology does not stop it: 10%; the thief finds valuable data: 25%. $40\cdot0.05\cdot0.10\cdot0.25=0.05$ a year: once in 20 years. Now each figure can be discussed, and one sees what helps: training halves the second factor, encryption the fourth.
!!

## A common language: taxonomy
Everybody must mean the same by "fraud". The Basel categories (seven at the first level, about twenty at the second) are the starting point; a third level names concrete events. A good taxonomy is complete, without overlap, and contains *events* and not causes. In parallel there are lists of causes, effects and controls, so that one can evaluate: "Which cause stands behind most of our losses?"
` },
    measure: {
      t: 'Measuring and assessing operational risk', d: 'loss databases, boundary questions, RCSA, heat maps, indicators, fault trees, frequency and severity, from data to capital',
      x: String.raw`
## Loss data: the memory
A loss database records every event above a threshold. What sounds simple raises many questions of definition.
Which date? :: Occurrence, discovery, or booking. A fraud that began in 2019, was found in 2022 and booked in 2024 belongs in the statistics of which year? All three dates are recorded.
Which amount? :: *Gross* (before recoveries), and net separately. Direct costs (payment, fine, lawyers) and, if possible, indirect ones (overtime, lost customers).
One or many? :: Two hundred customers charged wrongly by the same error: one event.
Also gains? :: A wrong transaction that happened to earn money is a *near miss*: next time it will cost.
**Reporting bias:** departments report little because they fear consequences. Remedies: comparison with the general ledger, no punishment for reporting, but for concealing.
External data :: From consortia or public sources. They show what *could* happen, but must be scaled to one's own size, and only large, public losses are included.

## Self-assessment (RCSA)
The department judges its own risks: **inherent risk** (if there were no controls) → **effectiveness of controls** → **residual risk** → is it within the appetite, and if not, what do we do?
| Impact and likelihood | rare (< 1 in 10 years) | possible | likely (yearly) |
|---|---|---|---|
| Severe (> 10 million) | amber | red | red |
| Medium (1 to 10) | green | amber | red |
| Small (< 1) | green | green | amber |
**Beware of heat maps:** colours are not numbers; "possible × medium" cannot be added; a rare disaster gets the same colour as a frequent nuisance although one needs capital and the other a better form.

## Indicators (KRI)
A performance indicator says how well we worked, a **risk indicator** whether danger is increasing. It should be connected with a *cause*: overtime hours (exhaustion → mistakes), share of systems without updates (→ cyber), unanswered customer complaints. For each: threshold, person responsible, action. Test: did it move *before* past losses?

## From parts to the whole: fault trees and factor models
A large loss requires several controls to fail. With independent failures probabilities are multiplied; dependence destroys this advantage (see the identification example). The **FAIR** model divides risk into loss event frequency (threat frequency × vulnerability) and loss magnitude (primary + secondary), each as a distribution, and simulates.
**Swiss cheese model:** each control is a slice with holes. Harm occurs when the holes happen to lie in a line.

## Statistics: frequency and severity
*How often* and *how much* are independent questions and are modelled separately.
**Frequency:** Poisson: $P(n)=\frac{e^{-\lambda}\lambda^n}{n!}$, with $\lambda$ the average number a year. If clusters occur (variance greater than mean): negative binomial.
**Severity:** lognormal for the body, Pareto for the tail.
$$E(X)=e^{\mu+\sigma^2/2}\quad\text{for lognormal losses}$$
!! Example: from two distributions to one
Frequency: $\lambda=2$ a year. Severity: median 100,000, $\sigma=1.8$. Then $\mu=\ln100{,}000=11.51$, mean $100{,}000\cdot e^{1.62}=505{,}000$: five times the median! Expected annual loss about 1.01 million.
One run of the simulation: draw the number, for example 3; draw three amounts: 41,000, 920,000, 188,000: total 1.149 million. After a million runs: the 99.9% quantile, here about 40 million: forty times the average. Capital = quantile − expected.
!!
For high quantiles an approximation is enough: a single gigantic loss decides:
$$VaR_\alpha\approx F^{-1}\left(1-\frac{1-\alpha}{\lambda}\right)$$
Here $1-\frac{0.001}{2}=0.9995$: $e^{11.51+1.8\cdot3.29}=37$ million. That explains why the estimate of the *tail* is almost everything, and why models from different banks varied so much.

## Four data sources belong together
Internal losses (own reality), external losses (possible extremes), scenarios (future), business environment and controls (today's changes). None is sufficient alone. Use for daily work: not the capital figure, but the insight into where losses arise.
` },
    mitigate: {
      t: 'Reducing operational risk', d: 'four responses, kinds of controls and their testing, human error, prevention by design, new products and projects, insurance and outsourcing',
      x: String.raw`
After finding and measuring comes the decision. Four answers are possible: **accept** (within the appetite; cost of a control would exceed its benefit), **mitigate** (controls), **transfer** (insurance, contract), **avoid** (leave the activity).

## Controls by the moment at which they act
| Kind | When | Example |
|---|---|---|
| Preventive | before the event | separation of duties, access rights, approval |
| Detective | during or shortly after | reconciliation, alarm, smoke detector |
| Corrective | afterwards | backup, correction, compensation |
| Directive | always | instructions, training |
Preventive ones are best but slow everything down; detective ones need someone who *reacts*. **Key controls** are those whose failure alone would allow the event.

**Does the control work?** Two questions: Is the *design* suitable? And is it *carried out*? Four ways of testing, with rising reliability: asking, looking at documents, watching, repeating it oneself.
**Illusion of control:** the "four eyes principle" often means that each of the two relies on the other. Sampling of 5% finds a systematic fault, but not a rare one. A checklist ticked off without reading protects nobody.
!! Example: is a control worth it?
Payment errors: 200 a year at 1,500 on average = 300,000. A second check costs 120,000 and prevents 80%: saves 240,000: worthwhile. A third check, 120,000, prevents 80% of the remaining 60,000 = 48,000: not worthwhile. Controls too have diminishing returns.
!!

## People: error is not malice
James Reason distinguishes:
Slips and lapses :: Right intention, wrong execution: clicked on the wrong line, forgotten step. Caused by distraction, fatigue, similar forms. *Training does not help* (the person knows how it works); design does.
Mistakes :: Wrong rule or missing knowledge. Here training and support help.
Violations :: Rule consciously ignored, usually because it hinders work. Ask why: often the rule is bad.
Dismissing the person at the end of the chain removes only the last link. A **just culture** punishes gross negligence, not honest error, since otherwise nobody reports.

**Prevention by design:** plug that fits only one way round; entry field that rejects impossible values; warning only if really unusual (ten warnings a day are clicked away); one-page procedures; checklists as in aviation; quiet for critical work; automation, which in turn creates its own risks.

## Before something new begins
New product, system, outsourcing, reorganisation: here risks arise *in a concentrated form*. An approval process asks beforehand: legal position, accounting, technology, model, staff, taxes, exit? Risk management is involved at an early stage, not one day before the launch. During projects: risk to the *project* (late, expensive) and risk *from* the project (day of changeover) are different matters. A **pilot** with a few customers is the cheapest insurance.

## Transfer
**Insurance** suits rare and expensive events: fire, cyber, professional liability, dishonest employees. Points to check: exclusions, deductible, limit, waiting period, ability of the insurer to pay. Insurance pays *money*, not customers' trust. **Captive**: own insurance company of a group. In regulatory capital it no longer counts since the standardised approach.
**Outsourcing** may bring in someone who is better at it, but the bank remains responsible, and a new risk (dependence) is added.

## Reputation
Loss of trust is usually a consequence of other events and of the *reaction* to them. The first hours decide: admit, explain, help those affected, tell the truth. A bank that informs its customers itself about a mistake often loses fewer than one whose mistake is discovered by a journalist.
` },
    report: {
      t: 'Reporting operational risk', d: 'who needs what, contents, aggregating qualitative data, dealing with fat-tailed losses, conduct, good and bad reports, external disclosure',
      x: String.raw`
A report is successful if someone decides something differently after reading it. Many reports fail by this measure: eighty pages, all green, delivered three weeks after the end of the month.

## Who needs what?
| Reader | Question | Contents |
|---|---|---|
| Board | Are we within the appetite? What is new? | one to three pages: top risks, trend, large events, decisions |
| Risk committee | Where must we act? | comparison of areas, overdue measures, scenarios |
| Business unit | What must I do this week? | own losses, indicators, open points |
| Supervisor | Is the framework complete? | prescribed forms |
The higher the level, the fewer the figures and the more *judgement*. Escalation is not the same as reporting: a serious incident is passed on at once, not in the monthly report.

## Contents of a good report
1. **Summary in sentences:** what has changed, why, what we propose.
2. **Top risks** with direction of movement (rising, falling), owner, measure.
3. **Losses:** number, amount, compared with budget and previous years; largest with its cause.
4. **Indicators** outside the limits: only these.
5. **Measures:** done, on time, late.
6. **Outlook:** new products, laws, external events.

## How to add things that cannot be added
Operational risk consists of colours, words, and numbers. Averages of colours conceal: nine green departments and one red do not make "light green". Possible ways: show the *worst*; count ("3 of 40 processes red"); convert to money by scenario; weight by importance.

## Losses with fat tails
In a typical year 95% of all events cause 20% of the amount, and the five largest 70%. Then "average loss per event" is meaningless.
!! Example
Number 412, sum 18.6 million, average 45,100; median 6,200; largest 9.4 million (fine). Compared with the previous year: sum 11.0 million. "Losses up 69%" is true, but without the one fine 9.2 million: *down* 16%. A good report shows both: the everyday business (number, median) and the exceptional case (its own page).
!!
Useful pictures: losses by category as a table of number *and* amount; distribution on a logarithmic scale; line over several years. Compare with business volume: 400 mistakes in 2 million payments is 0.02%.

## Conduct risk and culture
Complaints by product and by seller; customers leaving after a sale; share of clients buying products for which they are not suitable; results of anonymous staff surveys; time between event and report. If one department never reports an event, it is not the safest but the most silent.

## Traps
- Traffic lights whose limits are moved so that they stay green.
- **Watermelon** reports: green outside, red inside.
- Everything is measured, but nothing compared with the appetite.
- Old data: events from the last quarter are discovered only now: figures of the most recent period always look too good.
- Reports to prove diligence instead of enabling decisions.

## For the public
Pillar 3 requires annual disclosure: governance, appetite, loss history of ten years, business indicator and its components, capital. The purpose is market discipline. Large single events belong in the annual report, and, if they can move the price, are to be published immediately.
` },
    resil: {
      t: 'Operational resilience', d: 'from prevention to continuity, important services, impact tolerance, mapping, testing, incident management, link with risk management',
      x: String.raw`
On a Friday in April 2018 a British bank moved five million customers to a new computer system. On Monday many could not log in, some saw other people's accounts, and it took months until everything worked. The changeover had been considered well prepared. The event changed supervision: instead of asking "how likely is it?" authorities now ask: **"Assume it happens. For how long can your customers bear it, and how do you know?"**

## What is different?
| | Operational risk management | Resilience |
|---|---|---|
| Starting point | probability × loss for the *bank* | service for *customers and market* |
| Assumption | controls prevent | prevention fails sometime |
| Aim | remain within the appetite | continue or recover within the tolerance |
| Result | capital, controls | investments, substitutes, exercises |
Both belong together: fewer events *and* quicker recovery.

## Five steps
**1. Determine important business services.** Not "the payment department", but "the customer can pay by card". Criterion: would failure harm customers, the bank's survival, or the financial system? Usually 10 to 30.
**2. Set an impact tolerance** for each: the maximum bearable disturbance, mostly in time: "card payments at most 2 hours; loan applications 5 days". The question is not "what can we achieve?" but "from when is the damage intolerable?".
**3. Map** what is behind it: people, premises, systems, data, providers. Here surprises appear: twelve services depend on the same login server; the reserve provider uses the same data centre.
**4. Test** severe but plausible scenarios: failure of the main data centre, of the cloud provider, of 40% of staff, *encrypted backups*. Assume that the disturbance has occurred; do not discuss its probability.
**5. Close gaps, learn, repeat.** The board approves; a self-assessment documents.

!! Example: from the map to the investment
Service: card payment. Tolerance 2 hours. Chain: app → login → account system → card network. Recovery times: 0.5 h; 1 h; **6 h**; 1 h (contract). The chain is as fast as its slowest link: 6 hours. Options: second account system on standby (3 million a year, 20 minutes), or a "stand-in" mode allowing payments up to 200 euros without account access (0.4 million, at once, small credit losses). The second meets the tolerance at an eighth of the price. Only thinking from the customer's point of view reveals it.
!!

## The crisis itself
Detect → assess → escalate → contain → restore → inform → learn. Roles are fixed beforehand: who leads, who decides on switching off, who speaks to customers, supervisor, press? Contact lists must also exist *on paper*: email and telephone may be affected.
Afterwards a **review without blame**: What happened? What went well? Which assumption was wrong?

## Two classic terms
Recovery time objective (RTO) :: Time until restoration.
Recovery point objective (RPO) :: Maximum age of the restored data.
Business continuity planning contains both for individual systems; resilience looks at the whole service. A recovery within the RTO of each system can nevertheless miss the tolerance of the service, if they are restarted one after another.

## Limits
Not every service can be protected at any price: tolerance is a decision about money. Redundancy with the *same* software is no redundancy (on 19 July 2024 a faulty update of a security program stopped millions of computers worldwide at the same time). And exercises that always succeed are too easy.
` },
    cyber: {
      t: 'Cyber risk in depth', d: 'attackers and motives, course of an attack, protection goals, framework functions, governance practices, testing, quantification, information sharing',
      x: String.raw`
The bank robber of the past needed courage and a car, and could carry one bag. Today's works from another continent, attacks a thousand banks at the same time, and is rarely caught. **Cyber risk** is the danger that information or systems lose one of three qualities:
Confidentiality :: Only authorised people see data. (Violated by: theft.)
Integrity :: Data are correct and unchanged. (Violated by: a forged payment.)
Availability :: Systems work when needed. (Violated by: overload attack, ransomware.)

## Who attacks, and why?
| Attacker | Motive | Typical |
|---|---|---|
| Criminals | money | ransomware, theft of accounts |
| States | espionage, disruption, money | long hidden, well equipped |
| Insiders | revenge, greed, carelessness | already have access |
| Activists | attention | overload, defacing |

## The course of an attack
1. **Reconnaissance:** who works there, which software? 2. **Entry:** in most cases by a deceptive email (phishing), a stolen password or an unpatched gap. 3. **Foothold:** install a back door. 4. **Movement** through the network, acquire higher rights. 5. **Goal:** copy data, encrypt, transfer. On average weeks pass between 2 and 5. Defence therefore has several chances; it must only take one.

## Five functions plus one
**Govern:** responsibility, strategy, appetite. **Identify:** what do we possess? A server nobody knows about is never updated. **Protect:** multi-factor login, least rights, updates, encryption, separated networks. **Detect:** monitoring around the clock, unusual behaviour. **Respond:** plan, team, communication. **Recover:** backups that are separate from the network and *tested*.

!! Example: the cost of waiting
Critical gap published on day 0. Probability that it is exploited against us rises by 2% a day. Expected damage 8 million. Updating at once costs 60,000 in overtime and a small risk of failure (1% × 1 million). Waiting for the regular date (day 30): risk $1-0.98^{30}=45\%$: expected loss 3.6 million. Speed of updates is the cheapest protection there is.
!!

## What do supervisors expect?
The board is responsible and understands enough to ask questions; a chief information security officer independent of computer operations; three lines of defence; own strategy or part of the general one; inclusion of providers; reporting of serious incidents within hours; regular tests. **Kinds of tests:** vulnerability scan (automatic) → penetration test (specialists try to get in) → **red teaming** led by threat intelligence, on live systems, without the defenders' knowledge.
**Sharing information:** among banks, from bank to supervisor (compulsory), among supervisors, from supervisor to banks, with security agencies. Obstacles: shame, competition, data protection. Advantage: what hit one today will hit the others tomorrow.

## Can it be put into figures?
Frequency × size with ranges, simulated; scenario analysis; indicators (time until update, share of staff clicking on test phishing, unknown devices). Peculiarity: attackers adapt: history says little about the future. And **accumulation risk**: the same gap hits all at once: insurers limit cover and exclude war.

## The human being
In a test 10 to 20% of employees click on a well-made phishing mail. Training lowers this to 3 to 5%, never to zero. So systems must be built so that *one* click does not lead to catastrophe. New: calls and videos with imitated voices ("the CEO needs a transfer immediately"): protection by a simple rule: call back on a known number; no exception for the boss.
` },
    equifax: {
      t: 'Case study: a chain of small failures', d: 'the Equifax breach step by step, which control failed where, consequences, general lessons, a second case for comparison',
      x: String.raw`
Large accidents seldom have one large cause. The theft of data on 147 million people at the American credit bureau Equifax in 2017 is so well documented (by a parliamentary inquiry and the supervisory authorities) that one can follow the chain link by link.

## The course
| Date | Event | Which control failed? |
|---|---|---|
| 7 March | gap in widely used web software (Apache Struts) published, update available | |
| 9 March | internal email: install within 48 hours | sent to a list that was out of date; the person responsible did not receive it |
| 15 March | scan finds nothing | scan searched in the wrong directory; no list of where the software was used |
| 13 May | attackers enter through a portal for disputes, a system from the 1970s | old technology, not separated from the rest |
| May to July | they find a file with unencrypted passwords, reach 48 databases, 9,000 queries | no separation of networks, passwords in plain text, queries not limited |
| 76 days | nobody notices | the device for checking encrypted traffic had been blind for 19 months, since a certificate had expired |
| 29 July | certificate renewed: suspicious traffic visible immediately | |
| 7 September | public informed | six weeks; website for victims insecure, call centres overloaded |

Every single failure was ordinary. Together they were a catastrophe. **If one link had held, nothing would have happened**, or little.

## Deeper causes
Responsibility :: The security chief reported to the head of the legal department instead of the technology chief; the two sides hardly spoke. "Accountability gap" is what the inquiry called it.
Complexity :: Growth by 18 takeovers, incompatible systems.
Priorities :: An audit in 2015 had listed 8,500 unpatched gaps and the missing inventory. Known, not finished.
Incentives :: Growth was rewarded, security was a cost.

## Consequences
Chief executive, chief information and chief security officers left; settlement of up to 700 million dollars, total costs of 1.4 billion with modernisation; share price −35% within a week; downgrade of the outlook expressly because of cyber risk, a novelty.

!! Example: what would the controls have cost?
Inventory of all systems 2 million; automatic updates 5; network separation 20; monitoring of certificates 0.1. Together 27 million once, compared with 1,400. Even with a probability of only 3% a year this would be worthwhile: $0.03\cdot1{,}400=42$ a year. The cheapest item (monitoring certificates) would have shortened the attack from 76 days to a few.
!!

## Lessons to take along
1. **You can protect only what you know:** inventory first.
2. **An instruction is not a deed:** somebody must confirm that the update has been installed, somebody else must check.
3. **Monitor the monitors:** when a sensor is silent, is all well, or is it broken?
4. **Separate**, so that a breach in one place does not open everything.
5. **Old findings are the most dangerous:** the list of open audit points is a list of future accidents.
6. **Communication is part of security.**

## For comparison: Bangladesh Bank, 2016
Attackers studied procedures for weeks, sent 35 forged payment orders for 951 million dollars on a *Thursday evening*: the weekend in Dhaka began on Friday, in New York on Saturday, and Monday was a holiday in Manila. The printer for confirmations had been disabled. 81 million were lost; most of the rest was stopped because a word in an address resembled a sanctioned ship, and because of a spelling mistake ("fandation"). Missing: separated network for payments, a firewall, limits on unusual amounts, weekend contact between central banks.
*In common:* attackers used not the strongest point but the *joints* between departments, systems, countries and time zones.
` },
    aml: {
      t: 'Money laundering in depth', d: 'stages with example, risk-based approach, customer due diligence in practice, beneficial owners, correspondent banks, monitoring, governance in groups',
      x: String.raw`
Drug dealers have an unusual problem: too much cash. Money whose origin cannot be explained is worth little: one cannot buy a house with suitcases. **Money laundering** gives criminal money a legal story. The estimated volume is 2 to 5% of the world's annual product; far less than 1% is confiscated.

## An example in three acts
**Placement.** A gang owns eight car washes. Daily takings are 1,000, but 4,000 are paid in: 3,000 of them from drugs.
**Layering.** The car washes pay "rent" to a company in country A, which gives a "loan" to a company in B, which buys "advice" from one in C. Every step has an invoice.
**Integration.** The company in C buys a hotel. Its profits are taxed, clean, and presentable.
Each act has typical signs: takings that do not match the size of the business; payments without economic sense, passing through within a day; purchases above market price by companies without a known owner.
**Terrorist financing** differs: amounts are small, the origin often legal (donations, salary), the *purpose* is criminal. Amounts alone betray nothing; names, regions and patterns do.

## Risk-based instead of the same for everybody
A pensioner with one account and a casino with fifty foreign companies cannot sensibly be examined in the same way. The bank first assesses *its own* risk (customers, products, countries, distribution), then distributes its effort.
| Level | For whom | What? |
|---|---|---|
| Simplified | authorities, listed companies, small products | identity, few updates |
| Normal | most | identity, purpose, profile |
| Enhanced | politically exposed persons, high-risk countries, complex structures, correspondent banks | origin of *wealth* and *funds*, approval by senior management, closer monitoring |

## Knowing the customer: more than an identity card
1. **Who is it?** Documents, verified independently.
2. **Who stands behind?** The **beneficial owner** is a *natural person* who ultimately owns more than 25% or controls in another way.
!! Example: following the chain
Company K belongs 60% to L and 40% to M Ltd. L belongs 50% to Ms A and 50% to a foundation; M Ltd belongs 80% to Mr B. Shares: Ms A $0.6\cdot0.5=30\%$: beneficial owner. Mr B $0.4\cdot0.8=32\%$: likewise. Foundation 30%: who controls it? Until this is clear, the relationship may not begin.
!!
3. **What for?** Expected transactions: number, amount, countries. Without this expectation nothing can later be called "unusual".
4. **Keep up to date.** Trigger: new owner, new business, media report.
A bank may never open anonymous accounts, or do business with *shell banks* (without a physical presence).

**Correspondent banks** carry out payments for other banks whose customers they do not know. So they must know the *bank*: its business, its controls, its supervision. Many have withdrawn from entire countries (**de-risking**), with the undesired consequence that payments wander into uncontrolled channels.

## Monitoring transactions
Rules (thresholds, patterns, countries) plus statistical comparison with the group and with the customer's own history. Every alarm is examined and documented; suspicion is reported to the authority *without telling the customer*. The report does not require proof.
Quality is measured not by the number of reports but by: share of useful alarms, time until decision, backlog.

## Organisation
**First line:** customer advisers: they notice first when the story does not fit. **Second:** responsible officer with authority, resources, direct access to the board. **Third:** audit. Training by task; screening of new employees; records for at least five years after the end.
**In groups:** one standard everywhere, the stricter of home and host rules; information on risky customers must flow across borders; if local law prevents this, the bank may have to leave the country.
**What typically goes wrong** in the great cases: a distant subsidiary with unusually high profits, computer system not connected with headquarters, warnings from an employee filed away, everybody believed somebody else was responsible.
` },
    fraud: {
      t: 'Financial crime and fraud: controls and a case', d: 'kinds of fraud, triangle, alert systems, backlog, look-back, the pattern of supervisory cases, programme elements, balance of customer and control',
      x: String.raw`
**Fraud** is intentional deception for gain. It differs from other operational risks by one feature: on the other side there is an *intelligent opponent* who learns from your controls.

## Kinds
| Internal | External |
|---|---|
| theft, forged expenses | stolen cards and identities |
| hidden trades | loan applications with false documents |
| manipulated accounts | fake suppliers, changed bank details on invoices |
| collusion with customers | deceived customers who transfer *themselves* (authorised push payment) |
The last kind is growing fastest: the customer orders the payment in person; technology sees nothing unusual. Who bears the loss? In Britain since 2024 mostly the banks, half the sending and half the receiving one.

**Fraud triangle:** pressure, opportunity, justification. A company can hardly influence the first, somewhat the third (fair treatment), and very much the second: controls.

## An alarm system and its limits
!! Example: capacity is part of the control
Rules produce 900 alarms a day. An examiner manages 30: 30 people required. The bank has 22: every day 240 remain, after three months over 15,000. Among them, at a hit rate of 2%, about 300 genuine cases, on average 45 days old: money gone.
Ways out: more staff (expensive), better rules (raise threshold for harmless groups: −25% alarms with −2% hits), priority by risk score instead of date of arrival, automatic closing of clear cases. *Not* allowed: raising thresholds until the number fits the staff without examining the effect.
!!
**Tuning** needs samples *below* the threshold: what would we have missed?

## The typical supervisory case
Many published orders against banks tell a similar story, among them those of the American bank USAA between 2019 and 2022:
1. **Quick growth:** more customers, more products, a new digital channel.
2. The compliance programme grows more slowly: too few people, old systems, reliance on external temporary staff.
3. Weaknesses are known internally, promised deadlines are missed.
4. The supervisor criticises, first in confidence; improvement is announced, but postponed.
5. Backlog of alarms, late reports of suspicion, customers not classified.
6. Public penalty, order to look back (**look-back**: examine years of old transactions), restriction of business.
The cost of the penalty (140 million dollars in this case) is usually smaller than that of the subsequent repair.

## Elements of an effective programme
Risk assessment, updated when something *changes*, not only yearly :: Internal controls suited to it.
Responsible person with authority and budget :: Able to stop new products.
Training by role :: With real cases.
Independent tests :: Findings followed until they are closed.
Customer due diligence :: Ongoing.
In addition for fraud: strong authentication, limits, delay for first payments to new recipients, check of the recipient's name, call-back upon changes of address, analysis of behaviour (typing rhythm, device), quick contact between banks to freeze money.

## A balance to be decided consciously
Each additional check annoys honest people. With 1 million payments a day and 0.01% fraud there are 100 fraudulent ones; if a rule stops 80 of them and 2,000 genuine ones as well, 25 customers are disturbed for each fraud prevented. Is that acceptable? It depends on the amount and on *how* one disturbs: a question in the app is different from a blocked card abroad.

## After discovery
Secure evidence, freeze money, inform lawyers and authorities, examine whether there are further cases, correct the control *and* ask who else could have noticed it. Internal fraud should be prosecuted: whoever lets the culprit go quietly "with a good reference" passes the problem on and teaches everybody else a lesson.
` },
    third: {
      t: 'Managing third parties', d: 'kinds of dependence, criticality, life cycle in practice, contract clauses explained, fourth parties, monitoring, exit, cases',
      x: String.raw`
Hardly any bank today could work for a single day without others: cloud, payment networks, software, call centres, analysts, cleaning staff with keys. **Third-party risk** is every risk that arises because somebody else does part of your work. The principle of all rules is one sentence: *You can hand over the work, but not the responsibility.*

## Not all are equally important
Sort by two questions. **How critical is the service?** (Does a failure hit important services? Does the provider see customer data?) **How easily can it be replaced?**
| | Easily replaced | Hard to replace |
|---|---|---|
| **Critical** | alternative kept ready | **highest attention**: board, exit plan, joint tests |
| **Not critical** | standard contract | avoid dependence, second source |
Of 2,000 suppliers of a medium-sized bank perhaps 50 belong in the critical class. Treating all alike means treating the important ones too lightly.

## Six risks
Compliance (provider breaks rules in your name), concentration, reputation, country (politics, law), operational (failure, error, fraud), legal (contract, lawsuits). The most insidious is **hidden concentration**: five different providers, all in the same data centre.

## The life cycle
**Before.** Why do we do this? What does it really cost including supervision and exit? Can we judge the work at all, or do we lose the knowledge?
**Selection.** Finances (will it still exist in five years?), experience, references, security certificates (and what do they *not* cover?), staff, insurance, dependence on others, attitude to audits.
**Contract.** The clauses matter on the bad day:
| Clause | Why? |
|---|---|
| Service levels with consequences | "as quickly as possible" cannot be enforced |
| Right to audit, also for supervisors | otherwise one must simply believe |
| Data: owner, place, encryption, return, deletion | otherwise the provider has you in its hand |
| Report of incidents within 24 hours | your own deadline to authorities runs |
| Subcontractors only with consent | fourth parties |
| Continuity plan, joint tests | |
| Liability | often limited to a year's fee: far below the damage |
| Termination and assistance with transition (6 to 18 months) | leaving must be possible |
**Monitoring.** Critical ones monthly: performance, incidents, finances, staff turnover, news. Yearly on-site visit. Employees with *expertise*, not only purchasing.
**End.** Planned or suddenly: exit plan with alternative, time, cost, responsibility; tried out at least on paper.

!! Example: the true time of leaving
Core system at provider P. Contract: 6 months' notice. Realistic migration: 18 months. Gap of 12 months in which one depends on the goodwill of a former partner. Consequence: negotiate a transition period of 24 months, and keep data in a standard format. It costs nothing today, and would be unaffordable then.
!!

## Cases and patterns
**Target (2013):** attackers came in through the *heating engineer's* access: 40 million card numbers. Lesson: every access counts, not only that of the computer companies.
**SolarWinds (2020):** a poisoned software update reached 18,000 customers through a trusted channel. Lesson: supply chain.
**Morgan Stanley (2016 to 2020):** old computers were given to a removal firm without experience in deleting data; devices with customer data were sold online: penalties and settlements of well over 100 million dollars. Lesson: the *end* of the life cycle, and choosing by price.
Common: nobody had asked "what could this supplier do to us in the worst case?".

## The systemic view
If a few cloud providers host a large part of the financial system, their failure is a systemic event that no single bank can prevent. The EU therefore supervises critical providers directly (DORA), Britain likewise. For the single bank: several regions, portable applications, minimum operation without the cloud.
` },
    invest: {
      t: 'Investor protection and compliance', d: 'why protect, MiFID I to II, client categories, suitability in practice, product governance, inducements, best execution, Dodd–Frank, cases',
      x: String.raw`
When buying apples a customer sees whether they are fresh. When buying a structured bond, it becomes evident after six years. This **asymmetry of knowledge** and *time* is why financial products are regulated more strictly than fruit. The rules pursue three aims: customers receive what suits them; they know what they pay; markets are transparent.

## Europe: from MiFID I to MiFID II
**MiFID I (2007)** opened competition between trading venues and introduced client categories. The crisis showed gaps: bonds and derivatives traded in the dark, advice steered by commissions, products designed to be sold rather than held. **MiFID II (2018)** closed them, on over 20,000 pages with implementing rules.

## Three categories of clients
| Category | Who? | Protection |
|---|---|---|
| Retail | everyone not listed below | full |
| Professional | institutions, large companies (two of: total assets 20 million, turnover 40, equity 2), on request experienced persons | reduced |
| Eligible counterparty | banks, funds, states | minimal |
Clients may ask for *more* protection; moving to less requires a test and a warning.

## Does it suit? Two tests
**Suitability** (for advice and portfolio management): knowledge and experience; financial situation including ability to bear losses; objectives including risk tolerance and sustainability preferences. The recommendation must be explained in writing: *why* does this suit this person?
**Appropriateness** (order without advice for complex products): only knowledge and experience; if insufficient: warning.
!! Example
Mrs K, 68, savings 90,000, needs 400 a month from it, experience with savings accounts and bond funds. The adviser recommends an autocallable note on three shares, 7% coupon.
*Knowledge:* missing. *Loss:* barrier 60%: in a crash she loses 40% and more, i.e. what she needs for living. *Objective:* regular income, not optional. Not suitable on all three counts. If she orders it on her own initiative: warning in writing; advice is not permitted to be simulated by "please sign here that you wanted it yourself".
!!

## Rules for the product and the price
Product governance :: The manufacturer defines a **target market** (for whom, for whom *not*), tests scenarios, checks whether distribution keeps to it.
Inducements :: Independent advisers and portfolio managers may not accept commissions. Others only if quality for the client improves, and disclosed.
Costs :: Before and once a year after: all costs in euros and per cent, with effect on return.
Research :: Paid separately from trading (so that clients do not pay it unnoticed); relaxed again since, because fewer small companies were covered.
Best execution :: "All sufficient steps": price, costs, speed, probability.
Transparency :: Prices before and after trading also for bonds and derivatives, with exceptions for large orders. Transactions reported to authorities.
Records :: Telephone calls and messages, five years. Fines of billions in the USA for business via private messengers show that this is meant seriously.

## United States
**Dodd–Frank (2010):** consumer protection agency (CFPB); standardised swaps through clearing houses and platforms; Volcker rule; whistleblowers receive 10 to 30% of penalties over 1 million. **Regulation Best Interest (2020):** brokers must place the client's interest above their own when recommending, but remain sellers. Advisers have a stricter fiduciary duty.

## What goes wrong in practice?
| Case | Core |
|---|---|
| Payment protection insurance (UK) | sold to people who could never claim; about 38 billion pounds in refunds |
| Swiss franc loans (Central and Eastern Europe) | borrowers did not understand the currency risk: instalments +50% and more after 2008 and 2015 |
| Minibonds (Hong Kong, Spain) | complex debt sold as "savings" |
| Transaction reports | millions of reports missing or wrong: fines though no customer was harmed |
**Pattern:** high margin + sales targets + complicated product + trusting customers. Any compliance department can search for exactly this combination.

## Compliance as a function
Independent, with access to everything; advises *beforehand*, monitors, trains, reports to the board. It does not carry the responsibility of the business: whoever sells, answers for it.
` },
    valid: {
      t: 'Validating models: how it is done', d: 'kinds of validation, conceptual soundness, data, replication, benchmarking, outcome analysis with example, findings, tiering, special cases',
      x: String.raw`
A developer loves their model; that is human. **Validation** is therefore done by others, with one task: *try to prove that it is wrong*. If the attempt fails, confidence is justified. The guidance calls this **effective challenge**; it needs competence, independence, and enough influence for a "no" to count.

## How much effort for which model?
**Tiering** by importance (amount, decisions based on it, visibility) and complexity:
| Class | Example | Validation |
|---|---|---|
| 1 | IRB, derivatives pricing, stress test | complete before use, yearly review |
| 2 | scoring for small loans | complete, review every two years |
| 3 | internal planning aid | short check, every three years |
A prerequisite is an **inventory**: also spreadsheets, purchased software and, today, language models used by departments on their own.

## Five blocks of work
**1. Conceptual soundness.** Read the documentation. What is the theory, which alternatives were rejected and why? Does it fit the *purpose*? A model for pricing liquid options is not automatically suitable for a stress test. Which assumptions carry most weight?
**2. Data.** Representative of today's portfolio? Errors, gaps, proxies? Were difficult periods removed "as outliers"?
**3. Replication.** Program it independently, compare results. Finds errors in code, which are more frequent than errors in theory.
**4. Benchmarking and sensitivity.** Compare with another model; move inputs one at a time and together; try extreme values (rates −1%, volatility 200%, PD zero). A price should never become negative where it cannot.
**5. Outcome analysis.** Compare forecasts with reality.

!! Example: testing a default model
1,000 customers in three classes; forecasts 1%, 3%, 8%; actual defaults:
| Class | Customers | Expected | Actual | z |
|---|---|---|---|---|
| A | 500 | 5 | 6 | 0.45 |
| B | 300 | 9 | 14 | 1.69 |
| C | 200 | 16 | 27 | 2.87 |
$z=\frac{\text{actual}-\text{expected}}{\sqrt{n\,p(1-p)}}$.
**Discrimination** (are the bad ones sorted correctly?): the order A < B < C is right. **Calibration** (is the level right?): class C significantly too low, B at the limit. Total 47 instead of 30. Diagnosis: ranking usable, level wrong, presumably calibrated in good years. Measure: recalibrate, until then a safety margin of 60% on class C.
!!
Note that a good test statistic does not require a good model: with few data everything "passes".

## Findings and what follows
Each finding: description, effect in money, urgency, responsible person, deadline. Results: approved; approved *with conditions* (limit, reserve, more frequent monitoring); rejected. The report goes to the risk committee, not only to the developer. Overdue findings are escalated.

## In daily operation
Performance thresholds (discrimination falls by more than 5 points → review); **overrides**: if staff correct 30% of all results, either the model or the staff has a problem; change control: who may alter the code, with what test? Yearly check: have product, market or law changed?

## Purchased models
"Proprietary" is no reason not to understand. Ask for documentation, test results, limits; test with your own data; plan what happens if the vendor gives up. Responsibility stays with the user.

## Models that learn
More parameters than data points, and no formula that a person could read. Additional questions: is there a simpler model that is almost as good (then take it)? Which variables drive a single decision? Does it discriminate against groups through proxies (postcode)? Did information about the future slip into the training data? How quickly does it age? When and by whom is it retrained, and is the new version then a *new model*?
**Language models:** results vary, sound convincing, and may be invented. Validate the *use* and not the model: fixed test questions with known answers, share of errors, human check wherever a mistake is expensive.

> The most frequent finding in practice is not a wrong formula but missing documentation: nobody can say any more why it was done this way.
` },
  },
});
