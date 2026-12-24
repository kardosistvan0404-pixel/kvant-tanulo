/* Átvilágítás részletesen: folyamat, stratégia, működés, dokumentumok, kockázat, csalás jelei, magánpiaci kezelők, esetek, tail. */
KT.theory('dd', {
  sym: [],
  mods: {
    process: {
      t: 'The manager selection process from start to finish', d: 'why selection matters, funnel, seven questions, scoring, errors of both kinds, monitoring and exit, base rates',
      x: String.raw`
Whoever buys an index fund buys an average: the choice of provider hardly matters. Whoever buys a hedge fund or private equity fund buys *people*. The gap between a good and a poor manager is about 1 to 2 percentage points a year for listed shares, but 10 to 15 for private equity. So in alternatives **due diligence** (the careful examination before signing) is not a formality: it is the greater part of the return.

## Base rates: begin humbly
Of 100 managers suppose 20 have real skill. Your examination recognises 70% of the skilled and wrongly passes 30% of the others.
!! Example: what does a "pass" mean?
Passed: $20\cdot0.7=14$ skilled and $80\cdot0.3=24$ unskilled. Probability that a manager who passed is skilled: $\frac{14}{38}=37\%$: nearly double the starting rate, but still a minority. A second, *independent* examination of the same quality: $14\cdot0.7=9.8$ and $24\cdot0.3=7.2$: 58%.
So many independent looks (figures, visit, references, operations) are worth more than one very thorough look at the figures.
!!

## The funnel
1. **Need:** what gap in the portfolio is to be filled? (Return driver, risk, liquidity.) Whoever begins with a manager instead of a need collects funds. 2. **Universe:** databases, conferences, network: perhaps 400 names. 3. **Quantitative screen:** size, length of record, fees, correlation: 60. 4. **Documents and first call:** 20. 5. **Visit on site:** 8. 6. **Deep examination, separately for investment and operations:** 4. 7. **Decision by committee, negotiation, signature:** 1 or 2. Duration: three to nine months; costs 50,000 to 100,000 dollars per fund actually examined.
Screen carefully: a filter "top quartile for three years" mainly selects past luck and styles that have just been in favour.

## Seven questions for each manager
1. What is the investment objective, and in which circumstances does the strategy earn money? 2. What is the *process*: from idea to position to sale? 3. Where does the value come from: information, analysis, behaviour, structure? 4. Who applies it: team, incentives, stability? 5. Is the past return explained by this process? 6. How is risk controlled? 7. How is the firm run?
A good test is the *story of a loss*: "Tell us about your worst investment." Someone with a process describes what has been changed. Someone without blames the market.

## Combining it: scorecard
| Criterion | Weight | Manager A | Manager B |
|---|---|---|---|
| Strategy and edge | 25% | 8 | 9 |
| Team | 20% | 7 | 8 |
| Risk management | 20% | 8 | 5 |
| Record | 10% | 6 | 9 |
| Operations | 15% | 9 | **3** |
| Terms | 10% | 7 | 6 |
| Total | | 7.65 | 6.80 |
And even if B scored 9 overall: operations have a **veto**. No outstanding return compensates for the possibility that the assets do not exist.

## Two kinds of error
Type I :: Hiring a manager without skill: *visible*, embarrassing, with losses.
Type II :: Rejecting or dismissing a skilled one: *invisible*, nobody notices it.
Committees fear the visible one, so they hire after good years and dismiss after bad ones. Research on thousands of decisions by pension plans: the dismissed managers did on average somewhat *better* afterwards than their replacements. Moral: do not dismiss because of a return, but because one of the reasons for hiring has gone.

## After signature
Monitoring is due diligence that never ends: monthly figures and exposures; quarterly calls; annual visit. **Watch list triggers:** departure of a key person, assets doubled, style drift, change of auditor, delayed reports, loss beyond what was described as possible, legal proceedings. Write on the day of purchase *why* you buy and *when* you would sell: this page is the best protection against stories after the event.
**Practical traps:** charm of the founder; famous co-investors ("they must have examined it"); time pressure ("only until Friday"); the one conducting the examination is paid only if the deal goes through.
` },
    invest: {
      t: 'Investment and risk due diligence', d: 'what to ask about strategy, reading a track record, reproducing it with factors, leverage, liquidity, tails, valuation, red flags',
      x: String.raw`
The first half of the examination asks: *Where does the return come from, and what can go wrong?* A useful starting point is the assumption that a high return is a payment **for something**: for risk, for illiquidity, for work, for genuine skill. The task is to find out for what.

## Understanding the strategy
Let the manager explain three current positions from idea to exit. Ask: Who is on the other side, and why do they accept a loss? What must happen for the position to earn? What size is the opportunity: at what amount of assets does it end? How has the strategy changed? What would you *not* buy? If after two hours you cannot explain the strategy in five sentences, do not invest.

## Reading the track record
1. **Whose record is it?** Same people, same firm, same strategy, same size? 2. **Real money or simulated?** 3. **All accounts or the best ones?** 4. **Net of fees?** 5. **Audited?** 6. **How long?** A Sharpe ratio of 1.0 needs about four years to be significantly different from zero ($t=SR\sqrt{T}=2$); a ratio of 0.5 needs sixteen.
!! Example: taking a record apart
Fund: 11% a year, volatility 8%, risk-free 3%: Sharpe 1.0. Regression on market, credit and size factors: loadings 0.3, 0.4, 0.2; factor premiums 5%, 4%, 3%: $1.5+1.6+0.6=3.7\%$. Alpha $11-3-3.7=4.3\%$. Autocorrelation of monthly returns 0.35: true volatility rather $8\%\cdot\sqrt{\frac{1.35}{0.65}}=11.5\%$: Sharpe 0.69. And of six years five were good years for credit.
Result: about half is purchasable beta; the remainder is worth examining: $t=\frac{4.3}{7/\sqrt6}=1.5$ (with 7% residual risk): not yet proof.
!!
Distribution: worst month, longest loss, time to recovery; months of the greatest market losses. A fund with 90% positive months sells insurance.

## Risk: who, what, how much?
**Independence:** is the head of risk paid by, and can he be overruled by, the portfolio manager? **Limits:** gross, net, per position, sector, factor; what happened when they were last exceeded? **Leverage:** gross exposure ÷ capital, including derivatives; who lends, on what terms, how quickly can it be cut? **Stress tests:** which scenario would halve the fund? The answer "none" is a wrong answer.
**Liquidity:** two sides: how long to sell 25, 50, 90% of the positions (at 20% of volume)? When may investors withdraw?
!! Example
Positions: 50% within 5 days, 30% within 60, 20% within one year. Redemption quarterly with 45 days' notice. If 40% of the investors leave: covered by the liquid half; those remaining hold a fund with 17% liquid assets instead of 50. The mismatch is borne not by those who go but by those who stay.
!!
**Tails:** does the fund sell options, openly or in disguise (merger arbitrage, credit, carry)? Tools: historical scenarios, expected shortfall, correlations in crises, own hypothetical stories ("the prime broker withdraws").
**Valuation:** share of positions valued by model or broker quote; who values? Several brokers? Are prices different in up and down months?

## Red flags in the investment part
Return without explanation; Sharpe above 2 for years; no losing month; strategy changes with fashion; the size exceeds the market it claims to trade in; answers evasive ("proprietary"); no loss story; large positions of the same names as friends; investors only by recommendation.
Green flags: closing the fund to new money, own wealth in the fund on the same terms, clear description of mistakes, consistency between analysts asked *separately*.
` },
    ops: {
      t: 'Operational due diligence', d: 'why it is separate, life of a trade, service providers verified, segregation, cash control, valuation, compliance, technology, scoring, visit checklist',
      x: String.raw`
Studies of failed hedge funds come to a sobering conclusion: about half failed not because of poor investments but for **operational** reasons: false valuations, unauthorised trades, theft, insufficient staff, false statements. Nobody is *rewarded* for bearing operational risk: it has no premium. So there is no reason to accept it. That is why operational due diligence (ODD) is performed by different people, with a right of veto.

## Follow a trade and follow the money
Ask to be shown *one* trade on the screen: idea → order → execution → confirmation by the counterparty → booking → reconciliation with prime broker and administrator → valuation → report. At each station: *Who? Could the same person do the next step as well?* **Segregation of duties** means: whoever trades does not confirm, value or pay.
**Cash:** How many signatures does a payment require? To which accounts can money go at all? Does the administrator approve? Can one person at 7 pm transfer 10 million to an unknown account? Ask for a trial.

## Service providers: verify, do not believe
| Role | What does it do? | What to check |
|---|---|---|
| Administrator | independent books, NAV, investor register | call them *yourself* (number from the public register); which services exactly? do they obtain prices themselves? |
| Auditor | annual audit | known in this field? change in recent years? qualified opinion? |
| Prime broker, custodian | holds assets, lends | confirm the existence of assets directly |
| Lawyers | documents | whom do they represent? |
| Directors of the fund | supervise on behalf of investors | how many boards do they sit on? 200? |
"NAV light" (the administrator only copies the manager's figures) is not independence.

## Valuation
Written policy, committee with members outside trading, hierarchy (exchange price → several brokers → model), documented deviations. Look at three hard positions: what did they cost, at what price were they valued, at what price were they sold? Systematic jumps on sale show where the truth lies.

## Compliance, law and conflicts
Registration and its documents (Form ADV in the USA), regulatory history, court proceedings, background check of key people (education, previous employers, insolvencies). Personal trading by employees; allocation of trades among accounts (before, not after the price is known); payment for expert networks; side letters; soft dollars; related firms.

## Technology, continuity, people
Backup, recovery tested when? Cyber: two-factor, trial phishing, access removed after departure? Number of people in operations relative to complexity: 2 billion in credit derivatives with two bookkeepers does not work. Staff turnover; dependence on one person; insurance; finances of the management company itself (would it survive a bad year without performance fee?).

## Scoring
!! Example
| Area | Weight | Score 1 to 5 | |
|---|---|---|---|
| Cash and assets | 25% | 4 | |
| Valuation | 20% | 2 | prices for 30% from the manager |
| Segregation | 20% | 3 | |
| Service providers | 15% | 5 | |
| Compliance | 10% | 4 | |
| Technology | 10% | 3 | |
Average 3.45. Rule: average ≥ 3 *and* no key area below 3. Not passed, although the average is good. Options: reject; or condition: independent valuation before the first payment. Managers often agree: the investor has the most influence *before* signing.
!!

## The visit
Announced and unannounced. Talk to people in the second row alone. See screens, not presentations. Look at the error log: "we have no errors" means nobody writes them down. Compare what is said with documents: number of employees, assets, dates. Afterwards write the memo the same day, with open points, person responsible, deadline.
**Limits:** collusion among several people, professionally forged documents: ODD reduces the probability, it does not eliminate it. The last protection is therefore size: no single fund so large that its total loss would be fatal.
` },
    terms: {
      t: 'Reading fund documents and terms', d: 'documents, structure, fee clauses in figures, liquidity, protective clauses, expenses, side letters, what to negotiate, private funds',
      x: String.raw`
What is said at the meeting is worth nothing if the contract says something else. Fund documents run to 200 pages, but the decisive points fit on two. Those who know them read with purpose.

## What documents exist?
Private placement memorandum (PPM) :: Description of strategy, risks, fees, conflicts. Usually *very* broad: "the fund may invest in anything".
Limited partnership agreement (LPA) :: The actual contract: rights, distribution, voting. Prevails over the brochure.
Subscription agreement :: Application with statements on qualification.
Side letter :: Supplementary agreement for an individual investor.
Management company documents, financial statements, DDQ :: Questionnaire (standard forms by AIMA, ILPA).
Law and place: usually a partnership in Delaware or a company in the Cayman Islands; **master-feeder**: American taxable and foreign or tax-exempt investors through separate feeder funds into one master.

## Fees: calculate, do not read
!! Example: how small print costs money
Gross return +20% and then −10%. Fund of 100. Terms 2% management fee (on opening value), 20% performance fee.
*With high-water mark, hurdle 4%:* year 1: $20-2=18$; fee $0.2\cdot(18-4)=2.8$; ends at 115.2. Year 2: $-11.5-2.3$: 101.4. No performance fee until 115.2 is reached again.
*Without hurdle, without high-water mark, fee monthly:* year 1: 3.6 → 114.4; in year 2 fluctuating months: each good month pays although the year ends in loss: perhaps 1.5 more: 99.2.
A difference of 2.2% of capital from three lines of text.
!!
Look for: hurdle hard or soft; catch-up; crystallisation (monthly, yearly); basis (committed or invested capital); equalisation for later entrants. **Expenses** charged to the fund: law and audit are usual; rent, salaries, travel, data ("**pass-through**") may add 3 to 7%.

## Getting out
Lock-up (hard, or soft with a fee of 2 to 5%); frequency and notice; **gate** at fund level (e.g. 25% per quarter in total) or investor level; **suspension** (under which conditions? decided by whom?); **side pockets** (who decides, how are fees calculated?); payment in kind; holdback of 5 to 10% until audit.
!! Example
"Quarterly liquidity with 60 days' notice" sounds like at most five months. With a one-year lock-up, a gate of 25% of the investor's balance per quarter: last quarter of the money after up to $12+2+9=23$ months.
!!

## Protective clauses
Key person :: If X and Y leave: investment stops or the right to exit.
Removal for cause / no fault :: 50% for fraud, 75 to 80% without reason.
Clawback :: Return of excess carried interest; with escrow and personal guarantee, otherwise worthless.
Exculpation and indemnification :: The fund pays for the manager's mistakes, except for gross negligence: read the definition.
Investment limits :: Per company 15 to 20%, leverage, regions, no other fund before 75% invested.
Advisory committee (LPAC) :: Approves conflicts and valuations.
Most favoured nation (MFN) :: Right to see side letters and choose their benefits.
Fee offset :: Fees from portfolio companies are credited to the investors (100% usual).
Recycling, extension of term, successor fund.

## Negotiation
What is realistic? In order of value: transparency (positions, expenses), MFN, key person, hurdle, lower fee for long commitment, capacity for later, excuse right (ESG). Size, early entry and patience are arguments. If a manager refuses *information*, that is not a negotiating point but an answer.
**Compare documents:** the liquidity in the fund contract must be consistent with the financing contracts (does the prime broker have the right to terminate if NAV falls by 15% in a month?) and with the assets. Contradictions are found by whoever places the documents side by side.
` },
    fraud: {
      t: 'Hedge fund fraud: patterns and detection', d: 'types, motives, typical course, quantitative tests with an example, verification, who should have noticed, behaviour of investors',
      x: String.raw`
Most frauds do not begin as fraud. A manager has a bad quarter, "smooths" one price, intends to correct it next month, and cannot. In others the deception is the business from the first day. For the investor the result is the same. The good news: the patterns repeat, and most were *visible beforehand*.

## Types
Misappropriation :: The money is spent.
Ponzi scheme :: Old investors are paid with the money of new ones; no (or hardly any) investments exist.
False valuation :: Positions exist, but not at the price reported.
Misrepresentation :: Strategy, size, record, education, auditor invented.
Unauthorised trading, insider trading, front running, unfair allocation :: Winning trades to one's own account.

## Why a Ponzi scheme must collapse
!! Example
100 million paid in, promised 10%; the operator takes 3% a year; each year 8% of the (fictitious) balance is withdrawn. New money required to keep cash from falling: $8+3=11$ in year one; the fictitious balance grows. Without new money: cash 89, 78, 67 … with fictitious 102, 104, 106 …. After six years cash is around 32 against 113 on the statements. If clients want a third of it back, it is over. Such schemes therefore live as long as *trust* lives: Madoff's ended in December 2008 not through supervisors, but because clients needed money.
!!

## Typical signs
**Organisation:** custodian, broker, administrator belong to the manager; tiny unknown auditor; one person controls everything; family in key positions. **Behaviour:** exclusivity, secrecy, offence at questions; pressure. **Figures:** too even. **Structure:** unusual fees (Madoff left the 1 and 20 to the feeder funds: why would somebody give up hundreds of millions?). **Paper:** statements by post rather than electronically.

## Statistical tests
Discontinuity at zero :: Many returns of +0.1%, conspicuously few of −0.1%: small losses are rounded up.
Digits :: Last digits should be uniformly distributed; first digits follow Benford's law in some data.
Serial correlation :: Smoothed prices; conditional: stronger after losses.
Low correlation with every factor, including those of the claimed strategy.
Repeated values, December peak ("Santa effect" for fee).
Too few negative months.
!! Example: how improbable?
A strategy reports 1% a month with 0.7% volatility, and 5 losing months out of 120. Its declared approach (shares plus protective options) should have about 30% of the market's movements. With market volatility of 4% a month at least 1.2%, and with an average of 1%: probability of a losing month $P(Z\lt -0.83)=20\%$: expected 24. The chance of 5 or fewer is **less than one in a million**. Such a figure is no proof, but the question must be asked: *what are you really doing?*
!!

## Verify instead of trust
Three questions stop nearly every fraud: **Do the assets exist?** (confirmation directly from the custodian). **Are they worth what is said?** (independent prices). **Who can move the money?** Further: does the volume traded fit the market? Madoff's supposed options exceeded the entire open interest on the exchange. One telephone call to the exchange would have been enough.

## Why did experienced people not notice?
**Social proof:** "the others will have checked"; **authority:** former chairman of an exchange; **small, steady gains** are more seductive than high ones; **delegation:** the feeder funds were paid to check and paid not to find anything; **suspicion interpreted favourably:** some believed he was front-running for their benefit: that is, they suspected an illegality and bought because of it. Supervisors received detailed warnings from Harry Markopolos from 2000 on, and examined individual details without verifying the custody account.

## If suspicion arises
Do not confront, do not wait: apply for redemption at once (those who withdrew late had to repay: **clawback** by the trustee), document, legal advice, report. Diversification: no fund above 2 to 5% of assets: the only protection that works even if every test fails.
` },
    cases: {
      t: 'Cases that shaped due diligence', d: 'Madoff, Bayou, Amaranth, LTCM, Lancer, Abraaj, Archegos: what happened, the sign visible beforehand, the lesson',
      x: String.raw`
Rules are easily forgotten; stories are not. For every case ask: *what could have been known beforehand, with which question?*

## Madoff (1990s to 2008): nothing existed
Feeder funds sold access to a "split-strike conversion": shares from a large index, protected by puts, financed by calls. Reported about 10% a year, with practically no losing quarter. On the statements about 65 billion dollars, actually paid in around 17 to 20.
**Visible:** the firm itself was broker, custodian and manager; auditor with three people in a small office; option volumes impossible; the strategy cannot have such low volatility; secrecy; no fee demanded.
**Question that was enough:** "Please let the clearing organisation confirm the holdings to us directly." **Aftermath:** trustee recovered more than 14 billion, mainly from those who had withdrawn more than they had put in. Independent custody and stricter examinations of custodians became the rule.

## Bayou (1996 to 2005): the invented auditor
After losses in its early years a fund of about 400 million dismissed its auditor and founded one of its own under another name, which confirmed the desired profits.
**Visible:** the auditing firm had no other clients and was registered to an officer of the fund: a look in the public register. **Lesson:** verify the *existence and independence* of every service provider oneself.

## Amaranth (2006): one bet
A multi-strategy fund of 9 billion lost 6.6 billion in September 2006 with spreads on natural gas (winter against spring). Its positions accounted for a large part of the open interest in some contracts.
**Visible:** monthly letters showed more than half of the risk budget in energy; gains of the previous year came from one trader; size against the market. **Lesson:** "multi-strategy" is a name, not diversification; ask how long it takes to close the largest position. No fraud: concentration and illiquidity.

## Long-Term Capital Management (1998): right in the long run
Relative value trades with 25 times leverage (balance sheet 125 billion on about 5 billion), plus derivatives of over 1,000 billion notional. After Russia's default all spreads widened at once; 4.6 billion lost in four months; rescue by 14 banks.
**Visible:** leverage; the *same* return driver in dozens of trades (selling liquidity); the banks themselves did not know about one another. **Lesson:** correlations are born from common owners. Whoever is right can still be forced to sell.

## Lancer (2003): prices at the push of a button
Large holdings in tiny, hardly traded shares. Shortly before the end of the month the fund bought a few pieces at high prices and valued the *entire* block at that. **Visible:** share of the companies' free float, trading days per month. **Lesson:** price is what one could *sell* the whole position for.

## Abraaj (2018): the money between the call and the investment
A private equity house for emerging markets with about 14 billion used investors' money for its own expenses, borrowing briefly before reporting dates in order to show full accounts. **Visible:** long intervals between call and investment; changed financial year; delayed reports. It was discovered by an investor who asked for bank statements for several days, not only for the reporting date. **Lesson:** demand daily balances; renowned investors are no proof.

## Archegos (2021): the investor's bankers
A family office held concentrated shares by total return swaps with several banks: exposure more than five times its capital, in some companies more than half of the freely tradable shares, unknown to each bank. As prices fell: margin calls, forced sales, loss for the banks over 10 billion, half of it at Credit Suisse. **Lesson:** counterparties too must do due diligence: ask for total positions, margin according to concentration, no exceptions for profitable customers.

## The common thread
| Question | Would have exposed |
|---|---|
| Who holds the assets, confirmed directly? | Madoff, Abraaj |
| Who is the auditor really? | Bayou, Madoff |
| How large are you relative to the market? | Amaranth, Lancer, Madoff, Archegos |
| What if your lenders withdraw? | LTCM, Archegos, Amaranth |
| What explains this return? | Madoff, LTCM |
Five questions, seven cases. None required mathematics; all required the courage to ask and the willingness to go without.
` },
    gp: {
      t: 'Choosing private equity and venture managers', d: 'persistence, reading a track record deal by deal, value creation bridge, unrealised values, team, fund size, references, portfolio construction',
      x: String.raw`
For a hedge fund one can look at monthly figures. A private equity manager (**general partner, GP**) presents three funds, the last of which has been sold only to a tenth, and asks for a commitment of twelve years. You marry before you know each other. How do you examine?

## Is the past any use?
Until about 2000: yes, very: a fund in the top quartile was followed by another in the top quartile in nearly half of the cases (chance: a quarter). Since then **persistence** in buyout has fallen considerably, above all if one uses only the information available *at the time of the decision* (the interim values of the predecessor). In venture it continues: good founders go to good names (**access**). At the lower end it persists everywhere: poor remain poor. So use the record mainly to *exclude*.

## Read deal by deal
Never accept averages alone.
!! Example: the same multiple, two stories
Two funds with ten investments of 10 each, value 200: 2.0×.
*Fund A:* 2.4, 2.3, 2.2, 2.1, 2.1, 2.0, 2.0, 1.8, 1.7, 1.4. *Fund B:* 11.0, 2.0, 1.5, 1.5, 1.2, 1.0, 0.8, 0.5, 0.3, 0.2.
Without the best: A 1.96×, B **1.0×**. Loss ratio (invested in deals under 1×): A 0%, B 40%. For venture B would be normal; for a buyout manager it is one lucky hit. Who led the 11× deal, and is this person still there?
!!

## Where did the value come from?
$$\Delta EV\cdot\text{share}=\underbrace{\Delta EBITDA\cdot M_0}_{\text{growth}}+\underbrace{\Delta M\cdot EBITDA_1}_{\text{multiple}}+\underbrace{\text{debt reduction}}_{\text{cash flow}}$$
!! Example
Purchase: EBITDA 20, multiple 8, debt 100, equity 60. Sale: EBITDA 28, multiple 10, debt 60, equity 220. Gain 160 = growth $8\cdot8=64$ (40%) + multiple $2\cdot28=56$ (35%) + debt 40 (25%).
In the same years the multiples of listed competitors rose from 8 to 10 as well: 35% was a gift of the market. The bridge of the *next* fund should do without it.
!!
Compare with listed shares over the same dates (**PME**), and with the same vintage.

## Unrealised value
$TVPI=DPI+RVPI$. A young fund with TVPI 1.8 and DPI 0.1 consists of estimates, just when the manager is raising the next fund. Studies: weaker managers raise valuations shortly before fundraising and correct afterwards. Look at DPI, ask for the valuation method of the five largest companies, compare the last valuation before a sale with the price obtained (conservative managers sell 10 to 20% above it).
**Effect of credit lines:** subscription lines postpone the call: IRR higher, multiple slightly lower. Ask for both, without line.

## Team, firm, strategy
Who found, managed, sold the successful deals? Distribution of carried interest among generations (are the thirty-five-year-olds staying?). Own commitment (2 to 5% and in cash, not waived fee). **Fund size:** 300 → 1,200 million is a new strategy: larger companies, more competition, income from fees instead of carry. Sourcing: share of deals without auction. Sector knowledge and operating partners.
**References:** those on the list *and* those not on it: former employees, CEOs of failed investments ("how did they behave when it went badly?"), lenders, investors who did not come back.

## Portfolio
8 to 15 managers, 3 to 5 vintages, spread over regions and strategies: one fund loses money with a probability of 20 to 30%; ten funds together 1 to 2%. A new relationship begins with a small commitment. Reserve capacity for the best; **re-up** decisions are examined as severely as new ones: the habit is the largest unexamined risk. Co-investments and secondaries reduce fees and shorten the J-curve.
` },
    standards: {
      t: 'Industry standards and questionnaires', d: 'who sets standards, HFSB, AIMA, ILPA, GIPS, how to use a DDQ, reporting templates, ESG, limits',
      x: String.raw`
If every investor asks different questions and every manager answers in a different form, nobody can compare. **Industry standards** create a common language: *voluntary* rules by associations of managers and investors. They are neither law nor a seal of quality, but a yardstick: deviations have to be explained ("**comply or explain**").

## Who is who?
| Organisation | For | Main content |
|---|---|---|
| SBAI (formerly HFSB) | hedge funds | disclosure, valuation, risk, governance, conduct: 28 standards |
| AIMA | hedge funds | model questionnaires, guides |
| ILPA | private equity, investors | principles for partnership terms, templates for reports and calls |
| CFA Institute: GIPS | all | calculation and presentation of returns |
| CFA Institute: Asset Manager Code | managers | conduct |
| INREV, NCREIF, EPRA | property | valuation, NAV, indices |
| PRI | all | responsible investment |
| IOSCO, FSB | authorities | recommendations for national supervisors |

## Three ideas behind all of them
1. **Alignment of interests:** fee structures under which the manager earns when the investor earns; carry after return of all capital (European waterfall), clawback, own money. 2. **Governance:** independent directors, advisory committee, right to replace, handling of conflicts. 3. **Transparency:** fees, expenses, valuation, risk, exposures: regularly and in the same form.

## Valuation as the example
A standard does not say *which* price is right but demands: separation of portfolio management and valuation, written policy, disclosure of the share without market price, consistent use of models, independent administrator. So the *process* is standardised, not the result.

## How to use a due diligence questionnaire (DDQ)
A DDQ contains 100 to 300 questions: firm, people, strategy, risk, operations, compliance, service providers, investors, terms. It saves the first visit from trivialities, and forces statements that become legally relevant.
!! How to read an answer
*Question:* "Describe the independence of valuation." *Answer:* "Valuations are prepared in accordance with our policy and reviewed by the administrator."
Not said: who obtains the prices? For what share is there no market? What does "reviewed" mean? How often did the administrator object? So the answer creates four questions for the visit.
*Technique:* compare this year's version with last year's: *changed or deleted sentences* are the most interesting pages. Compare with Form ADV, audited accounts, LinkedIn (number of employees).
!!
**Limits:** questionnaires reveal carelessness, not criminals: a fraudster completes them flawlessly. If 200 investors send the same form, nobody looks at the unusual.

## Reports
Hedge funds: exposures by asset class, region; sensitivities; leverage by definition; share of the liquidity classes (**Open Protocol**). Private funds: ILPA template for quarterly statements: called capital, fees *gross and net of offset*, expenses, carry accrued, performance with and without credit line.
!! Example: what a template reveals
Reported "fee 2.0%". Template: management fee 2.0 million, less offset 0.4; partnership expenses 0.9; monitoring fees from portfolio companies 1.5, of which only 0.4 credited. True burden $2.0-0.4+0.9+1.5=4.0$ on 100: double.
!!

## Responsible investment in due diligence
Not "do you have a policy?" but: "In which case did ESG change a decision? Show the document." Exclusions, engagement, data sources, reporting of emissions, incidents in portfolio companies; diversity in the team; warning against greenwashing.

## Does it help?
Funds that comply show fewer operational events; cause and effect are difficult to separate (good houses sign more easily). For small managers the effort is significant: judge in proportion. A standard replaces no thinking: it guarantees that one has not forgotten to think of something.
` },
    tail: {
      t: 'Tail risk and its management', d: 'what a tail event is, why correlated, ways to protect compared with figures, cost of insurance, monetisation, liquidity, funds of tail protection, human behaviour',
      x: String.raw`
An investor who loses 10% needs 11% to recover. One who loses 50% needs 100%. Large losses are therefore more harmful than many small ones of the same total, and usually come when income, jobs and credit disappear as well. A **tail event** is an outcome far beyond the usual distribution: in practice three standard deviations or more, or "a loss that forces us to act".

## Why do tails appear in all markets at once?
In quiet times prices are moved by news about individual assets; in crises by *one* cause: everyone needs cash. Leverage is reduced, margins raised, redemptions paid by selling what can be sold. Correlations between risky assets rise from 0.3 to 0.8. Volatility strategies, credit, carry, merger arbitrage and shares: in different disguises they all sell protection against exactly this event.
!! Example: diversification that vanishes
Five strategies, each 10% volatility, equal weights. Correlation 0.2: $10\sqrt{0.2+0.8\cdot0.2}=6.0\%$. Correlation 0.8 *and* doubled volatility: $20\sqrt{0.2+0.8\cdot0.8}=18.3\%$: triple the risk, without changing a single position.
!!

## Seven ways to protect oneself
| Way | Cost in calm times | Works in a crash? | Works in a slow decline? |
|---|---|---|---|
| Less risk (more cash) | lost premium | yes, proportionally | yes |
| Government bonds | low, sometimes positive | mostly; not in 2022 | depends on inflation |
| Buying puts | high (1 to 3% a year) | yes, immediately | weak (strikes move away) |
| Put spreads, collars | lower | limited | limited |
| Long volatility (VIX futures) | very high (roll) | yes | no |
| Trend following | low, uncertain | not on the first day | **yes** (2008, 2022) |
| Stop-loss, volatility targeting | whipsaw | gaps! (1987) | yes |
No line has "yes" everywhere: hence combine.

## What does insurance cost?
!! Example
Portfolio 100. Three-month puts 15% out of the money cost 0.45 each quarter: 1.8% a year. In a crash of −35% within one quarter: payment $35-15=20$. If such a crash occurs once in 12 years: expected payment 1.7% a year: almost fair in this example. If once in 20 years: 1.0%: expensive.
But: does the money arrive when shares are at 65? Used for rebalancing it buys 54% more shares than before. The value of insurance therefore consists of the payment *plus* what one can do with it, *plus* the higher share allocation one dares to hold.
!!
With 60% shares without protection or 70% with protection at the same loss limit: the second may have the higher expected return if the insurance is not too dear. Always compare with the simplest alternative: simply holding less risk.

## Monetisation
Protection is a decision in two parts: buy, and *sell again*. In March 2020 options gained tenfold and lost most within weeks. Written rule beforehand: e.g. sell a third at five times, a third at ten times the cost, roll the rest.

## Own liquidity as protection
What is most often forgotten: tails kill through *obligations*. Capital calls, margins, spending, redemptions. Calculate: cash needs over 12 months in stress compared to what can be sold without loss. Endowments sold private equity at 60% in 2008/09, not because they were wrong but because they had no cash. Cheapest tail protection: less leverage, committed lines, two years' expenses in safe assets.

## Hidden sellers of tails
Look for funds with short option character: many small gains, high Sharpe, negative skew. Test: regression on squared market returns, results in the ten worst market months. **Contagion and crowding:** same positions as other funds, same prime broker.

## Behaviour
After seven years without a crash, committees abolish the insurance ("it only costs"), often shortly before the event. Agree beforehand on *how* success is judged: as part of the whole portfolio, not as an individual line that loses in nine years out of ten. An insurance that never pays is not a bad investment as long as the house stands.
` },
  },
});
