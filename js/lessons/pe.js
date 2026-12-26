/* Vezetett leckék a magántőke, a magánhitel és a digitális eszközök moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('pe', {
    basics: {
      before: R`- Nothing. This is a starting point. Helpful: [what alternative investments are](@alts:overview).`,
      ask: R`A dairy with 80 employees has belonged to one family for forty years. The children do not want it. For the stock exchange it is too small, and a bank lends but does not buy. **Who takes over, invests in new machines, and sells it for more in five years? And why should they be able to do what the family could not?**`,
      like: R`**The foster family for companies.** A tired dairy arrives with ten thousand distant relatives (shareholders), each of whom sends a card at Christmas. Nobody checks the homework. Now it moves in with a strict foster family: *three people sitting at the kitchen table every evening*, with a plan, their own money at stake, and a date on the calendar on which the child has to stand on its own feet. **Closeness and a deadline**: that is the whole idea.

For the investors the arrangement feels like this:

<viz baFoster>`,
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
      map: R`| In the family | Private equity | Our number |
|---|---|---|
| Parents at the kitchen table | $GP$, the manager | 1 to 3% of their own money |
| Relatives who pay and may not interfere | $LP$, the investors | pay when called |
| Promise to pay when the telephone rings | commitment | 100 |
| Moving in | investment period | years 1 to 5 |
| Moving out | exit | years 5 to 10 |

**The gym with a contract.** Some join because of the machines. What really helps is that they have paid for ten years and somebody notices if they do not come. With a listed share you can run away at the first pain. Here you cannot, and *for many this is not a disadvantage*.

> Where the picture stops being true: a foster family does not sell the child to the highest bidder. And not all of them are strict and loving. Some only take out a loan in the child's name.`,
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
      viz: { baFoster: root => (() => { const c = [25, 20, 20, 15, 10, 0, 0, 0, 0, 0], d = [0, 0, 5, 10, 20, 30, 35, 35, 25, 20]; Z.bars(root, { title: 'Ten years at the kitchen table', note: 'You have promised 100. Millions paid in and returned, year by year.', signed: true, max: 100, sliders: [['t', 'Year', 1, 10, 1, 4, f(0)]], buttons: [['Let ten years pass', (s, show, go) => { s.t.value = 1; show(); go({ t: 10 }, 3000); }]],
        rows: v => { const t = Math.round(v.t), s = a => a.slice(0, t).reduce((x, y) => x + y, 0), n = s(d) - s(c); return [['Paid in so far', -s(c), f(0)(-s(c)), C.hot], ['Returned so far', s(d), f(0)(s(d)), C.water], ['Your purse', n, sg(0)(n), n < 0 ? C.bad : C.ok]]; },
        out: v => { const t = Math.round(v.t); return `<span>${t <= 3 ? 'Investment period: the telephone rings, and you have ten days to pay.' : t <= 5 ? 'The deepest point of the J-curve. Many get cold feet here.' : t <= 7 ? 'The first children leave home and send money.' : 'Now one can see whether it was a good family.'}</span>`; } }); })(), peLife: root => G(root, 'Ten years of a fund', 'Schematic, per 100 promised', { x: [0, 12, 'Year'], y: [0, 170, 'Total so far'] }, [
        ['Paid in', t => 95 * (1 - Math.exp(-((t / 3.1) ** 1.6))), 'Money goes in', 'Mainly in the first five years.'],
        ['Paid out', t => 165 / (1 + Math.exp(-.95 * (t - 7.2))), 'Money comes back', 'From year four or five on. In year seven or so everything paid in has been returned. After that comes the profit.']]) }
    },
    venture: {
      before: R`- Kinds of private equity: [basics](@pe:basics).`,
      ask: R`An investor puts one million into each of **ten** young companies. **Five** fail completely, **three** just return the money. A terrible balance? The average return is **16% a year**. **How is this possible, and why does this investor reject a business that would double with certainty?**`,
      like: R`**The turtle on the beach.** A turtle lays a hundred eggs. Most of the little ones do not even reach the water. Is the turtle a bad mother? She has simply understood how things are here: **it is enough if a single one lives for eighty years.** She does not ask of an egg "how certain is it that you will hatch?" but "how large can you become?"

Set what becomes of the ten eggs:

<viz veTurt>`,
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
      map: R`| On the beach | Venture capital | Our number |
|---|---|---|
| Eggs | companies | 10 |
| Those that do not reach the water | total losses | 5 |
| The one that lives for eighty years | the best investment | 20 times |
| All together | multiple | $\frac{28}{10}=2.8$ |
| Per year | IRR | 15.8% |

**The pizza that grows.** You own the whole pizza, but it is a small one. An investor brings dough for a slice of 20%. Now you own only four fifths, *of a larger pizza*. Post-money is the pizza after the dough has been added, pre-money the pizza before. Whoever counts only the percentage goes home hungry in the end, and whoever holds on to 100% of a biscuit does too.

> Where the picture stops being true: the turtle does not help any egg. A good investor makes telephone calls, finds staff, and leaves the hopeless cases in time.`,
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
      viz: { veTurt: root => (() => { const S = v => { const f0 = Math.round(v.f), o = 10 - f0 - 2; return { f0, o, tot: Math.max(0, o) * 1 + 5 + v.b }; }; Z.bars(root, { title: 'What becomes of ten companies?', note: 'One million into each. After seven years.', max: 60, sliders: [['f', 'Total failures', 0, 8, 1, 5, f(0)], ['b', 'The best one returns', 0, 50, 1, 20, v => f(0)(v) + ' times']],
        rows: v => { const s = S(v); return [[`${s.f0} fail`, 0, '0', C.bad], [`${s.o} return the money`, s.o, f(0)(s.o), C.soft], ['1 does well', 5, '5', C.water], ['1 is the turtle that lives', v.b, f(0)(v.b), C.ok]]; },
        out: v => { const s = S(v), r = (s.tot / 10) ** (1 / 7) - 1; return `<span>From 10 come <b>${f(0)(s.tot)}</b>: ${sg(1)(100 * r)}% a year. Without the best one: ${f(0)(s.tot - v.b)}. ${v.b >= 20 ? 'Add one more failure: hardly anything changes. Halve the best one: everything changes.' : ''}</span>`; } }); })(), pePower: root => W(root, 'Where do the 28 come from?', 'Ten investments of 1 million each', [
        ['Five failures', 'Gone.', 'Five companies', '0', 0],
        ['Three just make it', 'Seven years for nothing.', 'Three companies', '3', 15],
        ['One goes well', 'Five times. Elsewhere this would be a sensation.', 'One company', '5', 25],
        ['One pays for all', 'More than 70% of everything that comes back. If you missed this one, you had a loss.', 'One company', '20', 100]]) }
    },
    buyout: {
      before: R`- Leverage: [capital structure](@corp:structure).
- EBITDA and multiples: [valuation by multiples](@equity:multiples).`,
      ask: R`You buy a flat for **200,000**: 60,000 of your own, 140,000 borrowed. After seven years you sell it for **exactly the same price**. And yet you have **gained 83%**. **How can that be, if nothing has become more valuable?**`,
      like: R`**Three people push the swing.** After five years the swing is high up: the 60 have become 179. Who pushed? One pushed honestly: the business earns more (*growth*). One simply got up a little every month and paid off debts (*repayment*). And the third is the **wind**: buyers happen to be paying more per euro of earnings this year. The height is the same, whoever pushed. But only the first two will come again next time.

Find out who is pushing:

<viz boSwing>`,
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
      map: R`| On the playground | Buyout | Our number |
|---|---|---|
| Honest pusher | more $EBITDA$ | $(26-20)\cdot8=48$ |
| Wind | higher multiple | $(9-8)\cdot26=26$ |
| A little every month | repayment | $100-55=45$ |
| Height | gain | 119 |
| Lighter child flies higher | little own money | 60 instead of 160 |

**The house with a lodger.** The lodger pays your instalments, and one day the house is yours. Splendid, as long as the lodger pays. If they move out, the bank wants its instalment nevertheless, and does not ask how nice the house is. *The debt disciplines, and it does not forgive.*

> Where the picture stops being true: the lodger does not get worse because you have debts. A company does: whoever has to pay so much to the bank saves on training, repairs and research.`,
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
      viz: { boSwing: root => Z.bars(root, { title: 'Who pushed the swing?', note: 'Bought at 8 × 20 = 160, of which 100 borrowed. After five years.', signed: true, max: 80, sliders: [['e', 'EBITDA', 10, 36, 1, 26, f(0)], ['m', 'Sold at … times', 5, 12, .5, 9, f(1)], ['d', 'Remaining debt', 20, 110, 5, 55, f(0)]],
        rows: v => { const a = (v.e - 20) * 8, b = (v.m - 8) * v.e, c = 100 - v.d, q = x => x < 0 ? C.bad : C.ok; return [['Growth: the honest pusher', a, sg(0)(a), q(a)], ['Higher multiple: the wind', b, sg(0)(b), b < 0 ? C.bad : C.hot], ['Repayment: a little every month', c, sg(0)(c), c < 0 ? C.bad : C.water]]; },
        out: v => { const E = v.e * v.m - v.d, r = E > 0 ? (E / 60) ** .2 - 1 : -1; return `<span>60 have become <b>${f(0)(Math.max(0, E))}</b>${E <= 0 ? ': the bank takes over.' : `, ${f(1)(E / 60)} times, ${sg(0)(100 * r)}% a year.`}</span>`; } }), peTaps: root => W(root, 'From 60 to 179', 'Millions', [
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
      like: R`**The bird in the hand.** Two men want your bicycle. One puts 100 on the table and rides off. The other offers 115, but he must first ask his wife, and she will answer in nine months. In four of five cases she agrees. If not, the bicycle has been standing in the rain, and everyone in the village knows that somebody did not want it: 70.

115 is therefore not 115. Translate the promise into money on the table:

<viz exBird>`,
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
      map: R`| With the bicycle | Exit | Our number |
|---|---|---|
| Money on the table | fund that pays at once | 100 |
| The wife has to agree | competition authority | 80% |
| Bicycle that stood in the rain | failed sale | 70 |
| Perhaps | expected value | $0.8\cdot115+0.2\cdot70=106$ |
| Nine months of waiting | discounting | $\frac{106}{1.2^{0.75}}=92$ |

**Moving out after the party.** An IPO is a splendid party: music, photographers, champagne. The next morning 70% of your furniture is still in the flat, and the landlord does not let you move out for six months. The party was not the move.

> Where the picture stops being true: the buyer of a bicycle has no secrets to steal. Your strongest competitor has read all your customer lists during the nine months, whatever the end.`,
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
      viz: { exBird: root => (() => { const X = v => v.p / 100 * v.b + (1 - v.p / 100) * 70, Y = v => X(v) / (1 + v.r / 100) ** (v.m / 12); Z.bars(root, { title: 'What is the promise worth today?', note: 'Offer A: 100, now. Offer B: more, later, perhaps. If it fails, 70 remain.', max: 145, sliders: [['b', 'Offer B', 100, 140, 1, 115, f(0)], ['p', 'It succeeds in', 40, 100, 5, 80, v => f(0)(v) + '%'], ['m', 'Waiting', 0, 18, 1, 9, v => f(0)(v) + ' months'], ['r', 'Your money has to earn', 0, 30, 1, 20, v => f(0)(v) + '%']],
        rows: v => [['On the paper', v.b, f(0)(v.b), C.soft], ['Including the wife who says no', X(v), f(0)(X(v)), C.hot], ['And including the wait', Y(v), f(1)(Y(v)), C.water], ['Bird in the hand', 100, '100', C.ok]],
        out: v => `<span>${Y(v) > 100 ? '<b>Wait for B.</b>' : '<b>Take A.</b>'} The higher number loses ${f(0)(v.b - Y(v))} on the way to your table.</span>` }); })(), peExit: root => G(root, 'What does the seller really have?', 'Share price after the IPO, 100 at issue', { x: [0, 30, 'Months after the IPO'], y: [0, 110, 'Index / per cent'] }, [
        ['Share price (example)', t => 100 - 38 / (1 + Math.exp(-.6 * (t - 9))) + 3 * Math.sin(t), 'The price', 'After the lock-up everybody sells at the same time, and then the mood turns.'],
        ['Shares still held', t => t < 6 ? 70 : t < 12 ? 50 : t < 18 ? 30 : t < 24 ? 12 : 0, 'The remaining shares', '30% at the issue, and then packages every six months. Most of them are sold at the lower price. The success existed on paper.']]) }
    },
    credit: {
      before: R`- Expected loss: [default and loss](@credit:basics).`,
      ask: R`A medium-sized company needs **60 million** within three weeks. Its bank says "perhaps 25, in three months". The bond market does not begin below 300. A fund lends the 60, at **10.5%** instead of 8. **Why does the company agree? And how much of the 10.5 really remains with you, the investor of the fund?**`,
      like: R`**The chemist's at night.** An aspirin costs a little more at the night chemist's. Nobody complains, because nobody goes there for the aspirin, they go because it is *two o'clock*. The company does not pay 10.5% for money. Money costs 8. It pays 2.5% for **speed and certainty**.

But not everything the customer pays reaches you. Something drips out at every joint of the pipe:

<viz crPipe>`,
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
      map: R`| At night | Private credit | Our number |
|---|---|---|
| Aspirin by day | bank loan | 8% |
| Night surcharge | speed, certainty | 2 to 3 points |
| Customers who do not pay | expected loss | $3\%\cdot45\%=1.35$ |
| Wages of the night chemist | fee | 1.5 |
| In the till in the morning | net | 8.35% |

**The oil lamp on the dashboard.** The engine is still running. But a red light comes on, and you *must* go to the garage. Annoying, expensive, and it saves the engine. A covenant is this lamp. "Covenant-lite" means: somebody has taken out the bulb, and you notice the lack of oil by the smell.

> Where the picture stops being true: a chemist sells the aspirin and forgets you. A lender remains tied to the customer for years, and in the worst case suddenly owns the company.`,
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
      viz: { crPipe: root => (() => { const R = v => { const g = v.r + .7, l = v.d * .45; return [g, l, 1.5, g - l - 1.5]; }; Z.bars(root, { title: 'From the customer to you', note: 'In % a year. If a loan fails, 45% of it is lost.', signed: true, max: 14, sliders: [['r', 'Interest', 6, 13, .25, 10.5, v => f(2)(v) + '%'], ['d', 'Loans that fail each year', 0, 20, .5, 3, v => f(1)(v) + '%']],
        rows: v => { const x = R(v); return [['The company pays, with the arrangement fee', x[0], f(2)(x[0]), C.soft], ['Lost in failed loans', -x[1], f(2)(-x[1]), C.bad], ['The fund', -x[2], f(2)(-x[2]), C.hot], ['What reaches you', x[3], f(2)(x[3]), C.water]]; },
        out: v => { const x = R(v); return `<span>${x[3] < 4 ? 'A savings book would have been simpler.' : x[3] < 8 ? 'Still reasonable, but no longer a gift.' : 'A good price for the night shift.'} Everything is gone at a failure rate of ${f(0)((x[0] - 1.5) / .45)}%.</span>`; } }); })(), peCover: root => G(root, 'How much room is there?', 'EBITDA divided by interest; debt of 60', { x: [6, 14, 'Interest rate, %'], y: [0, 3.5, 'Coverage'], vline: 10.5 }, [
        ['EBITDA 12', r => 1200 / (60 * r), 'Today', 'At 10.5%: 1.9.'],
        ['EBITDA 9.6 (−20%)', r => 960 / (60 * r), 'A weak year', 'At 10.5% still 1.52, just above the limit. At 12.5%: 1.28.'],
        ['Covenant 1.5', () => 1.5, 'The alarm', 'Below this line the lender may intervene. Two moderate misfortunes at the same time are enough to cross it.'],
        ['Not enough for interest', () => 1, 'The abyss', 'Here the company cannot pay any more. The distance between the two lines is the time that covenants gain.']]) }
    },
    assetlend: {
      before: R`- What a lender looks at normally: [private credit](@pe:credit).`,
      ask: R`A wholesaler makes hardly any profit. No bank wants to lend on the basis of its forecast. But it has **2.0 million** in invoices, goods for **1.2 million** and machines for **0.8 million**. **Can it borrow, and how much?**`,
      like: R`**The pawnbroker.** You put a watch on the counter. The pawnbroker does not ask what you do for a living, or whether you will be able to redeem it. They only ask: **"If you don't come back: what will I get for it on Saturday?"** The watch cost 1,000, on Saturday it brings 600, so you get 500. The conversation is over after three minutes.

A company puts invoices, goods and machines on the counter:

<viz alPawn>`,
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
      map: R`| At the counter | Borrowing base | Our number |
|---|---|---|
| Watch | invoices, goods, machines | 1,700, 1,200, 800 |
| "What will I get on Saturday?" | value in a forced sale | 85%, 60%, 75% |
| Money on the counter | limit of the loan | 2,765 |
| Watch loses a hand | fewer invoices | 433 to be repaid |

**The dog on a lead that gets shorter.** On a wide meadow the lead is long. At the roadside it is pulled in. For the owner that is safety, for the dog it is just when it wanted to run. A loan that shrinks by itself protects the lender at precisely the moment at which the borrower needs air.

> Where the picture stops being true: the pawnbroker holds the watch in their hand. Invoices can be invented, and goods can be pledged twice. That is why somebody drives out and counts.`,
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
      viz: { alPawn: root => (() => { const X = v => [1700 * v.s / 100 * .85, 1200 * v.g / 100, 800 * .75]; Z.bars(root, { title: 'What does the pawnbroker give?', note: 'Thousands. Sound invoices 1,700 (85% of which is lent), goods 1,200, machines 800 (75%).', max: 1500, sliders: [['s', 'Sales, compared with today', 40, 120, 5, 100, v => f(0)(v) + '%'], ['g', 'Goods in a clearance sale', 20, 90, 5, 60, v => f(0)(v) + '%']],
        rows: v => { const x = X(v); return [['On invoices', x[0], f(0)(x[0]), C.water], ['On goods', x[1], f(0)(x[1]), C.ok], ['On machines', x[2], f(0)(x[2]), C.soft]]; },
        out: v => { const t = X(v).reduce((a, b) => a + b, 0); return `<span>Together <b>${f(0)(t)}</b>. ${t < 2764 ? `Whoever had borrowed 2,765 has to pay back ${f(0)(2765 - t)} now.` : t > 2766 ? 'More than before: growth finances itself.' : 'This is the limit of the loan.'}</span>`; } }); })(), peBase: root => W(root, 'How much can be borrowed?', 'Thousand', [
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
      like: R`**The bathtub that is too small for everyone.** 300 litres of hot water, but the family needs 450. Grandmother goes first, that was agreed long ago, and she gets her full 200. The children share what is left: 100 litres instead of 250. Father, who built the house, stands there with a towel. **Whoever sits at the place where the water runs out decides about the bathroom from now on**, because it is they who care how much warm water there will be tomorrow.

Move the amount of water and look where it runs out:

<viz dsTub>`,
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
      map: R`| In the bathroom | Insolvency | Our number |
|---|---|---|
| Warm water | value of the company | 300 |
| Grandmother first | secured bank | 200 of 200 |
| Children share the rest | unsecured bonds | $\frac{100}{250}=40\%$ |
| Father with a towel | shareholders | 0 |
| Place at which the water runs out | fulcrum security | these bonds, bought at 28 |

**The broken tap and the dry well.** If the tap drips, you call a plumber. If the well is dry, no plumber helps. Too many debts are a broken tap. A product that nobody wants is a dry well. Most money in this business is lost by people who order very good plumbers for dry wells.

> Where the picture stops being true: the water stays warm for as long as people argue about it. A company does not: customers leave, the best people first, and the lawyers bathe along with everyone else.`,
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
      viz: { dsTub: root => (() => { const S = v => { const b = Math.min(v.v, 200), u = Math.min(Math.max(v.v - 200, 0), 250), e = Math.max(v.v - 450, 0); return [b, u, e]; }; Z.bars(root, { title: 'Where does the water run out?', note: 'Bank 200, bondholders 250, then the shareholders. You bought all the bonds.', max: 250, sliders: [['v', 'Value of the company', 100, 600, 5, 300, f(0)], ['p', 'You paid per 100', 5, 95, 1, 28, f(0)]],
        rows: v => { const s = S(v); return [['Bank (200)', s[0], `${f(0)(s[0] / 2)}%`, C.ok], ['Bondholders (250)', s[1], `${f(0)(s[1] / 2.5)}%`, C.water], ['Shareholders', s[2], f(0)(s[2]), C.hot]]; },
        out: v => { const s = S(v), c = 2.5 * v.p; return `<span>Paid ${f(0)(c)}, received ${f(0)(s[1])}: <b style="color:${s[1] < c ? C.bad : C.ok}">${sg(0)(100 * (s[1] / c - 1))}%</b>. ${v.v < 200 ? 'The water runs out at the bank: it becomes the owner.' : v.v < 450 ? 'The bondholders become the owners.' : 'Enough for all, the shareholders keep the house.'}</span>`; } }); })(), peFulcrum: root => G(root, 'Who gets what?', 'Payment depending on the value of the company', { x: [0, 600, 'Value of the company'], y: [0, 270, 'Amount'], vline: 300 }, [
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
      like: R`**The village chronicle that everybody writes.** There is no town hall. Every inhabitant keeps the *same* chronicle at home. On each page the first line is a summary of the page before. If somebody wants to change what they bought last May, they must rewrite May, and June, because it begins with a summary of May, and July … and all this **faster than the rest of the village goes on writing**.

How likely is it that a forger catches up?

<viz diChron>`,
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
      map: R`| In the village | Blockchain | Our number |
|---|---|---|
| Page | block | every few minutes |
| Summary of the previous page | hash | changes completely with one letter |
| Copy in every house | distributed ledger | thousands |
| Share of the forger's pens | $q$ | 30% |
| Six pages behind, each one harder | $\left(\frac{q}{1-q}\right)^6$ | 0.6% |

**The chilli in the soup.** 5% chilli in the soup is not 5% of the taste. A spoonful of something that is five times as hot as everything else decides about the dinner. Ask with every ingredient not how much it *weighs* but how much **taste** it brings.

> Where the picture stops being true: the chronicle proves who bought the coin. It says nothing about whether the coin is worth anything, and whoever loses the key to the house loses everything, without a town hall to complain to.`,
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
      viz: { diChron: root => (() => { const P = v => { const q = v.q / 100; return q >= .5 ? 1 : (q / (1 - q)) ** Math.round(v.n); }; Z.bars(root, { title: 'Can the forger catch up?', note: 'The forger is some pages behind and writes with the chosen share of all pens in the village.', max: 100, sliders: [['q', 'Share of the pens', 5, 60, 1, 30, v => f(0)(v) + '%'], ['n', 'Pages behind', 1, 12, 1, 6, f(0)]],
        rows: v => { const p = 100 * P(v); return [['Pens of the forger', v.q, f(0)(v.q) + '%', C.bad], ['Pens of the village', 100 - v.q, f(0)(100 - v.q) + '%', C.water], ['Chance of catching up', p, p < .01 ? 'under 0.01%' : f(p < 1 ? 2 : 1)(p) + '%', C.hot]]; },
        out: v => `<span>${v.q >= 50 ? '<b>Whoever has half of all pens writes history.</b>' : `Each further page multiplies the chance by ${f(2)(v.q / (100 - v.q))}.`} After one page: ${f(0)(100 * Math.min(1, v.q / (100 - v.q)))}%.</span>` }); })(), peCoin: root => { const v = w => (100 * (1 - w)) * (1 - w) + 4900 * w * w + 420 * w * (1 - w); G(root, 'A little is a lot', 'Portfolio with 10% fluctuation, coin with 70%, correlation 0.3', { x: [0, 20, 'Share of money in the coin, %'], y: [0, 80, 'Share of risk, %'], vline: 5 }, [
        ['Share of money', x => x, 'The money', 'As such a harmless line.'],
        ['Share of risk', x => { const w = x / 100; return 100 * (4900 * w * w + 210 * w * (1 - w)) / v(w); }, 'The risk', '5% of the money is 18% of the risk. From about 13% on, half of all fluctuation comes from the coin.']]); } }
    },
    defi: {
      before: R`- Blockchain and smart contracts: [digital assets](@pe:digital).`,
      ask: R`A currency exchange without staff. In a glass cabinet there are **100 apples** and **200 pears**. A notice says: "**The product of the two numbers must always be 20,000.**" You take 10 apples. **How many pears do you have to put in? And why does the owner of the cabinet lose when apples become dearer?**`,
      sym: R`x | Price ratio | New price divided by the old one.`,
      like: R`**The seesaw made of fruit.** In the glass cabinet apples and pears sit on a strange seesaw: whoever takes something from the one side must put so much on the other that the *product* stays the same. The first apples are easy to take. The more you take, the more stubbornly the seesaw resists. The last apple cannot be had for all the pears in the world. **Nobody fixes a price. The scarcity does it.**

Take apples:

<viz dfFruit>`,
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
      map: R`| In front of the cabinet | Automated market maker | Our number |
|---|---|---|
| Apples and pears | the two currencies | 100 and 200 |
| Rule on the notice | constant product | 20,000 |
| Ten apples taken | trade | 22.2 pears |
| Pears per apple | price | 2, later 2.47 |
| Owner is always left with what nobody wants | impermanent loss | −5.7% if the price doubles |

**The stubborn market trader.** They have promised never to refuse a trade. If everyone wants apples, they sell apples, and are left with pears. If the taste changes, they are left with apples. *They always own what nobody wants at the moment.* They live on the small fee for each exchange, and only as long as many people exchange back and forth.

> Where the picture stops being true: fruit does not disappear through a mistake in the notice. The notice here is a program, and more than once somebody has found a gap in its wording and taken all the fruit at once.`,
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
      viz: { dfFruit: root => Z.bars(root, { title: 'The glass cabinet', note: 'Apples × pears must always be 20,000. At the start 100 and 200.', max: 1050, sliders: [['a', 'Apples taken', -80, 80, 1, 10, v => v < 0 ? 'put in ' + f(0)(-v) : f(0)(v)]], buttons: [['Until an apple costs 4 pears', (s, show, go) => go({ a: 100 - Math.sqrt(5000) }, 900)]],
        rows: v => { const x = 100 - v.a, y = 20000 / x; return [['Apples inside', x, f(1)(x), C.bad], ['Pears inside', y, f(1)(y), C.ok]]; },
        out: v => { const x = 100 - v.a, y = 20000 / x, p = y / x, h = 100 * p + 200, il = (x * p + y) / h - 1; return `<span>${Math.abs(v.a) < .5 ? '' : `Exchanged: ${f(1)(Math.abs(y - 200))} pears for ${f(1)(Math.abs(v.a))} apples, ${f(2)((y - 200) / v.a)} each.`} The next apple costs <b>${f(2)(p)}</b>. The owner of the cabinet compared with simply keeping the fruit: <b style="color:${C.bad}">${f(1)(100 * il)}%</b>.</span>`; } }), peLoss: root => G(root, 'Cabinet or cupboard?', 'Value in pears, 400 at the beginning', { x: [0, 8, 'Price of an apple in pears'], y: [0, 1000, 'Value'], vline: 2 }, [
        ['Kept in the cupboard', p => 100 * p + 200, 'Holding', '100 apples and 200 pears, untouched.'],
        ['In the cabinet', p => 2 * Math.sqrt(20000 * p), 'In the cabinet', 'It touches the line at the price of 2 and lies below it everywhere else, upwards and downwards. The distance is the loss.'],
        ['In the cabinet with fees of 8%', p => 2 * Math.sqrt(20000 * p) * 1.08, 'With fees', 'In a quiet zone around the old price one is ahead. Outside it one would have done better with the cupboard.']]) }
    },
    special: {
      before: R`- Selling options: [strategies](@options:strategies) (helpful).`,
      ask: R`A bond that is not repaid if a **hurricane** hits Florida. A contract that pays if the **stock exchange fluctuates**. A certificate with "**8% interest, unless the worst of three shares falls by 40%**". **What do the three have in common? And which would you buy?**`,
      like: R`**The three umbrellas you lend out.** You sit by the road and rent out protection. The first is against *hurricanes*: hardly ever used, but if it is, it is gone. The second is against *panic*: you earn a coin on each quiet day. The third is a beautifully painted one, and in the small print it says that you have to stand in the rain yourself if one of three clouds bursts. All three pay you 8 to 12%. **You are not an investor here, you are an insurer.** So calculate like one.

How many quiet years does one storm eat up?

<viz spUmb>`,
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
      map: R`| By the road | Special product | Our number |
|---|---|---|
| Rent for the umbrella | coupon | 12% |
| Day of the hurricane | probability | 3% |
| Umbrella gone | loss | 100% |
| What remains on average | expected return | 8.6% |
| Reward for the risk | above the safe rate | +3.6% |
| Rains just when you have lost your job | correlation in a crisis | panic umbrella: 22 periods gone |

**The free dessert.** The menu says "dessert free of charge". Who pays for it? If you cannot find the place in the bill where it is hidden, you have paid the most for it. With the painted umbrella the question is always the same: *what would the parts cost individually?*

> Where the picture stops being true: an umbrella that has blown away can be bought again. If your whole capital was in it, there is no next year as an insurer. So never more than a small part.`,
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
      viz: { spUmb: root => (() => { const E = v => (1 - v.p / 100) * v.c - v.p / 100 * v.l; Z.crowd(root, { title: 'One hundred years as an insurer', note: 'Quiet years bring the coupon, storm years cost the loss.', sliders: [['p', 'Storm years in 100', 1, 20, 1, 3, f(0)], ['c', 'Coupon', 4, 20, .5, 12, v => f(1)(v) + '%'], ['l', 'Loss in a storm', 10, 100, 5, 100, v => f(0)(v) + '%']], groups: v => [['Quiet years', 100 - v.p, C.water], ['Storm years', v.p, C.bad]],
        out: v => `<span>On average <b>${f(1)(E(v))}%</b> a year, compared with 5% without risk: <b style="color:${E(v) < 5 ? C.bad : C.ok}">${sg(1)(E(v) - 5)}</b>. One storm eats up ${f(0)(v.l / v.c)} quiet years. Ten quiet years in a row: ${f(0)(100 * (1 - v.p / 100) ** 10)}%, and they prove nothing.</span>` }); })(), peVar: root => G(root, 'Selling fluctuation', 'Result per unit, sold at 20%', { x: [5, 65, 'Fluctuation that then occurs, %'], y: [-95, 15, 'Result'], vline: 20 }, [
        ['Variance swap', s => (400 - s * s) / 40, 'Variance swap', 'To the left at most +10. To the right a curve that becomes ever steeper: at 60 it is −80.'],
        ['Volatility swap', s => 20 - s, 'Volatility swap', 'A straight line. In a crash the loss is half as large. The square makes the difference.']]) }
    },
  });
})();
