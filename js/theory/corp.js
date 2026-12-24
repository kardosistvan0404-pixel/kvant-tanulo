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
` },
    governance: {
      t: 'Corporate governance and stakeholders', d: 'interest groups, agency conflicts, board, controls, ESG considerations',
      x: String.raw`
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
` },
    working: {
      t: 'Working capital and liquidity', d: 'cash conversion cycle, sources of liquidity, cost of trade credit, managing receivables and inventories',
      x: String.raw`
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
` },
    capex: {
      t: 'Investment decisions', d: 'NPV, IRR, payback, ROIC, pitfalls, real options',
      x: String.raw`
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
` },
    structure: {
      t: 'Capital structure', d: 'WACC, Modigliani–Miller with derivation, tax shield, costs of distress, pecking order, signals',
      x: String.raw`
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
` },
    costcap: {
      t: 'Estimating the cost of capital', d: 'cost of debt and equity, equity risk premium methods, build-up, beta adjustments, foreign companies',
      x: String.raw`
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
` },
    payout: {
      t: 'Dividends and share buybacks', d: 'theories, taxes, policies, effects on share price and earnings per share, safety',
      x: String.raw`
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
` },
    esg: {
      t: 'ESG in the analysis', d: 'ownership, material factors, climate scenarios, how to turn them into numbers',
      x: String.raw`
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
` },
    restructuring: {
      t: 'Mergers, spin-offs and other restructuring', d: 'motives, forms, evaluation in three steps, synergies, exchange ratio, LBO',
      x: String.raw`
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
` },
  },
});
