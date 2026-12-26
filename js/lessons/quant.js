/* Vezetett leckék a kvantitatív alapok moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, sq = Math.sqrt, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const N = (x, m, s) => E(-(((x - m) / s) ** 2) / 2) / s / sq(2 * Math.PI), LF = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
  const bin = (k, n, p) => E(LF(n) - LF(k) - LF(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('quant', {
    returns: {
      before: R`- Percentages: 20 on 200 is 10%.
- Nothing else. This lesson is the starting point for everything that follows.`,
      ask: R`A fund earned **+50%** in its first year and **−40%** in its second. The advertisement says: "On average **+5% a year**." You put in **100** at the start and, impressed by the first year, another **400** a year later. **How much money do you have now? And what return did you, and what return did the fund, really have?**`,
      like: R`Put a photograph on a **photocopier**. First you press "enlarge to 150%". Then you take the copy and press "reduce to 60%". Is the result larger than the original? "Plus 50, minus 40, so plus 10," says the advertisement. The copier says: $1.50\cdot0.60=0.90$. The picture has become *smaller*.

Returns are copier buttons. They do not add up. Each one works on *what came out before*. That is the whole difference between the arithmetic and the geometric mean.

And your own return? You gave the copier a small photo for the first button and a *huge poster* for the second. So it matters to you much more what the second button did. Set both buttons and the size of the second deposit:

<viz quCopy>`,
      steps: R`### Step 1. Simply follow the money
%% Your account
100\cdot1.50=150 || After the first year.
150+400=550 || You add 400.
550\cdot0.60=330 || After the second year.
330-500=-170 || You put in 500 altogether. More than a third is gone.
%%
"On average +5%" and a loss of 170. Something is wrong with the average, not with your account.

### Step 2. Why the simple average misleads
The **arithmetic mean** of +50 and −40 is +5. But the 40% are lost on a *larger* amount than the 50% were gained on. For 1 unit invested at the start:
%% What one unit became
1.50\cdot0.60=0.90 || Returns are chained by multiplying, not by adding.
\sqrt{0.90}-1=-5.1\% || The steady yearly return that leads to the same 0.90. This is the **geometric mean**.
%%
> The arithmetic mean answers "what do I expect for *one* year?". The geometric mean answers "how fast did money *grow*?". The more returns fluctuate, the further apart they are. The gap is roughly half the variance.

### Step 3. The fund's return and yours
The fund did not decide when you paid in. So one judges it by the 0.90: **time-weighted return** −5.1% a year. You, however, had most of your money in the bad year. Your return is the rate $r$ at which your payments explain the final amount.
%% Money-weighted return
100(1+r)^2+400(1+r)=330 || 100 worked for two years, 400 for one.
100\cdot0.702^2+400\cdot0.702=330 || By trial: r = −29.8%.
%%
| Whose return? | Name | Result |
|---|---|---|
| advertised | arithmetic | +5.0% |
| of the fund | time-weighted | −5.1% |
| of you | money-weighted | −29.8% |

None of the three is miscalculated. They answer three questions.

<viz quDrag>

### Step 4. The average for regular savers
You buy units for 100 each month. The first time they cost 10, the second 15. You get 10 and 6.67 units. Average price: $200/16.67=12.00$, not 12.50. When it is cheap you automatically get more. This is the **harmonic mean**.

### Step 5. Three adjustments that change the picture
- **Inflation.** You earn 7%, prices rise by 3%. Real: $1.07/1.03-1=3.9\%$.
- **Borrowed money.** You own 100, borrow another 100 at 4%, and the investment brings 7%. You receive 14, pay 4, and keep 10: 10% on your money. At an investment return of −7% it would be −18%.
- **Compounding within the year.** 8% paid monthly is $(1+0.08/12)^{12}-1=8.30\%$. Paid at every instant: $e^{0.08}-1=8.33\%$. More is not possible.

### Step 6. Why experts use logarithms
With logarithms, chaining becomes adding: $\ln1.5+\ln0.6=0.405-0.511=-0.105$, and $e^{-0.105}=0.90$. In addition, +50% followed by −33.3% gives zero, and the log returns +0.405 and −0.405 show this at once. That is why models calculate with **log returns**, and customers are shown simple ones.`,
      map: R`| At the copier | Return | Our number |
|---|---|---|
| Average of the numbers on the buttons | arithmetic mean | +5% |
| The one button that you could press twice with the same result | geometric mean | −5.1% |
| How the machine worked | time-weighted return | −5.1% |
| What became of all your pictures | money-weighted return $r$ | −29.8% |

**Why do fluctuations cost money?** Try +50 and −50 on the figure: 0.75 is left, although the average is zero. After a loss of 50% you need a gain of 100% to be where you were, because the enlargement starts from a small picture. The stronger the buttons, the more is lost. This is what people mean by "volatility drag".

**Why logarithms?** They translate copier buttons into *steps on a staircase*. "Times 1.5" becomes 0.405 steps up, "times 0.6" becomes 0.511 steps down. Steps can be added, and at the end you translate back.

**Buying apples for the same amount each week** explains the harmonic mean. If they are cheap, you get many, if they are dear, few. So your average apple is cheaper than the average price on the sign.

> Where the picture stops being true: a copier does the same every time. With real returns nobody knows the next button, and the arithmetic mean is still the right answer to the question "what do I expect for the coming year alone?".`,
      check: R`?? A fund loses 50%. Which gain does it need to be back where it started?
- 50%
+ 100%
- 75%
= From 50 back to 100 is a doubling. The larger the loss, the more unequal the way back.
??
?? Two funds both have an arithmetic mean of 8%. A hardly fluctuates, B strongly. Who has more money after 20 years?
+ A
- B
- Both the same
= The geometric mean is the arithmetic mean minus about half the variance. With volatility of 20% this costs 2 points a year.
??
?? A client withdraws a large amount just before a crash. Which return is higher?
+ The client's money-weighted return
- The fund's time-weighted return
= The client had little money in the bad period, so their own experience was better than the fund's.
??`,
      traps: R`+10% and −10% cancel each other out :: 1.1 · 0.9 = 0.99. One per cent is missing.
The money-weighted return shows how good the manager is :: It also contains the decision of the client when to pay in.
Returns of different periods can be compared directly :: Convert first. 2% a month is 26.8% a year.`,
      try: R`An investment brings +20%, −10% and +5%. (a) Arithmetic mean? (b) Geometric mean? (c) Inflation was 2% a year. Real geometric return?
++ Solution
1. $(20-10+5)/3=5.0\%$.
2. $1.20\cdot0.90\cdot1.05=1.134$, and $1.134^{1/3}-1=4.28\%$.
3. $1.0428/1.02-1=2.2\%$.
++`,
      sum: R`1. Returns make gains comparable: per unit invested and per unit of time.
2. Over several periods returns are multiplied, so the geometric mean shows real growth.
3. Fluctuation lowers growth by roughly half the variance.
4. The time-weighted return judges the manager, the money-weighted return describes the investor.
5. Real, leveraged and log returns are the same information, adjusted for prices, loans or easier calculation.`,
      sym: R`r | Your yearly return r | The single rate at which your payments grow to the final amount. It is found by trial.`,
      viz: { quCopy: root => Z.bars(root, { title: 'Two buttons and a poster', note: 'You start with 100. Before the second button you add your second deposit.', signed: true, max: 70, sliders: [['a', 'First year', -60, 80, 1, 50, v => sg(0)(v) + '%'], ['b', 'Second year', -60, 80, 1, -40, v => sg(0)(v) + '%'], ['d', 'Second deposit', 0, 800, 50, 400, f(0)]],
        rows: v => { const A = 1 + v.a / 100, B = 1 + v.b / 100, end = (100 * A + v.d) * B, g = (sq(A * B) - 1) * 100, x = (-v.d + sq(v.d * v.d + 400 * end)) / 200, m = (x - 1) * 100, r = [['Average of the buttons (arithmetic)', (v.a + v.b) / 2], ['How the money grew (geometric)', g], ['Your own return (money-weighted)', m]]; return r.map(([n, y]) => [n, y, sg(1)(y) + '%', y < 0 ? C.bad : C.ok]); },
        out: v => { const e = (100 * (1 + v.a / 100) + v.d) * (1 + v.b / 100); return `<span>You paid in <b>${f(0)(100 + v.d)}</b> and now have <b>${f(0)(e)}</b>.</span>`; } }), quDrag: root => W(root, 'One investment, three stories', 'What became of 100 at the start, and of the 400 that followed', [
        ['The first 100', 'A splendid year.', 'First 100 after year 1', '150', 50],
        ['Then the crash', '40% are lost, but on 150: that is 60, more than had been gained.', 'First 100 after year 2', '90', 30],
        ['The 400 that came late', 'They only saw the crash.', '400 after one year', '240', 80],
        ['Everything together', '330 left of 500. The fund lost a tenth, you lost a third. The difference is timing.', 'Your account', '330 of 500', 66]]) }
    },
    tvm: {
      before: R`- What a yearly return is: [returns](@quant:returns).`,
      ask: R`You are 30 and want to have **1,000 a month** (12,000 a year, in today's money) for **25 years** from the age of 65. After inflation your savings earn **3% a year**. **How much must you save each year from now on, and why is it so much less than you think?**`,
      like: R`Roll a **snowball** down a long slope. At the top it is as small as a fist. For a long time nothing seems to happen. But the larger it is, the more snow sticks to it with every turn, and on the last metres it grows faster than you can run.

Interest is the snow. What matters most is not how large the first ball is but **how long the slope is**. Whoever starts at 45 is standing halfway down and must begin with a much larger ball in order to arrive with the same size.

<viz quSnow>`,
      steps: R`### Step 1. The exchange rate between today and later
Put 1 aside today: in one year it is 1.03, in two $1.03^2=1.061$, in 35 years $1.03^{35}=2.81$. And backwards: 1 unit in 35 years is worth $1/2.81=0.355$ today.
> You may only add amounts that have been brought to the **same date**. Choose the date yourself. Here the day of retirement is convenient.

### Step 2. What the pension costs on the first day of retirement
25 payments of 12,000. The first after one year is worth $12{,}000/1.03$, the last $12{,}000/1.03^{25}$. Adding 25 numbers is tedious, but there is a trick.
%% The annuity from two eternities
\frac{12{,}000}{0.03}=400{,}000 || With this in the bank you can take out 12,000 of interest every year *for ever*. This is a **perpetuity**.
\frac{400{,}000}{1.03^{25}}=191{,}042 || But you only need 25 years. The eternity that begins after 25 years is worth this much today, and you do not need it.
400{,}000-191{,}042=208{,}958 || What remains is the value of 25 payments. This is an **annuity**.
PV=A\cdot\frac{1-(1+r)^{-n}}{r} || The same steps with letters. You need not learn the formula any more, you can build it.
%%

### Step 3. What saving brings by then
You save an amount $A$ at the end of each of 35 years. The first saves 34 years of interest, the last none.
%% The value of saving 1 a year
\frac{1.03^{35}-1}{0.03}=60.46 || So much is there after 35 years if you save 1 a year. You paid in only 35.
%%

### Step 4. Bring both together
Both numbers stand on the same day, so they may be compared.
%% The answer
A=\frac{208{,}958}{60.46}=3{,}456 || Per year: 288 a month.
35\cdot3{,}456=120{,}960 || What you pay in altogether.
25\cdot12{,}000=300{,}000 || What you take out altogether.
%%
The difference of 179,040 is interest, and interest on interest.

<viz quPens>

### Step 5. What happens if you start later?
At 45 only 20 years remain. The factor falls from 60.46 to 26.87, and $208{,}958/26.87=7{,}776$ a year. The delay of 15 years more than doubles the amount. Money saved early works longest.

### Step 6. One brick for everything
| Stream of payments | Name | Value today |
|---|---|---|
| equal, for ever | perpetuity | $A/r$ |
| equal, $n$ years | annuity: loan, pension, coupons | eternity minus later eternity |
| for ever, growing by $g$ | share with growing dividends | $A/(r-g)$ |
| anything else | – | discount each payment and add up |

The last line is the general rule, and it has a name: **cash flow additivity**. If two streams of payments are equal, they must cost the same, otherwise there would be a profit without risk. Forwards, swaps and options are priced with this sentence.`,
      map: R`| On the slope | In the formula | Our number |
|---|---|---|
| Length of the slope | number of years $n$ | 35 |
| Snow that sticks with each turn | interest $r$ | 3% |
| A ball of 1 from the very top | $(1+r)^n$ | 2.81 |
| A new ball started every year | annuity factor | 60.46 |
| Size needed at the bottom | value of the pension | 208,958 |

**Different dates are different currencies.** You would never add 100 dollars and 100 yen. In the same way you may not add 100 today and 100 in ten years. First change everything into *one* currency: the money of one single day. The interest rate is the exchange rate.

%% The annuity as a sheet of paper with a corner cut off
\frac{A}{r} || A fountain that gives $A$ every year for ever. It costs $A/r$, for then the interest alone feeds it.
-\frac{A}{r}\cdot\frac{1}{(1+r)^n} || You give the fountain back after $n$ years. For this you get its price back, but only then, so less today.
=A\cdot\frac{1-(1+r)^{-n}}{r} || What you really pay for the years in between.
%%
**The growing perpetuity** is a fountain that gives a little more every year. It costs $A/(r-g)$. You ask for $r$, and growth already pays $g$ of it, so the water only has to earn the rest, $r-g$. If $g$ comes close to $r$, this rest becomes tiny and the price rises towards infinity.

> Where the picture stops being true: snow sticks on every slope. Interest after inflation was close to zero or below it for years, and then the longest slope helps little.`,
      check: R`?? A foundation wants to give away 50,000 a year for ever. It earns 4% after inflation. How much capital does it need?
- 500,000
+ 1,250,000
- 2,000,000
= 50,000/0.04. The interest is spent, the capital stays.
??
?? You take a loan of 200,000 over 20 years and have the choice of 30 years. What happens to the *total* interest?
- It stays the same, only spread out.
+ It rises considerably, although the instalment falls.
- It falls.
= You owe more for longer. A lower instalment is not a cheaper loan.
??
?? 1,000 today or 1,300 in five years, at 6%?
+ 1,000 today
- 1,300 in five years
= 1,000 grow to 1,338 in five years. The later amount is worth only 971 today.
??`,
      traps: R`Add amounts from different years :: First bring them to the same date. 100 now plus 100 in ten years is not 200.
At 6% money doubles in 100/6 = 17 years :: That would be without interest on interest. The rule of 72 says 12 years.
Growth g and rate r can be chosen freely in A/(r − g) :: Only if r is larger than g. Otherwise the value would be infinite, which means that the assumption is wrong.`,
      try: R`You borrow 10,000 at 6% and repay it in three equal yearly instalments. (a) Instalment? (b) What is owed after the first?
++ Solution
1. The annuity factor is $(1-1.06^{-3})/0.06=2.673$. So $10{,}000/2.673=3{,}741$.
2. Interest 600, repayment $3{,}741-600=3{,}141$. Still owed: 6,859.
3. Check: two instalments of 3,741 at 6% are worth $3{,}741\cdot1.8334=6{,}859$. It fits.
++`,
      sum: R`1. A discount rate is the exchange rate between today and later.
2. Amounts may only be compared or added on the same date.
3. A perpetuity is worth A/r, because its interest pays A for ever.
4. An annuity is a perpetuity minus a perpetuity that begins later.
5. Equal streams of payments must have equal prices, and complicated ones may be split into simple ones.`,
      sym: R`A | Regular payment A | The equal amount paid or received at the end of each year.
r | Interest rate r | Yearly return on the savings. Here 3% after inflation.
n | Number of payments n | For how many years the amount is paid.
g | Growth rate g | By how much the payment grows each year.`,
      viz: { quSnow: root => Z.bars(root, { title: 'The same pension, another starting point', note: '12,000 a year from 65 to 90. How large must the yearly deposit be, and who pays the 300,000?', max: 300, sliders: [['a', 'You start at the age of', 20, 62, 1, 30, f(0)], ['r', 'Real return', 0, 7, .5, 3, v => f(1)(v) + '%']],
        rows: v => { const r = v.r / 100, n = 65 - v.a, pv = r ? 12 * (1 - (1 + r) ** -25) / r : 300, k = r ? ((1 + r) ** n - 1) / r : n, A = pv / k; return [['You pay in yourself (thousands)', A * n, f(0)(A * n), C.water], ['The snow: interest (thousands)', 300 - A * n, f(0)(300 - A * n), C.hot]]; },
        out: v => { const r = v.r / 100, n = 65 - v.a, pv = r ? 12 * (1 - (1 + r) ** -25) / r : 300, k = r ? ((1 + r) ** n - 1) / r : n; return `<span>Deposit a year: <b>${KT.tools.big(1000 * pv / k)}</b></span><span>${n > 25 ? 'A long slope: the snow does most of the work.' : 'A short slope: you must push almost everything yourself.'}</span>`; } }), quPens: root => { const S = t => 3456 * (1.03 ** t - 1) / .03 / 1000; G(root, 'A life in one curve', 'Savings in thousands, in today’s money', { x: [30, 90, 'Age'], y: [0, 230, 'Savings, thousands'], vline: 65 }, [
        ['Only what you paid in', a => a <= 65 ? 3.456 * (a - 30) : NaN, 'Without interest', 'A straight line that ends at 121,000. That would not be enough for eleven years of pension.'],
        ['Savings with interest', a => a <= 65 ? S(a - 30) : NaN, 'With interest on interest', 'At first almost no difference. Towards the end interest brings more each year than you pay in.'],
        ['Pension', a => a >= 65 ? 208.958 * 1.03 ** (a - 65) - 12 * (1.03 ** (a - 65) - 1) / .03 : NaN, 'Living from it', 'You take out 12,000 each year, but the rest goes on earning. So it lasts for 25 years. At 90 it is used up.']]); } }
    },
    moments: {
      before: R`- What a return is: [returns](@quant:returns).`,
      ask: R`A fund reports five monthly returns: **2, 3, 1, 4 and −10** per cent. A second one: **1, 2, 0, 1 and −4**. **Describe the first fund with as few numbers as possible so that somebody who has not seen the list is not surprised later. And do the two protect each other?**`,
      like: R`Lay a **ruler** on your finger and put a coin on it for every month: one at 2, one at 3, one at 1, one at 4 and one far away at −10. Where must the finger be so that the ruler does not tip over? That place is the **mean**, 0. Look closely: four coins lie on one side, and a single one keeps the balance, because it is so far out.

The **median** does not care about distances. It is the coin in the middle of the queue: 2.

Move the coin of the fifth month and see who follows it and who does not:

<viz quRuler>`,
      steps: R`### Step 1. The middle
The **mean**: $(2+3+1+4-10)/5=0$. The **median** (sort, take the one in the middle): **2**. Both are correct and they tell different stories. In a typical month you earn 2, but on average nothing. If mean and median are far apart, one side is longer than the other.

### Step 2. The spread
How far are the values from the mean of 0?
%% Standard deviation by hand
2,\ 3,\ 1,\ 4,\ -10 || The deviations. Their sum is zero, so they cannot simply be averaged.
4+9+1+16+100=130 || Squared: no more minus signs, and large deviations count much more. 100 of the 130 come from one month.
\frac{130}{5-1}=32.5 || The **variance**. Dividing by 4 and not by 5: the mean was calculated from the same data and lies too well in the middle of them.
\sqrt{32.5}=5.7 || Back to per cent: the **standard deviation**.
%%

### Step 3. Only the unpleasant side
Nobody complains about surprises upwards. If one takes only the negative deviations, $\sqrt{100/4}=5.0$ remains: the **semideviation**. Almost the whole spread of this fund is risk of loss.

### Step 4. The shape
- **Skewness** asks whether one side is longer. One cubes the deviations, so that the sign survives. Here: $8+27+1+64-1{,}000=-900$: strongly negative. Many small gains, a rare large loss. Insurers and sellers of options look like this.
- **Kurtosis** asks how much extremes contribute. One takes the fourth power. The bell curve has the value 3. Monthly returns of shares usually have 4 to 6, daily ones 10 or more.

<viz quShape>

> Two funds with the same mean and the same standard deviation can be completely different: one never loses more than 8%, the other loses 25% once in ten years. The third and fourth numbers tell you which one you have.

### Step 5. Two funds together
Multiply the deviations month by month: $2\cdot1+3\cdot2+1\cdot0+4\cdot1+(-10)(-4)=52$. Divided by 4 this is the **covariance**, 13. It says that they move in the same direction, but its size is hard to read. So one divides by both standard deviations (5.70 and 2.35).
%% Correlation
\frac{13}{5.70\cdot2.35}=0.97 || Almost 1: in a straight line together. No protection.
0.63 || The same calculation *without* the fifth month. One single month has made most of it.
%%
This is how correlation behaves in practice: in calm times it looks moderate, in the bad month it is close to 1.`,
      map: R`| On the ruler | Number | Our fund |
|---|---|---|
| Balance point | mean | 0 |
| Middle of the queue | median | 2 |
| Typical distance of the coins from the finger | standard deviation | 5.7 |
| Only the distances to the left | semideviation | 5.0 |
| The ruler sticks out much further on one side | skewness | strongly negative |
| Single coins lie extremely far out | kurtosis | above 3 |

**Why divide by 4 and not by 5?** Think of a **notebook with five pages**: five data, five pages of information. For calculating the mean you have torn out one page. Four are left with which you can say something about the spread. Or think of five friends who must have 0 on average: four may choose their number freely, and the fifth has no choice left.

**Why square?** Because the distances to the left and right would cancel out at the balance point. That is just the definition of the balance point.

**Correlation is dancing.** +1: both dancers make the same step at the same time. −1: one goes forward when the other goes back. 0: they do not hear the same music. The two funds danced together at 0.63 in ordinary months, and when the lights went out, they held on to each other: 0.97.

**The lottery ticket in the savings book.** A portfolio goes up or down by 1 every month. Its kurtosis is 1, the smallest possible. Now put a single lottery ticket in it, which pays 30 in one month out of a thousand. In a drawing of the distribution you see *no difference*: the middle looks exactly as before. But the kurtosis jumps to more than 200. So kurtosis does not tell you how pointed the middle is, although many books say so. It tells you **how far out the rare things lie**. It is a lever: a small weight far outside lifts more than a crowd near the pivot. (After [an answer on Quantitative Finance Stack Exchange](https://quant.stackexchange.com/a/45344).)

> Where the picture stops being true: coins stay where they lie. The next month brings a new coin, and it can lie further out than all the others so far.

Idea from: [Martin, The use of analogies in teaching introductory statistics](https://jse.amstat.org/v11n2/martin.html).`,
      check: R`?? A street has nine houses at 300,000 and one at 5 million. Which number describes a typical house?
- The mean
+ The median
- The standard deviation
= The mean is 770,000, and there is no house at this price. One extreme value drags it.
??
?? A strategy wins 1% in 98 of 100 months and loses 40% in two. Its standard deviation looks harmless. What reveals it?
+ Negative skewness and high kurtosis
- A high mean
- A low median
= Standard deviation counts all fluctuation alike. Skewness shows that the rare large values all lie on the loss side.
??
?? The correlation between two funds is zero. Are they independent?
- Yes
+ Not necessarily
= Correlation only sees straight lines. If one fund wins whenever the other moves strongly in *either* direction, correlation can be zero although the connection is close.
??`,
      traps: R`"Average return 0" means that nothing happened :: Four good months and one disaster also give 0.
High correlation means that one causes the other :: Often a third thing moves both, for example the whole market.
Five values are enough for the kurtosis :: The higher the power, the more a single value decides. For skewness and kurtosis one needs hundreds of observations.`,
      try: R`Returns: 6, −2, 4, 0. (a) Mean and median? (b) Standard deviation? (c) Semideviation around the mean?
++ Solution
1. Mean 2. Sorted −2, 0, 4, 6: median 2. The data are symmetric.
2. Deviations 4, −4, 2, −2. Squares: 16, 16, 4, 4, together 40. $40/3=13.3$, root 3.65.
3. Only −4 and −2: $16+4=20$, $20/3=6.67$, root 2.58.
++`,
      sum: R`1. Four questions describe data: where is the middle, how wide is the spread, is one side longer, and how often are there extremes.
2. The mean reacts to extreme values, the median does not.
3. The standard deviation is the typical distance from the mean, and semideviation counts only the bad side.
4. Negative skewness with high kurtosis is the picture of many small gains and a rare large loss.
5. Correlation measures only movement in a straight line, and a single extreme value can create it.`,
      viz: { quRuler: root => Z.bars(root, { title: 'Move one coin', note: 'Months: 2, 3, 1, 4 and the one you set.', signed: true, max: 14, sliders: [['x', 'Fifth month', -25, 25, 1, -10, v => sg(0)(v) + '%']],
        rows: v => { const a = [2, 3, 1, 4, v.x], m = a.reduce((s, x) => s + x, 0) / 5, md = [...a].sort((x, y) => x - y)[2], s = sq(a.reduce((t, x) => t + (x - m) ** 2, 0) / 4); return [['Balance point (mean)', m, sg(1)(m), C.water], ['Middle of the queue (median)', md, sg(1)(md), C.ok], ['Typical distance (standard deviation)', s, f(1)(s), C.hot]]; },
        out: v => `<span>${v.x < -5 ? 'One coin far out pulls the balance point and doubles the spread. The median does not move.' : v.x > 9 ? 'Now a stroke of luck does the same in the other direction.' : 'All coins lie close together: mean and median tell the same story.'}</span>` }), quShape: root => G(root, 'Same mean, same standard deviation', 'Three distributions with mean 0 and standard deviation 1', { x: [-5, 4, 'Return, in standard deviations'], y: [0, .62, 'How often'], fy: v => v.toFixed(1) }, [
        ['Bell curve', x => N(x, 0, 1), 'The yardstick', 'Skewness 0, kurtosis 3. Beyond −4 there is practically nothing.'],
        ['Fat tails', x => .9 * N(x, 0, .745) + .1 * N(x, 0, 2.236), 'Calm and wild months mixed', 'More very quiet months in the middle and more extremes outside. At first glance it looks harmless.'],
        ['Negative skew', x => .85 * N(x, .353, .55) + .15 * N(x, -2, .5), 'Small gains, rare large losses', 'The peak lies on the right, in the area of gains. The danger lies in the long left tail.']]) }
    },
    probability: {
      before: R`- A probability is a share: 14% means 14 of 100 similar cases.`,
      ask: R`A bank knows from experience that **2 of 100** customers do not repay their loan. It buys a warning system. Of those who later fail it recognises **80%**. Of the good ones it wrongly reports **10%**. Today the system reports customer Miller. **How likely is it that Miller will not repay?**

Most people say "about 80%". The true figure is a sixth of that.`,
      like: R`A **smoke alarm** goes off in a hotel with 1,000 rooms. In how many of the rooms with an alarm is there really a fire? The manufacturer says: "It recognises 80% of all fires." That sounds as if the answer were 80%. But most alarms come from *showers and toast*, simply because there are so many rooms without a fire.

So look only at the rooms in which it is ringing, and count. The picture shows 100 of these rooms. Change how rare fires are:

<viz quAlarm>

If fires are very rare, even an excellent alarm is almost always wrong. That is not the fault of the alarm.`,
      steps: R`### Step 1. Do not calculate, count
Imagine 1,000 customers.
| | Fail | Repay | Together |
|---|---|---|---|
| **Alarm** | 16 | 98 | **114** |
| No alarm | 4 | 882 | 886 |
| Together | 20 | 980 | 1,000 |

20 fail (2%), and 80% of them trigger an alarm: 16. Of the 980 good ones, 10% trigger one: 98.

### Step 2. Look only at the row that has happened
Miller is one of the 114 with an alarm. Of these, 16 fail.
%% Bayes' formula is this division
\frac{16}{114}=14\% || The probability *given* the alarm.
P(F\mid A)=\frac{P(A\mid F)\,P(F)}{P(A)}=\frac{0.8\cdot0.02}{0.114}=0.14 || The same with letters: F for fail, A for alarm.
%%
Why so little? Because good customers are 49 times as many. Even a small error among very many people produces more alarms than a high hit rate among few.

> 80% is the probability of an alarm *given* a failure. 14% is the probability of a failure *given* an alarm. Exchanging the two is one of the most expensive errors in medicine, in court and in finance.

### Step 3. Is the system useless?
No. Before the alarm the probability was 2%, afterwards it is 14%: seven times as high. Information does not give certainty, it **shifts probabilities**. And one can go on: a second, *independent* system also reports Miller.
%% Second message
\frac{0.14\cdot0.8}{0.14\cdot0.8+0.86\cdot0.1}=57\% || The old result is the new starting point.
%%

<viz quBayes>

### Step 4. From probability to money
The bank lends 100 and asks for 8 of interest. If the customer fails, it gets back 40.
%% Expected value: every outcome times its probability
0.98\cdot8+0.02\cdot(-60)=6.64 || An ordinary customer: worthwhile.
0.86\cdot8+0.14\cdot(-60)=-1.52 || Miller: not at this price.
\frac{0.14\cdot60}{0.86}=9.8 || With interest of at least 9.8 the loan would break even.
%%
The **expected value** is the average over many Millers. This one Miller will bring +8 or −60, and never −1.52.

### Step 5. Independent or not?
Two loans with a failure probability of 2% each. If they have nothing to do with each other, both fail with $0.02\cdot0.02=0.04\%$. But if both customers work in the same factory, the second is likely to fail *given* that the first has: perhaps 50%. Then it is $0.02\cdot0.5=1\%$, 25 times as much. Multiplying is only allowed with the *conditional* probability.`,
      map: R`| In the hotel | Bank | Our number |
|---|---|---|
| Rooms with a real fire | customers who fail, $P(F)$ | 2% |
| Alarm in case of fire | $P(A\mid F)$ | 80% |
| Alarm because of a shower | false alarm | 10% |
| Rooms in which it rings | $P(A)$ | 11.4% |
| Real fire if it rings | $P(F\mid A)$ | 14% |

%% Bayes' formula in one sentence
\frac{\text{real fires that ring}}{\text{everything that rings}}=\frac{16}{114}=14\% || Do not learn the formula. Learn the sentence.
%%
**Dogs and four legs.** All dogs have four legs. But not everything with four legs is a dog. $P(\text{alarm}\mid\text{failure})$ and $P(\text{failure}\mid\text{alarm})$ differ in exactly this way, and still people exchange them all the time.

**The second witness.** After the first alarm the porter thinks: 14%. Then a guest says that she smells smoke. The porter does not start again from 2%. The 14% are the new beginning, and now it is 57%. This is what learning looks like: *yesterday's answer is today's question.*

**The expected value is a casino's view.** A single player wins or loses. The casino sees a million games and knows almost to the cent what comes out. The bank is the casino, Miller is one game.

**The penalty taker.** A new player takes the first penalty and misses. Does the player score 0% of all penalties? Nobody believes that. You have seen thousands of penalties, and about 75 of 100 go in. So you start *as if* this player had already taken 100 penalties and scored 75. After the miss it is 75 of 101, which is 74%. After 40 real penalties with 36 goals it is $\frac{75+36}{100+40}=79\%$, not 90%. The longer the player plays, the less the invented 100 matter. A bank needs exactly this trick: a new class of customers with 30 loans and no failure does not have a failure rate of 0%. If you begin with 2 of 100, it is $\frac{2+0}{100+30}=1.5\%$. This way of learning is called the **beta distribution**. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/47782), where it is told with baseball.)

> Where the picture stops being true: the second witness helps only if she is independent. If she has just been woken by the same alarm, she has not told you anything new.`,
      check: R`?? In a country 1 of 10,000 people is a terrorist. A test recognises 99% of them and has 1% false alarms. Somebody is reported. Probability that it is a terrorist?
- 99%
- 50%
+ About 1%
= Of 10,000 people about 1 is found correctly, and 100 are reported wrongly. That is 1 of 101.
??
?? In roulette red has come five times. What is the probability of black next?
- Greater than of red
+ The same as always
= The wheel has no memory. The five results are independent of the next.
??
?? An investment has an expected value of +5%. What do you know for certain about next year?
+ Nothing about the individual result, only about the average of many repetitions.
- That a gain is likelier than a loss.
- That it will earn about 5%.
= It may lose in 9 of 10 cases and win a lot in one, and still have a positive expected value.
??`,
      traps: R`A 90% accurate test is right in 90% of reports :: That depends on how frequent the thing itself is. For rare things most alarms are false.
"It did not rain although the forecast said 70%" proves an error :: On 3 of 10 such days it should stay dry.
Probabilities may always be multiplied :: Only for independent events. In a crisis hardly anything is independent.`,
      try: R`30% of fund managers are skilled. A skilled one beats the market in a given year with 60%, an unskilled one with 45%. A manager has beaten it. (a) Probability of skill? (b) And after a second good year?
++ Solution
1. Of 1,000: 300 skilled, 180 of them win. 700 others, 315 win. $180/495=36\%$.
2. $0.364\cdot0.6/(0.364\cdot0.6+0.636\cdot0.45)=0.218/0.505=43\%$. Two good years say surprisingly little.
++`,
      sum: R`1. A probability is a statement about many similar cases, not about one.
2. Conditional probability means: count only the cases in which the known event has happened.
3. Bayes' formula turns "alarm given failure" into "failure given alarm", and the starting frequency matters most.
4. The expected value weights every outcome by its probability and describes the average, not the single case.
5. Multiplying probabilities requires independence or the correct conditional probability.`,
      sym: R`F | The event F | The customer fails to repay.
A | The event A | The system gives an alarm.
P | Probability | Share of all cases in which something happens. The bar inside the brackets means "given".`,
      viz: { quAlarm: root => { const g = v => { const b = v.b * v.h, x = (100 - v.b) * v.w; return 100 * b / (b + x || 1); }; Z.crowd(root, { title: 'A hundred rooms in which it is ringing', note: 'How many of the alarms are real?', sliders: [['b', 'Fires (they fail)', .5, 50, .5, 2, v => f(1)(v) + '%'], ['h', 'Alarm if there is a fire', 10, 100, 5, 80, v => f(0)(v) + '%'], ['w', 'Alarm without a fire', 1, 50, 1, 10, v => f(0)(v) + '%']],
        groups: v => [['really on fire', g(v), C.bad], ['shower or toast', 100 - g(v), C.water]], out: v => `<span>The alarm has raised the probability from <b>${f(1)(v.b)}%</b> to <b>${f(0)(g(v))}%</b>.</span>` }); }, quBayes: root => W(root, 'How each message shifts the probability', 'Probability that the customer fails', [
        ['Before', 'Without information Miller is like everyone else.', 'No message', '2%', 2],
        ['The first alarm', 'Seven times as likely, but still six of seven reported customers repay.', 'One alarm', '14%', 14],
        ['The second alarm', 'An independent second system also reports. Now it is more likely than not.', 'Two alarms', '57%', 57],
        ['The third alarm', 'Weak signals together become a strong one, provided they are really independent.', 'Three alarms', '91%', 91]]) }
    },
    dists: {
      before: R`- What a probability and an expected value are: [probability](@quant:probability).
- What a standard deviation is: [describing data](@quant:moments).`,
      ask: R`A bank has **100 loans**. Each fails within a year with a probability of **3%**. The bank can bear up to nine failures. **How likely are ten or more?** You will find four answers: "0.01%", "0.09%", "0.1%" and "8%". They differ only in the *story* one tells about the loans.`,
      like: R`You organise an **outdoor party** for 100 guests, and each guest comes too late with a probability of 3%. You can cope with nine latecomers. How often will it be ten or more?

- If each guest is late for a private reason (missed the bus, lost the key), ten at the same time hardly ever happens.
- But perhaps on one evening out of ten there is a **thunderstorm**, and then *everybody's* bus is late.

On average 3 guests are late in both cases. In the first case ten latecomers are a miracle, in the second a rainy Saturday. A distribution is not a formula first of all. It is **a story about why things happen**. Choose your limit and compare the stories:

<viz quLate>`,
      steps: R`### Step 1. The story of the coin: binomial
Each loan is a coin that shows "failure" with 3%. The coins do not know each other. How probable is it that none fails? $0.97^{100}=4.8\%$. Exactly one? One of the 100 fails, 99 do not, and there are 100 possibilities:
%% Counting failures
100\cdot0.03\cdot0.97^{99}=14.7\% || Exactly one failure.
P(k)=\binom{n}{k}p^k(1-p)^{n-k} || In general: number of ways to choose k of n loans, times the probability of each way.
100\cdot0.03=3,\qquad\sqrt{100\cdot0.03\cdot0.97}=1.7 || Expected number and standard deviation.
0.09\% || Ten or more, added up. Once in a thousand years.
%%

### Step 2. The story of rare events: Poisson
Forget the 100. Failures simply arrive, on average three a year. One number suffices: $\lambda=3$.
%% Poisson
P(k)=\frac{\lambda^k}{k!}e^{-\lambda} || Probability of k events.
e^{-3}=5.0\% || No failure. The binomial gave 4.8%: almost the same.
%%
It is used where one cannot count "attempts": frauds per month, breakdowns per year. The time until the next event then follows the **exponential** distribution: three quiet months in a row have the probability $e^{-3\cdot0.25}=47\%$.

### Step 3. The story of many small influences: normal
Add up many independent small things and you get a bell curve, no matter what the individual ones look like. With mean 3 and standard deviation 1.7, ten or more lies almost four standard deviations out: **0.01%**. Here you see the weakness: the bell curve is symmetric, but failures are not (there are never fewer than zero). In the middle it is good, at the end it is ten times too small.

### Step 4. The story with weather: a mixture
In truth the loans *do* know each other: they live in the same economy. In nine of ten years each fails with 2%, in one of ten with 12%. On average again 3%.
%% The same 3%, another world
0.9\cdot2\%+0.1\cdot12\%=3\% || Nobody sees a difference in the average.
0.9\cdot0.00003+0.1\cdot0.77=7.7\% || Ten or more. In a bad year it happens in 77% of cases.
%%
**About 8% instead of 0.09%.** Not the calculation was wrong, but the story.

<viz quDist>

### Step 5. The story of multiplication: lognormal
A share changes by a small *percentage* each day. Percentages are multiplied, and their logarithms added. So the logarithm of the price is normal and the price itself **lognormal**: never negative, long to the right.

### Step 6. The small family for tests
| Story | Distribution | For what? |
|---|---|---|
| mean of few data, spread also estimated | Student's *t* | is the mean different from zero? |
| sum of squared normals | chi-square | is the variance as claimed? |
| ratio of two of these | *F* | are two variances equal? does a regression explain anything? |
| a share between 0 and 1 | beta | recovery rates |
| everything equally likely | uniform | raw material of every simulation |`,
      map: R`| Story about the guests | Distribution | Ten or more late |
|---|---|---|
| Each one tosses a private coin | binomial | 0.09% |
| Late arrivals drip in like raindrops, three per evening | Poisson | 0.1% |
| Many small influences add up | normal | 0.01% |
| One evening in ten there is a storm | mixture | about 8% |

**Raindrops on a paving stone.** That is Poisson. You do not count how many drops *could* have fallen. You only know: three per minute on average. And the waiting time for the next drop has no memory. That it has been dry for two minutes does not mean that a drop is due.

**A thousand people push a car**, some forwards, some backwards, each a little. Where does it end up? Almost always near the middle, hardly ever far out. This is the bell curve: it appears wherever many small, independent pushes *add up*.

**And if the pushes multiply?** Then things cannot become negative, but they can become very large, like the size of towns or the price of a share: lognormal.

**Off the peg.** Choosing a distribution is like buying a jacket. First the cut (which story?), then the size (which parameters?). The right size of the wrong cut still does not fit.

**The bus stop.** A bus comes every 15 minutes on average. With a timetable you wait 7.5 minutes on average. But if the buses arrive completely at random, you wait **15 minutes**, however long the others at the stop have been standing there. There are two reasons. First, a random bus has no memory and does not know that it is "due". Second, you more often arrive in a *long* gap than in a short one, simply because long gaps take up more of the day. The same holds for a loan with a constant danger of failure: three quiet years do not bring the failure closer, and they do not push it away. This is what "exponential" means. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/122725).)

> Where the picture stops being true: at a party you would see the storm. In the data of nine quiet years there is no sign that a tenth one is coming.

Idea from: the clothing rack is from [Martin, The use of analogies in teaching introductory statistics](https://jse.amstat.org/v11n2/martin.html).`,
      check: R`?? Which distribution suits the number of cyber-attacks on a bank per month?
- Normal
+ Poisson
- Uniform
= Rare events that occur at random moments, with no fixed number of attempts.
??
?? Mean 3 failures. In your data the variance of the number of failures is 12. What does this tell you?
- Nothing, this is chance.
+ The failures are not independent.
- The mean was calculated wrongly.
= For independent failures the variance is about as large as the mean. Four times as much is a sign of common causes.
??
?? Why is a share price not normally distributed in the models?
+ Because it cannot be negative and grows in percentages.
- Because normal distributions are only for small numbers.
= Percentage changes multiply. The product of many small factors is lognormal.
??`,
      traps: R`The normal distribution is the normal case :: It applies to sums of many *independent* influences. In crises independence disappears.
If mean and standard deviation are right, the distribution is right :: For risk only the outer end counts, and precisely that can be completely different.
Choose the distribution that fits the data best :: First ask which story fits. With few data almost anything "fits".`,
      try: R`A call centre receives 2 complaints a day on average. (a) Probability of a day without any? (b) Of exactly two? (c) Of more than two?
++ Solution
1. $e^{-2}=13.5\%$.
2. $\frac{2^2}{2}e^{-2}=27.1\%$.
3. Exactly one: 27.1%. So $1-0.135-0.271-0.271=32.3\%$.
++`,
      sum: R`1. Every distribution is the answer to a story, so choose the story and not the formula.
2. Binomial counts successes among independent attempts, Poisson counts rare events over time.
3. Sums of many small independent influences are normal, products are lognormal.
4. If a common cause is mixed in, the average stays the same and the extremes become far more frequent.
5. The t, chi-square and F distributions are tools for judging estimates.`,
      sym: R`n | Number of attempts n | Here the 100 loans.
k | Number of events k | How many failures one asks about.
p | Probability of a single failure | Here 3% for each loan.
\lambda | Average number of events λ | How many events one expects in the period. Here 3 a year.
P | Probability | Share of all possible years in which exactly k events happen.`,
      viz: { quLate: root => { const po = k => E(-3 + k * Math.log(3) - LF(k)), T = (g, k) => { let s = 0; for (let i = 0; i < k; i++) s += g(i); return Math.max(0, 100 * (1 - s)); }; Z.bars(root, { title: 'The same average, four stories', note: '100 guests, on average 3 are late. How likely is it that at least this many are late?', max: 100, sliders: [['k', 'At least', 1, 16, 1, 10, f(0)]],
        rows: v => { const k = Math.round(v.k), p = x => x < .005 ? 'below 0.01%' : (x < 1 ? f(2) : f(1))(x) + '%', a = T(i => bin(i, 100, .03), k), b = T(po, k), c = 100 * (1 - window.KTPlot.normCdf((k - 3) / 1.706)), d = .9 * T(i => bin(i, 100, .02), k) + .1 * T(i => bin(i, 100, .12), k); return [['Private coins (binomial)', a, p(a), C.water], ['Raindrops (Poisson)', b, p(b), C.water], ['Many small pushes (normal)', c, p(c), C.water], ['With a storm (mixture)', d, p(d), C.bad]]; },
        out: v => `<span>${v.k < 5 ? 'In the middle all stories say almost the same.' : 'Far out they differ by factors, and this is where risk lives.'}</span>` }); }, quDist: root => { const F = f => x => { const k = Math.round(x); return k < 0 ? NaN : 100 * f(k); }; G(root, 'How many of 100 loans fail?', 'Probability of each number, average 3 in every case', { x: [0, 22, 'Number of failures'], y: [0, 26, 'Probability, %'], vline: 9.5 }, [
        ['Independent', F(k => bin(k, 100, .03)), 'The loans do not know each other', 'Almost everything lies between 0 and 7. To the right of the dashed line there is practically nothing.'],
        ['Bell curve', x => 100 * N(x, 3, 1.706), 'The approximation', 'Good in the middle, too thin on the right.'],
        ['Common economy', F(k => .9 * bin(k, 100, .02) + .1 * bin(k, 100, .12)), 'Good and bad years mixed', 'The same average. But a second hill appears at about 12. It is the bad year, and it decides whether the bank survives.']]); } }
    },
    multi: {
      before: R`- Expected value and conditional probability: [probability](@quant:probability).
- Covariance and correlation: [describing data](@quant:moments).`,
      ask: R`Next year brings a **recession** (20%), an **ordinary year** (50%) or a **boom** (30%). Shares then earn **−20, 8 and 25%**, bonds **6, 4 and 1%**. You own only bonds, because you want as little risk as possible. **Can adding shares make your portfolio *safer*?**`,
      like: R`On an island there are two shops. One sells **umbrellas**, the other **ice cream**. Each of them alone is a risky business: if it rains, nobody buys ice cream, and in sunshine nobody buys umbrellas. But whoever owns *both* earns something every day.

Nobody has made the weather more reliable. The two risks have simply been put together in such a way that they *cancel*.

Your bonds are the umbrellas, and shares are the ice cream. The question of the lesson is: how much ice cream should an umbrella shop sell? Mix them:

<viz quIsland>`,
      steps: R`### Step 1. Each on its own
%% Expected return
0.2\cdot(-20)+0.5\cdot8+0.3\cdot25=7.5 || Shares.
0.2\cdot6+0.5\cdot4+0.3\cdot1=3.5 || Bonds.
%%
The standard deviations: 15.6 for shares, 1.8 for bonds. Shares look almost nine times as dangerous.

### Step 2. How do they move together?
Write down the deviations from the expected value.
| | Recession | Ordinary | Boom |
|---|---|---|---|
| Shares | −27.5 | +0.5 | +17.5 |
| Bonds | +2.5 | +0.5 | −2.5 |
| Product | −68.75 | +0.25 | −43.75 |

%% Covariance
0.2\cdot(-68.75)+0.5\cdot0.25+0.3\cdot(-43.75)=-26.75 || The weighted average of the products: negative, so they move in opposite directions.
\frac{-26.75}{15.6\cdot1.8}=-0.95 || As a correlation: almost perfectly opposite.
%%

### Step 3. Mix 10% shares into the bonds
Simply calculate state by state.
| | Recession | Ordinary | Boom | Expected | Standard deviation |
|---|---|---|---|---|---|
| Only bonds | 6 | 4 | 1 | 3.5 | 1.8 |
| **90% bonds, 10% shares** | 3.4 | 4.4 | 3.4 | **3.9** | **0.5** |
| Half and half | −7 | 6 | 13 | 5.5 | 6.9 |

**Yes.** With 10% of the "dangerous" investment the return is higher *and* the fluctuation less than a third. What the shares lose in a recession, the bonds gain.

### Step 4. Why this works: the middle term
From school: $(a+b)^2=a^2+2ab+b^2$. Exactly the same holds for risk.
%% Variance of a mixture
\sigma_p^2=w_A^2\sigma_A^2+w_B^2\sigma_B^2+2w_Aw_B\,\sigma_{AB} || Own risk of the first, own risk of the second, and **what they do together**.
0.01\cdot243.25+0.81\cdot3.25+2\cdot0.09\cdot(-26.75)=0.25 || With numbers. The middle term takes away almost everything. The root of 0.25 is 0.5.
%%

<viz quMix>

### Step 5. With many investments only the middle terms are left
With 2 investments there are 2 own risks and 2 common ones. With 100 there are 100 own ones and 9,900 common ones. Take shares with a volatility of 20% each and a correlation of 0.3.
| Number of shares | Volatility of the portfolio |
|---|---|
| 1 | 20.0% |
| 2 | 16.1% |
| 100 | 11.1% |
| infinitely many | 11.0% |

The own risks disappear, the common one stays. The limit is $20\%\cdot\sqrt{0.3}=11.0\%$. That is why correlation is the most important number of a large portfolio.

### Step 6. How far is the edge?
Which mixture has the smallest probability of falling below a threshold, say 2%? For each: (expected return − threshold) ÷ standard deviation. For pure bonds $1.5/1.8=0.83$, for the 10% mixture $1.9/0.5=3.8$. The larger the figure, the more standard deviations of safety (**Roy's safety-first ratio**). If the threshold is the riskless rate, it is called the **Sharpe ratio**.`,
      map: R`| On the island | Portfolio | Our number |
|---|---|---|
| Weather | state of the economy | recession, ordinary, boom |
| Umbrellas | bonds | +6 in rain, +1 in sunshine |
| Ice cream | shares | −20 in rain, +25 in sunshine |
| "When one goes well, the other goes badly" | covariance $\sigma_{AB}$ | −26.75 |
| Best mixture for calm sleep | minimum of $\sigma_p$ | about 10% ice cream |

%% Why the middle term is the most important one
w_A^2\sigma_A^2 || How restless the ice cream shop is by itself.
+\,w_B^2\sigma_B^2 || How restless the umbrella shop is by itself.
+\,2w_Aw_B\,\sigma_{AB} || And whether they are restless on the *same* days. If not, this part is negative and eats up the others.
%%
**Two people in a rowing boat.** Each of them sways. If both sway to the same side at the same time, the boat capsizes. If they sway in opposite directions, the boat lies still. For the boat it is not important how much each sways, but *whether they do it together*.

**A choir of 100 singers.** Everyone is sometimes a little out of tune, and in a choir this disappears. But if the *piano* is out of tune by a semitone, all sing wrong together, and a hundred more singers do not help. The 11% that remain in the table of step 5 are the piano.

> Where the picture stops being true: rain and sunshine exclude each other. Shares and bonds do not always. In 2022 both fell in the same year: it was a storm in which nobody wanted umbrellas or ice cream.`,
      check: R`?? Two investments each have a volatility of 10% and a correlation of 1. What is the volatility of half and half?
+ 10%
- 7.1%
- 5%
= If they always move together, there is nothing to balance. Only with a correlation below 1 does risk fall.
??
?? And with a correlation of 0?
- 5%
+ 7.1%
- 10%
= 0.25 · 100 + 0.25 · 100 = 50, and its root is 7.1.
??
?? A portfolio has 200 shares. Which piece of information about a further share matters most for total risk?
- Its own volatility
+ Its correlation with the others
- Its price
= Its own volatility disappears among 200. What remains is how it moves with the rest.
??`,
      traps: R`The volatility of a mixture is the average of the volatilities :: This is only true with a correlation of 1. It is the upper limit.
Adding a risky investment always increases risk :: Here 10% shares reduced it from 1.8 to 0.5.
Correlation is a property of the two investments that never changes :: Between shares and bonds it was negative from about 2000 to 2020 and positive in 2022, when both fell.`,
      try: R`A has an expected return of 10% and a volatility of 20%, B 4% and 8%, correlation 0.25. For 40% A and 60% B: (a) expected return, (b) volatility.
++ Solution
1. $0.4\cdot10+0.6\cdot4=6.4\%$.
2. Covariance: $0.25\cdot20\cdot8=40$. $0.16\cdot400+0.36\cdot64+2\cdot0.4\cdot0.6\cdot40=64+23.0+19.2=106.2$. Root: 10.3%. The average would have been 12.8%.
++`,
      sum: R`1. A table of states with probabilities contains everything about several uncertain things.
2. Covariance is the average product of the deviations, and correlation is its version between −1 and +1.
3. The risk of a mixture consists of own risks plus a common term, and diversification lies in the common term.
4. In large portfolios own risks disappear and the average correlation decides.
5. The distance to a threshold, measured in standard deviations, tells how safe a portfolio is.`,
      sym: R`\sigma_p | Volatility of the portfolio | Standard deviation of the return of the mixture.
\sigma_A | Volatility of the first investment | Here shares: 15.6.
\sigma_B | Volatility of the second investment | Here bonds: 1.8.
\sigma_{AB} | Covariance of the two | How strongly both move together. Here −26.75.
w_A | Weight of the first investment | Share of the money in shares. Here 10%.
w_B | Weight of the second investment | Share of the money in bonds. Here 90%.
a | Any first number a | Only for remembering the school formula.
b | Any second number b | Only for remembering the school formula.`,
      viz: { quIsland: root => Z.bars(root, { title: 'How much ice cream should the umbrella shop sell?', note: 'Result of the mixed shop in each kind of weather, in per cent.', signed: true, max: 26, sliders: [['w', 'Ice cream (shares)', 0, 100, 1, 0, v => f(0)(v) + '%']], buttons: [['Find the calmest mixture', (s, show, go) => go({ w: 9.9 }, 900)]],
        rows: v => { const w = v.w / 100, S = [-20, 8, 25].map((a, i) => w * a + (1 - w) * [6, 4, 1][i]), m = .2 * S[0] + .5 * S[1] + .3 * S[2], d = sq(.2 * (S[0] - m) ** 2 + .5 * (S[1] - m) ** 2 + .3 * (S[2] - m) ** 2); return [...S.map((x, i) => [['Rain: recession', 'Mixed weather: ordinary year', 'Sunshine: boom'][i], x, sg(1)(x), x < 0 ? C.bad : C.water]), ['On average', m, sg(1)(m), C.ok], ['How restless (standard deviation)', d, f(1)(d), C.hot]]; },
        out: v => `<span>${v.w < 1 ? 'Only umbrellas: calm, but not the calmest.' : v.w < 20 ? 'A little ice cream makes the shop calmer <b>and</b> better paid.' : 'Now the ice cream decides: every rainy day hurts.'}</span>` }), quMix: root => { const f = r => w => { const a = w / 100, b = 1 - a; return sq(Math.max(0, a * a * 243.25 + b * b * 3.25 + 2 * a * b * r * 15.596 * 1.803)); }; G(root, 'Risk of the mixture', 'Standard deviation for each share of equities', { x: [0, 100, 'Percentage in shares'], y: [0, 16, 'Standard deviation'] }, [
        ['Correlation +1', f(1), 'No protection', 'A straight line between the two: the average of the risks.'],
        ['Correlation 0', f(0), 'Independent', 'The line sags. Risk is smaller than the average, without costing return.'],
        ['Correlation −0.95', f(-.951), 'Our example', 'The curve almost touches zero at about 10% shares. Here the two nearly cancel out.']]); } }
    },
    sampling: {
      before: R`- Mean and standard deviation: [describing data](@quant:moments).
- The bell curve: [the important distributions](@quant:dists).`,
      ask: R`A fund has existed for **60 months**. It earned **0.8% a month** on average, with a standard deviation of **4%**. The brochure says: "10% a year." **How certain is it that the fund really earns money and has not just been lucky?**`,
      like: R`How do you know whether a **pot of soup** has enough salt? You do not drink the whole pot. You take *one spoonful*. That is enough, whether the pot holds two litres or two hundred, on one condition: **the soup has been stirred well**.

The spoon is your sample: 60 months. The pot is the truth: how good the fund really is. The larger the spoon, the more certain you are. But you never taste exactly the average of the pot.

How far off can one spoonful be? In the picture each dot is one possible spoonful, one possible history of 60 months of the *same* fund. Red dots are histories in which the good fund looks like a bad one:

<viz quSpoon>`,
      steps: R`### Step 1. The mean is itself a matter of luck
Imagine 1,000 parallel worlds with the same fund and the same skill, but different luck. In each one sees 60 months and calculates the mean. In one 0.3 comes out, in another 1.4. How much do these means scatter? This is what we need to know, and one can calculate it without parallel worlds.

### Step 2. How chance shrinks when one averages
One month has the variance $4^2=16$. A sum of 60 independent months has $60\cdot16$. The mean is the sum divided by 60, so its variance is divided by $60^2$.
%% Standard error
\frac{60\cdot16}{60^2}=\frac{16}{60} || One 60 cancels.
\frac{4}{\sqrt{60}}=0.52 || The **standard error**: the typical error of the mean, in points per month.
%%
> The error falls with the *root* of the number of data. For half the error you need four times as many months.

### Step 3. Why one may use the bell curve
Individual months are not bell-shaped, they have fat tails and lean to the left. Yet the *mean* of 60 of them is almost normal. Extreme values are balanced out in the average. This is the **central limit theorem**, probably the most useful sentence in statistics.

<viz quClt>

### Step 4. Throw the net
%% 95% confidence interval
0.8\pm1.96\cdot0.52 || In 95 of 100 cases a normal value lies within 1.96 standard errors.
[-0.2,\ 1.8] || Per month. In a year from about −2% to +24%.
%%
**The interval contains zero.** After five years with "10% a year" you cannot exclude that the fund earns nothing at all.

What does 95% mean? Not "with 95% probability the truth lies in here". The truth is a fixed number, you just do not know it. It means: *this method* of throwing nets catches the fish in 95 of 100 cases.

### Step 5. How long would one have to wait?
For the interval to end just above zero, the standard error must fall to $0.8/1.96=0.41$. So $\left(4/0.41\right)^2=96$ months: eight years. If the true return is only 0.4, it takes four times as long: 32 years. This is why arguments about the skill of fund managers never end.

### Step 6. Is the soup well stirred?
All of this assumes that the 60 months are an *honest* sample. Four ways to spoil it:
| Bias | What happened | Effect |
|---|---|---|
| Survivorship | funds that closed are missing from the database | average too good |
| Selection | only satisfied funds report | average too good |
| Look-ahead | the test uses figures that were published later | strategy looks brilliant |
| Period | only years of a rising market | valid only for such years |

No formula corrects a bad sample. More data of the same kind only make you more certain of the wrong thing.

### Step 7. If you do not trust any formula: bootstrap
Write the 60 returns on slips of paper. Draw 60 times *with replacement*, note the mean. Repeat 10,000 times. The spread of the 10,000 means is your standard error. It works for quantities without a formula too, such as the median or the Sharpe ratio.`,
      map: R`| In the kitchen | Statistics | Our number |
|---|---|---|
| The pot | the true mean | unknown |
| The spoon | sample of $60$ months | 0.8% a month |
| Lumps in the soup | standard deviation of one month | 4% |
| How much spoonfuls differ | standard error | 0.52 |
| Not stirred, only tasted from the top | biased sample | survivorship |

**Four times the spoon for half the error.** The lumps partly cancel out in the spoon, but only partly. That is where the root comes from: $4/\sqrt{60}=0.52$, and $4/\sqrt{240}=0.26$.

**Archer and target.** You see where the arrow is stuck, but not the target. Whoever knows that the archer usually misses by about half a metre can draw a circle *around the arrow* and say: the centre of the target is probably in here. If somebody draws such circles all their life, 95 of 100 of them contain the centre. This single one either does or does not. That is all that "95%" means.

**Bootstrap is a bag of slips.** You have only one spoonful and cannot get another. So you pour it into a small bowl and take spoons *from the bowl* again and again. How much these differ tells you how much spoons from the pot would have differed.

**Two ways of being 95% sure.** On the shelf stand four kinds of biscuit tins with different mixtures. You draw one biscuit and have to say which tin it came from. The *first* player looks for a rule that is right in 95 of 100 games, **whichever tin stands on the table**. For a rare biscuit the rule may then name a strange set of tins, but the promise holds. The *second* player asks only: "Given *this* biscuit, which tins are likely?" That is right in 95 of 100 games on average over all tins, but with one particular tin it may almost always be wrong. The first is the **confidence interval**, the second the **credible interval** of the Bayesians. They answer different questions, and each finds the other's answer absurd. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/2287).)

> Where the picture stops being true: soup does not change while you taste it. A fund does: another manager, more money, another market. Sixty months may come from five different pots.

Idea from: the archer is from [Martin, The use of analogies in teaching introductory statistics](https://jse.amstat.org/v11n2/martin.html).`,
      check: R`?? A survey of 1,000 people has an error of 3 points. A country ten times as large is surveyed. How many people for the same error?
+ 1,000
- 10,000
- 3,162
= The precision depends on the size of the sample, not of the population. A spoon is enough for a cup and for a pot.
??
?? With 240 months instead of 60 (same mean, same deviation) the interval is …
- a quarter as wide
+ half as wide
- unchanged
= 0.8 ± 0.51, that is from 0.3 to 1.3. Only now is zero outside.
??
?? A database contains all hedge funds existing today with their past. What is wrong with its average?
- Nothing, it is complete.
+ It is too high, since the failed ones are missing.
- It is too low.
= Whoever closed after heavy losses is no longer there. For hedge funds this distortion is estimated at 2 to 4 points a year.
??`,
      traps: R`Standard deviation and standard error are the same :: The first describes a single month (4%), the second the accuracy of the average (0.52).
A large sample is a good sample :: Only if it has been drawn fairly. A large biased sample is confidently wrong.
95% confidence means that 95% of the months lie in the interval :: Months scatter by ±8. The interval is about the *mean*.`,
      try: R`36 months, mean 1.2%, standard deviation 3%. (a) Standard error? (b) 95% interval? (c) Is zero inside?
++ Solution
1. $3/\sqrt{36}=0.5$.
2. $1.2\pm0.98$, that is from 0.22 to 2.18.
3. No. Here one may say that the result is significantly different from zero.
++`,
      sum: R`1. An average calculated from data is itself uncertain, and its typical error is the standard error.
2. The standard error falls with the root of the number of observations.
3. By the central limit theorem averages are nearly normal, even if the single values are not.
4. A confidence interval is a net that catches the true value in 95 of 100 cases.
5. No amount of data helps against a sample that was not drawn fairly.`,
      viz: { quSpoon: root => Z.cloud(root, { title: 'One truth, many spoonfuls', note: 'The fund really earns the amount you set. Each dot is the average that somebody could observe.', side: 'left', x: [-2, 4, 'observed average per month, %', [-1, 0, 1, 2, 3]], sliders: [['n', 'Months observed', 6, 600, 6, 60, f(0)], ['m', 'Truth', 0, 2, .1, .8, v => f(1)(v) + '%']],
        dist: v => ({ m: v.m, s: 4 / sq(v.n), k: 0 }), out: (v, p) => `<span>Standard error: <b>${f(2)(4 / sq(v.n))}</b></span><span>Histories in which the average is below zero: <b>${f(1)(100 * p)}%</b></span><span>${v.n < 96 ? 'Too few months to tell skill from luck.' : 'Slowly the cloud moves away from zero.'}</span>` }), quClt: root => { const g = (k, x) => { const t = (x + sq(k)) * sq(k); if (t <= 0) return 0; let lg = LF(k - 1); return E((k - 1) * Math.log(t) - t - lg) * sq(k); }; G(root, 'How averages become bell-shaped', 'Averages of a very lopsided quantity, all brought to the same width', { x: [-3, 4, 'Distance from the true mean, in standard errors'], y: [0, 1.05, 'How often'], fy: v => v.toFixed(1) }, [
        ['1 value', x => g(1, x), 'A single observation', 'Extremely lopsided: many small values, a few very large ones. Nothing like a bell.'],
        ['Average of 4', x => g(4, x), 'Average of four', 'The corner disappears, a hump forms.'],
        ['Average of 60', x => g(60, x), 'Average of sixty', 'Almost symmetric.'],
        ['Bell curve', x => N(x, 0, 1), 'The normal distribution', 'Hardly distinguishable from the previous curve. This is why one may calculate with it.']]); } }
    },
    testing: {
      before: R`- Standard error and confidence interval: [from the sample to the population](@quant:sampling). We go on with the same fund.`,
      ask: R`The fund with **0.8% a month** (60 months, standard deviation 4%) wants your money. **How would a judge decide whether its success is proven?** And what changes if you learn that the company launched **20 such funds** and only shows you the best?`,
      like: R`In a **court** the accused is innocent until proven guilty. The judge does not ask: "Is he guilty?" The judge asks: *"If he were innocent, how strange would this evidence be?"* Only if it would be very strange is he convicted.

The accused is the sentence "this fund has no skill". The evidence is 0.8% a month. In an innocent world one sees something like this in 12.7% of cases. That is not strange enough. The fund is not convicted of having skill.

But the lesson has a second part, and it is more important for real life: **what if the prosecutor has brought twenty accused and shows you only the one who looks most suspicious?**

<viz quCourt>`,
      steps: R`### Step 1. Assume innocence
The judge starts with the assumption that there is *nothing*: the true mean is zero. This is the **null hypothesis**. The fund has to bring evidence against it. If the evidence is weak, the judge does not say "it is zero" but "not proven".

### Step 2. How surprising is the evidence?
If the truth were zero, means would scatter around zero with a standard error of 0.52.
%% Test statistic
t=\frac{0.8-0}{0.52}=1.55 || The result lies 1.55 standard errors from zero.
%%
Is this a lot? In a world without skill one sees a distance of 1.55 or more (in either direction) in **12.7%** of cases. This is the **p-value**. In every eighth world without skill you would be shown such a brochure.

### Step 3. The limit was fixed beforehand
It is customary to reject only below 5%, that is, if $|t|$ exceeds about 2.00. Here: not rejected. The limit must be fixed *before* looking at the data, otherwise one always finds a limit that suits.

<viz quTest>

### Step 4. Two ways of being wrong
| | In truth no skill | In truth skill |
|---|---|---|
| "Skill!" | **type I error**, 5% | correct: **power** |
| "Not proven" | correct | **type II error** |

Suppose that the fund *really* earns 0.8 a month. How likely is it that 60 months prove it? Only about **34%**! In two of three cases a really good fund fails the test. For a power of 80% one would need 196 months, more than sixteen years. So "not significant" often only means "too few data".

### Step 5. The best of twenty
Now the 20 funds. Suppose none has any skill. Each has a 5% chance of looking "significant".
%% At least one false success
1-0.95^{20}=64\% || Almost two in three.
\frac{5\%}{20}=0.25\% || The simplest remedy: demand this from each one (**Bonferroni**).
%%
Whoever shows only the best has not lied, and has yet deceived. Always ask: *how many did you try?*

### Step 6. Significant is not important
A trading system earns 0.01% per trade, tested on a million trades: $t=5$. It exists beyond doubt. But if each trade costs 0.03%, it is worthless. The test answers "is there something?", never "is it worth it?".

### Step 7. Choosing the test
| Question | Test |
|---|---|
| mean different from a value? | *t* |
| two groups with different means? | *t* for differences; paired if they belong together |
| variance as claimed? | chi-square |
| two variances equal? | *F* |
| correlation different from zero? | *t* |
| few data, ranks, strange distributions | non-parametric tests, which only use the order |

They all have the same construction: *what I see minus what I would expect, divided by the usual error*.`,
      map: R`| In court | Test | Our number |
|---|---|---|
| "Innocent until proven guilty" | null hypothesis | true mean is 0 |
| Strangeness of the evidence | $t$ and p-value | 1.55 and 12.7% |
| "Beyond reasonable doubt" | significance level | 5% |
| An innocent person is convicted | type I error | 5% |
| A guilty person goes free | type II error | 66% here |
| "Not proven" | not rejected | is not the same as innocent |

**The formula is a question of volume.** $t$ is *signal divided by noise*. You are listening to a quiet voice (0.8) in a loud room (0.52). At 1.55 you think that you have heard something. At 3 you would be sure. You can hear better if the voice gets louder, or if the room gets quieter, which here means: more months.

**The Texas sharpshooter** fires at a barn wall and afterwards paints the target around the densest group of holes. Whoever tries twenty strategies and shows the best has done the same. So the target must be painted *before* the shot.

**Significant and important.** A very fine balance proves that you have become heavier after eating one pea. It is true, and it does not matter.

> Where the picture stops being true: a court must come to a decision. In research "not proven" is a perfectly good end, and the case may be opened again with more data at any time.

Idea from: the trial and the noise are from [Martin, The use of analogies in teaching introductory statistics](https://jse.amstat.org/v11n2/martin.html).`,
      check: R`?? p-value 3%. What does this mean?
- With 97% probability the fund is skilled.
+ Without skill, one would see such a result or a more extreme one in 3% of cases.
- With 3% probability the result is wrong.
= The p-value assumes that the null hypothesis is true. So it cannot say how probable it is.
??
?? You lower the limit from 5% to 1%. What happens?
+ Fewer false alarms, but more real effects are overlooked.
- Both errors become rarer.
- Only power increases.
= With the same data one error can only be exchanged for the other. Only more data help against both.
??
?? A drug firm tests 100 ineffective substances at 5%. How many "successes" does it report on average?
- None
+ About 5
- About 1
= Exactly what 5% means. That is why results have to be confirmed with new data.
??`,
      traps: R`Not rejected means that the null hypothesis is true :: It only means that these data are not enough against it.
A small p-value means a large effect :: With enough data the tiniest effect has a tiny p-value.
One may look at the data first and then formulate the hypothesis :: Then the hypothesis fits by construction, and the test has lost its meaning.`,
      try: R`100 months, mean 0.5%, standard deviation 2.5%. (a) t? (b) Rejected at 5%? (c) The fund was the best of 10. Rejected with the Bonferroni limit of 0.5% (critical value about 2.87)?
++ Solution
1. $0.5/(2.5/10)=0.5/0.25=2.0$.
2. The critical value with 100 data is 1.98. Just rejected.
3. No, 2.0 is far below 2.87. As the best of ten it is no longer remarkable.
++`,
      sum: R`1. A test assumes that there is nothing and asks how surprising the data would then be.
2. The test statistic is the observed difference divided by its usual error.
3. The p-value is the probability of such data without an effect, not the probability that there is no effect.
4. False alarms and overlooked effects are exchanged for each other, and only more data reduce both.
5. Whoever tests many ideas finds false successes, so the limit must be stricter.`,
      sym: R`t | Test statistic t | How many standard errors the result lies from the assumed value.`,
      viz: { quCourt: root => Z.bars(root, { title: 'How many have you tried?', note: 'None of the funds has any skill. How likely is it that at least one looks convincing?', max: 100, sliders: [['n', 'Funds tried', 1, 100, 1, 1, f(0)], ['a', 'Level for each one', .1, 10, .1, 5, v => f(1)(v) + '%']], buttons: [['Bonferroni: divide by the number', (s, show, go) => go({ a: Math.max(.1, Math.round(50 / s.n.value) / 10) }, 700)]],
        rows: v => { const p = 100 * (1 - (1 - v.a / 100) ** v.n); return [['At least one false success', p, f(0)(p) + '%', p > 20 ? C.bad : C.ok], ['False successes on average', v.n * v.a / 100 * 10, f(1)(v.n * v.a / 100), C.hot]]; },
        out: v => `<span>${v.n < 2 ? 'One honest attempt.' : 'Whoever shows you only the best one has not lied, and you still know nothing.'}</span>` }), quTest: root => G(root, 'The two worlds', 'How the mean of 60 months scatters, in per cent per month', { x: [-1.8, 2.6, 'Observed mean, %'], y: [0, .85, 'How often'], fy: v => v.toFixed(1), fx: v => v.toFixed(1), vline: 1.03 }, [
        ['World without skill', x => N(x, 0, .516), 'The null hypothesis', 'Means around zero. Only to the right of the dashed line at 1.03 (or left of −1.03) does the judge say "proven". That happens by chance in 5% of cases.'],
        ['World with 0.8% of skill', x => N(x, .8, .516), 'A really good fund', 'Its means scatter around 0.8. But most of the hill still lies to the left of the line: in two of three cases the skill is not recognised.'],
        ['The same with 240 months', x => N(x, .8, .258) / 2, 'More data', 'With four times as many data the hill becomes narrow (drawn at half height), and the limit moves to 0.51. Now the skill is recognised in almost nine of ten cases.']]) }
    },
    regression: {
      before: R`- Covariance and variance: [describing data](@quant:moments).
- The standard error and the t-test: [hypothesis testing](@quant:testing).`,
      ask: R`In five weeks the market moved by **−3, −1, 0, 2 and 2%**, and a share by **−4, 0, 1, 2 and 3%**. **If the market rises by 3% next week, what do you expect from the share, and how sure are you?**`,
      like: R`Hammer five nails into a board, one for every week: the further to the right, the better the market, and the higher up, the better the share. Now take a **straight rod** and tie it to every nail with a **spring**. All springs are equal, and they can only stretch *up and down*.

Let go of the rod. The springs pull it up and down, it swings a little and comes to rest somewhere. **That place is the regression line.** Nobody has to calculate anything: the springs do it.

Try it: turn and lift the rod with the two sliders, watch the energy in the springs, then let go.

<viz quSpr>

Now move the nail of week 1 far down, to −10, and let go again. This nail holds the *end* of the rod, so it can turn the whole line. A nail in the middle could only lift the rod, but not turn it.`,
      steps: R`### Step 1. Draw a line, but which one?
Five points in a picture: market to the right, share upwards. They lie roughly on a rising line. For every possible line one measures how far the points are away *vertically*, squares the distances and adds them up. The best line is the one with the smallest sum. This is **least squares**.

### Step 2. The slope
The mean of the market is 0, the mean of the share 0.4.
%% How the two move together
(-3)(-4.4)+(-1)(-0.4)+0+2\cdot1.6+2\cdot2.6=22 || Products of the deviations. The larger, the more both move together.
9+1+0+4+4=18 || Squared deviations of the market.
b=\frac{22}{18}=1.22 || The **slope**: covariance divided by the variance of the market. If the market rises by 1, the share rises by 1.22.
a=0.4-1.22\cdot0=0.4 || The **intercept**: the line passes through the point of the means.
%%

### Step 3. The answer
$0.4+1.22\cdot3=4.07\%$. This is the best guess. Now to how sure you are.

### Step 4. What is left over
| Week | Share | Line | Difference (**residual**) |
|---|---|---|---|
| 1 | −4 | −3.27 | −0.73 |
| 2 | 0 | −0.82 | +0.82 |
| 3 | 1 | 0.40 | +0.60 |
| 4 | 2 | 2.84 | −0.84 |
| 5 | 3 | 2.84 | +0.16 |

%% How good is the line?
2.31 || Sum of the squared residuals: what the line does not explain.
29.2 || Sum of the squared deviations of the share from its mean: everything there was to explain.
R^2=1-\frac{2.31}{29.2}=0.92 || The line explains 92% of the ups and downs.
s=\sqrt{\frac{2.31}{5-2}}=0.88 || Typical distance of a point from the line. Division by 3, since two numbers were estimated.
%%

### Step 5. Is the slope real?
The error of the slope is $0.88/\sqrt{18}=0.21$. So $t=1.22/0.21=5.9$, more than the critical 3.18 (with only three free data it is so high). The connection is real. But is the slope really above 1? From 1 it is only $0.22/0.21=1.1$ errors away. Nobody can say.

### Step 6. The range for next week
Two uncertainties are added: the line itself is uncertain, and points do not lie on the line. Together a standard error of 1.14.
%% Prediction interval
4.07\pm3.18\cdot1.14 || 95% of cases.
[0.4,\ 7.7] || Very wide, although R² is 0.92. Five points are few.
%%
> A good fit in the past is not the same as a precise forecast.

<viz quReg>

### Step 7. Look at the residuals
Before believing the line, plot the residuals. They should look like pure chance. If they form an arc, the relationship is not a straight line (often logarithms help). If they fan out, the spread changes. If a wave can be seen, the weeks depend on each other. And one distant point can turn the whole line: here week 1 contributes 13.2 of the 22.`,
      map: R`| On the board | In the formula | Our numbers |
|---|---|---|
| Nail | one week $(x_i,\,y_i)$ | five weeks |
| Rod | the line $a+b\,x_i$ | $0.4+1.22\,x_i$ |
| Stretch of a spring | residual $e_i$ | −0.73, +0.82, … |
| Energy in a spring | $e_i^2$ (up to a constant) | 0.54, 0.68, … |
| Energy in all springs | sum of squares | 2.31 at rest |

**Why squares?** A spring that is stretched twice as far pulls twice as hard, *and* over twice the way. So it stores four times the energy. Least squares is nothing but least energy, and nature always looks for it.

**When does the rod stay still?** When nothing lifts it and nothing turns it. These two sentences are the two formulas of regression:
%% The formulas come out of the picture
\sum e_i=0 || Nothing lifts the rod: the springs above pull as much as those below. So the rod passes through the point of the means, (0; 0.4).
\sum x_i\,e_i=0 || Nothing turns it: each pull counts times its distance from the middle.
22-b\cdot18=0 || Put in the residuals. 22 is the turning force of the nails on a level rod, and 18 says how much force one unit of tilt needs.
b=\frac{22}{18}=1.22 || Covariance divided by variance.
%%
**R² is released energy.** Hold the rod level at 0.4: the springs store 29.2. Let go: 2.31 are left. So 92% of the energy has disappeared, and this is $R^2$.

**The error of the slope is wobble.** If the nails stand far apart to the left and right, the rod is held firmly at both ends. If they stand close together, a small push turns it. That is why the error is $s$ divided by $\sqrt{18}$, the spread of the market.

**Some nails have a longer arm.** The rod always turns about the point of the means, like a seesaw. Whoever sits far out moves it, whoever sits near the middle hardly does. Lift the nail of week 1 (market −3) by 1, and the rod rises by 0.7 at that place. Lift the nail of week 3 (market 0) by 1, and the rod rises by only 0.2 and does not turn at all. This number is called **leverage**. It is dangerous in a quiet way: because an outer nail pulls the rod towards itself, its own spring looks short afterwards. An error far out hides itself. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/65864).)

> Where the picture stops being true: springs tell where the rod rests, not whether a straight rod was the right thing to use. If the nails form an arc, it still comes to rest, quietly, in the wrong place.

Idea from: [Least squares as springs, Joshua Loftus](https://joshualoftus.com/posts/2020-11-23-least-squares-as-springs/least-squares-as-springs.html).`,
      check: R`?? Slope 1.22, R² 0.25. What is certainly true?
- The share is hardly affected by the market.
+ The share reacts strongly to the market, but three quarters of its movements have other causes.
- The slope is wrong.
= The slope says how strong the reaction is. R² says how much else is going on.
??
?? How does the prediction error change if you forecast for a market movement of 10% instead of 3%?
+ It becomes much larger.
- It stays the same.
- It becomes smaller, since the movement is clearer.
= Far away from the data a small error in the slope has a large effect. Nor does anyone know whether the line is still straight there.
??
?? The number of storks and births in a region has an R² of 0.6. What follows?
- Storks bring babies.
+ Nothing about causes. Rural regions have more of both.
- The regression has been calculated wrongly.
= A regression finds common movement. Reasons must come from elsewhere.
??`,
      traps: R`The line also works backwards :: If you want to predict the market from the share, you need another regression. The best line minimises vertical distances, not horizontal ones.
A high R² is the goal :: Two things that both grow over time always have a high R², even if they have nothing to do with each other.
The intercept is always meaningful :: It is the value at zero. If zero lies far outside the data, it is only an aid for drawing.`,
      try: R`Three points (x; y): (0; 1), (1; 3), (2; 5.5). (a) Slope? (b) Intercept? (c) Prediction for x = 3?
++ Solution
1. Means 1 and 3.167. Products: $(-1)(-2.167)+0+1\cdot2.333=4.5$. Squares: 2. Slope 2.25.
2. $3.167-2.25=0.917$.
3. $0.917+6.75=7.67$.
++`,
      sum: R`1. Regression chooses the line with the smallest sum of squared vertical distances.
2. The slope is the covariance divided by the variance of the explaining quantity.
3. R² tells which part of the ups and downs is explained, the slope tells how strong the reaction is.
4. The slope divided by its error is a t-test for whether the connection exists.
5. Residuals must look like chance, and a regression never proves a cause.`,
      sym: R`x_i | Market in week i | How the market moved in this week: the position of the nail to the left or right.
y_i | Share in week i | How the share moved in this week: the height of the nail.
e_i | Residual eᵢ | Distance of the point from the line, measured vertically: the stretch of this spring.
\sum | Sum | Add up over all five weeks.
b | Slope b | By how much the share moves when the market moves by 1. Here 1.22.
a | Intercept a | The value of the line where the market does not move. Here 0.4.
s | Typical distance s | Standard error of the regression: how far points usually lie from the line. Here 0.88.
t | Test statistic t | The slope divided by its own error.
R^2 | Explained part R² | Share of the ups and downs that the line explains, between 0 and 1.`,
      viz: { quSpr: root => KT.scenes.springs(root, { pts: [[-3, -4], [-1, 0], [0, 1], [2, 2], [2, 3]] }), quReg: root => { const f = x => .4 + 1.2222 * x, w = x => 3.182 * .8777 * sq(1.2 + x * x / 18), c = x => 3.182 * .8777 * sq(.2 + x * x / 18); G(root, 'The line and its uncertainty', 'Our five weeks', { x: [-5, 5, 'Market, %'], y: [-12, 12, 'Share, %'], vline: 3 }, [
        ['Best line', f, 'The best line', 'It passes through (0; 0.4) with slope 1.22. At 3 it shows 4.07.'],
        ['Line, upper limit', x => f(x) + c(x), 'Where the true line may lie', 'Narrow in the middle, wide outside: near the data one knows more.'],
        ['Line, lower limit', x => f(x) - c(x), 'And its lower limit', 'The true line lies between the two in 95 of 100 cases.'],
        ['Single week, upper limit', x => f(x) + w(x), 'A single week', 'In addition the points scatter around the line. So the range for next week is wider.'],
        ['Single week, lower limit', x => f(x) - w(x), 'The whole range', 'At 3 it extends from 0.4 to 7.7.']]); } }
    },
    multireg: {
      before: R`- The best line, R² and the t-test of a slope: [linear regression](@quant:regression).`,
      ask: R`Four flats were sold: **40 m²** for **170**, **60 m²** for **230** (both outside the centre), **80 m²** for **330** and **100 m²** for **390** (both in the centre), in thousands. **What does one square metre cost?** A colleague calculates 3.8. You say 3.0. Who is right?`,
      like: R`You want to know what the **salt** does in a soup. Your colleague compares many soups and finds: "The more salt, the better the taste, by 3.8 points per spoon." But in the soups with much salt there was also more **pepper**. The colleague has given the salt the praise for the pepper.

How can you find out what the salt alone does? You compare soups with the *same amount of pepper*. That is what multiple regression does, with pencil and paper: it holds the pepper still and moves only the salt.

The flats are the soups, size is the salt, location is the pepper. Set how much the location is really worth, and how strongly large flats and good location occur together:

<viz quSoup>`,
      steps: R`### Step 1. The colleague's line
Size to the right, price upwards.
%% One variable
(-30)(-110)+(-10)(-50)+10\cdot50+30\cdot110=7{,}600 || Products of the deviations from the means of 70 and 280.
900+100+100+900=2{,}000 || Squared deviations of size.
\frac{7{,}600}{2{,}000}=3.8 || 3,800 per square metre.
%%
The line fits excellently: R² is 0.99.

### Step 2. Compare like with like
Outside the centre: from 40 to 60 m² the price rises from 170 to 230. 60 for 20 square metres: **3.0**. In the centre: from 330 to 390, again 60 for 20: **3.0**. So where do the additional 0.8 come from? The large flats are in the centre. The colleague's line has attributed a part of the *location* to the *size*.

### Step 3. Two variables at once
%% Multiple regression
\text{price}=50+3.0\cdot\text{size}+40\cdot\text{centre} || "Centre" is 1 or 0: a **dummy variable**. It lifts the line by 40.
50+3\cdot80+40=330 || Check with the third flat. It fits.
3.8=3.0+40\cdot0.02 || And this is the colleague's error: effect of location (40) times how much more often a square metre more means "centre" (0.02).
%%
> A coefficient in a multiple regression says: what does one more unit change **if all the others remain the same**? If something important is missing, the others take over its effect. This is called **omitted variable bias**, and more data do not help against it.

<viz quOmit>

### Step 4. Then simply put in everything?
R² *always* rises when a variable is added, even if it is the seller's shoe size. Example with 60 data: three variables, R² 0.400. A fourth brings 0.405.
%% Adjusted R²
1-(1-0.400)\cdot\frac{59}{56}=0.368 || With three variables. Each variable costs a "free" observation.
1-(1-0.405)\cdot\frac{59}{55}=0.362 || With four: lower. The fourth has not earned its place.
%%

### Step 5. Three illnesses and their symptoms
| Illness | What it is | Symptom | What is damaged | Remedy |
|---|---|---|---|---|
| **Heteroskedasticity** | errors are larger for some than for others | residuals form a funnel | standard errors | robust errors (White) |
| **Serial correlation** | today's error resembles yesterday's | waves in the residuals | standard errors, usually too small | Newey–West |
| **Multicollinearity** | two variables say almost the same | high R², but no single one is significant | the division between them | omit one, or accept it |

With the first two the coefficients are still right, but you believe in them too much. With the third the sum is right, but nobody can say who contributed what, as with two people carrying a sofa.

### Step 6. If the answer is yes or no
"Will the customer fail?" A straight line would predict 130% or −20%. **Logistic regression** bends the line into an S. With $-4+0.8x$, where $x$ is the number of warning signs:
%% From the line to the probability
\frac{1}{1+e^{-(-4+0.8\cdot3)}}=17\% || Three warning signs.
\frac{1}{1+e^{-(-4+0.8\cdot5)}}=50\% || Five.
e^{0.8}=2.2 || Each additional sign multiplies the *odds* (failures to non-failures) by 2.2.
%%`,
      map: R`| In the kitchen | Regression | Our number |
|---|---|---|
| Effect of the salt alone | coefficient of size | 3.0 |
| Effect of the pepper | coefficient of the dummy variable | 40 |
| Salt and pepper come together | relation between size and location | 0.02 per m² |
| What the colleague sees | coefficient with omitted variable | 3.8 |

%% The colleague's mistake, taken apart
3.0 || What the salt really does.
+\,40\cdot0.02=0.8 || Pepper does 40, and with each spoon of salt comes 0.02 of pepper.
=3.8 || Both together, all written on the bill of the salt.
%%
**Explorers on an island** show the other problem. Each explorer (variable) may claim the land that nobody has mapped before. If two land on the same beach, they quarrel about the same land: that is *multicollinearity*. How large the island is ($R^2$) you know very well. Who discovered what, nobody can say.

**Adjusted R² is a doorman** who asks everybody: "What are you bringing?" Each new variable makes the party a little larger, even if it only stands in the corner. The doorman deducts an entrance fee, and whoever does not bring at least that much makes the result worse.

**Logistic regression** is the volume knob of a radio. It can be turned as far as you like, but the loudness always stays between zero and full.

> Where the picture stops being true: in the kitchen you can cook a new soup with much salt and no pepper. In finance there is often no such flat, and then nobody can separate the two effects, however good the software is.

Idea from: the explorers are from [Martin, The use of analogies in teaching introductory statistics](https://jse.amstat.org/v11n2/martin.html).`,
      check: R`?? A regression finds that ice cream sales increase drownings. Temperature is added. What happens to the coefficient of ice cream?
+ It falls to about zero.
- It rises.
- It stays the same.
= Temperature was the omitted variable. With the same temperature, ice cream has no influence.
??
?? The residuals of a regression over time come in waves. The t-values look excellent. What do you think of them?
- Excellent is excellent.
+ They are probably too high, because the standard errors have been underestimated.
- They are too low.
= With dependent errors 100 data contain less information than 100 independent ones. The formula does not know this.
??
?? Size in m² and number of rooms are both in the model, and neither is significant. Together they are. What is this?
- An omitted variable
+ Multicollinearity
- Heteroskedasticity
= Both say almost the same. The joint F-test sees their common effect, the single t-tests cannot separate them.
??`,
      traps: R`A coefficient is the effect of the variable :: It is the effect *given the other variables in the model*. If the model changes, the coefficient changes.
More variables make a model better :: They make the past fit better. Forecasts often become worse.
In a logistic regression 0.8 means 80% more probability :: It means that the odds are multiplied by 2.2. What this does to the probability depends on where one starts.`,
      try: R`price = 20 + 4 · size + 30 · balcony − 1.5 · age. (a) 50 m², balcony, 10 years? (b) What does the 4 mean? (c) Older houses rarely have balconies. You omit balcony. What happens to the coefficient of age?
++ Solution
1. $20+200+30-15=235$.
2. One more square metre costs 4 more, with the same age and the same equipment.
3. It becomes more negative than −1.5, for age now also carries the blame for the missing balconies.
++`,
      sum: R`1. Multiple regression separates influences: each coefficient holds with all other variables unchanged.
2. If an important variable is missing, its effect is wrongly attributed to related ones.
3. R² always rises with more variables, so one compares adjusted R².
4. Unequal or dependent errors make results look too certain, and similar variables make single effects unclear.
5. For yes-or-no questions the logistic curve turns a line into a probability.`,
      sym: R`x | Number of warning signs x | The explaining quantity in the logistic example.
e | The number e | About 2.718. The basis of growth and of the S-curve.`,
      viz: { quSoup: root => Z.bars(root, { title: 'Who gets the praise?', note: 'One square metre is really worth 3.0. The colleague has forgotten the location.', max: 8, sliders: [['c', 'Location is worth', 0, 120, 5, 40, f(0)], ['g', 'Goes together with size', -.03, .03, .005, .02, v => sg(3)(v)]],
        rows: v => { const b = v.c * v.g; return [['What a square metre really does', 3, '3.0', C.ok], ['Praise that belongs to the location', Math.abs(b), sg(1)(b), C.bad], ['What the colleague finds', 3 + b, f(1)(3 + b), C.hot]]; },
        out: v => { const b = v.c * v.g; return `<span>${Math.abs(b) < .02 ? 'No error: the forgotten thing has no effect, or has nothing to do with size.' : b > 0 ? 'Too much praise for the size.' : 'Too little: large flats lie in worse places here, and this hides a part of their value.'}</span>`; } }), quOmit: root => G(root, 'One line or two?', 'Price of flats, in thousands', { x: [30, 110, 'Size, m²'], y: [100, 450, 'Price'], zero: false }, [
        ['Outside the centre', x => x <= 72 ? 50 + 3 * x : NaN, 'The flats outside', 'From 40 m² for 170 to 60 m² for 230. Slope 3.0.'],
        ['In the centre', x => x >= 68 ? 90 + 3 * x : NaN, 'The flats in the centre', 'The same slope of 3.0, but 40 higher.'],
        ['Colleague’s single line', x => 14 + 3.8 * x, 'One line through everything', 'It has to climb from the lower to the upper line, so it is steeper. The 3.8 are a mixture of size and location.']]) }
    },
    simul: {
      before: R`- The important distributions: [distributions](@quant:dists).
- The standard error: [from the sample to the population](@quant:sampling).`,
      ask: R`You retire with **500,000** and want to take out **25,000 at the start of each year for 30 years**. Your portfolio earns **4% a year on average** after inflation, with a volatility of **12%**. The calculator says: "At 4% every year you still have 163,000 at the end." **How likely is it that the money runs out anyway?**`,
      like: R`How good are your chances in a **game of patience** with cards? You could try to calculate it. The mathematician Stanislaw Ulam tried this in 1946, when he was ill in bed, and soon gave up. Then he had a better idea: *play a hundred games and count how many come out.* His friends named the method after a casino, Monte Carlo.

Your retirement is such a game. Nobody can calculate it exactly, because the order of good and bad years matters. So let 2,000 retired people live at the same time, each with their own luck, and count at whose place the money runs out.

<viz quLives>`,
      steps: R`### Step 1. What is wrong with the calculator?
It assumes 4% *every* year. In reality +20 and −15 alternate. A bad year at the start is worse than at the end: you sell units cheaply that are then missing in the recovery. There is no simple formula for this. So one lets chance play.

### Step 2. One life
Draw a random return for each year and calculate.
| Year | Start | After withdrawal | Drawn return | End |
|---|---|---|---|---|
| 1 | 500,000 | 475,000 | −14% | 408,500 |
| 2 | 408,500 | 383,500 | +3% | 395,005 |
| 3 | 395,005 | 370,005 | +19% | 440,306 |
| … | | | | |

In this life one notes at the end: enough, or run out in year so-and-so.

### Step 3. Ten thousand lives
The computer does this 10,000 times and counts. Result: in **49%** of the lives the money runs out before the 30 years are over. The "safe" plan is a coin toss.

<viz quRuin>

| Withdrawal per year | Runs out within 30 years |
|---|---|
| 15,000 (3%) | 6% |
| 20,000 (4%) | 23% |
| **25,000 (5%)** | **49%** |
| 30,000 (6%) | 72% |

Now you can decide, which you could not with "163,000 on average".

### Step 4. How accurate is this?
Each life is a coin toss with the result "ran out" or not. So the error is a standard error.
%% Precision
\sqrt{\frac{0.49\cdot0.51}{10{,}000}}=0.5\% || With 10,000 lives: 49% ± 1.
\sqrt{\frac{0.49\cdot0.51}{100}}=5\% || With 100 lives: somewhere between 39 and 59%.
%%
> For one more decimal place you need 100 times as many runs. But this holds for one uncertain quantity as well as for fifty. That is the strength of the method.

### Step 5. The same precision with less work
- **Antithetic**: for each life also calculate its mirror image, with a good year instead of every bad one. Luck and bad luck partly cancel out.
- **Control variate**: simulate alongside something whose exact answer you know. If the simulation shows 2% too much there, correct your result in the same direction.

### Step 6. Where do random numbers come from?
The computer gives a number between 0 and 1, all equally likely. Read it as a probability: 0.05 means "a year as bad as the worst 5%". The distribution then tells which return belongs to it: $4-1.645\cdot12=-16\%$. In this way any distribution can be drawn (**inverse transform**). If you do not trust any distribution, draw whole years from the past: the **bootstrap**.

### Step 7. The limit of the method
Change the average return from 4 to 3%, and the probability of running out rises from 49% to well over 60%. Nobody knows whether 3 or 4 is right. So the error of your *assumption* is twenty times larger than the error of the simulation. A million runs do not help against it.`,
      map: R`| Playing cards | Simulation | Our number |
|---|---|---|
| Shuffle | draw random returns | 30 years |
| Play one game | one life | runs out or not |
| Play many games | 10,000 lives | 49% run out |
| "I was only unlucky in the test games" | standard error | 0.5 points |
| Wrong cards in the pack | wrong assumptions | no number of games helps |

**Why does the order matter?** Two people climb the same stairs, up and down the same steps, only in another order. Without a rucksack they arrive at the same height. But you carry a rucksack from which 25,000 fall out every year. If the first steps go down, you sell many units cheaply, and when it goes up again, they are missing.

**For one more decimal place, a hundred times as many games.** It is the spoon in the soup again: the error falls with the root. That is why one uses tricks. *Antithetic* means: for each life play its mirror image too, as if you played one game with the pack and one with the pack turned round. *Control variate* means: play a second game at the same table whose result you know. If it comes out too high, the table is crooked, and you correct the first as well.

> Where the picture stops being true: in the pack there are exactly 52 cards, and you know them. In the market nobody knows the pack. If the average is 3 and not 4%, a million games give a very precise wrong answer.

Idea from: Ulam's own account of how the Monte Carlo method began.`,
      check: R`?? 1,000 runs give an error of 1.6 points. How many for 0.4?
- 4,000
+ 16,000
- 100,000
= A quarter of the error requires sixteen times the runs.
??
?? Two shares are simulated with separately drawn random numbers. What is missing?
+ Their correlation
- Their volatility
- Nothing
= Separately drawn numbers are independent. In the crash both would then fall together far too rarely.
??
?? The bootstrap draws from the last ten calm years. What can it not show?
- Volatility
+ A crash worse than any in these ten years
- Fat tails in general
= It can only shuffle what has already happened. That is its honesty and its limit.
??`,
      traps: R`Many decimals mean high accuracy :: The computer calculates precisely what was assumed. If volatility is wrong, the tenth decimal is wrong too, and so is the first.
Simulation is better than a formula :: If there is a formula, use it. It is exact and immediate. Simulation is for questions without one.
The average result is what will happen :: The average over all lives is 279,000, the median only 11,000. A few very lucky lives pull the average up.`,
      try: R`A simulation of 400 runs shows a loss probability of 10%. (a) Standard error? (b) 95% interval? (c) Runs needed for an error of 0.5 points?
++ Solution
1. $\sqrt{0.1\cdot0.9/400}=1.5\%$.
2. $10\pm2.9$: from 7.1 to 12.9%.
3. Three times as precise means nine times as many: 3,600.
++`,
      sum: R`1. Monte Carlo plays an uncertain process many times and counts how often something happens.
2. It is made for questions in which the path matters and no formula exists.
3. The error falls with the root of the number of runs, whatever the number of uncertain quantities.
4. Antithetic numbers and control variates save work, the bootstrap saves assumptions.
5. The result can never be better than the assumptions, and these are usually the largest error.`,
      viz: { quLives: root => { let N0; const run = v => { if (!N0) { const r = window.KTPlot.rng(12); N0 = Array.from({ length: 2000 }, () => Array.from({ length: 30 }, () => window.KTPlot.normal(r))); } let k = 0; N0.forEach(z => { let w = 500; for (let i = 0; i < 30; i++) { w -= v.w; if (w < 0) { k++; return; } w *= Math.max(.05, 1 + (v.m + v.s * z[i]) / 100); } }); return k / 20; }; let last; Z.crowd(root, { title: 'A hundred retired people', note: 'Everybody starts with 500,000 and lives for 30 years. Counted from 2,000 simulated lives.', sliders: [['w', 'Withdrawal a year (thousands)', 5, 45, 1, 25, f(0)], ['m', 'Average return', 0, 8, .5, 4, v => f(1)(v) + '%'], ['s', 'Fluctuation', 0, 25, 1, 12, v => f(0)(v) + '%']],
        groups: v => { last = run(v); return [['the money runs out', last, C.bad], ['the money lasts', 100 - last, C.ok]]; },
        out: v => `<span>${v.s < .5 ? 'Without fluctuation there is only one life: everybody has the same fate.' : `With one more point of average return it would be another number. Try it: this matters more than the number of lives.`}</span>` }); }, quRuin: root => W(root, 'When does the money run out?', 'Share of 400,000 simulated lives without money, withdrawing 25,000 a year', [
        ['After 15 years', 'Only the very unlucky ones: several bad years right at the beginning.', 'After 15 years', '2%', 2],
        ['After 20 years', 'Now the consequences of the early years appear.', 'After 20 years', '15%', 15],
        ['After 25 years', 'One in three.', 'After 25 years', '33%', 33],
        ['After 30 years', 'Every second life. And in the luckiest tenth there are more than 850,000 left. The same plan, the same average return.', 'After 30 years', '49%', 49]]) }
    },
  });
})();
