/* Vezetett leckék a piaci kockázat moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, sq = Math.sqrt, max = Math.max, ph = x => E(-x * x / 2) / 2.506628;
  KT.lessons('mr', {
    measures: {
      before: R`- Average and **standard deviation** (volatility): the typical distance from the average.

Nothing else is needed.`,
      ask: R`Two traders, Anna and Bela, each had 100 trading days. On most days they earned a little. These were their **six worst days** (losses in thousands):

| | 1st | 2nd | 3rd | 4th | 5th | 6th |
|---|---|---|---|---|---|---|
| Anna | 3.0 | 2.8 | 2.5 | 2.2 | 2.0 | 1.9 |
| Bela | 40 | 15 | 8 | 3 | 2 | 1.9 |

The usual risk report shows the *same number* for both. **Which number is this, and what must one ask in addition?**`,
      like: R`Two villages lie by the sea. Each has written down the height of the highest tide on 100 days, and each builds a **dike**. The rule is the same: *water may come over the dike on 5 days out of 100, not more.*

By this rule both villages need a dike of exactly the same height, 1.9. On paper they are equally safe. But what happens on the five days on which the water does come over? In Anna's village people get wet feet. In Bela's village the water stands above the roofs.

<viz mrDike>

Pull the slider to the left: a stricter rule, fewer days over the dike. Only now do the two dikes begin to differ. But even the highest one says nothing about the water *behind* it.`,
      steps: R`### Step 1. Value at risk: where does the bad region begin?
The report asks: *which loss is not exceeded on 95 of 100 days?* Leave out the five worst days. The next one is 1.9, for both.
$$\text{VaR}_{95\%}=1.9$$
Read it correctly: on 5 of 100 days it is **worse** than 1.9. VaR is the *smallest* of the bad losses, not the largest.

### Step 2. Expected shortfall: what happens inside?
Take the average of the five worst days.
%% Average of the bad days
\frac{3.0+2.8+2.5+2.2+2.0}{5}=2.5 || Anna: hardly worse than VaR.
\frac{40+15+8+3+2}{5}=13.6 || Bela: more than five times as much.
%%
This is the **expected shortfall (ES)**. Bela sells options, and most days are quiet. VaR shows where the fence stands. ES shows how deep it goes behind the fence.

### Step 3. If you do not have 100 days: the bell curve
A portfolio of 10 million fluctuates by 1.2% a day.
%% With a formula
10{,}000{,}000\cdot1.2\%=120{,}000 || One standard deviation in money.
2.33\cdot120{,}000=279{,}600 || VaR at 99%: on the bell curve 1% lies more than 2.33 standard deviations below the average.
2.67\cdot120{,}000=320{,}000 || ES at 99%: the average of this worst 1%.
279{,}600\cdot\sqrt{10}=884{,}000 || VaR for ten days, if the days are independent of each other.
%%
With a bell curve ES is only a little larger than VaR. With Bela it is not. So the ratio of the two shows how thick the tail is.

<viz mrMeas>

### Step 4. A strange property of VaR
Two bonds, each fails with 4%, then 100 are lost.
%% VaR at 95%
\text{one bond alone: }0 || On 96 of 100 occasions nothing happens. VaR says "no risk".
1-0.96^2=7.8\% || Both together: at least one fails in 7.8% of cases, more than 5%.
\text{both together: }100 || So the VaR of the mixture is 100, although 0 + 0 = 0.
%%
VaR punishes diversification here, which is nonsense. ES never does this: 80 and 80 alone, 103 together. A measure without this fault is called **coherent**.

### Step 5. Three questions for every risk number
Over which **time**? With which **probability**? From which **data**? "Our VaR is 4 million" without these is like "it is 30": degrees, kilometres or minutes?`,
      map: R`| By the sea | In risk management | Anna and Bela |
|---|---|---|
| Height of the tide | loss of one day | up to 3 and up to 40 |
| Height of the dike | value at risk | 1.9 for both |
| Days over the dike | 100% minus the confidence level | 5 of 100 |
| Average flood on these days | expected shortfall | 2.5 and 13.6 |
| Who wrote down the tides, and how long | the data | 100 days |

%% Two questions to the same list of tides
\text{VaR: the 6th highest tide}=1.9 || How high must the dike be, so that only five tides are higher?
\text{ES}=\frac{40+15+8+3+2}{5}=13.6 || And how high does the water stand on average when it does come over?
%%
The dike is a *border*, the flood is a *depth*. A border between ordinary and bad days can never tell how bad the bad days are. The fund manager David Einhorn said the same with a car: VaR is like an airbag that always works, except when you have an accident.

**Why do the data matter?** After the flood of 1953 the Dutch wanted dikes that are too low only once in 10,000 years. Nobody has records for 10,000 years. One has to continue the list of tides beyond everything that was ever measured. This is exactly the task of [extreme value theory](@mr:evt).

> Where the picture stops being true: the sea does not read the building plan of the dike, but a trader does. Whoever has a limit on VaR can choose positions that stay below the dike on 99 days and flood the village on the hundredth. With water this cannot happen.

Idea from: [the dike example of TU Delft](https://interactivetextbooks.tudelft.nl/risk-reliability/risk-evaluation/example-dike-height.html) and [Einhorn's airbag](https://www.clucerf.org/?p=948).`,
      check: R`?? The one-day VaR at 99% is 1 million. What is right?
- The largest possible loss is 1 million.
+ On about 1 of 100 days more than 1 million is lost.
- With a probability of 99% exactly 1 million is lost.
= About the size of this larger loss VaR says nothing.
??
?? A trader is allowed a VaR of 2 million. How could the trader hide a danger?
+ By selling options that lose much, but only in fewer than 1% of cases.
- By trading less.
= These losses lie behind the fence, and VaR does not see them. ES would.
??
?? VaR for one day is 100. What is the VaR for four days, with independent days?
- 400
+ 200
- 100
= The root of 4 is 2. Rises and falls partly cancel.
??`,
      traps: R`VaR is the maximum loss :: It is the border at which the bad cases begin.
99% is safer than 95% :: It is another question, not another risk. The higher the level, the fewer data stand behind the number.
The root-of-time rule always holds :: Only with independent days of equal volatility. In a crisis neither is true.`,
      try: R`The ten worst of 200 days (losses): 9, 7, 6, 5, 5, 4, 4, 3, 3, 3, and the eleventh is 2.8. (a) VaR and ES at 95%? (b) At 99%?
++ Solution
1. 5% of 200 are 10 days. VaR = 2.8, ES = $49/10=4.9$.
2. 1% are 2 days. VaR = 6, ES = $(9+7)/2=8$. This number stands on only two days.
++`,
      sum: R`1. Volatility measures ordinary fluctuation in both directions, not how bad it can get.
2. VaR is the loss that is not exceeded with a given probability over a given time.
3. Expected shortfall is the average loss in the cases that are worse than VaR.
4. VaR can punish diversification, expected shortfall cannot, and so it is a coherent measure.
5. A risk number is meaningful only with its period, its probability and its data.`,
      viz: { mrDike: root => KT.scenes.dike(root, { max: 42, v: [['Anna', [3, 2.8, 2.5, 2.2, 2, 1.9]], ['Bela', [40, 15, 8, 3, 2, 1.9]]] }), mrMeas: root => KT.tools.curves(root, 'The same fence, different cliffs', 'How often a loss occurs; to the right it gets worse', { x: [-4, 9, 'Loss'], y: [0, .5, 'Frequency'], zero: false, vline: 2.33, fy: v => v.toFixed(1) }, [
        ['Anna: bell curve', x => ph(x), 'A thin tail', 'The vertical line is the VaR at 99%. To the right of it hardly anything follows.'],
        ['Bela: rare large losses', x => x < 2.33 ? 1.15 * ph(x * 1.15) : .013 * E(-(x - 2.33) / 4.5), 'A long tail', 'The same line, the same probability of being to the right of it. But there the curve goes on and on. ES measures this.']]) }
    },
    methods: {
      before: R`- What VaR and ES mean: [measuring risk](@mr:measures).`,
      ask: R`You hold shares for **10 million**. Your boss wants to know the one-day VaR at 99%. Three colleagues calculate: **280,000**, **390,000** and **345,000**. All three have worked without a mistake. **What have they done differently, and which number do you hand in?**`,
      steps: R`All three look for the same thing: the point at which the worst 1% begins. They differ only in where they get the distribution from.

### Step 1. The first colleague: a formula
%% Parametric method
1.2\% || Measured daily volatility.
2.33\cdot1.2\%=2.80\% || Assumption: the returns follow a bell curve. Then 1% of days are worse than this.
2.80\%\cdot10{,}000{,}000=280{,}000 || In money.
%%
Done in a second. But real share prices have more extreme days than the bell curve allows. So the number is probably too small.

### Step 2. The second colleague: a diary
Take the last 500 days and ask: what would *today's* portfolio have lost on each of them? Sort the results. The six worst (in percent): 6.1, 5.0, 4.6, 4.2, 4.0, **3.9**.
%% Historical simulation
1\%\cdot500=5 || The five worst days are the worst 1%.
3.9\%\cdot10{,}000{,}000=390{,}000 || The sixth worst day marks the border.
%%
No bell curve, everybody understands it. But it knows only what happened in these 500 days.

### Step 3. The third colleague: a machine
Build a model (fat tails, changing volatility), let it draw 100,000 possible days, sort, count off the 1,000 worst: **345,000**. This is **Monte Carlo simulation**. It can do everything, but the result is only as good as the model.

<viz mrMeth>

### Step 4. Now add options
Suppose you have also sold puts. If the market falls by 1%, they lose 50,000. If it falls by 4%, they lose not 200,000 but perhaps 450,000, because the loss accelerates (gamma). The formula of the first colleague calculates in straight lines and does not see this. The other two revalue the options on each day and do see it.

### Step 5. How exact is all this?
The second colleague's number stands on a few days. If one of them had been different, the VaR would change by 5 to 10%. So a VaR is never "392,417" but "about 390,000, plus or minus 40,000".

### Step 6. Which one do you hand in?
Look at the portfolio: straight-line positions and short periods: formula. A mixed portfolio with a good history: diary. Options and long periods: simulation. And always look at the **difference**. Here it says: *the tails are thicker than a bell curve*. This is the most valuable information of the whole exercise. Hand in 390,000 and mention the reason.`,
      check: R`?? The last 500 days were unusually calm. What does historical simulation say?
- Too high a risk.
+ Too low a risk.
- The right risk.
= A diary of a mild winter does not warn of frost. Therefore one adds stressed periods or weights the days.
??
?? In which case are formula and simulation practically the same?
+ With shares and a bell curve in the simulation as well.
- With sold options.
- Always, if one simulates enough.
= Then the simulation only recalculates the formula with random numbers.
??
?? You double the number of simulated days from 100,000 to 200,000. What improves?
- The model.
+ Only the random error, by about 30%.
- Nothing at all.
= The error falls with the root of the number. A wrong model stays wrong, only more precisely.
??`,
      traps: R`The method with the most mathematics is the best :: The best is the one whose assumptions fit the portfolio and which you can explain.
Historical simulation makes no assumption :: It makes a strong one: the coming days are drawn from exactly these past days.
Three different numbers mean that somebody has made a mistake :: They are three answers to slightly different questions. The spread is information.`,
      try: R`A portfolio of 4 million, daily volatility 0.9%. The worst of 250 days: 3.4, 2.9, 2.6, 2.3 (percent). (a) VaR at 99% with the formula? (b) With the diary, if the third worst day marks the border? (c) What do you conclude?
++ Solution
1. $2.33\cdot0.9\%\cdot4\text{m}=84{,}000$.
2. $2.6\%\cdot4\text{m}=104{,}000$.
3. The diary lies 24% higher: fat tails. The formula alone would understate the risk.
++`,
      sum: R`1. All VaR methods look for the point at which the worst cases begin, but take the distribution from different sources.
2. The parametric method uses volatilities and a bell curve: fast, but blind to fat tails and options.
3. Historical simulation applies past days to today's portfolio: easy to understand, but bound to what has happened.
4. Monte Carlo draws many days from a model: flexible, but only as good as the model.
5. Every VaR has an uncertainty, and comparing two methods often says more than any single number.`,
      viz: { mrMeth: root => KT.tools.walk(root, 'Three numbers for one portfolio', 'One-day VaR at 99%, 10 million in shares', [
        ['The formula', 'Bell curve with a volatility of 1.2%.', 'Parametric', '280,000', 72],
        ['The machine', 'Model with fat tails, 100,000 simulated days.', 'Monte Carlo', '345,000', 88],
        ['The diary', 'The sixth worst of the last 500 days.', 'Historical', '390,000', 100],
        ['The difference', '110,000 between formula and diary. This is what the bell curve overlooks. It is not an error of calculation but a message about the tails.', 'What the bell curve overlooks', '110,000', 28]]) }
    },
    nonparam: {
      before: R`- Historical simulation: [three ways to calculate VaR](@mr:methods).`,
      ask: R`You calculate the VaR at 99% from the last **250 days**. The four largest losses were:

| Loss | How long ago? |
|---|---|
| 3.0% | 200 days |
| 2.5% | 5 days |
| 2.2% | 20 days |
| 1.8% | 100 days |

Plain historical simulation treats all days alike and says **2.2%**. But the last weeks were clearly wilder than the months before. **How can the past be used without pretending that every day of it is equally relevant?**`,
      steps: R`### Step 1. The plain method
Each day has the weight $1/250=0.4\%$. Add the weights from the worst day on: 0.4, 0.8, 1.2. With the third day 1% has been passed: 2.2%.

### Step 2. First repair: older days count less
Yesterday gets a weight, the day before 0.98 of it, and so on. All weights together make 100%.
%% Age weighting with 0.98
\frac{1-0.98}{1-0.98^{250}}=2.01\% || Weight of yesterday.
2.01\%\cdot0.98^{199}=0.04\% || The large loss 200 days ago: almost forgotten.
2.01\%\cdot0.98^{4}=1.86\% || The loss five days ago.
0.04+1.86=1.90\%>1\% || Already with the second day 1% has been passed.
\text{VaR}=2.5\% || Higher than before, because recent bad days count more.
%%
A second advantage: in the plain method the 3.0% loss disappears overnight after exactly 250 days, and the VaR jumps for no reason (**ghost effect**). Here it fades away.

### Step 3. Second repair: translate old days into today's weather
200 days ago volatility was 1.0% a day. A loss of 3.0% was a *three-sigma day*. Today volatility is 1.8%.
%% Volatility weighting
\frac{3.0\%}{1.0\%}=3.0 || How unusual was this day in its own time?
3.0\cdot1.8\%=5.4\% || The same kind of day in today's weather.
2.5\%\cdot\frac{1.8}{1.7}=2.6\% || The loss five days ago hardly changes, because it was already stormy then.
%%
Now 5.4% stands at the top of the list, a loss that has **never happened**, and yet it follows from the data. This variant has proved to be the best in most comparisons.

<viz mrWt>

### Step 4. How sure can you be?
Use a trick. Put the 250 days into a bag, draw 250 with replacement, calculate the VaR. Repeat this 1,000 times. You get 1,000 VaR numbers, perhaps between 1.9 and 2.9%. This spread shows how much is chance. The method is called **bootstrap**, and it needs no formula at all.

### Step 5. What no weighting can do
A long history contains old worlds, a short one contains no crisis. If the coming danger has never occurred in the data, no weighting will find it. For this one needs stress tests.`,
      check: R`?? A crash happens tomorrow. Which method reacts most strongly the day after?
- The plain one.
+ Volatility weighting.
- All react equally.
= Not only does the new day enter the list. All old days are scaled up as well, because today's volatility has risen.
??
?? The decay factor is set to 0.90 instead of 0.98. What happens?
+ Practically only the last weeks count, and the VaR stands on very few days.
- The method becomes more precise.
- Nothing.
= After 20 days only 12% of the weight is left. With so few data the worst 1% can hardly be estimated.
??
?? Why does the plain method sometimes jump although nothing has happened in the market?
- Because of rounding.
+ Because an old extreme day has just dropped out of the window.
= This is the ghost effect. The risk has not changed, only the list.
??`,
      traps: R`The more history, the better :: The more data, but also the more of an old world that no longer exists.
Weights are cheating :: Equal weights are also a choice, and a rather strange one: day 250 counts fully, day 251 not at all.
The bootstrap creates new information :: It only shows how much the result depends on chance in the existing data.`,
      try: R`Weights: yesterday 5%, each day before 0.95 of it. Losses: 4.0% (30 days ago), 3.5% (2 days ago), 3.0% (10 days ago). (a) Weights of the three? ($0.95^{29}=0.226$, $0.95^{9}=0.630$.) (b) Where is the VaR at 95%?
++ Solution
1. 30 days: $5\cdot0.226=1.13\%$. 2 days: $5\cdot0.95=4.75\%$. 10 days: $5\cdot0.630=3.15\%$.
2. Cumulated: 1.13, then 5.88%. With 3.5% the 5% has been passed, so VaR = 3.5%.
++`,
      sum: R`1. Plain historical simulation gives each day in the window the same weight, and none to any day outside.
2. Age weighting lets old days fade, so that new losses count at once and old ones do not vanish overnight.
3. Volatility weighting scales each past return to today's volatility, and can give losses that have never been seen.
4. The bootstrap draws from the data again and again to show how uncertain the result is.
5. No weighting can find a danger that is not in the data.`,
      viz: { mrWt: root => { const D = [[3, 5.4], [2.5, 2.6], [2.2, 2.4], [1.8, 3.1]], L = ['200 days ago', '5 days ago', '20 days ago', '100 days ago'], show = (i, box) => { box.innerHTML = `<div class="ls-walk">${L.map((l, k) => { const v = i === 0 ? D[k][0] : i === 1 ? [.04, 1.86, 1.37, .27][k] : D[k][1]; return `<div class="${(i === 0 && k === 2) || (i === 1 && k === 1) || (i === 2 && k === 0) ? 'on' : ''}"><span>${l}</span><i style="width:${v / (i === 1 ? 1.86 : 5.4) * 100}%"></i><b>${v.toFixed(i === 1 ? 2 : 1)}%</b></div>`; }).join('')}</div>`; }; KT.tools.stepper(root, 'The same four days, looked at in three ways', 'The highlighted day is the one that matters', [['The losses as they were', 'Plain method: count down to the third worst day, 2.2%.'], ['The weights by age', 'Now the numbers are weights, not losses. The day five days ago has almost all the weight that matters.'], ['The losses in today’s weather', 'Each loss is divided by the volatility of its time and multiplied by today’s. The old calm-weather crash becomes the most important day.']], show); } }
    },
    evt: {
      before: R`- VaR and expected shortfall: [measuring risk](@mr:measures).
- Raising a number to a negative power: $0.05^{-0.3}$ means 1 divided by $0.05^{0.3}$.`,
      ask: R`You have **1,000 days** of data. On 20 of them the loss was larger than 3%. Your boss asks for the loss that is exceeded only on **one day in 1,000**, and next for one in 10,000. **There are practically no data about that. Can one say anything at all?**`,
      steps: R`### Step 1. The problem of dykes
The Dutch had the same question after the flood of 1953: how high must a dyke be that holds for a thousand years, if you have only a hundred years of measurements? The answer rests on a surprising law: **whatever a distribution looks like as a whole, its far edge always has one of only a few shapes.** So study the edge and forget the rest.

### Step 2. Cut off the edge
Choose a threshold, here $u=3\%$. Take only the 20 losses above it, and look at how far they go beyond it. For these *excesses* the law gives a formula with two numbers:
- $\beta$: the typical size of an excess, here 0.8%,
- $\xi$: how slowly the edge fades, the **tail index**, here 0.3. Zero would be the bell curve. For shares it is typically 0.2 to 0.4.

### Step 3. Extrapolate
%% The loss exceeded once in 1,000 days
\frac{20}{1{,}000}=2\% || So often is the threshold exceeded.
\frac{0.1\%}{2\%}=0.05 || We look for the loss that only 5% of these 20 exceed.
0.05^{-0.3}=2.456 || The formula raises this share to the power of minus ξ.
\text{VaR}=3+\frac{0.8}{0.3}\,(2.456-1)=6.9\% || Threshold plus a stretch.
\text{ES}=\frac{6.9+0.8-0.3\cdot3}{1-0.3}=9.7\% || The average loss on these days.
%%
A bell curve with the same volatility of 1.2% would have said 3.7%. It would have considered 6.9% practically impossible.

<viz mrTail>

### Step 4. How much depends on ξ?
| Tail index | One day in 1,000 | One day in 10,000 |
|---|---|---|
| 0 (thin) | 5.4% | 7.2% |
| 0.3 | 6.9% | 13.4% |
| 0.5 | 8.6% | 24.0% |

The further out, the more this one number decides, and it was estimated from 20 days. From 0.5 on the variance is infinite, from 1 even the average.

### Step 5. Where should the threshold lie?
Too low: then you are not at the edge, and the law does not hold. Too high: then only five points are left. One calculates with several thresholds and looks for a region in which ξ stays stable.

### Step 6. What do you tell the boss?
"One day in 1,000: about 7%, perhaps 5, perhaps 10. One in 10,000: I can calculate a number, but do not build anything on its second digit." EVT is not a crystal ball. It is an orderly way of saying: *it can get worse than anything we have seen, and roughly this much worse.*`,
      check: R`?? Which statement about the tail index is right?
- The larger ξ, the safer.
+ The larger ξ, the slower large losses become rare.
- It measures volatility.
= Two portfolios can have the same volatility and quite different tail indices.
??
?? Another method takes only the worst day of each year (block maxima). What is its disadvantage?
- It needs a bell curve.
+ It throws data away: the second worst day of 2008 is ignored, although it was worse than the worst day of 2017.
= The threshold method uses every large loss, so it usually makes better use of the data.
??
?? Losses come in clusters. Why is this a problem?
+ The law assumes independent observations. Five bad days of one crisis are rather one observation.
- It is not.
= One first removes the changing volatility (for example with GARCH), or counts each cluster only once.
??`,
      traps: R`EVT predicts crises :: It describes how large they could be, not when they come.
More digits mean more precision :: The result stands on a handful of days. Give a range.
The law holds for the whole distribution :: Only beyond a high threshold.`,
      try: R`2,000 days, 40 losses above $u=2.5\%$, $\beta=0.6$, $\xi=0.25$. VaR at 99.9% and ES? ($0.05^{-0.25}=2.115$.)
++ Solution
1. $40/2{,}000=2\%$ and $0.1\%/2\%=0.05$.
2. $\text{VaR}=2.5+\frac{0.6}{0.25}\cdot1.115=5.2\%$.
3. $\text{ES}=(5.2+0.6-0.625)/0.75=6.9\%$.
++`,
      sum: R`1. Extreme value theory describes only the edge of a distribution, and for the edge there is a general law.
2. The tail index decides how slowly large losses become rare, and for shares it is about 0.2 to 0.4.
3. The threshold method uses all losses above a limit and gives formulas for VaR and ES far outside.
4. The further one extrapolates, the more the result depends on a tail index estimated from few data.
5. Choose the threshold where the estimate is stable, and give the result as a range.`,
      sym: R`u | Threshold u | From this loss on we speak of the edge. Here 3%.
\beta | Scale β | The typical size by which the threshold is exceeded.
\xi | Tail index ξ | How slowly the edge fades. Zero is thin, 0.3 is typical for shares.`,
      viz: { mrTail: root => { const g = (x, b) => b === 0 ? 3 + .8 * Math.log(1 / x) : 3 + .8 / b * (x ** -b - 1); KT.tools.curves(root, 'How large is the loss that is exceeded only once in … days?', 'Threshold 3%, exceeded every 50 days', { x: [1.7, 4, 'Days: 50 (1.7), 100 (2), 1,000 (3), 10,000 (4), as powers of ten'], y: [0, 24, 'Loss, %'], zero: false, fx: v => v.toFixed(1) }, [
        ['Bell curve, volatility 1.2%', p => { const q = 10 ** -p; const t = sq(-2 * Math.log(q)); return 1.2 * (t - (2.30753 + .27061 * t) / (1 + .99229 * t + .04481 * t * t)); }, 'The bell curve', 'Even the worst day in 10,000 brings only 4.5%. History has seen far more.'],
        ['Tail index 0', p => g(10 ** -p / .02, 0), 'An edge that fades quickly', 'The line rises evenly: each step to a ten times rarer day adds the same amount.'],
        ['Tail index 0.3', p => g(10 ** -p / .02, .3), 'A typical share', 'Each step adds more than the one before.'],
        ['Tail index 0.5', p => g(10 ** -p / .02, .5), 'A very fat tail', 'At one day in 1,000 the difference is moderate, at one in 10,000 it is huge. And all three fit the 20 days that we know quite well.']]); } }
    },
    backtest: {
      before: R`- What VaR says: [measuring risk](@mr:measures).`,
      ask: R`A bank claims that its one-day VaR at 99% is right. In the last **250 days** the loss was larger than the VaR on **7 days**. **Is the model wrong, or has the bank been unlucky?**`,
      steps: R`### Step 1. How many would be normal?
$1\%\cdot250=2.5$ days. Seven is almost three times as many. Suspicious, but chance can do a lot.

### Step 2. How likely is this with a *correct* model?
%% Chance alone
P(\ge5)=10.8\% || Even a perfect model has five or more exceptions in every ninth year.
P(\ge7)=1.4\% || Seven or more: once in about 70 years.
P(\ge10)=0.03\% || Ten or more: practically impossible.
%%
So with 7 the innocent explanation has a probability of only 1.4%.

### Step 3. Judge with a test
One compares two explanations: "the true rate is 1%" and "the true rate is what we have seen, 2.8%". How much better does the second fit? The **Kupiec test** turns this into one number.
%% Kupiec's test
LR=-2\ln\frac{0.99^{243}\cdot0.01^{7}}{0.972^{243}\cdot0.028^{7}}=5.5 || Zero would mean: both explain equally well.
5.5>3.84 || Beyond 3.84 one rejects the model, and is wrong in 5% of cases.
%%
The model is rejected. With 6 exceptions the number would have been 3.6: not rejected!

<viz mrLight>

### Step 4. The other mistake
Suppose the model is really bad and exceeded on 3% of days. In 13% of years it has at most 4 exceptions and *passes*. So with one year of data there are innocent ones who are convicted and guilty ones who go free. You cannot reduce both mistakes at once, except with more data.

### Step 5. When did it happen?
If the 7 days are scattered over the year, the level is perhaps a little too low. If they all fall into two weeks in March, the model has **not noticed that the world had changed**. Then an exception today makes one tomorrow more likely, and this must not be. The **Christoffersen test** checks this independence in addition.

### Step 6. And now?
Do not repair the model at once. Ask: bad luck, a new kind of market, a missing risk, wrong data? And compare with the right result: what would yesterday evening's portfolio have earned *without* today's trades and fees? Only this result tests the model.`,
      check: R`?? A model has no exception at all in 250 days. What do you think?
- Perfect.
+ Possible with a probability of 8%, but perhaps the VaR is far too high, which costs capital and says little.
- Impossible.
= 0.99 to the power of 250 is 8%. If it happens for several years, the model is too cautious.
??
?? The supervisor's traffic light turns yellow at 5 exceptions. How many perfect banks of 100 get yellow (or red) in a year?
- None
+ About 11
- About 50
= Therefore yellow does not mean guilty, but "talk to us" and a surcharge.
??
?? Why is testing expected shortfall harder than testing VaR?
+ One must judge how large the exceedances were, not just count them, and there are few of them.
- ES has no formula.
= For VaR yes or no is enough. For ES one needs the average of a handful of extreme days.
??`,
      traps: R`An exception is a mistake of the model :: At 99% two or three a year are *required*.
A test that does not reject proves the model right :: It only says that the data are not enough to convict it.
More confidence, better test :: At 99.9% one expects one exception in four years. Such a level can hardly be tested.`,
      try: R`A VaR at 95% is tested over 250 days. (a) How many exceptions are expected? (b) There were 20. The standard deviation of the number is $\sqrt{250\cdot0.05\cdot0.95}=3.4$. Is this suspicious?
++ Solution
1. $12.5$.
2. $(20-12.5)/3.4=2.2$ standard deviations. More than 1.96, so suspicious at the 5% level.
3. Note: at 95% there are more exceptions to count, so the test is sharper than at 99%.
++`,
      sum: R`1. A VaR model is checked by counting how often the loss was larger than forecast.
2. Chance alone gives some spread, so even a perfect model has five or more exceptions in 11% of years.
3. The Kupiec test asks whether the number is right, the Christoffersen test whether the exceptions are independent.
4. With one year of data some good models are rejected and some bad ones pass.
5. After an exception one looks for the reason: chance, a changed market, a missing risk or wrong data.`,
      viz: { mrLight: root => { const P = p => { const o = []; let c = 1; for (let k = 0; k <= 14; k++) { o.push(c * p ** k * (1 - p) ** (250 - k) * 100); c = c * (250 - k) / (k + 1); } return o; }, A = P(.01), B = P(.03); KT.tools.stepper(root, 'How many exceptions in 250 days?', 'Probability in percent for each number', [['A correct model (1%)', 'Two or three are most likely. But five or six happen too.'], ['A bad model (3%)', 'Here seven or eight are most likely. But the two pictures overlap: between 4 and 7 you cannot be sure.'], ['The traffic light', 'Green up to 4, yellow from 5 to 9, red from 10. The borders accept that some good ones are stopped and some bad ones pass.']], (i, box) => { const D = i === 1 ? B : A; box.innerHTML = `<div style="display:flex;align-items:flex-end;gap:4px;height:190px;padding:0 4px">${D.slice(0, 13).map((v, k) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:12px;min-width:0"><i style="display:block;width:100%;height:${v / 27 * 150}px;border-radius:4px 4px 0 0;background:${i === 2 ? (k < 5 ? 'var(--series-3)' : k < 10 ? 'var(--neon-amber)' : 'var(--series-2)') : i === 1 ? 'var(--series-2)' : 'var(--series-1)'}"></i><span>${k}</span></div>`).join('')}</div>`; }); } }
    },
    mapping: {
      before: R`- VaR with volatilities and correlations: [three ways to calculate VaR](@mr:methods).
- Present value of a bond: each payment is discounted with the rate for its date.`,
      ask: R`You own a two-year bond with a coupon of 6%, issued last month. **Its price has no history. How do you nevertheless calculate its VaR?** You know the one-year rate (4%), the two-year rate (5%), and how strongly one-year and two-year money fluctuates.`,
      steps: R`### Step 1. Take it apart
A bond is a bundle of single payments. Each single payment is a simple thing with a long history: money that is due in one or in two years.
%% The parts today
\frac{6}{1.04}=5.77 || The coupon after a year.
\frac{106}{1.05^2}=96.15 || Coupon and principal after two years.
5.77+96.15=101.92 || Together the price of the bond.
%%
The bond has become two positions in two **risk factors**: 5.77 in one-year money, 96.15 in two-year money. This translation is called **mapping**.

### Step 2. Calculate the VaR of the parts
History says: at 99%, one-year money loses at most 0.5% in a month, two-year money 1.0%. Correlation 0.9.
%% Put together
5.77\cdot0.5\%=0.029 || VaR of the first part.
96.15\cdot1.0\%=0.962 || VaR of the second part.
\sqrt{0.029^2+0.962^2+2\cdot0.9\cdot0.029\cdot0.962}=0.988 || Together, with correlation.
%%
The bond can lose about 0.99 per 100 in a month.

### Step 3. Do it more roughly
| Method | What it pretends | VaR |
|---|---|---|
| Principal | everything is due after 2 years | 1.02 |
| Duration | a single payment after 1.94 years | 0.99 |
| Cash flow | each payment at its own date | 0.988 |

With this short bond the difference is small. With a 20-year bond with high coupons the principal method exaggerates strongly, because much of the money comes back earlier.

### Step 4. Everything else is a bundle as well
<viz mrMap>

### Step 5. What gets lost
You have bought the *old* ten-year government bond and sold the *new* one, because the old one is a bit cheaper. Mapping puts both at the same point, "ten years". The two amounts cancel: **risk zero**. But the difference between them was exactly your bet. So the rule is: mapping must be as fine as the strategy that it is to measure.`,
      check: R`?? How do you map a forward purchase of dollars in six months against forints?
- As a dollar position only.
+ As a claim in six-month dollar money and a debt in six-month forint money.
- Not at all, because it is worth zero.
= A value of zero does not mean no risk. The two parts react to the exchange rate and to two interest rates.
??
?? A fund manager is judged against an index. What should be mapped?
- The portfolio alone.
+ The difference between portfolio and index.
= If the manager holds exactly the index, the risk that concerns him is zero, however much the index fluctuates.
??
?? An option is mapped as delta times the share. What is missing?
+ The curvature and the reaction to volatility.
- Nothing.
= For small movements delta is enough. For large ones, which matter for VaR, gamma counts.
??`,
      traps: R`Mapping is only a technical detail :: It decides which risks the system can see at all. What is mapped away does not exist in the report.
More risk factors are always better :: Then one needs more histories and correlations. Twelve points on the curve are often enough.
What lies on the same point is hedged :: Only as far as this point describes both. Specific risk remains.`,
      try: R`A two-year bond pays 4 and 104. Rates 3% and 3.5%. VaR of one-year money 0.4%, of two-year money 0.9%, correlation 1. (a) Map it. (b) VaR?
++ Solution
1. $4/1.03=3.88$ and $104/1.035^2=97.09$.
2. With a correlation of 1 simply add: $3.88\cdot0.4\%+97.09\cdot0.9\%=0.016+0.874=0.89$.
++`,
      sum: R`1. Mapping describes each position as a mixture of a few risk factors with known histories.
2. A bond is a bundle of payments, each placed at its date on the interest rate curve.
3. Forwards, swaps and options can be taken apart in the same way.
4. The rougher the mapping, the simpler the calculation and the more is lost.
5. Differences between positions at the same point disappear, so strategies that live from them need finer factors.`,
      viz: { mrMap: root => KT.tools.walk(root, 'What is inside?', 'Positions, taken apart into simple factors', [
        ['A corporate bond in dollars', 'Seen from Budapest it reacts to three things, and in addition to news about this one company.', 'Dollar bond of a company', 'dollar rates + credit spread + exchange rate'],
        ['A currency forward', 'You receive dollars and pay forints, both later.', 'Forward purchase of dollars', 'dollar money − forint money'],
        ['A swap in which you receive fixed', 'As if you owned a fixed bond, financed with a floating loan.', 'Interest rate swap', 'fixed bond − floating bond'],
        ['An option', 'At this moment it moves like delta shares.', 'Call on a share', 'delta · share, plus curvature'],
        ['A share', 'Beta times the market, and the rest is specific.', 'Single share', 'beta · index + specific risk']]) }
    },
    decomp: {
      before: R`- VaR of two positions with correlation: [three ways to calculate VaR](@mr:methods).`,
      ask: R`Two departments. **A** holds 6 million with a volatility of 2%, **B** 2 million with 5%, correlation 0.1. Alone, A has a VaR of **198,000** and B **165,000**. Together it is not 363,000 but **270,000**. The boss asks: **"Which department is responsible for how much?"** And: "What happens if I close B?"`,
      steps: R`### Step 1. The whole
%% Portfolio risk (in thousands)
6{,}000\cdot2\%=120,\qquad2{,}000\cdot5\%=100 || Standard deviations of A and B.
\sqrt{120^2+100^2+2\cdot0.1\cdot120\cdot100}=163.7 || Together.
1.65\cdot163.7=270 || VaR at 95%.
%%
93,000 have disappeared through diversification. To whom do they belong?

### Step 2. A fair division
How much does each contribute to the 163.7? Look at the terms under the root: A has its own 120² and *half* of the common part.
%% Component VaR
\frac{120^2+0.1\cdot120\cdot100}{163.7}=95.3 || Part of A in the standard deviation.
\frac{100^2+0.1\cdot120\cdot100}{163.7}=68.4 || Part of B.
95.3+68.4=163.7 || Exactly the whole!
1.65\cdot95.3=157,\qquad1.65\cdot68.4=113 || In VaR: 157,000 and 113,000, together 270,000.
%%
This is **component VaR**. It is the only division in which the parts add up to the whole. So use it to distribute budgets.

### Step 3. One euro more
%% Marginal VaR
\frac{157}{6{,}000}=2.6\% || One more euro in A raises the VaR by 2.6 cents.
\frac{113}{2{,}000}=5.6\% || One more euro in B by 5.6 cents, more than twice as much.
%%
Component = marginal times size.

### Step 4. Close B completely
Without B the VaR is 198,000. So it falls by only **72,000**, not by 113,000 and certainly not by 165,000. This is **incremental VaR**. Whoever closes a department expects too much if they look at its own number.

<viz mrComp>

### Step 5. When is the portfolio well built?
A earns 300,000 a year above the riskless rate, B 250,000. Per unit of risk contributed: A $300/157=1.9$, B $250/113=2.2$. So move a little money from A to B. In the best portfolio both numbers are **equal**. It is the usual rule for an optimum, only expressed in the language of risk.

### Step 6. A surprise
A position C fluctuates strongly, but always *against* the others. Its component is **negative**. The boss wants to close it, "so volatile!" But then the risk of the whole would rise. C is a hedge.`,
      check: R`?? You want to divide a risk budget of 10 million among departments so that the sum is right. Which measure?
- Individual VaR
- Incremental VaR
+ Component VaR
= Only the components add up exactly. The sum of the individual VaRs is too large, that of the incremental ones too small.
??
?? What does a component VaR of −20,000 mean?
- A calculation error.
+ The position reduces the risk of the whole.
- The position makes losses.
= It works as a hedge. If one enlarges it a little, the portfolio VaR falls.
??
?? The correlation between A and B rises to 1. What happens?
+ The VaR of the whole becomes 363,000, and component and individual VaR are the same.
- The VaR becomes zero.
= Without diversification there is nothing to distribute.
??`,
      traps: R`The department with the largest individual VaR contributes most :: Correlation decides. A volatile position that runs against the others can lower the risk.
If I close a position, its component VaR disappears :: The incremental VaR disappears. For large positions that is something else, because the rest changes as well.
Marginal VaR is valid for large changes :: It is the slope at today's point, like a delta.`,
      try: R`X: standard deviation 80, Y: 60, correlation 0. (a) Whole and components? (b) By how much does the standard deviation fall if Y is closed?
++ Solution
1. $\sqrt{6{,}400+3{,}600}=100$. X: $6{,}400/100=64$, Y: $3{,}600/100=36$.
2. From 100 to 80, so by 20, although the component of Y is 36.
++`,
      sum: R`1. Risks do not add up, so the risk of the whole is smaller than the sum of the individual risks.
2. Marginal VaR says how much one additional euro changes the risk.
3. Component VaR is marginal VaR times size, and the components add up exactly to the whole.
4. Incremental VaR says what happens if a position is added or removed completely.
5. In an optimal portfolio each position earns the same per unit of risk contributed.`,
      viz: { mrComp: root => KT.tools.walk(root, 'Four numbers for department B', 'In thousands; VaR of the whole: 270', [
        ['Alone', 'B as if there were no A. This number ignores all diversification.', 'Individual VaR of B', '165', 100],
        ['As part of the whole', 'What B contributes today. Together with A’s 157 it is exactly 270.', 'Component VaR of B', '113', 68],
        ['If it is closed', 'The VaR falls from 270 to 198.', 'Incremental VaR of B', '72', 44],
        ['For one more euro', 'The slope: 5.6 cents. Multiplied by 2 million it gives the 113 again.', 'Marginal VaR of B', '5.6 cents', 5]]) }
    },
    corr: {
      before: R`- **Correlation**: +1 always together, 0 independent, −1 always against each other.
- **Volatility** of a portfolio: smaller than the average of its parts if these do not move together.`,
      ask: R`A fund holds **20 shares** in equal amounts, each with a volatility of 20%. In normal times their average correlation is 0.2, and the fund fluctuates by only **9.8%**. Its manager says: "We have halved the risk by diversification." **What happens to this statement in a crisis?**`,
      steps: R`### Step 1. Where do the 9.8% come from?
%% Volatility of an equally weighted portfolio
\sigma_p=\sigma\,\sqrt{\frac1n+\left(1-\frac1n\right)\rho} || The first term is private luck: it shrinks with the number n. The second is common, and it stays.
20\%\cdot\sqrt{0.05+0.95\cdot0.2}=9.8\% || Normal times.
20\%\cdot\sqrt{0.05+0.95\cdot0}=4.5\% || If all were independent.
20\%\cdot\sqrt{0.05+0.95\cdot0.8}=18.0\% || Crisis: the correlation rises to 0.8.
%%
The volatility of the single shares has not changed at all. Only their *relationship* has, and the risk of the fund has **almost doubled**.

<viz mrCor>

### Step 2. In a real crisis both rise
Volatility rises to 40% *and* the correlation to 0.8: $40\%\cdot0.9=36\%$. That is almost four times the normal risk, exactly when it is needed least.

### Step 3. This risk is in no price list
You see the price of a share every second. Correlation you must calculate, and always afterwards. So it is easily forgotten. It hides
- in every **diversified** portfolio: the protection *is* the low correlation,
- in every **hedge**: it works only as long as both sides move together,
- in options on **several** shares,
- in **loan portfolios**: how many fail at the same time?
- in **partners**: insurance against a bank, bought from another bank of the same country (**wrong-way risk**).

### Step 4. How does it behave?
Data of large US shares over decades show three things. In recessions the average correlation is higher (about 40% and more) than in good times (about 25 to 30%). It fluctuates strongly itself. And it returns to its average fairly quickly.

### Step 5. Can it be traded?
Yes. In a **correlation swap** one pays a fixed value, for example 0.3, and receives the correlation that really occurs. Or indirectly: sell options on the *index*, buy options on the *single shares* (**dispersion trade**). This earns when each share goes its own way, and loses in a crisis.

### Step 6. The conclusion
Never calculate a stress test with everyday correlations. Ask: what would our risk be if all correlations went to 0.8? If the answer is unbearable, then diversification was the largest position in the portfolio, and nobody had noticed it.`,
      check: R`?? You increase the number of shares from 20 to 200, with a correlation of 0.2. How much does volatility fall?
- By two thirds.
+ Hardly: from 9.8% to 9.0%.
- To zero.
= 20% · √(0.005 + 0.995 · 0.2) = 9.0%. The common part of 0.2 cannot be diversified away.
??
?? An option pays on the *worst* of three shares. You own it as a call. What do you hope for?
+ High correlation.
- Low correlation.
= If the shares move together, the worst one is not far behind the others. With low correlation one of them is almost always bad.
??
?? You have sold credit protection on a bank's debt to a fund. Why should you look at the fund's other positions?
- Out of curiosity.
+ If the fund is heavily invested in banks, it fails when you need it.
= Its ability to pay is correlated with the event insured.
??`,
      traps: R`Correlation is a property of two shares :: It is a snapshot. It changes with the market.
A correlation of zero means independence :: It only means that there is no *straight-line* relationship. In extreme cases both can still fall together.
In the long run correlations are stable, so I can ignore them :: You must survive the short run.`,
      try: R`Ten bonds with a volatility of 6% each. Portfolio volatility at correlations of 0.1, 0.5 and 0.9?
++ Solution
1. 0.1: $6\cdot\sqrt{0.1+0.9\cdot0.1}=6\cdot0.436=2.6\%$.
2. 0.5: $6\cdot\sqrt{0.55}=4.4\%$.
3. 0.9: $6\cdot\sqrt{0.91}=5.7\%$. Almost as if there were only a single bond.
++`,
      sum: R`1. Correlation risk is the danger that relationships between prices change, even if each price behaves as before.
2. Diversification removes the private part of the risk, and the common part grows with correlation.
3. In crises volatility and correlation rise together, so the protection disappears when it is needed.
4. It hides in portfolios, hedges, basket options, loan books and counterparties, and has no visible price.
5. Stress tests must therefore use crisis correlations.`,
      sym: R`n | Number of shares n | In the example 20.
\rho | Average correlation ρ | How strongly the shares move together on average.
\sigma | Volatility of one share | In the example 20% for each.
\sigma_p | Volatility of the portfolio | How much the whole fund fluctuates.`,
      viz: { mrCor: root => { const f = r => n => 20 * sq(1 / n + (1 - 1 / n) * r); KT.tools.curves(root, 'How much does diversification help?', 'Volatility of a portfolio of equal parts, each 20%', { x: [1, 40, 'Number of shares'], y: [0, 22, 'Volatility, %'], zero: false }, [
        ['Correlation 0', f(0), 'The dream', 'Every additional share helps. With enough of them almost nothing is left.'],
        ['Correlation 0.2', f(.2), 'Normal times', 'The first ten help a lot, and after that hardly anything happens. The line stops at 8.9%.'],
        ['Correlation 0.8', f(.8), 'The crisis', 'The whole protection is almost gone, however many shares there are.']]); } }
    },
    copulas: {
      before: R`- Default probability: [credit risk from the ground up](@credit:basics).
- The bell curve: 5% of all values lie below −1.645.`,
      ask: R`Company A fails with a probability of **5%** within a year, company B also with **5%**. **How likely is it that both fail?** You will find that the question cannot be answered, and then you will learn what is missing.`,
      steps: R`### Step 1. The two extremes
%% Two worlds
5\%\cdot5\%=0.25\% || If they have nothing to do with each other.
5\% || If they always fail together.
%%
The same two single probabilities, and the answer differs by a factor of 20. What is missing is the **connection**. A **copula** is just this: the connection alone, separated from the single probabilities.

### Step 2. A trick: give each company a hidden health
Imagine a number "health" for each company that follows the bell curve. The company fails if its health falls below a limit. Choose the limit so that the probability is right:
%% Translate probability into a limit
N^{-1}(5\%)=-1.645 || 5% of the bell curve lie below −1.645.
\text{A fails if }X_A<-1.645,\qquad\text{B fails if }X_B<-1.645 || Now the single probabilities are right, whatever we assume about the connection.
%%

### Step 3. Connect the healths
The question about *failures*, for which there are no data, has become a question about two *bell curves*. And these are easy to connect, with a correlation.
| Correlation of the healths | Both fail |
|---|---|
| 0 | 0.25% |
| 0.3 | 0.71% |
| 0.6 | 1.55% |
| 0.9 | 3.19% |

With 0.3 it is already three times the independent value. This is the **Gaussian copula**.

<viz mrCop>

### Step 4. Why this is practical
You keep the known single probabilities exactly and choose the connection separately. For 125 companies one needs 125 single numbers and one form of connection, instead of a gigantic table of all combinations.

### Step 5. Its deadly weakness
In the world of the bell curve extreme events are almost independent. If A falls to −4, B usually has only a somewhat bad day. In reality it is the other way round: **in a crisis everything falls together**. This is called **tail dependence**. The Gaussian copula does not have it, the **t copula** does. With the same correlation the t copula gives clearly more joint failures.

### Step 6. What happened in 2008?
Thousands of tranches had been valued with the harmless version, with *one* correlation for the whole world. Everybody used the same formula, so everybody made the same mistake. It was not the mathematics that failed, but the convenience of not asking what it leaves out.`,
      check: R`?? What does a copula contain?
- The single probabilities.
+ Only the way in which the variables are connected.
- The correlation matrix of the prices.
= Sklar's theorem: joint distribution = single distributions + copula.
??
?? A fails with 5%, B with 1%. What is the largest possible probability that both fail?
+ 1%
- 5%
- 0.05%
= Both can fail at most as often as the safer one fails alone.
??
?? Two copulas have the same correlation of 0.5, one Gaussian and one t. In which does a senior tranche have the higher risk?
- Gaussian
+ t
= A senior tranche is hit only when very many fail at once, and this is exactly what tail dependence makes more likely.
??`,
      traps: R`The correlation describes the whole connection :: It describes the middle. Two connections with the same correlation can be completely different at the edge.
The correlation of the healths is the default correlation :: It is much larger. With 0.3 between the healths the correlation of the failures themselves is only about 10%.
The formula caused the crisis :: It was used where nobody had checked its assumption, and it gave everybody the same false calm.`,
      try: R`Both companies have a PD of 5%, and the correlation of their healths is 0.6 (joint probability 1.55%). (a) If A has failed, how likely is the failure of B? (b) Compare with independence.
++ Solution
1. $1.55/5=31\%$.
2. With independence it would be 5%. The news about A has made B six times as dangerous.
++`,
      sum: R`1. Single probabilities do not tell how likely joint events are, because the connection is missing.
2. A copula is this connection by itself, separate from the single distributions.
3. The Gaussian copula gives each company a hidden bell-shaped health and connects these with a correlation.
4. It has no tail dependence, so it underestimates how often many fail together, and the t copula corrects this.
5. Before 2008 one formula with one number was used for everything, and its blind spot became everybody's blind spot.`,
      sym: R`X_A | Health of A | A hidden bell-shaped number. Below the limit the company fails.
X_B | Health of B | The same for company B.`,
      viz: { mrCop: root => { let D; const mk = r => { let s = 9; const u = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => sq(-2 * Math.log(u())) * Math.cos(6.28318 * u()); return Array.from({ length: 500 }, () => { const a = g(); return [a, r * a + sq(1 - r * r) * g()]; }); }; const { draw, C1, C2, C4, n0 } = KT.tools;
        KT.tools.stepper(root, 'Five hundred possible years', 'Health of A (to the right) and of B (upwards); the limits lie at −1.645', [['Independent', 'Each point is a possible year. To the left of the vertical line A fails, below the horizontal line B. Both fail only in the lower left corner, which is almost empty.'], ['Correlation 0.6', 'The cloud becomes narrower and leans. The number of failures of A and of B is unchanged. But in the corner there are now more points.'], ['Correlation 0.9', 'Now one failure almost always means the other.']], (i, box) => { D = D || [0, .6, .9].map(mk); const inC = p => p[0] < -1.645 && p[1] < -1.645, ok = p => Math.abs(p[0]) < 3.5 && Math.abs(p[1]) < 3.5; draw(box, { height: 270, x: { domain: [-3.5, 3.5], label: 'Health of A', format: n0 }, y: { domain: [-3.5, 3.5], label: 'Health of B', format: n0 }, legend: [{ label: 'Possible year', color: C1 }, { label: 'Both fail', color: C2 }], series: [{ type: 'line', data: [[-3.5, -1.645], [3.5, -1.645]], color: C4, width: 1.5 }, { type: 'vline', value: -1.645, color: C4 }, { type: 'points', data: D[i].filter(p => ok(p) && !inC(p)), color: C1, size: 2 }, { type: 'points', data: D[i].filter(p => ok(p) && inC(p)), color: C2, size: 4 }] }); }); } }
    },
    frtb: {
      before: R`- VaR and expected shortfall: [measuring risk](@mr:measures).`,
      ask: R`In 2006 a bank held the same bond in two drawers. In the drawer "loans" it needed **8** of its own capital for 100. In the drawer "trading" it needed less than **1**. In which drawer did the bank put it? **And how must a rule be built that closes this door, and three others as well?**`,
      steps: R`### Step 1. The four holes of the old rule
1. **Two drawers**, and the bank could choose. Hard-to-sell credit ended up in the trading drawer.
2. **VaR** looks only to the fence and not behind it.
3. The data came from the **last, calm** year.
4. It assumed that **everything can be sold in ten days**. In 2008 many papers could not be sold for months.

### Step 2. Four repairs
<viz mrRep>

### Step 3. The fourth repair in numbers
A desk holds shares, corporate bonds and exotic credit. Its expected shortfall over ten days is 6. If the shares are left out, it is 4, and for exotic credit alone 3. The bonds need 20 days to be sold, exotic credit 40.
%% Longer holding times for what is hard to sell
6^2=36 || Everything for the first ten days.
4^2\cdot\frac{20-10}{10}=16 || What takes longer than ten days, for the next ten.
3^2\cdot\frac{40-20}{10}=18 || What takes longer than twenty, for another twenty.
\sqrt{36+16+18}=8.4 || Together: 40% more than without this correction.
%%
So whatever is hard to sell becomes expensive.

### Step 4. Two ways to calculate
- **Standardised approach**: every bank must be able to do it. Take the sensitivities (how much do we lose if this rate rises by one point?), multiply them by prescribed weights, and add up with prescribed correlations. Do this three times, with low, medium and high correlations, and the largest result counts.
- **Internal model**: allowed only with permission, and **desk by desk**. Each desk must pass two tests: do its forecasts fit reality (backtest)? And does the risk model explain the daily profit that the traders really make? Whoever fails goes back to the standard.

### Step 5. What it changes
Risk factors for which there are too few real prices need capital of their own, without any diversification. So exotic products have become more expensive or have disappeared, and many banks have given up the internal model for most desks.`,
      check: R`?? Why does the rule now use expected shortfall at 97.5% instead of VaR at 99%?
- Because it is easier to test.
+ Because it also counts how large the losses behind the fence are.
- Because the number is always lower.
= With a bell curve both are about equal (2.34 and 2.33 standard deviations). With fat tails ES is larger.
??
?? A bank wants to move a security from the trading book to the banking book, because it would need less capital there. What happens?
- It is allowed once a year.
+ It is hardly allowed, and the saving must be given up.
= Otherwise the choice of drawer would again be a business of its own.
??
?? Why are three correlation cases calculated in the standardised approach?
+ Because nobody knows which correlation holds in the next crisis, and for some portfolios low, for others high correlation is dangerous.
- To give the supervisor more work.
= A hedged portfolio suffers when correlations fall, a diversified one when they rise.
??`,
      traps: R`The new rule forbids risky positions :: It gives them a price that corresponds to their danger.
The internal model always needs less capital :: With all its additions it is often not worth the effort.
The liquidity horizon says how long a bank will hold a position :: It says how long it would take in a crisis to get rid of it or to hedge it.`,
      try: R`A desk: ES over ten days for everything 10, for factors with a horizon of 20 days or more 5, no longer ones. What is the ES adjusted for liquidity?
++ Solution
1. $\sqrt{10^2+5^2\cdot1}=\sqrt{125}=11.2$.
2. If the 5 had a horizon of 60 days (with nothing in between): $\sqrt{100+25\cdot5}=15$.
++`,
      sum: R`1. The new trading book rules repair four faults that became visible in 2008.
2. A firm boundary stops banks from choosing the drawer with the lower capital.
3. Expected shortfall in a stressed period replaces VaR of the recent past.
4. Liquidity horizons from 10 to 120 days make hard-to-sell risks more expensive.
5. Internal models are allowed desk by desk and only after two tests, and all others use the standardised approach.`,
      viz: { mrRep: root => KT.tools.walk(root, 'Four holes, four repairs', 'What was wrong, and what the rule does now', [
        ['The boundary', 'A list says what belongs where. Moving later is almost impossible and never lowers the capital.', 'Two drawers', 'a firm wall'],
        ['The measure', 'It looks behind the fence.', 'VaR at 99%', 'expected shortfall at 97.5%'],
        ['The data', 'Not last year but the worst twelve months for exactly this portfolio.', 'Calm year', 'stressed period'],
        ['The time', 'From 10 days for large shares to 120 days for exotic credit.', 'Ten days for all', 'liquidity horizons']]) }
    },
    stress: {
      before: R`- VaR and its limits: [measuring risk](@mr:measures).
- **Duration**: by how many percent a bond falls if its yield rises by one point.`,
      ask: R`A small bank has **60 million** of its own capital. Its VaR at 99% is 3 million. The board is relaxed: "Twenty times covered." **Which question has nobody asked?**`,
      steps: R`### Step 1. VaR describes ordinary days
It was calculated from the last 500 days, and in these there was no crisis. A stress test asks differently: *what if?* It does not say how likely that is. This is no weakness, because only so can one think about things that are not in the data.

### Step 2. Tell a story
"Inflation returns. The central bank raises rates by two points. The economy slides into recession, shares fall, property owners get into trouble." The parts belong together. A scenario in which rates rise by two points and nothing else happens would be a calculation exercise.

### Step 3. Apply it to the bank
%% The bank in the scenario
500\text{m}\cdot4\cdot2\%=40\text{m} || Bonds with a duration of 4 lose 8%.
50\text{m}\cdot30\%=15\text{m} || Shares.
300\text{m}\cdot5\%\cdot40\%=6\text{m} || Property loans: 5% more failures, 40% loss in each.
40+15+6=61\text{m} || Together: **more than the whole capital**.
%%
The VaR was right, and yet the bank would be finished. Several American banks failed in spring 2023 in exactly this way: with safe bonds, and rates that rose.

<viz mrStr>

### Step 4. The second round
Depositors read the news and withdraw money. The bank must sell its bonds, and the loss on paper becomes a real one. Partners ask for collateral. Good scenarios contain these **second-round effects**, because the first round alone has rarely killed a bank.

### Step 5. The most honest variant: backwards
Ask: *what would have to happen for us to fail?* Here: a rise of rates by three points is enough, by itself. Then ask whether this is really unthinkable. This **reverse stress test** begins with one's own weakness and not with other people's crises.

### Step 6. So that it does not end up in a drawer
Decide *before* the calculation what follows: "If the loss exceeds 30 million, we shorten the duration." In 2006 many banks had calculated falling house prices. The results were called unrealistic, because nobody liked the consequence.`,
      check: R`?? What is the advantage of a historical scenario such as March 2020?
+ Nobody can say that it is impossible.
- It will repeat itself.
- It gives a probability.
= Its disadvantage: the next crisis will be different. So one also needs invented scenarios.
??
?? A scenario is so extreme that the bank fails in any case. Is it useful?
- Yes, the more extreme the better.
+ Hardly. It should be severe but plausible, otherwise no decision follows from it.
= After the meteorite nobody asks about the capital ratio.
??
?? The stress test assumes that the correlations remain as in calm times. What is the problem?
+ In crises they rise, so the loss is understated.
- There is none.
= Shares, credit and property then fall together. A coherent story takes this into account.
??`,
      traps: R`A stress test needs a probability :: It answers "what if", not "how often". Still one should be able to tell a credible story.
VaR and stress test compete :: They complement each other like speedometer and airbag: one controls daily life, the other protects survival.
Passed means safe :: It means: safe in *this* story.`,
      try: R`Another bank: capital 40, bonds 300 with a duration of 5, shares 20, loans 500. Scenario: rates +1.5 points, shares −40%, 3% additional failures with an LGD of 50%. (a) Loss? (b) How far would rates have to rise, alone, to use up the capital?
++ Solution
1. Bonds $300\cdot5\cdot1.5\%=22.5$, shares 8, loans $500\cdot3\%\cdot50\%=7.5$. Together 38. The bank just survives.
2. $300\cdot5\cdot x=40$, so $x=2.7$ points.
++`,
      sum: R`1. A stress test asks what would happen in a severe but plausible situation, without giving a probability.
2. Scenarios come from history, from imagination, or backwards from one's own failure.
3. A good scenario tells a coherent story, fits the bank's weaknesses and includes second-round effects.
4. VaR controls ordinary days, stress tests protect survival.
5. A stress test is useful only if it is decided beforehand what follows from a bad result.`,
      viz: { mrStr: root => KT.tools.walk(root, 'What is left of 60 million?', 'Capital of the bank after each part of the story', [
        ['Before', 'The bank looks well protected. VaR: 3 million.', 'Capital', '60 m', 100],
        ['Rates +2 points', 'The bonds, bought as the safest part of the bank, lose 40 million.', 'After the bonds', '20 m', 33],
        ['Shares −30%', 'Another 15.', 'After the shares', '5 m', 8],
        ['Property loans', 'Another 6. The capital has been used up.', 'After the loans', '−1 m', 0],
        ['Second round', 'And now the depositors come. The bank fails not because of a day in a hundred, but because of a story that nobody had told.', 'After the withdrawals', 'closed', 0]]) }
    },
  });
})();
