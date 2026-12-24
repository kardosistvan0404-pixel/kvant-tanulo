/* Etika, szabályozás, ESG: hivatás, a hét szabványcsoport, etikai kódexek, piaci szabályozás, fenntarthatóság. */
KT.theory('ethics', {
  sym: [],
  mods: {
    trust: {
      t: 'Ethics, profession and trust', d: 'ethics and law, fiduciary duty, situational influences, decision framework, theories of ethics, why it pays',
      x: String.raw`
**Ethics** is the study of right action; in practice a set of shared beliefs about what is acceptable towards others. In finance the subject has a simple core: the person who manages money knows more than the person who owns it.

## Why finance in particular?
Its product is invisible and shows only years later whether it was good. Clients cannot examine quality (**information asymmetry**), cannot return the product, and often entrust their old age. Without trust capital becomes expensive: people keep money at home, companies cannot invest. Trust is an economic good, built slowly and lost quickly.

## Three ways of thinking
Consequentialism :: Right is what brings the best result for all. Weakness: justifies harming a few.
Duty ethics (Kant) :: Right is what could be a rule for everybody; people are never merely means. Weakness: rigid.
Virtue ethics (Aristotle) :: Right is what an honest, prudent person would do. Weakness: vague.
Professional codes combine all three: rules, consideration of consequences, character.

## Ethics and law
| | Legal | Illegal |
|---|---|---|
| **Ethical** | normal case | civil disobedience, whistleblowing against a gag rule |
| **Unethical** | product with hidden costs explained on page 87 | fraud |
Law is slow, differs between countries, and names a minimum. New products run ahead of it.

## What makes a profession?
Special knowledge and long training; service to others; a code; a body that admits and expels; ongoing learning; and the public's trust as its capital. **Fiduciary duty**: act in the client's interest, with loyalty, care and prudence.

## Why do good people do wrong?
We overestimate our own morality ("I would never…"), and underestimate the situation:
- **Money and prestige**: bonuses for volume.
- **Loyalty** to colleagues and boss; obedience.
- **Small steps**: each one is hardly worse than the last (*slippery slope*).
- **Compliance thinking**: "Legal has approved it": attention moves from *Is it right?* to *Is it permitted?*
- Time pressure, distance from victims, everybody does it.
Remedies: long-term view, a culture in which questions are welcome, example from the top.

## A decision framework
1. **Identify:** relevant facts, stakeholders and duties to each, ethical principles, conflicts of interest.
2. **Consider:** situational influences, additional guidance, alternatives.
3. **Decide and act.**
4. **Reflect:** was the outcome as expected? What did I learn?

!! Example
A client asks for a letter confirming that his portfolio is worth more than it is, "only for the landlord".
*Identify:* client, landlord, firm, market; duty of honesty; conflict between service and truth. *Consider:* large client, bonus month; the compliance colleague; alternatives: a correct letter with the most favourable *true* figure, for instance assets including pension claims. *Decide:* refuse the false letter, offer the correct one. *Reflect:* propose a standard form for such confirmations.
!!

## Tests for daily use
Newspaper test (would I like to read it tomorrow?), role reversal, "would I explain it to the person who pays?", "who is not in the room?".
**Does it pay?** Usually, in the long term: cheaper capital, better staff, fewer penalties. But ethics that applies only if it pays is not ethics.
` },
    code: {
      t: 'The Code and its enforcement', d: 'structure of Code and Standards, who is bound, stricter law, sanctions, how the parts fit together',
      x: String.raw`
CFA Institute's rules have two levels: the **Code of Ethics** (six general principles) and the **Standards of Professional Conduct** (seven groups of concrete duties). Members, charterholders and candidates are bound; firms may adopt them voluntarily.

## The Code in essence
Act with integrity, competence, diligence and respect; put the profession and clients before yourself; use care and independent judgement; practise and encourage others to practise ethically; support the integrity and sustainability of capital markets; maintain and improve competence.

## The seven groups on one page
| | Whom does it protect? | Core question |
|---|---|---|
| I Professionalism | everybody | Do I respect law, independence, truth? |
| II Integrity of capital markets | other investors | Am I using something others may not know, am I falsifying prices? |
| III Duties to clients | clients | Would I manage my mother's money like this? |
| IV Duties to employers | firm | Am I harming the firm that pays me? |
| V Analysis, recommendations | users of research | Do I know what I am talking about, and say what I do not know? |
| VI Conflicts of interest | everybody who relies on me | What else could influence me, and do they know it? |
| VII Member or candidate | profession | Do I deserve the title? |

## Which rule applies?
Always the **stricter** one: local law, law of the place of business, or the Code and Standards.
!! Example
You live in A (no rule on gifts from issuers), work in B (gifts up to 200 allowed). The Standards forbid anything that impairs independence. A weekend trip worth 180, paid by an issuer: allowed in both countries, forbidden by the Standards.
!!
When clients, employers and self conflict: **market integrity → clients → employer → self** as a rough order.

## Enforcement: Professional Conduct Program
Sources of a case: yearly self-disclosure of members, written complaints, media, exam proctors, monitoring of social media. Investigation: written explanation, interviews, documents. Result: no action, cautionary letter, or disciplinary proceedings: condemnation, suspension, revocation of the charter, exclusion from exams. The member may reject the proposal; then a panel of members decides. Refusing to cooperate is itself a violation.

## What has changed?
The **2023 revision** (in force since January 2024) added a standard for competence, I(E), extended conflicts VI(A) from "disclose" to "**avoid or disclose**", made referral fees and costs of services clearer, and duties of supervisors stricter. The principle stays: the text gives minimum duties, the *Standards of Practice Handbook* explains with cases.

## How to read a case
1. Who is a member or candidate? 2. What exactly was *done* (not thought)? 3. Which duty, to whom? 4. Was it disclosed, permitted, documented? 5. What would have been right? Often the most sympathetic person in the case is the one who violated the rule, and the unsympathetic one did nothing forbidden.
**Recommended procedures** are not duties: their absence alone is not a violation.
` },
    s1: {
      t: 'Standard I: Professionalism', d: 'knowledge of the law, independence and objectivity, misrepresentation, misconduct, competence',
      x: String.raw`
## I(A) Knowledge of the law
Know and follow the rules of your activity; in case of conflict the stricter one. Do not *knowingly* take part in violations, and dissociate yourself:
1. Speak to the person or superior, or compliance.
2. If nothing happens: remove your name, ask for another task.
3. If that is not enough: leave.
Reporting to authorities is not always required by the Standards, but sometimes by law. Doing nothing counts as participation.
!! Example
A junior analyst discovers that the prospectus omits an environmental lawsuit. The boss says: "The lawyers know." Not enough: ask the lawyers in writing; if they confirm it is immaterial with reasons, fine; if evasive, withdraw from the project.
!!

## I(B) Independence and objectivity
Neither offer nor accept anything that could reasonably impair judgement.
| Situation | Guideline |
|---|---|
| Gift from an *issuer* or broker | modest only (small token, normal meal) |
| Gift from a *client* | allowed, disclose to the employer; if for future service, permission in advance |
| Company trip | pay for travel and hotel yourself; exception: remote places without commercial connections |
| Pressure from investment banking | firewall, no link of pay to deals, "restricted list" instead of praise |
| Issuer-paid research | flat fee, disclosed, no conditions |
| Rating agency, manager selection | same rules |
**Buy-side pressure:** a fund owning a share does not like a downgrade.

## I(C) Misrepresentation
No knowingly false statement or omission about analyses, recommendations, actions, abilities.
- **No guarantees**: "This share *will* return 10%." A government-guaranteed deposit may be called so.
- **Plagiarism**: mark quotations, ideas, charts, models, also those from colleagues or an AI tool. Facts from recognised statistics need no source. Work done by employees belongs to the firm; it may be used further, but not presented as personally written.
- Presentation of performance, omission of a benchmark, wrong title.

## I(D) Misconduct
No professional behaviour involving dishonesty, fraud or deceit, and nothing that casts doubt on integrity, reputation or competence. Private conduct counts only if it affects these: drinking at lunch before trading, personal bankruptcy by fraud; not: arrest at a peaceful demonstration.

## I(E) Competence
Act with and maintain the knowledge needed for your tasks: training, not accepting tasks beyond ability without help. Making a mistake is not in itself a violation; not having known the basics is.
!! Example
A bond manager takes over a crypto portfolio on Monday. Permitted if she says so, learns, and calls in an expert; not permitted if she tells clients she has experience (also I(C)).
!!

> Common to all five: the public must be able to rely on what professionals say, how they judge, and what they can do.
` },
    s2: {
      t: 'Standard II: Integrity of capital markets', d: 'material non-public information, mosaic theory, expert networks, information-based and transaction-based manipulation',
      x: String.raw`
Markets work if people believe the game is fair. Two things destroy this belief: trading on secrets, and false prices.

## II(A) Material non-public information
Do not trade, and do not cause others to trade.
Material :: A reasonable investor would want to know before deciding, or it would move the price. The more reliable the source and the clearer the effect, the more material.
Non-public :: Not yet available to the market in general. Telling twenty analysts on a call is *not* publication.
Typical: results, mergers, new products, loss of a customer, change of auditor, large orders, rating changes.

**Mosaic theory:** conclusions from *public* information plus *non-material* non-public details are allowed, even if the conclusion itself would be material. Document sources.
!! Example: where is the line?
- An analyst counts lorries at the gate: public observation, allowed.
- A supplier says over coffee that orders for spring have been halved: material, non-public: do not trade; encourage the company to publish.
- A colleague from corporate finance goes quiet when you ask about company X, and you infer a takeover: do not trade on it; tell compliance.
!!

**What to do if you get such information?** 1. Do not trade, do not pass it on (except to compliance). 2. Urge publication. 3. Firm puts the security on a restricted list. Trading suddenly stopped can itself be a signal; market makers remain passive.
**Firewall:** physical and electronic separation, a compliance person as the only gate, restricted and watch lists, limits on personal trading, records.
**Expert networks:** paid specialists: ask them not to violate their own duties; keep a protocol. **Social media:** a post in a closed group is not public. **Tipping** is as bad as trading. An error by the company (accidentally sending a file) does not make it public.

## II(B) Market manipulation
Practices intended to distort prices or volumes and to mislead participants.
Transaction-based :: Wash trades, matched orders, **spoofing** (orders without intent), marking the close, cornering a market (gain control of supply, squeeze futures).
Information-based :: Rumours, "pump and dump", too positive reports by someone who then sells.
**Intention** counts: a large order that moves the price is not manipulation; tax-motivated sales or legal arbitrage neither.
!! Example
A new futures contract hardly trades. The exchange agrees with member firms on minimum volume in exchange for lower fees. Not disclosed: manipulation, because the volume pretends liquidity. Published beforehand: allowed.
!!

**Why does it matter?** Insider profits come from the counterparty. If market makers must fear being cheated, they widen spreads; everybody pays (see adverse selection in the bid-ask spread). A dissenting school (Manne) held that insider trading makes prices right faster; the counterargument: it takes the incentive from honest research, and rewards managers for withholding news.
` },
    s3: {
      t: 'Standard III: Duties to clients', d: 'loyalty, prudence and care, fair dealing, suitability, performance presentation, confidentiality',
      x: String.raw`
## III(A) Loyalty, prudence and care
The client's interest comes before that of employer and self. First question: **who is the client?** In a pension fund the *beneficiaries*, not the board that signs the contract. In a mutual fund: act according to the prospectus.
Soft dollars :: Commissions belong to the client. They may buy only research and services which benefit the client; not office chairs or travel. Directed brokerage at the client's wish: allowed, point out disadvantages.
Best execution :: Best total result, not lowest commission.
Voting :: Votes have value; vote with a policy. No obligation where costs exceed benefits.
Custody, regular statements, avoiding conflicts, at least quarterly report.

## III(B) Fair dealing
Fair, not equal: different levels of service are allowed if disclosed and offered to all. New or changed recommendations to everybody at the same time as far as possible; then telephone calls to large clients permitted.
**Allocation:** block trades, average price, *pro rata*. Oversubscribed issues: pro rata to orders, and no shares for one's own account; family accounts that pay fees are ordinary clients and must not be disadvantaged either.
!! Example
Order 10,000, filled 4,000. Client A wanted 6,000, B 3,000, C 1,000: 2,400, 1,200, 400. Not: "A first, because A complains."
!!

## III(C) Suitability
In an **advisory** relationship: 1. Enquiry about experience, risk, return, constraints, before the first action; written IPS; update yearly. 2. Does the investment suit the *whole portfolio*? A risky option can reduce total risk. 3. In fund management: suit the stated mandate.
**Unsolicited request** for something unsuitable: small effect on the portfolio: explain, let the client confirm; large effect: update the IPS, or a separate account at own responsibility, or end the relationship.

## III(D) Performance presentation
Fair, accurate, complete. No prohibition of short presentations, if details are available on request. Following GIPS is the best way; otherwise: composites, include terminated accounts, state gross or net, mark simulated results as such, keep records.
Example: "Our clients earned 14%" when only one of 40 accounts did: violation.

## III(E) Preservation of confidentiality
Information of present, **former** and prospective clients. Exceptions: illegal activities, legal obligation, consent; and the investigations of CFA Institute. Care with email, cloud, conversations in the lift.
!! Example
A client mentions that he has not declared an account. Not to the police at once (unless the law demands it), but to compliance and lawyers. Confidentiality does not protect crimes, but the path is prescribed by law.
!!

## Case: the friendly foundation
A manager of a foundation votes for the re-election of the foundation's chairman to the board of a company in which the foundation invests, although he considers him incompetent, and sends the brokerage through the chairman's cousin at double commission. Violated: III(A) twice (voting, best execution), VI(A) (undisclosed conflict), I(B) (independence).
` },
    s45: {
      t: 'Standard IV: Duties to employers', d: 'loyalty, leaving a firm, whistleblowing, additional compensation, supervisors',
      x: String.raw`
## IV(A) Loyalty
Do not deprive the employer of your skills, do not disclose secrets, do not harm. But the employer does not come first if it demands violations.

**Outside activity:** consulting in the same field, only with written consent of *both* sides, stating type, duration, payment.

**Leaving a firm.** While still employed you may *prepare*: register a company, rent an office, apply elsewhere. You may not: solicit clients or colleagues, take lists, models, records, or use working time for it.
Afterwards :: You may contact former clients using *public* information and memory, if no non-compete clause exists; no files, not even on a private phone. Knowledge and experience belong to you.
!! Example
Friday is the last day. On Thursday: "From Monday I shall be at Firm Y; I would like you to come with me." Violation. On Monday, number from the telephone book: allowed. The spreadsheet with your self-written model: belongs to the firm; rebuild it from memory and with new sources.
!!
Social media: announcing a change on a private profile after leaving is usually harmless; if the contacts were built for the firm, ask in advance.

**Whistleblowing:** client's interest and integrity of markets stand above loyalty. Permitted, if the *motive* is protecting them, not personal gain; internal channels first.
**Employee or independent contractor?** Duties follow the agreement.

## IV(B) Additional compensation
Gifts, payments, benefits that compete with the employer's interest or could do so: only with **written consent from all parties**. Also non-monetary ones, and also for future results.
!! Example
A client offers the manager a week in his villa *if* the return exceeds 10%. The manager might favour this account or take more risk. Only with consent of the employer; client gifts for *past* performance fall under I(B): disclose.
!!

## IV(C) Responsibilities of supervisors
Make reasonable efforts to **detect and prevent** violations of those you supervise. That means: an adequate compliance system, not a file.
A good system: clear and simple; a responsible person with authority; explained and trained; controls such as reviewing trades; escalation; sanctions; yearly update; culture. Codes should be separated from detailed compliance procedures.
**If a violation occurs:** respond at once, investigate thoroughly, limit activity, increase supervision. It is not enough to accept an assurance that "it will not happen again".
**If the system is missing:** refuse supervision *in writing* until reasonable procedures have been introduced.
!! Example
The head of trading notices that a trader regularly has profits exactly at the end of the month. He asks; answer: "Lucky." He leaves it at that. A year later it turns out that prices were manipulated. Violation of IV(C): a warning signal without investigation. Nick Leeson, Jérôme Kerviel and many others had such superiors.
!!
Incentives belong to supervision: whoever pays bonuses only for volume should not be surprised by what is sold.
` },
    s67: {
      t: 'Standards V, VI and VII: analysis, conflicts, title', d: 'reasonable basis, communication, records, conflicts, priority of transactions, referral fees, conduct in the programme, use of the designation',
      x: String.raw`
## V(A) Diligence and reasonable basis
Every recommendation needs research appropriate to the matter. Checks: assumptions, sources, models (inputs, limits), independence of outside research ("Is it objective? Are the analysts known? Current?"). Quantitative models: understand them, test with extremes. **Group opinion:** if you disagree but the process had a reasonable basis, you need not withdraw your name. External advisers must be examined.
!! Example
IPO tomorrow, three hours for the analysis; the bank wants "buy". If three hours are not enough for a reasonable basis, the answer is "no recommendation", not a cautious buy.
!!

## V(B) Communication
Disclose the basic *process* and changes in it; costs and nature of services; significant **limits and risks** (liquidity, capacity, leverage); identify important factors; separate **fact from opinion**: "Revenue rose 8%" is a fact, "will rise 8%" an opinion. Short messages: indicate that more is available.

## V(C) Record retention
Documents that support analyses, recommendations and actions, on paper or electronically. Belong to the firm. Without a legal rule: **seven years** recommended. After changing firms: rebuild before you recommend again.

## VI(A) Avoid or disclose conflicts
Everything that could reasonably impair independence: own holdings, directorships, family relations, bonus schemes, relations with investment banking. Prominent and in plain language, to clients *and* to the employer. Best: avoid.
!! Example
A report on company X. The analyst's wife inherited shares worth 3,000. For a fortune of 2 million immaterial; but simple disclosure costs one line. If it were 300,000: disclose, or let someone else write.
!!

## VI(B) Priority of transactions
Clients → employer → self. **Front-running** is forbidden. Personal trades permitted if clients are not disadvantaged, no benefit is drawn from their trades, and rules are obeyed. Instruments: blackout periods, preclearance, no hot IPOs, reports of holdings, duplicate confirmations. Family accounts that are normal clients are treated as such.

## VI(C) Referral fees
Disclose to employer, clients, prospects **before** the engagement: type and value, monetary or not. "I receive 1% of your assets in the first year from the lawyer I recommended."

## VII(A) Conduct in the programme
No cheating, no passing on of exam content (not even "there was a lot about swaps"), no breach of security. Opinions about the programme are allowed. Volunteers keep internal matters confidential.

## VII(B) Reference to the designation
| Correct | Wrong |
|---|---|
| Jane Doe, CFA | J. Doe is a CFA |
| "passed Level II" | "CFA Level II (expected)" |
| "candidate" only if registered | "CFA candidate" without registration |
| "completed the programme in three years" | "therefore achieves better results" |
Yearly: professional conduct statement and dues. Without them the right is suspended.

> The link: basis (V), other interests (VI) and title (VII) are three pieces of information the client needs in order to judge how much to believe you.
` },
    amc: {
      t: 'Codes for firms and for risk managers', d: 'Asset Manager Code, GARP Code, comparison, putting a code into practice, culture and incentives',
      x: String.raw`
Individuals can only behave as well as their firm permits. For this reason there are codes at both levels.

## Asset Manager Code (for firms)
Six areas:
| Area | Core |
|---|---|
| A Loyalty to clients | interests before one's own, confidentiality, no gifts that bind |
| B Investment process | care, no manipulation, fair treatment, reasonable basis, suitability |
| C Trading | no inside information, clients first, soft dollars only for their benefit, best execution, fair allocation |
| D Risk, compliance, support | written policies, **independent compliance officer**, records, continuity plan, firm-wide risk process |
| E Performance and valuation | fair, accurate, complete; market or fair value, preferably by third parties |
| F Disclosures | conflicts, fees, strategy, valuation, voting, results, disciplinary matters; plain language |
Voluntary, but only complete: "compliant except for" is not possible. The firm declares it and notifies CFA Institute, which does not verify.

## GARP Code (for risk managers)
Principles: professional integrity and ethical conduct; conflicts of interest; confidentiality. Professional standards: fundamental responsibilities; adherence to best practices; communication and disclosure. Emphasis: honest figures, uncertainty made clear, independence from those whose risk is measured. Sanctions up to withdrawal of the FRM title.
!! Example: a risk manager's dilemma
VaR exceeds the limit by 3%. The trading head: "With the 250-day window instead of 500 it fits." Changing the method *because* of the result is a misrepresentation. Right: report the breach, state both numbers, submit the change of method through the normal model process.
!!

## Comparison
| | CFA Code | GARP Code | Asset Manager Code |
|---|---|---|---|
| Binds | individuals | individuals | firms |
| Focus | clients, markets | risk information | processes |
| Length | detailed with cases | a few pages | principles + guidance |

## From paper to practice
1. Gap analysis: what is missing? 2. Responsible person with direct access to the board. 3. Rules for one's own trading, gifts, allocation, valuation, errors. 4. Training with cases from the firm. 5. Checks: samples, statistics of trades (who gets the good fills?). 6. Consequences, irrespective of rank. 7. Yearly review.

## Culture
What people do when nobody watches. Made by: which behaviour is *rewarded*, who is promoted, how bad news is received. Warning signs: high turnover in compliance, star traders with privileges, "we have always done it this way".
Wells Fargo, 2016: targets of eight products per customer led to millions of accounts opened without consent; more than 5,000 employees were dismissed, while the target had come from above. A code existed, too.

**Conflicts typical of alternatives:** valuation by those who earn fees on it; allocation of good deals between funds; expenses charged to the fund; co-investment for favoured clients; continuation funds where the manager sits on both sides. Remedies: advisory committee, independent valuation, disclosure in advance.
` },
    regulation: {
      t: 'Regulation of funds', d: 'why regulate, principles, US laws, European directives, Asia, private funds, recent changes, how to read a rule',
      x: String.raw`
## Why?
Three market failures:
| Failure | Remedy |
|---|---|
| Information asymmetry | registration, prospectus, reports |
| Externality (a fund's collapse hits others) | limits on leverage, liquidity, capital; reporting to supervisors |
| Abuse of power | fair treatment, custody, ban on manipulation |
Counterweight: costs, less competition, false security. **Public interest theory** and **capture theory** describe the noble and the sober side. **Regulatory arbitrage:** activity moves where rules are lighter.

**The private fund bargain:** few, wealthy or professional investors and no advertising → in return freedom in leverage, short selling, illiquidity, performance fees.

## United States
| Law | Subject | Way out for private funds |
|---|---|---|
| Securities Act 1933 | issue | Regulation D: 506(b) no advertising; 506(c) with advertising, only verified accredited investors |
| Exchange Act 1934 | trading | below 2,000 holders |
| Investment Company Act 1940 | funds | 3(c)(1): at most 100 owners; 3(c)(7): only qualified purchasers |
| Advisers Act 1940 | managers | private advisers below 150 million; venture capital |
| Dodd–Frank 2010 | system | |
Accredited investor: income above 200,000 (couple 300,000) or net worth of 1 million without the home. Qualified purchaser: investments of 5 million.
Registered advisers: Form ADV (public), **Form PF** (confidential, systemic risk), chief compliance officer, code of ethics, inspections. Commodity funds: CFTC and NFA.

## European Union
**UCITS** (retail funds): regulates the *product*. Diversification 5/10/40: at most 10% per issuer, and those above 5% together no more than 40%; liquid assets; redemption at least twice a month; borrowing 10%; depositary; passport for all member states.
**AIFMD** (alternatives): regulates the *manager*. Licence above 100 million with leverage, or 500 million without it and with five years' lock-up; risk management separate from portfolio management; depositary; independent valuation; pay rules; reports; passport for professional investors.
**AIFMD II**, to be transposed by April 2026: loan-originating funds: leverage at most 175% (open-ended) or 300% (closed-end), retention of 5%; at least two liquidity management tools for open-ended funds.
!! Example: does 5/10/40 hold?
Positions 9, 9, 8, 7, 6 and sixteen of less than 5%. Above 5%: $9+9+8+7+6=39$: allowed. If one of 4.8% rises to 5.3%, the sum is 44.3%: must be reduced as a priority, in the interest of investors.
!!

## Asia
No common system: Hong Kong (SFC), Singapore (MAS), Japan (FSA), South Korea (FSC/FSS), each with licences and definitions of professional investors; regional passports are little used.

## Liquid alternatives
Alternative strategies in retail form (UCITS, US mutual funds under the 1940 Act): daily liquidity, limits on leverage and illiquid assets (15% in the USA), no performance fees of the usual kind. Usually lower return than the private version.

## Tax in one paragraph
Funds are usually transparent: tax is paid by investors. **Master-feeder** structures separate taxable US investors (partnership) from tax-exempt and foreign ones (offshore company) that wish to avoid *unrelated business income* and withholding tax.

## Reading a rule
Status (law, adopted, proposal, annulled)? To whom does it apply (size, place, type)? From when? What must I do? What does violation cost? Rules change constantly: check the date and the source before acting.
` },
    esg: {
      t: 'ESG and sustainable investing', d: 'dimensions, approaches, materiality, ratings, climate risk, engagement, impact, greenwashing, evidence, alternatives',
      x: String.raw`
**ESG** = environmental, social, governance. Two quite different motives stand behind the same word:
Value (financial) :: These factors influence risk and return; ignoring them is a mistake.
Values (ethical) :: I do not want to earn money from certain things, or I want to change the world.
Those who confuse them talk at cross purposes.

## Approaches
| Approach | Procedure | Motive |
|---|---|---|
| Exclusion (negative screening) | no weapons, tobacco, coal | values |
| Norm-based | UN Global Compact, ILO | values |
| Positive, best in class | the best of every industry | both |
| **Integration** | in cash flows, discount rate, scenarios | value |
| Thematic | water, energy transition | both |
| **Engagement**, voting | dialogue as owner | both |
| **Impact** | intended, *measurable* effect, besides return | values |

## Materiality
Single :: What affects the *company*?
Double :: Also what the company does to the *world* (European reporting).
Material topics differ: data protection for software, safety for mining, governance everywhere.

## Ratings
Agencies agree on credit (correlation about 0.99), but little on ESG (0.4 to 0.6 between large providers): different *scope*, *measurement*, *weights*. Self-reported data, large companies favoured, backward-looking. Use the raw data, not only the letter.

## Climate
Physical risks :: Acute, chronic. Transition risks: policy, technology, market. Emissions: **scope 1** own, **scope 2** purchased energy, **scope 3** value chain (often more than 80%).
$$\text{financed emissions}=\sum\frac{\text{investment}_i}{EV_i}\cdot\text{emissions}_i$$
!! Example
A fund owns 20 million of a company with an enterprise value of 800 million and emissions of 400,000 tonnes: attributed 10,000 tonnes. Selling the share reduces the fund's figure to zero, the emissions by nothing: somebody else owns it now. Hence the debate **divest or engage**.
!!

## Governance is the oldest part
Independent board, pay, minority rights, audit. Best supported by evidence.

## Does it cost return?
Theory: exclusion narrows the choice: small loss; popular shares become expensive → *lower* expected return; during the shift in taste *higher* realised return. Integration can help if the market overlooks something. Studies: on average roughly neutral. Conclusion: whoever promises more return *because of* virtue owes an explanation.

## Fiduciary duty
Financially relevant factors may and must be considered; purely ethical ones only if beneficiaries wish it or at no cost. Law differs by country and is politically disputed.

## Greenwashing
Appearing greener than one is: vague words, irrelevant facts, no proof. Remedies: taxonomy (what counts?), disclosure (EU: Articles 6, 8, 9 of the SFDR), rules on fund names, audit.

## In alternatives
Natural resources :: Certified forests, water rights, carbon credits (is the saving *additional* and permanent?). Property :: energy, certificates (LEED, BREEAM): "green premium" in rents, "brown discount". Commodities: futures do not finance anyone directly. Hedge funds: data poor, short positions as an expression of opinion. Private equity: control enables real change; standard ESG questionnaires, 100-day plan. Infrastructure: long life, therefore high climate risk.

## Impact measurement
Inputs → activities → outputs → outcomes → **impact** (compared with what would have happened anyway). Standards: SDGs, IRIS+, GIIN. Without a counterfactual there is only a story.
` },
  },
});
