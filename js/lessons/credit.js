/* Vezetett leckék a hitelkockázat moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, max = Math.max, min = Math.min, sq = Math.sqrt;
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), p = E(-x * x / 2) / 2.506628 * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('credit', {
    basics: {
      before: R`- You know what a loan and an interest rate are.

Nothing else is needed. This is the first lesson on credit risk.`,
      ask: R`A bank lends **100,000** to each of 1,000 companies. Experience says that **2 of 100** such companies fail within a year, and that the bank then gets back **40%** of its money. **How much interest must the bank add, only for the danger of default? And why is it not safe even then?**`,
      like: R`You hire out **bicycles** on the beach, 1,000 of them. You know from experience: every year 2 out of 100 do not come back, and for these you still get 40% of the value from the deposit. Nobody knows *which* two will disappear. But the number is so regular that you do not get angry about it. You simply **add it to the price**.

One summer a gang moves through the town, and 50 disappear instead of 20. You cannot have added *this* to the price, or nobody would have hired a bicycle in normal years. For this summer you need **savings of your own**.

The whole of credit risk is in these two sentences. The picture shows 100 customers. Change how many fail and how much is lost:

<viz crBikes>`,
      steps: R`### Step 1. Three questions about one loan
%% The three building blocks
\text{PD}=2\% || Will the borrower fail? **Probability of default.**
\text{LGD}=1-0.40=60\% || How much is lost then? **Loss given default**: what does not come back.
\text{EAD}=100{,}000 || How much is outstanding at that moment? **Exposure at default.**
0.02\cdot0.60\cdot100{,}000=1{,}200 || Multiply. This is the **expected loss** of one loan.
%%

### Step 2. All loans together
1,000 loans lose $1{,}000\cdot1{,}200=1.2$ million on average each year. This is not really a risk. It is a **cost**, like theft in a supermarket. The bank adds 1.2% to the interest rate, and in an average year everything is paid.

### Step 3. The year is never average
In a recession not 20 but 50 companies fail.
%% The bad year
50\cdot0.60\cdot100{,}000=3.0\text{ million} || The loss in the bad year.
3.0-1.2=1.8\text{ million} || What the surcharge has not covered. This is the **unexpected loss**.
%%
For this part there is no price that customers pay each year. The bank needs its **own money** as a cushion: capital. So remember: *expected loss belongs in the price, unexpected loss belongs in the capital.*

### Step 4. Why credit is not like shares
<viz crShape>
A share can surprise in both directions. A loan can at best be repaid. With a margin of 3% the bank needs **20 good loans** to make up for one failure with a loss of 60%. So three things matter more than anywhere else: not lending to the wrong person, not lending too much to one, and not lending to many who will fail at the same time.

### Step 5. What the market adds
Look at a bond of such a company. It does not yield 1.2% more than a government bond but perhaps 2.5%. The rest is pay for three discomforts: losses come in recessions, when everybody is short of money; the bond is hard to sell; and nobody knows whether 2% is right. This surcharge is the **credit spread**.`,
      map: R`| On the beach | Credit | Our number |
|---|---|---|
| Bicycles that do not come back | PD | 2% |
| Part of the value that is gone | LGD | 60% |
| Value of a bicycle | EAD | 100,000 |
| Surcharge on every hire | expected loss | 1.2% |
| Savings for the summer of the gang | capital for the unexpected loss | 1.8 million |

%% Why multiply?
2\text{ of }100 || How often it happens.
\times\ 60\% || How much it hurts each time.
=1.2\% || How much it hurts on average, spread over everybody. The honest customers pay for the others, a little each.
%%
**Picking up coins and dropping banknotes.** A good loan is a coin of 3, a bad one is a banknote of 60 that falls out of your pocket. You need 20 coins for one note. That is why a banker spends more time on avoiding one mistake than on finding one more customer.

> Where the picture stops being true: bicycles are stolen independently of one another. Companies are not. They fail together, in a recession, just when the deposits are worth less as well. This is the subject of [credit portfolio models](@credit:portfolio).`,
      check: R`?? A loan of 1 million has a PD of 1% and a recovery of 75%. What is the expected loss?
- 7,500
+ 2,500
- 10,000
= The loss given default is 25%, not 75%. So 0.01 · 0.25 · 1,000,000 = 2,500.
??
?? A bank doubles the number of independent small loans and halves the size of each. What changes?
- The expected loss halves.
+ The expected loss stays the same, but the fluctuation around it becomes smaller.
- Nothing changes.
= The average does not depend on how the money is divided. Diversification works only on the unexpected part.
??
?? The spread of a bond is 2.5%, its expected loss 1.2%. Is the bond a bargain?
- Yes, 1.3% is a gift.
+ Not necessarily. The rest is pay for the bad timing of losses and for poor saleability.
= In an average year you earn it. The question is whether you can bear the bad year in which it was earned.
??`,
      traps: R`Expected loss is the loss to be expected this year :: It is the average over very many years. In most single years the loss is smaller, and in a few it is much larger.
LGD is what one gets back :: That is the *recovery*. LGD is what is missing.
A high interest rate makes a bad loan good :: The interest is paid only as long as the borrower pays. And a very high rate drives exactly the good customers away.`,
      try: R`Loan A: 500,000, PD 0.5%, LGD 40%. Loan B: 100,000, PD 5%, LGD 60%. (a) Expected loss of each in money and percent? (b) For which one is the bank in greater danger if it has only 250,000 of its own capital?
++ Solution
1. A: $0.005\cdot0.4\cdot500{,}000=1{,}000$, which is 0.2%. B: $0.05\cdot0.6\cdot100{,}000=3{,}000$, which is 3%.
2. If A fails, 200,000 are lost, which is most of the capital. If B fails, 60,000. A is the better loan but the greater danger, because it is large. This is concentration risk.
++`,
      sum: R`1. Credit risk is described by three numbers: probability of default, loss given default, and exposure at default.
2. Their product is the expected loss, which is a cost and belongs in the interest rate.
3. The unexpected loss, the distance between a bad and an average year, must be covered by capital.
4. A loan has a small limited gain and a large possible loss, so avoiding failures and spreading risk matter most.
5. The credit spread contains expected loss and, on top, pay for bad timing, poor saleability and uncertainty.`,
      viz: { crBikes: root => Z.crowd(root, { title: 'A hundred customers', note: 'Each figure is one borrower. The margin that covers the average loss follows from the two numbers.', sliders: [['p', 'Fail (PD)', 0, 20, 1, 2, v => f(0)(v) + '%'], ['l', 'Lost in a failure (LGD)', 0, 100, 5, 60, v => f(0)(v) + '%']],
        groups: v => [['do not come back', v.p, C.bad], ['pay as agreed', 100 - v.p, C.water]],
        out: v => `<span>Surcharge that everybody pays: <b>${f(1)(v.p * v.l / 100)}%</b></span><span>With a margin of 3, one failure eats up <b>${f(0)(v.l / 3)}</b> good loans.</span>` }), crShape: root => { const g = (x, m, s) => E(-((x - m) ** 2) / (2 * s * s)); KT.tools.curves(root, 'Two kinds of results', 'How often a yearly result occurs (schematic)', { x: [-40, 40, 'Result of the year, %'], y: [0, 1.1, 'Frequency'], zero: false, fy: v => v.toFixed(1) }, [
        ['Share', x => .55 * g(x, 6, 16), 'A share', 'Good and bad surprises are about equally large. The picture is almost symmetric.'],
        ['Loan portfolio', x => x > 3 ? 0 : x > 1.4 ? g(x, 1.6, .9) : .97 * E((x - 1.4) / 5), 'A loan portfolio', 'Nearly always a small gain close to the margin, never more than that. But to the left there is a long tail: rare years with large losses.']]); } }
    },
    ratings: {
      before: R`- Probability of default: [credit risk from the ground up](@credit:basics).`,
      ask: R`An agency has watched thousands of companies. After one year:

| From \ To | A | B | Default |
|---|---|---|---|
| **A** | 92% | 7% | 1% |
| **B** | 8% | 82% | 10% |

You buy a three-year bond of an **A** company. **How likely is it to fail within three years?** The quick answer "three times 1%" is wrong, and by a lot.`,
      like: R`Do you know the board game **snakes and ladders**? You move across the board, sometimes a ladder takes you up, sometimes a snake takes you down. On one field the game is over.

A rating is a field on this board. An A company stands far from the last field. From there only one in a hundred falls directly to the end in a year. But seven slide down a snake to B, and *from B it is not far any more*: ten in a hundred.

So whoever asks "how dangerous is it to stand on field A?" must not only look at the direct fall. Let 100 A companies play and watch where they stand after some years:

<viz crGame>`,
      steps: R`### Step 1. Read one line
Of 100 A companies, 92 are still A after a year, 7 have slipped to B, and 1 has failed. A rating is not a promise but a *place in an order*, and places change.

### Step 2. The first year
Probability of failure: 1%. But the second year starts from a new situation. Not all survivors are still A.

### Step 3. The second year
%% Ways to default in the second year
0.92\cdot0.01=0.0092 || Stayed A, then failed.
0.07\cdot0.10=0.0070 || Slipped to B, then failed. The 7 slipped companies are almost as dangerous together as the 92 good ones.
0.01+0.0092+0.0070=2.6\% || Failed within two years: more than twice 1%.
%%

### Step 4. The third year
First count again where the companies are after two years.
%% After two years
0.92^2+0.07\cdot0.08=85.2\% || Still or again A.
0.92\cdot0.07+0.07\cdot0.82=12.2\% || Now B.
0.026+0.852\cdot0.01+0.122\cdot0.10=4.7\% || Failed within three years: the old failures plus the new ones from both classes.
%%
So **4.7%** and not 3%. Good companies do not usually fall from the sky. They slide, and the slide takes time.

<viz crMig>

### Step 5. What the letters mean
| Rating | Defaults in a year, of 1,000 (rough long-run average) |
|---|---|
| A | less than 1 |
| BBB | 2 to 3 |
| BB | about 10 |
| B | about 40 |
| CCC | about 250 |

Each step *multiplies* the danger. Between BBB− and BB+ lies the line between **investment grade** and **high yield**. Many funds are not allowed below it. So a company that crosses the line (a **fallen angel**) is sold by many at the same time, whatever the price.

### Step 6. Why ratings are slow on purpose
Agencies try to look **through the cycle**: a rating should not change with every recession. Banks often measure the **current** state (point in time). The first is stable but late, the second quick but restless. Do not compare the two without care.`,
      map: R`| In the game | Rating | Our number |
|---|---|---|
| Field on which you stand | rating class | A |
| Rules for one move | transition matrix | 92, 7, 1 of 100 |
| Snake | downgrade | 7% a year |
| Last field, nobody comes back | default | absorbing state |
| Several moves | matrix multiplied by itself | 4.7% after three years |

**Why not three times 1%?** The first move is dangerous only for those who fall directly. In the second move those take part who have already slid down. The game becomes *more dangerous the longer it lasts*, although the rules never change. For a company that starts on B it is the other way round: whoever survives has often climbed.

**The fallen angel** is a player who is thrown out of the club. Many funds have a rule: nobody below BBB. If a company slips over this line, not one but hundreds of owners must sell on the same day, like a theatre in which somebody has shouted "everybody out".

> Where the picture stops being true: dice have no memory. Real companies do. Whoever has just been downgraded is downgraded again more often than others on the same field.`,
      check: R`?? A bond of a B company has fewer defaults in its *second* year than in the first, among those that survived. How can this be?
+ Some survivors have improved to A, and those are safer.
- The table is wrong.
- B companies get younger.
= For good ratings the yearly danger rises with time, for bad ones it falls. The weakest have already failed, and the rest have recovered.
??
?? Who usually pays the rating agency?
- The investor.
+ The company that is rated.
- The state.
= This has been so since about 1970. The conflict of interest is obvious. It did most harm with complex mortgage securities before 2008.
??
?? A company moves from BBB− to BB+. Its real probability of default has risen only a little, but the bond price falls by 8%. Why?
- The market makes a mistake.
+ Many investors are forced to sell, because they may hold only investment grade.
= The rule creates the sale, not the news. Buyers without this rule can profit from it.
??`,
      traps: R`A rating says how good an investment is :: It says something about the danger of default. Whether the price is right is another question.
BBB is halfway between AAA and D :: In letters yes, in danger no. From BBB to CCC the danger grows a hundredfold.
The three-year probability is three times the yearly one :: Migration makes it larger for good ratings and smaller for bad ones.`,
      try: R`Use the table. A company is rated **B**. What is its probability of default within two years?
++ Solution
1. First year: 10%.
2. Second year: stayed B and failed $0.82\cdot0.10=8.2\%$, improved to A and failed $0.08\cdot0.01=0.08\%$.
3. Together: 18.3%. That is less than twice 10%.
++`,
      sum: R`1. A rating is an order of danger from AAA to D, made by agencies or by a bank itself.
2. The steps are not equally large: each one multiplies the probability of default.
3. Ratings migrate, and a transition matrix shows how often a company moves from one class to another in a year.
4. For good companies the danger over several years is more than the yearly danger times the number of years, because they can slide first.
5. Agencies look through the business cycle and are paid by those they rate, and both facts must be kept in mind.`,
      viz: { crGame: root => Z.crowd(root, { title: 'A hundred A companies play', note: 'Every year each company moves according to the table of the lesson.', sliders: [['t', 'Years', 0, 15, 1, 1, f(0)]],
        groups: v => { let a = 100, b = 0, d = 0; for (let i = 0; i < Math.round(v.t); i++) [a, b, d] = [.92 * a + .08 * b, .07 * a + .82 * b, d + .01 * a + .1 * b]; return [['still or again A', a, C.water], ['on field B', b, C.hot], ['out of the game', d, C.bad]]; },
        out: v => `<span>Three times 1% would be 3. After three years it is <b>4.7</b>.</span><span>Simple counting (1 a year) would say now: ${f(0)(v.t)}.</span>` }), crMig: root => { const a = [0], b = [0], l = [0]; let v = [1, 0, 0], w = [0, 1, 0]; const f = ([x, y, d]) => [.92 * x + .08 * y, .07 * x + .82 * y, d + .01 * x + .1 * y]; for (let i = 1; i <= 15; i++) { v = f(v); w = f(w); a.push(v[2] * 100); b.push(w[2] * 100); l.push(i); } const ip = q => t => { const i = Math.floor(t); return i >= 15 ? q[15] : q[i] + (t - i) * (q[i + 1] - q[i]); };
        KT.tools.curves(root, 'Failed up to year …', 'Calculated with the table of the lesson', { x: [0, 15, 'Years'], y: [0, 80, 'Defaulted, %'], zero: false }, [
          ['Quick answer: 1% per year', ip(l), 'A straight line', 'This would be right if an A company always stayed A.'],
          ['Start as A', ip(a), 'With migration', 'The line bends upwards. In the later years more and more companies have slipped to B before they fail.'],
          ['Start as B', ip(b), 'Starting lower', 'Here the line bends downwards. The weakest go first, and the survivors are partly on their way up.']]); } }
    },
    analysis: {
      before: R`- What a lender can lose: [credit risk from the ground up](@credit:basics).
- **EBITDA**: profit before interest, taxes and depreciation. **EBIT**: the same after depreciation.`,
      ask: R`Two companies ask you for a loan of 100. Both earned an EBITDA of **100** last year.

| | Kiln (brick maker) | Lumen (fashion lamps) |
|---|---|---|
| EBITDA last year | 100 | 100 |
| Depreciation | 30 | 40 |
| Debt so far | 200 | 450 |
| Interest per year | 12 | 32 |
| EBITDA in the worst of ten years | 80 | 40 |

**Who gets the money?** An investor in shares would perhaps prefer Lumen, which is growing fast. You are a lender, and you must think differently.`,
      like: R`*"Never cross a river that is on average one metre deep."* The average does not drown you. The deepest place does.

A shareholder looks at the average of the river and dreams of a boat. A lender stands on the bank and asks only: **how deep is the deepest place, and how tall is the one who wants to cross?**

Kiln and Lumen had the same depth last year. Now let the water rise: move the profit of both companies downwards and watch who can still stand.

<viz crRiver>`,
      steps: R`### Step 1. Turn the question around
A shareholder asks: *how good can it get?* You ask: **how bad may it get before I do not receive my money?** If Lumen doubles its profit, you get exactly your interest and not a cent more.

### Step 2. How heavy is the debt?
%% Leverage
\frac{200}{100}=2.0 || Kiln: two years of operating profit would repay the debt. Comfortable.
\frac{450}{100}=4.5 || Lumen: four and a half years. Strained.
%%

### Step 3. How well is the interest covered?
%% Interest coverage
\frac{100-30}{12}=5.8 || Kiln earns its interest almost six times.
\frac{100-40}{32}=1.9 || Lumen less than twice.
%%

### Step 4. The most important step: the worst year
%% Coverage in the worst of ten years
\frac{80-30}{12}=4.2 || Kiln: still no danger.
\frac{40-40}{32}=0 || Lumen: there is nothing left for interest. In such a year the company needs new loans, and nobody will give them.
%%
Last year both looked equally strong. The difference lies in the bad year, and loans fail in bad years.

### Step 5. The four Cs
You have now examined **capacity**. Three questions remain.
- **Character**: did they pay in earlier difficulties? Did they tell the truth early?
- **Collateral**: what can be sold? Kilns and land keep value, last season's lamps do not.
- **Covenants**: what do they promise? For example: *debt never above 3 times EBITDA*. Such a promise rings an alarm while there is still something to save.

### Step 6. If it goes wrong: your place in the queue
Suppose Lumen fails and is worth 300.
<viz crQueue>
Also look at *which* company signs. A loan to the holding company at the top is served only after the subsidiaries have paid their own creditors (**structural subordination**).`,
      map: R`| At the river | Credit analysis | Kiln | Lumen |
|---|---|---|---|
| Weight of the rucksack | debt divided by EBITDA | 2.0 | 4.5 |
| How far the head is above the water today | interest coverage | 5.8 | 1.9 |
| The same at the deepest place | coverage in the worst year | 4.2 | 0 |
| Rope from the bank | covenants | rarely needed | needed early |
| What can be pulled out of the water | collateral | kilns, land | old lamps |

**A covenant is a smoke detector.** It does not put out any fire. But it makes a noise while only the curtain is burning. Without it you learn of the fire when the roof falls in.

**The queue at the buffet.** If a company fails, all lenders stand in line: first those with security, then the ordinary ones, then the subordinated ones, and right at the end the shareholders. The food is the same for all, but it runs out. Somebody who has lent to the *holding company* does not even stand in the same room: first the guests of the subsidiaries eat, and what they leave is carried over.

> Where the picture stops being true: the depth of a river can be measured. The worst of the last ten years is only the deepest place *so far*.

Idea from: the river with the average depth is an old saying among statisticians, used often by Nassim Taleb.`,
      check: R`?? A company has a debt-to-EBITDA ratio of 2 in the best year of a boom. Its EBITDA usually halves in a recession. How do you judge it?
- 2, comfortable.
+ 4 in the bad year, so strained.
- The ratio says nothing.
= The debt stays, the profit does not. Cyclical companies must be judged by the bad year.
??
?? Which claim is paid first in a bankruptcy?
- Subordinated bond
- Ordinary bond
+ Loan secured by a machine that is worth something
= Collateral goes to its own creditor first. Then come the ordinary creditors, then the subordinated ones, and at last the shareholders.
??
?? A state has debts in dollars and debts in its own currency. Why is the second kind usually rated higher?
- Because the interest is lower.
+ Because it can always print its own currency.
- Because it need not be repaid.
= The creditor may still lose, through inflation. But a formal default is less likely.
??`,
      traps: R`Good collateral makes up for weak earnings :: You do not lend in order to own machines. Collateral is sold when nobody wants it.
A profitable company can always pay :: Profit is not cash. Look at what is left after investments and working capital.
The average of ten years is enough :: The average never fails. The worst year does.`,
      try: R`EBITDA 60, depreciation 20, debt 210, interest 14. In the worst year EBITDA falls by 45%. (a) Leverage and coverage today? (b) Coverage in the worst year? (c) The covenant is "debt at most 4.5 times EBITDA". Is it broken in the worst year?
++ Solution
1. $210/60=3.5$ and $40/14=2.9$.
2. EBITDA 33, EBIT 13: $13/14=0.9$. The interest is no longer earned.
3. $210/33=6.4$, so yes. The bank can step in before the interest fails.
++`,
      sum: R`1. A lender asks how bad it may get, not how good, because the gain is limited to the interest.
2. Two families of ratios count: how heavy the debt is compared with earnings, and how often interest is earned.
3. The bad year decides, so calculate with it.
4. Character, capacity, collateral and covenants belong together, and capacity is the most important.
5. In a bankruptcy the order of claims decides who gets how much, from secured down to shareholders.`,
      viz: { crRiver: root => Z.bars(root, { title: 'The water rises', note: 'EBITDA falls from 100. How many times is the interest still earned?', signed: true, max: 6, sliders: [['x', 'EBITDA falls by', 0, 80, 1, 0, v => f(0)(v) + '%']],
        rows: v => { const k = (70 - v.x) / 12, l = (60 - v.x) / 32, c = x => x < 1 ? C.bad : x < 2 ? C.hot : C.ok; return [['Kiln: interest coverage', k, f(1)(k) + ' times', c(k)], ['Lumen: interest coverage', l, f(1)(l) + ' times', c(l)]]; },
        out: v => { const k = v.x > 58, l = v.x > 28; return `<span>${k ? 'Now neither of them can stand.' : l ? '<b>Lumen is under water</b>: it does not earn its interest any more. Kiln still stands.' : 'Both can stand. Lumen is on tiptoe.'}</span>`; } }), crQueue: root => KT.tools.walk(root, 'Who gets something from 300?', 'Claims: secured 200, ordinary 200, subordinated 50, and the shareholders', [
        ['First the secured creditors', 'Their collateral covers the whole claim of 200. They get everything.', 'Secured: 200 of 200', '100%', 100],
        ['Then the ordinary creditors', '100 are left for claims of 200. Each gets half.', 'Ordinary: 100 of 200', '50%', 50],
        ['Then the subordinated', 'Nothing is left. They had agreed to stand behind and received a higher interest for it.', 'Subordinated: 0 of 50', '0%', 0],
        ['At last the owners', 'Shareholders get only what remains when all debts are paid. Here nothing.', 'Shareholders', '0%', 0]]) }
    },
    corporate: {
      before: R`- Expected loss: [credit risk from the ground up](@credit:basics).
- The price of a bond falls when yields rise, and rises when they fall.`,
      ask: R`A corporate bond pays a coupon of **8%**, a government bond **4%**. Of bonds like this, **4 of 100** fail each year, and then **40%** come back. **How much of the 4% extra do you really keep? And what happens if the company wants to repay early?**`,
      like: R`At the market there are two boxes of **eggs**. In the first one every egg is good, and it costs a little more. In the second one 4 of 100 are broken, and of a broken egg you can still use 40%. In exchange the second box is cheaper: you get 8 instead of 4.

Is the second box a bargain? You have to take off the broken eggs first. And there is one more thing: in a *hot summer* not 4 but 10 are broken, and much less of them can be used. The bad boxes are all bad in the same summer.

<viz crEggs>`,
      steps: R`### Step 1. What you keep on average
%% The honest return
8-4=4\% || Extra yield compared with the government bond.
4\%\cdot(1-0.40)=2.4\% || Average yearly loss from failures.
4-2.4=1.6\% || What remains on average. This is the pay for the risk.
%%

### Step 2. The bad year
In a recession 10% fail, and only 30% come back, because everybody is selling at the same time.
%% Recession
10\%\cdot0.70=7\% || The loss.
4-7=-3\% || Three percent *less* than the government bond. And prices of all other bonds fall as well.
%%
High yield brings its reward over the whole cycle, not each year. And it behaves partly like a share.

### Step 3. Who protects you?
You are one of thousands of lenders. So everything stands in one document, the **indenture**, and a **trustee** watches for all. There you find what secures the bond: land (*mortgage bond*), securities (*collateral trust bond*), aircraft or wagons (*equipment trust certificate*), or nothing but a promise (**debenture**).

### Step 4. The company wants to repay early
Your bond has 5 years to run, the coupon is 7, and market rates have fallen to about 4%. The bond is worth much more than 100. Now the company wants to get rid of it. How much do you receive?
%% Two clauses, two results
103 || **Fixed-price call**: the document says "repayable at 103". You get 103 and must invest at 4%.
\sum_{t=1}^{5}\frac{7}{1.045^t}+\frac{100}{1.045^5}=111 || **Make-whole call**: you get the present value of everything you lose, discounted at the government rate plus 0.5%.
%%
Eight points of difference because of one sentence in the document. That is why bonds with a fixed-price call must offer a higher coupon.

<viz crCall>

### Step 5. Other ways to retire debt
**Sinking fund**: each year a part is repaid, so not everything is due on one day. **Tender offer**: the company buys back from those who want to sell. For you both are harmless, or even good.`,
      map: R`| At the market | High yield bonds | Our number |
|---|---|---|
| Cheaper box | higher coupon | 8 instead of 4 |
| Broken eggs | defaults | 4 of 100 |
| What can still be used | recovery | 40% |
| What the box really saves | spread minus loss | 1.6 |
| Hot summer | recession | −3 |

**The call is a landlord's clause.** You have rented a cheap flat for five years. In the small print stands: "The landlord may cancel for a payment of 3." (Fixed-price call.) Or there stands: "If the landlord cancels, he pays the difference to what a similar flat costs you for the remaining years." (Make-whole call.) With the second clause you can sleep well: 111 instead of 103. The landlord with the first clause has to make the flat cheaper from the beginning.

**The trustee** is the house administrator of thousands of owners who do not know one another. None of them would read the 300 pages of the contract, but one person must.

> Where the picture stops being true: with eggs you see the broken ones at once. With bonds you know only after the summer whether the price was good. After three good years every box looks like a bargain.`,
      check: R`?? Default rate 5%, recovery 50%, extra yield 3%. What remains on average?
- −2%
+ 0.5%
- 2.5%
= Loss 5% · 50% = 2.5%. Then 3 − 2.5 = 0.5%.
??
?? When will a company use a fixed-price call?
+ When market rates have fallen, so that new debt is cheaper.
- When market rates have risen.
- When its rating has fallen.
= Exactly then you would prefer to keep the bond. The call is a right of the *company*, and you have sold it.
??
?? What is a fallen angel?
- A bond of a young company that never had a good rating.
+ A bond that was investment grade and has become high yield.
- A bond in default.
= It often has a low coupon and a long maturity from better days, and it is sold by many who are not allowed to keep it.
??`,
      traps: R`The yield to maturity is what I will earn :: Only if nothing fails. The expected return is the yield minus the expected loss.
"Senior secured" means that nothing can be lost :: It means that you stand at the front of the queue. On average 55 to 65% come back.
Recovery is a fixed number :: In bad years more companies fail *and* less comes back. The two dangers arrive together.`,
      try: R`Bond A: yield 6%, default rate 1.5%, recovery 40%. Bond B: yield 9.5%, default rate 7%, recovery 35%. Government bond 4%. Which one brings more on average? What speaks for the other?
++ Solution
1. A: $6-0.9=5.1\%$, so 1.1% above the government bond.
2. B: $9.5-7\cdot0.65=9.5-4.55=4.95\%$, so 0.95% above.
3. A brings slightly more and fluctuates far less. For B one would need a reason to believe that defaults will be lower than usual.
++`,
      sum: R`1. Corporate bonds differ in their security, from mortgages down to a mere promise, and everything is written in the indenture.
2. The expected return is the yield minus default rate times loss given default.
3. In recessions more bonds fail and less is recovered, so the reward is earned only over the whole cycle.
4. A fixed-price call is a right of the company that hurts the investor when rates fall, and a make-whole call compensates for the loss.
5. High yield comes from young companies, fallen angels and takeovers, and it reacts to company news more than to interest rates.`,
      viz: { crEggs: root => Z.bars(root, { title: 'What is left after the broken eggs?', note: 'High yield bond with 8% against a safe one with 4%.', signed: true, max: 9, sliders: [['d', 'Broken (defaults a year)', 0, 14, .5, 4, v => f(1)(v) + '%'], ['r', 'Still usable (recovery)', 0, 80, 5, 40, v => f(0)(v) + '%']], buttons: [['Normal year', (s, show, go) => go({ d: 4, r: 40 }, 600)], ['Hot summer', (s, show, go) => go({ d: 10, r: 30 }, 600)]],
        rows: v => { const l = v.d * (1 - v.r / 100), e = 4 - l; return [['Extra coupon', 4, '+4.0', C.water], ['Lost through failures', -l, f(1)(-l), C.bad], ['Better than the safe bond by', e, sg(1)(e), e < 0 ? C.bad : C.ok]]; },
        out: v => { const e = 4 - v.d * (1 - v.r / 100); return `<span>${e > 0 ? 'You are paid for the trouble.' : 'The safe box would have been cheaper.'}</span>`; } }), crCall: root => { const P = y => { let s = 0; for (let t = 1; t <= 5; t++) s += 7 / (1 + y / 100) ** t; return s + 100 / (1 + y / 100) ** 5; }; KT.tools.curves(root, 'What is the bond worth to you?', 'Coupon 7, five years to run', { x: [2, 10, 'Market yield, %'], y: [85, 126, 'Value'], zero: false }, [
        ['No call right', P, 'The ordinary bond', 'When yields fall, the price rises. At 4.5% it stands at 111.'],
        ['Callable at 103', y => min(P(y), 103), 'With a fixed-price call', 'As soon as the bond would be worth more than 103, the company takes it back. The upper part of your gain has been cut off.'],
        ['Make-whole call', y => P(y) + .5, 'With a make-whole call', 'You are paid the full value. For you it is almost as if there were no call. (Drawn a little higher so that both lines can be seen.)']]); } }
    },
    scoring: {
      before: R`- Probability of default and loss given default: [credit risk from the ground up](@credit:basics).`,
      ask: R`Two people apply for a loan. **Anna** has debts of 40% of her income and has been with her employer for 2 years. **Bela** has debts of 20% and 10 years with his employer. A bank with two million customers cannot get to know them. **How does it turn these facts into a probability, and where does it draw the line?**`,
      like: R`A **smoke detector** has one small wheel: how sensitive should it be? If you set it very fine, it goes off when somebody makes toast. If you set it coarse, it sleeps through a fire. There is no setting without mistakes. Which one is right depends on *what a mistake costs*: false alarms annoy, a missed fire burns the house down.

A scoring model is such a detector for loans. It sniffs at the data of a customer and shows a number between 0 and 1. The bank then decides at which number it says no.

Set the two facts about the customer, and then the margin of the bank. The margin moves the line:

<viz crSmoke>`,
      steps: R`### Step 1. Learn from old loans
The bank takes 50,000 finished loans and lets a computer look for a formula that gives high numbers to those that failed. The result might be:
$$z=-4+0.05\cdot\text{debt}-0.1\cdot\text{years}$$
Read it slowly: every percent of debt makes the danger larger, every year in the job makes it smaller.

### Step 2. From a number to a probability
%% Logistic regression
z=-4+0.05\cdot40-0.1\cdot2=-2.2 || Anna's score.
\frac{1}{1+e^{2.2}}=10.0\% || Turned into a number between 0 and 1.
z=-4+0.05\cdot20-0.1\cdot10=-4.0 || Bela's score.
\frac{1}{1+e^{4.0}}=1.8\% || Bela is more than five times as safe.
p=\frac{1}{1+e^{-z}} || The rule: however large or small z is, p stays between 0 and 1.
%%

### Step 3. Where is the line?
The bank earns 4 on a good loan of 100 and loses 60 on a bad one.
%% The last customer who is just worth it
4\,(1-p)=60\,p || Gain from those who pay equals loss from those who fail.
p=\frac{4}{64}=6.25\% || Up to here a loan is worthwhile.
%%
Bela gets the loan, Anna does not, or she pays more. With a margin of 7 her loan would be just worthwhile: $7/67=10.4\%$. This is **risk-based pricing**. So the line is no statistical question. It follows from gain and loss.

### Step 4. Is the formula any good?
Take four good and three bad old customers with these calculated probabilities:
- good: 1, 2, 4, 8
- bad: 3, 10, 12

Form all pairs of one good and one bad customer: 12 pairs. In how many does the bad one have the higher number?
%% The AUC by counting
3:\ 2\text{ of }4,\quad10:\ 4\text{ of }4,\quad12:\ 4\text{ of }4 || Compare each bad one with the four good ones.
\frac{2+4+4}{12}=83\% || This share is called **AUC**. 50% would be a coin, 100% perfect.
%%
<viz crRoc>

### Step 5. What the AUC does not say
It checks only the **order**. If you multiply all probabilities by three, the AUC stays the same, but every price is wrong. So a second check is needed: of the customers with "5%", have about 5 of 100 really failed? This is **calibration**.`,
      map: R`| Smoke detector | Scoring | Our number |
|---|---|---|
| Amount of smoke in the air | score $z$ | −2.2 for Anna |
| What the display shows | probability $p$ | 10.0% |
| The wheel | cut-off | 6.25% |
| House burnt down | loan lost | 60 |
| Toast alarm | good customer sent away | 4 not earned |

%% Why the letter e? A dimmer, not a switch
p=\frac{1}{1+e^{-z}} || The display has to stay between 0 and 1, however thick the smoke is.
z=0:\ 50\%,\quad z=2:\ 88\%,\quad z=4:\ 98\% || Each step brings less and less. Like a dimmer: near full light the last turns change hardly anything.
%%
**The AUC is a line-up.** One guilty and one innocent person stand behind the glass. How often does the witness point at the right one? 50% is a coin, 83% is a good witness. But the witness says nothing about *how often* there is a thief in the town at all. That is the second question, calibration. A thermometer that always shows ten degrees too much still knows which day was warmer.

> Where the picture stops being true: smoke does not know that it is being measured. Customers do. As soon as they learn that "10 years with the same employer" helps, this fact loses a part of its value.`,
      check: R`?? 97% of all customers pay. A model says "everyone pays". What is its hit rate, and what is its AUC?
+ 97% and 50%
- 97% and 97%
- 50% and 50%
= It is right in 97% of cases and still useless, because it cannot sort at all.
??
?? The bank makes the line stricter, from 6% to 3%. What happens?
- Fewer losses and more business.
+ Fewer losses, but also fewer good customers.
- The model becomes better.
= The line only moves the balance between two errors. A better model reduces both at once.
??
?? Why can the bank not judge its rejected customers?
- Because of data protection.
+ Because it never saw whether they would have paid.
= So the data contain only accepted customers. This problem is called reject inference.
??`,
      traps: R`A score above the line means that the customer will pay :: It means that enough *such* customers pay. The single customer may still fail.
A higher hit rate means a better model :: With rare failures the hit rate says almost nothing. Look at the AUC and at calibration.
A machine is fair :: It learns from old decisions. If these were unfair, it learns the unfairness too.`,
      try: R`A third customer: debts 60%, 5 years in the job. (a) Score and probability? (b) From which margin on is the loan worthwhile if 60 are lost in a failure?
++ Solution
1. $z=-4+3-0.5=-1.5$, $p=1/(1+e^{1.5})=18.2\%$.
2. $m\,(1-0.182)=60\cdot0.182$, so $m=13.4$. Such a customer would need 13.4% margin. Most banks refuse, because at such a rate only those apply who get no loan elsewhere.
++`,
      sum: R`1. A scoring model looks in old loans for the marks of those who failed, and turns them into points.
2. Logistic regression converts the points into a probability between 0 and 1.
3. The line between yes and no follows from the gain on a good loan and the loss on a bad one.
4. The AUC tells how well the model sorts good from bad, and calibration tells whether the probabilities are right.
5. The model knows only accepted customers and past decisions, so it can inherit blind spots and unfairness.`,
      sym: R`z | Score z | The sum of points before it is turned into a probability. The higher, the more dangerous.
p | Probability p | The probability of default of this customer.
m | Margin m | What the bank earns on a good loan of 100.`,
      viz: { crSmoke: root => Z.bars(root, { title: 'Set the detector', note: 'The two facts give the probability. The margin of the bank gives the line.', max: 30, sliders: [['d', 'Debt, % of income', 0, 80, 1, 40, f(0)], ['j', 'Years in the job', 0, 20, 1, 2, f(0)], ['m', 'Margin on 100', 1, 15, .5, 4, f(1)]],
        rows: v => { const p = 100 / (1 + Math.exp(4 - .05 * v.d + .1 * v.j)), k = 100 * v.m / (60 + v.m); return [['What the detector shows', p, f(1)(p) + '%', p > k ? C.bad : C.ok], ['Line: margin against a loss of 60', k, f(1)(k) + '%', C.hot]]; },
        out: v => { const p = 100 / (1 + Math.exp(4 - .05 * v.d + .1 * v.j)), k = 100 * v.m / (60 + v.m); return `<span>${p > k ? `Alarm: no loan at this margin. It would need a margin of <b>${f(1)(60 * p / (100 - p))}</b>.` : `<b style="color:${C.ok}">No alarm:</b> the loan is worthwhile.`}</span>`; } }), crRoc: root => KT.tools.curves(root, 'How well does the model sort?', 'Bad customers found, against good customers wrongly rejected', { x: [0, 100, 'Good customers rejected, %'], y: [0, 100, 'Bad customers found, %'], zero: false }, [
        ['Coin, AUC 50%', x => x, 'Pure chance', 'Whoever rejects a third of all customers at random also catches a third of the bad ones.'],
        ['Useful model, AUC 83%', x => 100 * (x / 100) ** .2, 'A useful model', 'Rejecting 10% of the good customers is enough to find 63% of the bad ones. The area under the curve is the AUC.'],
        ['Very good model, AUC 95%', x => 100 * (x / 100) ** .05, 'A very good model', 'The curve rises almost straight up. Each point on it is one possible line between yes and no.']]) }
    },
    merton: {
      before: R`- The payoff of a call and of a put: [payoff and profit](@options:payoff).
- The Black–Scholes–Merton formula: [the model step by step](@options:bsm). You only need to know what goes in and what comes out.`,
      ask: R`A company owns assets worth **100**. It owes a bank **80**, all due in one year. The value of the assets fluctuates by 25% a year, and the riskless rate is 5%. **What are the shares worth, what is the loan worth, and how likely is a failure?** Nobody gives you a rating or a default statistic. The answer follows from an observation about options.`,
      like: R`You own a **house** worth 100 with a mortgage of 80 on it. Suppose the law says: if you do not want to pay, you may *put the keys into the letterbox of the bank* and leave, and nobody will come after you.

If the house is worth 120 in a year, you pay the 80 and keep 40. If it is worth only 60, you would be stupid to pay 80 for it. You post the keys. **You can win without limit, but you cannot lose more than the house.** That is no ordinary ownership. That is an option.

Shareholders of a company with debts are in exactly this position. Every dot in the picture is one possible value of the house in a year. The dots to the left of the line are the letterboxes with keys in them:

<viz crKeys>

Make the value fluctuate more. The middle hardly moves, but more keys end up in the letterbox.`,
      steps: R`### Step 1. What will the owners do in a year?
| Assets in a year | Decision of the owners | Owners get | Bank gets |
|---|---|---|---|
| 120 | repay 80 | 40 | 80 |
| 90 | repay 80 | 10 | 80 |
| 60 | hand over the keys | 0 | 60 |

Look at the column of the owners: the assets minus 80, but never less than zero. You know this column. It is the payoff of a **call** with exercise price 80.

> The shares of a company with debt are a call on its assets. The exercise price is the debt.

### Step 2. And the bank?
It gets 80 or, if there is less, what is there: 80 minus what is missing. What is missing is the payoff of a **put**. So the bank owns a safe loan and has sold a put to the owners, without having noticed.

<viz crMerton>

### Step 3. Calculate
%% Put the numbers into the option formula
E=100\,N(1.218)-80e^{-0.05}N(0.968)=25.4 || Value of the shares: a call with S = 100, K = 80, volatility 25%.
B=100-25.4=74.6 || The rest belongs to the bank.
80e^{-0.05}=76.1 || A *safe* loan would be worth this much.
76.1-74.6=1.5 || The value of the put: this is what the danger of failure costs today.
\ln\frac{80}{74.6}-5\%=2.0\% || The same as a yearly surcharge: the fair **credit spread**.
N(-0.968)=16.7\% || Probability (risk-neutral) that the assets end below 80.
%%

### Step 4. What happens if the company gambles?
The managers start a wild project. The assets are still worth 100, but fluctuate by 35%. Then the shares are worth 27.7 and the loan 72.3. **The owners have gained 2.3, and exactly this has been taken from the bank.** Nothing was created. So lenders write into the contract what the company may not do.

### Step 5. How far is it to the cliff?
A shorter way to the danger: count the standard deviations between the assets and the debt.
$$\text{distance to default}=\frac{100-80}{0.25\cdot100}=0.8$$
At 0.8 the cliff is close. Solid companies stand at 5 or more. The firm KMV collected from thousands of cases how many companies with a certain distance really failed, and used this experience instead of the bell curve, which gives too small numbers for large distances.

### Step 6. The hidden value
You cannot see the 100 anywhere. You see the share price and how it fluctuates. From these two numbers one calculates backwards to the asset value and its volatility. The great advantage: share prices move every second, ratings once a year.`,
      map: R`| The house | The company | Our number |
|---|---|---|
| Value of the house | assets | 100 |
| Mortgage | debt due | 80 |
| What belongs to you | shares $E$ | 25.4 |
| What the mortgage is worth to the bank | loan $B$ | 74.6 |
| Keys in the letterbox | default | 16.7% |
| Distance from the edge | distance to default | 0.8 |

**A walk along the cliff.** How dangerous a path is depends on two things: how far you are from the edge, and how much you sway. Somebody sober can walk a metre from the edge. Somebody drunk should stay ten metres away. The distance to default divides the one by the other: 20 metres to the edge, swaying by 25, gives 0.8. That is close.

**Why do the owners like gambling?** You are playing roulette with a rich uncle: if you win, you keep it, and if you lose, he pays. Of course you put everything on one number. If the fluctuation rises from 25 to 35%, the owners gain 2.3, and the uncle, that is the bank, loses exactly this. That is why lenders write into the contract what may not be played.

> Where the picture stops being true: the owners of a company do not wait for one fixed day. Debts fall due all the time, and long before the edge customers and suppliers begin to leave.`,
      check: R`?? The volatility of the assets rises, their value stays the same. Who gains?
- The bank.
+ The owners.
- Both.
= A call gains from volatility. The bank has sold the put, and that becomes dearer.
??
?? According to the model, what spread should a healthy company have to pay for a loan of one week?
+ Almost zero.
- Exactly as much as for a year.
= The assets move without jumps, so in a week they cannot fall far enough. In reality spreads for short loans are clearly above zero, because surprises exist. This is the best-known weakness of the model.
??
?? The owners could be ruined by the debt. Why do they not lose more than their stake?
- Because the bank gives up the claim out of kindness.
+ Because liability is limited: they may hand over the keys.
= This right is the option. With unlimited liability the shares would not be a call.
??`,
      traps: R`The shares are worth assets minus debt: 20 :: They are worth 25.4. The option to walk away and the time until repayment have a value.
A probability of 16.7% is the real one :: It is the risk-neutral one. With the true, higher growth of the assets it is smaller.
The model needs the balance sheet :: Book values are too old. It uses the share price and works backwards to the market value of the assets.`,
      try: R`Assets 150, debt 100, asset volatility 20%. (a) Distance to default? (b) The assets fall to 120. What is it now? (c) What do owners and bank get if the assets are worth 85 at the end?
++ Solution
1. $(150-100)/(0.2\cdot150)=1.67$.
2. $(120-100)/(0.2\cdot120)=0.83$. The distance has halved, although the assets lost only a fifth.
3. Owners 0, bank 85.
++`,
      sum: R`1. Owners of a company with debt hold a call on its assets, because they may walk away.
2. The bank holds a safe loan and has sold a put, and the value of this put is the price of credit risk.
3. From asset value, debt, volatility and time one gets the value of shares and loan, the spread and the default probability.
4. More fluctuation helps the owners at the expense of the bank, so loan contracts limit risk.
5. Distance to default counts standard deviations to the cliff, and in practice it is linked to observed default frequencies.`,
      sym: R`E | Value of the shares E | What the owners' part is worth today. In the example 25.4.
B | Value of the loan B | What the bank's claim is worth today. In the example 74.6.`,
      viz: { crKeys: root => Z.cloud(root, { title: 'When do the keys end up in the letterbox?', note: 'Possible values of the assets in a year. Dots left of the line: the owners hand over the company.', side: 'left', x: [Math.log(35), Math.log(300), 'value of the assets in a year', [50, 80, 100, 150, 200].map(Math.log), v => f(0)(Math.exp(v))], sliders: [['s', 'Fluctuation', 5, 60, 1, 25, v => f(0)(v) + '%'], ['d', 'Debt', 30, 130, 1, 80, f(0)]],
        dist: v => ({ m: Math.log(100) + .05 - v.s * v.s / 20000, s: v.s / 100, k: Math.log(v.d) }), out: (v, p) => `<span>Keys in the letterbox: <b>${f(1)(p * 100)}%</b></span><span>Distance to the edge: <b>${f(1)((100 - v.d) / v.s)}</b> times the swaying</span>` }), crMerton: root => KT.tools.curves(root, 'Who gets what in a year?', 'Debt of 80', { x: [0, 160, 'Value of the assets in a year'], y: [0, 160, 'Amount'], zero: false }, [
        ['Assets', v => v, 'The whole cake', 'This much is there to be divided.'],
        ['Owners: max(V − 80, 0)', v => max(v - 80, 0), 'The owners', 'Below 80 nothing, above it everything that goes beyond. This is the picture of a call.'],
        ['Bank: min(V, 80)', v => min(v, 80), 'The bank', 'At most 80. If the assets fall below, the bank gets less and less. Together both lines give exactly the first one.'],
        ['Safe loan minus bank = put', v => max(80 - v, 0), 'What the bank is missing', 'The gap up to 80 is the payoff of a put. The bank has sold it to the owners.']]) }
    },
    intensity: {
      before: R`- PD, LGD and recovery: [credit risk from the ground up](@credit:basics).
- Compound growth: 3% less each year is not 30% less after ten years.`,
      ask: R`A bond of a company yields **1.8%** more than a government bond. If the company fails, about **40%** of the money comes back. **How likely does the market think a failure is, this year and within ten years?** You need no balance sheet, only this one number.`,
      like: R`A long corridor is lit by **100 bulbs**. Every year 3% of those that are still burning go out. You do not know *which* bulb is next, and you cannot say *why* it was this one. But you can say very precisely how bright the corridor will be in ten years.

That is the whole intensity model. It does not look into the bulb (that is what the Merton model does). It only counts.

One thing is easy to get wrong: a bulb that is out cannot go out again. So after ten years it is not 30 but fewer that are dark. Let time run:

<viz crBulbs>`,
      steps: R`### Step 1. Turn the spread around
Investors ask for 1.8% more a year because they expect to lose about 1.8% a year.
%% The most used formula of the credit market
s\approx\lambda\,(1-R) || Spread = yearly danger of failure times what is lost then.
1.8\%=\lambda\cdot0.60 || Put in the numbers.
\lambda=\frac{1.8\%}{0.60}=3\% || About 3 of 100 such companies would fail per year. λ is called the **hazard rate**.
%%

### Step 2. What exactly does λ say?
*Of those still alive*, 3% fail in the next year. Like light bulbs: you do not know which one goes out, but you know how many. The question of **why** a company fails does not appear. That is the difference to the Merton model.

### Step 3. How many are still alive?
%% The survival curve
e^{-0.03\cdot1}=97.0\% || After one year.
e^{-0.03\cdot2}=94.2\% || After two.
e^{-0.03\cdot10}=74.1\% || After ten. So 25.9% have failed, not 30%: whoever has failed cannot fail again.
S(t)=e^{-\lambda t} || The rule in letters, with constant λ.
S(1)-S(2)=2.86\% || Probability, seen from today, of failing in the *second* year.
%%

<viz crSurv>

### Step 4. If the danger changes over time
A bond for one year pays a spread of 1.2%, one for two years 1.8%.
%% Peeling off year by year
\lambda_1=\frac{1.2}{0.6}=2\% || First year from the short bond.
\frac{\lambda_1+\lambda_2}{2}\cdot0.6=1.8 || The two-year bond contains the average of both years.
\lambda_2=4\% || So the second year must be twice as dangerous. Perhaps a large loan is due then.
%%
Peeling a curve in this way is called **bootstrapping**.

### Step 5. Be careful with the 3%
In history, companies with such a spread have failed much less often, perhaps at 0.5 to 1% a year. The 3% from the market also contains **fear** and poor saleability. So:
- for **pricing** and hedging use the market number (risk-neutral),
- for **reserves and capital** use observed frequencies.`,
      map: R`| In the corridor | Model | Our number |
|---|---|---|
| Part of the burning bulbs that go out per year | hazard rate $\lambda$ | 3% |
| Bulbs still burning after $t$ years | $S(t)=e^{-\lambda t}$ | 74.1 after ten years |
| Dark after ten years | cumulative PD | 25.9 |
| Pay of the caretaker who replaces them | credit spread $s$ | 1.8% |
| Old glass that can still be sold | recovery $R$ | 40% |

%% The formula of the caretaker
\lambda=3\% || So many bulbs go out per year.
1-R=60\% || So much each one costs after the old glass has been sold.
s=\lambda\,(1-R)=1.8\% || This is what the caretaker must charge. Turned around: whoever sees the bill can count the bulbs.
%%
**Why a power of e?** Because the loss is always a part *of what is left*. A cup of coffee cools in the same way: fast at first, then slower, since there is less and less that can be lost.

**The caretaker's bill is higher than the bulbs.** In history perhaps 0.5 to 1% went out, but 3% are charged. The caretaker is afraid of the night on which all go out at once, and wants to be paid for this fear. So never read the bill as a forecast.

> Where the picture stops being true: bulbs do not infect one another. Companies do: if a big customer goes out, the lamps at the suppliers begin to flicker.`,
      check: R`?? The spread stays the same, but the assumed recovery falls from 40% to 20%. What happens to λ?
+ It falls: 1.8/0.8 = 2.25%.
- It rises.
- It stays the same.
= If more is lost per failure, fewer failures explain the same spread. From one spread alone, danger and recovery cannot be separated.
??
?? The hazard rate is 5%. What is the probability of surviving three years?
- 85%
+ 86.1%
- 95%
= e^(−0.15) = 0.861. The simple subtraction 1 − 0.15 is close, but not right.
??
?? What does a reduced-form model explain about the reasons of a failure?
- The value of the assets has fallen below the debt.
+ Nothing. It describes only how often failures happen.
= That is its weakness and its strength: it always fits market prices exactly.
??`,
      traps: R`The hazard rate is the probability of failing within a year :: Almost. With λ = 3% the yearly probability is 1 − e^(−0.03) = 2.96%. With large λ the difference matters.
Market-implied probabilities are forecasts :: They are higher than observed frequencies, because they contain a premium.
The 10-year probability is ten times the yearly one :: Only survivors can fail, so it is less.`,
      try: R`A bond has a spread of 3.5% and an expected recovery of 30%. (a) Hazard rate? (b) Probability of failure within four years? (c) Probability of failing exactly in the fourth year?
++ Solution
1. $3.5/0.7=5\%$.
2. $1-e^{-0.20}=18.1\%$.
3. $e^{-0.15}-e^{-0.20}=0.8607-0.8187=4.2\%$.
++`,
      sum: R`1. Reduced-form models treat default as a random event with a certain rate and do not ask for reasons.
2. The hazard rate is the danger of failing in the next moment, given survival until now.
3. Survival probability falls like radioactive decay: S(t) = e^(−λt).
4. Hazard rate is about spread divided by one minus recovery, and several maturities give a whole curve.
5. Rates from market prices include a risk premium, so they are higher than historical frequencies.`,
      sym: R`s | Credit spread s | How much more the bond yields than a safe one. Here 1.8%.
\lambda_1 | Hazard rate of year 1 | Danger of failing during the first year.
\lambda_2 | Hazard rate of year 2 | Danger of failing during the second year, for those who survived the first.
R | Recovery R | The part of the money that comes back after a failure. Here 40%.`,
      viz: { crBulbs: root => Z.crowd(root, { title: 'Who is still alight?', note: 'Out of 100 companies. Each year the same part of the survivors fails.', sliders: [['t', 'Years', 0, 40, 1, 10, f(0)], ['l', 'Hazard rate', 0, 20, .5, 3, v => f(1)(v) + '%']],
        groups: v => { const s = 100 * Math.exp(-v.l * v.t / 100); return [['still burning', s, C.hot], ['gone out', 100 - s, C.soft]]; },
        out: v => `<span>Simple multiplication would say: <b>${f(0)(v.l * v.t)}</b> dark.</span><span>Fair spread with 40% recovery: <b>${f(1)(v.l * .6)}%</b></span>` }), crSurv: root => KT.tools.curves(root, 'How many are still alive?', 'Survival probability in percent', { x: [0, 20, 'Years'], y: [0, 100, 'Alive, %'], zero: false }, [
        ['λ = 3%', t => 100 * E(-.03 * t), 'Our company', 'After ten years 74 of 100 are alive, after twenty 55.'],
        ['3% of the start each year', t => 100 - 3 * t, 'The common mistake', 'Subtracting 3 each year exaggerates, because it lets companies fail that have already failed.'],
        ['λ = 10%', t => 100 * E(-.1 * t), 'A weak company', 'Half have failed after seven years.'],
        ['λ falls from 10% to 2%', t => 100 * E(-(.02 * t + .08 * 4 * (1 - E(-t / 4)))), 'Danger that fades', 'Many weak companies are in danger now, but safer if they survive the next years. The curve falls steeply and then flattens.']]) }
    },
    portfolio: {
      before: R`- Expected and unexpected loss: [credit risk from the ground up](@credit:basics).
- The bell curve: about 1 of 1,000 values lies more than 3.09 standard deviations below the average.`,
      ask: R`A bank has **1,000 loans** of the same size, each with a probability of default of **1%**. On average 10 fail. **How many fail in the worst year in a thousand?** One analyst says 20, another says 145. Both have calculated correctly.`,
      like: R`A thousand people are skating on a **frozen lake**. Each of them can fall on their own: bad balance, a loose lace. If this were all, about 1 in 100 would fall every day, and never very many at the same time.

But there is something that all of them have in common: **the ice**. On most days it is thick and hardly anybody has problems. One day in a thousand it is thin, and then it does not help anybody that they skate well.

The analyst who said "20" had looked only at the skaters. The analyst who said "145" had looked at the ice. Make the ice thinner and change how much depends on it:

<viz crIce>`,
      steps: R`### Step 1. The first analyst: everyone for themselves
If the loans are independent like coins, the number of failures fluctuates by only $\sqrt{1000\cdot0.01\cdot0.99}=3.1$. The worst year in a thousand brings about 20 failures. If this were true, banks would need hardly any capital.

### Step 2. The world: a common fate
In a recession everyone's customers disappear at the same time. So let the fate of each company consist of two parts:
%% One company in the one-factor model
X=\sqrt{\rho}\,M+\sqrt{1-\rho}\,Z || M is the state of the economy, the same for all. Z is the company's own luck. Both are standard normal numbers.
\rho=0.2 || How much weight the economy has: the **correlation**.
X<N^{-1}(0.01)=-2.33 || The company fails if its value falls below this limit. Then exactly 1% fail on average.
%%

### Step 3. Now hold the economy fixed
Suppose the economy is as bad as only once in 1,000 years: $M=-3.09$.
%% The probability of default in the worst year
\frac{-2.33+\sqrt{0.2}\cdot3.09}{\sqrt{0.8}}=-1.06 || How unlucky a company must be *itself* now in order to fail. Much less than before.
N(-1.06)=14.5\% || In this year 14.5% fail and not 1%.
%%
With 1,000 loans the private luck cancels out, so about **145** companies fail. This is the second analyst. The formula has a name, **Vasicek**, and it stands in the Basel rules for banks:
$$\text{WCDR}=N\!\left(\frac{N^{-1}(\text{PD})+\sqrt{\rho}\,N^{-1}(0.999)}{\sqrt{1-\rho}}\right)$$

### Step 4. Everything depends on the correlation
| Correlation | Average | Typical year (median) | Worst year in 1,000 |
|---|---|---|---|
| 0 | 1% | 1.0% | about 2% |
| 0.05 | 1% | 0.85% | 4.7% |
| 0.10 | 1% | 0.71% | 7.8% |
| 0.20 | 1% | 0.46% | 14.6% |

Look at two columns at once: with a higher correlation the **typical** year becomes *better* and the **worst** year far worse. The bank feels safe for longer and is hit harder.

<viz crVas>

### Step 5. How much capital?
%% From failures to capital
14.5\%\cdot0.60=8.7\% || Loss in the worst year with a loss given default of 60%.
1\%\cdot0.60=0.6\% || Expected loss, already in the price.
8.7-0.6=8.1\% || **Credit VaR**: this much of its own money the bank needs per 100 lent.
%%`,
      map: R`| On the lake | One-factor model | Our number |
|---|---|---|
| Thickness of the ice, the same for all | $M$ | −3.09 on the worst day in 1,000 |
| Skill and luck of one skater | $Z$ | different for each |
| How much depends on the ice | $\rho$ | 0.2 |
| Falling on a normal day | PD | 1% |
| Falling on the worst day | WCDR | 14.5% |

%% The formula in the language of the lake
X=\sqrt\rho\,M+\sqrt{1-\rho}\,Z || How firmly somebody stands: partly the ice, partly the person.
X<-2.33 || Whoever is below this line falls. On average it is 1 in 100.
M=-3.09 || Now the ice is given and very thin. For each skater only the own luck $Z$ is still open.
N(-1.06)=14.5\% || So many do not have enough luck of their own to make up for the thin ice.
%%
**Why does a typical day become better when the correlation rises?** The number of falls over a whole life is the same. If many of them happen on *one* terrible day, fewer remain for the others. That is dangerous: a long time of good days proves nothing. It may be the sign of a lake on which everything depends on the ice.

**A thousand skaters do not help against thin ice.** Diversification removes loose laces. It does not make the ice any thicker.

> Where the picture stops being true: in the model there is only one lake. In reality there are several, for industries and countries, and in a crisis they turn out to be connected under the snow.`,
      check: R`?? The correlation rises from 0.1 to 0.2. What happens to the expected loss?
- It doubles.
+ It stays the same.
- It falls.
= The average depends only on the PD. The correlation only decides how the failures are spread over good and bad years.
??
?? A bank says: "We are diversified, we have 500 loans." All are to hotels on one island. What do you say?
+ In the model the common factor has a very high weight here, so it is almost one single large loan.
- 500 is enough.
= The number of loans removes only private bad luck. A hurricane is not private.
??
?? Why can nobody check directly whether the 14.5% is right?
- Because the formula is secret.
+ Because it is about an event that happens once in a thousand years, and we have only a few decades of data.
= The result depends on the assumed correlation and on the shape of the distribution. Treat it as an order of magnitude.
??`,
      traps: R`Default correlation and asset correlation are the same :: The ρ in the formula concerns the hidden *values* of the companies. The correlation of the *failures* themselves is much smaller, only a few percent.
Many good years prove that the portfolio is safe :: With high correlation most years are good. That is what makes it dangerous.
Doubling the number of loans halves the risk :: Only the private part. The common part remains, however many loans there are.`,
      try: R`PD 2%, correlation 0.15, 99.9%. Use $N^{-1}(0.02)=-2.05$. (a) Worst-case default rate? (b) Credit VaR per 100 with an LGD of 45%?
++ Solution
1. $\frac{-2.05+0.387\cdot3.09}{0.922}=\frac{-0.854}{0.922}=-0.93$, and $N(-0.93)=17.7\%$.
2. $(17.7-2.0)\cdot0.45=7.1$ per 100.
++`,
      sum: R`1. Failures come together, because all companies depend on the same economy.
2. In the one-factor model a company's fate is a mixture of the economy and its own luck, with the correlation as weight.
3. In a large portfolio private luck cancels out, so the loss depends only on the state of the economy.
4. Correlation does not change the average, but it makes typical years better and the worst year much worse.
5. Credit VaR is the loss in the worst year minus the expected loss, and it rests on a correlation that can hardly be measured.`,
      sym: R`X | Hidden value X of a company | If it falls below a limit, the company fails.
M | Economy M | The common factor. A very negative value means a deep recession.
Z | Own luck Z | The part that concerns only this company.
\rho | Correlation ρ | The weight of the economy in the fate of each company.`,
      viz: { crIce: root => { const N = x => window.KTPlot.normCdf(x); Z.crowd(root, { title: 'A hundred skaters on the ice', note: 'Each fails with a probability of 1% on average over all days.', sliders: [['m', 'Ice (economy M)', -3.5, 2, .01, -3.09, v => (v < -2.3 ? 'very thin ' : v < -1 ? 'thin ' : v < 1 ? 'normal ' : 'thick ') + f(1)(v)], ['r', 'Depends on the ice (ρ)', 0, .6, .01, .2, f(2)]],
        groups: v => { const p = 100 * N((-2.326 - Math.sqrt(v.r) * v.m) / Math.sqrt(1 - v.r)); return [['fall today', p, C.bad], ['stay on their feet', 100 - p, C.water]]; },
        out: v => { const y = 1 / N(v.m); return `<span>${v.m < -.5 ? `Ice as bad as this or worse: one day in <b>${f(0)(y)}</b>.` : 'An ordinary day or better.'}</span><span>${v.r < .005 ? 'Without a common factor the ice does not matter at all.' : ''}</span>`; } }); }, crVas: root => { const d = (r, p = .01) => x => { x = max(x, .02) / 100; const inv = q => { let a = -6, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; N(m) < q ? a = m : b = m; } return a; }; const y = inv(x), c = inv(p); return sq((1 - r) / r) * E(.5 * y * y - .5 * ((c - sq(1 - r) * y) / sq(r)) ** 2) / 100; };
        KT.tools.curves(root, 'How often does a loss rate occur?', 'Large portfolio, average always 1%', { x: [0, 6, 'Failures in a year, %'], y: [0, 1.6, 'Frequency'], zero: false, fy: v => v.toFixed(1) }, [
          ['Correlation 0.02', d(.02), 'Nearly independent', 'All years look alike: about 1%.'],
          ['Correlation 0.10', d(.1), 'A common economy', 'The peak moves to the left, so most years are better than average. In return the curve has a tail to the right.'],
          ['Correlation 0.25', d(.25), 'A strong common economy', 'Usually hardly any failures at all, and sometimes very many. The average is still 1%.']]); } }
    },
    cds: {
      before: R`- Hazard rate and survival: [reduced-form models](@credit:intensity).
- Present value: 1 paid in two years at 3% is worth $1/1.03^2$ today.`,
      ask: R`You have lent a company 10 million for three years and are getting nervous. A bank offers you protection: you pay a yearly premium, and if the company fails, the bank pays what you lose. The probability of failing is **2% a year**, and **40%** would come back. **What premium is fair?**`,
      like: R`You insure a friend's **bicycle**. On the left pan of a pair of scales you put the premiums that the friend will pay you, year after year, but only *as long as the bicycle is still there*. On the right pan you put what you have to pay if it is stolen.

The fair premium is the one at which the scales are level. Nobody needs a formula for this, only patience: a little more on the left, a little less, until it fits.

<viz crScale>`,
      steps: R`### Step 1. Two sides of a scale
You pay premiums *as long as the company lives*. The bank pays once, *if it dies*. The fair premium makes both sides worth the same today.

### Step 2. The side of the payment (per 1 of protection, interest 3%)
%% What the bank pays on average
0.0200\cdot0.60\cdot0.971=0.0117 || Year 1: probability of failing, times loss, times discount factor.
0.0196\cdot0.60\cdot0.943=0.0111 || Year 2: only 98% are still alive, and 2% of them fail.
0.0192\cdot0.60\cdot0.915=0.0105 || Year 3.
0.0117+0.0111+0.0105=0.0333 || Together 3.33% of the amount protected.
%%

### Step 3. The side of the premium
%% What a premium of 1 a year is worth
0.980\cdot0.971+0.960\cdot0.943+0.941\cdot0.915=2.718 || Probability of living times discount factor, for each year. You pay only if the company is alive.
s\cdot2.718=0.0333 || Both sides equal.
s=1.22\% || The fair premium: **122,000 a year** for 10 million.
0.02\cdot0.60=1.2\% || The quick check: danger times loss. Almost the same.
%%

### Step 4. The company fails
A committee decides that it is a **credit event** (bankruptcy, missed payment, in some contracts also restructuring). An auction finds that the bonds are still worth 35. The bank pays you 65% of 10 million. Your premium ends.

<viz crCds>

### Step 5. A year later the mood is worse
The market now asks 2.18% for the remaining two years. You pay only 1.22%. Your contract is worth something, although nothing has happened:
$$(2.18\%-1.22\%)\cdot1.81\cdot10\text{ million}=173{,}000$$
Here 1.81 is the value of 1 a year for the two remaining years. This is again "new price minus old price".

### Step 6. In practice
The yearly premium is standardised to 1% or 5%, so that contracts can be traded easily. The difference to the fair premium is paid once at the start (**upfront**). And unlike insurance, you may buy protection without having lent anything. Then it is a bet on trouble.`,
      map: R`| Insurance | CDS | Our number |
|---|---|---|
| Premium pan | $s$ times the value of 1 a year while alive | $s\cdot2.718$ |
| Damage pan | probability times loss times discount factor | 3.33% |
| Premium at which the scales are level | fair spread $s$ | 1.22% |
| The bicycle is stolen | credit event | bankruptcy, missed payment |
| What the damaged bicycle is still worth | auction price | 35 |

**Why is 2.718 less than 3?** You will receive three premiums at most. But money in three years is worth less, and if the bicycle is stolen in the first year, the friend stops paying. So three years of premiums weigh only 2.718.

**Your old insurance becomes valuable.** You insured at 1.22%. A year later there are more thieves in the town, and new customers pay 2.18%. Nothing has been stolen from you. But you could sell your place in the old contract, for 0.96% a year over the two years that are left.

**Insurance without a bicycle.** With a CDS you may insure the *neighbour's* bicycle, although you do not own one. This is useful for prices, since everybody can say what they think about the danger. But it also means that somebody may be pleased when it is stolen.

> Where the picture stops being true: an insurer must hold reserves, and a supervisor checks this. In 2008 AIG had sold protection on hundreds of billions without such reserves, and the state had to pay the damage.`,
      check: R`?? The market suddenly fears for the company and the premium rises from 1.2% to 3%. Who gains?
+ Whoever has bought protection.
- Whoever has sold protection.
- Nobody before a failure happens.
= The buyer owns a cheap contract that others would now pay more for. The seller has the same amount as a loss.
??
?? You buy protection from a bank whose fate depends on the same industry as the company. What is the problem?
- The premium is too low.
+ If the company fails, the bank is probably in trouble too, exactly when you need it.
= This is wrong-way risk. An insurance is worth only as much as the insurer.
??
?? The standard premium is 1%, the fair one 1.22%. Who pays the upfront?
+ The buyer pays about 0.6% to the seller.
- The seller pays the buyer.
= The buyer pays 0.22% too little each year. In today's value 0.22% · 2.72 = 0.6%.
??`,
      traps: R`A CDS is an insurance contract :: Economically it is similar. But the buyer need not own the bond, and the seller need not hold reserves like an insurer.
The CDS spread is the probability of default :: Divide it by the loss given default. A spread of 1.2% with a loss of 60% means about 2%.
Premium of a CDS and spread of the bond must be equal :: Nearly. The difference is called the basis, and it opens when money is scarce or bonds cannot be borrowed.`,
      try: R`Danger 3% a year, recovery 40%, two years, no interest. (a) Value of the payment side? (b) Value of a premium of 1? (c) Fair premium?
++ Solution
1. $0.03\cdot0.6+0.0291\cdot0.6=0.01800+0.01746=0.03546$.
2. $0.97+0.9409=1.9109$.
3. $0.03546/1.9109=1.86\%$. The quick rule gives 1.8%.
++`,
      sum: R`1. In a credit default swap one side pays a regular premium, and the other pays the loss if a named company fails.
2. The fair premium makes the present value of the premiums equal to the present value of the possible payment.
3. A good approximation is hazard rate times loss given default.
4. The value of an existing contract is the difference between new and old premium times the value of 1 a year.
5. Protection is only as good as the seller, and a buyer without a loan is making a bet.`,
      sym: R`s | Fair premium s | The yearly payment with which both sides are worth the same.`,
      viz: { crScale: root => Z.scale(root, { title: 'Look for the fair premium', note: 'Values today, per 100 of protection. PD 2% a year, 60% lost in a failure, three years.', names: ['Premiums', 'Damage'], max: 6, sens: 2, eps: .012, sliders: [['s', 'Premium a year', .1, 2.2, .001, .8, v => f(2)(v) + '%']], buttons: [['Find the balance', (s, show, go) => go({ s: 1.225 }, 800)]],
        left: v => [['premiums', v.s * 2.718, C.water]], right: () => [['damage', 3.33, C.bad]],
        out: v => { const d = v.s * 2.718 - 3.33; return `<span>${Math.abs(d) < .012 ? `<b style="color:${C.ok}">Level.</b> The fair premium is 1.22% a year.` : d > 0 ? 'Too dear: the seller of protection gets a present.' : 'Too cheap: nobody would sell protection at this price.'}</span>`; } }), crCds: root => KT.tools.walk(root, 'The company fails in the third year', 'Your cash flows with protection for 10 million', [
        ['Year 1', 'The company is alive. You pay the premium.', 'Premium, year 1', '−122,000'],
        ['Year 2', 'Still alive, another premium.', 'Premium, year 2', '−122,000'],
        ['Year 3: failure', 'You pay the part of the premium up to the day of the failure, here half a year.', 'Accrued premium', '−61,000'],
        ['The loan', 'From the loan itself you receive 35%, and the rest is lost.', 'Loss on the loan', '−6,500,000'],
        ['The protection', 'The bank pays exactly this loss.', 'Payment of the CDS', '+6,500,000'],
        ['The result', 'You have paid 305,000 for sleeping well. Without protection it would have been 6.5 million.', 'Together', '−305,000']]) }
    },
    exposure: {
      before: R`- How a swap gets a positive or negative value over time: [swaps](@derivs:swaps).`,
      ask: R`You have two contracts with the same partner. In a year their values may look like this (in millions, all four cases equally likely):

| Case | Contract 1 | Contract 2 |
|---|---|---|
| 1 | +12 | −9 |
| 2 | +4 | +2 |
| 3 | −3 | +5 |
| 4 | −10 | −4 |

**How much do you lose if the partner goes bankrupt in a year?** With a loan the answer would be simple. Here even the direction is uncertain.`,
      like: R`You and a friend often lend each other money. On your list stands: *he owes me 12 for the concert, I owe him 9 for the dinner.* Then he goes bankrupt.

If the administrator treats each line on its own, you must pay the 9 in full and may queue for the 12. If you had agreed "**only the total counts between us**", there is only a claim of 3. The same friend, the same debts, a quarter of the damage, because of one sentence that you both signed.

Switch the sentence on and off. Then add a rule for collateral: *whatever is above a certain amount must be handed over in the evening.*

<viz crTab>`,
      steps: R`### Step 1. One contract, two directions
If contract 1 is worth +12 and the partner fails, you lose 12. If it is worth −10, *you* owe something, and you must still pay it to the administrator. You do not gain from the bankruptcy.
$$\text{exposure}=\max(\text{value},\,0)$$

### Step 2. Without netting: contract by contract
%% Sum of the positive values
\text{case 1: }12+0=12 || The −9 does not help you: you must pay it in full.
\text{case 2: }4+2=6 || Both are claims.
\text{case 3: }0+5=5 || Only the second.
\text{case 4: }0+0=0 || You owe in both.
\frac{12+6+5+0}{4}=5.75 || The average: **expected exposure** (EE).
%%

### Step 3. With netting: first add, then look
A legal agreement says: in a bankruptcy only the total counts.
%% The sum first
\max(12-9,0)=3,\quad\max(4+2,0)=6,\quad\max(-3+5,0)=2,\quad\max(-14,0)=0 || The four cases.
\frac{3+6+2+0}{4}=2.75 || Expected exposure has more than halved, by one signature.
%%

### Step 4. With collateral
If in addition both sides post collateral every day for the current value, only what can move in the **last few days** before the bankruptcy remains, for example 1 instead of 6.

### Step 5. The bad case
The average is used for *pricing*. For *limits* one asks: what is the amount that is exceeded only in 5% of cases? This is the **potential future exposure (PFE)**. Here, with only four cases, it would be 6 with netting and 12 without.

### Step 6. The shape over time
<viz crExp>
The hill of the interest rate swap has two causes. At first it rises, because rates have more and more time to move away. Then it falls, because fewer and fewer payments are left. With a currency swap the principal is exchanged at the end, so the second cause is missing.`,
      map: R`| Among friends | Counterparty risk | Our number |
|---|---|---|
| "He owes me" | positive value | exposure |
| "I owe him" | negative value | exposure zero, not minus |
| Only the total counts | netting agreement | 5.75 becomes 2.75 |
| Handing over a pledge every evening | variation margin | only the last days remain |
| The worst evening in twenty | potential future exposure | 6 with netting |

The sign $\max(\text{value},0)$ stands for a small injustice: **if he goes bankrupt, my claims shrink, but my debts do not.**

**Why does a swap look like a hill?** Think of a dog on a long lead that you let go for a walk of ten years. At the beginning it is beside you. In the middle of the walk it can be far away. At the end it must be home again, since there are no more payments left. The largest distance is somewhere in the middle. With a currency swap the dog has to bring back a heavy ball at the end, the principal, and so it may still be far away on the last evening.

> Where the picture stops being true: friends owe each other small amounts. Two large banks have thousands of contracts, and whether the sentence "only the total counts" really holds in court depends on the country. That is why banks pay for legal opinions about it.`,
      check: R`?? You have *sold* an option and received the premium. What is your exposure to the buyer?
- The value of the option.
+ Zero.
- The premium.
= From now on only you can owe something. The buyer, on the other hand, has a large exposure to you.
??
?? Two contracts always move in exactly the same direction. What does netting bring?
- The most possible.
+ Nothing.
= Netting helps only if one contract is positive while the other is negative. The lower the correlation, the greater the benefit.
??
?? What danger does daily collateral *not* remove?
+ The movement between the last payment and the moment when the position has been replaced.
- The current value of the contracts.
= This time of usually ten days is called the margin period of risk. In addition collateral must be found in cash, which creates a liquidity risk.
??`,
      traps: R`The exposure is the notional :: It is the *value* of the contract, usually a few percent of the notional.
A swap that is worth zero is without counterparty risk :: Today yes. Over its life it can become worth something.
Netting works everywhere :: Only where the law recognises it. In some countries an administrator may pick the contracts that are good for the bankrupt party.`,
      try: R`Values in four equally likely cases: contract A +8, +1, −2, −6 and contract B −5, +3, +4, −1. Calculate the expected exposure without and with netting.
++ Solution
1. Without: case 1: 8, case 2: 4, case 3: 4, case 4: 0. Average 4.0.
2. With: 3, 4, 2, 0. Average 2.25.
++`,
      sum: R`1. With derivatives the amount at risk is uncertain, and it is the positive value of the contracts at the moment of default.
2. Expected exposure is the average of the positive values and is used for pricing, potential future exposure is a bad case and is used for limits.
3. Netting allows only the total to count, and it helps most when contracts move against each other.
4. Collateral reduces exposure to the movement of the last few days, but it needs cash at once.
5. Each product has its shape over time: a hill for interest rate swaps, a steady rise for currency swaps, zero for sold options.`,
      viz: { crTab: root => { const P = [[12, -9], [4, 2], [-3, 5], [-10, -4]]; Z.bars(root, { title: 'What do you lose if the partner fails?', note: 'Four equally likely cases, in millions.', max: 12, sliders: [['n', 'Only the total counts', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no'], ['k', 'Collateral above', 0, 12, 1, 12, v => v > 11.5 ? 'none' : f(0)(v)]],
        rows: v => { const e = P.map(([a, b]) => { const x = v.n > .5 ? Math.max(a + b, 0) : Math.max(a, 0) + Math.max(b, 0); return v.k > 11.5 ? x : Math.min(x, v.k); }); return [...e.map((x, i) => [`Case ${i + 1}: values ${sg(0)(P[i][0])} and ${sg(0)(P[i][1])}`, x, f(0)(x), C.water]), ['Average: expected exposure', (e[0] + e[1] + e[2] + e[3]) / 4, f(2)((e[0] + e[1] + e[2] + e[3]) / 4), C.hot]]; },
        out: v => `<span>${v.n > .5 ? 'One signature has more than halved the average.' : 'Without the sentence the −9 does not help you.'}</span>` }); }, crExp: root => KT.tools.curves(root, 'The silhouette of a contract', 'Expected exposure over a life of ten years, in percent of the notional (schematic)', { x: [0, 10, 'Years'], y: [0, 14, 'Expected exposure, %'], zero: false }, [
        ['Interest rate swap', t => 1.15 * sq(t) * (10 - t) / 6, 'A hill', 'First the uncertainty grows, then the remaining payments shrink. The top lies at about a third of the life.'],
        ['Currency swap', t => 4 * sq(t), 'A slope', 'The principal is still outstanding on the last day. So the exposure grows until the end, and it is several times larger.'],
        ['Swap with daily collateral', t => t < .1 || t > 9.9 ? .3 : .55 * (10 - t) / 10 + .15, 'A thin layer', 'Only the movement of a few days remains. This is why collateral has become the rule.']]) }
    },
    cva: {
      before: R`- Expected exposure over time: [exposure and its mitigation](@credit:exposure).
- Probability of default and survival: [reduced-form models](@credit:intensity).`,
      ask: R`Two customers want the same three-year swap from your bank. The first is rock-solid. The second fails with a probability of **2% a year**. The expected exposure is **1.0, 1.5 and 0.8 million** in the three years, and in a failure 60% are lost. **How much less is the swap with the second customer worth to you?**`,
      like: R`Two people want to **borrow your car** for three years and pay you for it. The first is as reliable as a clock. The second is nice, but once in fifty years such people vanish together with the car. You would lend to both, but you would ask the second one for a little more. How much more?

You go through the years in your mind. *How much of my property would he have in this year? How likely is it that he vanishes in exactly this year? How much would I never see again?* Multiply, and add up the three years. This is the CVA. There is nothing more in the formula.

<viz crCar>

Then move the last slider. It asks: is he more likely to vanish exactly when the car is full of valuable things?`,
      steps: R`### Step 1. It is an expected loss, only spread over time
For each year ask three questions: how much would the customer owe me then (exposure)? How likely is a failure in exactly this year? How much is lost? Then bring the answer to today.
%% CVA year by year
1.0\text{m}\cdot2.00\%\cdot0.6\cdot0.97=11{,}640 || Year 1: exposure, probability, loss, discount factor.
1.5\text{m}\cdot1.96\%\cdot0.6\cdot0.94=16{,}580 || Year 2: 2% of the 98% who are still there.
0.8\text{m}\cdot1.92\%\cdot0.6\cdot0.91=8{,}390 || Year 3.
11{,}640+16{,}580+8{,}390\approx36{,}600 || The sum: **credit valuation adjustment**.
\text{CVA}=(1-R)\sum_i\text{EE}(t_i)\cdot\text{PD}(t_{i-1},t_i)\cdot D(t_i) || The same with letters.
%%
The swap with the second customer is worth **36,600 less**. So the bank asks this customer for a slightly worse rate.

<viz crCva>

### Step 2. What moves the CVA?
Three things, and each can change overnight:
- the customer's **credit spread** (probability),
- the **market** (exposure): rates move, and the swap becomes valuable,
- the **time** left.

So CVA is itself a trading position with its own risk. In the crisis of 2008 about two thirds of the losses from counterparty risk came not from failures but from rising CVA. Large banks have a **CVA desk** that hedges this.

### Step 3. The most dangerous assumption
We multiplied exposure and probability as if they had nothing to do with each other. But imagine you buy protection against Russian companies from a Russian bank. If these companies are in trouble, the protection becomes valuable (large exposure), and at the same time the bank becomes shaky. Both rise *together*. This is **wrong-way risk**, and simple multiplication then gives far too small a number. With an oil producer who has sold oil forward it is the other way round: if it owes you something, the oil price is high, and the producer is doing well (**right-way risk**).

### Step 4. The mirror
The customer calculates in the same way, about *you*. What is a loss to them is a gain to you: your own possible failure makes your debts cheaper. This is **DVA**. It leads to a strange result: if your bank becomes *less* trustworthy, its reported profit rises. Accountants have therefore moved it out of the profit.

### Step 5. The rest of the family
A contract without collateral must be financed (**FVA**), capital must be held for it (**KVA**), initial margin costs money (**MVA**). Together they are called **XVA**. The price of a long swap today is a riskless value plus a handful of such corrections.`,
      map: R`| With the car | In the formula | Year 1 |
|---|---|---|
| What he has of yours in this year | expected exposure EE | 1.0 million |
| He vanishes in exactly this year | PD of the year | 2.00% |
| What you never see again | $1-R$ | 60% |
| Money later is worth less | discount factor $D$ | 0.97 |
| Product | one part of the CVA | 11,640 |

**Wrong way and right way.** You lend your umbrella. If the borrower tends to disappear *when it rains*, you lose it just when you need it most: wrong-way risk. If he only ever disappears in sunshine, the loss hardly hurts: right-way risk. The formula multiplies as if rain and disappearing had nothing to do with each other.

**The mirror (DVA).** Your friend looks at you in the same way. He thinks: "Perhaps *you* will vanish, then I need not give back what I owe." For you this counts as a gain. It is a strange kind of happiness: your debts become lighter because people trust you less.

**XVA is the price list of a garage.** The car itself has a price. Then come the lines for insurance (CVA), petrol in advance (FVA), the parking space (KVA) and the deposit (MVA). Whoever compares only the price of the car is surprised by the bill.

> Where the picture stops being true: you would notice a missing car. CVA moves every day without anybody vanishing. Two thirds of these losses in 2008 came from the mere fact that people were trusted *less*.`,
      check: R`?? The customer's credit spread doubles, everything else stays the same. What happens to the CVA?
+ It roughly doubles, and the bank reports a loss, although nobody has failed.
- Nothing, as long as the customer pays.
- It halves.
= CVA is a market value. This is how most counterparty losses of 2008 came about.
??
?? With daily collateral the expected exposure falls to a tenth. What about the CVA?
- It stays the same.
+ It also falls to about a tenth.
= Exposure enters the formula as a factor. In return new costs arise from providing the collateral.
??
?? An airline has bought oil forward from you. When is its danger of failing greatest, and who owes whom then?
+ At a low oil price the forward has a loss for the airline, so it owes you. If the low price comes with a recession, the airline is weak just then: wrong-way risk.
- At a high oil price, and then it owes you.
= At a high oil price the airline suffers in its business, but then *you* owe *it*. The dangerous case is the recession with cheap oil and empty aircraft.
??`,
      traps: R`CVA is a reserve for failures that have happened :: It is a price for possible failures and changes daily with the market.
Without failures CVA costs nothing :: Its fluctuation goes through the profit every day.
DVA is a real gain :: You could realise it only by failing, or by buying back your own cheap debts.`,
      try: R`Two years. Expected exposure 2.0 and 1.0 million, probability of default 3% in the first and 2.9% in the second year, recovery 40%, discount factors 0.96 and 0.92. (a) CVA? (b) With a netting agreement the exposure halves. What is the agreement worth?
++ Solution
1. Year 1: $2.0\text{m}\cdot0.03\cdot0.6\cdot0.96=34{,}560$. Year 2: $1.0\text{m}\cdot0.029\cdot0.6\cdot0.92=16{,}008$. Together 50,568.
2. The CVA halves too, so the agreement is worth about 25,300.
++`,
      sum: R`1. CVA is the price of the possibility that the partner fails while owing you something.
2. It is the sum over time of expected exposure times probability of default times loss, discounted.
3. It changes with the partner's credit spread and with the market, so it is itself a risk that must be managed.
4. If exposure and probability rise together (wrong-way risk), the simple formula is far too low.
5. DVA is the mirror image for one's own default, and funding, capital and margin add further corrections.`,
      viz: { crCar: root => Z.bars(root, { title: 'What does an unreliable partner cost?', note: 'Three-year swap, 60% lost in a failure. In thousands.', max: 60, sliders: [['p', 'Fails, per year', 0, 6, .1, 2, v => f(1)(v) + '%'], ['w', 'Exposure in a failure', .5, 2.5, .1, 1, v => v > 1.05 ? f(1)(v) + '× wrong way' : v < .95 ? f(1)(v) + '× right way' : 'as usual']],
        rows: v => { const q = v.p / 100, x = [1, 1.5, .8].map((e, i) => 1000 * e * v.w * q * (1 - q) ** i * .6 * [.97, .94, .91][i]), s = x[0] + x[1] + x[2]; return [...x.map((a, i) => [`Year ${i + 1}`, a, f(1)(a), C.water]), ['Together: the CVA', s, f(1)(s), C.hot]]; },
        out: v => `<span>The swap is worth this much less than with a rock-solid partner.</span>${v.w > 1.05 ? '<span>Rain and disappearing come together: the simple formula would be too small.</span>' : ''}` }), crCva: root => KT.tools.walk(root, 'From exposure to CVA', 'Three years, probability of default 2% a year', [
        ['Year 1', 'The customer would owe you 1.0 million on average. In 2 of 100 cases it fails this year, and 60% are lost.', 'Year 1', '11,640', 70],
        ['Year 2', 'The exposure is highest here, at 1.5 million, so this year contributes most.', 'Year 2', '16,580', 100],
        ['Year 3', 'Few payments are left. The exposure is only 0.8 million.', 'Year 3', '8,390', 51],
        ['Together', 'This is the price of the customer’s weakness. The solid customer does not pay it.', 'CVA', '36,610', 100]]) }
    },
    country: {
      before: R`- Credit spread and default: [credit risk from the ground up](@credit:basics).
- The expected return on a share: riskless rate plus beta times the market premium.`,
      ask: R`Two breweries are equally good: same sales, same debts, same management. One works in a stable country, the other in a country whose government bonds pay **3%** more. **How much more return should you demand from the second one?** Is 3% right, or more, or less?`,
      like: R`Take two seeds of the same **apple tree**. Plant one in good garden soil, the other on a slope where every few years the ground slides. The trees are twins. But would you pay the same for them?

The company is the tree, the country is the soil. The soil can do something to the tree for which the tree is not to blame.

And now comes the point of this lesson: what matters is not where the *trunk* stands, but **where the roots draw their water**. A tree in the garden with half of its roots under the slope needs a surcharge as well.

<viz crTree>`,
      steps: R`### Step 1. What can the place do to a good company?
The government fixes prices. The currency loses half of its value. Profits may no longer be sent abroad. A court decides for the minister's brother. None of this is in the balance sheet. This is **country risk**. A part of it is **sovereign risk**: that the state itself does not pay.

### Step 2. Start with the state
Its bonds pay 3% more than safe bonds in the same currency. The market has already done part of the work for us.

### Step 3. Shares fluctuate more than bonds
In this country shares fluctuate by 24% a year, government bonds by 16%.
%% Country risk premium for shares
3\%\cdot\frac{24}{16}=4.5\% || The surcharge grows in proportion to the fluctuation.
%%

### Step 4. How much does it concern *this* company?
%% Expected return
4\%+1.2\cdot5\%=10\% || Brewery in the safe country: riskless rate, beta 1.2, market premium 5%.
4\%+1.2\cdot5\%+4.5\%=14.5\% || The other brewery, if it sells everything at home.
4\%+1.2\cdot5\%+0.4\cdot4.5\%=11.8\% || If it earns only 40% of its sales in this country and exports the rest.
%%
<viz crLand>
What counts is not where the headquarters are but **where the money is earned**. A European brewery that sells 40% in the difficult country also needs a surcharge.

### Step 5. Why does a state not pay?
You cannot auction off its palace. A state pays as long as *not* paying is more expensive: no new loans, a banking crisis at home, loss of trade. In hard times this calculation tips. So two questions: *can* it pay, and does it *want* to?

### Step 6. What to look at
- Debt compared with output, and even more important: **interest compared with tax revenue**.
- **In which currency?** Its own can be printed, dollars cannot.
- Foreign exchange reserves, and how much is due soon.
- Institutions and history. Japan lives with debts of about 250% of output, others have failed at 50%.`,
      map: R`| In the garden | Country risk | Our number |
|---|---|---|
| Soil | country | spread of the state 3% |
| Leaves move more than the trunk | shares fluctuate more than bonds | 24 against 16 |
| Surcharge for the soil | country risk premium | $3\%\cdot\frac{24}{16}=4.5\%$ |
| Part of the roots that lies there | share of sales | 100% or 40% |
| Surcharge for this tree | exposure times premium | 4.5% or 1.8% |

**Why multiply by 24/16?** The state's bonds and the shares stand in the same wind. The bonds are the trunk and sway by 16, the shares are the crown and sway by 24. Whoever sits in the crown wants one and a half times the pay for the same wind.

**Why does a state pay at all?** It is like the guest who comes to the same pub every evening. Nobody can take the shirt off his back. But if he does not pay, he will not get anything more, and it is the only pub in the village. So he pays *as long as another evening is worth more to him than the bill*.

**In its own currency or in dollars?** In the first case the guest may print his own beer vouchers. He will always "pay", but the vouchers may become worthless. In the second case he must bring something that he cannot print.

> Where the picture stops being true: soil does not change overnight. An election, a coup or a sudden stop of foreign money can turn garden soil into a slope within a week.`,
      check: R`?? A state has debts of 60% of output, mostly in dollars, and few reserves. Another has 120%, all in its own currency. Which one is in greater danger of a formal default?
+ The first.
- The second.
= It cannot print dollars, and a falling currency makes its debts grow. The second can always pay, though perhaps in money of less value.
??
?? Which measure reacts fastest?
- The rating.
+ The market price: spread or CDS.
- The debt ratio.
= Prices change by the second, sometimes hysterically. Ratings are slower and more thorough.
??
?? An investor holds shares from 40 countries. Is country risk gone?
- Yes, it is diversified away.
+ Only partly. Crises of emerging markets often come together.
= In a worldwide flight to safety the correlations rise, and this common part deserves a premium.
??`,
      traps: R`Country risk is a matter of the passport :: It is a matter of sales, factories and debts. A company listed in London may earn everything in Nigeria.
A state cannot go bankrupt in its own currency :: It has happened several times, because the alternative was runaway inflation.
Add the country premium *and* reduce the expected cash flows for the same danger :: Then you count it twice. Do one or the other.`,
      try: R`Government spread 5%, share volatility 30%, bond volatility 20%. A company earns a quarter of its sales in this country. Riskless rate 3%, beta 0.9, market premium 5%. Expected return?
++ Solution
1. Country premium: $5\cdot30/20=7.5\%$.
2. $3+0.9\cdot5+0.25\cdot7.5=3+4.5+1.9=9.4\%$.
++`,
      sum: R`1. Country risk is everything that can hurt a company because of the place and not because of its own mistakes.
2. States pay as long as default is more expensive for them, so ability and willingness both count.
3. Debt in foreign currency is more dangerous than debt in one's own.
4. For shares one starts with the government spread and scales it up by the ratio of the volatilities.
5. The surcharge should follow where a company earns its money, not where it is registered.`,
      viz: { crTree: root => Z.bars(root, { title: 'How much extra return for the soil?', note: 'Riskless rate 4%, beta 1.2, market premium 5%. Shares fluctuate 1.5 times as much as the bonds of the state.', max: 24, sliders: [['w', 'Sales in the difficult country', 0, 100, 5, 40, v => f(0)(v) + '%'], ['s', 'Spread of its bonds', 0, 9, .5, 3, v => f(1)(v) + '%']],
        rows: v => { const c = 1.5 * v.s, x = v.w / 100 * c; return [['Return for the business itself', 10, '10.0%', C.water], ['Surcharge for a company fully in this country', c, f(1)(c) + '%', C.soft], ['Surcharge for this company', x, f(1)(x) + '%', C.bad], ['Required return', 10 + x, f(1)(10 + x) + '%', C.hot]]; },
        out: v => `<span>${v.w < 3 ? 'No roots under the slope: no surcharge, wherever the headquarters are.' : 'The surcharge follows the roots, not the address.'}</span>` }), crLand: root => KT.tools.walk(root, 'From 10% to 14.5%', 'Return demanded for a brewery in the difficult country', [
        ['Riskless rate', 'What you get without any risk.', 'Riskless', '4.0%', 28],
        ['Business risk', 'Beta 1.2 times the premium of the world market of 5%.', '+ brewery', '10.0%', 69],
        ['The state', 'The surcharge on government bonds.', '+ government spread 3.0', '13.0%', 90],
        ['Shares fluctuate more', 'Multiplied by 24/16, the 3.0 become 4.5.', '+ share surcharge 1.5', '14.5%', 100]]) }
    },
    lending: {
      before: R`- PD, LGD and expected loss: [credit risk from the ground up](@credit:basics).
- How a borrower is analysed: [analysing a borrower](@credit:analysis).`,
      ask: R`A bank grants a loan of **1 million** for five years. Three years later the money is lost. In the investigation nobody finds bad luck, but five small omissions. **At which points of its life can a loan be saved, and what must the bank set aside at each stage?**`,
      like: R`Think of a loan as a **patient** and of the bank as a family doctor.

- *Before the operation* the doctor asks: what is this for, is it necessary, and what do we do if it goes wrong? (Purpose, first and second way out.)
- *The one who decides* is not the one who earns from the operation. (Separation of sales and risk.)
- *After the operation* most of the life is still ahead: regular check-ups. Weight, pulse, blood pressure. (Monitoring.)
- *The colour on the file*: green, yellow, red. Yellow does not mean ill. It means: come more often. (Stages 1, 2, 3.)

Hardly any patient dies of something that nobody could have seen. The signs were there, and nobody had time to look.`,
      steps: R`### Step 1. Before the money flows
- **Purpose**: "Working capital" may mean growth or a hole. Ask what the money is really for.
- **First way out**: from which income will the loan be repaid? **Second way out**: what if this fails?
- **Decision**: made by someone who does not earn from the volume. The adviser likes the customer and has targets. That is human, and therefore the two are separated.
- **Papers**: is the mortgage really registered? Money leaves only when everything is fulfilled.

### Step 2. The price
%% What the loan must bring
3.50\% || What the money costs the bank itself.
2.0\%\cdot45\%=0.90\% || Expected loss: PD times LGD.
1.00\% || Work and systems.
8\%\cdot12\%=0.96\% || The bank must hold 8% of its own capital, and its owners want 12% on it.
3.50+0.90+1.00+0.96=6.36\% || At a lower rate the loan destroys value, even if it is repaid.
%%

### Step 3. The longest phase: watching
Warning signs are rarely in the annual accounts, which are months old. They are in behaviour: the account is always at its limit, reports arrive late, the finance director has left. A loan that comes under observation early loses on average far less.

### Step 4. What must be set aside?
Modern accounting (IFRS 9) asks for provisions *before* anything has happened, in three stages.
%% One loan, three stages
2\%\cdot45\%\cdot1\text{m}=9{,}000 || **Stage 1**, healthy: the expected loss of the next year.
12\%\cdot45\%\cdot1\text{m}=54{,}000 || **Stage 2**, clearly weaker than at the start: the expected loss of the *whole remaining life*. Here a probability of 12%.
100\%\cdot45\%\cdot1\text{m}=450{,}000 || **Stage 3**, failed: what is really expected to be lost.
%%
<viz crStage>
The jump from stage 1 to stage 2 is the interesting one. The customer still pays on time, but the bank must already show a sixfold provision.

### Step 5. The great temptation
A customer cannot pay. The bank grants a new loan with which the old one is paid. On paper everything is in order. This is called **evergreening**, and whole countries have lost a decade in this way. The loss does not disappear. It grows in the dark.`,
      map: R`| At the doctor's | Loan | Our number |
|---|---|---|
| Healthy | stage 1: provision for one year | 9,000 |
| Something is wrong, still on his feet | stage 2: for the whole remaining life | 54,000 |
| In intensive care | stage 3 | 450,000 |
| Price of the treatment | interest rate of 6.36% | cost, expected loss, work, capital |

**Why does the provision jump sixfold at yellow, although the patient still walks?** With the healthy patient one asks: "What can happen before the next check-up?" With the yellow one: "What can happen in the rest of his life?" It is not the patient who has become six times as ill. The *question* has become longer.

**Damp behind the wallpaper.** Evergreening is painting over a damp patch. In the evening the room looks as good as new. The water keeps running in the wall, and the next time not the wallpaper but the beam has to be replaced. Whoever paints knows it. Whoever only sees the room (the balance sheet) does not.

**What does "the loan destroys value although it is repaid" mean?** You drive a friend to the airport for 5, but petrol, wear and your time cost 6.36. The friend pays honestly and on time, and you are still poorer.

> Where the picture stops being true: a doctor wants the patient to get well. A bank may sometimes prefer to end the relationship early. For the customer who has only had one bad year this can be just the wrong moment.`,
      check: R`?? Which people should decide on a large loan?
- The adviser who knows the customer best.
+ A committee whose pay does not depend on the volume of loans.
= Knowledge of the customer goes into the application. The decision needs distance.
??
?? A loan has moved from stage 1 to stage 2. The customer has never missed a payment. Is that a mistake?
- Yes, provisions need a missed payment.
+ No. A clear worsening is enough.
= That is the point of the rule. Before 2018 banks had to wait for a loss event, and provisions came too late.
??
?? A bank lends at 5.8% although the calculation above gives 6.36%, "to keep the customer". What must be true for this to make sense?
+ Other business with this customer must bring at least the difference.
- Nothing, 5.8% is a profit, because the money costs 3.5%.
= Without other income the bank does not earn its cost of risk and capital.
??`,
      traps: R`A loan that is repaid was a good loan :: Perhaps it was only lucky, or too cheap. Judge the decision by what was known then.
Provisions are lost money :: They are money set aside. If the loan recovers, they are released.
Limits prevent business :: They prevent one single customer or one industry from being able to ruin the bank.`,
      try: R`Loan of 400,000, LGD 50%, one-year PD 1.5%, lifetime PD 8%. (a) Provision in stage 1 and stage 2? (b) By how much does the profit fall when the loan moves to stage 2?
++ Solution
1. Stage 1: $400{,}000\cdot0.5\cdot0.015=3{,}000$. Stage 2: $400{,}000\cdot0.5\cdot0.08=16{,}000$.
2. By the difference of 13,000, in the quarter of the move.
++`,
      sum: R`1. A loan is a chain from application to repayment, and banks usually fail at a gap in the chain, not through bad luck.
2. Those who sell loans must not be those who decide on them.
3. The interest rate must cover funding, expected loss, costs and the return on the capital held.
4. Provisions grow in three stages: loss of one year, loss of the whole life, actual loss.
5. Early warning signs lie in behaviour, and hiding bad loans with new ones only makes the loss larger.`,
      viz: { crStage: root => KT.tools.walk(root, 'The life of a loan of 1 million', 'Provision in the books of the bank', [
        ['The first day', 'The customer is healthy. Expected loss of one year.', 'Stage 1: healthy', '9,000', 2],
        ['After 18 months', 'Two large customers have left, and reports arrive late. The danger has clearly risen, although every payment has come.', 'Stage 2: weakened', '54,000', 12],
        ['After three years', 'The first payment is 90 days late: default. The bank counts on getting 55% back.', 'Stage 3: failed', '450,000', 100],
        ['After the sale of the collateral', 'It brought 600,000. The real loss is smaller than feared, and 50,000 are released.', 'Actual loss', '400,000', 89]]) }
    },
  });
})();
