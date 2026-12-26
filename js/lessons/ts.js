/* Vezetett leckék az idősoros modulok köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, sq = Math.sqrt;
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('ts', {
    stationary: {
      before: R`- **Mean** and **standard deviation**: the average of numbers and their typical distance from it.
- **Correlation**: how strongly two things move together, between −1 and +1.`,
      ask: R`The interest margin of a bank has fluctuated around **10** for years. This month it is **20**. The management asks: **what will it be next month, in three months, in two years, and how sure are you?**

The answer depends on a single property of the series: its memory.`,
      like: R`Put a cup of hot **coffee** on the table. The room has 10 degrees more or less for ever, the coffee has 20. What temperature will it have in an hour, in three hours, tomorrow?

The coffee always loses the same *part of the difference* to the room, here a fifth per hour. So: 18, then 16.4, then 15.1. Tomorrow it is as cold as the room. You can forecast this without knowing anything about coffee. You need two numbers: the *temperature of the room* and *how fast it cools*.

A stationary series is such a cup, with one addition: somebody keeps opening the window or lighting a candle nearby. Those are the surprises. Let time run and watch both: how the middle cools down, and how the uncertainty grows and then stops.

<viz tsCup>`,
      steps: R`### Step 1. Do the rules stay the same?
Before you learn from the past, check that the past has something to say. A series is **stationary** if its average, its fluctuation and the connection between neighbouring values do not change over time. The margin has fluctuated around 10 for years, so this fits. A share price would not: it has no home.

### Step 2. Measure the memory
Look at all pairs "this month, next month". Suppose the correlation is **0.8**. So 80% of a deviation from the average is usually still there a month later. This number is the first **autocorrelation**.

### Step 3. Write it as a rule and forecast
%% The forecast with memory 0.8
20-10=10 || Deviation from the average today.
10+0.8\cdot10=18 || Next month 80% of it is left.
10+0.8^2\cdot10=16.4 || After two months 80% of the 80%.
10+0.8^3\cdot10=15.1 || After three months.
10+0.8^{24}\cdot10=10.05 || After two years nothing is left: the forecast is the average.
x_t=\mu+\phi\,(x_{t-1}-\mu)+\varepsilon_t || The rule in letters: average, plus memory times yesterday's deviation, plus a new surprise. This is the **AR(1)** model.
%%
The half-life of a deviation: $\ln0.5/\ln0.8=3.1$ months.

<viz tsAr>

### Step 4. How sure are you?
Suppose the typical surprise of a month is 2. For next month the uncertainty is therefore 2. For later months the surprises add up, but older ones have faded. So the uncertainty grows and then stops at $2/\sqrt{1-0.8^2}=3.3$. That is just the ordinary fluctuation of the series. For the distant future you know the average and the usual fluctuation, and nothing more.

### Step 5. The other kind of memory
Sometimes a shock acts twice and is then gone completely. A strike lowers deliveries this month, and the rest arrives next month. Rule: this month's surprise plus 0.5 times last month's. After a shock of 10: next month 5, afterwards exactly 0. This is the **moving-average model MA(1)**.
| Months later | AR(1) with 0.8 | MA(1) with 0.5 |
|---|---|---|
| 0 | 10 | 10 |
| 1 | 8 | 5 |
| 2 | 6.4 | 0 |
| 3 | 5.1 | 0 |

So the picture of the autocorrelations tells which model fits: **fading slowly** means AR, **cut off suddenly** means MA.`,
      map: R`| The cup | AR(1) model | Our number |
|---|---|---|
| Temperature of the room | average $\mu$ | 10 |
| Temperature now | $x_{t-1}$ | 20 |
| Part of the difference that is left after an hour | memory $\phi$ | 0.8 |
| Window and candle | surprise $\varepsilon_t$ | typically 2 |
| Difference halved | half-life | 3.1 months |

**What would $\phi=1$ mean?** A perfect thermos flask. Nothing cools down, every warming stays for ever. Then there is no room temperature to which the coffee returns. That is the random walk, the subject of [the next lesson](@ts:nonstat).

**What would $\phi=0$ mean?** The cup forgets everything within an hour. Each hour is a new draw. This is white noise.

**The MA model is an echo.** You call once into the valley, and one second later you hear yourself, half as loud, then nothing. An echo does not fade slowly. It comes back once and is gone. So if you want to know which model fits, listen: *does it fade like heat, or does it stop like an echo?*

> Where the picture stops being true: the room of a cup stays the same. The margin of a bank can move to another room, after a new law or a new competitor, and then the forecast returns to an average that no longer exists.`,
      check: R`?? The coefficient is 0.2 instead of 0.8. What does this mean for the forecast?
+ After a month the margin is almost back at its average.
- The margin stays away from its average longer.
- The average is lower.
= Only 20% of the deviation is left after a month and 4% after two. A small coefficient means a short memory.
??
?? What happens if the coefficient is exactly 1?
- The forecast is the average.
+ The best forecast is today's value for ever, and the series is no longer stationary.
- The series does not fluctuate.
= Then a deviation never fades. This is the random walk, the subject of the next lesson.
??
?? The residuals of your model still have an autocorrelation of 0.4. What do you do?
- Nothing, the model is finished.
+ Extend the model, because there is still something predictable in the errors.
- Use fewer data.
= The errors of a good model are pure surprise (white noise). If they have a memory, the model has missed something.
??`,
      traps: R`Stationary means that nothing changes :: The values change all the time. Only the *rules* stay the same.
A longer forecast needs a better model :: Beyond a few half-lives every stationary model says the same: the average.
A coefficient of −0.5 means decline :: It means a zigzag: a value above the average is typically followed by one below it.`,
      try: R`Average 4, memory 0.6, typical surprise 1. Today's value is 1. (a) Forecasts for one and two periods? (b) Uncertainty for the distant future? (c) Half-life?
++ Solution
1. Deviation −3. One period: $4-0.6\cdot3=2.2$. Two: $4-0.36\cdot3=2.92$.
2. $1/\sqrt{1-0.36}=1.25$.
3. $\ln0.5/\ln0.6=1.36$ periods.
++`,
      sum: R`1. A series is stationary if average, fluctuation and memory stay the same over time, and only then can the past teach directly.
2. In an AR(1) model a fixed part of today's deviation is still there tomorrow, so shocks fade gradually.
3. In an MA(1) model a shock acts once more and then disappears completely.
4. The autocorrelations show which one fits: slow fading means AR, a sudden cut means MA.
5. The long-run forecast of any stationary series is its average, with its ordinary fluctuation as uncertainty.`,
      sym: R`x_t | Value today x_t | The value of the series in month t, here the interest margin.
x_{t-1} | Value a month before | The previous value of the series.
\phi | Memory φ | Which part of a deviation is still there one period later. Here 0.8.
\mu | Average μ | The home level of the series. Here 10.
\varepsilon_t | Surprise ε | The new, unpredictable part of this month.`,
      viz: { tsCup: root => Z.cloud(root, { title: 'Coffee in a room', note: 'Each dot is one possible value. The dashed line is the forecast. The room has 10.', color: C.hot, x: [-2, 26, 'value of the margin', [0, 5, 10, 15, 20, 25]], sliders: [['t', 'Months from now', 0, 24, .1, 1, f(1)], ['p', 'Memory φ', 0, 1, .05, .8, f(2)]], buttons: [['Let time run', (s, show, go) => { s.t.value = 0; show(); go({ t: 24 }, 4000); }]],
        dist: v => { const q = v.p ** (2 * v.t); return { m: 10 + 10 * v.p ** v.t, s: v.t < .05 ? .01 : 2 * (v.p > .999 ? sq(v.t) : sq((1 - q) / (1 - v.p * v.p))) }; },
        out: v => `<span>Forecast: <b>${f(1)(10 + 10 * v.p ** v.t)}</b></span><span>Uncertainty: <b>${f(1)(v.t < .05 ? 0 : 2 * (v.p > .999 ? sq(v.t) : sq((1 - v.p ** (2 * v.t)) / (1 - v.p * v.p))))}</b></span><span>${v.p > .999 ? 'A thermos flask: nothing returns, the uncertainty grows for ever.' : `It never becomes larger than ${f(1)(2 / sq(1 - v.p * v.p))}.`}</span>` }), tsAr: root => KT.tools.curves(root, 'How a deviation fades', 'Forecast after a value of 20, average 10', { x: [0, 24, 'Months from today'], y: [0, 22, 'Forecast'], zero: false }, [
        ['Average', () => 10, 'The home', 'In the long run every forecast ends here.'],
        ['Memory 0.8', t => 10 + 10 * .8 ** t, 'Our series', 'Half of the deviation is gone after about three months.'],
        ['Memory 0.95', t => 10 + 10 * .95 ** t, 'A long memory', 'After two years almost a third of the deviation is still there. Such series are hard to distinguish from a random walk.'],
        ['Memory 0.3', t => 10 + 10 * .3 ** t, 'A short memory', 'After two months hardly anything is left.']]) }
    },
    nonstat: {
      before: R`- Stationary series and the memory coefficient: [the lesson on stationary series](@ts:stationary).
- What a **regression** does: it finds the straight line that fits best.`,
      ask: R`Two shares, both of electricity companies. For years the first cost about **twice** as much as the second. Today the first costs 52 and the second 24, so 52 instead of 48. A trader wants to sell the first and buy the second. A statistician warns: **"Both prices wander at random. You cannot forecast either of them."**

Can both be right?`,
      like: R`A walker leaves the pub at night and has had too much to drink. Each step goes somewhere, and nobody can say where the walker will be in an hour. This is a **random walk**. The best answer to "where will you find the walker?" is: *where you last saw them*, and the longer ago that was, the larger the area you have to search.

A dog without a lead wanders in the same way, after one smell and then another. A second random walk.

But this dog **belongs** to the walker and is on a **lead**. Whenever the distance grows, the lead pulls. Where the two will be in an hour is as unknown as before. But if you find the walker, you know that the dog is not far away.

<viz tsDog>

Do this: watch the largest distance, then take the lead off. Each of the two walks as before, but nothing holds them together any more.`,
      steps: R`### Step 1. A price without a home
Take one share alone. Tomorrow's price is today's price plus a surprise. Its memory coefficient is **1**.
%% What a memory of exactly 1 does
x_1=x_0+\varepsilon_1 || Tomorrow: today plus a surprise.
x_{100}=x_0+\varepsilon_1+\dots+\varepsilon_{100} || After 100 days *all* surprises are still in it. Nothing has faded.
\text{best forecast}=x_0 || The average of all surprises is zero.
\text{uncertainty}=\sigma\sqrt{100}=10\,\sigma || It grows with the root of time and never stops.
%%
This is a **random walk**. The statistician is right: a single price cannot be forecast.

### Step 2. The other kind of growth
Compare the output of a factory that grows by 2 every year along a line and fluctuates around it. Here a bad year is made up for: the *line* pulls it back. This is a **deterministic trend**. The two pictures look alike, but they mean opposite things. After a bad year the factory returns to its old line. The random walk goes on from its new level for ever.

### Step 3. Which one is it? A test
Look at the changes: does the series tend to fall when it is high and rise when it is low?
%% The Dickey–Fuller test
\Delta x_t=\alpha+\gamma\,x_{t-1}+\varepsilon_t || Explain the change by the previous level.
\gamma=0 || Level does not matter, nothing pulls back: random walk ("unit root").
\gamma<0 || High values are followed by falls: there is a home.
t=\frac{\hat\gamma}{\text{standard error}}<-2.86 || Only below this value do we reject the random walk. The usual limit of −1.96 is not valid here.
%%

### Step 4. The trap: two random walks
Let the computer draw two random walks that have nothing to do with each other, and calculate a regression. In most cases it reports a "highly significant relationship". Both wander, and so they often move in the same direction for a while by chance. This **spurious regression** has filled whole books with nonsense. Rule: with random walks use *changes* instead of levels.

### Step 5. The exception that saves the trader
Each of the two shares wanders. But look at the **difference** "first minus two times second". Does it wander too? If both companies depend on the same electricity price, it does not. It returns to zero again and again. Such series are called **cointegrated**: like a drunk and a dog on a lead, both without a goal, but never far apart.
%% The trader's calculation
52-2\cdot24=4 || Distance from the normal relation today.
0.2 || From the past: on average a fifth of the distance disappears each day.
4\to3.2\to2.56\to2.05 || Expected distances over the next days. This is **error correction**.
%%
<viz tsLead>

So both are right. Neither price can be forecast, but their *distance* can.`,
      map: R`| At night on the street | In the statistics | The trader's example |
|---|---|---|
| The walker | a random walk $w_t$ | two times the second share: 48 |
| The dog | a second random walk $d_t$ | the first share: 52 |
| The lead | cointegration | both sell electricity |
| Metres between them | the distance $d_t-w_t$ | $52-48=4$ |
| Pull of the lead | speed of correction | a fifth of the distance a day |
| The dog without a lead | spurious regression | two unrelated prices |

%% The error correction in the language of the street
\Delta d_t=-0.2\,(d_{t-1}-w_{t-1})+\varepsilon_t || The next step of the dog: a fifth of the distance back, plus whatever it smells.
4\cdot0.8=3.2 || After one step 80% of the distance is left on average.
4\cdot0.8^5=1.31 || After five steps. The surprises come on top, but on average they cancel.
%%
**How large is the area to search?** For the walker alone it is $\sigma\sqrt{100}=10\,\sigma$ after 100 steps, and it goes on growing. For the distance it stays at about 1.7 typical steps for ever, however long you wait.

**Two strangers in the same street.** Two walkers who have never met may both drift to the right for half an hour. Whoever watches them for this half hour thinks that they belong together. This is the spurious regression of step 4. The test for it: look at the *distance*. If it wanders as well, there is no lead.

**Correlation is not the lead.** Two strangers in the same wind take similar steps: their *steps* are correlated. But every small difference stays for ever, and after a night they are miles apart. The lead does not make the steps alike. It makes sure that differences do not remain.

**A leaf on the water.** Drop a leaf into a pond with a drain in the middle. The wind pushes it about, but the current always draws it back towards the middle. This is a series with a memory below 1. Now close the drain. The water stands still, only the wind is left, and the leaf ends up somewhere. This is the **unit root**, a memory of exactly 1. And with a memory above 1 the current runs *outwards*: the further away the leaf is, the faster it goes. You see from this why the test is so difficult: with a very weak current you must watch the leaf for a long time before you can say that there is one. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/29129), where Winnie-the-Pooh throws fir cones into the river.)

> Where the picture stops being true: a real lead has a fixed length and jerks only at its end. This one is like rubber: it always pulls, and harder at a greater distance. And a lead can break: a merger, a new law, and the distance never returns.

Idea from: Michael P. Murray, *A Drunk and Her Dog*, The American Statistician, 1994; retold [here](https://www.r-bloggers.com/2011/04/introduction-to-cointegration-and-pairs-trading/) and [here](https://economia.uc3m.es/jgonzalo/teaching/EconometriaII/cointegration.HTM).`,
      check: R`?? A regression of two price levels gives an R² of 85%. What do you check first?
- Whether the sample is large enough.
+ Whether the residuals are stationary.
- Whether prices are in the same currency.
= If the residuals wander like a random walk, the relationship is spurious. If they return to zero, the series are cointegrated, and the result is meaningful.
??
?? The test statistic of a Dickey–Fuller test is −2.1. What follows?
- The series is stationary, because −2.1 is below −1.96.
+ A random walk cannot be rejected.
- The series is certainly a random walk.
= The critical value is −2.86. And "not rejected" is no proof: with few data the test often misses a weak pull.
??
?? You have a random walk. How do you make it stationary?
+ Take the changes from one day to the next.
- Subtract a straight line.
- Take the average.
= The change is just the surprise, and this is stationary. Subtracting a line only helps with a deterministic trend.
??`,
      traps: R`What has risen for ten years has a trend that will continue :: A random walk shows such courses by pure chance.
Two series with a high correlation are cointegrated :: Correlation concerns *changes*, cointegration the *distance of the levels*. One can exist without the other.
A lead never breaks :: A merger, a new law, a scandal: then the old distance does not return. This is the main risk of pairs trading.`,
      try: R`Futures price 101.5, spot price 100, and the normal distance (financing) is 1.0. Each day 40% of an error disappears. (a) What is the distance from normal, and what is it expected to be after two days? (b) What would you trade?
++ Solution
1. $101.5-100-1.0=0.5$. After two days: $0.5\cdot0.6^2=0.18$.
2. The futures is too dear compared with the spot price: sell the futures, buy the spot. You need no opinion on the direction of the market.
++`,
      sum: R`1. In a random walk every surprise stays for ever, so the best forecast is today's value and uncertainty grows without end.
2. With a deterministic trend, deviations from the line disappear again.
3. The Dickey–Fuller test asks whether high levels are followed by falls, and it uses its own critical values.
4. Regressions between independent random walks often look significant although there is nothing, so use changes.
5. If a combination of wandering series is stationary, they are cointegrated, and their distance can be forecast.`,
      sym: R`\Delta d_t | Next step of the dog | Where the dog is now minus where it was one step earlier.
d_{t-1} | The dog one step earlier | Its position before this step.
w_{t-1} | The walker one step earlier | The position before this step.
d_t | Position of the dog | In the example the price of the first share.
w_t | Position of the walker | In the example two times the price of the second share.
\varepsilon_t | Surprise εₜ | The unpredictable part of this step.
x_0 | Value today x₀ | The starting value.
x_1 | Value tomorrow | Today's value plus one surprise.
x_{100} | Value after 100 days | Today's value plus all 100 surprises.
\varepsilon_1 | First surprise | The unpredictable change of the first day.
\varepsilon_{100} | Last surprise | The unpredictable change of day 100.
\sigma | Typical surprise σ | The standard deviation of one day's surprise.
\hat\gamma | Estimated pull | The value of γ found in the data.
\gamma | Pull γ | How much of the level disappears per step. Zero means random walk, negative means return.
\alpha | Constant α | Allows for an average level different from zero.
\Delta x_t | Change Δx | Today's value minus yesterday's.`,
      viz: { tsDog: root => KT.scenes.dog(root), tsLead: root => { const g = (() => { let s = 11; const u = () => (s = (s * 16807) % 2147483647) / 2147483647; return () => sq(-2 * Math.log(u())) * Math.cos(6.28318 * u()); })(), b = [24], d = [0]; for (let i = 0; i < 160; i++) { b.push(b[i] + .22 * g()); d.push(d[i] * .8 + .55 * g()); } const B = t => b[Math.min(160, Math.round(t))], A = t => 2 * B(t) + d[Math.min(160, Math.round(t))];
        KT.tools.curves(root, 'A drunk and a dog', 'Simulated prices of 160 days', { x: [0, 160, 'Day'], y: [-5, 65, 'Price'] }, [
          ['Second share', B, 'The first wanderer', 'It goes somewhere, without a goal. Nobody can say where it will be on day 160.'],
          ['First share', A, 'The second wanderer', 'It wanders as well. But look: always in the same direction as the other, only twice as far.'],
          ['First − 2 · second', t => A(t) - 2 * B(t), 'The lead', 'The distance fluctuates around zero and returns again and again. This line can be forecast, the other two cannot.']]); } }
    },
    garch: {
      before: R`- **Return**: the change in price in percent. **Volatility**: the standard deviation of returns.
- **Variance**: volatility squared. Variances can be added and averaged, volatilities cannot.`,
      ask: R`A share has moved by about **1%** a day for months. Yesterday it fell by **4%**. **How large is the risk today?** Three methods give three answers: 1.03%, 1.38% and 1.48%. Which one do you believe, and what will it be in a month?`,
      like: R`Throw a stone into a calm **pond**. The water does not become smooth again at once. The waves go on, and only slowly do they die down. If a second stone falls in before that, the waves add up. And even on a windless day the pond is never smooth like glass: there is always a small ripple.

Volatility is such a pond. This explains the three numbers of the GARCH model in a single picture:

- the **ripple** that never disappears: $\omega$,
- how high a wave **the stone** makes: $\alpha$,
- how much of **yesterday's waves** is still there today: $\beta$.

Throw a stone (a daily return) and then let the days pass:

<viz tsPond>`,
      steps: R`### Step 1. The slow answer: a simple average
Take the average of the last 250 squared returns. 249 of them are about 1, one is 16.
$$\sqrt{\frac{249\cdot1+16}{250}}=1.03\%$$
Yesterday's crash hardly counts. And it will count exactly as much in 249 days as today, and then vanish overnight. But experience says that after a stormy day another stormy day is likely. This is **volatility clustering**.

### Step 2. A better idea: correct the old estimate a little
%% EWMA
1.00 || Old estimate of the variance (1% squared).
16.00 || Yesterday's squared return (4% squared).
0.94\cdot1.00+0.06\cdot16.00=1.90 || New estimate: 94% old, 6% news.
\sqrt{1.90}=1.38\% || Back to volatility.
\sigma_n^2=\lambda\,\sigma_{n-1}^2+(1-\lambda)\,u_{n-1}^2 || The rule in letters. It is called EWMA, exponentially weighted moving average.
%%
One number has to be kept, the last estimate. Everything older is contained in it, with weights that fade by 6% a day.

### Step 3. Its weakness
What does EWMA say about the volatility in a month? Again 1.38%, and in a year too. It has no home. But we know that storms pass.

### Step 4. Add a home: GARCH
%% GARCH(1,1)
0.02+0.08\cdot16.00+0.90\cdot1.00=2.20 || A small base, 8% of yesterday's news, 90% of the old estimate.
\sqrt{2.20}=1.48\% || Today's volatility.
\frac{0.02}{1-0.08-0.90}=1.00 || The home: the variance at which the rule no longer changes anything. So 1% volatility.
\sigma_n^2=\omega+\alpha\,u_{n-1}^2+\beta\,\sigma_{n-1}^2 || In letters: base, reaction, memory.
%%

### Step 5. The forecast for a month
The distance from home fades by the factor $\alpha+\beta=0.98$ a day.
%% From today into the future
2.20-1.00=1.20 || Distance of today's variance from home.
1.00+0.98^{21}\cdot1.20=1.79 || Expected variance in 21 trading days: 65% of the distance is left.
\sqrt{1.79}=1.34\% || Expected daily volatility in a month.
\frac{\ln0.5}{\ln0.98}=34 || Half of the excitement is gone after 34 days.
%%
<viz tsVol>

### Step 6. A by-product: why there are so many extreme days
Each day by itself may follow a bell curve. But the width of the bell changes: narrow in quiet weeks, wide in stormy ones. If you put all days into one picture, you see a high peak and thick ends. The **fat tails** of financial data are to a large part nothing but a mixture of calm and storm.`,
      map: R`| The pond | GARCH | Our number |
|---|---|---|
| Stone | yesterday's squared return $u_{n-1}^2$ | 16 |
| Height of its wave | $\alpha\cdot16$ | 1.28 |
| Yesterday's waves that are still there | $\beta\,\sigma_{n-1}^2$ | 0.90 |
| Ripple | $\omega$ | 0.02 |
| The pond on an ordinary day | long-run variance | 1.00 |
| Waves of the stone halved | half-life | 34 days |

%% Read the formula like the pond
\sigma_n^2=\omega+\alpha\,u_{n-1}^2+\beta\,\sigma_{n-1}^2 || Waves today = ripple + new stone + what is left of yesterday.
0.02+1.28+0.90=2.20 || Our pond after the crash.
%%
**Three observers at the pond.** The first notes the average of the last 250 days: the stone hardly shows in it, 1.03%. The second (EWMA) sees the waves but believes that they stay for ever, 1.38%, because the pond of EWMA has no ripple to which it returns. The third (GARCH) sees the waves *and* knows the pond: 1.48%, and calmer in a month.

**Aftershocks.** People who study earthquakes know the same thing: a large quake is followed by smaller ones, and they become rarer from day to day. Nobody can say *when* the next large one will come. But whoever has just felt one is right to stand in the doorway for some time.

> Where the picture stops being true: for the pond it does not matter from which side the stone comes. For shares it does: a fall of 4% makes higher waves than a rise of 4%. For this there are models with an extra term.`,
      check: R`?? In a GARCH model α is raised and β lowered, their sum stays the same. How does the estimate behave?
+ More nervously: it jumps up after news and falls faster afterwards.
- More calmly.
- The home level changes.
= α is the reaction to yesterday, β the memory. The sum decides only how fast it returns home, not how strongly it jumps.
??
?? Yesterday's return was +4% instead of −4%. What does the simple GARCH(1,1) say?
- A lower volatility.
+ The same volatility.
- A higher volatility.
= The return is squared. In reality share volatility rises more after falls. Extended models such as GJR or EGARCH take this into account.
??
?? α + β = 1.02. What does this mean?
- A very precise model.
+ The variance has no home and would grow without limit. The model is not usable for forecasts.
- Volatility is constant.
= The distance would grow by 2% each day instead of shrinking.
??`,
      traps: R`Take the average of the volatilities :: Take the average of the *variances* and then the root.
GARCH forecasts prices :: It says nothing about the direction, only about the size of the movements.
Volatility for a month is daily volatility times the root of 21 :: Only if volatility stays the same. After a storm this rule overstates the risk, in a calm period it understates it.`,
      try: R`Old volatility 2%, yesterday's return 1%. Parameters $\omega=0.05$, $\alpha=0.10$, $\beta=0.85$ (in percent squared). (a) EWMA with 0.94? (b) GARCH? (c) What is the home volatility?
++ Solution
1. $0.94\cdot4+0.06\cdot1=3.82$, so 1.95%.
2. $0.05+0.10\cdot1+0.85\cdot4=3.55$, so 1.88%.
3. $0.05/(1-0.95)=1.00$, so 1%. GARCH falls faster, because it knows that 2% is above home.
++`,
      sum: R`1. Direction cannot be forecast, but the size of movements can, because calm and stormy days come in clusters.
2. A simple average reacts too slowly, and old shocks disappear from it suddenly.
3. EWMA mixes the old estimate with yesterday's squared return, but has no long-run level.
4. GARCH adds this level: after a shock the variance returns home by the factor α + β each day.
5. Changing volatility explains a large part of the fat tails of financial returns.`,
      sym: R`u_{n-1} | Yesterday's return u | In percent. Its square measures how stormy the day was.
\sigma_{n-1} | Previous estimate | The volatility estimated a day before.
\sigma_n | Today's estimate | The volatility for today.
\lambda | Memory λ | Weight of the old estimate in EWMA, usually 0.94 for daily data.
\omega | Base ω | A small constant that gives the variance a home level.
\alpha | Reaction α | How strongly yesterday's news counts.
\beta | Memory β | How much of the old estimate is kept.`,
      viz: { tsPond: root => Z.bars(root, { title: 'A stone in the pond', note: 'Before the stone the daily volatility was 1%. Then come quiet days of 1%.', max: 3.2, sliders: [['u', 'The stone: return of one day', 0, 8, .5, 4, v => f(1)(v) + '%'], ['d', 'Days afterwards', 1, 120, 1, 1, f(0)]],
        rows: v => { const n = v.d - 1, u = v.u * v.u, a = v.d <= 250 ? (249 + u) / 250 : 1, e = 1 + .94 ** n * .06 * (u - 1), g = 1 + .98 ** n * .08 * (u - 1); return [['Average of 250 days', sq(a), f(2)(sq(a)) + '%', C.soft], ['EWMA, after quiet days', sq(e), f(2)(sq(e)) + '%', C.water], ['GARCH forecast for this day', sq(g), f(2)(sq(g)) + '%', C.hot]]; },
        out: v => `<span>${v.d < 2 ? 'The day after: the waves are at their highest.' : v.d < 60 ? 'The waves are dying down.' : 'Only the ripple is left. The simple average still remembers the stone as clearly as on the first day.'}</span>` }), tsVol: root => KT.tools.curves(root, 'After the storm', 'Forecast of daily volatility after a fall of 4%', { x: [0, 150, 'Trading days from today'], y: [.8, 1.7, 'Volatility per day, %'], zero: false, fy: v => v.toFixed(1) }, [
        ['Average of 250 days', () => 1.03, 'The simple average', 'It has hardly noticed the storm and stays at 1.03%.'],
        ['EWMA', () => 1.38, 'EWMA', 'It reacts at once, but believes that today’s level will last for ever.'],
        ['GARCH, reaction 0.08', t => sq(1 + 1.2 * .98 ** t), 'GARCH', 'It reacts and then returns home. After 34 days half of the excess variance is gone.'],
        ['GARCH, faster return', t => sq(1 + 1.2 * .94 ** t), 'With a shorter memory', 'If α + β were 0.94, half would be gone after 11 days. Estimating this sum is the most important part of the work.']]) }
    },
  });
})();
