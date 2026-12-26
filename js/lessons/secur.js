/* Vezetett leckék az értékpapírosítás moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, max = Math.max, min = Math.min;
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('secur', {
    process: {
      before: R`- What a loan is, and what loss given default means: [credit risk from the ground up](@credit:basics).`,
      ask: R`A bank has **1,000 car loans of 1 million in total**, which bring 7% interest. It needs money *today* and not over the next five years. A pension fund wants to invest but wants no risk. A hedge fund wants high returns and can bear losses. **How can one pool of ordinary loans satisfy all three?**`,
      like: R`A house by the river has **three floors**. In the cellar lives the hedge fund, on the ground floor the insurer, and on the upper floor the pension fund. When the river rises, the water always comes *from below*. The cellar is flooded first, and only when it is full does the ground floor get wet.

The house does not stop the river. There is not one drop less water. But the three have different risks, and they pay for that: whoever lives in the cellar has the lowest rent, which here means the highest return.

The water is the losses on the car loans. Let it rise:

<viz seHouse>`,
      steps: R`### Step 1. Sell the loans, not a promise
If the bank only promised "you will get the payments of these loans", an administrator could take the loans away if the bank failed. So the bank **really sells** them to an empty company that does nothing else than hold them, the **special purpose vehicle (SPV)**. From now on the bank may fail, and the loans are not touched.

### Step 2. The SPV needs money to pay the bank
It issues three classes of securities.
| Class | Amount | Interest | Who buys |
|---|---|---|---|
| Senior | 800,000 | 4% | pension fund |
| Mezzanine | 120,000 | 7% | insurer |
| Equity | 80,000 | what is left | hedge fund, often the bank itself |

### Step 3. The waterfall in a good year
All the money that comes in flows from top to bottom.
%% 1,000,000 at 7%
70{,}000 || Interest from the borrowers.
-5{,}000 || Collecting the payments (servicer) and administration come first.
-32{,}000 || Senior: 4% on 800,000.
-8{,}400 || Mezzanine: 7% on 120,000.
=24{,}600 || Left for equity. That is 31% on 80,000!
%%

### Step 4. Now with losses
Losses hit from bottom to top.
<viz seFall>

### Step 5. What has really happened?
The risk has not become smaller. It has been **sorted**. The average quality of the loans is medium. From it 80% very safe paper has been made, and the danger is concentrated in the last 8%. The bank has its money today, and each investor has what fits.

### Step 6. The weak point
A bank that sells every loan next week no longer looks so closely. This one sentence explains half of the crisis of 2008. Today the seller must usually keep at least 5% of the risk.`,
      map: R`| House by the river | Securitisation | Our number |
|---|---|---|
| The water | losses on the loans | 0 in a dry year |
| Cellar | equity tranche | the first 80,000 |
| Ground floor | mezzanine | the next 120,000 |
| Upper floor | senior tranche | everything above 200,000 |
| Rent advantage of the cellar | return of 31% | in a good year |
| The house stands on its own land | special purpose vehicle | does not belong to the bank |

**Why the own land matters.** If you put your bicycle into the neighbour's garage and the neighbour goes bankrupt, the bailiff may take the bicycle as well. So the loans are not left in the bank's garage. They get a garage of their own, and the bank hands over the key.

**Sorting, not shrinking.** A dairy lets milk stand until the cream is on top. Afterwards there is cream and there is skimmed milk, but there is not more fat than before. In the same way the risk of the loans is separated into a small, fat part and a large, thin one.

> Where the picture stops being true: everybody sees the river. The level of losses is known only to the one who collects the payments, and the one who has built the house knows the ground better than the tenants.`,
      check: R`?? The pool loses 100,000. Who loses how much?
- Everyone 10%.
+ Equity everything (80,000), mezzanine 20,000, senior nothing.
- The bank everything.
= Losses fill up the classes from below. The first 80,000 hit equity, the next 120,000 mezzanine.
??
?? The bank that sold the loans fails. What happens to the investors?
+ Nothing, if the sale was a real one.
- They lose everything.
- They become creditors of the bank.
= The loans belong to the SPV. Only the collection of payments must be taken over by somebody else.
??
?? Why may the senior class get a better rating than the bank itself?
- Because the rating agency is generous.
+ Because it depends only on the loans and on 20% of protection below it, not on the bank.
= This is why weaker banks and companies can borrow more cheaply through a securitisation.
??`,
      traps: R`Securitisation makes risk disappear :: It distributes it. If all loans were bad, nobody would be protected.
A tranche with a AAA rating is like a government bond with AAA :: Its danger is of another kind: it is safe in almost all worlds, and hit in exactly the worst one.
The highest interest is the best deal :: The equity class gets 31% only if there are no losses.`,
      try: R`Pool of 500, interest 8%, costs 2. Senior 400 at 4.5%, mezzanine 60 at 8%, equity 40. (a) What is left for equity in a good year? (b) The pool loses 55 of principal. Who bears it?
++ Solution
1. $40-2-18-4.8=15.2$, which is 38% on 40.
2. Equity loses its 40, mezzanine 15 of 60, senior nothing.
++`,
      sum: R`1. Securitisation turns future payments from many loans into money today.
2. The loans are really sold to an empty company, so that they do not depend on the fate of the seller.
3. Payments flow from top to bottom, and losses hit from bottom to top.
4. The risk of the pool is not reduced but sorted, into very safe and very risky classes.
5. Sellers who keep no risk become careless, so today they must usually keep a share.`,
      viz: { seHouse: root => Z.tub(root, { title: 'The water rises from below', note: 'Losses on loans of 1,000,000, in thousands. The house is drawn up to 300.', marks: [[80 / 300, 'top of the cellar (equity): 80'], [200 / 300, 'top of the ground floor (mezzanine): 200']], sliders: [['l', 'Losses', 0, 300, 5, 40, f(0)]], level: v => v.l / 300,
        out: v => { const e = min(v.l, 80), m = max(0, min(v.l - 80, 120)), s = max(0, v.l - 200); return `<span>Cellar loses <b>${f(0)(e)}</b> of 80</span><span>ground floor <b>${f(0)(m)}</b> of 120</span><span>upper floor <b>${f(0)(s)}</b> of 800</span><span>${s ? 'Now even the pension fund has wet feet.' : m ? 'The cellar is lost, the insurer is bailing out water.' : 'Only the hedge fund notices anything.'}</span>`; } }), seFall: root => KT.tools.walk(root, 'How much is left of the three classes?', 'Loss of the pool, and what remains of the money invested', [
        ['No loss', 'Everybody has everything.', 'Loss 0: equity / mezzanine / senior', '100 / 100 / 100%', 100],
        ['A normal year', '30,000 are lost. Only equity feels it, and it still earns something through its high interest.', 'Loss 30,000', '63 / 100 / 100%', 63],
        ['A bad year', '80,000 are lost. Equity is wiped out, all others untouched.', 'Loss 80,000', '0 / 100 / 100%', 0],
        ['A crisis', '170,000 are lost. The mezzanine class loses three quarters.', 'Loss 170,000', '0 / 25 / 100%', 0],
        ['A catastrophe', '280,000 are lost. Now the senior class loses too, but only 10%.', 'Loss 280,000', '0 / 0 / 90%', 0]]) }
    },
    mortgage: {
      before: R`- Present value: a payment later is worth less today.
- What an option is: a right without a duty. See [the kinds of options](@options:types).`,
      ask: R`You borrow **200,000** for 30 years at **4.5%** and pay about 1,013 a month. A year later new mortgages cost only 3%. In another world they cost 6%. **What do you do in each case, and how does the one who has lent you the money feel?**`,
      like: R`You have invited a guest who has a strange habit. **When the evening is pleasant for you, the guest leaves early. When you are tired and want to go to bed, the guest stays.**

The one who lends a mortgage always has this guest. If interest rates fall, the lender would love to keep the old 4.5%, and just then the borrower repays. If rates rise, the lender would love to have the money back, and just then the borrower stays to the last day.

The guest is not nasty. The guest only has a *right*, and uses it when it is useful. Move the rate and look at what the lender would have, and what the lender really has:

<viz seGuest>`,
      steps: R`### Step 1. Where does the monthly payment go?
%% The first month
200{,}000\cdot\frac{4.5\%}{12}=750 || Interest for one month.
1{,}013-750=263 || Only this much reduces the debt.
199{,}737\cdot\frac{4.5\%}{12}=749 || In the second month the interest is a little lower, and so the repayment a little higher.
\dots\ 160{,}179 || After ten years, a third of the time, you still owe 80% of the loan.
%%

### Step 2. Rates fall to 3%
You take out a new loan at 3% and repay the old one. The lender gets 200,000 back and must now lend it at 3%. Without your right to repay, the 1,013 a month would have been worth **240,000**. You have taken 40,000 away from the lender, and the contract allows it.

### Step 3. Rates rise to 6%
You do nothing. Who would give up a loan at 4.5%? For the lender your payments are now worth only **169,000**. The lender would like to have the money back, but does not get it.

> Whatever interest rates do, the moment of repayment is wrong for the lender. The borrower holds an option, and the lender has sold it.

<viz seNeg>

### Step 4. How fast do people repay?
Not everybody calculates. Some move house regardless of rates (about 6% a year). Some do not notice, or would not get a new loan. So one measures the speed of thousands of loans: **CPR** is the share repaid early in a year. At old rates about 6%, with a rate advantage of 1.5 points 30 to 40%.

### Step 5. A bundle of such loans
A **mortgage-backed security** passes on what comes in. In the US an agency often guarantees that nobody defaults. Then the only danger left is the *timing*. Investors want extra interest for it. How much of this extra is only the price of the option they have sold? That is what the **option-adjusted spread** finds out: simulate thousands of paths of interest rates, let the borrowers react in each of them, and see which surcharge remains.`,
      map: R`| The evening | Mortgage | Our number |
|---|---|---|
| The guest may leave at any time | right of early repayment | option of the borrower |
| Leaves when it is pleasant | rates fall to 3% | 240,000 becomes 200,000 |
| Stays when you are tired | rates rise to 6% | 169,000 |
| Some leave whatever happens (last bus) | house moves | CPR about 6% |
| Extra pay for the host | spread of the MBS | option-adjusted after taking off the option |

**Why does the debt fall so slowly at the start?** Think of **emptying a bath with the tap still running**. In the first month 1,013 flow out, but 750 of it only balance what runs in as interest. The level falls by 263. The lower the level, the less runs in, and at the end the bath empties quickly.

**A bundle of a thousand guests** is easier to host than one. You do not know who will leave, but you know roughly how many leave when it rains. That is what CPR measures. But the weather is the same for all of them: if rates fall, they all stand up at once.

> Where the picture stops being true: guests do not calculate. Borrowers do not calculate perfectly either, and this is the luck of the lender. If everybody repaid at exactly the right moment, such loans would have to cost much more.`,
      check: R`?? Mortgage rates fall by two points. What happens to the duration of a mortgage bond?
- It rises, as with every bond.
+ It falls, because the money comes back sooner.
- It stays the same.
= That is why the price hardly rises any more. This is called contraction risk.
??
?? A pool consists of borrowers who did not refinance the last time rates were low. What do you expect?
+ They will react less this time too.
- They will all refinance now.
= The quick ones are already gone. Those who are left are slow or not able to. This is called burnout.
??
?? Why does a mortgage bond yield more than a government bond, although an agency guarantees the payments?
- Because of the danger of default.
+ Because the investor has sold the borrowers an option.
- Because of its size.
= The extra yield is the premium for this option, plus something for the effort of understanding it.
??`,
      traps: R`After half of the time half of the loan is repaid :: With equal monthly payments interest dominates at first. After 15 of 30 years about two thirds are still owed.
A higher yield means a better bond :: Compare after deducting the value of the option.
Prepayments are bad for the borrower :: They are the borrower's *right* and advantage. They are bad for the lender.`,
      try: R`A loan of 120,000 at 6% for 20 years costs 859.72 a month. (a) Interest and repayment in the first month? (b) How much is still owed after the second month? (c) Rates fall to 4%. Who wants what?
++ Solution
1. Interest $120{,}000\cdot0.005=600$, repayment 259.72. Debt 119,740.28.
2. Interest 598.70, repayment 261.02. Debt 119,479.26.
3. The borrower wants to refinance. The lender would like to keep the 6%, but cannot prevent it.
++`,
      sum: R`1. With an annuity the monthly payment is constant, mostly interest at first and mostly repayment at the end.
2. The borrower may usually repay early, and this right is an option sold by the lender.
3. When rates fall, the money comes back too soon, and when they rise, too late: negative convexity.
4. Prepayment speed is measured by CPR or PSA and depends on rates, season, age and burnout.
5. The option-adjusted spread is the extra yield left after the value of this option has been deducted.`,
      viz: { seGuest: root => Z.bars(root, { title: 'What is the loan worth to the lender?', note: 'Loan of 200,000 at 4.5% for 30 years, 1,013 a month. In thousands.', max: 300, sliders: [['y', 'Rate for new mortgages', 1.5, 9, .1, 3, v => f(1)(v) + '%']],
        rows: v => { const m = v.y / 1200, p = 1.01337 * (1 - (1 + m) ** -360) / m, q = min(p, 200); return [['If the guest had to stay', p, f(0)(p), C.water], ['With the right to leave', q, f(0)(q), C.hot], ['Taken away by the right', p - q, f(0)(p - q), C.bad]]; },
        out: v => `<span>${v.y < 4.45 ? 'Pleasant evening: the guest gets up and leaves.' : v.y > 4.55 ? 'You are tired: the guest orders another coffee.' : 'At 4.5% it makes no difference.'}</span>` }), seNeg: root => { const a = 1013.37, V = y => a * (1 - (1 + y / 1200) ** -360) / (y / 1200) / 2000, cap = y => { const v = V(y); return v <= 92 ? v : 92 + 13 * (1 - Math.exp(-(v - 92) / 13)); }; KT.tools.curves(root, 'What is the loan worth to the lender?', 'Per 100 lent, 30 years at 4.5%', { x: [1.5, 8, 'New mortgage rate, %'], y: [60, 150, 'Value'], zero: false }, [
        ['No right to repay early', V, 'An ordinary bond', 'When rates fall, the value rises more and more steeply. This is positive convexity.'],
        ['With the right to repay', cap, 'The real mortgage', 'When rates fall, people repay. The value hardly rises above 100, because the money comes back at 100.'],
        ['The option of the borrowers', y => V(y) - cap(y) + 60, 'The gap', 'The distance between the two curves (drawn from the lower edge) is what the borrowers’ right is worth. The lower the rates, the more.']]); } }
    },
    cmo: {
      before: R`- Prepayment and why its speed is uncertain: [mortgages and mortgage-backed securities](@secur:mortgage).`,
      ask: R`A pool of mortgages of **300** repays about **30 a year**, so it lasts ten years. But if rates fall, it repays 60 a year, and if they rise, only 20. Three investors look at it. **A** needs the money in about three years, **B** in the middle, **C** wants to invest for long. **How can one divide the pool so that each gets roughly what fits?**`,
      like: R`A theatre is over, and 300 people want to get out through one door. If everybody pushes, nobody knows when they will be outside. So the theatre lets them out **row by row**: first the front rows, then the middle, then the back. The door is no wider than before. But everybody in the front knows: *it will not take long.*

That is sequential pay. The door is the speed at which people repay their mortgages.

One guest has a train to catch and must be outside at an exact time. This can be promised only if somebody else says: *"I wait or I run, just as it is needed."* This is the **support class**, the shock absorber. Change the speed and watch who takes the bumps:

<viz seDoor>`,
      steps: R`### Step 1. Let them get out one after the other
All repayments first go to A until A has its 100 back, then to B, then to C. This is called **sequential pay**.
| Speed per year | A is repaid after | B after | C after |
|---|---|---|---|
| 60 (rates fell) | 1.7 years | 3.3 | 5.0 |
| **30 (expected)** | **3.3** | **6.7** | **10.0** |
| 20 (rates rose) | 5.0 | 10.0 | 15.0 |

The pool itself is as uncertain as before. But A knows: at the latest after five years.

### Step 2. Two fears have names
C fears that the money comes back too soon, when rates are low: **contraction**. A fears that it comes too late, when rates are high: **extension**. A short class suffers mainly from the second, a long class mainly from the first.

### Step 3. A timetable for somebody who needs certainty
Investor P wants exactly **20 a year**. This can be promised if somebody else takes all deviations.
%% PAC and support class
30-20=10 || Expected speed: P gets 20, the **support class** 10.
60-20=40 || Fast: P still gets 20, the support class is flooded with 40 a year.
20-20=0 || Slow: P gets 20, the support class waits and gets nothing.
%%
P has a *planned amortisation class* (**PAC**). The support class carries double uncertainty and must be paid well for it. And if the support class has been used up after several fast years, the protection of P is gone.

<viz sePac>

### Step 4. Cut in another direction: interest and principal
From the same mortgages one can also make two very different things.
- **Principal only (PO)**: you pay 65 today and get the repayments, 100 in total. The sooner, the better. So you love *falling* rates.
- **Interest only (IO)**: you get the interest as long as the loans exist. If everybody repays, you get nothing more. So you love *rising* rates.

An IO is one of the few securities that gain when rates rise. Therefore it is used as a hedge, although it can lose almost everything.`,
      map: R`| In the theatre | CMO | Our number |
|---|---|---|
| Width of the door | repayment speed | 20, 30 or 60 a year |
| Front, middle, back rows | classes A, B, C | 100 each |
| Guest with a train to catch | PAC | 20 a year, always |
| Usher who makes up for everything | support class | 0, 10 or 40 a year |
| Door opens too wide | contraction | C is out after 5 instead of 10 years |
| Door jams | extension | A waits 5 instead of 3.3 years |

**The shock absorber of a car** does not make the road smoother. It takes the bumps so that the passenger does not feel them. If it is worn out after many bumps, the passenger feels everything. This is what happens to the PAC when the support class has been used up.

**Principal only and interest only: a candle and its light.** The PO is the wax, the IO is the light. If the candle burns down quickly, the owner of the wax has its money sooner and is pleased. The one who has bought the light sits in the dark. That is why the IO gains when rates *rise*: the candle burns longer.

> Where the picture stops being true: nobody can leave the theatre twice. But the speed of repayments changes every month, with interest rates, seasons and house prices, and the usher has to adapt all the time.`,
      check: R`?? Rates fall sharply. Who is hurt most?
- The owner of the PO.
+ The owner of the IO.
- The PAC investor.
= Everybody repays, and there are no loans left to pay interest. The PO gains for exactly the same reason.
??
?? Why does the support class exist?
+ So that somebody absorbs the deviations and others can have a plan.
- To protect against defaults.
- Because the law requires it.
= Certainty for one is bought with double uncertainty for another.
??
?? Does a CMO reduce the prepayment risk of the pool?
- Yes, by about half.
+ No, it only distributes it.
= Add all classes together and you have the pool again.
??`,
      traps: R`A PAC is certain :: Only as long as the speed stays within its band and the support class has not been used up.
Short class means no risk :: Class A can be extended from 3.3 to 5 years, just when higher rates could be earned elsewhere.
IO and PO are opposites, so both together are riskless :: Both together are again the mortgage pool, with all its risk.`,
      try: R`Pool 200, two sequential classes of 100, expected speed 25 a year. (a) Lives of both classes? (b) The same at a speed of 50 and of 20? (c) In a different split the PAC gets 15 a year. What does the support class get in the three cases?
++ Solution
1. 4 and 8 years.
2. Speed 50: 2 and 4 years. Speed 20: 5 and 10 years.
3. 10, 35 and 5 a year.
++`,
      sum: R`1. A CMO divides the payments of a mortgage pool into classes with different lives and risks.
2. In a sequential structure the classes are repaid one after another.
3. Contraction risk is getting money back too soon at low rates, extension risk is waiting too long at high rates.
4. A PAC has a fixed plan because a support class absorbs the deviations.
5. A PO gains from fast repayment, an IO from slow repayment, and together they are the pool again.`,
      viz: { seDoor: root => Z.bars(root, { title: 'Who takes the bumps?', note: 'Repayments of a pool of 300, per year. The PAC class is promised 20.', max: 60, sliders: [['v', 'Speed: repaid per year', 10, 70, 5, 30, f(0)]],
        rows: v => [['The door: all repayments', v.v, f(0)(v.v), C.water], ['Guest with the train (PAC)', min(v.v, 20), f(0)(min(v.v, 20)), v.v < 20 ? C.bad : C.ok], ['The usher (support class)', max(0, v.v - 20), f(0)(max(0, v.v - 20)), C.hot]],
        out: v => `<span>Row by row: A is out after <b>${f(1)(100 / v.v)}</b>, B after <b>${f(1)(200 / v.v)}</b>, C after <b>${f(1)(300 / v.v)}</b> years.</span><span>${v.v < 20 ? 'Too slow even for the promise: the usher has nothing left to give.' : ''}</span>` }), sePac: root => KT.tools.walk(root, 'Who gets the repayments of a year?', 'Planned class P gets 20, the support class the rest', [
        ['As expected', '30 come in: 20 to P, 10 to the support class.', 'Speed 30: P / support', '20 / 10', 50],
        ['Rates fall', '60 come in. P does not notice anything. The support class gets four times as much as planned, just when rates are low.', 'Speed 60', '20 / 40', 100],
        ['Rates rise', '20 come in. All go to P. The support class waits.', 'Speed 20', '20 / 0', 33],
        ['Rates rise further', 'Only 15 come in. Now even P gets less than planned, because there is nothing more to take.', 'Speed 15', '15 / 0', 25]]) }
    },
    cdo: {
      before: R`- Tranches and the waterfall: [securitisation step by step](@secur:process).
- Why defaults come together: [credit portfolio models](@credit:portfolio).`,
      ask: R`Three loans of 1 each. Each fails with a probability of **10%**, and then everything is lost. Three investors take the losses in turn: **Anna** the first, **Bela** the second, **Cili** the third. **What premium must each demand?** One small word in the question is missing, and it decides everything.`,
      like: R`At a wedding the glasses are stacked into a **champagne tower**, and one bottle is poured into the glass at the very top. When it is full, the champagne runs over into the tray below, and from there into the lowest tray.

The bottle holds what the borrowers pay. The top glass belongs to **Cili**, the middle tray to **Bela**, and the lowest tray to **Anna**. If all three loans are paid, the bottle is just enough for everybody. If one loan fails, there is less in the bottle. Who notices? **Anna, at the bottom.** Cili's glass is always filled first.

Let one loan fail, then two, then three. Afterwards move the second slider: *do the loans fail one at a time, or together?*

<viz seTow>

Anna does not do this out of kindness. For the risk of an empty glass she gets the best champagne, which means the highest interest, on evenings when there is enough.`,
      steps: R`### Step 1. If the loans are independent
%% Count the cases
0.9^3=72.9\% || No failure: nobody pays.
1-0.729=27.1\% || At least one failure: Anna pays.
3\cdot0.1^2\cdot0.9+0.1^3=2.8\% || At least two: Bela pays too.
0.1^3=0.1\% || All three: Cili pays.
27.1+2.8+0.1=30\% || Together 0.3 loans are lost on average: three times 10%.
%%
Cili needs almost no premium. From three mediocre loans something practically safe has been made.

### Step 2. If they fail together
Suppose all three depend on the same car factory. Either it lives, or all three fail.
%% The same loans, fully dependent
10\%\ \text{for Anna},\quad10\%\ \text{for Bela},\quad10\%\ \text{for Cili} || In 10 of 100 cases all are hit, otherwise nobody.
10+10+10=30\% || The total is exactly the same!
%%

### Step 3. Look at who has gained and who has lost
| | Independent | Together |
|---|---|---|
| Anna (equity) | 27.1% | 10% |
| Bela (mezzanine) | 2.8% | 10% |
| Cili (senior) | 0.1% | 10% |

> Correlation does not change the total loss. It moves it from the front of the queue to the back.

So whoever holds the senior tranche has really made a bet on *low correlation*. Before 2008 many thought they had bought safety.

<viz seCorr>

### Step 4. The mistake of the second stage
In 2006 the middle tranches of a hundred securitisations were put into a new pool and sliced again, and 80% of it was called AAA. But middle tranches have a special property: either they survive almost untouched, or they are wiped out *together*, in the same housing crisis. The second pool contained a hundred times the same bet.

### Step 5. What has survived: the CLO
A **collateralised loan obligation** contains loans to 150 to 250 real companies from different industries. Two things protect it: cushions below the senior tranche, and **tests**. If the value of the loans falls below a limit, the money for the lower tranches is redirected to the top. AAA tranches of CLOs have not lost any principal, not even in 2008 or 2020.`,
      map: R`| At the wedding | In securitisation | Our example |
|---|---|---|
| Champagne in the bottle | payments of the loans | 3, minus the failed ones |
| Glass at the top | senior tranche | Cili, empty in 0.1% of cases |
| Middle tray | mezzanine tranche | Bela, 2.8% |
| Lowest tray | equity tranche | Anna, 27.1% |
| Order of pouring | the waterfall | top first |
| One waiter drops all the bottles | high correlation | all three: 10% |

**Why is the top glass so safe?** Not because the champagne is better. All three glasses are filled from the *same bottle*. It is safe only because others stand below it. The rating of the top glass is a statement about the *tower*, not about the champagne.

**Why does correlation matter so much?** Three waiters each carry one bottle, and each stumbles on one evening out of ten. If they stumble independently, it practically never happens that all three fall on the same evening. If they are tied together with a rope, all of them fall at once: more rarely, but then even the top glass stays empty. The number of broken bottles in a year is the same.

**The second tower (step 4).** Before 2008 somebody had an idea: collect the middle trays of a hundred weddings, pour them together and build a *new tower* from them. The new top glass was again called perfectly safe. But the middle trays run dry in the same bad year, all at once. Then nothing at all reaches the second tower, not even its top glass.

> Where the picture stops being true: here a glass is either full or empty, because we have three equal loans. With hundreds of loans the trays empty little by little. And in reality it is poured every month, with separate rules for interest and principal, and with tests that keep champagne back for the top.

Idea from: Paddy Hirsch of Marketplace, who explained CDOs with champagne glasses in 2008 ([a report on it](https://consumerist.com/2008/10/09/what-are-collateralized-debt-obligations-watch-these-champagne-glasses/)).`,
      check: R`?? The market suddenly expects a higher correlation. Which tranche gains in value?
+ The equity tranche.
- The senior tranche.
- All of them.
= In good years nobody fails, and this becomes more likely. The equity tranche can lose only its stake, whether 5 or 50 loans fail.
??
?? What is right about a mezzanine tranche of 3 to 7%?
- It has medium risk, like a medium loan.
+ It is thin, so once the losses reach it, it is often gone completely.
= With a loan 40% comes back after a failure, with a thin tranche often nothing.
??
?? Why did diversification over a hundred subprime securitisations bring so little?
- Because a hundred is too few.
+ Because all depended on the same house prices.
= The number does not help when the common factor is so strong.
??`,
      traps: R`AAA means the same everywhere :: It says how rarely something fails, not in which world. A senior tranche fails exactly in the crisis in which everything fails.
More loans in the pool make every tranche safer :: They remove private bad luck. The common part remains, and that is what hits the senior tranche.
A high correlation is bad for all :: For the equity tranche it is good.`,
      try: R`Two loans, each with a PD of 20%, total loss in a failure. First and second loss. (a) Expected loss of both tranches when independent? (b) When fully dependent? (c) Check the sum.
++ Solution
1. Independent: first $1-0.8^2=36\%$, second $0.2^2=4\%$.
2. Dependent: 20% and 20%.
3. Both times 40%, which is two times 20%.
++`,
      sum: R`1. A CDO slices the losses of a pool of loans or bonds into tranches that pay in turn.
2. From mediocre loans very safe paper can be made, but only if failures are not strongly connected.
3. Correlation moves the expected loss from the equity to the senior tranche, without changing the total.
4. Slicing the middle tranches again concentrated the same bet, and this was at the heart of 2008.
5. CLOs of company loans have survived crises thanks to cushions, real diversification and tests that redirect cash.`,
      viz: { seTow: root => KT.scenes.tower(root, { p: .1, names: [['Cili: senior', 'Cili, top glass'], ['Bela: mezzanine', 'Bela, middle tray'], ['Anna: equity', 'Anna, lowest tray']] }), seCorr: root => { const T = [[27.1, 2.8, .1], [21, 7, 2], [15, 9.5, 5.5], [10, 10, 10]], L = ['independent', 'a little together', 'mostly together', 'always together']; KT.tools.stepper(root, 'The same losses, distributed differently', 'Probability in percent that each investor pays; the sum is always 30', T.map((t, i) => [`The loans fail ${L[i]}`, ['Anna pays often, Cili practically never.', 'Anna has it a little better, Bela and Cili worse.', 'The differences become small. Yet the premium that Cili receives is still that of a "safe" investment.', 'All three carry the same risk. The queue has lost its meaning. (The two middle steps are illustrative.)'][i]]), (i, box) => { box.innerHTML = `<div class="ls-walk">${['Anna, first loss', 'Bela, second loss', 'Cili, third loss'].map((n, k) => `<div class="${k === 2 ? 'on' : ''}"><span>${n}</span><i style="width:${T[i][k] / .3}%"></i><b>${T[i][k]}%</b></div>`).join('')}</div>`; }); } }
    },
    transfer: {
      before: R`- Expected loss and exposure: [credit risk from the ground up](@credit:basics).
- What a CDS is: [credit default swaps](@credit:cds).`,
      ask: R`A bank has lent **100 million** to its best customer, 10% of its own capital. The supervisor says: too much for one name. The customer adviser says: "If the customer hears that we are selling the loan, we will lose them." **Which ways out are there, and what does each cost?**`,
      like: R`You own a large **dog**. The neighbours complain: too dangerous for one household. What can you do?

- **Give the dog away.** It is gone, and so is the danger. But the dog notices. (Sale of the loan)
- **Keep the dog, but share food, joy and bites with a friend.** The dog notices nothing. (Participation)
- **Keep the dog and take out liability insurance.** If it bites, the insurer pays. The dog notices nothing, but it still eats at your place. (Credit default swap)
- **Ask the friend for a deposit in advance**, out of which bites are paid. (Credit-linked note)
- **Do not take such a large dog in the first place, but one for the whole street.** (Syndicate)

The dog is the loan, the biting is the default, the food is the money tied up in it. In the lesson you compare these ways with numbers.`,
      steps: R`### Step 1. Ask three questions before looking at tools
1. Do we need **money**, or only less risk?
2. May the **customer** know?
3. Which **new** danger do we get in exchange?

### Step 2. Go through the tools
| Tool | Risk gone? | Cash today? | Customer notices? | New danger |
|---|---|---|---|---|
| Sale of the loan | yes | yes | yes | price below 100 |
| Participation | yes | yes | no | for the *buyer*: also the bank may fail |
| Guarantee, insurance | yes | no | perhaps | the guarantor fails |
| CDS | yes | no | no | the seller fails, definitions differ |
| Credit-linked note | yes | yes | no | almost none |
| Securitisation | partly | yes | no | complexity, own share must be kept |

### Step 3. Calculate the two most suitable
%% Per year, for 40 million to be passed on
40\text{m}\cdot1.2\%=480{,}000 || Cost of a **CDS**: the premium. The loan stays, the interest keeps coming, and the customer knows nothing.
40\text{m}\cdot(1-0.985)=600{,}000 || Cost of a **sale** at 98.5, once. But 40 million come in and can be lent again.
%%
The CDS fits the adviser's wish. If the bank also needed money, a participation or a credit-linked note would be better.

<viz seTool>

### Step 4. Why did nobody think of this at the start?
With a **syndicate** the bank would have lent only 40 million from the first day, and nine others the rest. This is the cleanest solution: share *before*, not repair afterwards.

### Step 5. The human side
Whoever passes on a risk has less reason to be careful (**moral hazard**). And whoever sells a loan knows more about it than the buyer (**adverse selection**): why do you want to get rid of *this* one? So buyers ask for three things: that the seller keeps a share, that data are disclosed, and that bad loans can be returned.`,
      map: R`| With the dog | Tool | What it costs for 40 million |
|---|---|---|
| Give it away | sale at 98.5 | 600,000, once |
| Liability insurance | CDS | 480,000 a year |
| The insurer goes bankrupt | counterparty risk | you do not notice it until the dog bites |
| The dog of the whole street | syndicate | nothing, if you think of it in time |

**Who insures the dog no longer watches it so closely.** That is *moral hazard*: the garden gate stays open more often. And **whoever offers you a dog cheaply knows why**: that is *adverse selection*. Both words describe the same gap: one side knows more than the other. So a clever buyer asks: "Will you walk it with me on Sundays?" In other words: *do you keep a share?*

> Where the picture stops being true: a dog that has moved out does not come back. A loan that has been sold can come back, if the seller has concealed something and the contract gives the buyer the right to return it.`,
      check: R`?? A bank buys protection against its largest borrower from an insurer that is itself financed by this borrower's group. What is wrong?
+ If the borrower fails, the insurer is probably weak as well.
- The premium is too high.
= Only a protection that works when it is needed is one. This is wrong-way risk.
??
?? What is special about a credit-linked note?
- The investor pays only after a default.
+ The investor has already paid in the cash, so the bank does not depend on anybody's ability to pay.
= The money is there from the start. If the borrower fails, the investor gets less back.
??
?? The buyer of a participation carries two risks. Which ones?
- Interest and currency.
+ The borrower and the bank that passes on the payments.
= There is no direct contract with the borrower. If the bank fails, the buyer has to stand in line with other creditors.
??`,
      traps: R`A sold risk is gone :: Only if no silent promise remains. Before 2007 banks had promised to take back paper in an emergency, and hundreds of billions came home.
Risk transfer is always good for the system :: It is good if the risk goes to those who can bear it. It is bad if it goes to those who do not understand it.
The cheapest tool is the best :: Look at which new danger comes with it.`,
      try: R`A bank has 2,000 loans to small shops, 50 million in total. It needs cash and wants to reduce its capital. The customers must not notice anything. Which tool, and which part will the bank have to keep?
++ Solution
1. Two thousand small names: a CDS on each is impossible, and a sale one by one is too expensive.
2. A **securitisation** fits: cash comes in, the customers keep paying to the bank as servicer.
3. At least 5% of the risk stays with the bank, usually the first-loss part. Capital falls only if the supervisor recognises a real transfer.
++`,
      sum: R`1. Risk can be shared from the start (syndicate), sold, insured, passed on by derivatives, or securitised.
2. The choice follows from three questions: do we need cash, may the customer know, and which new danger arises?
3. Guarantees and CDS remove the borrower's risk but add that of the protection seller.
4. In a credit-linked note the investor pays in advance, so this new danger is almost absent.
5. Passing on risk weakens care, so sellers must keep a share, disclose data and take back bad loans.`,
      viz: { seTool: root => KT.tools.walk(root, 'What happens if the customer fails?', '100 million lent, 40 of them protected; 60% are lost', [
        ['Without protection', '60% of 100 million.', 'Loss without anything', '−60 million', 100],
        ['With a CDS on 40', 'The protection seller pays 60% of 40 million.', 'Payment from the CDS', '+24 million', 40],
        ['What remains', 'The bank survives this. It has paid 480,000 a year for it.', 'Loss of the bank', '−36 million', 60],
        ['If the seller fails too', 'Then the protection was only paper. So the seller must post collateral every day.', 'Loss in the worst case', '−60 million', 100]]) }
    },
    subprime: {
      before: R`- How a securitisation works: [step by step](@secur:process), and why correlation matters: [CDOs](@secur:cdo).`,
      ask: R`In 2006 Maria earned 2,200 dollars a month and bought a house for 300,000 without a down payment. Six professionals handled her loan, and each of them acted sensibly for themselves. **How could the result nevertheless shake the world? And why did losses of a few hundred billion do what much larger losses on the stock market never did?**`,
      like: R`Children play **hot potato**: whoever holds the potato when the music stops has lost. As long as the music plays, it does not matter how hot it is. The only important thing is to pass it on quickly. The broker held Maria's loan for a day, the lender for three weeks, the investment bank for two months. Nobody looked at the potato. The music was the rising house prices.

And why did the clever computer models see nothing? Think of a **turkey** that is fed every day. With each day its statistics become better: "People are good to me, with a certainty of 99.9%." The best value is reached on the evening before the feast. The data of the rating agencies came from years in which prices had only risen.

Let the music stop:

<viz sePotato>`,
      steps: R`### Step 1. Follow the loan and ask everybody: what are you paid for?
| Station | Is paid for | Knows about Maria |
|---|---|---|
| Broker | the signature | almost everything, and writes "income 5,500" |
| Lender | the number of loans, sells after three weeks | the file |
| Investment bank | the size of the deal | averages of 4,000 loans |
| Rating agency | a deal that goes through | statistics from years of rising prices |
| Fund manager | 0.3% more than others | the letters AAA |
| Pensioner | pays for everything | nothing |

Nobody needed bad intentions. Everybody was paid for **quantity**, and everybody trusted that somebody else had looked.

### Step 2. The one assumption
%% Maria's loan, three worlds
300{,}000\cdot1.10^2=363{,}000 || Prices rise by 10% a year: after two years she can easily refinance. She counts as a *good* borrower.
300{,}000 || Prices stand still: she owes 293,700, and no bank gives her a new loan.
300{,}000\cdot0.80=240{,}000 || Prices fall by 20%: she owes 53,700 more than the house is worth.
2{,}608>2{,}200 || After two years the rate jumps to 10%: the monthly payment is higher than her whole income.
%%
As long as prices rose, nobody defaulted. So the statistics were excellent, so loans became easier, so prices rose. The machine ran in a circle. When prices stood still, it ran **backwards**.

### Step 3. From Maria to the tranche
%% One pool
\frac{293{,}700-192{,}000}{293{,}700}=35\% || Loss on a loan after the forced sale of the house.
40\%\cdot35\%=14\% || If 40% of the borrowers do the same.
%%
A tranche that covers the losses from 4% to 7% is gone *completely*. It had been rated BBB. The AAA tranche with a cushion of 20% is still intact, but nobody wants to buy it any more.

### Step 4. Why did it become a world crisis?
<viz seRun>
The loss was only the match. The straw was **short-term money**. Whoever finances 30-year loans with paper that must be renewed every week needs one thing above all: that nobody asks questions. When nobody knew who held how much, everyone stopped lending to everyone.

### Step 5. What was changed
The seller must keep 5% of the risk. Rating agencies are supervised. Banks need more capital and liquid reserves. And lenders must check whether a borrower *can* repay.`,
      map: R`| Game and farm | 2008 | Our number |
|---|---|---|
| The potato | a loan that cannot be repaid | 2,608 a month of 2,200 income |
| The music | rising house prices | +10% a year |
| Passing it on | selling after three weeks | six stations |
| The turkey's statistics | default rates 2000–2006 | almost zero |
| The feast | prices fall by 20% | loss of 35% on a loan |

**Microphone and loudspeaker.** Why did it become so loud? If you hold a microphone in front of its own loudspeaker, a small noise is amplified, comes out, goes in again and becomes a terrible squeal. Rising prices made good statistics, good statistics made easy loans, easy loans made rising prices. The same loop squealed on the way down: falling prices, forced sales, lower prices.

**Match and straw.** A lost loan is a match. If you throw it on wet grass, nothing happens. In 2008 it fell on straw: on banks that had to renew their own debts every week. Losses on the stock market are often larger, but shares are not financed with money that can be called back tomorrow.

> Where the picture stops being true: in the game exactly one child loses. In 2008 many had not passed everything on. The banks had kept the "safe" AAA pieces, because they believed in them themselves.

Idea from: the turkey goes back to Bertrand Russell and was made popular by Nassim Taleb in *The Black Swan*.`,
      check: R`?? The default statistics of subprime loans looked excellent until 2005. Why?
- Because the borrowers were good.
+ Because rising prices allowed everyone to refinance or sell before defaulting.
- Because the data were forged.
= The statistics had measured the housing boom and not the borrowers.
??
?? An investment bank has equity of 3 for every 100 of assets. Its assets fall by 4%. What follows?
- A bad year.
+ It is insolvent.
= A loss of 4 is more than its equity of 3. That is what a leverage of 33 means.
??
?? What would have broken the chain most effectively?
+ If each link had kept a part of the risk.
- More rating letters.
- Longer contracts.
= Whoever loses if Maria does not pay asks whether she can pay.
??`,
      traps: R`The crisis was caused by greedy individuals :: There were frauds. But the system also worked without them, because each reasonable step was paid for quantity.
Nobody had seen it coming :: Many banks had calculated falling house prices. The results were called unrealistic.
The AAA tranches lost everything :: Many AAA tranches of the first stage were repaid. Their *price* collapsed, and whoever was financed short-term could not wait.`,
      try: R`A borrower buys a house for 200,000 with a loan of 190,000 and owes 187,000 after two years. (a) From which fall in price on does the borrower owe more than the house is worth? (b) The bank sells for 25% below the original price and has costs of 15% of the sale. What part of the loan is lost?
++ Solution
1. $187{,}000/200{,}000=93.5\%$, so a fall of 6.5% is enough.
2. Sale 150,000, minus 22,500 costs: 127,500. Loss: $59{,}500/187{,}000=32\%$.
++`,
      sum: R`1. In the subprime chain every link was paid for volume, knew less than the previous one, and relied on the others.
2. The whole structure rested on the assumption that house prices do not fall everywhere at the same time.
3. Rising prices made bad loans look good, and falling prices reversed the circle.
4. The losses sat in institutions with high leverage and money borrowed from day to day, so distrust spread like fire.
5. The lessons were risk retention, more capital and liquidity, supervised ratings and real checks of borrowers.`,
      viz: { sePotato: root => Z.bars(root, { title: 'The music stops', note: 'Loans of 293,700 on houses that cost 300,000. A forced sale brings 20% less than the market price.', max: 100, sliders: [['p', 'House prices', -40, 20, 1, 0, v => sg(0)(v) + '%'], ['d', 'Borrowers who fail', 0, 60, 1, 40, v => f(0)(v) + '%']],
        rows: v => { const l = max(0, 1 - 300 * (1 + v.p / 100) * .8 / 293.7) * 100, q = l * v.d / 100, b = min(1, max(0, (q - 4) / 3)) * 100, a = max(0, (q - 20) / 80) * 100; return [['Loss on one failed loan', l, f(0)(l) + '%', C.water], ['Loss of the whole pool', q, f(1)(q) + '%', C.hot], ['Loss of the BBB slice (4 to 7%)', b, f(0)(b) + '%', C.bad], ['Loss of the AAA slice (above 20%)', a, f(1)(a) + '%', C.bad]]; },
        out: v => `<span>${v.p > 9 ? 'The music plays: whoever fails sells the house and repays almost everything.' : 'The BBB slice is thin: once the loss reaches it, it is soon gone completely.'}</span>` }), seRun: root => KT.tools.walk(root, 'From a match to a fire', 'A fund with 100 of assets, 3 of its own and 97 borrowed for 30 days', [
        ['Before', 'The fund owns AAA paper for 100 and earns a small margin.', 'Assets / own money', '100 / 3', 100],
        ['The match', 'The first defaults. Its paper is quoted at 98. No payment has been missed.', 'After a fall of 2%', '98 / 1', 98],
        ['The question', 'After 30 days the 97 must be renewed. The lenders ask: what exactly do you hold? And they do not renew.', 'Borrowed money renewed', '0 of 97', 0],
        ['The forced sale', 'All must be sold at once, and others are selling as well. The price falls to 85.', 'After the forced sale', '85 / −12', 85],
        ['The spread', 'The lenders lose 12. Now others ask *them* the same question.'.replace('*them*', '<i>them</i>'), 'Loss of the lenders', '12', 12]]) }
    },
    eqlinked: {
      before: R`- Payoffs of call and put: [payoff and profit](@options:payoff).
- A **zero-coupon bond** costs less than 100 today and pays 100 at the end.`,
      ask: R`A bank offers two products on a share index that stands at 100. Both run for five years and one year respectively and cost 100.

- **"Guard"** (5 years): you get at least your 100 back, plus **60%** of the rise of the index.
- **"Extra"** (1 year): you get **9%** interest instead of 3%, but if the index falls below 90, you get back only the index value divided by 0.9.

**What is inside, and what does the bank earn?**`,
      like: R`At the baker's there is a pretty **gift basket** for 100. You can admire it, or you can take it apart: one loaf of bread, one jar of honey, some cellophane. In the shop next door bread and honey cost 98. So the ribbon costs 2.

Every structured product is such a basket. "Guard" contains a *savings bond* that grows to 100 in five years (the bread) and a *piece of a call* (the honey). How much honey fits in? What remains after the bread. And this depends on something that the leaflet does not mention: the interest rate.

<viz seBasket>

At 3% the honey is enough for 60%. At 1% hardly anything is left. This is why such products looked so poor in the years of zero interest.`,
      steps: R`### Step 1. Take "Guard" apart
%% Building a guarantee
\frac{100}{1.03^5}=86.3 || Buy a zero-coupon bond at 3%. In five years it is worth 100: this is the guarantee.
100-86.3=13.7 || Money left over for the chance.
13.7-2.0=11.7 || The bank keeps 2 for itself and its costs.
\frac{11.7}{19.5}=60\% || A five-year call at 100 costs 19.5 (including the dividends you do without). So the money buys only 60% of it.
%%
"100% protection with 60% participation" is nothing but a **bond plus 0.6 of a call**.

### Step 2. When is it good?
| Index after 5 years | Guard | Index itself | Savings at 3% |
|---|---|---|---|
| 60 | 100 | 60 | 116 |
| 100 | 100 | 100 | 116 |
| 130 | 118 | 130 | 116 |
| 180 | 148 | 180 | 116 |

And the index itself would also have paid dividends. "No loss" also means: five years without interest.

### Step 3. Take "Extra" apart
Where do the additional 6% come from? Look at the bad case: at 72 you get 80. You bear the fall below 90. So you have **sold a put** with an exercise price of 90.
%% The high interest
3\% || Interest on a safe bond.
+7\% || Premium for the sold puts, which you have earned but not been told about.
-1\% || Kept by the bank.
=9\% || What the leaflet calls "attractive interest".
%%
<viz seProd>
"Extra" is not a bad product. But it is an insurance against a crash that *you* have written, not a bond with high interest.

### Step 4. Three questions for every product
1. **When do I get less than my money back?** Then I have sold an option.
2. **What do I give up?** Dividends, interest, everything above a limit.
3. **Who owes me the money?** Not the index but the *bank*. Whoever held "100% protected" certificates of Lehman Brothers lost most of it.

### Step 5. What does the bank earn?
Add the prices of the parts and compare with 100. For Guard: $86.3+0.6\cdot19.5=98.0$. The other 2 are the bank's. With complicated conditions ("the worst of three shares", barrier, early end) this comparison becomes difficult, and on average the margin is higher.`,
      map: R`| Gift basket | Guard | Our number |
|---|---|---|
| Bread | zero-coupon bond | 86.3 |
| Honey | 0.6 of a five-year call | 11.7 |
| Ribbon and cellophane | margin of the bank | 2.0 |
| "Nothing can happen to you" | capital protection | but five years without interest |

**"Extra" is a job, not a savings book.** Here you do not buy a basket. You have been *hired*, as an insurer. If the index falls below 90, you pay for the damage. For this you receive 7% premium, and the bank keeps one point as an agency fee. Whoever offers 9% when a safe bond pays 3% has given you a duty, and it is always worth asking which one.

**Who guarantees the guarantee?** On the lifebelt it says "unsinkable". But the lifebelt is tied to the *ship*. If the bank goes down, the protected certificate goes down with it, as with Lehman Brothers in 2008.

> Where the picture stops being true: bread and honey you can buy yourself in any small amount. A five-year call for 100 euros you usually cannot. For this convenience a ribbon of 1 or 2 may be a fair price, but you should know it.`,
      check: R`?? Interest rates rise from 3% to 5%. What can the bank now offer with Guard?
- Less participation.
+ More participation, because the bond for the guarantee costs only 78.
- The same.
= 100 − 78.4 − 2 = 19.6 remain, enough for a whole call. When rates were near zero, such products were hardly possible.
??
?? A certificate promises 12% interest on a very volatile share, with a limit at 70% of today's price. Why is the interest so high?
- The bank wants to win customers.
+ The put that you sell is worth a lot, because the share fluctuates strongly.
= A high coupon is always a sign that a valuable option has been sold.
??
?? What is the main difference between a structured product and an index fund?
+ With the product you are a creditor of the bank, with the fund you own the shares.
- The fund has no costs.
- The product has no market risk.
= If the bank fails, the fund's shares are not touched.
??`,
      traps: R`Capital protection means that I cannot lose :: You lose the interest of five years, and everything if the issuer fails.
A buffer of 30% protects me from the first 30% :: With many products the buffer *disappears* once the limit has been touched. Then you bear the whole fall.
A complicated product has been thought out better :: It is harder to compare. This is often its purpose.`,
      try: R`Four years, interest 4%, an index call costs 17, the bank keeps 1.5. (a) Which participation is possible with full protection? (b) And with protection of only 90%?
++ Solution
1. Bond: $100/1.04^4=85.5$. Left: $100-85.5-1.5=13.0$. Participation $13.0/17=76\%$.
2. Bond for 90: 76.9. Left 21.6. Participation 127%. Less protection buys more chance.
++`,
      sum: R`1. A structured product is a bond plus bought or sold options in one wrapper.
2. Protection comes from a zero-coupon bond, and what is left buys the chance, so participation depends on rates and option prices.
3. A high coupon means that the investor has sold an option, usually a put.
4. The investor is a creditor of the issuing bank, whatever the product refers to.
5. The bank's margin is the difference between the price and the sum of the parts, and it is easier to hide in complicated products.`,
      viz: { seBasket: root => Z.bars(root, { title: 'How much honey fits into the basket?', note: 'Price 100, full protection after five years, margin 2. A five-year call costs 19.5.', max: 100, sliders: [['r', 'Interest rate', 0, 8, .25, 3, v => f(2)(v) + '%']],
        rows: v => { const b = 100 / (1 + v.r / 100) ** 5, h = max(0, 98 - b); return [['Bread: the bond that guarantees 100', b, f(1)(b), C.water], ['Ribbon: the bank', 2, '2.0', C.bad], ['Honey: left for the call', h, f(1)(h), C.hot]]; },
        out: v => { const h = max(0, 98 - 100 / (1 + v.r / 100) ** 5) / 19.5; return `<span>Share in the rise of the index: <b>${f(0)(min(h, 9) * 100)}%</b></span><span>${h < .1 ? 'With such low interest there is nothing left for the chance.' : h > 1 ? 'Now the bank could even offer more than the whole rise.' : ''}</span>`; } }), seProd: root => KT.tools.curves(root, 'Two products and the index', 'What you get back for 100', { x: [40, 180, 'Index at the end'], y: [30, 185, 'Amount'], zero: false }, [
        ['Index', x => x, 'The index itself', 'One to one, up and down (plus dividends, which are not shown).'],
        ['Guard', x => 100 + .6 * max(x - 100, 0), 'Bond plus 0.6 of a call', 'Flat below 100, then rising more slowly than the index.'],
        ['Extra', x => 109 - max(90 - x, 0) / .9, 'Bond minus sold puts', 'Never more than 109. Below 90 it falls, and with 1.11 per point even a little faster than the index.']]) }
    },
  });
})();
