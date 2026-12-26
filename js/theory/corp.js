/* Vállalati pénzügy: cégformák, irányítás, forgótőke, beruházás, tőkeszerkezet, tőkeköltség, osztalék, ESG, átalakítás. */
KT.theory('corp', {
  sym: [
    ['WACC', 'Weighted average cost of capital', 'Average return demanded by all providers of capital, after tax, weighted with market values.'],
    ['NPV', 'Net present value', 'Present value of all cash flows including the initial investment.'],
    ['IRR', 'Internal rate of return', 'Discount rate at which the net present value is zero.'],
    ['r_e', 'Cost of equity', 'Return demanded by shareholders.'],
    ['r_d', 'Cost of debt', 'Yield demanded by lenders, before tax.'],
    ['r_0', 'Cost of capital without debt', 'Return demanded if the company had no debt.'],
    ['\\beta_a', 'Asset beta', 'Beta of the business without the effect of debt.'],
    ['\\beta_e', 'Equity beta', 'Beta of the share including the effect of debt.'],
    ['D', 'Debt', 'Market value of the interest-bearing debt.'],
    ['E', 'Equity', 'Market value of the shares.'],
    ['V', 'Value of the company', 'Debt plus equity.'],
    ['t', 'Tax rate', 'Marginal tax rate of the company.'],
  ],
  mods: {
    forms: {
      t: 'Legal forms and business models', d: 'who owns, who is liable, who pays tax; public and private; how a company earns money',
      x: String.raw`
## From the ground up
Suppose three friends want to open a restaurant. Before they buy a single chair, they have to answer: *whose restaurant is it?* If it simply belongs to them personally, then so do its debts. When a guest falls ill and claims 500,000, their houses are at stake. That is the situation of a sole trader or an ordinary partnership.

The great invention that solves this is the **corporation**: the law treats the restaurant as a person of its own. *It* signs contracts, *it* owes money, *it* is sued. The friends own shares, and the most they can lose is what they paid for these. **Limited liability** sounds like a legal detail, but it changed the world: only because losses are limited can a stranger who knows nothing of cooking put money into the restaurant. Without it there would be no stock exchanges.

This invention has its price. First, whoever deals with the restaurant now bears the risk that its assets do not suffice; that is why creditors demand accounts, security and covenants. Second, the state sees two persons where there used to be one, and taxes both: the company on its profit, and the owner on the dividend (**double taxation**). Third, once many strangers hold shares, someone else has to run the place: *ownership and control separate*, with all the consequences dealt with under governance.

**What is a business model?** The legal form says who owns the firm; the business model says why anybody gives it money. A good way to understand a company is to complete one sentence: "*Customers* pay *this much* for *this*, because *otherwise* they would …, and it costs us *that much* to deliver." The word "otherwise" is the important one: it names the alternative and thus the limit to the price.

## Three questions define every legal form
Who is liable, who decides, and how is profit taxed?
| Form | Liability | Management | Taxation | Raising capital |
|---|---|---|---|---|
| Sole trader | unlimited, with private assets | owner | as personal income | owner's savings, bank |
| General partnership | all partners unlimited | partners | personal | partners |
| Limited partnership | **general partner** unlimited, **limited partners** only their share | general partner | personal | easier |
| Limited company (private) | limited to the contribution | appointed managers | company, or passed through | owners, private investors |
| Corporation (public) | limited | board and managers, separated from the owners | company *and* dividend (**double taxation**) | stock exchange, almost unlimited |

Limited liability is one of the most important inventions in economic history: only it makes it possible to invest in a company without knowing the managers. Its price is that creditors must protect themselves.

!! Example: double taxation
Profit 100, corporate tax 25%, dividend tax 20%. After corporate tax 75; if all is distributed, the shareholder receives $75\cdot0.8=60$. Effective tax 40%. If profits are retained, the second part is postponed.
!!

## Private and public
In a **public** company shares can be traded freely, the price is known every second, reports are mandatory. In a **private** one there are fewer owners, less disclosure, and shares are hard to sell; in return owners control the managers more closely.
Ways to the exchange: **IPO** (sale of new or existing shares through banks), **direct listing** (existing shares are simply admitted, no new money), **SPAC** (an empty listed shell buys the company). Way back: **leveraged or management buyout**, if listing brings more cost than benefit. Number of listed companies has fallen in developed countries, because private capital is plentiful.

## Lenders and shareholders want different things
| | Lenders | Shareholders |
|---|---|---|
| Claim | fixed | the rest |
| Upside | none | unlimited |
| Downside | loss of the loan | loss of the investment |
| Voting right | no (only covenants) | yes |
| Prefer | little risk, much equity | more risk, within reason |

## What is a business model?
A short answer to: *who* are the customers, *what* is offered, *where* (channel), *how much* does it cost, and *how* does it become a profit?
Value proposition :: Why should anyone buy this from us? Capabilities, service, price, convenience.
Channel :: Direct, through dealers, **omnichannel**, drop shipping.
Pricing :: Cost-based or value-based. Differentiation by tiers, by time (**dynamic pricing**), by auction. For several products: **bundling**, **razor and blades** (cheap printer, dear ink), optional extras. For quick growth: **penetration pricing**, **freemium**, hidden revenue (advertising). Alternatives to buying: subscription, licence, franchise, leasing.
Value chain :: Which steps are done by the company itself, which are bought?
Unit economics :: Does a single sale earn money? Contribution = price − variable cost.

**Special models:** private label manufacturer, licensing, value-added reseller, franchise; **network effects** (the more users, the more useful), platforms (bring two sides together), crowdsourcing.

## Risks of a business
Macro risk :: Economy, rates, exchange rate.
Business risk :: Industry (competition, cyclicality, regulation) and company (execution, product, cost structure).
Financial risk :: Arises through debt. $\text{total risk}=\text{business risk}\times\text{leverage}$.

Operating leverage: with high fixed costs profit reacts strongly to sales, $DOL=\frac{\text{contribution}}{\text{operating profit}}$. Contribution 60, fixed costs 40: $DOL=3$; sales +10%, profit +30%. Companies with high operating leverage should have little debt.

## Unit economics: does one sale pay?
!! Example
A meal-kit service earns 45 per box. Ingredients 20, delivery 9, packaging 4: **contribution** 12. A new customer costs 60 in advertising and orders 1.5 boxes a month for 5 months on average: $7.5\cdot12=90$. Lifetime value to acquisition cost $\frac{90}{60}=1.5$, payback after $\frac{60}{18}=3.3$ months. If customers stay only 3 months: 54: every new customer *destroys* 6, and the faster the company grows, the faster it loses money. "We'll make it up in volume" is then an error.
!!
Asset-light :: Others own the expensive things (hotel franchises, platforms): high returns on capital, less control.
Two-sided platform :: Brings together two groups (drivers and passengers); usually one side is subsidised to attract the other.
Razor and blades :: Cheap device, dear consumables.
Subscription, licence, pay-per-use, freemium, advertising :: Different answers to *who pays, when, for what*. Subscriptions give predictable income, and therefore usually higher valuations.
Public versus private company :: Whether shares are listed. *Not*: whether the state owns it. A listed firm must report quarterly; a private one may think in decades but finds money less easily.
` },
    governance: {
      t: 'Corporate governance and stakeholders', d: 'interest groups, agency conflicts, board, controls, ESG considerations',
      x: String.raw`
## From the ground up
Would you handle a rented car exactly like your own? Most people are honest enough to hesitate. The manager of a large company drives a rented car worth billions. That is the **principal-agent problem**: one person (the agent) decides, another (the principal) bears the consequences, and the principal cannot see everything.

What does the agent do wrong? Rarely theft. More often something quite human: buying a competitor because a larger company pays higher salaries and brings more prestige (**empire building**); avoiding a risky but good project because failure would cost the job, whereas shareholders with 50 shares can bear the risk easily; continuing a failing project because stopping would admit an error; or simply a comfortable life.

**Costs of mistrust.** The owner can control (auditors, supervisory boards, reports: *monitoring costs*); the agent can give assurances (*bonding costs*), and something always remains (*residual loss*). The sum is called **agency cost**. Good governance does not eliminate it but keeps it small in an economical way: a rule that costs more than the damage it prevents is bad governance too.

**There are more conflicts than one.** *Majority against minority*: a family with 30% of the capital but 60% of the votes sells its own property to the company at a high price (**tunnelling**). *Shareholders against lenders*: once the loan has been paid out, the owners prefer risk: gains belong to them, losses partly to the bank. *Management against shareholders* in a takeover bid: it would be good for the owners and costs the managers their jobs. For each conflict, look at which party has information, votes and time.

**Three layers of protection.** Inside: board, committees, remuneration, internal audit. Outside through the market: takeover, activists, analysts, reputation, lenders. Outside through the state: law, supervision, courts. If one layer is thin, the others have to be thicker. That is why companies in countries with weak courts are often held by families: whoever cannot rely on the judge keeps control personally.

## In detail
**Governance** is the system of rules, controls and incentives by which a company is run. It exists because those who own the company are not those who run it.

## Two theories
Shareholder theory :: Managers serve the owners. Clear yardstick.
Stakeholder theory :: They balance the interests of all: employees, customers, suppliers, lenders, state, environment. Closer to reality, but how is success measured?

## The agency problem
An **agent** (manager) acts for a **principal** (owner), knows more and has aims of their own.
| Conflict | Example | Remedy |
|---|---|---|
| Owner and manager | empire building, little effort, luxury, excessive caution, or excessive risk with option pay | pay linked to long-term success, board, market for takeovers |
| Majority and minority owners | transactions with companies of the majority owner (**tunnelling**), dual-class shares | independent directors, minority rights |
| Shareholders and lenders | dividends or risk at the expense of lenders | covenants, collateral |
| Company and customers, employees, state | safety, taxes | law, reputation |

**Agency costs** = cost of monitoring + cost of binding + the losses that remain.

## The board
Represents the shareholders, appoints and dismisses the chief executive, decides on strategy, pay, large investments, controls risk.
One-tier :: Executive and non-executive directors together (USA, UK).
Two-tier :: Management board and supervisory board separate (Germany).
Independent director :: No substantial relation to the company.
Staggered board :: Only a third is elected each year: continuity, but protection from takeovers.

**Committees:** *audit* (accounts, auditor, internal control; at least one member with financial expertise), *remuneration*, *nomination*; in banks also *risk*.
**Good signs:** chair and chief executive are different persons, majority independent, different skills, reasonable number of other mandates, regular evaluation.

## Rights and instruments of the shareholders
General meeting, vote by proxy, *straight* or **cumulative voting** (all votes can be given to a single candidate; helps minorities), resolutions, lawsuits, **activist investors**, takeover. Defences: poison pill, golden parachute, staggered board.

## Lenders
Indenture, trustee, financial reports, creditors' committees in a bankruptcy.

## Who else watches?
Auditors, analysts, press, regulators, stock exchange rules (**comply or explain**), and employees through **whistleblower** channels.

## What does bad governance cost?
Weak control allows fraud and poor investments; higher cost of capital; lawsuits; loss of reputation; bankruptcy. Studies find that well-governed companies have higher returns on capital and lower borrowing costs, although cause and effect are hard to separate.

## Environmental and social factors
**Environmental:** physical climate risk, transition risk (**stranded assets**: reserves that may never be used), pollution. **Social:** working conditions, safety, data protection, communities. They matter to investors when they are **material**: when they can change cash flows or risk. Approaches: exclusion, best-in-class, thematic, integration, engagement, impact.

!! Checklist for an analyst
1. Who really controls the company? Votes against capital.
2. Is pay linked to figures that create value (return on capital), or to size (sales)?
3. Transactions with related parties?
4. How did the board react to the last crisis?
5. Is the auditor changed often, are reports late?
!!

## Paying managers: every incentive has a side effect
| Instrument | Encourages | Side effect |
|---|---|---|
| Fixed salary | security | no effort |
| Bonus on profit | this year's result | cuts research and maintenance |
| Options | higher share price | too much risk: no loss if it goes wrong |
| Shares with a holding period | thinking like an owner | poorly diversified, may be too cautious |
| Clawback, malus | honesty | hard to enforce |
!! Example: options and risk
Options on 1 million shares, strike 50, price 50. Project A: price certainly 52: options worth 2 million. Project B: 70 or 30 with equal probability: average 50, *less* than A, options worth $\frac{20+0}{2}=10$ million. The manager chooses B, the shareholder would prefer A.
!!
**Signs worth looking for:** chair and CEO the same person; directors with more than four other mandates; board without knowledge of the industry; auditor for twenty years; loans to relatives; several classes of shares; repeated repricing of options.
` },
    working: {
      t: 'Working capital and liquidity', d: 'cash conversion cycle, sources of liquidity, cost of trade credit, managing receivables and inventories',
      x: String.raw`
## From the ground up
A garden centre sells most of its plants in May. It orders in January, pays in March, and receives money from wholesale customers in July. In April the shelves are full, the order book is full, profits are certain, and the account is empty. The owner is rich on paper and cannot pay salaries. This gap in *time* between paying and being paid is what **working capital** is about.

Imagine that every euro makes a round trip: cash → goods → sale → receivable → cash. The length of this journey is the cash conversion cycle. The money under way has to come from somewhere, and it costs something. If daily costs are 100,000 and the journey takes 60 days, 6 million is permanently tied up. If the journey shortens to 45 days, 1.5 million becomes free *once*, and stays free as long as the improvement lasts. For many firms this is the cheapest source of finance there is.

**And growth?** Here lies a trap for successful companies. If sales double, the money under way doubles as well: before the profit arrives. Fast-growing, profitable firms go bankrupt surprisingly often for this reason (**overtrading**). The opposite case is wonderful: a supermarket is paid immediately, turns its stock in 20 days, and pays suppliers after 60: *suppliers finance its growth*. Its cycle is negative, −40 days.

**How much liquidity is right?** Too little endangers existence; too much is idle capital earning nothing, and tempts management to waste it. A sensible approach is to think in layers: money for everyday operations; a reserve for normal fluctuations; access (a committed line) for the exceptional. The third layer costs a fee instead of idle capital.

**Do not forget the human side.** Every day that one company gains in payment terms, another loses. Large customers who pay after 120 days ruin small suppliers, and in the end stand there without them. This is why many countries now limit payment terms by law.

## In detail
A profitable company can go bankrupt if the money comes too late. **Liquidity** is the ability to meet obligations when they are due.

## The cycle
$$CCC=DOH+DSO-DPO$$
Days of inventory on hand (DOH) :: $\frac{\text{average inventory}}{\text{cost of goods sold}/365}$. How long do goods lie in the warehouse?
Days sales outstanding (DSO) :: $\frac{\text{average receivables}}{\text{sales}/365}$. How long do customers take to pay?
Days payables outstanding (DPO) :: $\frac{\text{average payables}}{\text{purchases}/365}$. How long do we take?

!! Example
Sales 730, cost of goods 511, purchases 511; inventory 70, receivables 80, payables 56.
$DOH=70/1.4=50$, $DSO=80/2=40$, $DPO=56/1.4=40$. $CCC=50$ days. For 50 days the company has to finance its business itself. Ten days less with cost of goods of 1.4 per day would release about 14 to 20 of cash, once.
!!
A supermarket sells within days and pays after weeks: its cycle is negative, and suppliers finance growth.

## Net working capital
$(\text{current assets}-\text{cash})-(\text{current liabilities}-\text{short-term debt})$. Too much binds money; too little endangers sales and production.
**Strategies:** *conservative* (much long-term money, safe, expensive), *aggressive* (short-term money, cheap, danger when renewing), *moderate* (permanent needs long-term, seasonal needs short-term: **matching**).

## Sources of liquidity
**Primary:** cash, credit lines, trade credit, ongoing cash flow. Using them does not change the business.
**Secondary:** cutting dividends, postponing investments, selling assets, renegotiating debts, equity, insolvency proceedings. Using them is a signal of weakness.
Drags :: Slow the inflow: customers who pay late, obsolete goods, tight credit.
Pulls :: Speed up the outflow: suppliers want money sooner, lines are cut.

## Ratios
| Ratio | Formula | Strictness |
|---|---|---|
| Current ratio | current assets ÷ current liabilities | mild |
| Quick ratio | (cash + securities + receivables) ÷ current liabilities | stricter |
| Cash ratio | (cash + securities) ÷ current liabilities | strictest |

## What does trade credit cost?
"2/10, net 30" means: 2% discount if payment is made within 10 days, otherwise the full amount after 30. Whoever forgoes the discount borrows 98 for 20 days and pays 2:
$$EAR=\left(1+\frac{0.02}{0.98}\right)^{365/20}-1=44.6\%$$
Almost every bank loan is cheaper. If one can pay only after 60 days, the cost falls to $\left(1+\frac{0.02}{0.98}\right)^{365/50}-1=15.9\%$.

## Management of the components
Receivables :: Check creditworthiness, invoice at once, remind, discounts, factoring. **Ageing schedule**: what share is overdue by 30, 60, 90 days?
Inventory :: Between stock-outs and storage cost. **Economic order quantity** $\sqrt{\frac{2\cdot\text{demand}\cdot\text{order cost}}{\text{holding cost}}}$: with 10,000 pieces, 50 per order and 4 per piece and year: 500. Reorder point = lead time × daily demand + safety stock. **Just in time** saves stock, makes the chain vulnerable.
Payables :: Pay on the last day without losing the discount or the supplier's goodwill.
Cash :: Pooling across subsidiaries, forecasts, short-term investment in safe paper.

## Choice of short-term financing
Uncommitted line (cheap, can be cancelled), committed line, revolving credit (several years), secured loans, commercial paper, factoring. Decide by cost, certainty, flexibility, and dependence on a single lender.

## Signals of weak liquidity
Drags on liquidity :: Money comes in more slowly: uncollected receivables, obsolete stock, tighter credit.
Pulls on liquidity :: Money leaves sooner: suppliers demand prepayment, lines are reduced, early repayment demanded.
Primary sources :: Cash, short-term funds, day-to-day cash flow: using them changes nothing in operations.
Secondary sources :: Renegotiating debts, selling assets, insolvency proceedings: they change the business itself, and everyone notices.
!! Example: what does the discount cost?
"2/10, net 45": 2% discount if paid within 10 days, otherwise full amount after 45. Whoever does not take the discount borrows 98 for 35 days for 2: $\left(1+\frac{2}{98}\right)^{365/35}-1=23.5\%$ a year. A bank line at 8% is far cheaper: take the discount and borrow.
!!
` },
    capex: {
      t: 'Investment decisions', d: 'NPV, IRR, payback, ROIC, pitfalls, real options',
      x: String.raw`
## From the ground up
A company is nothing but the sum of the investments it has made. Whoever decides well about these for twenty years has a good company; brilliant marketing cannot rescue poor investments. The basic question is always the same: *will we receive more than we could have earned elsewhere at the same risk?*

Why not simply add up receipts and expenditure? Because 100 in five years is not 100 today: with 9% a year you could turn 65 into 100. So every future amount is translated into today's money, and then compared. What remains is the **net present value**: the amount by which the owners become richer *today* by the decision. If NPV is +4 million, the company's value should rise by 4 million on the announcement, even though not a single screw has been bought.

**Why do people prefer IRR?** Because "14% return" is easier to say than "4 million". The internal rate of return is the rate at which NPV is zero. It gives the same answer as NPV for a single normal project. It misleads when you must *choose*: a return of 50% on 1,000 euros is worth less than 15% on a million. And it assumes silently that interim receipts can be reinvested at the same high rate, which is rarely possible.

**Which cash flows count?** Ask of each amount: *does it change because of the decision?* The 2 million already spent on market research do not (**sunk cost**), however painful. The warehouse we own and could let does (**opportunity cost**), though no invoice arrives. The new model takes customers from the old one: this must be deducted (**cannibalisation**), unless a competitor would have taken them anyway. Interest is not deducted: it is already contained in the discount rate; doing both counts it twice.

**Where does positive NPV come from?** In a competitive world every obvious opportunity is taken. If a calculation shows an NPV of 200% of the investment, first look for the error, then for the reason: *what can we do that others cannot?* If you cannot name one, the forecast is too rosy.

## Kinds of projects
Going concern (replacement, cost reduction), regulatory (mandatory), expansion of the existing business, and new lines. The further from today's business, the more uncertain the figures.

## Rules for the cash flows
1. Decisions are based on **cash flows, not profits**: what matters is when money moves.
2. Only **incremental** flows count: with project minus without project.
3. **Sunk costs** are gone, do not count them.
4. **Opportunity costs** count: the hall we already own could be let.
5. **Externalities:** does the new product take sales from the old one (**cannibalisation**)?
6. After tax. Depreciation is not a payment but saves taxes.
7. No interest in the flows: financing is in the discount rate.
8. Inflation consistent: nominal flows with nominal rate.

## Net present value
$$NPV=\sum_{t=0}^{n}\frac{CF_t}{(1+r)^t}$$
Accept if positive. It says by how much the owners become richer. It is the only measure that can be added over projects.

## Internal rate of return
The rate at which $NPV=0$. Accept if above the required return.
!! Example
Investment 1,000; returns of 450 for three years; required return 10%.
$NPV=-1{,}000+\frac{450}{1.1}+\frac{450}{1.21}+\frac{450}{1.331}=119.1$. $IRR=16.6\%$. Payback $1{,}000/450=2.2$ years. Profitability index $\frac{1{,}119.1}{1{,}000}=1.12$.
!!

**When IRR misleads:**
- *Mutually exclusive projects*: 20% on 100 is less than 15% on 1,000. Choose the larger NPV. The rate at which both have the same NPV is the **crossover rate**.
- *Several changes of sign* (dismantling at the end): several IRRs or none.
- *Timing*: IRR implicitly assumes reinvestment at the IRR itself, NPV at the cost of capital, which is more realistic. **MIRR** corrects this.

Payback period :: How long until the money is back? Simple, a measure of liquidity; ignores time value (the discounted version does not) and everything afterwards.
Return on invested capital (ROIC) :: $\frac{\text{after-tax operating profit}}{\text{average invested capital}}$. For the company as a whole, from published figures. Above the WACC: value is created. $ROIC=\text{margin}\times\text{capital turnover}$.

!! Example: value creation
Capital 500, ROIC 12%, WACC 9%: economic profit $3\%\cdot500=15$ per year. A company that grows with an ROIC of 7% destroys more value the faster it grows.
!!

## Capital allocation in practice
1. Generate ideas. 2. Analyse. 3. Plan (fit into the strategy, limited money). 4. Monitor and **post-audit**: compare forecast and result; improves the next forecast and exposes systematic optimism.

**Pitfalls:** inertia (budget = last year's), pet projects of the boss, basing decisions on earnings per share, forgetting working capital, wrong discount rate for riskier projects, overhead wrongly allocated, no alternatives considered.

## Real options
A project is rarely "now or never". The right to react later has a value.
Timing option :: Wait until more is known.
Sizing option :: **Expand** (growth option) or **abandon**.
Flexibility option :: Change price (peak times) or inputs (gas or oil).
Fundamental option :: The whole project is an option, e.g. an oil field that is worthwhile only above a certain price.
$$\text{value}=NPV_{\text{without option}}+\text{option value}-\text{cost of the option}$$

!! Example: abandoning
Investment 100. Next year it turns out to be good (50%): present value then 160, or bad: 40. At 10%: $\frac{0.5\cdot160+0.5\cdot40}{1.1}-100=-9.1$. But if the plant can be sold for 75 in the bad case: $\frac{0.5\cdot160+0.5\cdot75}{1.1}-100=+6.8$. The right to stop is worth 15.9 and turns "no" into "yes".
!!
Methods: decision tree, or option pricing. As with financial options: more uncertainty makes them more valuable.

## Example from beginning to end
!! Example
Machine 500, five years, no residual value; revenue 260, cash costs 100, tax 25%, straight-line depreciation 100, working capital 40 at the beginning and back at the end; rate 9%.
Annual: $(260-100-100)\cdot0.75+100=145$. Start: $-540$; year 5: $+40$.
Annuity factor $\frac{1-1.09^{-5}}{0.09}=3.890$: $145\cdot3.890=564.0$; working capital $\frac{40}{1.539}=26.0$. $NPV=564.0+26.0-540=+50.0$.
*Sensitivity:* revenue 5% lower (−13): $-13\cdot0.75\cdot3.890=-37.9$: 12.1 remain; 7% lower: negative. So everything hangs on revenue: examine this figure, not the third decimal of the discount rate.
!!
Habits that distort :: Forecasts by the person who wants the project; copying last year's budget (*inertia*); only looking at earnings per share; no post-audit. A simple antidote: compare three years later what was promised with what happened, and *say so in advance*.
` },
    structure: {
      t: 'Capital structure', d: 'WACC, Modigliani–Miller with derivation, tax shield, costs of distress, pecking order, signals',
      x: String.raw`
## From the ground up
A company needs 100 million. It can ask for it in two ways: "Lend it to me, you will receive 5% whatever happens", or "Become a co-owner, you will share whatever remains". Does it matter which one it chooses?

The first answer, by Modigliani and Miller, astonished everyone: **no, in a perfect world it does not**. The machines earn the same regardless of who financed them. If two companies have the same machines but one costs more merely because it has debt, an investor can buy the cheaper one, borrow privately, and has exactly the same at less cost. This arbitrage forces equal values. A pizza does not grow by being cut into eight slices.

**But isn't debt cheaper than equity?** It seems so: 5% against 9%. The trick is that debt makes the *remaining equity riskier*. Creditors take their fixed part first, so that all fluctuation is concentrated on a smaller number of owners, who demand a higher return: just enough to cancel the advantage. Whoever praises "cheap" debt has forgotten its hidden cost.

**The theorem is useful because it is false.** It lists the conditions under which financing would *not* matter. So if it does matter, the reason must be in a violated condition: *taxes* (interest is deductible: the state contributes), *bankruptcy* (lawyers, lost customers and staff), *information* (managers know more than investors), *incentives* (debt disciplines, but also tempts). Every real decision weighs these.

**Think of the customer.** Who can afford much debt? A water company with stable revenues, pipes as collateral, taxable profits. Who can't? A biotech firm: no profits (no tax shield), no collateral (its value is in people's heads), uncertain future. And a third group is seldom mentioned: firms whose *customers* must trust in their survival, like aircraft makers or software providers. For them even the *rumour* of difficulties is expensive.

## In detail
Does it matter how a pizza is cut? That is the question of **capital structure**: does the division of the financing between debt and equity change the value of the company?
$$WACC=\frac EV\,r_e+\frac DV\,r_d(1-t)$$
Debt is cheaper than equity because lenders are served first and interest reduces tax. So is more debt always better? No: the more debt, the more shareholders demand.

## Modigliani and Miller (1958): the world without friction
Assumptions: no taxes, no costs of bankruptcy or transactions, everybody has the same information and borrows at the same rate, investment decisions do not depend on financing.

**Proposition I:** $V_L=V_U$. Value depends only on what the company earns with its assets.
++ Why? Home-made leverage
1. Company U has no debt, company L has the same profits with debt.
2. If L were worth more, an owner of 1% of L could sell the shares, borrow privately as much as 1% of L's debt, and buy 1% of U.
3. The income is the same, but money is left over. So everybody would do it until the prices are equal.
++
**Proposition II:** $r_e=r_0+(r_0-r_d)\frac DE$. The advantage of cheap debt is used up exactly by the higher demand of the shareholders. The WACC stays the same.
!! Example
$r_0=10\%$, $r_d=6\%$. With $D/E=1$: $r_e=10+4=14\%$, WACC $=0.5\cdot14+0.5\cdot6=10\%$. With $D/E=0.25$: $r_e=11\%$, WACC $=0.8\cdot11+0.2\cdot6=10\%$.
!!

## With taxes
Interest is deductible, dividends are not. Every year $t\cdot r_d\cdot D$ is saved; as a perpetuity this is worth $tD$:
$$V_L=V_U+tD,\qquad r_e=r_0+(r_0-r_d)(1-t)\frac DE$$
Consequence: 100% debt would be best. Nobody does it, so something is missing.

## Costs of financial distress
*Direct*: lawyers, administrators. *Indirect* and larger: customers hesitate, suppliers demand cash, good employees leave, profitable projects are not carried out. The probability grows with debt, volatility and fixed costs; the costs are high if assets are hard to sell (software), low for hotels and aircraft.

## Static trade-off
$$V_L=V_U+tD-PV(\text{costs of distress})$$
The optimum is where one more unit of debt costs as much in distress as it saves in tax. There the WACC is lowest and the value highest. The curve is flat around the optimum: a *range* is enough. Companies with stable cash flow and saleable assets carry more debt (utilities, property), growing companies with intangible assets little.

## Beyond taxes: information and incentives
Pecking order (Myers–Majluf) :: Managers know more. New shares are taken as a sign that the price is too high. So: first internal funds, then debt, shares last. Debt is then the *result* of past profits, not of an optimum.
Signalling :: Debt says "we trust in our future cash flows", buybacks "our share is cheap", new shares the opposite.
Agency costs of equity :: With much free cash managers become careless; debt disciplines (**free cash flow hypothesis**).
Agency costs of debt :: Shareholders are tempted to take risk; lenders protect themselves by covenants and price.

## In practice
Target structure by market values, often by rating ("at least BBB"), and adjusted to the life cycle: start-up no debt, growth little, maturity considerable. Reasons for deviating: market conditions (shares dear: issue), minimum issue size, takeovers. **For WACC use market values and target weights,** not book values.

**Whose interests?** Shareholders like more debt than lenders; employees fear for jobs; managers with options like volatility, those with a lot of shares and a career less.

## The numbers side by side
!! Example
Operating profit 100, tax 25%, unlevered cost of equity 10%, no growth. Without debt: $V_U=\frac{75}{0.10}=750$. With 300 of debt at 5%: tax shield $0.25\cdot300=75$: $V_L=825$; equity 525. Profit $(100-15)\cdot0.75=63.75$; return on equity $\frac{63.75}{525}=12.14\%$.
Check with the formula: $r_e=10+(10-5)(1-0.25)\frac{300}{525}=12.14\%$. WACC $=\frac{75}{825}=9.09\%$.
Interpretation: value rises by 75, not because the business is better but because the tax office receives $0.25\cdot15=3.75$ less each year.
Now distress: with 300 of debt a 5% probability of costs of 200: −10; with 500 of debt 25%: −50, against an additional shield of 50. The optimum lies somewhere between.
!!
Pecking order :: First own profits, then debt, only as a last resort new shares: because issuing shares tells the market "we think they are dear".
Target structure :: In *market* values; managers often watch the rating instead.
Debt overhang :: Too much debt prevents even good projects, because the benefit would go to creditors first.
` },
    costcap: {
      t: 'Estimating the cost of capital', d: 'cost of debt and equity, equity risk premium methods, build-up, beta adjustments, foreign companies',
      x: String.raw`
## From the ground up
What does the use of money cost? If you put 100,000 of your own money into your friend's café, no bill arrives. It nevertheless costs you something: you could have had shares with an expected 8%. That is the **cost of capital**: the return on the best alternative with the same risk. It is never *paid*, only *forgone*, which is why it is so often forgotten.

For debt the matter is easy, because the price is visible: at what interest would we get a new long-term loan *today*? Not the coupon of the old bond: it tells us about the past. If the firm has bonds outstanding, their current yield is the answer; if not, look at companies with the same rating.

For equity it is hard, since nobody promises anything. Three roads lead to an estimate, and one should take at least two. *Road one, from risk:* risk-free rate plus a premium depending on how strongly the share moves with the market (CAPM). *Road two, from price:* if I know the price and expected dividends, I can calculate which return the market expects (Gordon formula reversed). *Road three, from debt:* shares must return more than the firm's own bonds, because they come last: bond yield plus 3 to 4%.

**The most common mistake** is to use *one* rate for everything. A company with stable supermarkets and a risky online laboratory calculates 8% for both. Result: the laboratory gets too much money, the supermarkets too little, and over the years the company becomes riskier without anyone having decided so. The rate belongs to the *project*, not to the company. Whoever finances the laboratory with a cheap loan secured on supermarkets has not made it cheaper: the supermarkets guarantee for it.

**How exact is it?** Honestly: ±1 to 2 percentage points. The equity premium alone is estimated between 3 and 7%. So never calculate only with 8.37%; show what happens at 7.5 and 9.5. If the decision flips, it is not a clear case.

## In detail
The cost of capital is what investors could earn elsewhere with the same risk. It depends on the *use* of the money, not on its source.

## Influences
*Top-down:* general interest rates, credit spreads, state of the capital market, taxation, law. *Bottom-up:* variability of sales, operating leverage, profitability, size, assets as collateral, financial leverage, covenants, callable or convertible features.

## Cost of debt
Traded, liquid bond :: Its yield to maturity (for risky debt this overstates the *expected* return).
No liquid bond :: Matrix pricing: yields of bonds with the same rating and maturity.
No rating :: **Synthetic rating** from interest coverage and leverage.
Bank loan :: Reference rate plus the margin a new loan would cost.
Lease :: Rate implicit in the lease.
International :: Add a country risk premium.
After tax: $r_d(1-t)$, with the *marginal* tax rate and only if there is a profit.

## Cost of preferred shares
$r_p=\frac{D_p}{P_p}$. Not deductible.

## Cost of equity
**1. CAPM:** $r_e=r_f+\beta\cdot ERP$. **2. Dividend discount:** $r_e=\frac{D_1}{P_0}+g$. **3. Bond yield plus premium:** yield of the company's long-term bond plus 3 to 5%. **4. Multifactor:** Fama–French with size, value, profitability, investment. **5. Build-up** for private companies: $r_f+ERP+\text{size}+\text{industry}+\text{company-specific premium}$, without a beta.

## Equity risk premium (ERP)
Historical :: Average excess return over many decades. Decisions: which period (long: more precise, but the past may be irrelevant), arithmetic or geometric mean (the latter is lower), bills or bonds. Danger: survivorship bias overstates it.
Forward-looking: survey :: Ask experts. Influenced by the recent past.
Forward-looking: dividend model :: $ERP=\frac{D_1}{P_0}+g-r_f$ for the whole market.
Forward-looking: supply side (Grinold–Kroner) :: $ERP=DY+\Delta\text{P/E}+i+g_{real}-\Delta S-r_f$, with dividend yield, change of valuation, inflation, real growth, change of the number of shares.

!! Example: Grinold–Kroner
Dividend yield 2.0%, inflation 2.2%, real growth 1.8%, net buybacks 0.4% (number of shares falls), P/E falls by 0.3% per year, risk-free 4.0%. $2.0-0.3+2.2+1.8+0.4-4.0=2.1\%$.
!!

## Beta
Regression of returns on an index. Decisions: index, period (two years weekly, five years monthly), frequency. **Blume adjustment:** $\frac23\beta+\frac13$, since betas tend towards one. For rarely traded or unlisted companies **pure play**:
1. Take comparable listed companies and their betas.
2. Remove debt: $\beta_a=\frac{\beta_e}{1+(1-t)\frac DE}$.
3. Average.
4. Add own debt: $\beta_e^*=\beta_a\left[1+(1-t)\frac{D^*}{E^*}\right]$.
!! Example
Comparable: beta 1.3, $D/E=0.5$, tax 25%: $\beta_a=\frac{1.3}{1.375}=0.945$. Own $D/E=0.8$: $\beta_e^*=0.945\cdot1.6=1.51$.
!!

## Foreign companies
ICAPM :: World market as factor, plus currency factors.
Country spread :: CAPM plus country risk premium: default spread × (equity volatility ÷ bond volatility).
Currency :: Cash flows and rate must be in the *same* currency; conversion through the difference in inflation: $1+r_{A}=(1+r_{B})\frac{1+\pi_A}{1+\pi_B}$.

## Typical errors
- Using the company's WACC for a project with a different risk. Then risky projects appear too good and safe ones too bad.
- Book values as weights.
- Coupon instead of yield as the cost of debt.
- Flotation costs in the rate instead of as an outflow at the start.
- Too much precision: the ERP alone is uncertain by one to two points. Show a range.

## Beta for a company without a listing
!! Example
Comparable firm: beta 1.20, debt/equity 0.5, tax 25%. *Unlever* (remove its financing): $\beta_U=\frac{1.20}{1+0.75\cdot0.5}=0.873$. *Relever* with our ratio 0.8: $0.873\cdot(1+0.75\cdot0.8)=1.396$. Cost of equity $3+1.396\cdot5=9.98\%$. Debt at 6%: after tax 4.5%. Weights $\frac{1}{1.8}$ and $\frac{0.8}{1.8}$: $WACC=0.556\cdot9.98+0.444\cdot4.5=7.54\%$.
!!
Flotation costs :: Fees of an issue. Correct: deduct as an amount in the NPV, not as a permanent surcharge on the rate (they are paid only once).
Country risk premium :: Yield spread of the government bond × (volatility of shares ÷ volatility of bonds). 3% × 1.4 = 4.2%.
Blume adjustment :: $\frac23\beta+\frac13$: measured betas tend towards 1 over time.
Size and illiquidity premium :: For small and unlisted companies in the build-up approach; empirically disputed.
` },
    payout: {
      t: 'Dividends and share buybacks', d: 'theories, taxes, policies, effects on share price and earnings per share, safety',
      x: String.raw`
## From the ground up
You own a tenth of a bakery. At the end of the year it has 100,000 in the bank that it does not need. There are only three possibilities: it *invests* the money, *keeps* it, or *gives it back* to you. If it invests at a return above what you could obtain elsewhere, be glad. If not, you want your 10,000. This is the whole logic of payout policy, and all complications come from taxes, signals and mistrust.

**Are dividends "free income"?** Many investors think so, but on the day the dividend is paid the share price falls by about the same amount: 100 in the hand and 100 less in the company. If you need income and there is no dividend, sell 3% of your shares: the same result (**homemade dividend**). In a world without taxes and friction, dividend policy is irrelevant, for the same reason as capital structure.

**Then why do investors cheer when a dividend rises?** Because it *says* something. Anybody can write "we are optimistic" in a letter. But a higher dividend must be paid every year, in cash. Only a management that is truly convinced dares to do so. The dividend is a costly, and therefore credible, signal. A cut is the opposite: an admission. Hence managers only increase it when they are sure they will never have to take it back, and increases lag behind profits.

**Why have buybacks become so popular?** They are flexible: nobody complains if there are fewer next year. Whoever sells decides on taxes personally. And earnings per share rise, which looks good and sometimes increases bonuses. But a buyback creates value only if the shares are bought *below their value*. Unfortunately companies buy most when they have much cash, that is, in good times at high prices, and stop in crises when shares are cheap.

**The disciplinary argument** (Jensen): money that has been paid out cannot be wasted on prestige projects. In mature industries with few ideas a high payout is therefore the best governance.

## Forms
Regular cash dividend :: A promise in the eyes of the market: a cut is punished severely, so increases are cautious.
Special dividend :: One-off after an exceptional profit.
Stock dividend, split :: New shares without money: everybody has more, smaller pieces. Value unchanged; liquidity may improve. **Reverse split**: often to remain above the minimum price of the exchange.
Share buyback :: In the open market (flexible, most usual), tender at a fixed price, Dutch auction, or direct negotiation.
Dates: declaration, **ex-date** (from now on without dividend; price falls by about the dividend after tax), record, payment.

## Does the dividend policy matter?
Irrelevance (Miller–Modigliani) :: Without taxes and costs, no. Whoever wants cash sells some shares (**home-made dividend**).
Bird in the hand (Gordon, Lintner) :: Dividends now are safer than gains later. Logically weak: risk lies in the business, not in the payout.
Tax aversion :: If dividends are taxed more heavily than gains, prefer little.
Clientele effect :: Every policy finds its investors: funds without tax, retired persons, wealthy persons.
Signalling :: Managers know more; an increase is a credible, costly good sign.
Agency :: Paying out keeps managers from wasting money.

## Tax systems
Double taxation :: $1-(1-t_c)(1-t_d)$: with 25% and 20% 40%.
Split rate :: Lower corporate tax on distributed profit.
Imputation :: The tax paid by the company is credited to the shareholder; only the personal rate counts.

The marginal investor's view: $\Delta P=\frac{D(1-t_D)}{1-t_{CG}}$.

## Policies
Stable dividend :: Follows long-term expected profit. Target payout with gradual adjustment (**Lintner**): $\Delta D=(\text{EPS}\cdot\text{target}-D_{old})\cdot\text{speed}$. EPS rises to 5, target 40%, old dividend 1.50, speed 0.25: $(2.00-1.50)\cdot0.25=+0.125$.
Constant payout ratio :: The dividend fluctuates with profits.
Residual :: First all good investments, then pay out the rest. Economically right, but dividends fluctuate strongly.

## Buyback instead of dividend?
**For:** tax advantage, flexible, signal of undervaluation, offsets dilution from options, raises leverage quickly. **Against:** may be done at high prices, managers may use it to manipulate EPS.

!! Example: effect on earnings per share
Profit 100 million, 50 million shares, EPS 2.00, price 40 (P/E 20). 200 million are bought back: 5 million shares.
1. With idle cash (yield 0): EPS $=\frac{100}{45}=2.22$.
2. With debt at 4% after tax: profit 92, EPS $\frac{92}{45}=2.04$.
3. Rule: EPS rises if the after-tax cost of the money is below the **earnings yield** $\frac{E}{P}=5\%$. At 6%, EPS would fall to 1.96.

An increase in EPS is *not* value creation: leverage and therefore risk have risen too.
!!
**Book value per share** rises if the price is below book value, and falls if it is above.
**Equivalence:** with equal taxation a shareholder is equally wealthy whether the money is distributed or shares are bought back at market price.

## Can the dividend be sustained?
$$\text{dividend cover}=\frac{\text{profit}}{\text{dividends}},\qquad \text{FCFE cover}=\frac{FCFE}{\text{dividends}+\text{buybacks}}$$
Below 1 it comes from reserves or debt. A very high dividend yield is often not a bargain but the expectation of a cut. **Worldwide:** fewer companies pay dividends than before, more buy back; payout ratios are higher in Europe than in the USA.

## Dividend or buyback: the calculation
!! Example
Company: value 1,000 including 100 of spare cash, 10 million shares at 100. *Dividend:* 10 per share: share worth 90 + 10 cash. *Buyback at 100:* 1 million shares: value 900, 9 million shares: 100 each. Whoever sold has 100, whoever stayed as well. **The same.**
*Buyback at 125 (too dear):* 0.8 million shares: 900 over 9.2 million = 97.8. Sellers gain 25, remaining owners lose 2.2 each: value has been transferred from the loyal to the leaving.
*Earnings per share:* profit 80: 8.0 → 8.9 after a buyback at 100 (+11%). The company has not become better, only smaller.
!!
Clientele effect :: Pensioners prefer dividends, highly taxed investors do not: each company attracts the owners who fit its policy.
Residual policy :: Pay only what remains after all good projects: logical but erratic.
Coverage :: $\frac{\text{free cash flow}}{\text{dividends + buybacks}}$ below 1 for years: the payout is financed by debt.
` },
    esg: {
      t: 'ESG in the analysis', d: 'ownership, material factors, climate scenarios, how to turn them into numbers',
      x: String.raw`
## From the ground up
A coal power station may be highly profitable today and worthless in ten years, although not one accounting rule has been violated. A supplier who employs children may be the cheapest until the photographs appear in the newspaper. Traditional analysis looks at what has been *measured in money*; ESG asks for what will be measured in money *later*.

**Three meanings are regularly confused.** *Financial materiality*: does the environmental or social question influence the company's value? That is analysis, and every investor should do it, also one who does not care for morality. *Impact*: does the company influence the world? That is ethics or politics. *Preference*: I do not want to own this. All three are legitimate, but whoever mixes them argues past others. "ESG brings higher returns" can only be argued about after saying which one is meant.

**What is material depends on the industry.** For a bank its own electricity consumption is irrelevant, but to whom it lends is important. For a mining company water, accidents and relations with the local population decide about its licence. For a software company: data protection and keeping its people. A list of 100 indicators for everyone creates an average of irrelevant things. Two or three questions that are really decisive for *this* company are worth more.

**Climate as an example of thinking in two kinds of risk.** *Physical risk:* floods, heat, drought: acute or creeping. *Transition risk:* the world reacts: CO₂ prices, prohibitions, new technologies, changed customers. The two are connected: the less transition, the more physical risk. For assets that will no longer be used although they would still function, there is a term: **stranded assets**.

## In detail
**ESG** (environmental, social, governance) covers factors that do not appear in the balance sheet but can change future cash flows and risk. The analyst asks not "is the company good?" but "is it material, and is it in the price?"

## Ownership structures and governance risk
Dispersed ownership :: Many small owners, weak control: conflict managers against owners.
Concentrated ownership :: A family, a state or a group controls: conflict large against small. Vertical: **pyramids**; horizontal: **cross-shareholdings**.
Dual-class shares :: Votes and capital fall apart.
State-owned enterprise :: Political aims.
Interlocking directorates, related-party transactions :: Points for closer examination.

Points of governance: independence and experience of the board, remuneration (performance period, clawback), voting rights, "say on pay", length of directorships.

## Finding material factors
1. **By industry:** standards (SASB/ISSB) name typical ones: energy: emissions, safety; banks: customer treatment, data; clothing: supply chain.
2. **Own view** of the company.
3. **Rating providers:** correlate surprisingly weakly with each other (around 0.5), because they measure different things. Good as raw data, bad as a verdict.

*Double materiality* (Europe): both the effect of the environment on the company and that of the company on the environment.

## Climate risk
Physical risk :: Acute (storm, flood) and chronic (heat, sea level).
Transition risk :: Policy, technology, preferences. Carbon price, **stranded assets**.
Emissions: *scope 1* own, *scope 2* purchased energy, *scope 3* chain (usually by far the largest, hardest to measure). Scenario analysis with paths for 1.5, 2 and 3 degrees.

## Into the valuation
| Where | How |
|---|---|
| Sales | demand, market share, access |
| Costs | energy, carbon price, wages, fines |
| Investment | conversion, safety |
| Discount rate | higher or lower premium (be careful about double counting) |
| Terminal value | shorter life of the business |
| Multiple | discount or premium against peers |
| Credit | spread, rating, longer maturities more strongly affected |

!! Example: carbon price
A cement producer emits 2 million tonnes, 60% covered by free allowances. The price rises from 50 to 100, and allowances are phased out. Cost today: $0.8\cdot50=40$ million. Later: $2\cdot100=200$ million. If two thirds can be passed on, 67 remain. With an operating profit of 300 this is a fall of $\frac{67-13}{300}=18\%$ (if today one third, 13, is borne too). Hence the key figure is not the emission but the *ability to pass on costs*.
!!

## Forms of investing
Negative screening, best-in-class, norms-based exclusion, thematic, full integration, active ownership (dialogue and votes), impact with measured results. **Green bonds:** proceeds tied to projects. **Greenwashing** is recognised by missing figures, base years that are changed, and targets for 2050 without steps for 2030.

## Does it bring higher returns?
Results are mixed. *For*: risks avoided, better management. *Against*: if many investors accept lower returns, the expected return of "good" shares falls; a rising demand produces a one-off price gain that must not be extrapolated. Governance has the clearest link to results.

## From a concern to a figure
!! Example: a carbon price
Cement producer: 4 million tonnes of CO₂ a year, price today 60 (of which 80% allocated free), profit before tax 150. Scenario: price 120, free allocation 30%, a third can be passed on to customers.
Today: $4\cdot0.2\cdot60=48$. Scenario: $4\cdot0.7\cdot120=336$; two thirds stay with the firm: 224. Difference $224-48=176$: the profit has gone completely. So the question for management is no longer "do you have a sustainability report?" but "what does your low-emission process cost, and when is it ready?".
!!
Ways to include it in a valuation: lower growth or margin; higher investments; shorter life; higher discount rate (coarse: punishes near and far alike); scenarios with probabilities (best).
Scope 1, 2, 3 :: Emissions from own chimneys; from purchased electricity; from suppliers and use of the products. For an oil company 85% is scope 3.
Greenwashing :: Statement and action diverge. Test: is it reflected in the investment budget and in the bonus?
Disagreement of ratings :: ESG scores of different agencies correlate only at around 0.5 (credit ratings: above 0.95): they measure different things.
` },
    restructuring: {
      t: 'Mergers, spin-offs and other restructuring', d: 'motives, forms, evaluation in three steps, synergies, exchange ratio, LBO',
      x: String.raw`
## From the ground up
Two companies are each worth 100. Together they are worth 230. That is how every takeover is explained at the press conference. The question is always the same: **where do the 30 come from, and who gets them?**

Real sources can be named. *Costs:* one head office instead of two, larger purchases, one network of branches. *Revenues:* selling A's products to B's customers: attractive but uncertain, realised in fewer than half of all cases. *Tax, financing:* small. *Better management:* the buyer runs the target's assets better. If nobody can state in which department how many millions will be saved in which year, there are no synergies, only hopes.

**Who gets them?** The seller. Owners of the target do not give up their shares at the market price; they demand 25 to 40% more. If this **premium** exceeds the present value of the synergies, the buyer has paid more than received: its shares fall on the day of the announcement. Over many studies targets gain around 25%, and buyers on average nothing. The reasons are human: overconfidence ("we can do it better"), competition in an auction (**winner's curse**: whoever overestimates most wins), advisers who are paid only on completion.

**Why the opposite can create value too.** A conglomerate with a boring but profitable division and an exciting growing one is often worth *less* than the two would be separately: investors do not understand it, the profitable division subsidises the weak, and management pays attention to neither. Separation (spin-off) makes both transparent and gives both managements a share price of their own.

**What is really difficult begins after signature.** Two cultures, two IT systems, best people who leave first. A calculation in which integration costs nothing and takes no time is a warning sign.

## Three directions
Investment :: Equity stake, joint venture, acquisition: growth, new capabilities, access to resources.
Divestment :: Sale of a division, **spin-off** (shareholders receive shares of the new company): focus, better valuation, liquidity, order of the regulator.
Restructuring :: Cost programmes, balance sheet (sale and leaseback), reorganisation in or outside bankruptcy.

Kinds of merger: **horizontal** (competitor), **vertical** (supplier: backward, customer: forward), **conglomerate** (unrelated: rarely worthwhile, since shareholders can diversify more cheaply).

## Good and bad reasons
| Good | Doubtful |
|---|---|
| cost synergies (purchasing, administration) | diversification |
| revenue synergies (cross-selling; harder) | size and pay of the managers |
| better management, use of tax losses | **bootstrapping**: EPS rises only because a company with a lower P/E is bought |
| skills, technology, market access | cash lying around |

## Evaluating in three steps
1. **First look:** what, why now, how is it financed, how large in relation to the company?
2. **Preliminary valuation:** comparable companies, comparable transactions, **premium** paid ($\frac{\text{offer}-\text{price before}}{\text{price before}}$, usually 20 to 40%), discounted cash flow. **Sum of the parts** for conglomerates.
3. **Model:** pro forma income statement and balance sheet, new cost of capital, effect on EPS and rating.

!! Example: who gains?
Buyer worth 1,000, target 300, synergies 80 (present value). Offer 360 in cash.
- Premium 60 goes to the owners of the target.
- Buyer: $80-60=+20$.
- Payment in *shares*: the target's owners receive 25% of the new company: $0.25\cdot(1{,}000+300+80)=345$. They share in success and failure of the synergies.
If synergies turn out at only 40, the buyer loses 20 with cash.
!!
$$\text{gain of the buyer}=\text{synergies}-\text{premium}$$
On average the target's shareholders gain, and those of the buyer hardly or not at all. Reasons: overpaying in auctions (**winner's curse**), overconfidence (**hubris**), cultures that do not fit.

**Cash or shares?** Confident buyers pay in cash; whoever considers their own share expensive pays in shares. The market knows this, and the buyer's price falls after an offer in shares.

## Accretion and dilution
EPS after the merger = (profit A + profit B + synergies − new interest and depreciation) ÷ (shares A + new shares). If the buyer's P/E is higher than that of the target, EPS rises automatically with payment in shares. This is arithmetic, not value.

## Friendly and hostile
**Tender offer** directly to the shareholders, **proxy fight** for the board. Defences *before*: poison pill, staggered board, supermajority, dual classes. *After* the offer: white knight, crown jewel sale, greenmail, litigation, Pac-Man defence.

## Leveraged buyout (LBO)
An investor buys with 50 to 70% debt, which the company itself has to serve.
!! Example
Purchase at 8 × EBITDA of 100 = 800: debt 500, equity 300. After five years EBITDA is 130, debt reduced to 300, sale at 8×: 1,040. Equity $=740$. Multiple 2.47, $IRR=2.47^{1/5}-1=19.8\%$. Sources: growth $30\cdot8=240$, debt repayment 200, together 440 = $740-300$.
!!
Suitable: stable cash flow, low investment, strong position, saleable assets. Danger: little buffer.

## Evaluating a sale
Price against value for the owner (discounted cash flows that are given up), tax, one-off costs, **stranded costs** (overhead that remains), effect on multiples: if a group trades at 7× and its growing division would be worth 12× alone, a spin-off can reveal value.

## Judging a deal in five lines
!! Example
Buyer: value 800, 40 million shares at 20. Target: value 200. Synergies 60 a year? No: *present value* 60 after integration costs of 25: net 35. Offer: 250 in cash.
1. Premium $250-200=50$ (25%). 2. Gain for the target's owners 50. 3. Gain for the buyer $35-50=-15$: $-0.375$ per share. 4. To break even net synergies of 50 are needed. 5. Paid in shares instead of cash: 12.5 million new shares: combined value $800+200+35=1{,}035$ over 52.5 million = 19.71 per share: the target's owners receive $12.5\cdot19.71=246$: they bear part of the disappointment.
Lesson: *paying in shares shares the risk*, and at the same time signals that the buyer does not consider its own shares cheap.
!!
Horizontal, vertical, conglomerate :: Competitor; supplier or customer; unrelated.
Hostile takeover :: Against the will of management, directly to shareholders. Defences: poison pill, white knight, staggered board, golden parachute.
Accretion and dilution :: Earnings per share rise when a firm with a high P/E buys one with a low P/E: pure arithmetic, no proof of value (**bootstrapping**).
` },
  },
});
