/* Vezetett leckék a részletes likviditási modulok köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('liq', {
    lever: {
      before: R`- VaR: [risk measures](@mr:measures) (only for step 5).`,
      ask: R`Two funds own **exactly the same bonds**. Prices fall by **2%** and recover three months later. One of them has forgotten the matter. The other **no longer exists**. **What did the second do differently, and why does a loss of 2 force it to sell almost 40?**`,
      sym: R`r_E | Return on own capital | What the owners earn.
r_A | Return on assets | What the bonds earn.
r_D | Interest on debt | What the borrowed money costs.
L | Leverage | Assets divided by own capital.
T | Days | Number of days over which one sells.
\sigma | Daily risk of the position | Fluctuation in one day.
\sigma_T | Risk of selling over T days | Fluctuation until everything has been sold.`,
      like: R`**A backpack with a long rod.** You carry a stone on a stick. If the stick is short, you hardly feel it when the stone swings. Take a stick *ten times as long*, and with the same swing it hits you in the face ten times as hard. The stone has not changed. **Leverage does not make the stone heavier, it makes the stick longer.**

And there is one more thing: when it hits you, the stick becomes longer still, *by itself*. So you quickly have to throw stones away:

<viz lvRod>`,
      steps: R`### Step 1. What borrowing does
10 of your own, 90 borrowed: assets 100, **leverage 10**.
%% Return on your own money
r_E=L\,r_A-(L-1)\,r_D || Everything the assets earn, minus interest on the debt.
10\cdot6\%-9\cdot4\%=24\% || Assets earn 6%, debt costs 4%: wonderful.
10\cdot(-3\%)-9\cdot4\%=-66\% || Assets lose 3%: two thirds are gone.
%%
Leverage does not make a bad asset good. It *multiplies*, in both directions.

### Step 2. The first turn of the spiral
Prices −2%. Assets 98, own capital 8.
%% How much must be sold?
\frac{98}{8}=12.25 || Leverage has **risen**, without anyone doing anything.
98-10\cdot8=18 || To get back to 10, bonds worth 18 have to be sold.
%%
A loss of 2, sales of **18**. That is the point many people overlook.

### Step 3. The second
Others hold the same bonds and sell too. Prices fall by another 1%.
%% Continue
80\cdot0.99=79.2,\quad 8-0.8=7.2 || Assets, capital.
79.2-72=7.2 || Sell once more.
%%

### Step 4. And the lender becomes nervous
He used to lend 90 against 100 (**haircut** 10%). Now only 88 (haircut 12%).
%% Permitted size
\frac{7.2}{12\%}=60 || From 100 to 60, after a loss of 2.
%%
**Loss spiral** (your capital falls) and **margin spiral** (the haircut rises) drive each other. After three months prices are back. The fund is not. *Someone else decided when it had to sell.*

<viz liSpiral>

### Step 5. Put it into the measure of risk
Ordinary VaR assumes that one can sell at the middle price. In a crisis the gap between buying and selling price widens.
%% Position 50 million, VaR 1.40 million
\tfrac12\cdot50\cdot0.4\%=0.10 || With the usual spread.
\tfrac12\cdot50\cdot(0.4\%+3\cdot0.3\%)=0.33 || With a stressed spread: **23% on top**.
%%
For small shares the supplement can be larger than the VaR itself.

### Step 6. Sell quickly or slowly?
Quickly: you push the price down yourself. Slowly: the price may run away.
%% Risk while selling evenly over T days
\sigma_T=\sigma\sqrt{\frac{(1+T)(1+2T)}{6T}} || T = 1: 1.0. T = 5: 1.48. T = 10: 1.96. Less than waiting and selling everything on day ten (3.16).
%%
The best answer lies in between: more in "The full picture".

### Step 7. What follows
1. The term of the money must match the time you need for selling. 2. Keep 10 to 30% as free cash. 3. Limit leverage by the haircut *of a crisis*, not today's. 4. Ask about each position: **who will have to sell when I want to?**`,
      map: R`| On the path | Leverage | Our number |
|---|---|---|
| Length of the stick | $L$ | 10 |
| Swing of the stone | $r_A$ | 6%, or −3% |
| Hire charge for the stick | $(L-1)\,r_D$ | $9\cdot4\%$ |
| What hits you | $r_E$ | 24%, or −66% |
| Stick grows after the blow | leverage after a loss | $\frac{98}{8}=12.25$ |
| Stones thrown away | forced sale | $98-10\cdot8=18$ |

**The narrow staircase.** One person at the top starts to run because somebody pushed them. Everyone below has to run too, not because they want to but because otherwise they will be trampled. Your sale is the push for the next one. The spiral needs no villain, only a full staircase.

> Where the picture stops being true: a stick has a fixed length. A lender can shorten yours *during the swing*, by asking for more security on the worst day.`,
      check: R`?? Capital 5, assets 100. Prices −1%. Leverage?
- 20
- 21
+ 24.75
= 99/4. The higher the leverage, the more strongly it reacts.
??
?? Assets earn 4%, debt costs 5%. What does leverage bring?
- More return
+ Less: each borrowed euro loses 1%
= Leverage helps only if assets earn more than the debt costs.
??
?? Haircut from 5 to 10%, capital 6. Permitted position?
+ From 120 to 60
- Unchanged, since nothing was lost
= Half has to be sold, without any loss.
??`,
      traps: R`A temporary price fall does no harm :: Only if you are able to wait. Leverage takes this away from you.
Safe bonds may be leveraged highly :: Precisely the safest are leveraged fifty-fold. Then half a per cent is enough.
Derivatives are not debt :: A future with 5% margin is a leverage of 20, and it is not to be seen in the balance sheet.`,
      try: R`Capital 20, assets 160 (leverage 8). Prices −3%. (a) New leverage? (b) How much to sell to return to 8? (c) Return on capital if the debt cost nothing?
++ Solution
1. $155.2/15.2=10.2$.
2. $155.2-121.6=33.6$: from a loss of 4.8.
3. −24%.
++`,
      sum: R`1. Leverage multiplies the difference between return on assets and cost of debt, upwards and downwards.
2. When prices fall, leverage rises by itself, and returning to the target means selling much more than has been lost.
3. Sales by all press prices further, and lenders increase haircuts: two spirals that drive each other.
4. Risk measures must include that the selling price in a crisis is much worse.
5. Whoever can choose when to sell survives, and leverage takes away this choice.`,
      viz: { lvRod: root => Z.bars(root, { title: 'What has to be thrown away?', note: 'Assets 100. The fund wants to return to the same leverage after the loss.', max: 100, sliders: [['l', 'Leverage', 1, 25, 1, 10, f(0)], ['d', 'Prices fall by', 0, 6, .1, 2, v => f(1)(v) + '%']],
        rows: v => { const e = 100 / v.l - v.d, a = 100 - v.d, s = e > 0 ? Math.max(0, a - v.l * e) : a; return [['Lost', v.d, f(1)(v.d), C.hot], ['Own money left', Math.max(0, e), f(1)(Math.max(0, e)), C.ok], ['Has to be sold', s, f(0)(s), C.bad]]; },
        out: v => { const e = 100 / v.l - v.d, a = 100 - v.d; return `<span>${e <= 0 ? '<b>It is over.</b> All of the fund\'s own money is gone.' : `Leverage has risen by itself from ${f(0)(v.l)} to <b>${f(1)(a / e)}</b>. ${v.l > 1 && v.d > 0 ? `For every euro lost, ${f(0)((a - v.l * e) / v.d)} have to be sold.` : 'Without a stick: lose, and wait.'}`}</span>`; } }), liSpiral: root => W(root, 'From a loss of 2 to sales of 40', 'Assets of the fund', [
        ['Before', 'Own capital 10.', 'Day 0', '100', 100],
        ['Prices −2%', 'Capital 8, leverage 12.25.', 'Day 1', '98', 98],
        ['First sale', '18 sold, in order to get back to a leverage of 10.', 'Day 1', '80', 80],
        ['Prices −1%, second sale', 'Everybody sells the same.', 'Day 2', '72', 72],
        ['Haircut 12%', 'The lender wants more security. Another 12 have to go.', 'Day 3', '60', 60]]) }
    },
    monitor: {
      before: R`- What liquidity risk is: [liquidity risk](@lq:liqrisk).`,
      ask: R`A bank has **35** in reserves. According to the plan the largest gap over the next months is **20**, on day 7. "**35 is more than 20, so everything is fine**", says the report. The most dangerous day is a different one, and on that day only **4** are left. **Which one? And why does the report not show it?**`,
      like: R`**Salary day and the washing machine.** Your salary arrives on the 30th, 35 for the whole month. The largest bill comes on the 7th, 20. "35 is more than 20, everything is fine!" But the washing machine breaks down on the *1st*, costs 6, and at that moment there are 10 in your purse. **You are never poor on average. You are poor on a Tuesday.**

<viz moCal>`,
      steps: R`### Step 1. Two calendars instead of one figure
"Half a tank" says nothing, unless you know how far it is to the next filling station. So draw two calendars:
1. What flows in and out **when**?
2. What can be procured **by when**?

### Step 2. The first calendar
| Day | 1 | 7 | 30 | 90 |
|---|---|---|---|---|
| In | 9 | 16 | 41 | 60 |
| Out | 15 | 30 | 35 | 36 |
| Net | −6 | −14 | +6 | +24 |
| **Cumulative** | −6 | **−20** | −14 | +10 |

After 90 days all is well. *But first you have to get there.*

### Step 3. The second calendar
| | From day | Worth | Haircut | Brings |
|---|---|---|---|---|
| Cash | 1 | 10 | – | 10 |
| Government bonds | 2 | 18.4 | 2% | 18 |
| Prepared loans | 14 | 10 | 30% | 7 |

Cumulative: day 1: **10**. Day 7: 28. Day 30: 35.

### Step 4. Put one on top of the other
%% Capacity minus need, on each day
10-6=4 || **Day 1: only 4!**
28-20=8 || Day 7.
35-14=21 || Day 30.
%%
The bonds are not there until day 2. So the tightest place is the first day, although the need is greatest on day 7. The reserve of this bank is not 35 and not 15. It is **4**.

<viz liTerm>

### Step 5. What do you know for certain?
| | Amount certain | Amount uncertain |
|---|---|---|
| **Date certain** | coupon, repayment | floating coupon |
| **Date uncertain** | bond that may be redeemed early | current accounts, credit lines, margin |

The top left goes into the calendar. The bottom right needs experience and imagination.

### Step 6. Not the average but the bad case
%% Withdrawals in 30 days: expected 12, standard deviation 4
12+2.33\cdot4=21.3 || In 99% of cases no more than this. So 9.3 more than expected.
%%
The same for credit lines: 8 more. Together? If independent 12.3. In a crisis they come *together*: 17.3.

### Step 7. Three errors in counting
- A bond has been lent. **It cannot be sold as well.** For every single bond ask: on which day do we really have it?
- 35 in total, of which 20 in dollars, and euros are needed.
- 35 in the group, of which 25 in a subsidiary abroad that is not permitted to pass them on.

One curve on one page: days horizontally, liquidity vertically. *Once for normal times, once for stress.*`,
      map: R`| In your household | Liquidity monitoring | Our number |
|---|---|---|
| Bills by date | cumulative gap | 6, 20, 14 |
| Purse, savings book, borrowing from your brother | counterbalancing capacity | 10, 28, 35 |
| Savings book can be reached from Wednesday on | settlement | day 2 |
| Tightest day | smallest difference | $10-6=4$ on day 1 |
| "35 is more than 20" | two totals from different days | true and useless |

**The bridge that is on average high enough.** A lorry 4 metres high drives under six bridges. Average height 5 metres. At the third it is stuck. The report that says "on average" was written by somebody who has never driven a lorry.

> Where the picture stops being true: a washing machine does not break down *because* your purse is empty. With a bank it does: whoever learns that only 4 are left wants their money back.`,
      check: R`?? Cumulative need: 5, 12, 9. Capacity: 8, 13, 20. Real reserve?
- 11
+ 1
- 3
= On the second date 13 − 12. Always the smallest difference.
??
?? A bond has been used as collateral until day 10. When does it count?
+ From day 10
- From day 1
= And until then it is somebody else's.
??
?? The gap is 0 on average. Dangerous?
- No
+ Yes, if in between it goes to −20
= You drown at the deepest point, not in the average depth.
??`,
      traps: R`Reserves larger than the largest gap are enough :: They must be there *in time*.
In the end everything balances :: The bank must survive every day until then.
Contracts say when money flows out :: Customers say it. A current account may be empty tomorrow, or in twenty years.`,
      try: R`Net flows on day 1, 5, 20: −4, −9, +8. Capacity: cash 6 at once, bonds 8 from day 3. (a) Cumulative? (b) Liquidity per date? (c) Reserve?
++ Solution
1. −4, −13, −5.
2. 2, 1, 9.
3. 1, on day 5.
++`,
      sum: R`1. Liquidity is not one figure but a comparison of two calendars: need and capacity.
2. On each day the difference must be positive, and its smallest value is the true reserve.
3. The tightest day need not be the one with the greatest need.
4. Uncertain flows are planned with a bad case, and in a crisis bad cases come together.
5. No bond may be counted twice, and currency and place must fit.`,
      viz: { moCal: root => (() => { const D = [1, 7, 30, 90], need = [6, 20, 14, 0]; Z.base(root, { title: 'Two calendars on top of each other', note: 'Blue: what can be procured by this day. Pink: what is missing by this day.', sliders: [['c', 'Cash that is there at once', 0, 30, 1, 10, f(0)], ['b', 'Government bonds arrive on day', 1, 10, 1, 2, f(0)], ['x', 'Surprise on day 1', 0, 20, 1, 0, f(0)]],
        draw(v, W) { const cap = D.map(d => v.c + (d >= v.b ? 18 : 0) + (d >= 14 ? 7 : 0)), nd = need.map(z => z + v.x), h = 236, bw = (W - 24) / 4, y = z => 190 - 165 * Math.min(z, 56) / 56, gap = cap.map((c, i) => c - nd[i]), low = Math.min(...gap), k = gap.indexOf(low); let q = Z.L(12, 190, W - 12, 190, C.soft, 1.5);
          D.forEach((d, i) => { const x = 12 + i * bw, w = bw / 2 - 9; q += Z.B(x + 6, y(cap[i]), w, 190 - y(cap[i]), C.water, .85, 3) + Z.B(x + 10 + w, y(nd[i]), w, 190 - y(nd[i]), C.bad, .85, 3) + Z.T(x + 6 + w / 2, y(cap[i]) - 6, f(0)(cap[i]), { s: 12, c: C.water, b: 1 }) + Z.T(x + 10 + w * 1.5, y(nd[i]) - 6, f(0)(nd[i]), { s: 12, c: C.bad, b: 1 }) + Z.T(x + bw / 2, 208, 'day ' + d, { c: C.soft }) + Z.T(x + bw / 2, 227, 'left ' + f(0)(gap[i]), { b: 1, c: i === k ? C.hot : C.ink }); });
          return { svg: q, h, out: `<span>Tightest: <b>day ${D[k]}</b>, ${low < 0 ? `<b style="color:${C.bad}">${f(0)(-low)} are missing</b>` : f(0)(low) + ' left'}.</span>` }; } }); })(), liTerm: root => { const st = (d, a) => a.reduce((s, [t, v]) => d >= t ? v : s, 0); const cap = d => st(d, [[0, 10], [1.05, 28], [13.05, 35]]), need = d => d < 1 ? 6 * d : d < 7 ? 6 + 14 * (d - 1) / 6 : d < 30 ? 20 - 6 * (d - 7) / 23 : 14; G(root, 'Two calendars', 'What is needed, what is available, what remains', { x: [0, 30, 'Days that have passed'], y: [0, 40, 'Amount'], vline: 1 }, [
        ['Need', need, 'Need', 'Greatest on day 7: 20.'],
        ['Capacity', cap, 'Capacity', 'In steps: cash at once, bonds from day 2, loans from day 14.'],
        ['What remains', d => cap(d) - need(d), 'The difference', 'Close to 4 at the end of day 1. This one place is the true reserve.']]); } }
    },
    stresst: {
      before: R`- Two calendars: [monitoring liquidity](@liq:monitor).`,
      ask: R`The test says: "In 30 days of crisis **100** flow out, the reserve is **113**. **Passed.**" Then the crisis comes, exactly as large as assumed. The bank closes on the **first day**. **What was wrong with a test that estimated everything correctly?**`,
      like: R`**The bath and the bucket.** You have a bucket of 113 litres. In thirty days 100 are needed. Passed! Now somebody pulls out the plug of the bath **today**: 50 litres in one hour. Of your 113, 40 stand next to the bath, the others are in the cellar, the key arrives tomorrow. After an hour the bath is dry. *The amount was right. The clock was missing from the test.*

<viz stBath>`,
      steps: R`### Step 1. Another question
A capital test asks: *how large is the loss?* A liquidity test asks: ***on which day* are we empty?** A bank can lose a great deal and carry on for years. Without cash it closes at 4 in the afternoon.

### Step 2. The table
| Item | Balance | Leaves in 30 days | Outflow |
|---|---|---|---|
| Insured savers | 400 | 5% | 20 |
| **Uninsured** | 200 | 25% | **50** |
| Unused credit lines | 100 | 15% | 15 |
| Banks, due | 30 | 100% | 30 |
| | | | **115** |
| Loans repaid | 30 | half has to be renewed | −15 |
| **Net** | | | **100** |

### Step 3. The reserve
%% What is it worth in a crisis?
40 || At the central bank: at once.
50\cdot0.95=47.5 || Government bonds: tomorrow.
30\cdot0.85=25.5 || Covered bonds: in a few days.
113 || 13 more than needed. **Passed.**
%%

### Step 4. And now on which day?
In 2023, 25% of the deposits left Silicon Valley Bank in **one** day. So the 50 leave not in 30 days, but on day one.
%% The end of the first day
40-50=-10 || **Closed.** The 73 in bonds are of no use at 4 in the afternoon.
%%
The *sum* was right. The *speed* was not.

<viz liStress>

### Step 5. Three stories, not one
| | What happens? | Hits |
|---|---|---|
| Own | rumour, downgrade, fraud | only us; markets function |
| Market | nobody lends any more | everyone; perhaps customers even flee *to* us |
| **Both** | | the decisive test |

And a slow one, too: no dramatic day, but six months of rising costs.

### Step 6. The chains people forget
- **Selling shows losses.** Bonds with hidden losses must be sold → the loss becomes visible → more customers go. A liquidity problem becomes a capital problem, before everyone's eyes.
- **Margin**: the hedge loses *today* in cash, what it hedges gains *in ten years*.
- **Reputation**: you help your own fund voluntarily, for otherwise people will talk.
- **Group**: money in the subsidiary is not yours.

### Step 7. Turn it round, and then act
**Reverse test**: *what would kill us within seven days?* If the answer is "20% of uninsured deposits and one closed market", you have next year's plan.
A test must have consequences: more cash, longer funding, higher prices for whoever causes outflows. And one thing must never happen: **the test is failed, and the assumption is changed instead of the balance sheet.** (It has happened. The bank no longer exists.)`,
      map: R`| At the bath | Liquidity stress test | Our number |
|---|---|---|
| Needed in thirty days | net outflow | 100 |
| All buckets | reserve after haircuts | 113 |
| Next to the bath | at the central bank | 40 |
| Plug pulled today | run on day one | 50 |
| This evening | $40-50$ | −10 |

**The exam with the right answers.** A pupil knows everything, and needs three hours. The exam lasts one. The result is a fail, and no one is unjust. In liquidity *slowly right* means wrong.

> Where the picture stops being true: water flows out at the same speed whether you have a second bucket or not. Depositors stay if they hear that the buckets are standing ready.`,
      check: R`?? Where does the 25% come from?
- From one's own data of the last ten years
+ From crises of other banks
= Your own data come from a time when nothing happened.
??
?? A bank passes its test every year by a wide margin. What do you think?
- Excellent bank
+ Perhaps the test is too mild
= A good test is unpleasant.
??
?? Which change would have helped most in the example?
+ 20 of the bonds in cash instead
- 20 more covered bonds
= The first day was the problem.
??`,
      traps: R`More reserve in total solves the problem :: Not if it only becomes money on day three.
Insured savers never run :: They run less. But they too have an app.
Rates from the regulation are a forecast :: They are a minimum convention for all, not an estimate for *your* customers.`,
      try: R`Uninsured 300, of which 10% leave on day 1 and 20% in total. Others: 2 a day. Cash 28, bonds 100 from day 3. (a) Sum over 30 days? (b) End of day 1? (c) Verdict?
++ Solution
1. $60+60=120<128$: passed.
2. $28-30-2=-4$: closed.
3. Failed, because of the speed and not because of the sum.
++`,
      sum: R`1. A liquidity test asks on which day the money runs out, not how large the loss is.
2. Outflows and reserves must be compared day by day, not as a sum over a month.
3. In a modern bank run a quarter of deposits may leave in one day.
4. Sales, margins, reputation and group structure produce secondary effects that are easily forgotten.
5. If the test is failed, change the balance sheet and not the assumption.`,
      viz: { stBath: root => Z.bars(root, { title: 'The evening of the first day', note: 'Reserve: 40 at the central bank, 73 in bonds. In thirty days 100 will flow out.', signed: true, max: 125, sliders: [['f', 'Uninsured money that leaves on day one', 0, 100, 1, 50, f(0)], ['p', 'Bonds already prepared at the central bank', 0, 73, 1, 0, f(0)]],
        rows: v => { const h = 40 + v.p, r = h - v.f; return [['Next to the bath', h, f(0)(h), C.water], ['In the cellar until tomorrow', 73 - v.p, f(0)(73 - v.p), C.soft], ['Leaves today', -v.f, f(0)(-v.f), C.hot], ['This evening', r, sg(0)(r), r < 0 ? C.bad : C.ok]]; },
        out: v => { const r = 40 + v.p - v.f; return `<span>${r < 0 ? '<b>Closed</b>, with 113 in reserve and a passed test.' : 'Open tomorrow as well.'} ${v.p ? 'Carrying the buckets upstairs costs a little time on a quiet day, and nothing more.' : ''}</span>`; } }), liStress: root => { const cap = d => d < 1.02 ? 40 : d < 5 ? 87.5 : 113; G(root, 'The same crisis at two speeds', 'Cumulative over 30 days', { x: [0, 30, 'Day'], y: [0, 120, 'Amount'], vline: 1 }, [
        ['Reserve available', cap, 'The reserve', '40 at once, 87.5 from the second day, 113 from the fifth.'],
        ['Outflow, evenly', d => 100 * d / 30, 'As the test assumed', 'Always below the reserve. Passed.'],
        ['Outflow, as in 2023', d => d < 1 ? 50 * d : 50 + 50 * (d - 1) / 29, 'As it came', 'After 30 days the same 100. But on the first evening 50 against 40.']]); } }
    },
    reports: {
      before: R`- What a liquidity test calculates: [stress test](@liq:stresst).`,
      ask: R`Friday, 5 p.m. The board asks: "**Are we safe over the weekend?**" The bank has **400 pages** of data. Nobody can answer. The last report said: "LCR on average **130%**." **What was hidden behind the 130, and what does an answer in two sentences look like?**`,
      like: R`**"Is there enough petrol?"** Your partner asks this on the motorway. You answer: "Tank 43% full, on average over the last quarter 61%, volume of the tank 55 litres, density of petrol 0.74." They wanted to hear: **"For 240 kilometres. The next filling station is in 90."** One number in the unit in which the question was asked.

<viz rpFuel>`,
      steps: R`### Step 1. Begin with the reader
> Without a decision that depends on it, a figure does not belong in a report.

| Who? | Question | When? |
|---|---|---|
| Treasury | What do I have to raise *today*? | hourly |
| Chief risk officer | What has changed, and why? | daily |
| ALCO | Does the structure fit? | monthly |
| **Board** | Are we safe? What if? | quarterly, *in a crisis daily* |

### Step 2. The most important single number
Not a percentage. **Days.**
%% Survival horizon
\frac{\text{reserve}}{\text{net outflow per day under stress}}=\frac{890}{19}=47\text{ days} || So long we would hold out if nobody helped us.
%%
Every member of the board understands that. Last month it was 58. *That* is the news.

### Step 3. What an average hides
At the end of each quarter the bank takes in short-term deposits. Reported: 131, 128, 130. In between, day by day: down to **108**.

<viz liLcr>

So always four figures: *minimum, maximum, average, end*. Water that is 1 metre deep on average can drown you.

### Step 4. One page for the board
1. **Status: amber.** 2. We would survive 47 days (limit 45, last month 58). 3. *Why*: two companies withdrew 160. 4. LCR 124%, lowest day 109%. 5. Reserve 890, of which **60 are not available within 24 hours**. 6. *Done*: 250 borrowed for 18 months. 7. **Please decide**: reduce unused credit lines by 10%.
Whoever reads only this knows more than after 400 pages.

### Step 5. What else is watched?
| Report | What it shows |
|---|---|
| Deposits by day, with the ten largest movements *by name* | who is leaving? |
| What becomes due, when, from whom | the next cliff |
| The ten largest lenders | dependence |
| Reserve: what, **where**, lent out? | what is really there |
| Obligations that could arise | credit lines, downgrade clauses |

### Step 6. Where do the errors come from?
From a dozen systems. The same bond counted twice. Yesterday's figures from Singapore, today's from Frankfurt. "Available" means something different in every department. A test: **can you deliver the reserve by currency and location within three hours, on a Sunday?** (BCBS 239)

### Step 7. The most important report
It is not on any list. An employee at a branch calls: "Three good customers have asked me the same odd question today." Make sure that this call reaches someone who understands it.`,
      map: R`| On the motorway | Liquidity report | Our number |
|---|---|---|
| Kilometres left | survival horizon | 47 days |
| Petrol / consumption | reserve / net outflow | $\frac{890}{19}$ |
| "On average 61%" | average LCR | 130% |
| Deepest point of the tank | minimum | 108% |
| Filling up before every inspection | window dressing at quarter-end | 131, 128, 130 |

**The river that is a metre deep on average.** Somebody who cannot swim reads "average depth 1 metre" and wades in. In the middle it is three metres deep. An average is a fine figure for those who do not have to cross.

> Where the picture stops being true: consumption on the motorway stays the same if you look at the gauge. The outflow of a bank depends on who else has read the report.`,
      check: R`?? Reserve 600, stress outflow 15 a day. The limit is 45 days. Verdict?
+ 40 days: limit broken
- 600 is a lot, all right
= A sum says nothing without the outflow.
??
?? Month-ends 125, 126, 124. What do you ask for?
- The next month
+ The daily values
= Month-ends are the days on which everybody tidies up.
??
?? The report comes every Monday. On Tuesday the largest depositor leaves. What now?
- Next Monday's report
+ Report at once
= That is why every report needs a rule for exceptions.
??`,
      traps: R`More pages, more security :: More hiding places.
Status is more important than change :: 124% is fine. 124% after 145% is a question.
The regulatory report is sufficient :: It is made for comparing banks, not for running yours.`,
      try: R`Reserve 420, of which 60 lent out and 40 in a subsidiary that must not pass them on. Stress outflow 8 a day. (a) Days, calculated naively? (b) Correctly?
++ Solution
1. 52.
2. $320/8=40$.
++`,
      sum: R`1. A report starts with the decision that its reader has to take.
2. The survival horizon in days is the most comprehensible measure of liquidity.
3. Averages and month-end figures hide the worst days, so show the minimum.
4. A good page contains status, change, reason, measures and a request for a decision.
5. Data must be available quickly even on a Sunday, and unusual observations need a direct path.`,
      viz: { rpFuel: root => Z.bars(root, { title: 'How far will it take us?', note: 'The board thinks in days. Reserve divided by what flows out per day under stress.', max: 120, sliders: [['r', 'Reserve', 100, 1200, 10, 890, f(0)], ['o', 'Outflow a day under stress', 5, 60, 1, 19, f(0)]],
        rows: v => [['Days until empty', v.r / v.o, f(0)(v.r / v.o), v.r / v.o < 30 ? C.bad : C.ok], ['Last month', 58, '58', C.soft]],
        out: v => { const d = v.r / v.o; return `<span>"We would hold out for <b>${f(0)(d)} days</b> without any help. ${d < 57.5 ? `That is ${f(0)(58 - d)} fewer than last month, because …` : 'That is not less than last month.'}" Two sentences, and the board can go home or stay.</span>`; } }), liLcr: root => { const f = d => { const m = d % 90, e = Math.min(m, 90 - m); return 108 + 22 * Math.exp(-e / 7) + 2 * Math.sin(d / 5); }; G(root, 'What the board sees, and what is', 'LCR over half a year, %', { x: [0, 180, 'Day (90 and 180 are the ends of quarters)'], y: [95, 135, 'LCR, %'], zero: false, vline: 90 }, [
        ['Reported at quarter-ends', () => 130, 'The report', 'A calm straight line at 130.'],
        ['Every day', f, 'The reality', 'On ordinary days around 108. Shortly before reporting day it rises, afterwards it falls.'],
        ['Internal limit', () => 115, 'The limit', 'Kept on every reporting day. Broken on most others.']]); } }
    },
    dealerfail: {
      before: R`- Repo and haircuts: [repo](@liq:repo).
- The spiral: [leverage](@liq:lever).`,
      ask: R`**Bear Stearns** had **18 billion** dollars in cash on Monday. On Thursday evening, **2**. No savers stood in line at the door, for it had none. According to its books it was solvent. **Through which doors did 16 billion leave in four days? And was anyone acting unreasonably?**`,
      like: R`**The nightclub with five exits.** Inside are 600 guests, the owner is standing at the front door with a friendly smile. Someone whispers something. Nobody screams. But at each of the five exits a few people quietly leave: one "has to get up early", another is only "getting something from the car". **Each is behaving quite reasonably. After an hour the place is empty**, and the drinks have not been paid for.

<viz dfExit>`,
      steps: R`### Step 1. What kind of bank is this?
A **dealer bank** trades in securities, looks after hedge funds, concludes derivatives with thousands of partners. Leverage formerly 25 to 35. And much of the money is borrowed *until tomorrow morning*. Our example: assets 600, own capital 25, free cash **45**.

### Step 2. Five doors
| Door | What happens? | Amount |
|---|---|---|
| **1. Repo** | A quarter of the overnight lenders (150) does not renew | 37.5 |
| | The rest wants a haircut of 8% instead of 3% | 5.6 |
| **2. Hedge funds** | take away 30% of their balances (120) | 36 |
| **3. Derivatives** | customers cancel or transfer contracts; more collateral | 8 |
| **4. Reputation** | the bank buys back its own bonds in order to look strong | 10 |
| **5. Clearing bank** | no more credit during the day | 15 |

%% Add up
37.5+5.6+36+8+10+15=112>45 || **Three to five days.** The capital is still there.
%%

<viz liDoors>

### Step 3. Why is door 2 so dangerous?
Hedge fund A leaves 100 in cash with the bank. The bank has lent it to hedge fund B. A withdraws: B's loan is still running. *The bank suddenly has to finance it itself.* No loss, no mistake, and 100 are missing.

### Step 4. Everybody acts reasonably
- The repo lender earns 0.1% more by staying. By leaving it avoids perhaps months of trouble. So it leaves.
- The fund manager loses *nothing* by moving. If he stays and the balances are frozen (as happened with Lehman in London), he loses his fund.
- **Nobody has to believe that the bank is bad. It is enough to believe that *others* will leave.**

### Step 5. Can the bank defend itself?
It refuses to transfer contracts: confirms the rumour. It sells assets: shows losses. It denies everything: "why do they have to deny it?" **Every defence is a signal.** That is why everything must have been done *beforehand*.

### Step 6. What has been changed since?
| Door | Answer |
|---|---|
| Repo | [LCR](@reg:liqreg): cash for 30 days |
| Hedge funds | customers' money kept separately |
| Derivatives | [clearing houses](@derivs:clearing), cancellation suspended for 48 hours |
| Capital | leverage limit, surcharges for large banks |
| In case it happens after all | orderly resolution instead of a weekend of chaos |

Open: clearing houses as new places of concentration, and [non-banks](@orisk:ai), which took over part of the business without the rules.

### Step 7. What should a risk manager watch?
Not only your own ratio but your *customers*: Do they ask for transfer of contracts? Do they withdraw free balances? Do terms become shorter? This happens **a week before** the ratio falls.
> Whoever finances long things with overnight money has given others the right to decide on the date of his end.`,
      map: R`| In the nightclub | Dealer bank | Our number |
|---|---|---|
| Guests who stay only until tomorrow | overnight repo | 150 |
| Regulars with a table | hedge fund balances | 120 |
| Coins in the till | free cash | 45 |
| All five exits together | outflow | 112 |
| Building that belongs to the owner | capital | 25, still there |

**The coat from the cloakroom.** You hand in your coat. The attendant has lent it to somebody else, "just for the evening". As long as nobody leaves early, nobody notices. When the rumour goes round, everyone wants their coat *first*. This is exactly why the regulars with hedge funds run.

> Where the picture stops being true: tomorrow the nightclub can simply open again. A bank whose lenders have once stayed away overnight has no tomorrow.`,
      check: R`?? Which was the largest door in the example?
+ Repo, followed closely by the hedge funds
- Derivatives
= Both are money that may leave from one day to the next.
??
?? The bank publishes: "Our capital is excellent." Does it help?
- Yes, very much
+ Hardly: nobody is asking about capital, everyone about cash
= A solvent bank without cash is closed.
??
?? What would have protected Bear Stearns best?
- A higher profit
+ Longer funding
= Money that cannot leave for a year does not run.
??`,
      traps: R`A bank fails when it has lost its capital :: It fails when it cannot pay. Capital is checked afterwards.
Secured lenders have no reason to run :: They do not want the bonds. They want their money, tomorrow morning.
Panic is irrational :: For each individual, leaving early was the best decision.`,
      try: R`Free cash 30. Overnight repo 80, of which 30% leaves; client balances 60, of which 25% leave. (a) Outflow? (b) What if the repo ran for 3 months?
++ Solution
1. $24+15=39>30$: the end.
2. 15: survived.
++`,
      sum: R`1. A dealer bank does not fail through savers but through professional partners who leave politely.
2. Five doors open at the same time: repo, client balances, derivatives, reputation, clearing bank.
3. Each step is reasonable for the individual, because leaving costs nothing.
4. In the crisis every defence is read as a sign of weakness.
5. New rules have narrowed the doors, but the core remains: long assets with overnight money.`,
      viz: { dfExit: root => (() => Z.bars(root, { title: 'Five doors on one evening', note: 'Free cash 45. Capital 25, untouched. In billions.', max: 60, sliders: [['a', '1. Overnight lenders who do not renew', 0, 100, 5, 25, v => f(0)(v) + '%'], ['h', '1. Haircut now', 3, 25, 1, 8, v => f(0)(v) + '%'], ['b', '2. Hedge funds take with them', 0, 100, 5, 30, v => f(0)(v) + '%'], ['c', '3–5. Derivatives, reputation, clearing bank', 0, 60, 1, 33, f(0)]],
        rows: v => { const x = 150 * v.a / 100, y = (150 - x) * (v.h - 3) / 100, z = 120 * v.b / 100; return [['Not renewed', x, f(1)(x), C.water], ['More security', y, f(1)(y), C.soft], ['Hedge funds', z, f(1)(z), C.hot], ['The other three doors', v.c, f(1)(v.c), C.bad]]; },
        out: v => { const x = 150 * v.a / 100, t = x + (150 - x) * (v.h - 3) / 100 + 120 * v.b / 100 + v.c; return `<span>Together <b>${f(0)(t)}</b> of 45. ${t > 45 ? '<b>Empty.</b> And according to its books the bank is still solvent.' : 'Bearable.'} Close one door completely: does that help?</span>`; } }))(), liDoors: root => W(root, 'Cash of a dealer bank', 'It begins with 45', [
        ['Repo is not renewed', 'On Monday evening a quarter of the lenders call politely.', 'After door 1', '7.5', 17],
        ['Higher haircuts', 'The others stay, but want more security.', 'and haircuts', '1.9', 4],
        ['Hedge funds leave', 'On Wednesday. The bank is now 34 short.', 'After door 2', '−34', 76],
        ['Derivatives and buybacks', 'In order to look strong it buys back its own bonds.', 'Doors 3, 4', '−52', 100],
        ['Clearing bank', 'Friday morning: "We regret."', 'After door 5', '−67', 100]]) }
    },
    ewi: {
      before: R`- Stress test: [when do we run out?](@liq:stresst).`,
      ask: R`On Tuesday two lamps turn amber. Borrowing 200 million for a year *now* costs **300,000** more than waiting. Perhaps it is a false alarm. **Do you pay? And how do you build an alarm that you still believe after its tenth alarm?**`,
      like: R`**The grandmother's knee.** Whenever it hurts, she says that it will rain. In eight of ten cases of rain it did hurt. Unfortunately it also hurts on one sunny day in ten. Because it is almost always sunny, *most* of her warnings are wrong, and nobody takes an umbrella any more. Now ask **three grandmothers from three villages**, and only go when at least two complain.

<viz ewKnee>`,
      steps: R`### Step 1. The peculiar timetable
For months nothing happens, then everything within days. In the quiet phase remedies are cheap, in the loud one they are unavailable. An **early warning indicator** extends the quiet phase by a few weeks. That is all, and it is everything.

### Step 2. Do you pay the 300,000?
%% As insurance
200\text{ million}\cdot0.15\%=300{,}000 || The premium.
\frac{0.3}{30}=1\% || If a closed market would cost 30 million (emergency sales), one probability of **1%** is enough for it to be worthwhile.
%%
And two amber lamps mean far more than 1%. So yes. *And if nothing happens, it was still right*, like the fire insurance of a house that did not burn down.

### Step 3. How good is one lamp?
It recognises 80% of crises but also flashes in 10% of quiet months. Crises are rare: so nearly every alarm is false. After the third time no one looks any more.

### Step 4. Two out of three
Three *different* lamps, alarm if at least two are lit.
%% Better in both directions
\text{false: }3\cdot0.1^2\cdot0.9+0.1^3=2.8\% || Instead of 10%.
\text{recognised: }3\cdot0.8^2\cdot0.2+0.8^3=89.6\% || Instead of 80%.
%%
**Fewer false alarms and more hits.** It works only if they really measure different things. Three lamps on the same share price are one lamp.

<viz liEwi>

### Step 5. A set to begin with
| Group | Indicator | Amber | Red |
|---|---|---|---|
| Customers | deposits, 5 days | −1% | −3% |
| | share uninsured | 35% | 50% |
| Lenders | term of new funding | < 90 days | < 45 |
| | own spread above competitors | 20 bp | 60 bp |
| Market | share against others, 1 month | −5% | −15% |
| Own | survival horizon | 60 days | 45 |

Fifteen good ones, not eighty. And some things cannot be counted: a partner halves its limit "for technical reasons". A journalist calls.

### Step 6. A lamp without a consequence is decoration
For every lamp there must be: *who* hears of it, *by when*, and *what* do they then do? On our Tuesday: within one hour the chief risk officer. The same day: why? (One company has paid for a takeover: harmless. Two banks have shortened limits: *not* harmless.) In the evening: decision.
Red automatically activates a stage of the [contingency plan](@liq:cfp). Otherwise there are two systems that know nothing of each other.

### Step 7. The case
Silicon Valley Bank: deposits had fallen for a year. Its own tests were failed several times. Then the *assumptions* were changed.
> The indicators had worked. The reaction had not.`,
      map: R`| Grandmother | Early warning | Our number |
|---|---|---|
| Hurts when it rains | hit rate of a lamp | 80% |
| Hurts in sunshine | false alarm | 10% |
| Three villages | independent indicators | 2 of 3 |
| Umbrella | borrowing for a year now | 300,000 |
| Getting soaked | closed market | 30 million |
| When is the umbrella worthwhile? | probability | from $\frac{0.3}{30}=1\%$ on |

**The boy who cried wolf.** The usual moral is: do not lie. The moral for this lesson is: *an alarm is a stock of trust, and every false alarm draws on it.* So decide beforehand what happens at amber. A small step that costs little can be repeated ten times without anyone laughing.

> Where the picture stops being true: three knees in three villages are independent. Three market indicators often read the same newspaper.`,
      check: R`?? Which indicator warns earliest?
- LCR
+ Average term of new funding
= Lenders shorten their terms long before they leave. The LCR falls when they have left.
??
?? A lamp has been red for months, and nothing has happened. What do you do?
- Nothing
+ Either solve the cause or correct the threshold, and justify it
= A permanently red lamp teaches everyone to ignore red.
??
?? Two lamps with false alarms of 10% each, independent. Both falsely lit?
+ 1%
- 20%
= That is why combinations are so valuable.
??`,
      traps: R`More indicators warn better :: Eighty lamps are wallpaper.
A false alarm shows that the system is bad :: Without false alarms the threshold is too high.
Ratios warn :: Mostly they confirm. Behaviour warns.`,
      try: R`Three lamps, each recognises 70%, false 5%. Alarm at two of three. (a) False? (b) Recognised? (c) And if one alone were enough?
++ Solution
1. $3\cdot0.05^2\cdot0.95+0.05^3=0.7\%$.
2. $3\cdot0.49\cdot0.3+0.343=78\%$.
3. Recognised 97%, false 14%.
++`,
      sum: R`1. Early warning indicators are to extend the short time in which countermeasures are still cheap.
2. A cheap precaution is worth it even if the danger is only slightly probable.
3. A combination of independent signs is better than any single one, in both directions.
4. The behaviour of customers and lenders warns earlier than ratios.
5. Every indicator needs a threshold, a person and an action, or it is decoration.`,
      viz: { ewKnee: root => (() => { const X = v => { const p = v.t / 100, q = v.f / 100, two = z => 3 * z * z * (1 - z) + z ** 3, b = v.b / 100, hit = (a, c) => b * a / (b * a + (1 - b) * c); return [hit(p, q) * 100, hit(two(p), two(q)) * 100, two(p) * 100, two(q) * 100]; };
      Z.bars(root, { title: 'How often is a warning right?', note: 'One knee, or at least two of three independent knees.', max: 100, sliders: [['b', 'Rain in … of 100 months', 1, 30, 1, 5, f(0)], ['t', 'Knee hurts when it rains', 50, 100, 1, 80, v => f(0)(v) + '%'], ['f', 'Hurts in sunshine too', 1, 40, 1, 10, v => f(0)(v) + '%']],
        rows: v => { const x = X(v); return [['One knee: warning is right', x[0], f(0)(x[0]) + '%', C.hot], ['Two of three: warning is right', x[1], f(0)(x[1]) + '%', C.ok]]; },
        out: v => { const x = X(v); return `<span>Two of three detect <b>${f(0)(x[2])}%</b> of all rain and warn wrongly in only <b>${f(1)(x[3])}%</b> of sunny months. ${v.t > 50 && v.f < 50 ? 'Better in both respects.' : ''}</span>`; } }); })(), liEwi: root => W(root, 'One lamp or two of three?', 'Per cent', [
        ['One lamp: false', 'More than once a year for nothing.', 'One lamp, false', '10%', 11],
        ['One lamp: hits', 'One in five crises is overlooked.', 'One lamp, hits', '80%', 89],
        ['Two of three: false', 'Once in three years for nothing.', 'Two of three, false', '2.8%', 3],
        ['Two of three: hits', 'Nine out of ten.', 'Two of three, hits', '90%', 100]]) }
    },
    reserve: {
      before: R`- Two calendars: [monitoring liquidity](@liq:monitor).`,
      ask: R`Over the coming month loans and deposits will change so that **1** is missing at the end. "**A trifle**", says the plan. In week 2 **20** are missing. **How does the treasurer find this out in advance? For how long does she borrow? And when does she keep more money at the central bank than she has to?**`,
      like: R`**The hike with a water bottle.** At the end of the tour there will be a spring, at the start there was one too. "Overall balance: one glass too little. A trifle." But the third hour leads over the rocks, and there **20 glasses** are missing. *You do not die on average, you die at the third hour.* So look for the deepest point of the route, and only carry as much as is needed until then.

<viz rsHike>`,
      steps: R`### Step 1. Sources and uses
Money comes when deposits grow or loans are repaid. It goes when it is the other way round.
| Week | Loans | Deposits | Effect | **Cumulative** |
|---|---|---|---|---|
| 1 | +12 | +4 | −8 | −8 |
| 2 | +3 | −9 | −12 | **−20** |
| 3 | −4 | +10 | +14 | −6 |
| 4 | +2 | +7 | +5 | −1 |

> Not the end counts but the lowest point.

She needs 20 for about *two weeks*. Not overnight (she would have to look for it 14 times), and not for a year (it would be too much from week 3 on).

<viz liWeeks>

### Step 2. Where do the forecasts come from?
**Trend + season + cycle.** Deposits grow by 6% a year, fall by 2% every December (presents), are at the moment 1% above the usual path. It is as simple as that, and better than most models.

### Step 3. Second method: who is likely to leave?
| Group | Amount | Reserve | |
|---|---|---|---|
| Hot (large investors) | 50 | 90% | 45 |
| Vulnerable | 100 | 30% | 30 |
| Stable | 300 | 10% | 30 |
| Good customers want loans | 15 | 100% | 15 |
| **Needed** | | | **120** |

The last row is a principle: *never refuse a good customer a loan.* He would take his deposits with him.

### Step 4. Third and fourth: compare and listen
Ratios beside those of similar banks: cash ÷ assets, loans ÷ assets, small deposits ÷ assets. And listen to the market: do we pay more than others? Do customers stay? If the answers are bad, the calculation was wrong, whatever it says.

### Step 5. The central bank requires an average
In many countries (euro area: 1% of deposits) a bank must keep a minimum at the central bank, **on average** over a period.
%% 30 on average over 14 days
30\cdot14=420 || "Euro-days" in total.
420-26\cdot10=160 || After ten days with 26 so much is missing.
\frac{160}{4}=40 || For four days, 40 instead of 30.
%%
So she may choose *when*. If rates are low today and higher next week, she holds more now. A small free option on the overnight rate.

### Step 6. Which source? Five questions
How **soon**? How **long**? Do we have **access** at all? What does it **cost**, and is that certain? What are the **rules**?
| Need | Fitting source |
|---|---|
| one night | interbank, [repo](@liq:repo) |
| two weeks | term repo, certificate of deposit |
| permanent | more deposits, fewer loans |

**The classic mistake:** cover a permanent need with overnight money, because it is cheapest *today*.

### Step 7. Too much is a mistake as well
%% 100 million lying idle over a weekend
100{,}000{,}000\cdot3\%\cdot\frac{3}{360}=25{,}000 || Gone, because nobody rang on Friday at 4 p.m.
%%
The art lies in getting close to zero every evening, without ever falling below it.`,
      map: R`| On the hike | Treasurer | Our number |
|---|---|---|
| Up and down each hour | sources and uses | −8, −12, +14, +5 |
| Height above the start | cumulative | −8, −20, −6, −1 |
| Lowest point | liquidity need | 20 |
| Distance to the next spring | term of the loan | about two weeks |
| Extra bottle | reserve at the central bank | for the hot customers 90% |

**The guest list.** Who will leave the party early? Those who came by taxi and know nobody (*hot money*) in 90% of cases. Those who live next door, in 30%. Family, in 10%. You do not need to know who, only *how many of which kind* are there.

> Where the picture stops being true: rocks lie where the map shows them. Withdrawals look at the weather report before they come.`,
      check: R`?? Weekly effects: −5, −3, +12, −2. How much must be available?
- 2
+ 8
- 0
= Lowest point after week 2. At the end +2.
??
?? 20 on average over 10 days; after 6 days 24 on average. Needed per day for the rest?
+ 14
- 20
= (200 − 144)/4.
??
?? A large customer transfers 50 million at 4 p.m. without notice. What do you do?
- Get annoyed
+ Borrow today, and agree tomorrow on advance notice
= Information is the cheapest source of liquidity.
??`,
      traps: R`If it balances over the month there is no problem :: It is the second week that kills.
Stable deposits need no reserve :: Little, not none.
The cheapest source is the best one :: The one whose term fits.`,
      try: R`Loans: +6, +6, −8; deposits: +2, −5, +9. (a) Effects? (b) Lowest point? (c) Which source?
++ Solution
1. −4, −11, +17.
2. −15 after week 2.
3. Two weeks: term repo.
++`,
      sum: R`1. Changes in loans and deposits show the need week by week, and the lowest cumulative point counts.
2. Forecasts consist of trend, season and cycle.
3. A second method classifies deposits by the probability of withdrawal and always reserves for good borrowers.
4. Reserve requirements apply as an average, so one can choose the cheapest days.
5. The term of the source must fit the term of the need.`,
      viz: { rsHike: root => (() => Z.base(root, { title: 'The route of the month', note: 'Cumulative: what has flowed in and out by the end of each week.', sliders: [['a', 'Week 1', -20, 20, 1, -8, sg(0)], ['b', 'Week 2', -20, 20, 1, -12, sg(0)], ['c', 'Week 3', -20, 20, 1, 14, sg(0)], ['d', 'Week 4', -20, 20, 1, 5, sg(0)]],
        draw(v, W) { let s = 0; const R = [0, ...[v.a, v.b, v.c, v.d].map(z => s += z)], h = 236, lo = Math.min(-24, ...R), hi = Math.max(12, ...R), X = i => 34 + (W - 68) * i / 4, y = z => 26 + 160 * (hi - z) / (hi - lo), m = Math.min(...R), k = R.indexOf(m); let q = Z.L(X(0) - 14, y(0), X(4) + 14, y(0), C.soft, 1.5, '5 5') + (m < 0 ? Z.L(X(k), y(0), X(k), y(m), C.bad, 5) : '');
          R.forEach((z, i) => { if (i) q += Z.L(X(i - 1), y(R[i - 1]), X(i), y(z), C.water, 3); }); R.forEach((z, i) => { q += `<circle cx="${X(i)}" cy="${y(z)}" r="${i === k && m < 0 ? 7 : 4}" fill="${i === k && m < 0 ? C.bad : C.water}"/>` + Z.T(X(i), y(z) + (z < 0 ? 22 : -11), sg(0)(z), { b: 1 }) + Z.T(X(i), 228, i ? 'week ' + i : 'today', { c: C.soft, s: 12 }); });
          const back = R.findIndex((z, i) => i > k && z >= m / 2); return { svg: q, h, out: `<span>${m < 0 ? `Needed: <b>${f(0)(-m)}</b>, at the end of week ${k}. ${back > 0 ? 'After that it goes uphill again: borrow for about two weeks, not overnight and not for a year.' : 'And it does not get better by the end of the month: you need longer money.'}` : 'No low point: nothing has to be borrowed.'} The end of the month alone says: ${sg(0)(R[4])}.</span>` }; } }))(), liWeeks: root => W(root, 'How much is missing?', 'Cumulative at the end of the week', [
        ['Week 1', 'Many new loans.', 'Week 1', '−8', 40],
        ['Week 2', 'Tax day: companies withdraw deposits. The lowest point.', 'Week 2', '−20', 100],
        ['Week 3', 'Salaries come in, a large loan is repaid.', 'Week 3', '−6', 30],
        ['Week 4', 'If you look only at this line, nothing has happened.', 'Week 4', '−1', 5]]) }
    },
    intraday: {
      before: R`- What liquidity is: [liquidity risk](@lq:liqrisk).`,
      ask: R`At 9 in the morning the bank has **20**, at 5 in the afternoon **28**. A good day. In between, at 1 p.m., it was **36 short**, and if a single partner had paid late, all payments would have stopped. **On no balance sheet will you find this. How do you see it?**`,
      like: R`**The waiter's change.** In the morning he has 20 in his purse, in the evening 28. A good day. But at lunch he had to advance the kitchen money, while the guests were not paying until after coffee: at one o'clock he was **36 short** and borrowed from the landlord. *In the evening accounts nothing of this can be seen.* If at that moment a coach party had asked for change, the restaurant would have had to close.

<viz itWait>`,
      steps: R`### Step 1. Why during the day?
Large payments run individually and **immediately**, from the account at the central bank (**RTGS**). Final at once. This has a great advantage: nobody can fail between payment and evening. And a price: *you must have the money at this very moment.*

### Step 2. Follow a day
| Time | Out | In | Account |
|---|---|---|---|
| opening | | | 20 |
| 9:00 | 25 | 10 | 5 |
| 11:00 | 48 | 15 | **−28** |
| 13:00 | 30 | 22 | **−36** |
| 15:00 | 12 | 40 | −8 |
| 17:00 | 10 | 46 | **+28** |

%% Three figures of this day
36 || **Maximum usage**, at 13:00.
\frac{36}{60}=60\% || Of the central bank's credit line of 60.
\frac{125}{20}=6 || So many times the opening balance passed through the account.
%%

<viz liDay>

### Step 3. The partner is late
The 22 due at 13:00 do not come.
%% One single delay
-36-22=-58\;\Rightarrow\;\frac{58}{60}=97\% || One more surprise and the bank can no longer pay. Although it is rich in the evening.
%%
That is what happened to dealer banks in 2008: the clearing bank refused credit *during the day*.

### Step 4. Where does the money come from?
Opening balance → **incoming payments** (the largest and most uncertain source) → central bank credit against collateral → lines with other banks. The second depends on others being punctual. And they are waiting for *you*.

### Step 5. Everybody waits
A has to pay B 50, B pays C 50, C pays A 50. Each has 10 and waits for the incoming 50. **Nobody pays, though nobody owes anything on balance.** This is **gridlock**. Antidotes: "half of all payments by noon", fees that rise during the day, and a computer that settles all three at the same moment.
Holding back a little is sensible. Whoever always pays last is recognised.

### Step 6. Some payments cannot wait
Clearing houses demand margin within an hour. Currency settlement (CLS) has fixed times. Whoever is late here has defaulted *towards the system*. So these come first, and the collateral must be delivered **beforehand**: pledging takes hours.

### Step 7. Manage it
- A limit for every customer and partner, warning at 75%.
- In *real time*: a report on the next day is history.
- **A price**: whoever causes peaks pays. Only then do payments move to the afternoon.
- New: payments around the clock, on Sundays too, when no money market is open. What will be needed until Monday must be there on Friday evening.`,
      map: R`| In the restaurant | Intraday liquidity | Our number |
|---|---|---|
| Purse in the morning and evening | balance sheet | 20 and 28 |
| Deepest point at lunchtime | maximum usage | 36 at 13:00 |
| Landlord's limit | credit line of the central bank | 60 |
| How far it is used up | $\frac{36}{60}$ | 60% |
| Guest pays after the coffee | late payment | $\frac{58}{60}=97\%$ |

**The narrow bridge in the village.** Everyone waits on their side for somebody else to go first. If everybody waits, nobody crosses. Payments are like that: whoever pays late saves their own money and uses that of others. That is why there are rules that so much must be paid by noon.

> Where the picture stops being true: the waiter can ask a colleague for help. A bank that asks its neighbours for money at noon has told everyone something.`,
      check: R`?? Opening 10; −15, +8, −20, +25. Maximum usage?
- 0
+ 17
- 20
= 10, −5, 3, **−17**, 8.
??
?? In stress partners pay later, lines are cut, customers withdraw. Why is this worse than each alone?
+ They all come from the same cause, on the same day
- It is not
= A plan that tests only one at a time tests nothing.
??
?? What solves a gridlock among three?
- More money for each
+ Simultaneous settlement
= On balance nobody owes anything.
??`,
      traps: R`Balanced in the evening, so no problem :: At 1 p.m. you could have been bankrupt.
Intraday credit is free, so why measure it :: It is free until it is refused.
Paying late is clever :: As long as only you do it.`,
      try: R`Opening 15, line 40. Flows: −20, −18, +10, −9, +30. (a) Path? (b) Maximum usage in %? (c) If the +10 is missing until evening?
++ Solution
1. −5, −23, −13, −22, +8.
2. $23/40=58\%$.
3. −32: 80%.
++`,
      sum: R`1. Large payments are settled immediately and individually, so money is needed at the moment of payment.
2. The maximum usage during the day matters, not the balance in the evening.
3. The largest source is the payments of others, and they may be late precisely in a crisis.
4. If all wait for one another everything stops, although on balance nobody owes anything.
5. Limits in real time, prepared collateral and a price for peaks keep the matter under control.`,
      viz: { itWait: root => (() => { const o = [25, 48, 30, 12, 10], i0 = [10, 15, 22, 40, 46], H = ['open', '9:00', '11:00', '13:00', '15:00', '17:00']; Z.base(root, { title: 'The purse during the day', note: 'The landlord lends 60 at most.', sliders: [['s', 'In the purse in the morning', 0, 60, 1, 20, f(0)], ['l', 'Large guest due at 13:00 pays', 0, 2, 1, 0, v => ['on time', 'two hours late', 'four hours late'][Math.round(v)]]],
        draw(v, W) { const I = [...i0], L = Math.round(v.l); if (L) { I[2] -= 22; I[2 + L] += 22; } let s = v.s; const R = [s, ...o.map((z, i) => s += I[i] - z)], h = 256, X = i => 30 + (W - 60) * i / 5, y = z => 24 + 190 * (75 - z) / 150, m = Math.min(...R), k = R.indexOf(m); let q = Z.L(X(0) - 18, y(0), X(5) + 18, y(0), C.soft, 1.5) + Z.L(X(0) - 18, y(-60), X(5) + 18, y(-60), C.bad, 1.5, '6 5') + Z.T(X(0) - 18, y(-60) - 6, 'the landlord lends no more', { a: 'start', c: C.bad, s: 12 });
          R.forEach((z, i) => { if (i) q += Z.L(X(i - 1), y(R[i - 1]), X(i), y(z), C.water, 3); }); R.forEach((z, i) => { q += `<circle cx="${X(i)}" cy="${y(z)}" r="${i === k ? 7 : 4}" fill="${i === k ? C.hot : C.water}"/>` + Z.T(X(i), y(z) + (z < 0 ? 22 : -12), sg(0)(z), { b: 1, s: 12 }) + Z.T(X(i), 248, H[i], { c: C.soft, s: 12 }); });
          return { svg: q, h, out: `<span>Borrowed from the landlord at most: <b>${f(0)(Math.max(0, -m))}</b>, that is ${f(0)(Math.max(0, -m) / .6)}% of what he gives. In the evening: ${sg(0)(R[5])}. ${-m > 60 ? '<b>Closed at lunchtime</b>, although the evening would have been fine.' : -m > 50 ? 'One more surprise, and it is over.' : ''}</span>` }; } }); })(), liDay: root => { const P = [[8, 20], [9, 5], [11, -28], [13, -36], [15, -8], [17, 28]], Q = [[8, 20], [9, 5], [11, -28], [13, -58], [15, -30], [17, 6]], ip = A => t => { for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [a, b] = [A[i - 1], A[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return A[A.length - 1][1]; }; G(root, 'One day on the account', 'Balance at the central bank', { x: [8, 17, 'Time of day'], y: [-65, 35, 'Balance'], vline: 13 }, [
        ['The day', ip(P), 'As planned', '20 in the morning, 28 in the evening. At noon 36 in the red.'],
        ['Credit line', () => -60, 'The limit', 'Below this line nothing works any more.'],
        ['One partner is late', ip(Q), 'One payment is missing', '−58. Two are left. And it is not even your own fault.']]); } }
    },
    cfp: {
      before: R`- Stress test and early warning: [test](@liq:stresst), [indicators](@liq:ewi).`,
      ask: R`The stress test says: **95** will be needed within ten days. The plan lists measures worth **187**. "**Twice as much as necessary**," says the board, content. In truth it is **97**, just enough, without any reserve. **Where did the other 90 go? And what is missing from almost every plan?**`,
      like: R`**The fire extinguisher that is in the post.** The house is burning. You have ordered: one bucket (next to you), a garden hose (in the shed), an extinguisher (delivery in sixty days), and a pond (planning permission in the autumn). "Together 187 litres a minute, twice as much as needed!" **The fire lasts ten days.** Whatever comes afterwards is not extinguishing water, it is rain on ashes.

<viz cfFire>`,
      steps: R`### Step 1. The hose
A fire brigade that starts looking for its hose when the house is burning is useless. A **contingency funding plan** is the hose: written in calm times, for a night on which nobody can think clearly. Four questions: *When? Who? What? What do we say?*

### Step 2. What? The menu
| Measure | Amount | From day | Who notices? | Cumulative |
|---|---|---|---|---|
| Stop buying securities | 8 | 0 | nobody | 8 |
| Repo with government bonds | 35 | 1 | nobody | 43 |
| Loans to the central bank | 30 | 1, *if prepared* | a few | 73 |
| Repo with corporate bonds | 14 | 2 | hardly anyone | 87 |
| Reduce trading | 10 | 5 | visible | **97** |
| *Securitise mortgages* | 40 | **60** | | too late |
| *Sell a subsidiary* | 50 | **120** | everybody | too late |

**There go the 90.** They will be there in two months. The bank lives for ten days.

<viz liMenu>

### Step 3. What must not be in it?
Lines that the other side may refuse. The parent company, if it is in the same trouble. A market in which everybody is selling. The same bond in two rows.

### Step 4. The most valuable result
97 against 95: one single failure and it is over. So the homework for *today*: prepare another 25 in loans for the central bank. The plan is worth something only because of this list.

### Step 5. When? Three stages
| Stage | Sign | What? |
|---|---|---|
| 1 Attention | two amber lamps | daily, quietly |
| 2 Stress | one red, survival < 30 days | crisis team, measures nobody sees |
| 3 Severe | survival < 10 days | everything, authority constantly |

Lamps *propose* a stage. A human being decides.
**Who?** The treasurer leads, the chief executive decides, communication and operations are there. A deputy for each. Telephone list *on paper*. One single version of the figures.

### Step 6. What do we say?
%% Two answers to the same question
\text{"We have no problem."} || Everybody thinks: so they do.
\text{"120 available today, 60 due in 30 days."} || Everybody can calculate for themselves.
%%
The most important voice is the person at the counter. "I don't know anything" is the most dangerous sentence. And quickly: in 2023 a rumour needed hours, not weeks.

### Step 7. Practise it
Not discuss, *do*: draw on every line once a year. Sell a part of the reserve. Borrow a small amount from the central bank. What usually comes to light: the person with the signature is on holiday, the password has expired, the bonds had already been pledged.
> In crises plans rarely fail because of the idea. They fail because of the password.`,
      map: R`| With the fire | Contingency funding plan | Our number |
|---|---|---|
| Fire lasts | stress period | ten days |
| Water needed | outflow | 95 |
| Bucket next to you | available at once | 8, then 43, then 73 |
| Extinguisher in the post | measures from day 60 on | 90 of the 187 |
| Really there | available in time | 97 |

**The emergency exit that everybody uses.** In the plan of each house in the street it says: "In case of fire: over to the neighbour's." That works if *one* house is burning. If the whole street is on fire, everyone stands in front of the neighbour's door, and he is standing in front of yours.

> Where the picture stops being true: a fire engine does not start the fire. Some measures (selling the subsidiary, visible to everyone) are themselves the news that sets the next house alight.`,
      check: R`?? Which measure would you use first?
- Sell the subsidiary
+ The one that brings money at once and that nobody notices
= Visible measures frighten the others.
??
?? The bank may redeem its bond early, and everyone expects it to. It needs the cash. What does it cost not to redeem?
- Nothing
+ Reputation: the market reads it as a sign of distress
= That is why the redemption should be in the plan as well.
??
?? "Line with bank X: 50". What do you ask?
+ Committed? Have we ever used it?
- Nothing
= A line that can be refused will be refused when needed.
??`,
      traps: R`The longer the list, the better :: Only amounts that arrive in time count.
A plan for the regulator is a plan :: Written for the drawer, not for the night.
Borrowing from the central bank is a disgrace :: If you have practised it, it is a tool.`,
      try: R`Need: 60 in 7 days. A 20 (day 1), B 25 (day 3), C 10 (day 5), D 30 (day 14), E 20 (uncommitted line). (a) Usable? (b) Gap? (c) Homework?
++ Solution
1. 55.
2. 5.
3. Make D faster, or turn E into a commitment.
++`,
      sum: R`1. A contingency plan answers when, who, what and what do we say, before the crisis.
2. Only measures that bring money within the survival time count.
3. Quiet measures come first, for visible ones increase the run.
4. The gap in the plan provides today's homework.
5. Only what has really been tried out will work.`,
      viz: { cfFire: root => (() => { const M = [['Stop buying securities', 8, 0], ['Repo with government bonds', 35, 1], ['Loans to the central bank', 30, 1], ['Repo with corporate bonds', 14, 2], ['Reduce trading', 10, 5], ['Securitise mortgages', 40, 60], ['Sell a subsidiary', 50, 120]]; Z.bars(root, { title: 'What has arrived by then?', note: 'Needed: 95.', max: 200, sliders: [['d', 'Days since the fire broke out', 0, 130, 1, 10, f(0)], ['p', 'Loans prepared at the central bank', 0, 1, 1, 1, v => v > .5 ? 'yes' : 'no'], ['n', 'Needed', 20, 190, 5, 95, f(0)]],
        rows: v => { const a = M.filter((m, i) => m[2] <= v.d && (i !== 2 || v.p > .5 || v.d >= 30)).reduce((s, m) => s + m[1], 0); return [['On paper', 187, '187', C.soft], ['Really here', a, f(0)(a), a < v.n ? C.bad : C.ok], ['Needed', v.n, f(0)(v.n), C.hot]]; },
        out: v => { const T = M.filter((m, i) => m[2] <= v.d && (i !== 2 || v.p > .5 || v.d >= 30)), a = T.reduce((s, m) => s + m[1], 0); return `<span>${a >= v.n ? `Enough, with ${f(0)(a - v.n)} left over.` : `<b>${f(0)(v.n - a)} are missing.</b>`} ${v.p <= .5 && v.d < 30 ? 'Paperwork that nobody did in the quiet years: 30.' : ''}</span>`; } }); })(), liMenu: root => { const s = (d, A) => A.reduce((a, [t, v]) => a + (d >= t ? v : 0), 0); const M = [[0, 8], [1, 35], [1.05, 30], [2, 14], [5, 10]]; G(root, 'Does the money come in time?', 'Cumulative, against a need of 95', { x: [0, 20, 'Day'], y: [0, 200, 'Amount'], vline: 10 }, [
        ['On paper', () => 187, 'The list', '187: twice what is needed.'],
        ['Really available', d => s(d, M), 'With dates', '8, 73, 87, 97. After that nothing until day 60.'],
        ['Needed', d => Math.min(95, 9.5 * d + 0), 'The need', 'On day 10 only 2 remain. One forgotten password and it is not enough.']]); } }
    },
    repo: {
      before: R`- Bond prices: [pricing](@bonds:pricing).`,
      ask: R`A hedge fund buys bonds for **100 million** and puts in only **3 million** of its own. The bond pays 4.5%, borrowing costs 4.0%. **How much does the fund earn on its 3 million? More than 20%. With government bonds! And what happens if the bond falls by 1%?**`,
      sym: R`P_0 | Price today | What the seller receives.
P_{\text{back}} | Price of the buyback | What the seller pays at the end.
r | Repo rate | Interest per year.
d | Days | Term of the repo.`,
      like: R`**The bicycle as a deposit.** You want a bicycle for 100, and have 3. The dealer says: "Give me 3, take the bicycle, but I'll *keep it as security* and you pay me rent." So you own a bicycle for 100 with 3. If it becomes 1 more valuable, you have gained a third. If it becomes 1 cheaper, a third of your money is gone. **And with the money you have saved you do the same thing at the next dealer's.**

<viz rpBike>`,
      steps: R`### Step 1. Sell and buy back
The fund *sells* the bond for 97 today and undertakes to buy it back in a week. In law a sale, in truth **a loan with security**. If the fund fails, the lender simply keeps the bond.
%% How much back after 7 days?
P_{\text{back}}=P_0\left(1+\frac{r\,d}{360}\right) ||
97\text{ million}\cdot\frac{4\%\cdot7}{360}=75{,}444 || The interest.
%%
From the other side the same thing is called a **reverse repo**.

### Step 2. The engine of leverage
The bond itself is the security for the loan with which it is bought.
%% Per year
4.5-4.0\%\cdot97=0.62\text{ million} ||
\frac{0.62}{3}=20.7\% || On government bonds.
-1\%\cdot100=-1\text{ million}=-33\% || And if the bond falls by a single per cent, a third is gone.
%%

### Step 3. Why only 97?
The missing 3 is the **haircut**: a buffer for the lender.
| Security | Haircut |
|---|---|
| Government bond | 1 to 3% |
| Corporate bond | 5 to 10% |
| Share | 8 to 20% |
| Structured product | formerly 5%, in 2008 **45%** |

Look at the last line. Haircut from 3% to 6%: the same 3 million now carry 50 instead of 100.

<viz liRepo>

### Step 4. Who is on the other side?
A money market fund with 200 million for a week. As a deposit it would not be insured. As a repo it is secured. So **both** gain: one leverage, the other safety.

### Step 5. When you need exactly *this* bond
Usually any government bond will do: **general collateral** (4.2%). But someone has sold short *the* new ten-year bond and has to deliver it. He even accepts a very low rate on his cash: 2.7% (**special**).
%% What is owning this bond worth?
100\cdot1.5\%\cdot\frac{60}{360}=0.25 || Lend the bond for 60 days, receive cash at 2.7%, invest it at 4.2%.
%%
So the newest bond may be 0.25 dearer than its almost identical older brother. Not irrational: it earns rent.

### Step 6. Why does it run?
The lender does not want the bond. He wants money tomorrow morning. At the first doubt about the *borrower* he does not renew, however good the security. That is how Bear Stearns lost its funding in four days. [How a dealer bank fails](@liq:dealerfail).
And accounting made it possible to hide it: Lehman called repos "sales" at the end of each quarter, and 50 billion disappeared from the balance sheet for a few days (*Repo 105*).

### Step 7. The largest user
Central banks: *lend* against security → more money in the system. *Reverse repo* → less. In September 2019 tax payments and a large bond issue fell on the same day, and the overnight rate jumped from 2 to 10%. Today there is a standing facility against this.
And hedge funds still finance government bonds worth over a thousand billion dollars with tiny haircuts. Step 2, on a large scale.`,
      map: R`| At the dealer's | Repo | Our number |
|---|---|---|
| Bicycle stands at the dealer's | bond as collateral | 100 |
| Your own money | haircut | 3 |
| Rent | repo rate | 4.0% on 97 |
| For seven days | $P_0\,\frac{r\,d}{360}$ | 75,444 on 97 million |
| What remains, on your 3 | return on own money | $\frac{0.62}{3}=20.7\%$ |

**The deposit for the mobile disco.** The landlord wants 3 as a deposit. After a neighbour has complained he wants 45 *starting from this evening*. The rent is the same as before. But the party is over. In 2008 it was not interest rates that rose, but deposits.

> Where the picture stops being true: a bicycle dealer knows you by name and waits until Friday. The repo market asks again every morning, and "no" is a complete sentence there.`,
      check: R`?? Haircut 2%, own money 5 million. Maximum position?
- 10 million
+ 250 million
= 5/0.02.
??
?? A lender has government bonds as security. Is a failure of the borrower no problem?
+ A small one: he has to sell them, perhaps on a bad day
- None at all
= That is what the haircut is for.
??
?? Special rate 1.0%, GC 4.0%, 30 days. Advantage per 100?
+ 0.25
- 3
= 3% · 30/360.
??`,
      traps: R`A repo is a sale, so the risk is gone :: You must buy it back, at the agreed price.
Good security means a safe source of money :: Safe for the lender. For the borrower it may be gone tomorrow.
A negative repo rate is an error :: Somebody urgently needs this one bond.`,
      try: R`Position 200 million, haircut 2.5%, coupon 4.2%, repo 3.8%. (a) Own money? (b) Return? (c) Bond −0.5%?
++ Solution
1. 5 million.
2. $(8.4-7.41)/5=19.8\%$.
3. −1 million: −20%.
++`,
      sum: R`1. A repo is in law a sale with a buyback, in truth a secured loan.
2. Because the purchased bond is itself the security, very high leverage is possible.
3. The haircut protects the lender, and if it rises, positions must be reduced.
4. A sought-after bond brings its owner a cheap loan and is therefore dearer.
5. Repo runs because lenders want money, not bonds, and this can happen overnight.`,
      viz: { rpBike: root => (() => Z.bars(root, { title: 'What does 1% on the bond do to you?', note: 'Bond 100 with a yield of 4.5%, borrowed at 4.0%. In % of your own money.', signed: true, max: 60, sliders: [['h', 'Haircut: your own money', 1, 45, .5, 3, v => f(1)(v) + '%'], ['p', 'Price changes by', -3, 3, .1, 0, v => sg(1)(v) + '%']],
        rows: v => { const c = (4.5 - .04 * (100 - v.h)) / v.h * 100, k = v.p / v.h * 100, q = z => z < 0 ? C.bad : C.ok; return [['Interest in a year', c, sg(1)(c) + '%', C.water], ['Price change', k, sg(0)(k) + '%', q(k)], ['Together', c + k, sg(0)(c + k) + '%', q(c + k)]]; },
        out: v => { const a = 100 / v.h, need = Math.max(0, v.h - 3) / 100 * 100; return `<span>Leverage <b>${f(0)(a)}</b>. ${v.h > 3.2 ? `If the lender raises the haircut from 3 to ${f(1)(v.h)}, you have to bring ${f(1)(need)} more, today.` : 'Everything is wonderful, as long as the 3 stay 3.'}</span>`; } }))(), liRepo: root => G(root, 'How large can the position be?', 'With 3 million of own money', { x: [1, 45, 'Haircut, %'], y: [0, 300, 'Position, millions'], vline: 3 }, [
        ['Position', h => Math.min(300, 3 / (h / 100)), 'Own money ÷ haircut', 'At 3%: 100. At 6%: 50. At 45%: 6.7. The most dangerous part is on the left, where everything looks safe: there a single percentage point changes the most.']]) }
    },
    dollar: {
      before: R`- Forward price of currencies: [exchange rate forwards](@derivs:fx).
- Repo: [secured borrowing](@liq:repo) (helpful).`,
      ask: R`A bank in Frankfurt can borrow dollars for three months at **4.40%**. Or it borrows *euros* at **2.40%**, exchanges them and hedges the way back. Every textbook says: **both cost the same.** In reality the detour costs **4.74%**. **Why? And why does nobody pick up the money that is lying on the street?**`,
      sym: R`S | Spot rate | Dollars per euro today.
F | Forward rate | Dollars per euro in three months, agreed today.`,
      like: R`**The ferry and the bridge.** There are two ways to the island. The direct bridge costs 4.40. Or you take the ferry via the neighbouring island: 2.40, plus the exchange of tickets. In a perfect world both cost *exactly the same*, for otherwise everyone would take the cheaper one. In reality the ferry costs 4.74. **Why does anyone take it? Because the bridge is not open to everybody.** And why does nobody build a second bridge? Because planks have become expensive.

<viz doFerry>`,
      steps: R`### Step 1. Why does a bank in Frankfurt need dollars?
Aircraft, oil and ships are paid for in dollars. So it lends dollars. But its savers bring euros.
| Dollars | |
|---|---|
| Lent, on average for 5 years | 300 |
| Deposits of customers | 110 |
| **Gap** | **190** |

Borrowed for one to three months, so renewed about five times a year. The accounts show nothing unusual. If only one lender in five refuses, **38 are missing**.

### Step 2. The detour
$S=1.1000$, three months.
%% What *should* the forward rate be?
F=1.1000\cdot\frac{1+4.40\%/4}{1+2.40\%/4}=1.1055 || Then both paths are the same: **covered interest parity**.
%%
%% In reality it is 1.1064
1.0060\cdot1.1064=1.1130 || Dollars that 1 euro of debt costs at the end.
\left(\frac{1.1130}{1.1000}-1\right)\cdot4=4.74\% || Instead of 4.40%.
%%
The difference of 0.34 percentage points is the **cross-currency basis** (written −34 basis points).

<viz liBasis>

### Step 3. Then someone could …
borrow dollars at 4.40%, lend them by this detour at 4.74%. *Risk almost zero.* Before 2008 so many did this that the gap was never larger than a few hundredths. Why not today?

### Step 4. Space costs money
The deal does not need courage but **balance sheet**. The [leverage ratio](@reg:basel3) demands own capital for *everything*, even for what is riskless.
%% What does the space cost?
3\%\text{ capital}\cdot10\%\text{ return demanded}=0.30\% || Practically the whole gap.
%%
> The money is not lying on the street. It is the **rent for space in the balance sheet**.

And at the end of the quarter, when balance sheets are shown, the space is particularly expensive. The gap jumps, every time.

### Step 5. When nobody lends any more: 2008
Doubts → banks hoard → American money funds buy no more European paper → everybody goes to the detour → it costs **2 to 4 percentage points** more. Selling the assets? Nobody bought.

### Step 6. The rescue: swap lines
1. The ECB gives the Fed euros and receives dollars. 2. It lends them to its banks against security. 3. They repay, and the central banks exchange back *at the same rate*.
Who bears the risk of the banks? The ECB. The Fed almost none. Why does it do it? Otherwise European banks would have to dump *American* bonds. At the peak 580 billion (2008), 450 billion (2020). Often the mere *existence* is enough.

### Step 7. What follows
- A European investor in American bonds pays for hedging the interest difference *plus* the basis: 4.5% becomes 2.2%.
- The basis is a **thermometer**: if it widens, dollars are scarce somewhere.
- Every bank has to watch its liquidity *per currency*.`,
      map: R`| To the island | Dollar funding | Our number |
|---|---|---|
| Bridge | direct dollar loan | 4.40% |
| Ferry | euro loan + swap | 4.74% |
| Both equally dear | covered interest parity | $F=1.1055$ |
| Real ticket price | market forward | 1.1064 |
| Surcharge | cross-currency basis | −34 basis points |
| Planks | balance sheet space of banks | why nobody closes the gap |

**Five holiday flats a year.** You have let your house for five years, but you yourself live in rented holiday flats, a new one every ten weeks. It works, as long as there is always one free. One summer without a free flat, and you are standing in the street, as the owner of a house.

> Where the picture stops being true: a ferry sails on schedule. In March 2020 there was none for a few days, until the central banks brought their own ships.`,
      check: R`?? A gap of 100 in dollars, renewed every month. What is the danger?
- The exchange rate
+ That one month nobody renews
= A liquidity risk, even if the exchange rate stands still.
??
?? If the leverage ratio were raised to 5%, the basis would …
+ probably widen
- disappear
= The rent for space would rise.
??
?? Who gains from a negative basis?
+ Whoever has dollars and lends them by swap
- Nobody
= For example a central bank with large dollar reserves.
??`,
      traps: R`An arbitrage without risk is always exploited :: Only if it needs no space.
The balance sheet balances in each currency, so all is well :: It says nothing about *for how long*.
Swap lines are a gift to foreign banks :: They are a loan between central banks, and they protect the lender's market too.`,
      try: R`$S=1.20$, USD 5%, EUR 3%, one year; forward market rate 1.2290. (a) Fair rate? (b) Cost of the detour? (c) Basis?
++ Solution
1. $1.20\cdot1.05/1.03=1.2233$.
2. $1.03\cdot1.2290/1.20-1=5.49\%$.
3. About −49 basis points.
++`,
      sum: R`1. Banks outside the USA lend dollars and have to renew their funding in dollars again and again.
2. Covered interest parity says that borrowing dollars directly or by the detour via euros costs the same.
3. In reality the detour is dearer, and the difference is the cross-currency basis.
4. It is not eliminated because riskless deals also take up balance sheet, for which capital is required.
5. In crises swap lines between central banks replace the market that has disappeared.`,
      viz: { doFerry: root => (() => Z.bars(root, { title: 'Two ways to a dollar', note: 'Three months, 1.1000 dollars per euro. Yearly rates in %.', max: 6, sliders: [['d', 'Directly: dollar rate', 1, 6, .05, 4.4, v => f(2)(v) + '%'], ['e', 'Euro rate', 0, 5, .05, 2.4, v => f(2)(v) + '%'], ['F', 'Forward rate', 1.09, 1.12, .0001, 1.1064, f(4)]], buttons: [['As in the textbook', (s, show, go) => go({ F: 1.1 * (1 + s.d.value / 400) / (1 + s.e.value / 400) }, 800)]],
        rows: v => { const u = ((1 + v.e / 400) * v.F / 1.1 - 1) * 400; return [['The bridge: borrowed directly', v.d, f(2)(v.d) + '%', C.water], ['The ferry: borrowed in euros, exchanged, hedged', u, f(2)(u) + '%', C.hot]]; },
        out: v => { const u = ((1 + v.e / 400) * v.F / 1.1 - 1) * 400; return `<span>Difference: <b>${sg(0)((v.d - u) * 100)} basis points</b>. ${Math.abs(v.d - u) < .015 ? 'No difference: covered interest parity.' : v.d < u ? 'Dollars are scarce for those who cannot use the bridge.' : 'Now the ferry is cheaper.'}</span>`; } }))(), liBasis: root => W(root, 'Two paths to the same dollar', 'Cost over three months, per year', [
        ['Directly', 'If someone lends to you.', 'Dollars', '4.40%', 88],
        ['Borrow euros', 'Looks far cheaper.', 'Euros', '2.40%', 48],
        ['Hedge: fair', 'According to the textbook this makes up exactly the difference.', 'Euros + fair hedge', '4.40%', 88],
        ['Hedge: real', 'The forward rate is a little worse than fair.', 'Euros + real hedge', '4.74%', 95],
        ['In autumn 2008', 'At the peak.', 'Euros + hedge, crisis', '+2 to 4 points', 100]]) }
    },
    deposit: {
      before: R`- How banks earn: [banks](@lq:banks).`,
      ask: R`A bank pays 1.5% on savings of **500**. A competitor offers more. "Let us offer **2.5%**; that is still cheaper than the market at 4%." The campaign brings **100** in new money. **What did the 100 cost? Not 2.5%, but 7.5%. How come?**`,
      sym: R`c | Handling costs | Branches, cards, staff, per year.`,
      like: R`**The round for the regulars.** The landlord wants new guests: "A discount of 2.50 on every bill instead of 1.50!" Whoever is new is pleased. But **the 500 regulars at the table have ears too**, and of course they also want the new conditions. The hundred new ones have cost him not only what they get, but also what all the *old* ones now get in addition.

<viz dpBeer>`,
      steps: R`### Step 1. The hidden price
The 500 that were there already will also receive 2.5%.
%% Count everything
500\cdot1.5\%=7.5 || Interest before.
600\cdot2.5\%=15.0 || Interest afterwards.
\frac{15.0-7.5}{100}=7.5\% || **For each new euro.** The market would have delivered it at 4%.
%%
This is **marginal cost**: not *what does it cost on average?*, but *how much more do I pay in total, for how much new money?*

### Step 2. That is why loyal customers earn the least
A new account under a new name, "for new customers only":
%% 40 of the old ones find it
140\cdot2.5\%-40\cdot1.5\%=2.9 || 100 new ones and 40 old ones who have switched.
\frac{2.9}{100}=2.9\% || Now it is worth it.
%%
Now you know why your bank does not tell you that it has a better account.

<viz liDep>

### Step 3. What is a loyal deposit worth?
Many customers never react when rates rise. The market pays 4%, the bank pays 1.2%, handling costs $c$ = 1.3%.
%% Per 100 of savings
4-1.2-1.3=1.5 || Per year. 15% leave each year.
\frac{1.5}{0.15+0.04}=7.9 || **Value today**: almost 8% of the amount, on no balance sheet. The **deposit franchise**.
%%

### Step 4. And if rates are low?
Market 1%, bank pays 0.1%: 1 − 0.1 − 1.3 = **−0.4**. Worth nothing. So the franchise *rises* with rates, just when bonds fall. It protects the bank, **as long as the customers stay**. In 2023 some did not.

### Step 5. Whose money is it?
| | Reacts to | Stays? |
|---|---|---|
| Salary account | app, habit | for years |
| Savings | trust, then rate | mostly |
| Company | strength of the bank | as long as no rumour |
| Investment fund | 0.05% | until tomorrow |

### Step 6. Buy money
If loans grow faster than deposits: overnight, repo, certificates, commercial paper, covered bonds, bonds. Fast, any amount, *and quickly gone*.
%% Compare honestly
\frac{4.02\%}{1-25\%}=5.4\% || Overnight: 4.02%, but a quarter has to be kept in reserve, so only 75 of 100 can be used.
4.75\% || Three-year bond: dearer on paper, cheaper in truth.
%%

### Step 7. The mixture
Never too much from one lender, one country, one month. And lengthen the terms when money is cheap and nobody needs it.
> The most expensive money is that which you raise on the day on which everybody needs it.`,
      map: R`| In the pub | Deposits | Our number |
|---|---|---|
| Regulars | existing deposits | 500 |
| New guests | new deposits | 100 |
| Bill before and after | total interest | 7.5 and 15.0 |
| Additional bill per new guest | marginal cost | $\frac{15.0-7.5}{100}=7.5\%$ |
| Back room with its own price list | account for new customers only | 2.9% |

**The spring in the garden.** A loyal savings customer is a spring: it gives less than the supermarket sells, but it gives every day, and does not ask what water costs elsewhere. It is worth more than the bucket you buy, and nobody notices as long as it is flowing.

> Where the picture stops being true: regulars in a pub do not all leave on one evening. With an app they do, and the back room is on the first page of every comparison portal.`,
      check: R`?? 200 of deposits at 1%. Raise to 1.5%, 20 new. Marginal cost?
- 1.5%
+ 6.5%
= (220 · 1.5% − 2)/20 = 1.3/20.
??
?? Rates in the market rise from 1 to 4%. The franchise …
+ gains value
- loses value
= The margin between market and savings rate widens.
??
?? Which source is cheapest in truth?
- The one with the lowest interest rate
+ The one with the lowest cost including the reserve it requires
= Hot money has to be kept half ready.
??`,
      traps: R`2.5% is less than 4%, so it is worth it :: Only if the existing customers do not receive it too.
Deposits are free :: They cost branches, cards, insurance and staff.
Deposits are stable because they were always stable :: An app changes the past.`,
      try: R`Savings 300 at 2%. Offer 2.6% to all, brings 60. (a) Marginal cost? (b) Market rate 4%: worth it? (c) From how much new money on?
++ Solution
1. $(9.36-6)/60=5.6\%$.
2. No.
3. $300\cdot0.6\%=1.8$ extra for the old; new ones each bring 1.4%: from 129 on.
++`,
      sum: R`1. If all customers receive the higher rate, new money costs far more than the advertised rate.
2. Therefore banks separate products, and loyal customers often receive the least.
3. Slowly reacting deposits have a value which rises with interest rates, provided that customers stay.
4. Purchased money is quickly there and quickly gone.
5. An honest comparison includes the reserve that must be kept for each source.`,
      viz: { dpBeer: root => (() => Z.bars(root, { title: 'What did one new euro cost?', note: '500 are already there at 1.5%. The market lends at 4%.', max: 11, sliders: [['r', 'New rate', 1.5, 4, .05, 2.5, v => f(2)(v) + '%'], ['n', 'New money', 20, 400, 10, 100, f(0)], ['w', 'Old customers who get it too', 0, 500, 10, 500, f(0)]], buttons: [['"For new customers only"', (s, show, go) => go({ w: 40 }, 900)]],
        rows: v => { const m = (v.n * v.r + v.w * (v.r - 1.5)) / v.n; return [['On the poster', v.r, f(2)(v.r) + '%', C.water], ['In truth, per new euro', m, f(1)(m) + '%', m > 4 ? C.bad : C.ok], ['On the market', 4, '4.0%', C.soft]]; },
        out: v => { const m = (v.n * v.r + v.w * (v.r - 1.5)) / v.n; return `<span>${m > 4 ? 'The market would have been cheaper.' : 'Worth it.'} Of this ${f(1)(m - v.r)} points go to people who would have stayed anyway.</span>`; } }))(), liDep: root => G(root, 'What does new money really cost?', 'Existing 500 at 1.5%, offer 2.5% to all', { x: [20, 600, 'New deposits'], y: [0, 14, 'Cost per new euro, %'], vline: 100 }, [
        ['Rate in the advertisement', () => 2.5, 'The poster', '2.5%.'],
        ['Marginal cost', n => Math.min(14, 100 * ((500 + n) * .025 - 7.5) / n), 'The truth', 'With 100 new ones 7.5%, for 5 of additional interest go to the old customers.'],
        ['Market', () => 4, 'Alternative', 'Only above 333 in new money would the campaign be cheaper than the market.']]) }
    },
    invest: {
      before: R`- Duration: [bonds](@bonds:duration).`,
      ask: R`It is **2021**. A bank has received **100** in deposits. A one-year government bond pays **0.3%**, a ten-year one **1.5%**. "Five times as much, and just as safe!" One year later the market pays 4.5%. Its own capital is 8. **How much of it is left?**`,
      like: R`**The fixed-price subscription.** In 2021 you sign: "I'll sell my apples for 1.50 for ten years." One year later the whole world pays 4.50. Your contract is *absolutely safe*: every apple is paid for punctually. And yet nobody would take it over from you for the full price. **Safe that you will get the money is not the same as safe that it is worth something.**

<viz inApple>`,
      steps: R`### Step 1. Why does a bank hold bonds at all?
Because a loan cannot be sold on Tuesday afternoon. But the portfolio has many masters:
| Task | Wants |
|---|---|
| Reserve | short, first-class |
| **Income** | long, high yield |
| Balance of interest rate risk | whatever the loans are *not* |
| Collateral | not yet pledged |

The first two contradict each other. Whoever forgets this earns well for years.

### Step 2. What happened in 2022
%% Ten-year bond, coupon 1.5, now 9 years left, market 4.5%
\frac{1.5}{1.045}+\dots+\frac{101.5}{1.045^9}=78.2 || Price.
100-78.2=21.8>8 || The loss is **almost three times as large as the own capital**.
1.5-0.3=1.2 || For so much additional income a year the risk had been taken.
%%
Safe from default is not safe from loss.

<viz liInv>

### Step 3. "But we will hold it until maturity"
Then you will get your 100 back, yes. But for nine years you earn 1.5% and pay your depositors perhaps 3%. The loss does not disappear, it arrives **in instalments**. And if the depositors leave, you have to sell, and it is there *at once*. (Silicon Valley Bank, March 2023)

### Step 4. How accounting hides it
| Drawer | What you see |
|---|---|
| Held to maturity | cost price: **nothing** |
| Available for sale | market value, in equity |
| Trading | market value, in profit |

At the end of 2022 American banks had about **620 billion** dollars of unrealised losses, half of it in the first drawer. The right question to any bank: *what would your capital be if everything were valued at market prices?*

### Step 5. Five ways to spread 100
| Strategy | Rates +2% | Rates −2% | Income |
|---|---|---|---|
| Short (< 2 years) | −1.9 | +2.0 | 3.0 |
| **Ladder** (10 a year) | −8.9 | +10.3 | 3.5 |
| Barbell (short + long) | −8.0 | +9.6 | 3.5 |
| Long (8 to 10 years) | −13.6 | +16.4 | 3.9 |
| By forecast | ? | ? | ? |

The ladder is not laziness: a tenth comes back every year, no forecast is needed.

### Step 6. Never judge the portfolio alone
Deposits that stay for 3 years, loans that run for 1.5: then long bonds *reduce* the risk of the bank. The same bonds in a bank with fleeting deposits are a bet. **The same paper, once medicine, once poison.**

### Step 7. Other things to consider
- *Tax*: 3.1% tax-free is better than 4.0% taxed at 25% (3.0%).
- *Early redemption*: you get your money back exactly when rates are low.
- *Region*: do not buy only bonds of the town in which all your borrowers live.
- *Temptation*: sell the good bonds with a profit, keep the bad ones. Today's profit looks beautiful, tomorrow's income does not (**gains trading**).`,
      map: R`| With the apples | Bond portfolio | Our number |
|---|---|---|
| Fixed price for ten years | coupon | 1.5% |
| World price now | market rate | 4.5% |
| What somebody would pay for the contract | price | 78.2 |
| Your savings | own capital | 8 against a loss of 21.8 |
| A little more per apple | extra income | $1.5-0.3=1.2$ |

**"But I won't sell it."** Whoever has a stone in their shoe and does not take the shoe off still has a stone in their shoe. "Held to maturity" is a decision not to take off the shoe. For nine years one limps: 1.5% comes in, 3% goes out. And when the depositors want their money, the shoe has to come off in front of everybody.

> Where the picture stops being true: apples grow back every year, so the mistake is limited to one contract. A bank has signed *with the money of others*, and they may come any day.`,
      check: R`?? Bond with a duration of 7, rates +1.5%. Loss?
- 1.5%
+ About 10%
= Duration times change.
??
?? Which bank may hold long bonds with a good conscience?
+ One with really stable deposits
- One with 90% uninsured company deposits
= The balance sheet decides, not the bond.
??
?? The bonds are all in "held to maturity", profit is good. What do you ask?
- Nothing
+ What are they worth today?
= The number is in the notes.
??`,
      traps: R`Government bonds are riskless :: Free of default risk. A ten-year bond may lose a fifth.
What is not booked is not lost :: It is earned later as less income.
A steep curve is a gift :: It is payment for risk.`,
      try: R`Bank: bonds 200, duration 5, capital 15. Rates +2%. (a) Loss? (b) Capital at market value? (c) What if half were one-year paper?
++ Solution
1. About 20.
2. −5.
3. Loss about 11: 4 remain.
++`,
      sum: R`1. The bond portfolio has to be both reserve and source of income, and these goals contradict each other.
2. Long bonds without default risk may lose more than a bank's entire capital when rates rise.
3. Holding to maturity spreads the loss over years, but does not remove it.
4. Accounting can hide the loss, so ask for the market value.
5. Whether long bonds are sensible depends on deposits and loans, and a ladder needs no forecast.`,
      viz: { inApple: root => (() => { const P = (c, y, n) => { let s = 0; for (let i = 1; i <= n; i++) s += c / (1 + y / 100) ** i; return s + 100 / (1 + y / 100) ** n; }; Z.bars(root, { title: 'What is left of the capital of 8?', note: 'Bought for 100 in 2021, one year has passed. Coupon: 0.3% for a one-year bond, up to 1.5% for ten years.', signed: true, max: 30, sliders: [['n', 'Bond bought for … years', 1, 10, 1, 10, f(0)], ['y', 'The market now pays', .3, 7, .1, 4.5, v => f(1)(v) + '%'], ['w', 'Share of deposits invested in it', 0, 100, 5, 100, v => f(0)(v) + '%']],
        rows: v => { const n = Math.round(v.n) - 1, c = .3 + 1.2 * n / 9, l = n ? (P(c, v.y, n) - 100) * v.w / 100 : 0; return [['Change in value', l, sg(1)(l), l < 0 ? C.bad : C.ok], ['Extra income a year', (c - .3) * v.w / 100, sg(1)((c - .3) * v.w / 100), C.hot], ['Capital, 8 before', 8 + l, sg(1)(8 + l), 8 + l < 0 ? C.bad : C.ok]]; },
        out: v => { const n = Math.round(v.n) - 1, c = .3 + 1.2 * n / 9, l = n ? (P(c, v.y, n) - 100) * v.w / 100 : 0; return `<span>${n === 0 ? 'Repaid at 100, and it can be invested anew at the high rate.' : 8 + l < 0 ? `<b>More than everything is gone</b>, for an extra ${f(1)((c - .3) * v.w / 100)} a year.` : 'Painful, but alive.'}</span>`; } }); })(), liInv: root => { const P = (c, n) => y => { let s = 0; for (let k = 1; k <= n; k++) s += c / (1 + y / 100) ** k; return s + 100 / (1 + y / 100) ** n; }; G(root, 'What is the bond worth one year later?', 'Bought at 100 in 2021', { x: [.3, 5, 'Market rate one year later, %'], y: [70, 115, 'Value'], zero: false, vline: 4.5 }, [
        ['Ten-year bond, 1.5%', P(1.5, 9), 'The long one', 'At 4.5% only 78.'],
        ['One-year bond', () => 100, 'The short one', 'Has been repaid: 100, whatever the rate. And can now be invested at 4.5%.'],
        ['Bank bankrupt below', () => 92, 'Own capital 8', 'Above a market rate of about 2.5% the capital has been used up, at market prices.']]); } }
    },
    price: {
      before: R`- What different sources cost: [deposits and funding](@liq:deposit).`,
      ask: R`Lending department: five-year loan, margin **1.3%**, expected loss 0.3%, costs 0.4%. "**We earn 0.6%!**" Treasury: "You **lose 0.5%**." Both have calculated correctly. **Who is right?**`,
      like: R`**The canteen without a till.** In a firm lunch is free. Everyone takes three desserts. "It costs us nothing!" At the end of the month there is a huge bill, and it is in *nobody's* accounts. So they introduce a till. But which price? Yesterday's average price would be kind, and wrong: **what counts is what the next dessert costs today.**

<viz prTill>`,
      steps: R`### Step 1. The free canteen
If the canteen were free, everybody would take three meals and leave two. In many banks money was like that before 2008: internally everyone paid the *overnight rate*, however long they needed it. Traders bought bonds nobody else wanted and received bonuses for it. The bank carried the risk, and it appeared in *nobody's* accounts.

### Step 2. Three price tags for the same loan
What does the bank itself pay above the reference rate? For 3 months 0.1%, for one year 0.3%, **for five years 1.1%**. On average of all its old debts 0.5%.
| Method | Charged | Result |
|---|---|---|
| Nothing | 0 | 1.3 − 0.3 − 0.4 = **+0.6%** |
| Average | 0.5% | +0.1% |
| **Same term, today's price** | 1.1% | **−0.5%** |

Treasury is right: for *this* loan the bank must borrow for five years *today*, or live with the [risk of not doing it](@liq:dealerfail).

<viz liLtp>

### Step 3. What is wrong with the average?
It comes too late. In spring 2008 the average was still 0.2%, new five-year money cost 1.5%. For a whole year the banks went on lending too cheaply, *according to their own rules*.

### Step 4. Those who bring money are paid
Treasury *buys* from those who collect and *sells* to those who use.
%% Current accounts of 100
20\text{ fleeting}\to0,\quad80\text{ stay for about 4 years}\to0.9\% ||
0.2\cdot0+0.8\cdot0.9\%=0.72\% || The branch is credited with this. For the same amount from an investment fund: zero.
%%
Not the *contract* counts (may leave tomorrow) but *behaviour*, with caution for a crisis.

### Step 5. Who pays for the fire extinguisher?
The reserve of 150 costs 0.7%: 1.05 a year. Whose fault is it that one is needed?
| Causes outflows in a crisis | Share | Pays |
|---|---|---|
| Uninsured deposits | 40% | 0.42 |
| Unused credit lines | 30% | 0.32 |
| Collateral clauses | 20% | 0.21 |
| Small savers | 10% | 0.11 |

Suddenly the credit line "that is never used anyway" has a price.

### Step 6. And the traders?
"We can sell it within a week." Everybody says that. So charge by behaviour *in a crisis*: the haircut part (15% for corporate bonds) at the long rate, the rest at the repo rate. Whatever has been lying there for 90 days counts as long. That makes stale stock expensive. *Intentionally.*

### Step 7. Politics
Everybody wants cheap money and well-paid deposits. So: one curve for all, set by an independent body, updated at least monthly. The board may subsidise mortgages if it wishes, but with a **visible cheque**, not with a falsified curve.
> The price does not forbid anything. It makes people think.`,
      map: R`| In the canteen | Funds transfer pricing | Our number |
|---|---|---|
| Dessert | five-year money | 1.1% above the reference rate |
| No till | no internal price | +0.6% |
| Average price of the last years | historical average | +0.1% |
| Price of the next dessert | matched maturity, today | −0.5% |
| Bill in nobody's accounts | liquidity risk | carried by the bank |

**The parking space.** A permit until this evening costs 2, a permit for five years costs 1,000. Whoever says "I only pay for tonight, but I'll stay for five years" has not found a bargain. They have a *space until somebody comes and tows them away*.

> Where the picture stops being true: a dessert has a price tag. The price of five-year money in a crisis is a guess, and both departments have an interest in how it turns out.`,
      check: R`?? A ten-year loan with a *floating* rate. Which risk does it have?
- Interest rate risk
+ Liquidity risk
= The rate adjusts, but the money is gone for ten years.
??
?? A department brings 200 from a hedge fund and wants a bonus. Fair?
- Yes, money is money
+ Hardly: it can leave tomorrow
= Its credit is zero, and it even causes costs for the reserve.
??
?? Funding costs double today. When must the internal price react?
+ At once
- At the end of the year
= Otherwise the bank lends at yesterday's prices.
??`,
      traps: R`The loan earns more than its costs :: Than its *visible* ones.
Transfer prices only shift money within the bank :: They determine which loans are made at all.
Treasury should earn as much as possible from it :: It is the referee. A referee with a stake does not blow the whistle properly.`,
      try: R`Three-year loan: margin 1.8%, loss 0.4%, costs 0.5%. Funding: 3 years 0.8%, average 0.3%. (a) Three results? (b) Minimum margin?
++ Solution
1. +0.9%; +0.6%; +0.1%.
2. 1.7%.
++`,
      sum: R`1. If liquidity is free within the bank, everybody uses too much of it.
2. The right price is what money for the same term costs today.
3. An average price reacts too slowly, especially when it matters.
4. Whoever brings stable deposits is credited, and whoever causes possible outflows pays for the reserve.
5. Subsidies are allowed but must be visible, and the curve is set by someone independent.`,
      viz: { prTill: root => (() => Z.bars(root, { title: 'Does the loan really earn anything?', note: 'Margin of the five-year loan, minus 0.3 expected loss, minus 0.4 costs, minus the price of money.', signed: true, max: 1.6, sliders: [['m', 'Margin of the loan', .5, 2.5, .05, 1.3, v => f(2)(v) + '%'], ['t', 'Five-year money costs today', 0, 2, .05, 1.1, v => f(2)(v) + '%'], ['a', 'Average of old debts', 0, 2, .05, .5, v => f(2)(v) + '%']],
        rows: v => { const b = v.m - .7; return [['No till', b], ['Yesterday\'s average', b - v.a], ['Today\'s price, same term', b - v.t]].map(r => [r[0], r[1], sg(2)(r[1]) + '%', r[1] < 0 ? C.bad : C.ok]); },
        out: v => { const b = v.m - .7; return `<span>${b > 0 && b - v.t < 0 ? 'The lending department is celebrating a loss.' : b - v.t >= 0 ? 'Now it really earns something.' : ''} It would have to ask for at least <b>${f(2)(.7 + v.t)}%</b>.</span>`; } }))(), liLtp: root => W(root, 'From 1.3% margin to a loss', 'The same loan', [
        ['Margin', 'The customer pays 1.3% above the reference rate.', 'Margin', '1.3%', 100],
        ['After expected losses', 'One of a few hundred does not pay.', 'minus 0.3', '1.0%', 77],
        ['After costs', 'Here the lending department stops calculating.', 'minus 0.4', '0.6%', 46],
        ['After liquidity, on average', 'Better, but yesterday\'s price.', 'minus 0.5', '0.1%', 8],
        ['After liquidity, properly', 'Five-year money today costs 1.1%.', 'minus 1.1 instead', '−0.5%', 38]]) }
    },
  });
})();
