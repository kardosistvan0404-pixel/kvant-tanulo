/* Vezetett leckék a kamatlábmodellek moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, sq = Math.sqrt;
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('tsm', {
    trees: {
      before: R`- How an option is copied with a share and a loan: [binomial trees](@options:binomial).
- A **zero-coupon bond** pays 100 at the end and nothing before.`,
      ask: R`The one-year interest rate is 4% today. In a year it will be either **5%** or **3%**. A two-year zero-coupon bond costs **92.30** today. **What is the right to buy this bond in a year for 96 worth?**

Economists tell you that both cases are equally likely. You will see that calculating with 50% gives a wrong price.`,
      like: R`You want to weigh a letter, but you do not trust your **scales**. What do you do? You put something on them whose weight you *know*, a packet of butter with 250 grams. If the scales show 260, you turn the little screw until they show 250. Only then do you put on the letter.

That is exactly what traders do with a tree of interest rates. The butter is the two-year bond: everybody knows that it costs 92.30. The screw is the probability $q$. The letter is the option, whose price nobody knows yet.

With the screw at 50% the scales say that the butter weighs 92.46. So something is wrong, however reasonable 50% may sound. Turn the screw:

<viz tsmButter>`,
      steps: R`### Step 1. What will the bond be worth in a year?
Then it has one year left and pays 100.
%% Two values
\frac{100}{1.05}=95.24 || If rates rise, 100 in a year are worth less.
\frac{100}{1.03}=97.09 || If rates fall, they are worth more.
95.24\to0,\qquad 97.09\to1.09 || The right to buy at 96: useless in the first case, worth 1.09 in the second.
%%

### Step 2. Try 50 to 50
Average value of the *bond* in a year: 96.16. Discounted with 4%: $96.16/1.04=92.46$. But the bond costs **92.30** in the market. So with 50% not even the simple bond comes out right. Investors dislike the case of rising rates and pay a little less. Whoever prices the option with 50% prices it in a world in which the bond is wrong.

### Step 3. Copy the option
Buy a piece $x$ of the two-year bond and borrow money.
%% The basket
x=\frac{1.09-0}{97.09-95.24}=0.588 || The option differs by 1.09 between the cases, the bond by 1.85. So 0.588 of a bond moves like the option.
0.588\cdot95.24=56.00 || In the bad case the basket must be worth zero, so you owe 56.00 in a year.
\frac{56.00}{1.04}=53.85 || This much you can borrow today.
0.588\cdot92.30-53.85=0.43 || What you pay yourself. The option costs the same.
%%

### Step 4. The shortcut: probabilities that fit the market
Which probability $q$ of rising rates makes the **bond** come out right?
%% Risk-neutral probability
q\cdot95.24+(1-q)\cdot97.09=92.30\cdot1.04=95.99 || On average the bond must earn exactly 4%.
q=0.592 || Solve for q. The market behaves as if the bad case had 59%, not 50%.
\frac{0.592\cdot0+0.408\cdot1.09}{1.04}=0.43 || The option with this probability. The same 0.43 as with the basket.
%%
The 59% is no forecast. It contains the opinion *and* the dislike of rising rates in one number. This number can be read from a bond that has a price, and used for everything else.

### Step 5. From here to real trees
A real tree has many steps, and at **each point another interest rate** for discounting. That is the difference to a share tree, where the rate is fixed.
<viz tsmTree>
Two more words you now understand at once. **Calibration**: choose the rates in the tree so that all simple bonds of today come out right. **Option-adjusted spread**: the constant surcharge on all rates in the tree with which the calculated price of a bond with rights equals its market price.`,
      map: R`| At the scales | In the tree | Our number |
|---|---|---|
| Packet of butter, weight known | price of the two-year bond | 92.30 |
| The screw | risk-neutral probability $q$ | 0.592 |
| Turning until the butter is right | calibration | from 0.50 to 0.592 |
| The letter | the option | 0.43 |

%% Why the screw is not a forecast
\frac{0.5\cdot95.24+0.5\cdot97.09}{1.04}=92.46 || Screw at 50%: the butter is 0.16 too heavy.
\frac{0.592\cdot95.24+0.408\cdot97.09}{1.04}=92.30 || Screw at 59.2%: the butter is right.
%%
Nobody would say: "The screw stands at 59.2, so I *believe* in 59.2." It stands where the scales are right. In the same way $q$ is a setting, and it contains both what people expect and what they are afraid of.

**A real tree has many screws.** For each known bond there is one packet of butter, and for each year one screw. When all the packets come out right, one weighs the complicated letters. And if a *dear* letter still shows a difference, one writes it down as the option-adjusted spread.

> Where the picture stops being true: scales that are right for butter are right for letters too. A model can price all simple bonds exactly and still be wrong for an option, if it gets the *fluctuation* wrong. For this one needs other packets of butter: traded options.`,
      check: R`?? A colleague is certain that rates will fall and says: "For me the option is worth more." Is the colleague right?
- Yes, the price depends on the forecast.
+ No. It can be copied for 0.43, whoever is right about rates.
= With this conviction one may buy the option or the bond. But nobody pays more than the copy costs.
??
?? Why is Black–Scholes not suitable for an option on a bond?
- Bonds have no volatility.
+ It assumes a constant rate and constant volatility, but here the rate itself fluctuates and the bond moves towards 100.
- Bonds cannot be sold short.
= Close to maturity the bond price can hardly fluctuate any more. And discounting with a constant rate contradicts the reason why the option exists.
??
?? The two-year bond costs 92.46 instead of 92.30. What is the risk-neutral probability?
+ 50%
- 59%
- 41%
= Then the bond comes out right with the average of 50 to 50, and the market asks for no reward for risk.
??`,
      traps: R`Risk-neutral probabilities assume that investors do not care about risk :: They do care, and precisely this dislike has moved the number from 50% to 59%.
The tree tells where rates will go :: It only makes sure that all prices fit together.
Discount everything with today's rate :: At each point use the rate of that point. This is what makes the tree an interest rate tree.`,
      try: R`Use the same tree (4%; then 5% or 3%; $q=0.592$). What is a two-year bond worth that pays 100 at the end and may be **returned** by its owner in a year for 96?
++ Solution
1. Rates at 5%: the bond is worth 95.24, returning it brings 96. The owner returns it: 96.
2. Rates at 3%: 97.09 is more than 96. The owner keeps it.
3. Today: $(0.592\cdot96+0.408\cdot97.09)/1.04=92.73$.
4. The right is worth $92.73-92.30=0.43$. It is a put, and here by chance it costs as much as the call.
++`,
      sum: R`1. A claim on interest rates can be copied with simple bonds and loans, and it costs what the copy costs.
2. Real probabilities do not give the market prices of bonds, because investors want a reward for risk.
3. Risk-neutral probabilities are chosen so that simple bonds come out right, and then they are used for everything else.
4. In an interest rate tree each point has its own discount rate, and the tree must fit today's whole curve.
5. Bonds with rights are valued from back to front, and at each point the holder of the right takes what is better.`,
      sym: R`q | Risk-neutral probability q | The probability of rising rates with which the simple bond has its market price. Here 0.592.
x | Piece of the bond x | How much of the two-year bond the basket contains.`,
      viz: { tsmButter: root => Z.scale(root, { title: 'Set the scales with a known weight', note: 'Left: what the bond costs in the market. Right: what the tree says. Turn the screw q until they agree.', names: ['Market price', 'Price in the tree'], max: 92.6, sens: .6, eps: .006, sliders: [['q', 'Probability of rising rates', .2, 1, .001, .5, f(3)]], buttons: [['Calibrate', (s, show, go) => go({ q: .592 }, 900)]],
        left: () => [['bond', 92.30, C.water]], right: v => [['bond', (v.q * 95.238 + (1 - v.q) * 97.087) / 1.04, C.hot]],
        out: v => { const p = (v.q * 95.238 + (1 - v.q) * 97.087) / 1.04, d = p - 92.3; return `<span>${Math.abs(d) < .006 ? `<b style="color:${C.ok}">The scales are right.</b>` : `The tree is wrong by <b>${sg(2)(d)}</b>.`}</span><span>The option with this screw: <b>${f(2)((1 - v.q) * 1.087 / 1.04)}</b>${Math.abs(d) < .006 ? '' : ', which you cannot trust yet'}</span>`; } }), tsmTree: root => KT.tools.walk(root, 'A three-year bond with a call right, from back to front', 'Coupon 4, may be redeemed at 100 by the issuer; probability 0.5 each, for simplicity', [
        ['The last step', 'In year 2 the rate is 6%, 4% or 2.5%. The bond pays 104 a year later. Discount with the rate of each point.', 'Year 2: 104/1.06, 104/1.04, 104/1.025', '98.11 / 100 / 101.46', 100],
        ['The issuer looks', 'At 101.46 the issuer redeems the bond at 100, because new money is cheaper. So write 100.', 'Year 2 after the right', '98.11 / 100 / 100', 98],
        ['One year back', 'At 5%: ((98.11 + 100)/2 + 4)/1.05 = 98.15. At 3%: (100 + 4)/1.03 = 100.97, again redeemed at 100.', 'Year 1, rates 5% and 3%', '98.15 / 100', 96],
        ['Today', 'At 4%: ((98.15 + 100)/2 + 4)/1.04.', 'Today, rate 4%', '99.11', 95],
        ['Without the right', 'If the issuer had no right, the same calculation would give 99.92. The difference of 0.81 is the price of the right, paid by the buyer through a lower price.', 'The right of the issuer', '0.81', 4]]) }
    },
    models: {
      before: R`- What an interest rate tree is for: [arbitrage pricing with trees](@tsm:trees).
- **Volatility**: the typical size of the random movement in a year.`,
      ask: R`The short-term rate is **2%** today. Over decades it has been around **5%**. In one year it typically moves by 1 percentage point at random. **Where will it be in ten years, and how certain are you?**

Every term structure model is an answer to this question. They differ in only three ingredients.`,
      like: R`Tie a swarm of bees to a post with **rubber bands**. The post stands at 5%, but somebody has pulled the whole swarm to 2% and now lets go.

Two things happen at once. The rubber pulls the swarm *back to the post*, fast at first, then more and more slowly. And every single bee buzzes about *at random*, so the swarm becomes wider. But not wider and wider for ever: a bee that flies far away is pulled back all the more strongly.

Without rubber bands ($k=0$) the swarm stays around 2% and spreads for ever. Let time run, and then change the strength of the rubber:

<viz tsmBees>`,
      steps: R`### Step 1. Ingredient one: chance alone
Suppose the rate only wanders at random, by 1 point a year. After ten years the best guess is still 2%. The uncertainty grows with the root of time: $1\cdot\sqrt{10}=3.2$ points. After 30 years it is 5.5 points. So minus 4% or plus 13% would be quite normal. This is the simplest model, and in the long run its answer is hardly credible.

### Step 2. Ingredient two: a pull towards home
In reality central banks raise low rates in good times and lower high ones in bad times. Let the rate cover **20% of its distance** from 5% each year.
%% The expected path
5-2=3 || Distance from home today.
2+0.2\cdot3=2.6 || After one year a fifth of the distance has been covered.
2.6+0.2\cdot2.4=3.08 || In the second year a fifth of the rest.
dr=k(\theta-r)\,dt+\sigma\,dw || The same for tiny steps: pull with speed k towards θ, plus a random push of size σ. This is the Vasicek model.
\frac{\ln 2}{k}=\frac{0.693}{0.2}=3.5 || After three and a half years half of the distance is gone: the **half-life**.
%%

### Step 3. What the pull does to uncertainty
Random pushes are also pulled back. So uncertainty does not grow without end but stops at about $\sigma/\sqrt{2k}=1.6$ points.

<viz tsmFan>

### Step 4. What it means for bonds
A surprise raises the short rate by 1 point today. How much does the ten-year rate rise? The shock fades: after ten years only $e^{-2}=14\%$ of it is left. On average over ten years 43% remain. So the **ten-year rate rises by only 0.43 points**. Without a pull it would be a full point. This is what we observe: long rates move less than short ones.

### Step 5. Ingredient three: does the size of the push depend on the level?
| Model | Push | Consequence |
|---|---|---|
| Vasicek, Ho–Lee | always the same | rates can become negative |
| Cox–Ingersoll–Ross | proportional to the root of the rate | small moves near zero, no negative rates |
| Lognormal | proportional to the rate | also no negative rates, large moves at high rates |

### Step 6. And today's curve?
A model with constant numbers for $k$, $\theta$ and $\sigma$ gives *some* curve, not exactly today's. Whoever wants to judge which bond is dear accepts this (**equilibrium model**). Whoever prices options needs the bonds to come out exactly right, and lets the drift change over time until they do (**arbitrage-free model**). The question is never which model is true, but which error does not matter for your purpose.`,
      map: R`| With the bees | In the Vasicek model | Our number |
|---|---|---|
| The post | long-run level $\theta$ | 5% |
| Where the swarm is let go | today's rate $r$ | 2% |
| Strength of the rubber | speed $k$ | 0.2 a year |
| Buzzing of one bee | $\sigma\,dw$ | 1 point a year |
| Time until half the way is done | half-life | 3.5 years |
| Final width of the swarm | $\sigma/\sqrt{2k}$ | 1.6 points |

%% The formula is the rubber band
k(\theta-r) || The pull: the further from the post, the stronger. At the post it is zero.
0.2\cdot(5-2)=0.6 || Today the swarm is pulled by 0.6 points a year.
+\ \sigma\,dw || And the buzzing, which has no direction.
%%
**Why do long rates move less than short ones?** Somebody claps, and the whole swarm jumps up by one point. In a year most of this is still there. In ten years the rubber has pulled almost everything back. A ten-year rate is the *average height of the swarm over ten years*, so it feels only 0.43 of the jump.

**The three models are three kinds of bees.** With Vasicek they buzz equally everywhere, even below the ground: negative rates. With Cox, Ingersoll and Ross they become tired near the ground and do not pass it.

> Where the picture stops being true: the post does not move, and the rubber never wears out. In reality the central bank moves the post: around 2020 it stood near zero for years.`,
      check: R`?? With the pull, the short rate jumps from 5% to 7%. What does the model expect after 3.5 years?
- 7%
+ 6%
- 5%
= After one half-life half of the distance to 5% is gone.
??
?? A model without a pull is used for options on a 30-year bond. What is the typical error?
- Volatility of long rates too small.
+ Volatility of long rates too large.
= Without a pull every shock lasts for ever and moves the whole curve. In reality long rates move less than short ones.
??
?? A trader hedges options with bonds. Why must the model fit today's bond prices exactly?
+ Otherwise the calculated option price contains an error in the very bonds used for hedging.
- Because supervisors require it.
- Because then the forecast is better.
= The option is valued relative to the bonds. If the bonds are wrong in the model, the option is wrong too.
??`,
      traps: R`A low rate must rise soon, because it is below its average :: The pull is slow and the random pushes are large. With a half-life of 3.5 years it can take many years.
Negative rates are a mistake of the model :: Before 2010 people thought so. Then rates in Europe, Japan and Switzerland were negative for years.
More factors are always better :: They fit the past better, but have more numbers that must be estimated. For a single short option one factor can be enough.`,
      try: R`Rate today 6%, home 4%, pull 25% of the distance per year. (a) Expected rate after one and after two years? (b) Half-life in the continuous model with $k=0.25$? (c) Does the curve of expected rates rise or fall?
++ Solution
1. $6-0.25\cdot2=5.5\%$. Then $5.5-0.25\cdot1.5=5.125\%$.
2. $\ln2/0.25=2.8$ years.
3. It falls. When the short rate is above its home, the curve slopes downwards.
++`,
      sum: R`1. Term structure models describe the short rate with three ingredients: drift, pull towards a home level, and random pushes.
2. Without a pull uncertainty grows without end, and with a pull it stops at a certain width.
3. The pull explains why long rates react less to surprises than short ones.
4. Models differ in whether the push depends on the level of the rate, and so in whether negative rates are possible.
5. Equilibrium models judge the curve, arbitrage-free models take it as given and price options from it.`,
      sym: R`k | Speed of the pull k | Which part of the distance from home is covered per year. Here 0.2.
\theta | Home level θ | The rate to which the short rate is pulled back. Here 5%.
\sigma | Size of the push σ | Typical random movement of the rate in a year. Here 1 percentage point.
dr | Change of the rate | By how much the short rate moves in the next instant.
dw | Random push dw | A normal random number with average zero.
dt | A tiny piece of time | So short that the rate hardly changes within it.`,
      viz: { tsmBees: root => { const s = v => v.k < .005 ? sq(v.t) : sq((1 - E(-2 * v.k * v.t)) / (2 * v.k)); Z.cloud(root, { title: 'A swarm on rubber bands', note: 'Each dot is one possible interest rate. Dashed line: middle of the swarm. The post stands at 5%.', side: 'left', color: C.hot, x: [-7, 13, 'interest rate, %', [-5, 0, 5, 10]], sliders: [['t', 'Years', 0, 30, .1, 1, f(1)], ['k', 'Rubber (speed k)', 0, 1, .05, .2, f(2)]], buttons: [['Let go', (S, show, go) => { S.t.value = 0; show(); go({ t: 15 }, 4000); }]],
        dist: v => ({ m: 5 - 3 * E(-v.k * v.t), s: s(v) }), out: v => `<span>Middle of the swarm: <b>${f(2)(5 - 3 * E(-v.k * v.t))}%</b></span><span>Width: <b>${f(2)(s(v))}</b> points</span><span>${v.k < .005 ? 'Without rubber the width grows for ever.' : `It never gets wider than ${f(2)(1 / sq(2 * v.k))}.`}</span>` }); }, tsmFan: root => KT.tools.curves(root, 'Where will the rate be?', 'Expected path and the band that contains about two thirds of all cases', { x: [0, 30, 'Years from today'], y: [-4, 10, 'Short-term rate, %'] }, [
        ['Without pull: upper edge', t => 2 + sq(t), 'Only chance, upper edge', 'The band widens for ever. After 30 years its upper edge is at 7.5%.'],
        ['Without pull: lower edge', t => 2 - sq(t), 'Only chance, lower edge', 'And the lower edge is at −3.5%. The model does not know that rates usually return.'],
        ['With pull: expected path', t => 5 - 3 * E(-.2 * t), 'The pull', 'The expected rate moves towards 5%, quickly at first and then more and more slowly.'],
        ['With pull: upper edge', t => 5 - 3 * E(-.2 * t) + sq((1 - E(-.4 * t)) / .4), 'The new band, upper edge', 'It hardly widens after ten years.'],
        ['With pull: lower edge', t => 5 - 3 * E(-.2 * t) - sq((1 - E(-.4 * t)) / .4), 'The new band, lower edge', 'In 30 years the model expects between 3.4% and 6.6%. This agrees much better with what we see in history.']]) }
    },
    shape: {
      before: R`- **Spot rate**: the yearly rate for money that is lent today for a certain number of years.
- Present value: divide by one plus the interest, once for each year.`,
      ask: R`The one-year rate is **3%**. The two-year rate is **4.23%** a year. A newspaper writes: "The market expects rising interest rates." **How much of the 4.23% is expectation, and what is the rest?**`,
      like: R`A **thermometer hangs in the sun** and shows 32 degrees. Is it 32 degrees warm? No. The thermometer shows the air *plus* the sun on the glass, *minus* a little wind. Whoever wants to know the air must take the other things off.

The yield curve is a thermometer that hangs in the sun. It shows 4.23%, and the newspaper writes "the market expects rising rates". But in the 4.23 there are four things at once:

- the **air of today**: the rate of 3%,
- the **air of tomorrow**: the expected change,
- the **sun**: the premium that investors want for their fear,
- a little **wind** that cools: convexity.

Mix the four yourself. Then try to reach 4.23 *without* any expected change.

<viz tsmTherm>`,
      steps: R`### Step 1. Expectation alone
Suppose everyone expects the one-year rate to be 5% in a year. Then two years bring the same as one year at 3% and then one at 5%.
%% The two-year rate from expectation
1.03\cdot1.05=1.0815 || What 1 grows to in two years.
\sqrt{1.0815}-1=4.00\% || The yearly rate that gives the same.
%%
Expectation explains 4.00%. If rates were expected to stay at 3%, it would be 3%.

### Step 2. Uncertainty: the gift of curvature
Nobody knows that it will be 5%. Perhaps it will be 7% or 3%, each with 50%. The average is still 5%. But look at the value of a bond that pays 1 in a year:
%% The average price is not the price at the average rate
\frac12\left(\frac1{1.07}+\frac1{1.03}\right)=0.95273 || Average of the two prices.
\frac1{1.05}=0.95238 || Price at the average rate. It is a little lower.
\frac{0.95273}{1.03}=0.92498\ \Rightarrow\ 3.98\% || So the two-year bond is worth a little more, and its yield is a little lower.
%%
The effect is called **convexity**: when rates fall, prices rise more than they fall when rates rise. Here it is only −0.02. But it grows with the square of the maturity, and at 30 years it can be more than a full point.

### Step 3. The price of fear
Whoever buys the two-year bond does not know its price in a year. For this risk investors want extra pay, say 0.5% for the first year.
%% With a risk premium
\frac{0.95273}{1.035}=0.92051 || The bond must earn 3.5% on average instead of 3%, so it must cost less today.
\left(\frac1{0.92051}\right)^{1/2}-1=4.23\% || The yield we see in the market.
%%

### Step 4. The answer
| Force | Contribution to the two-year rate |
|---|---|
| Level today | 3.00 |
| Expected rise | +1.00 |
| Convexity | −0.02 |
| Risk premium | +0.25 |
| **What you see** | **4.23** |

So the newspaper is mostly right here. But a curve of the same shape could also come about without any expected rise, with a premium of 2.5%.

<viz tsmShape>

### Step 5. Use it: rolling down
If nothing changes at all, a two-year bond becomes a one-year bond after a year. It then yields 3% instead of 4.23%, so its price has risen more than by its yield. You earn 5.5% in this year: $0.97087/0.92051=1.0547$. This sounds like a present. But it happens only if rates do *not* rise as expected. You have made a bet against the forward rate.`,
      map: R`| Thermometer | Yield curve | Our number |
|---|---|---|
| What it shows | two-year rate | 4.23% |
| Air today | one-year rate | 3.00 |
| The air will get warmer | expected rise, half of it in the average | +1.00 |
| Sun on the glass | risk premium | +0.25 |
| Wind | convexity | −0.02 |

**Where does the wind come from?** Think of a **seat on a swing**. A bond price reacts to rates along a curve that bends upwards: if rates fall, you win a little more than you lose if they rise by the same amount. So movement in itself is pleasant, in whichever direction. For something pleasant one pays, and paying more means a lower yield. The more the swing moves (higher uncertainty) and the longer the ropes (longer maturity), the more it is worth.

**Rolling down is standing still on a hill.** If the thermometer shows the same tomorrow, your two-year bond has become a one-year bond, and one-year bonds yield less, so they are dearer. You gain only because *nothing happened*. If rates rise as the market expects, the gain is gone.

> Where the picture stops being true: with a thermometer you can move into the shade and check. Nobody has ever seen the pure expectation of the market. The split into four parts comes from a model, and different models give different answers.`,
      check: R`?? The curve is inverted: one year 5%, ten years 4%. What is the most likely reading?
- Long bonds have become riskless.
+ The market expects falling short-term rates.
- Inflation will rise.
= Risk premiums are rarely so negative. A falling curve mostly means expected cuts, as happens before recessions.
??
?? Volatility of rates rises, everything else stays the same. What happens to 30-year yields through convexity?
- They rise.
+ They fall.
= Curvature is worth more when rates fluctuate more. Buyers pay more for it, and a higher price is a lower yield. (The risk premium may rise at the same time and work against it.)
??
?? When does "rolling down the curve" earn more than the one-year rate?
+ If rates rise less than the forward rates say.
- Always, if the curve is rising.
- Only if rates fall.
= The forward rates are the break-even point. If they come true exactly, all bonds earn the same in the next year.
??`,
      traps: R`The forward rate is the expected rate :: It is expected rate plus risk premium minus convexity.
A steep curve is good for buyers of long bonds :: Only if rates rise less than the curve already contains.
Convexity is a detail :: At two years yes. At thirty years it bends the end of the curve down visibly.`,
      try: R`One-year rate 4%. Everyone expects 4% next year as well, without any doubt. The two-year rate is 4.3%. (a) How much of it is risk premium? (b) What does the two-year bond earn in the first year if rates stay at 4%?
++ Solution
1. Expectation explains 4.0%, convexity is zero without uncertainty. So 0.3 points a year are premium.
2. Price today: $1/1.043^2=0.91924$. In a year: $1/1.04=0.96154$. Return: $0.96154/0.91924-1=4.60\%$.
3. The whole premium of two years (0.6) is earned in the first year, because only then does the bond carry risk.
++`,
      sum: R`1. The shape of the curve comes from expectations, convexity and risk premium together.
2. Expectations make the long rate an average of today's and the expected future short rates.
3. Convexity lowers long yields, and the effect grows with the square of the maturity and with volatility.
4. The risk premium usually raises long yields, but it can be negative when long bonds serve as insurance.
5. From the curve alone the three cannot be separated, so a rising curve does not prove expected rises.`,
      viz: { tsmTherm: root => Z.bars(root, { title: 'What is in the reading?', note: 'The one-year rate is 3%. Mix the two-year rate.', signed: true, max: 5, sliders: [['e', 'Expected rate in a year', 1, 8, .1, 5, v => f(1)(v) + '%'], ['u', 'Uncertainty, plus or minus', 0, 6, .5, 2, f(1)], ['p', 'Premium for the first year', 0, 3, .1, .5, f(1)]],
        rows: v => { const y = (m, d, p) => 100 * (1 / sq((1 / (1 + (m + d) / 100) + 1 / (1 + (m - d) / 100)) / 2 / (1 + (3 + p) / 100)) - 1), a = y(v.e, 0, 0), b = y(v.e, v.u, 0), c = y(v.e, v.u, v.p); return [['Air today', 3], ['Expected change', a - 3], ['Wind: convexity', b - a], ['Sun: premium', c - b], ['The thermometer shows', c]].map((r, i) => [r[0], r[1], i ? (i === 4 ? f(2)(r[1]) : sg(2)(r[1])) : '3.00', i === 4 ? C.hot : r[1] < 0 ? C.bad : C.water]); },
        out: v => `<span>${Math.abs(v.e - 3) < .05 ? 'Nobody expects a change, and still the curve is not flat.' : v.e > 3 ? 'Part of the slope is expectation, part is fear.' : 'Rates are expected to fall. A premium can hide this.'}</span>` }), tsmShape: root => { const e = T => 5 - 2 * (1 - E(-.3 * T)) / (.3 * T), c = T => -.0012 * T * T, p = T => 1.3 * (1 - E(-T / 9)); KT.tools.curves(root, 'A curve is built from three forces', 'Yields in percent, invented but typical numbers', { x: [.5, 30, 'Maturity in years'], y: [2.5, 6.5, 'Yield, %'], zero: false, fy: v => v.toFixed(1) }, [
        ['Short rate stays at 3%', () => 3, 'Nothing expected, nothing feared', 'If everyone were sure that the short rate stays at 3%, the curve would be flat.'],
        ['+ expected rise to 5%', e, 'Expectation', 'Long rates are averages of the coming short rates, so the curve approaches 5% slowly.'],
        ['+ risk premium', T => e(T) + p(T), 'The price of fear', 'Investors want more for longer uncertainty. The whole curve rises, and most of all at long maturities.'],
        ['+ convexity', T => e(T) + p(T) + c(T), 'The gift of curvature', 'It lowers the yields, hardly at five years and by a full point at thirty. This is why real curves often bend down at the very end.']]); } }
    },
    hedge: {
      before: R`- **DV01**: by how much a position loses if its yield rises by one basis point (0.01 percentage points).
- **Correlation** and **regression**: how much one thing moves on average when another moves by one.`,
      ask: R`You own **10 million** of a ten-year bond. It loses 8,200 for each basis point by which the ten-year yield rises. You want to be protected, but you can only sell a **five-year** bond, which loses 450 per million and basis point.

**How many millions of the five-year bond do you sell?** Three honest answers are possible, and they are all different.`,
      like: R`**A glass of wine on a tray.** You carry a long tray up a staircase. The wine stands in the middle. Your left hand holds the one end, a colleague holds the other. The wine must not spill.

- You both climb one step: the whole tray rises. This is the **level**.
- You go up, your colleague goes down: the tray **tilts**. The middle stays where it is.
- Somebody presses on the middle: the tray **bends**. No hand at the ends feels it.

The tray is the yield curve. Your left hand is the five-year yield, the right hand the 30-year yield, and the wine is your ten-year bond. Whoever hedges with the five-year bond alone looks only at the *left hand* and concludes from it where the wine is. That works as long as the tray stays level. When it tilts, he moves in the wrong direction.

Move the two ends and look at who spills. Then press on the middle.

<viz tsmTray>`,
      steps: R`### Step 1. First answer: both yields move by the same amount
%% DV01-neutral
8{,}200 || What you lose per basis point.
450\cdot x || What x millions sold bring per basis point.
x=\frac{8{,}200}{450}=18.2 || Sell 18.2 million.
%%
You need more of the shorter bond, because it reacts less. The hidden assumption: *if the five-year yield rises by 10, the ten-year yield also rises by 10*.

### Step 2. Second answer: ask the past
You look at the last months and find: when the five-year yield moved by 1, the ten-year yield moved on average by only **0.85**.
%% Regression hedge
0.85\cdot8{,}200=6{,}970 || Your real loss per basis point of the *five-year* yield.
\frac{6{,}970}{450}=15.5 || So sell only 15.5 million.
%%
An additional benefit: the regression also tells how good the hedge will be. With an $R^2$ of 0.95, 5% of the variance remains.

### Step 3. Test both on three days
| Day | 5-year | 10-year | Bond | Hedge of 18.2 | Hedge of 15.5 | Total with 18.2 | Total with 15.5 |
|---|---|---|---|---|---|---|---|
| Parallel | +10 | +10 | −82,000 | +82,000 | +69,700 | 0 | −12,300 |
| Typical | +10 | +8.5 | −69,700 | +82,000 | +69,700 | +12,300 | 0 |
| Twist | −5 | +5 | −41,000 | −41,000 | −34,850 | **−82,000** | **−75,850** |

Each method is perfect on the day for which it was made. On the day of the twist *both* fail: the curve became steeper, and you lose on both sides.

### Step 4. Third answer: two instruments for two movements
Statistics show that curves mostly do two things: they move up or down as a whole (**level**), and they turn (**slope**). Protect against both with two bonds, the five-year ($a$ million) and a 30-year (1,900 per million, $b$ million).
%% Two equations
450a+1{,}900b=8{,}200 || Level: if all yields rise by 1, the hedge must bring 8,200.
450a=1{,}900b || Slope: if the five-year yield falls and the 30-year yield rises by the same amount, loss and gain must cancel.
a=9.1,\quad b=2.2 || Two equations, two unknowns.
%%
Now parallel moves *and* turns around the ten-year point are covered. What remains is the movement of the middle against both ends (**curvature**), usually only a few percent of all movements.

<viz tsmHedge>

### Step 5. What have you really achieved?
You are not without risk. You have *chosen* your risk. If all other movements are covered, only one bet remains: that the ten-year bond is too cheap compared with its neighbours. If this was your idea, the hedge is perfect.`,
      map: R`| Tray | Interest rate hedge | Our number |
|---|---|---|
| Glass in the middle | ten-year bond | loses 8,200 per point |
| Left hand | five-year bond, $a$ million sold | $450\cdot9.1\approx4{,}100$ |
| Right hand | 30-year bond, $b$ million sold | $1{,}900\cdot2.2\approx4{,}100$ |
| Both climb | level | first equation |
| One up, one down | slope | second equation |
| Pressure on the middle | curvature | stays with you |

**Why the two equations are simply "half and half".** The glass stands in the middle, so each hand carries half of its weight. Half of 8,200 is 4,100. The second equation says exactly this: $450a=1{,}900b$, both hands carry the same. The first one says that together they carry everything. So you need no system of equations: divide 4,100 by what one million brings, and you have 9.1 and 2.2.

**And the 0.85?** It is the experience of a waiter who has watched the left hand for years: "When it rises by 10, the wine usually rises by 8.5." So he counters a little less: $0.85\cdot18.2=15.5$. He is right *on average*. On the staircase with the twist, the left hand sinks by 5 and the wine rises by 5. Then experience does not help him.

> Where the picture stops being true: the middle of a real tray lies exactly halfway between the hands. For the ten-year yield this is a choice we made, because we let the ends turn by the same amount. In real data the ten-year point often follows the one end more than the other, and then the hands carry different shares. Besides, a waiter sees the tray tilting. You see it only afterwards, in the prices.`,
      check: R`?? You own a 30-year bond and hedge it DV01-neutral with a two-year bond. The curve becomes steeper. What happens?
- Nothing, the hedge is neutral.
+ You lose.
- You gain.
= Steeper means that the 30-year yield rises compared with the two-year yield. The loss on the long bond is larger than the gain on the hedge. DV01-neutral is not curve-neutral.
??
?? The regression coefficient is 0.85, but in the coming month the two yields move one to one. What was wrong?
- The calculation.
+ The assumption that the coming month resembles the past.
- The DV01.
= Regression hedges stand and fall with the stability of the relationship. It should be checked with different periods.
??
?? What is the advantage of splitting the curve into sections (key rates)?
+ No assumption about how the sections move together is needed.
- Fewer trades.
- It earns a higher yield.
= Each section gets its own hedge. The price is more trades and more costs.
??`,
      traps: R`Duration-neutral means safe :: Only against movements in which all yields change by the same amount.
A hedge with a high R² works on every day :: It works on average. On the day of a twist it may fail completely.
More instruments are always better :: Every trade costs money, and too fine a hedge follows random noise.`,
      try: R`You own 20 million of a seven-year bond with a DV01 of 600 per million. You can sell a five-year bond (450 per million). Regression: the seven-year yield moves by 0.95 when the five-year yield moves by 1. (a) DV01-neutral amount? (b) Regression amount? (c) Result of both if the five-year yield rises by 4 and the seven-year by 3?
++ Solution
1. DV01 of the position: $20\cdot600=12{,}000$. Neutral: $12{,}000/450=26.7$ million.
2. Regression: $0.95\cdot26.7=25.3$ million.
3. Bond: $-36{,}000$. Hedge a: $26.67\cdot450\cdot4=+48{,}000$, total +12,000. Hedge b: $25.33\cdot450\cdot4=+45{,}600$, total +9,600.
++`,
      sum: R`1. Every interest rate hedge contains an assumption about how different points of the curve move together.
2. DV01-neutral assumes equal movements, a regression hedge takes the average relationship of the past.
3. A twist of the curve can hurt both sides of a one-instrument hedge.
4. Hedging level and slope with two instruments, or each section with its own, removes most of the rest.
5. A good hedge does not remove all risk but leaves exactly the one you wanted to take.`,
      sym: R`a | Amount a | Millions of the five-year bond to be sold.
b | Amount b | Millions of the 30-year bond to be sold.
x | Amount x | Millions of the five-year bond to be sold in the simple hedge.`,
      viz: { tsmTray: root => Z.bars(root, { title: 'Who spills the wine?', note: 'Gain or loss in thousands. The middle of the tray is the average of the two ends, plus the bend.', signed: true, max: 290, sliders: [['l', 'Left hand: five-year yield, points', -15, 15, 1, -5, sg(0)], ['r', 'Right hand: 30-year yield, points', -15, 15, 1, 15, sg(0)], ['m', 'Pressure on the middle, points', -5, 5, .5, 0, sg(1)]],
        rows: v => { const d = (v.l + v.r) / 2 + v.m, b = -8.2 * d, q = x => Math.abs(x) < .05 ? 0 : x; return [['Bond without a hedge', b], ['Sold 18.2 five-year', b + 8.2 * v.l], ['Sold 15.5 five-year', b + 6.97 * v.l], ['Two hands: 9.1 and 2.2', b + 4.1 * v.l + 4.1 * v.r]].map((x, i) => [x[0], q(x[1]), q(x[1]) ? sg(1)(x[1]) : '0', i === 3 ? C.ok : q(x[1]) < 0 ? C.bad : C.water]); },
        out: v => `<span>The ten-year yield moves by <b>${sg(1)((v.l + v.r) / 2 + v.m)}</b>. ${v.m ? 'The tray bends. Now even two hands do not hold everything: what is left is the bet on the middle.' : v.l === v.r ? 'The tray stays level. One hand is enough, if you sold 18.2.' : 'The tray tilts. Only two hands hold it.'}</span>` }), tsmHedge: root => KT.tools.walk(root, 'What remains of the risk?', 'Typical share of the variance that is left (illustrative numbers)', [
        ['Without a hedge', 'The bond carries all movements of the curve.', 'Bond alone', '100%', 100],
        ['Equal movements assumed', 'Most of the risk disappears, because the level explains most movements.', 'DV01-neutral with one bond', '10%', 10],
        ['The past asked', 'A little better, because the usual turn is included.', 'Regression with one bond', '6%', 6],
        ['Level and slope', 'Two instruments, two movements covered.', 'Two bonds', '2%', 2],
        ['Only your opinion is left', 'The remaining 2% is curvature: the ten-year point against its neighbours. That is no accident, it is the bet.', 'Your bet', '2%', 2]]) }
    },
  });
})();
