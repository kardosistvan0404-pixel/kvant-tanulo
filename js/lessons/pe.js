/* Vezetett leckék a magántőke, a magánhitel és a digitális eszközök moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  KT.lessons('pe', {
    basics: {
      before: R`- Nothing. This is a starting point. Helpful: [what alternative investments are](@alts:overview).`,
      ask: R`A dairy with 80 employees has belonged to one family for forty years. The children do not want it. For the stock exchange it is too small, and a bank lends but does not buy. **Who takes over, invests in new machines, and sells it for more in five years? And why should they be able to do what the family could not?**`,
      steps: R`### Step 1. One owner who is there
With a listed company there are ten thousand shareholders, and nobody feels responsible. With a fund there are three people on the board who earn if things go well, who have a plan and a **deadline**. This *active ownership* is the real argument for **private equity**. If it is missing, only an expensive form of share with debts remains.

### Step 2. By the age of the company
| Kind | The company | Share | What can go wrong |
|---|---|---|---|
| [Venture capital](@pe:venture) | an idea | minority | most fail |
| Growth | works, wants to expand | minority | too dear |
| [Buyout](@pe:buyout) | mature, steady | majority, with debts | recession |
| Turnaround | sick | majority | dies nevertheless |

### Step 3. Who is who?
- **GP** (general partner): the manager. Decides everything, has 1 to 3% of their own money in it.
- **LP** (limited partner): pension funds, insurers, foundations. Pay, may not interfere, and are liable only for their commitment.

### Step 4. The timetable
%% Ten years plus two
\text{year }1\text{–}5 || **Investment period**: when a company has been found, the money is called, with ten days' notice.
\text{year }3\text{–}8 || Improving.
\text{year }5\text{–}10 || Selling and returning.
+1+1 || Extensions, if something is still unsold.
%%
You do not pay when you sign but when you are called. And you cannot get out. How much you should sign for is a subject in itself: [commitments](@alts:pacing).

<viz peLife>

### Step 5. The deadline does something to people
Because everything ends, paper has to become money. That is healthy. But in year four or five the manager wants to raise the *next* fund, and for that the current one has to look good. Studies find valuations that are a little too friendly precisely then. So: do not look at estimates but at what has been *paid out*: [DPI](@alts:perf).

### Step 6. The average is of little use to you
| Quarter of the funds | Return a year (typical) |
|---|---|
| best | 20% and more |
| median | 11% |
| worst | 2% and less |

With share funds, 2 to 3 points lie between the best and the worst quarter. Here it is almost 20. So everything depends on *selection*, and the best often do not need your money.

### Step 7. If you want to get out all the same
The **secondary market**: another investor buys your share *and* takes over your remaining commitments. In good times at 90 to 100% of value, in bad ones 60 to 80%. For buyers it is attractive: they see what is inside and skip the first bad years.`,
      check: R`?? What does an LP owe after signing for 10 million?
- 10 million at once
+ Up to 10 million, whenever called, for years
- Nothing until the first success
= Whoever cannot pay then loses a large part of what they have paid in.
??
?? A manager offers a fund without a time limit. What does the investor lose?
+ The pressure to turn estimates into money
- Nothing
= A deadline is the most effective control in this business.
??
?? Which company does not fit any private equity fund?
+ A profitable restaurant that is not to grow any more
- A software firm with 20 employees
= There is no plan with which somebody would pay more in five years.
??`,
      traps: R`Private equity means buying and dismantling companies :: That happens. More often it is improvement, growth and debt repayment.
Signing means investing :: On average only 60 to 70% of the promised money is at work.
Past top managers remain at the top :: Formerly often. In recent years less than one hopes.`,
      try: R`You sign for 20. Called: 25% in year one, 30% in year two, 20% in year three. In year four 6 is returned. (a) Paid in after three years? (b) Can you still be called? (c) DPI after year four?
++ Solution
1. 15.
2. Yes, 5 more.
3. $6/15=0.4$.
++`,
      sum: R`1. Private equity means owning companies directly, with influence and for a limited time.
2. Venture, growth, buyout and turnaround differ in the age and health of the company.
3. The GP decides, the LPs pay when called.
4. The fixed end forces managers to turn estimates into money.
5. The gap between good and poor managers is so large that the average says little.`,
      viz: { peLife: root => G(root, 'Ten years of a fund', 'Schematic, per 100 promised', { x: [0, 12, 'Year'], y: [0, 170, 'Total so far'] }, [
        ['Paid in', t => 95 * (1 - Math.exp(-((t / 3.1) ** 1.6))), 'Money goes in', 'Mainly in the first five years.'],
        ['Paid out', t => 165 / (1 + Math.exp(-.95 * (t - 7.2))), 'Money comes back', 'From year four or five on. In year seven or so everything paid in has been returned. After that comes the profit.']]) }
    },
    venture: {
      before: R`- Kinds of private equity: [basics](@pe:basics).`,
      ask: R`An investor puts one million into each of **ten** young companies. **Five** fail completely, **three** just return the money. A terrible balance? The average return is **16% a year**. **How is this possible, and why does this investor reject a business that would double with certainty?**`,
      steps: R`### Step 1. Add it up
%% Ten companies, seven years later
5\cdot0+3\cdot1+1\cdot5+1\cdot20=28 || From 10 million.
2.8^{1/7}-1=15.8\% || A year.
\frac{8}{10}=0.8 || And without the best one? **A loss.**
%%
This is a **power law**: a single one pays for everything. The typical company is a failure, the average is good.

<viz pePower>

So the question is not "how likely is success?" but "**how large could it be if it works?**" A business that doubles for certain cannot pay for nine others. And a loan would be senseless: with half failing, the interest would have to be over 100%.

### Step 2. What is it "worth"?
%% Before and after
\frac{4}{20\%}=20 || Investor pays 4 for 20%: **post-money** 20.
20-4=16 || **Pre-money** 16.
%%
This is not a measurement but the result of a negotiation. How does the investor arrive at it? *From behind*:
%% Venture method
200 || Perhaps this is what it can be sold for in six years.
\frac{200}{10}=20 || Ten times the money is demanded, because most fail.
%%

### Step 3. Not all at once
1 million until the prototype. 4 until the first customers. 15 for expansion. At each stage one can *stop*: a chain of [options](@real:develop). It is good for founders too, for with every stage passed they give away less for the same money.

### Step 4. Shares become smaller, slices larger
%% The founders
100\%\to80\% || After the first round (20% for the investor).
80\%\cdot0.75=60\% || After the second: 15 for 25%, post-money 60.
60\%\cdot60=36 || In millions on paper. Before: 80% of 20 = 16.
%%

### Step 5. The small print
The company is sold for **30**, that is, below the last valuation. Investors B (15 paid) and A (4 paid) have a **liquidation preference**: first the money back.
| | By shares alone | With preference |
|---|---|---|
| B (25%) | 7.5 | **15** |
| A (15%) | 4.5 | **4** |
| Founders (60%) | 18 | **11** |

> "Valued at a billion" means: the last investor paid this price *with these special rights*. For normal shares it is often worth much less.

### Step 6. Other clauses
**Anti-dilution**: if the next round is cheaper, the investor gets additional shares. **Option pool**: 10 to 15% for employees, usually at the expense of the founders. **Board seats, veto**: often more important than the price.

### Step 7. What does it mean for investors in such funds?
Because one of ten pays for everything, a fund with five companies is a lottery ticket. And because the best founders can choose their investors, success repeats itself more here than with buyouts.`,
      check: R`?? An investor pays 6 million, pre-money 18. Their share?
- 33%
+ 25%
= 6/24. Always divide by the value *after*.
??
?? Which sentence interests a venture investor most?
- "We will be profitable in a year"
+ "If this works, it changes how a billion people pay"
= Size in case of success is what pays for the failures.
??
?? An employee has 0.1% of a company "worth one billion". Are the options worth a million?
+ Probably clearly less
- Yes
= Preferences come first, further rounds dilute, and there is no buyer.
??`,
      traps: R`Diversification lowers return :: Here it *creates* it. Without many attempts the one success will probably be missing.
A higher valuation is always better for founders :: If the next round is lower, special rights apply, and employees run away.
Post-money is the value of the company :: It is the price of the newest shares times the number of all shares.`,
      try: R`Round 1: 2 million for 25%. Round 2: 10 million, pre-money 30. (a) Post-money of round 1? (b) Share of the founders after both? (c) Value of this share on paper?
++ Solution
1. 8.
2. $0.75\cdot\frac{30}{40}=56.25\%$.
3. 22.5 million.
++`,
      sum: R`1. In venture capital a few successes pay for many failures.
2. So the size of a success counts more than its probability.
3. Pre-money plus investment is post-money, and the share is calculated on the latter.
4. Money comes in stages, and at each stage one can stop.
5. Liquidation preferences decide who gets what if the sale is disappointing.`,
      viz: { pePower: root => W(root, 'Where do the 28 come from?', 'Ten investments of 1 million each', [
        ['Five failures', 'Gone.', 'Five companies', '0', 0],
        ['Three just make it', 'Seven years for nothing.', 'Three companies', '3', 15],
        ['One goes well', 'Five times. Elsewhere this would be a sensation.', 'One company', '5', 25],
        ['One pays for all', 'More than 70% of everything that comes back. If you missed this one, you had a loss.', 'One company', '20', 100]]) }
    },
    buyout: {
      before: R`- Leverage: [capital structure](@corp:structure).
- EBITDA and multiples: [valuation by multiples](@equity:multiples).`,
      ask: R`You buy a flat for **200,000**: 60,000 of your own, 140,000 borrowed. After seven years you sell it for **exactly the same price**. And yet you have **gained 83%**. **How can that be, if nothing has become more valuable?**`,
      steps: R`### Step 1. Somebody else repaid your debt
The tenant paid interest and repayment. The debt fell from 140,000 to 90,000. So $200-90=110$ is left, from 60. That is a **leveraged buyout** in miniature. The tenant is the *cash flow of the company*.

### Step 2. The real thing
A company earns 20 (EBITDA, in millions). Price: 8 times, so **160**. Of this **100** borrowed, **60** own money.
%% After five years
9\cdot26=234 || EBITDA has grown to 26, and somebody pays 9 times.
234-55=179 || Minus the remaining debts: from 100 to 55, repaid out of cash flow.
\frac{179}{60}=2.98 || Three times the money.
2.98^{1/5}-1=24\% || A year.
%%

### Step 3. Three taps
%% Where do the 119 of profit come from?
(26-20)\cdot8=48 || **Growth of earnings**, at the old multiple.
(9-8)\cdot26=26 || **Higher multiple.**
100-55=45 || **Repayment.**
48+26+45=119 || Exactly the profit.
%%
<viz peTaps>

Formerly the third was the largest. Today, with high purchase prices, the first must be. Whoever *plans* with the second is speculating.

### Step 4. And if it goes wrong?
%% A recession in year four
7\cdot15=105 || Earnings of 15, and buyers pay only 7 times.
105-80=25 || Hardly anything could be repaid.
\frac{25}{60}=0.42 || **−58%.** The company as such has lost 34%.
%%
And before that the bank may have taken over, because a condition of the contract was breached.

### Step 5. Which companies are suitable?
Steady sales, little need for investment, strong position, something to improve, assets as security. A manufacturer of bandages, not of chips. The typical debt is 4 to 6 times EBITDA. With 5 times and 9% interest, 45% of EBITDA already goes to the lenders.

### Step 6. Why does management suddenly work differently?
It puts in one or two annual salaries of its own and receives 10 to 15% of the shares if all goes well. It has an owner who telephones every week. And debts create discipline: every quarter money has to be there.

### Step 7. Good or bad?
Studies: productivity rises on average, employment falls slightly in formerly listed companies and rises slightly in family firms, bankruptcies are more frequent with high debts. Neither locusts nor angels. The question for each case is: **which of the three taps is it?**`,
      sym: R`EBITDA | Operating earnings before interest, taxes and depreciation | Rough measure of the cash that a company earns.`,
      check: R`?? A fund plans 25% a year, of which 15 from a higher selling multiple. What do you think?
+ It is betting on the mood of the market
- Good plan
= Growth and repayment can be worked for, a multiple cannot.
??
?? Which company is least suitable for much debt?
- Waste disposal
- Dental supplies
+ Manufacturer of machines for chip factories
= Strong cycle: in a bad year the earnings are missing for the interest.
??
?? Interest rates rise by 3 points, loans are floating, debt 5 × EBITDA. Effect?
+ 15% of EBITDA more goes to interest each year
- Hardly any
= 5 · 3%. This is why 2022 and 2023 became difficult for many.
??`,
      traps: R`The profit of a buyout comes from cost cutting :: Mostly from growth, repayment and price.
Leverage raises returns :: It raises good ones and lowers bad ones.
High returns prove that the manager is good :: With three times leverage in a rising market the exchange would have brought the same.`,
      try: R`Price 7 × 30, debt 120. After four years EBITDA 36, multiple 7, debt 80. (a) Own money? (b) Proceeds? (c) Multiple and return? (d) Which taps?
++ Solution
1. $210-120=90$.
2. $252-80=172$.
3. 1.91; 17.6% a year.
4. Growth 42, repayment 40, multiple 0.
++`,
      sum: R`1. In a buyout the company's own cash flow repays the money with which it was bought.
2. Profit comes from three taps: more earnings, repayment, and a higher multiple.
3. The same leverage turns a moderate fall in value into a heavy loss.
4. Steady companies with little need for investment are suitable.
5. Ownership by management and the pressure of debt change behaviour, for better or worse.`,
      viz: { peTaps: root => W(root, 'From 60 to 179', 'Millions', [
        ['Own money', 'The rest of the 160 came from lenders.', 'Beginning', '60', 34],
        ['Growth of earnings', 'EBITDA from 20 to 26, at the old multiple of 8.', '+ growth', '+48', 27],
        ['Repayment', 'Five years of cash flow: debts from 100 to 55.', '+ repayment', '+45', 25],
        ['Higher multiple', 'Sold at 9 instead of 8. Luck, or because the company has become larger and better.', '+ multiple', '+26', 15],
        ['Together', 'Without the last tap it would have been 153: still 20.6% a year.', 'End', '179', 100]]) }
    },
    exit: {
      before: R`- How profit arises: [buyouts](@pe:buyout).
- Issuing shares: [IPO](@equity:issuance).`,
      ask: R`Two offers for your company. **A**, a fund: **100 million**, in four weeks. **B**, the largest competitor: **115 million**, but the competition authority has to agree, which takes nine months and succeeds in 80% of cases. If not, only about 70 will be paid after all the unrest. **Which one?**`,
      steps: R`### Step 1. Calculate
%% Offer B, honestly
0.8\cdot115+0.2\cdot70=106 || Expected.
\frac{106}{1.2^{0.75}}=92 || Nine months later, at 20% a year, since this is what your money has to earn.
92<100 || **A is better.** The higher number is not always the better offer.
%%
And in addition: B will see all your secrets during the examination. If it goes wrong, your strongest competitor knows everything.

### Step 2. Who can be a buyer?
| Way | Advantage | Disadvantage |
|---|---|---|
| **Trade sale** (competitor, supplier) | often the highest price: [synergies](@corp:restructuring) | secrets, dismissals, authorities |
| **Secondary** (another fund) | quick, speaks the same language | what can *they* still improve? |
| **IPO** (stock exchange) | prestige, high price in good times | only 20 to 40% at once, depends on the weather |
| **Management** | trust | little money |
| **Recapitalisation** | money back at once | not a real exit: the company has new debts |
| **Liquidation** | – | when nothing else remains |

### Step 3. The stock exchange is not an exit but the beginning of one
You sell perhaps 30% at the issue. The rest may not be sold for six months (**lock-up**). Then in packages over two years, each with a discount. If the price falls by 40% in the meantime, 70% of your success goes with it.

<viz peExit>

### Step 4. When?
Sell while the *buyer* still sees growth, not when all has been harvested. Windows for IPOs stay open for months and then close for years. Whoever is prepared can use them. A **dual track** (preparing IPO and sale at the same time) also puts pressure on bidders.

### Step 5. Preparation takes one to two years
Clean accounts. Settle lawsuits. A second level of management (what if the boss leaves?). Less than 20% of sales from the largest customer. All contracts in one data room.
> Each hole that the *buyer* discovers costs more than it would have cost to fill it.
Therefore sellers often have themselves examined first (**vendor due diligence**).

### Step 6. Beyond the price
%% When opinions differ
\text{seller: }120,\quad\text{buyer: }95 || Because they believe in different futures.
95\text{ now}+25\text{ if EBITDA exceeds }15 || **Earn-out**: whoever is right gets the money. The difficulty: who runs the company until then, and how is EBITDA calculated?
%%
And: guarantees, liability, how long the founder has to stay on.

### Step 7. The question before the purchase
"Who will want this in five years, and why will they pay more than I do?" Whoever has no answer should not buy.`,
      check: R`?? A fund sells to another fund, which sells to another fund. What should the third one be able to answer?
+ What it can do that the first two did not
- Nothing, it is routine
= Every sale also costs 3 to 5% in fees, paid by the investors.
??
?? A company borrows 60 and pays it out to the fund. The fund's DPI rises. Is the fund better?
- Yes
+ The money is back sooner, but the company is riskier
= A recapitalisation moves money forward, it does not create any.
??
?? When does an earn-out create quarrels most reliably?
+ If the buyer can influence the result after the purchase
- If the amount is large
= Whoever keeps the books after the purchase can make the profit disappear.
??`,
      traps: R`The highest offer wins :: The best offer is price × probability, minus time.
An IPO is the crowning exit :: It is the most uncertain and the slowest one.
You can sell when you want :: You can sell when somebody wants to buy.`,
      try: R`A: 80 now. B: 95 in 6 months, 85% probability, otherwise 60. Required return 15%. Which?
++ Solution
$0.85\cdot95+0.15\cdot60=89.75$; $/1.15^{0.5}=83.7$. **B**, but only just, and only if one can bear the 60.
++`,
      sum: R`1. Only the sale shows whether an investment was a success.
2. Competitors pay the most, funds are the quickest, and the exchange is the most uncertain.
3. An IPO is the beginning of an exit, since most shares are sold later.
4. Preparation takes one to two years and raises the price more than negotiating does.
5. Compare offers by price, probability and time, not by the largest number.`,
      viz: { peExit: root => G(root, 'What does the seller really have?', 'Share price after the IPO, 100 at issue', { x: [0, 30, 'Months after the IPO'], y: [0, 110, 'Index / per cent'] }, [
        ['Share price (example)', t => 100 - 38 / (1 + Math.exp(-.6 * (t - 9))) + 3 * Math.sin(t), 'The price', 'After the lock-up everybody sells at the same time, and then the mood turns.'],
        ['Shares still held', t => t < 6 ? 70 : t < 12 ? 50 : t < 18 ? 30 : t < 24 ? 12 : 0, 'The remaining shares', '30% at the issue, and then packages every six months. Most of them are sold at the lower price. The success existed on paper.']]) }
    },
    credit: {
      before: R`- Expected loss: [default and loss](@credit:basics).`,
      ask: R`A medium-sized company needs **60 million** within three weeks. Its bank says "perhaps 25, in three months". The bond market does not begin below 300. A fund lends the 60, at **10.5%** instead of 8. **Why does the company agree? And how much of the 10.5 really remains with you, the investor of the fund?**`,
      steps: R`### Step 1. What the company pays for
**Speed** (three weeks), **certainty** (one signature instead of twenty), **discretion**, and somebody to talk to if things get difficult. For a takeover in which others are bidding, this is worth 2 to 3 points.

### Step 2. From 10.5 to 8.4
%% What the investor has in the end
10.5+0.7=11.2 || Interest plus the arrangement fee of 2%, spread over three years.
3\%\cdot45\%=1.35 || Expected loss: 3% defaults a year, 45% lost in each.
1.5 || Fee of the fund.
11.2-1.35-1.5=8.35\% || Per year. Good, but not 11.
%%
And: *best case* 11.2, *worst case* everything. A lender cannot win more than the interest. This **asymmetry** does not forgive mistakes.

### Step 3. The early warning system
Loan contracts contain conditions (**covenants**): debt at most 5.5 × EBITDA, interest covered at least 1.5 times.
%% The company: EBITDA 12, debt 60
\frac{60}{12}=5.0,\qquad\frac{12}{6.3}=1.9 || Everything all right.
\frac{0.8\cdot12}{60\cdot12.5\%}=\frac{9.6}{7.5}=1.28 || EBITDA −20% and interest +2 points (the rate floats): **below 1.5.**
%%
Now both sit down at a table, *before* it is too late: the owner puts in new money, or the lender demands more security. In the bond market such conditions have largely disappeared (**covenant-lite**). There one notices it only when the interest fails to arrive.

<viz peCover>

### Step 4. The ladder
| | Interest (example) | In bankruptcy |
|---|---|---|
| Senior secured | 9 to 10% | first, 65 to 80% back |
| Second lien | 12% | second, 30 to 50% |
| Mezzanine | 14%, partly **PIK** | almost nothing |
| Equity | – | nothing |

**Unitranche**: one loan that covers the first two steps, with a mixed rate. **PIK**: the interest is not paid but added to the debt.
%% PIK at 10%
60\cdot1.1^5=96.6 || After five years, without one payment. Convenient, and dangerous: nobody notices that the company cannot pay.
%%

### Step 5. Why it became so large
From 300 to 1,700 billion dollars in 15 years. Banks have had to hold more capital since 2008 and leave this business to others. Almost everything happened in good years.

### Step 6. Warning signs
- The share of PIK is rising: they *cannot* pay in cash.
- Maturities are constantly extended: "2% default rate" then only means that nobody calls it a default.
- Valuations at 98 when similar listed loans are at 88. See [smoothed values](@alts:smooth).
- The fund itself borrows in order to lend.

### Step 7. Three questions for the manager
How many of your loans changed their terms last year? How many pay in kind? What did you *recover* from the last five that failed?`,
      check: R`?? A private loan pays 11%, a listed one of the same quality 9%. What are the 2 points for?
+ Illiquidity, small size, effort, and perhaps a risk you have not seen
- They are a gift
= Always ask which of the four. The last one is the dangerous one.
??
?? The base rate rises by 3 points. What happens to a lender with floating-rate loans?
- Only good things
+ More interest, but also more borrowers who cannot pay it
= Both come from the same cause: interest rate risk turns into credit risk.
??
?? 60 in senior debt; the company is sold for 50 in bankruptcy, costs 5. Recovery?
+ 75%
- 83%
= 45/60. The lawyers are paid first.
??`,
      traps: R`Secured means safe :: Secured means *first in line* for what is left.
Few defaults mean good loans :: Or patient extensions.
Private credit does not fluctuate :: It is not valued every day.`,
      try: R`Loan at 9.5%, fee 3% over 4 years, default 4% a year, recovery 60%, costs 1.25%. (a) Net return? (b) In a recession with 10% defaults and 45% recovery?
++ Solution
1. $9.5+0.75-1.6-1.25=7.4\%$.
2. $10.25-5.5-1.25=3.5\%$.
++`,
      sum: R`1. Private credit fills the gap between banks and the bond market, with speed and flexibility.
2. Of the interest, expected losses and fees have to be deducted.
3. Covenants bring both sides to the table before it is too late.
4. The further down the ladder, the more interest and the less protection.
5. Rising payment in kind, constant extensions and motionless valuations are warning signs.`,
      viz: { peCover: root => G(root, 'How much room is there?', 'EBITDA divided by interest; debt of 60', { x: [6, 14, 'Interest rate, %'], y: [0, 3.5, 'Coverage'], vline: 10.5 }, [
        ['EBITDA 12', r => 1200 / (60 * r), 'Today', 'At 10.5%: 1.9.'],
        ['EBITDA 9.6 (−20%)', r => 960 / (60 * r), 'A weak year', 'At 10.5% still 1.52, just above the limit. At 12.5%: 1.28.'],
        ['Covenant 1.5', () => 1.5, 'The alarm', 'Below this line the lender may intervene. Two moderate misfortunes at the same time are enough to cross it.'],
        ['Not enough for interest', () => 1, 'The abyss', 'Here the company cannot pay any more. The distance between the two lines is the time that covenants gain.']]) }
    },
    assetlend: {
      before: R`- What a lender looks at normally: [private credit](@pe:credit).`,
      ask: R`A wholesaler makes hardly any profit. No bank wants to lend on the basis of its forecast. But it has **2.0 million** in invoices, goods for **1.2 million** and machines for **0.8 million**. **Can it borrow, and how much?**`,
      steps: R`### Step 1. A different question
Not "how will your business do?" but "**if you do not pay: what can I sell, and what will it bring?**"

### Step 2. The borrowing base
%% What can be lent on what?
2{,}000-300=1{,}700 || Invoices, without those that have been overdue for more than 90 days.
1{,}700\cdot85\%=1{,}445 || Good customers will pay, but a few will not.
1{,}200\cdot60\%=720 || Goods, valued at what a *clearance sale* would bring.
800\cdot75\%=600 || Machines, at auction value.
1{,}445+720+600=2{,}765 || Thousand. **This is what it can borrow**, without a forecast.
%%

### Step 3. The clever part: the loan shrinks by itself
It is recalculated every month. If sales fall by 30%, there are fewer invoices.
%% Six months later
1{,}700\to1{,}190:\quad1{,}012+720+600=2{,}332 || The company has to repay 433, automatically.
%%
For the lender: comfortable. For the borrower: exactly when things go badly, money becomes scarce. **The protection of one is the pain of the other.**

<viz peBase>

### Step 4. The same idea with other things
| Security | Why does it work? | Special danger |
|---|---|---|
| **Aircraft** | can be flown out of the country | two crises at the same time: 2020 |
| **Royalties** of a medicine | cash flow independent of the economy | a better medicine |
| **10,000 consumer loans** | losses are predictable | everyone becomes unemployed at once |
| **Lawsuits** | independent of everything | total loss, long duration |
| **Fund shares** (NAV loan) | diversified companies | the value is an estimate |

### Step 5. Structure as protection
Lend less than it is worth (**overcollateralisation**). Someone else bears the first losses. The money goes to an account that the *lender* controls. If the figures get worse, all receipts are used for repayment (**early amortisation**). These are the same ideas as in [securitisation](@secur:process).

### Step 6. What you need to know here
A lawyer and an appraiser rather than an analyst. Four questions:
1. Does it **belong** to the borrower?
2. Has it been **registered**, so that it holds in bankruptcy?
3. Has it been **pledged twice**?
4. Does it **exist**?

The fourth sounds silly. In some of the largest frauds in this business invoices were invented, or the same metal in a warehouse was pledged to several banks. **Whoever lends against things must go and count them.**

### Step 7. What does it bring?
Usually 2 to 4 points more than similar bonds, short maturities, and low losses *if one does the work*. The return is a wage, not a gift.`,
      check: R`?? On which security would you lend the highest percentage?
- Fashion from last season
+ Invoices to three large supermarkets, due in 30 days
- A special machine for making just one product
= Quick, certain, and somebody else pays.
??
?? The wholesaler's largest customer accounts for 70% of the invoices. What does a careful lender do?
+ Counts only a part of them (concentration limit)
- Is pleased about the simplicity
= If this customer has difficulties, the security disappears.
??
?? A lawsuit fund wins 60% of cases and triples its money in them. Expected?
+ +80%, over several years and with individual total losses
- +200%
= 0.6 · 3 = 1.8. And the money comes only after two to five years.
??`,
      traps: R`Secured by assets means without risk :: Assets have the lowest value on exactly the day on which one needs them.
Book value is security :: What counts is the price in a quick sale.
Paper proves existence :: Only a visit does.`,
      try: R`Invoices 5.0 million, 10% of them old; stock 3.0; advance rates 85% and 55%. (a) Borrowing base? (b) Drawn: 5.0. How far may the invoices fall?
++ Solution
1. $4.5\cdot0.85+1.65=3.825+1.65=5.475$.
2. $5.0-1.65=3.35$; $/0.85=3.94$: good invoices may fall from 4.5 to 3.94, by 12%.
++`,
      sum: R`1. Asset-based lending asks what can be sold if the borrower does not pay.
2. The borrowing base adds up securities, each with its own deduction.
3. It is recalculated constantly, so the loan shrinks together with the business.
4. The same idea works with aircraft, royalties, consumer loans and lawsuits.
5. The decisive work is legal and practical: ownership, registration, double pledging, existence.`,
      viz: { peBase: root => W(root, 'How much can be borrowed?', 'Thousand', [
        ['On paper', 'Invoices 2,000, goods 1,200, machines 800.', 'Book value', '4,000', 100],
        ['Good invoices', '300 are too old. 85% of the rest.', '+ invoices', '1,445', 36],
        ['Goods', '60% of the value: a clearance sale is not a shop window.', '+ goods', '720', 18],
        ['Machines', '75% of auction value.', '+ machines', '600', 15],
        ['Borrowing base', '69% of book value. The other 31% are the lender’s sleep.', 'Together', '2,765', 69]]) }
    },
    distressed: {
      before: R`- Order of payment: [private credit](@pe:credit).`,
      ask: R`A company is worth **300**. It owes **200** to a bank with security and **250** to bondholders without. It cannot pay. The unsecured bonds are traded at **28** per 100. **Who gets what? And how does one buy a whole company for 70, although it is worth 300?**`,
      sym: R`p | Probability of bankruptcy | After the alarm of the model.`,
      steps: R`### Step 1. What is sick: the business or the balance sheet?
A good product, satisfied customers and too many debts: this company needs different owners, not a funeral (**restructuring**). A manufacturer of typewriters: no debt relief will help (**liquidation**). Everything else depends on this distinction.

### Step 2. Pour the value from top to bottom
%% The waterfall
300-200=100 || First the secured bank: gets everything.
\frac{100}{250}=40\% || Then the unsecured ones: 40 of every 100.
0 || Shareholders: nothing.
%%
The value runs out with the bondholders. This class is called the **fulcrum security**. It cannot be paid in money, so it usually receives the *shares* of the new company.

### Step 3. The back door
%% You buy all the bonds at 28
0.28\cdot250=70 || This is what you pay.
100 || After the restructuring your shares are worth this: 300 minus the 200 of bank debt.
\left(\frac{100}{70}\right)^{1/1.5}-1=27\% || A year, if it takes 18 months.
%%
You have bought the owners' seat through the debts.

<viz peFulcrum>

### Step 4. Everything depends on the value
| Value of the company | Bonds get | Your 70 become |
|---|---|---|
| 240 | 16% | 40: **−43%** |
| **300** | 40% | 100: +43% |
| 360 | 64% | 160: +129% |

20% less value, and more than half of your money's worth has gone. Whoever invests here must be able to *value a company* and read contracts. And know the time: lawyers cost 3 to 5% of the value, each year.

### Step 5. Why do they not simply agree?
100 creditors are to waive half. If 95 agree, the company survives, and the remaining five are paid *in full*. So everyone wants to be one of the five (**holdout problem**). That is why the law needs coercion:
- **Automatic stay**: all lawsuits stop.
- **DIP financing**: whoever lends *now* gets paid first. Otherwise nobody would do it.
- **Cramdown**: if enough agree, it binds the others.

### Step 6. The corridor before that
Margins fall → suppliers are paid late → the credit line is drawn completely "as a precaution" → the auditor changes → the finance director leaves. Usually 12 to 24 months.

A model such as Altman's **Z-score** looks at this in numbers. It recognises 85% of cases a year ahead. Excellent? If 2% fail and it also gives a false alarm for 10% of healthy ones:
%% After an alarm
p=\frac{2\%\cdot85\%}{2\%\cdot85\%+98\%\cdot10\%}=15\% || Only one alarm in seven is genuine. A filter, not a verdict.
%%

### Step 7. In practice
Shareholders often receive a few per cent, although they are owed nothing, so that they do not delay everything. The strict order is the starting point for negotiation, not its result.`,
      check: R`?? Value 180, secured 200, unsecured 100. Which is the fulcrum security?
+ The secured loan
- The unsecured bonds
= The value already runs out there. The unsecured get nothing.
??
?? Why does a pension fund sell the bond at 28 although it could be worth 40?
- Out of ignorance
+ Its rules forbid it to hold defaulted bonds
= Forced sellers are the source of return.
??
?? What does new money receive in insolvency proceedings?
+ Priority over old debts
- The last place
= Otherwise the company would be closed the following day, and all would lose more.
??`,
      traps: R`Bankruptcy is the end of the company :: Often it is only the end of the old shareholders.
Cheap bonds are a bargain :: 28 can become 0. Only the value of the company decides.
The strict order always applies :: Whoever can delay gets something as well.`,
      try: R`Value 500, secured 350, unsecured 300, price of the latter 42. (a) Recovery? (b) Profit after two years? (c) From what value on do shareholders get anything?
++ Solution
1. $150/300=50\%$.
2. $(50/42)^{1/2}-1=9.1\%$ a year.
3. Above 650.
++`,
      sum: R`1. First ask whether the business is sick or only the balance sheet.
2. The value flows from top to bottom, and the class where it runs out becomes the new owner.
3. Whoever buys this class cheaply buys the company through the back door.
4. A small error in the valuation of the company has a large effect on this class.
5. Insolvency law exists because voluntary agreement fails when each creditor waits for the others.`,
      viz: { peFulcrum: root => G(root, 'Who gets what?', 'Payment depending on the value of the company', { x: [0, 600, 'Value of the company'], y: [0, 270, 'Amount'], vline: 300 }, [
        ['Secured: 200', v => Math.min(v, 200), 'The bank', 'Complete from 200 on.'],
        ['Unsecured: 250', v => Math.min(250, Math.max(0, v - 200)), 'The bondholders', 'Between 200 and 450 every additional unit of value belongs to them alone. They are the real owners now.'],
        ['Shareholders', v => Math.max(0, v - 450), 'The shareholders', 'Only above 450. At 300 they are far away from it, but they still have a vote and patience.'],
        ['Price of all bonds', () => 70, 'What you pay', 'At a value above 270 you gain, below it you lose.']]) }
    },
    digital: {
      before: R`- Volatility and correlation: [portfolio theory](@port:mpt) (for Step 6).`,
      ask: R`If I give you a coin, I no longer have it. If I send you a photo, we *both* have it. **How can there be digital money without a bank that keeps the books?** And: if you put **5%** of your wealth into it, how much of your *risk* is that? Not 5%.`,
      sym: R`q | Share of the attacker | Part of all computing power that belongs to the forger.
w | Share in the portfolio | Percentage invested in Bitcoin.`,
      steps: R`### Step 1. Everybody keeps the books
Instead of one bank with one ledger: thousands of computers, each with the *entire* ledger. If I want to spend my coin twice, everyone sees it. Remaining question: what if two ledgers contradict each other?

### Step 2. Fingerprints
A **hash** is a fingerprint: from any text comes a fixed series of characters. Change one letter, and it becomes completely different. It cannot be calculated backwards. Each page (**block**) contains the fingerprint of the previous one. Whoever changes an old page changes its fingerprint, so the next page no longer matches, and the one after that. **They must rewrite all of them.** This is the *chain*.

### Step 3. Who may write the next page?
| | Proof of work | Proof of stake |
|---|---|---|
| Who? | whoever solves a strenuous riddle first | a person drawn by lot who has deposited money |
| Cheating costs | electricity | the deposit |
| Drawback | energy | the rich have more influence |

The valid ledger is the one in which the most work has been put.
%% Can a forger catch up?
\left(\frac{q}{1-q}\right)^6 || The forger is six pages behind and has the share q of all computing power.
q=10\%:\;0.0002\%\qquad q=30\%:\;0.6\% || Hopeless.
q\geq50\%:\;100\% || **51% attack.** That is why small chains are not safe.
%%

### Step 4. What is traded there?
- **Bitcoin**: at most 21 million, no issuer. Meant as digital gold.
- **Platforms** (Ethereum): a computer that belongs to nobody and runs programs (**smart contracts**). Its coin pays for the computation.
- **Stablecoins**: promise one dollar. As good as the reserves behind them. One without reserves (Terra) fell from 1 to almost 0 within days in 2022.
- **Tokens**: a vote, a right, a picture. Often nothing.

### Step 5. What is it worth?
Honestly: nobody knows. No cash flows, so no present value. One can look at use, compare with gold, or say frankly: it is worth what the next person pays. Several times it has fallen by 75%.

### Step 6. A little of it is a lot
A portfolio with 10% fluctuation, Bitcoin with 70%, correlation 0.3.
%% Share of the total risk
w=2\%:\;10.0\to10.3 || 6% of the risk.
w=5\%:\;10.0\to11.1 || **18% of the risk.**
w=10\%:\;10.0\to13.0 || 40% of the risk.
%%

<viz peCoin>

So decide on the basis of *loss*: with 2%, a fall of 75% costs 1.5% of your wealth. If that is bearable, fine.

### Step 7. How does one hold it?
**Yourself** (lose the key, lose the money: millions of coins are gone for ever). **On a trading platform** (FTX, 2022: customers' money was gone). **Through a fund** or a regulated custodian (fees, but familiar rules). The technology has hardly ever been broken. The people around it have.`,
      check: R`?? What does a blockchain protect against?
+ Changing old entries unnoticed
- Losing one's key
- Sending money to a fraudster
= It guarantees the ledger, not wisdom.
??
?? A stablecoin pays 20% interest. What do you conclude?
+ Somebody bears a risk that is not on the first page
- An efficient system
= See Terra. A dollar does not earn 20%.
??
?? You put 5% in crypto, and it rises fourfold. What should you do?
- Enjoy it
+ Notice that it is now 17% of the portfolio and more than half of the risk
= Without rebalancing the decision has made itself.
??`,
      traps: R`Limited quantity means value :: My drawings are limited too.
Bitcoin protects against inflation and crises :: In 2022, with the highest inflation for forty years, it lost 65%.
Anonymous :: Every transaction is public for ever. Whoever knows the address knows everything.`,
      try: R`Portfolio 10% fluctuation, coin 60%, correlation 0.2, share 4%. (a) Total fluctuation? (b) Loss in the case of −80%?
++ Solution
1. $\sqrt{9.6^2+2.4^2+2\cdot0.2\cdot9.6\cdot2.4}=10.4\%$.
2. 3.2% of the wealth.
++`,
      sum: R`1. A blockchain replaces the bank's ledger with thousands of identical ledgers.
2. Fingerprints chain the pages together, so old entries cannot be changed unnoticed.
3. The right to write costs electricity or a deposit, and this makes cheating unprofitable.
4. Without cash flows there is no agreed way of valuing most coins.
5. Because of the large fluctuation, a small share of the money is a large share of the risk.`,
      viz: { peCoin: root => { const v = w => (100 * (1 - w)) * (1 - w) + 4900 * w * w + 420 * w * (1 - w); G(root, 'A little is a lot', 'Portfolio with 10% fluctuation, coin with 70%, correlation 0.3', { x: [0, 20, 'Share of money in the coin, %'], y: [0, 80, 'Share of risk, %'], vline: 5 }, [
        ['Share of money', x => x, 'The money', 'As such a harmless line.'],
        ['Share of risk', x => { const w = x / 100; return 100 * (4900 * w * w + 210 * w * (1 - w)) / v(w); }, 'The risk', '5% of the money is 18% of the risk. From about 13% on, half of all fluctuation comes from the coin.']]); } }
    },
    defi: {
      before: R`- Blockchain and smart contracts: [digital assets](@pe:digital).`,
      ask: R`A currency exchange without staff. In a glass cabinet there are **100 apples** and **200 pears**. A notice says: "**The product of the two numbers must always be 20,000.**" You take 10 apples. **How many pears do you have to put in? And why does the owner of the cabinet lose when apples become dearer?**`,
      sym: R`x | Price ratio | New price divided by the old one.`,
      steps: R`### Step 1. The rule sets the price
%% You take 10 apples
100\cdot200=20{,}000 || The rule.
\frac{20{,}000}{90}=222.2 || So many pears have to be inside afterwards.
22.2 || Pears for 10 apples: 2.22 each, although the "price" was 2.
%%
The next 10 cost 27.8, the next 35.7. The more you take, the dearer it gets. Nobody has to fix a price. This is an **automated market maker**, the cleverest idea of **decentralised finance** (DeFi).

### Step 2. Whoever fills the cabinet
You contributed the 100 apples and 200 pears (worth 400 pears) and receive 0.3% of each exchange. Then apples double in price elsewhere, from 2 to 4 pears. Traders take the cheap apples out until the price is right here too.
%% What is left?
\sqrt{\frac{20{,}000}{4}}=70.7 || Apples.
\sqrt{20{,}000\cdot4}=282.8 || Pears. Price 282.8/70.7 = 4. ✓
70.7\cdot4+282.8=565.7 || Value in pears.
100\cdot4+200=600 || And if you had simply kept them at home.
\frac{565.7}{600}-1=-5.7\% || **Impermanent loss.**
%%
The rule makes you always sell *what is rising* and buy *what is falling*. In general:
%% For any change in price
\frac{2\sqrt{x}}{1+x}-1 || x: new price divided by old.
x=2:\;-5.7\%\qquad x=4:\;-20\% || And downwards the same: x = 0.5 gives −5.7%.
%%

<viz peLoss>

So it pays only if the fees are larger. With 0.3% per exchange and a lively trade: often. With two wild coins: often not.

### Step 3. Lending without a banker
Deposit coins worth 150, borrow 100. If the deposit falls below 125, the program sells it. *No reminder, no judge, within seconds.* At what fall? $1-125/150=16.7\%$. That can happen in an afternoon. And if it happens to many at the same time, the forced sales drive the price down further.

### Step 4. What takes the place of trust?
The program code. "Code is law" is a promise and a threat. If there is an error in it, the money is gone, in accordance with the rules, so to speak. Billions have disappeared in this way. In addition there is the **oracle problem**: how does a program know the price of gold? Somebody tells it, and that somebody can be deceived.

### Step 5. Where do 20% come from?
Always ask this question.
| Source | Judgement |
|---|---|
| Fees from real users | fine |
| Traders who pay for leverage (**basis trade**) | fine, until they stop |
| Newly printed coins of the project | a discount that you pay for yourself |
| "The algorithm" | run |

> If you do not know where the yield comes from, **you are the yield**.

### Step 6. The sober brother: tokenisation
*Real* things (government bonds, fund shares, houses) are recorded as digital tokens. Divisible, transferable in seconds, goods and payment at the same moment. The limit is not technical but legal: a token for a house is worth only as much as a court's willingness to recognise it. In 2025 tokenised money market funds already amounted to billions, tokenised houses to hardly anything.`,
      check: R`?? Cabinet with 50 apples and 50 pears. You want 10 apples. How many pears?
- 10
+ 12.5
= 2,500/40 = 62.5. The cabinet is small, so you pay much more than the price of 1.
??
?? Price triples. Impermanent loss?
+ 2·√3/4 − 1 = −13.4%
- 0
= It is measured against simply holding, not against the beginning.
??
?? What is the main obstacle for a tokenised house?
- Computing speed
+ That the land register, not the token, decides who owns it
= Technology can represent rights but not create them.
??`,
      traps: R`Impermanent loss disappears again :: Only if the price returns. Otherwise it is permanent.
Decentralised means without middlemen :: There are programmers, suppliers of prices, and holders of votes.
Overcollateralised loans are safe :: For the lender, as long as the sale is quicker than the fall.`,
      try: R`Cabinet 1,000 A and 1,000 B, product 1,000,000. (a) Price for 100 A? (b) A rises 1.5-fold. Loss compared with holding?
++ Solution
1. $1{,}000{,}000/900-1{,}000=111.1$ B.
2. $2\sqrt{1.5}/2.5-1=-2.0\%$.
++`,
      sum: R`1. An automated market maker sets prices with a rule: the product of the two quantities remains the same.
2. Large exchanges in small pools are expensive.
3. Whoever provides the goods automatically sells what rises, and this loss must be covered by fees.
4. Loans are liquidated by programs within seconds, which works until everyone is affected at once.
5. Ask of every yield where it comes from, and of every token which court recognises it.`,
      viz: { peLoss: root => G(root, 'Cabinet or cupboard?', 'Value in pears, 400 at the beginning', { x: [0, 8, 'Price of an apple in pears'], y: [0, 1000, 'Value'], vline: 2 }, [
        ['Kept in the cupboard', p => 100 * p + 200, 'Holding', '100 apples and 200 pears, untouched.'],
        ['In the cabinet', p => 2 * Math.sqrt(20000 * p), 'In the cabinet', 'It touches the line at the price of 2 and lies below it everywhere else, upwards and downwards. The distance is the loss.'],
        ['In the cabinet with fees of 8%', p => 2 * Math.sqrt(20000 * p) * 1.08, 'With fees', 'In a quiet zone around the old price one is ahead. Outside it one would have done better with the cupboard.']]) }
    },
    special: {
      before: R`- Selling options: [strategies](@options:strategies) (helpful).`,
      ask: R`A bond that is not repaid if a **hurricane** hits Florida. A contract that pays if the **stock exchange fluctuates**. A certificate with "**8% interest, unless the worst of three shares falls by 40%**". **What do the three have in common? And which would you buy?**`,
      steps: R`### Step 1. Three questions for all three
In each case you take over a risk that *somebody else wants to get rid of*. So:
1. **Whose** risk is it, and why do they pay?
2. **How often** does it occur?
3. Am I paid **enough**, and does it hit me on a day when I am already losing elsewhere?

### Step 2. The hurricane
An insurer in Miami would be bankrupt after the storm of the century. It pays 12% interest (5% of which is the normal rate). Probability 3% a year, then everything is gone.
%% Is it worthwhile?
0.97\cdot12-0.03\cdot100=8.6\% || Expected.
8.6-5.0=+3.6\% || Paid for bearing the risk.
0.97^{10}=74\% || Probability that nothing happens for ten years. **That proves nothing.**
%%
Question 3 is the attraction: the storm does not know that there is a recession. The weak point: 3% comes from the past, and the climate is changing. Similar: buying life insurance policies from old people (the risk: they live longer).

### Step 3. Fluctuation itself
The market expects 20% (implied), 16% then occurs. A **variance swap** pays the difference of the squares.
%% Selling insurance
\frac{20^2-16^2}{2\cdot20}=+3.6 || In a normal period, per unit.
\frac{20^2-60^2}{2\cdot20}=-80 || In March 2020, with 60%.
\frac{80}{3.6}=22 || The profits of 22 good periods, gone in one.
%%
On average one earns something, because people like to buy protection. But question 3 has a bad answer: it hits you on *exactly* the day on which everything else falls too.

<viz peVar>

### Step 4. Dissect the certificate
Suppose the probability that one of three shares falls by 40% in the year is 9%, and then you lose 50% on average.
%% What is behind the 8%?
0.91\cdot8+0.09\cdot(8-50)=3.5\% || Expected.
4.0\% || And the savings account pays.
%%
You sell insurance for *less* than it is worth. Where is the rest? In the margin of the bank, usually 2 to 5% and nowhere to be seen. "The worst of three" sounds like diversification and is the opposite: three chances of something going wrong.
> The more complicated the condition, the larger the margin. This is the **complexity premium**, and the seller receives it.

### Step 5. The verdict
| | Whose risk? | Paid enough? | On a bad day? |
|---|---|---|---|
| Hurricane | insurer's, real need | yes, probably | no ✓ |
| Volatility | everyone who is afraid | a little | **yes** ✗ |
| Certificate | nobody's, invented | **no** ✗ | yes ✗ |

### Step 6. An investment across the border
%% From 9 to 5
9.0-1.0-2.0-1.0=5.0\% || Withholding tax, currency hedging, administration.
%%
And: may the money leave the country? Which court decides? An investment that is excellent for a local may be poor for you.`,
      check: R`?? A cat bond has paid 12% for eight years without a loss. What do you know about its risk?
- That it is small
+ Almost nothing
= With 3% a year, eight quiet years are the normal case (78%). So are they with 5%.
??
?? "95% capital protection and half of the increase of the index". How do you judge it?
+ Price a bond and an option individually and compare
- By the good name of the bank
= Whatever is missing between the parts and the price is the margin.
??
?? Which of these brings the most diversification for a share investor?
+ Insurance against earthquakes
- Selling volatility
- High-yield bonds
= Earthquakes do not read the stock market report.
??`,
      traps: R`A high coupon is a high return :: It is the maximum. The expected return is lower.
Many good years mean a good strategy :: With insurance the good years are part of the bad one.
Complicated products are for professionals and therefore better :: Professionals usually sell them.`,
      try: R`Cat bond: coupon 10%, normal rate 4%, probability 2.5%, loss 80%. (a) Expected return? (b) Excess? (c) Probability of 5 quiet years?
++ Solution
1. $0.975\cdot10+0.025\cdot(10-80)=8.0\%$.
2. +4.0%.
3. 88%.
++`,
      sum: R`1. Such investments pay for taking over a risk that somebody else wants to get rid of.
2. Ask whose risk it is, how often it occurs, and whether it hits on an already bad day.
3. Natural disasters are independent of the economy, which makes them valuable for diversification.
4. Selling volatility brings many small gains and rare large losses, at the worst moment.
5. Dissect complicated products into parts, because the hidden margin grows with complexity.`,
      viz: { peVar: root => G(root, 'Selling fluctuation', 'Result per unit, sold at 20%', { x: [5, 65, 'Fluctuation that then occurs, %'], y: [-95, 15, 'Result'], vline: 20 }, [
        ['Variance swap', s => (400 - s * s) / 40, 'Variance swap', 'To the left at most +10. To the right a curve that becomes ever steeper: at 60 it is −80.'],
        ['Volatility swap', s => 20 - s, 'Volatility swap', 'A straight line. In a crash the loss is half as large. The square makes the difference.']]) }
    },
  });
})();
