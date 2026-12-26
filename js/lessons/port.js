/* Vezetett leckék a portfóliókezelés moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, sq = Math.sqrt, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const N = (x, m, s) => E(-(((x - m) / s) ** 2) / 2) / s / sq(2 * Math.PI);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('port', {
    mpt: {
      before: R`- What correlation is and why mixing reduces risk: [several random variables](@quant:multi).
- **Volatility**: standard deviation of the yearly return.`,
      ask: R`Two funds: **A** with an expected return of **10%** and a volatility of **20%**, **B** with **6%** and **12%**. Their correlation is **0.2**. A savings account brings **3%** without risk. **What is the best mixture for a cautious person, and what for a bold one?** The surprise: for the risky part the answer is the same.`,
      like: R`**Ice cream and umbrellas.** On the beach promenade there are two shops. One sells ice cream: splendid in the sun, dead in the rain. The other sells umbrellas. Each of them has wild years. If you own *half of both*, your income is surprisingly calm: when one shop is empty, the other is full. You have not invented anything and have not earned less on average. You have only put together two things that **are not moody at the same time**.

And the second half of the idea: once the best mixture of shops has been found, a cautious person buys little of it and a bold one buys a lot. Nobody needs a *different* mixture. Try it: mix the two funds, then look at the slope from the savings account.

<viz poShops>`,
      steps: R`### Step 1. Try all mixtures
The return of a mixture is the simple average. Its risk is not.
%% Half and half
0.5\cdot10+0.5\cdot6=8.0 || Expected return: exactly in the middle.
0.25\cdot400+0.25\cdot144+2\cdot0.25\cdot0.2\cdot20\cdot12=160 || Variance: own risk of A, own risk of B, common part.
\sqrt{160}=12.6\% || Volatility. The average of the two would be 16. **3.4 points of risk have disappeared**, without costing any return.
%%
| Share of A | Return | Volatility |
|---|---|---|
| 0% | 6.0% | 12.0% |
| **21%** | 6.9% | **11.1%** |
| 40% | 7.6% | 11.8% |
| 50% | 8.0% | 12.6% |
| 100% | 10.0% | 20.0% |

Look at the first two lines. If you own only the calm fund B and add 21% of the wild fund A, you have *more* return and *less* risk. Pure B is therefore not sensible for anyone. The sensible mixtures, from 21% A upwards, form the **efficient frontier**.

### Step 2. Now add the savings account
Money in the account has no risk. So if half of your money is in the account and half in a mixture, return and risk lie exactly halfway. In the picture this gives a *straight line* from 3% to the mixture. Each mixture has its own line. The steeper, the better: more return per unit of risk.
%% Steepness = Sharpe ratio
\frac{6-3}{12}=0.25 || Only B.
\frac{8-3}{12.6}=0.395 || Half and half: the steepest.
\frac{10-3}{20}=0.35 || Only A.
%%

<viz poFront>

### Step 3. The cautious and the bold
Both choose the steepest line, so both hold **half A and half B**. They differ only in how far they walk along the line.
| Person | In the account | In the mixture | Return | Volatility |
|---|---|---|---|---|
| cautious | 50% | 50% | 5.5% | 6.3% |
| middle | 21% | 79% | 7.0% | 10.0% |
| bold | −58% (loan) | 158% | 10.9% | 20.0% |

> The bold one has the same volatility as with fund A alone, but earns 10.9 instead of 10%. So boldness should be expressed through the *amount*, not by choosing wilder things.

This is the **separation theorem**: first the best mixture (mathematics, the same for all), then the amount (character).

### Step 4. How far should one walk?
Ask yourself: which safe return would be just as good for you as the risky one? With an **aversion** $A$ one calculates $U=E(R)-\tfrac12A\sigma^2$. For someone with $A=4$ the mixture is worth $0.08-0.5\cdot4\cdot0.126^2=4.8\%$ safely: better than 3%, so it should be part of the portfolio. For $A=8$ it is 1.6%: too much risk for a full portfolio, so part of the money stays in the account.

### Step 5. The catch
For 100 shares one needs 100 returns, 100 volatilities and 4,950 correlations. Nobody knows them. If the expected return of A were 8 instead of 10, the best mixture would contain 38% instead of 50% of A. The *idea* is robust (mix things that move differently), the *exact weights* are not. More on this in [optimisation in practice](@port:optim).`,
      map: R`| On the promenade | Portfolio theory | Our number |
|---|---|---|
| Income of both shops together | expected return, a plain average | 8.0% |
| Moods that do not coincide | correlation | 0.2 |
| How much calmer it gets | volatility 12.6 instead of 16 | 3.4 points |
| Path up the hill from your door | line from the account, its steepness | 0.395 |
| How far you walk along it | your aversion $A$ | cautious 50%, bold 158% |

**Whisky and water.** The best mixture is a good whisky. A cautious person drinks it with a lot of water (savings account), a bold one neat, a very bold one orders a second glass on credit. Nobody is served a *different, stronger whisky*.

> Where the picture stops being true: the shops know from experience when it rains. The correlation of two funds you only know from the past, and in a crisis it suddenly sells ice cream in both shops.`,
      check: R`?? A new fund has a low return (5%), a high volatility (25%) and a correlation of −0.3 with your portfolio. Interesting?
- No, it is worse in every respect.
+ Possibly, since it lowers total risk.
= Judge an investment by what it does to the whole. Fire insurance also has a poor expected return.
??
?? According to the theory, two people with very different characters hold …
- different shares
+ the same risky mixture in different amounts
- the same portfolio
= The steepest line is the same for all. Only the position on it is a question of taste.
??
?? The correlation between A and B rises from 0.2 to 1. What happens to the picture?
+ The curve becomes a straight line, and the benefit of mixing disappears.
- The curve bends more.
- Returns rise.
= At correlation 1 the risk of the mixture is exactly the average of both.
??`,
      traps: R`A cautious person should buy cautious shares :: According to the theory a cautious person should hold *less* of the same mixture.
Thirty shares of the same industry are diversified :: What counts is not the number but how differently they move.
Diversification always protects :: It removes what is peculiar to a single company. A crash of the entire market remains.`,
      try: R`Fund C: 9%, volatility 16%. Fund D: 5%, volatility 8%. Correlation 0. Account 2%. (a) Return and volatility of 30% C and 70% D? (b) Its Sharpe ratio? (c) Better than pure C?
++ Solution
1. $0.3\cdot9+0.7\cdot5=6.2\%$. Variance $0.09\cdot256+0.49\cdot64=54.4$, volatility 7.4%.
2. $(6.2-2)/7.4=0.57$.
3. C alone: $7/16=0.44$. The mixture is better.
++`,
      sum: R`1. The return of a mixture is the average of the returns, but its risk is lower than the average of the risks.
2. The efficient frontier contains the mixtures that offer the highest return for each risk.
3. With a riskless investment one mixture is the best for everyone: the one with the highest Sharpe ratio.
4. People differ only in how much they invest in this mixture.
5. The idea is robust, the calculated weights are fragile, because the inputs are unknown.`,
      sym: R`A | Risk aversion A | How strongly somebody dislikes risk. 2 is bold, 4 usual, 8 very cautious. In the tables, "A" is the first fund.
U | Utility U | The safe return that this person considers just as good.
\sigma | Volatility σ | As a decimal number: 0.126 for 12.6%.
E(R) | Expected return | As a decimal number: 0.08 for 8%.`,
      viz: { poShops: root => (() => { const R = v => { const w = v.w / 100, m = 10 * w + 6 * (1 - w), s = Math.sqrt(400 * w * w + 144 * (1 - w) ** 2 + 480 * v.r * w * (1 - w)); return [m, s, 20 * w + 12 * (1 - w)]; }; Z.bars(root, { title: 'The two shops, mixed', note: 'Fund A: 10% with a volatility of 20%. Fund B: 6% with 12%. Savings account 3%.', max: 20, sliders: [['w', 'Share of fund A', 0, 100, 1, 0, v => f(0)(v) + '%'], ['r', 'Correlation', -1, 1, .1, .2, f(1)]], buttons: [['Calmest mixture', (s, show, go) => { const r = s.r.value, w = (144 - 240 * r) / (544 - 480 * r); go({ w: 100 * Math.min(1, Math.max(0, w)) }); }]],
        rows: v => { const r = R(v); return [['Average of the two volatilities', r[2], f(1)(r[2]) + '%', C.soft], ['Real volatility of the mixture', r[1], f(1)(r[1]) + '%', C.bad], ['Expected return', r[0], f(1)(r[0]) + '%', C.ok]]; },
        out: v => { const r = R(v); return `<span>Disappeared by mixing: <b>${f(1)(r[2] - r[1])}</b> points of risk. Steepness from the account: <b>${r[1] < .05 ? 'without risk' : f(3)((r[0] - 3) / r[1])}</b>.</span>`; } }); })(), poFront: root => { const r = s => { let lo = .2143, hi = 1.4; for (let i = 0; i < 40; i++) { const w = (lo + hi) / 2, v = sq(400 * w * w + 144 * (1 - w) ** 2 + 96 * w * (1 - w)); v < s ? lo = w : hi = w; } return 6 + 4 * lo; }; G(root, 'The two funds and the account', 'Each point is a possible portfolio', { x: [0, 24, 'Volatility, %'], y: [2, 12, 'Expected return, %'], zero: false, vline: 12.65 }, [
        ['Mixtures of A and B', s => s < 11.115 ? NaN : r(s), 'Only the two funds', 'The curve starts at the calmest mixture (11.1; 6.9) and ends beyond A. Below it one gets less return for the same risk.'],
        ['Account + B', s => 3 + .25 * s, 'Account and fund B', 'A straight line, but a flat one.'],
        ['Account + A', s => 3 + .35 * s, 'Account and fund A', 'Steeper.'],
        ['Account + best mixture', s => 3 + .3953 * s, 'The steepest line', 'It just touches the curve at 12.6%, at half A and half B. Everybody chooses a point on this line.']]); } }
    },
    capm: {
      before: R`- Everybody holds the same risky mixture: [portfolio theory](@port:mpt).
- Slope of a regression line: [linear regression](@quant:regression).`,
      ask: R`A **gold mine** has a volatility of **40%** and a correlation of **0.1** with the stock market. An **airline** has a volatility of **35%** and a correlation of **0.8**. The market fluctuates by 18%, brings **5% more** than the account, and the account pays 3%. **Which of the two must promise its shareholders a higher return?**

Most people say: the gold mine, for it fluctuates more. The answer is the airline, and by a wide margin.`,
      like: R`**Who is a good musician?** Anybody who plays loudly alone in a room is only loud. In an orchestra something else counts: *does he play with the others or against them?* The gold mine is a loud soloist with a tune of its own. In an orchestra of 2,000 you hardly hear it. The airline always plays exactly when all the others get loud, and makes every loud passage louder.

The conductor pays for what each one does **to the sound of the whole**. Whoever makes loud passages even louder must be good value, otherwise nobody hires them.

<viz poOrch>`,
      steps: R`### Step 1. If everyone does what is sensible
Everybody holds the same risky mixture. All existing shares are held by somebody. So this mixture must be the **market** itself. From now on we do not ask how a share fluctuates on its own but what it does to a portfolio that already contains everything.

### Step 2. Contribution to risk
Of the fluctuation of the gold mine only the part that moves with the market remains in a large portfolio. The rest is balanced by the other shares.
%% The part that counts
0.1\cdot40\%=4\% || Gold mine: correlation times volatility.
0.8\cdot35\%=28\% || Airline.
%%
And relative to the market itself:
%% Beta
\beta=\frac{4\%}{18\%}=0.22 || If the market rises by 1%, the gold mine rises by 0.22% on average.
\beta=\frac{28\%}{18\%}=1.56 || The airline by 1.56%.
%%
This is precisely the slope of the regression line of the share on the market.

### Step 3. The price of this risk
The market has a beta of 1 and pays 5 points above the account. Two assets with the same contribution to risk must offer the same reward, otherwise everyone would sell the one and buy the other. So reward grows in a straight line with beta.
%% Required return
E(R_i)=R_f+\beta_i\,[E(R_m)-R_f] || Account, plus beta times the reward of the market.
3+0.22\cdot5=4.1\% || Gold mine.
3+1.56\cdot5=10.8\% || Airline.
%%
> Read as a sentence: "You are paid for waiting, and for risk that nobody can get rid of." Whoever bears risk that could be removed by mixing is not paid for it.

### Step 4. Why does the gold mine get so little?
It often rises when everything else falls. That makes every portfolio calmer. Investors like this, buy it, and by doing so push its price up and its return down. It is a kind of insurance.

### Step 5. What it is used for
- **Judging a fund.** It earned 11% with a beta of 1.3, while the market earned 9%. Required: $3+1.3\cdot6=10.8$. Its **alpha** is 0.2. The rest was not skill but a larger dose of market.
- **Judging a price.** Your analysis promises 9% for the airline. The line demands 10.8. So the share is too expensive, although 9% sounds good.
- **Judging a project.** Which return must a new hotel bring? The one that the capital market demands for its beta.

<viz poSml>

### Step 6. Is it true?
Partly. Tests show that the line is flatter in reality: shares with a low beta earned more than they should have, those with a high beta less. Small and cheap companies did better than their beta permits. And the true "market" would include houses, education and all private firms, which nobody can measure (**Roll's critique**). One uses the CAPM like a map: it leaves out a lot, but it points in the right direction.`,
      map: R`| In the concert hall | CAPM | Our number |
|---|---|---|
| Volume alone in a room | volatility | 40% and 35% |
| Volume that reaches the audience | correlation times volatility | 4% and 28% |
| Compared with the whole orchestra | $\beta_i$ | 0.22 and 1.56 |
| Basic fee just for coming | $R_f$ | 3% |
| Extra pay per unit of beta | $E(R_m)-R_f$ | 5 points |

**Why is nobody paid for the rest?** You go to work through a dangerous park although a safe street leads there too. Your employer will not pay you a danger bonus, because you *could have avoided* the danger without any cost. Specific risk is the park.

> Where the picture stops being true: in an orchestra one can hear who plays. The true market contains houses, education and private firms, and nobody has ever heard this orchestra as a whole.`,
      check: R`?? A biotech company with one drug in the test phase: volatility 80%, no connection with the economy. What beta?
- About 4
+ About 0
- About 1
= Whether the drug works does not depend on the market. In a large portfolio this risk disappears.
??
?? A share lies above the security market line. What does this mean?
+ It promises more than its beta demands, so it is cheap.
- It is too expensive.
- It has a high beta.
= Many will buy it. The price rises, the expected return falls, until it lies on the line.
??
?? A portfolio has 60% of the market and 40% in the account. Beta?
+ 0.6
- 1.0
- 0.36
= Beta is averaged with the weights, unlike volatility. The account has a beta of 0.
??`,
      traps: R`High volatility means high expected return :: Only the part that moves with the market is paid for.
A beta of 0 means without risk :: The gold mine can lose half its value. It is only that this has nothing to do with the market.
Beta is a fixed property :: It is estimated from the past and changes when a company borrows more or changes its business.`,
      try: R`Account 2%, market 8%. Share X: volatility 30%, correlation 0.5; market volatility 15%. (a) Beta? (b) Required return? (c) You expect 12%. Buy?
++ Solution
1. $0.5\cdot30/15=1.0$.
2. $2+1.0\cdot6=8\%$.
3. Yes, 12 is 4 more than demanded, provided that your expectation is right.
++`,
      sum: R`1. If all invest sensibly, the best risky mixture is the market itself.
2. What counts about a single share is its contribution to the risk of the market, and beta measures it.
3. The required return is the riskless rate plus beta times the market premium.
4. Risk that can be removed by diversification is not rewarded.
5. In reality the line is flatter than predicted, but it remains the most common yardstick.`,
      sym: R`\beta | Beta | How strongly a share moves when the market moves by 1%.
E(R_i) | Expected return of the share | What investors demand on average for holding it.
E(R_m) | Expected return of the market | Average yearly return of all shares together.`,
      viz: { poOrch: root => (() => { const b = v => v.r * v.s / 18; Z.bars(root, { title: 'How loud alone, how loud in the orchestra?', note: 'The market fluctuates by 18% and earns 5 points more than the account (3%).', signed: true, max: 60, sliders: [['s', 'Volatility of the share', 5, 60, 1, 40, v => f(0)(v) + '%'], ['r', 'Correlation with the market', -.5, 1, .05, .1, f(2)]], buttons: [['Gold mine', (s, show, go) => go({ s: 40, r: .1 })], ['Airline', (s, show, go) => go({ s: 35, r: .8 })]],
        rows: v => [['Alone in the room: volatility', v.s, f(0)(v.s) + '%', C.water], ['Heard in the orchestra', v.r * v.s, f(1)(v.r * v.s) + '%', C.hot], ['Of no interest to anyone', v.s * Math.sqrt(1 - v.r * v.r), f(1)(v.s * Math.sqrt(1 - v.r * v.r)) + '%', C.soft]],
        out: v => `<span>Beta = ${f(1)(v.r * v.s)} / 18 = <b>${f(2)(b(v))}</b>. Required return: 3 + ${f(2)(b(v))} · 5 = <b>${f(1)(3 + 5 * b(v))}%</b>.${b(v) < 0 ? ' Whoever plays against the noise is hired even below the rate of the account.' : ''}</span>` }); })(), poSml: root => G(root, 'The security market line', 'What each beta demands', { x: [-0.3, 2, 'Beta'], y: [0, 16, 'Expected return, %'], fx: v => v.toFixed(1), vline: 1.56 }, [
        ['Theory: 3 + 5 · beta', b => 3 + 5 * b, 'The line', 'At 0: the account. At 1: the market with 8%. The gold mine lies at 0.22 and 4.1%, the airline at the dashed line and 10.8%.'],
        ['What was measured', b => 5 + 3 * b, 'Reality (schematic)', 'In long data the line is flatter. Low-beta shares earned more than demanded, high-beta shares less.']]) }
    },
    factors: {
      before: R`- Beta and alpha: [CAPM](@port:capm).
- Several influences at once: [multiple regression](@quant:multireg).`,
      ask: R`A fund earned **12%** while the market earned **8%** and the account **3%**. The manager says: "4 points more than the market, that is my talent." **How much of this could you have had with cheap index funds?**`,
      like: R`**What is in the soup?** A cook claims a secret recipe. You taste: a lot of salt, some onion, some carrot. You put the same amounts into hot water, and it tastes *the same*. Then there was no secret. If something remains that you cannot reproduce, that is the art of the cook.

The market, small companies, cheap companies are salt, onion and carrot: everybody can buy them for little money. The regression is the tongue. Season the fund and see what is left:

<viz poSoup>`,
      steps: R`### Step 1. What does the fund contain?
A regression of its monthly returns on three common movements gives the following.
| Common movement | Its return this year | Sensitivity of the fund |
|---|---|---|
| Market minus account | 5% | 1.1 |
| Small minus large companies (**SMB**) | 3% | 0.6 |
| Cheap minus expensive companies (**HML**) | 4% | 0.5 |

### Step 2. Add up what comes from there
%% Explained return
3+1.1\cdot5+0.6\cdot3+0.5\cdot4=12.3 || Account, plus each sensitivity times the return of the factor.
12.0-12.3=-0.3 || What remains: **alpha**. Slightly negative.
%%
The manager simply held small, cheap companies, and this was a good year for them. Three index funds would have brought more, at a tenth of the fee.

> A **factor model** divides a return into what comes from common forces and what is peculiar.

### Step 3. Where factors come from
| Kind | Example | What is known | What is estimated |
|---|---|---|---|
| Macroeconomic | surprise in growth or inflation | the factor | the sensitivity of each share |
| Fundamental | size, valuation, momentum | the property of each share | the factor's return |
| Statistical | found by a computer | nothing | both; no name, no story |

### Step 4. Why must sensitivities have a price?
Two well-diversified portfolios: P and Q both have a sensitivity of 1.0 to the market and 0.5 to HML. P is expected to earn 10%, Q 9%.
%% Arbitrage
+P-Q || Buy P, sell Q for the same amount. No money needed.
1.0-1.0=0,\qquad0.5-0.5=0 || All sensitivities cancel out: no risk left.
10\%-9\%=1\% || A gain without risk and without money. Everybody does it until P has become dearer and the difference is gone.
%%
So expected returns must depend on the sensitivities in a straight line. This is **arbitrage pricing theory**. In contrast to the CAPM it does not need everybody to think alike, only a few who recognise free money. But it does not say *which* factors matter.

### Step 5. A large saving in arithmetic
With 1,000 shares there are 499,500 correlations. With five factors one needs 5,000 sensitivities and 15 numbers for the factors. Only in this way can the risk of large portfolios be calculated at all.

<viz poFac>

### Step 6. Why do factors pay?
*Because of risk*: cheap companies are often fragile and collapse in recessions. Then the premium will remain. *Because of behaviour*: people overpay for exciting stories. Then it can disappear once everyone knows. Whoever invests in a factor should know which explanation they believe. From 2010 to 2020 "cheap" lagged behind for ten years, and only those who had a reason stayed.`,
      map: R`| In the kitchen | Factor model | Our number |
|---|---|---|
| Salt, onion, carrot | factors | market, SMB, HML |
| How much of each | sensitivities | 1.1, 0.6, 0.5 |
| What the ingredients cost this year | factor returns | 5%, 3%, 4% |
| The secret of the cook | alpha | −0.3% |

**Two shops, one soup.** If two shops sell a soup with *exactly the same ingredients*, one for 10 and one for 9, somebody buys in the one and sells in the other until the prices are the same. Therefore the price of a soup can depend only on its ingredients. This is all that arbitrage pricing theory says.

**The unknown knob.** You find an old stereo with a knob without a label. Does it do anything? If you turn it a little, you hear nothing, because the music itself keeps changing. So you turn it *all the way to the right*, then *all the way to the left*, and compare. This is how SMB and HML are built: buy the companies at one end of the scale, sell those at the other end, and look at the difference. What all shares have in common, the music, cancels out. What remains is the knob. (After [an answer on Quantitative Finance Stack Exchange](https://quant.stackexchange.com/a/35139).)

> Where the picture stops being true: one can count carrots. Sensitivities are estimated from old returns, and a fund can change its recipe without telling you.`,
      check: R`?? A fund has an alpha of +3% against the market alone, and 0% against five factors. What is it?
- A talented manager
+ A mixture of known factors
- An error
= Its additional return can be rebuilt with cheap factor funds. One should not pay talent fees for it.
??
?? Forty shares from ten industries, all with high debt. What does a factor model show?
+ That it is largely one bet on interest rates.
- That it is well diversified.
= Industries differ, but the common sensitivity to rates is the same. This is what counting names cannot see.
??
?? The market factor fell by 10%. A share with a sensitivity of 1.2 fell by 20%. The peculiar part?
- −20%
+ −8%
- +8%
= −12% come from the market. The remaining −8 concern this company alone.
??`,
      traps: R`A new factor in the data is a new source of income :: Hundreds have been "discovered". Whoever searches long enough finds something by chance. See [hypothesis testing](@quant:testing).
A factor premium is paid each year :: It is an average over decades, with losing streaks of ten years and more.
Statistical factors are the best because they fit best :: They fit the past. Nobody knows what they mean, so nobody notices when they stop working.`,
      try: R`Account 2%, market excess return −6%, SMB +2%, HML −1%. A fund with sensitivities 0.8, −0.2 and 0.4 earned −1.5%. Alpha?
++ Solution
1. Explained: $2+0.8\cdot(-6)-0.2\cdot2+0.4\cdot(-1)=2-4.8-0.4-0.4=-3.6\%$.
2. Alpha: $-1.5-(-3.6)=+2.1\%$. A loss, and nevertheless a good performance.
++`,
      sum: R`1. A factor model explains returns by a few common movements plus a peculiar remainder.
2. Much of what looks like talent is a sensitivity to known factors.
3. Factors can be macroeconomic, fundamental or statistical, and each kind has a different unknown.
4. By arbitrage expected returns must be linear in the sensitivities.
5. Whether a factor premium will last depends on whether it is a reward for risk or for the errors of others.`,
      sym: R`P | First portfolio P | Bought in the arbitrage.
Q | Second portfolio Q | Sold in the arbitrage.`,
      viz: { poSoup: root => (() => { const e = v => 3 + 5 * v.m + 3 * v.s + 4 * v.h; Z.bars(root, { title: 'What does the fund taste of?', note: 'The fund earned 12%. This year: market 5% above the account, SMB 3%, HML 4%.', signed: true, max: 14, sliders: [['m', 'Market', 0, 2, .05, 1.1, f(2)], ['s', 'Small companies', -1, 1.5, .05, .6, f(2)], ['h', 'Cheap companies', -1, 1.5, .05, .5, f(2)]],
        rows: v => [['Hot water: the account', 3, '3.0%', C.soft], ['Salt: market', 5 * v.m, f(1)(5 * v.m) + '%', C.water], ['Onion: small companies', 3 * v.s, f(1)(3 * v.s) + '%', C.water], ['Carrot: cheap companies', 4 * v.h, f(1)(4 * v.h) + '%', C.water], ['The cook: alpha', 12 - e(v), sg(1)(12 - e(v)) + '%', 12 - e(v) < 0 ? C.bad : C.ok]],
        out: v => `<span>From known ingredients: <b>${f(1)(e(v))}%</b> of 12%. ${12 - e(v) > .05 ? 'Something remains that you cannot buy off the shelf.' : 'You could have cooked this soup yourself.'}</span>` }); })(), poFac: root => W(root, 'Where did the 12% come from?', 'The fund of the example, in percentage points', [
        ['The account', 'Everybody gets this.', 'Account', '3.0', 24],
        ['The market', 'Sensitivity 1.1 times 5%.', '+ market', '8.5', 69],
        ['Small companies', '0.6 times 3%.', '+ small', '10.3', 84],
        ['Cheap companies', '0.5 times 4%. Now 12.3% have been explained.', '+ cheap', '12.3', 100],
        ['The talent', 'The fund had 12.0. So talent and costs together contributed −0.3.', 'The fund itself', '12.0', 98]]) }
    },
    process: {
      before: R`- What risk and return of a portfolio are: [portfolio theory](@port:mpt).`,
      ask: R`Eva, 52, has **800,000** and will stop working today. She needs **30,000 a year** after tax, rising with inflation of 2.5%. She pays 20% tax on her returns. She tells you: "I can take a lot of risk." In 2022, however, she sold everything after a loss of 12%. **What do you write into her investment plan?**`,
      like: R`**A mountain tour with Eva.** Before the guide looks at the map, he asks three things. *Where must you be tonight?* (need) *What can your knees do?* (ability) *What do you dare to do?* (willingness) Eva says, "I am not afraid of anything." But last year she turned back on the ridge at the first gust of wind. A good guide believes the ridge, not the sentence.

If the hut that she must reach lies higher than her knees and her courage allow, there are only honest ways out: a lower hut, a longer day, or lighter luggage. *Not* possible: hoping. Find a plan that holds:

<viz poHike>`,
      steps: R`### Step 1. What does she need? The return objective
%% From need to required return
\frac{30{,}000}{800{,}000}=3.75\% || Real return after tax that would leave the capital untouched.
3.75\%+2.5\%=6.25\% || Plus inflation, so that the capital keeps its purchasing power.
\frac{6.25\%}{1-0.20}=7.8\% || Before tax. A demanding goal.
%%
If she is prepared to use up capital over 40 years, less is sufficient. One has to *ask* her. This is the first real decision, and it is not about shares.

### Step 2. What can she bear? Ability
Ability is arithmetic, not a feeling.
| For more risk | Against |
|---|---|
| long horizon: 35 to 40 years | lives from the money from today on |
| flat paid off | no other income |
| | need of 3.75% is high compared with wealth |

Verdict: **medium at best**. If she loses 40% in the first two years, the withdrawals are no longer sustainable.

### Step 3. What does she want to bear? Willingness
She *says* "a lot". She *did* sell at −12%. Actions weigh more than questionnaires. Verdict: **below average**.
> If ability and willingness differ, the **lower** one counts. If willingness is lower than ability, one may explain and wait. If ability is lower, one must protect.

### Step 4. The conflict
7.8% needs perhaps 70% shares. Her willingness permits perhaps 40%, which brings about 5.5%. Something has to give way, and it is better to notice this on paper than in the next crash:
- spend 24,000 instead of 30,000, or
- work part-time for three years, or
- consciously use up capital.

### Step 5. The constraints
Five questions, in English often remembered as *TTLLU*:
| | For Eva |
|---|---|
| **Time** horizon | two stages: until 67 without a state pension, then with one |
| **Taxes** | 20%, so do not trade unnecessarily |
| **Liquidity** | 30,000 a year plus a reserve of, say, one year |
| **Legal** | none |
| **Unique** | no tobacco companies |

### Step 6. The document
All of this goes into the **investment policy statement**: goals, limits, long-term mixture with ranges, when to rebalance, by what to judge success. Its most important sentence is written for the worst week: "If shares fall below 35%, we buy back to 40%." She signs it on a calm day. On the bad day it is not the adviser who contradicts her but she herself.

<viz poIps>

### Step 7. The cycle
**Planning** (this document), **execution** (choose funds, buy cheaply), **feedback** (once a year: has her life changed? have weights drifted?). A new inheritance changes the plan. A bad quarter does not.`,
      map: R`| On the mountain | Investment plan | For Eva |
|---|---|---|
| Height of the hut | required return | 7.8% before tax |
| Knees | ability to bear risk | medium |
| Behaviour on the ridge last year | willingness, shown by actions | below average |
| Weather, daylight, closed paths | time, taxes, liquidity, legal, unique | the five constraints |
| Tour plan, signed in the valley | investment policy statement | "below 35% we buy back" |

**Ulysses and the mast.** He knew that he would do something foolish on hearing the sirens. So he had himself tied to the mast *beforehand*, in calm water, and told the crew not to obey him later. The most important sentence of the plan is the rope.

> Where the picture stops being true: a mountain does not get higher while you climb. Inflation raises the hut every year.`,
      check: R`?? A 28-year-old with a secure job sleeps badly at −10%. How much risk?
- High, since ability is high.
+ Little for now, and explain.
- None at all.
= The lower one counts: willingness. Because ability is high, it is worth explaining and increasing slowly.
??
?? A 75-year-old with small savings and no reserves wants "everything in technology shares". What applies?
+ The low ability decides.
- The client's wish decides.
- The average of both.
= A loss could not be recovered. Here the adviser has to protect and to say no.
??
?? When should an investment policy statement be changed?
- After a bad year in the markets
+ When the life or the goals of the client change
- When a new fund looks attractive
= Its purpose is precisely to stay the same when markets are unsettling.
??`,
      traps: R`Risk tolerance can be found out with a questionnaire :: It shows how someone feels *today*. How the person acted in the last crisis tells more.
Return objective first, then see how much risk it needs :: Both have to be brought together. A goal that requires unbearable risk is a wish, not a goal.
The choice of securities is the most important part :: Studies attribute by far the largest part of the fluctuations of a portfolio over time to the division between asset classes.`,
      try: R`Foundation: 10 million, gives away 4% a year, costs 0.5%, inflation 2%, no tax, meant to exist for ever. (a) Required nominal return? (b) Ability to bear risk? (c) One constraint?
++ Solution
1. $4+0.5+2=6.5\%$ (multiplied out: $1.04\cdot1.005\cdot1.02-1=6.6\%$).
2. High: endless horizon. Somewhat limited, since the grants should not fluctuate.
3. Liquidity: about 450,000 a year. Often also ethical restrictions.
++`,
      sum: R`1. Portfolio management begins with the purpose of the money, not with securities.
2. Ability to bear risk is arithmetic, willingness is character, and the lower one decides.
3. The required return follows from needs, inflation, costs and taxes, and it has to be compatible with the risk.
4. The investment policy statement is written on calm days for bad ones.
5. Planning, execution and feedback form a cycle, which changes with the client's life, not with the news.`,
      viz: { poHike: root => (() => { const need = v => (v.s / 800 + .025) / .8 * 100; Z.bars(root, { title: 'Does the plan hold?', note: '800,000 of capital, inflation 2.5%, tax 20%. A mixture with 70% shares brings about 7.8%, one with 40% about 5.5%.', max: 12, sliders: [['s', 'Spending a year, in thousands', 8, 40, 1, 30, f(0)], ['w', 'Share of equities she can live with', 0, 100, 5, 40, v => f(0)(v) + '%']],
        rows: v => { const n = need(v), g = 2.43 + v.w * .0767; return [['Height of the hut: return she needs', n, f(1)(n) + '%', C.hot], ['What her courage brings', g, f(1)(g) + '%', C.water]]; },
        out: v => { const d = 2.43 + v.w * .0767 - need(v); return `<span>${d >= 0 ? `<b style="color:${C.ok}">The plan holds.</b> The capital keeps its purchasing power.` : `Missing: <b>${f(1)(-d)}</b> points a year. Spend less, work longer, or consciously use up capital.`}</span>`; } }); })(), poIps: root => W(root, 'From wish to plan', 'Which return remains possible for Eva?', [
        ['The wish', '30,000 a year, capital untouched, after inflation and tax.', 'Required', '7.8%', 100],
        ['Ability', 'Living from the money without other income permits about half in shares.', 'Permitted by ability', '6.2%', 79],
        ['Willingness', 'She sold at −12%. More than about 40% in shares she would not endure.', 'Permitted by willingness', '5.5%', 71],
        ['The new plan', 'Spend 24,000, and from 67 onwards a state pension is added. Now 5.5% are enough, and the plan can be endured.', 'Needed after adjustment', '5.5%', 71]]) }
    },
    behav: {
      before: R`- Expected value: [probability](@quant:probability).`,
      ask: R`A coin is tossed. Heads: you **win 150**. Tails: you **lose 100**. **Do you play?** Most people refuse. Then: two shares in your portfolio, one stands at **+20%**, one at **−20%**, and you need money. **Which do you sell?** Most sell the winner. Both answers have the same cause.`,
      like: R`**The rucksack with 2.25-kilo stones.** Imagine that every euro won is an apple in your rucksack, and every euro lost a stone. An apple weighs 100 grams, a stone 225. The arithmetic counts *pieces*, your back counts *weight*. That is why a tired back says no to a bargain.

Now add that the first apple tastes wonderful and the tenth hardly at all, and that the tenth stone is also hardly noticed any more on a back that already hurts. This gives the whole curve of Kahneman and Tversky. Set the coin and your back:

<viz poBack>`,
      steps: R`### Step 1. What arithmetic says
$0.5\cdot150-0.5\cdot100=+25$. A good offer. Refusing it cannot be explained by the amount, for nobody becomes poor from 100. It feels wrong because the loss *weighs more*.

### Step 2. Measure the feeling
Kahneman and Tversky asked how large the gain must be for people to accept a loss of 100. The usual answer: about 200 to 225. So a loss weighs a little more than **twice** as much as a gain.
%% The coin as it feels
0.5\cdot150-0.5\cdot2.25\cdot100=-37.5 || With a weight of 2.25 on the loss the good offer becomes a bad one.
%%
Second finding: the first 100 matter more than the next. From 0 to 100 is a big step, from 1,000 to 1,100 a small one. This holds for gains *and* losses.

<viz poPros>

### Step 3. The curve explains the shares
Look at the curve. In the area of gains it becomes flatter: one more win brings little additional pleasure. So better secure it: **sell the winner**. In the area of losses it also becomes flatter: a further loss hardly hurts more, but getting back to zero would be a great relief. So better wait: **keep the loser**. This is the **disposition effect**. The market knows nothing of your purchase price. The only sensible question is: *would I buy this share today?*

### Step 4. Two families of errors
| | Thinking errors (cognitive) | Feelings (emotional) |
|---|---|---|
| Origin | wrong statistics, wrong memory | fear, pride, greed, regret |
| Examples | anchoring to the purchase price, confirmation (only reading what fits), overestimating the latest news, taking a small sample as proof | loss aversion, overconfidence, status quo, endowment ("my house is worth more"), regret |
| Remedy | explain, calculate, checklist | cannot be argued away; arrange matters so that they do little harm |

### Step 5. A test for overconfidence
Give a range for ten quantities you do not know (length of the Nile, …) so that you are 90% sure each time. Nine of ten should be right. Most people reach five. Investors with this trait trade too often: in a famous study of 66,000 households, the most active fifth earned 11.4% a year when the market brought 17.9%.

### Step 6. What does one do with a client?
Two questions decide: *is the client rich in relation to their needs*, and *is the error cognitive or emotional*?
- Modest means + thinking error: **correct**. Too much is at stake, and explanation helps.
- Large wealth + feeling: **adapt**. If somebody can afford it and otherwise cannot sleep, 10% more in bonds is a reasonable price.

### Step 7. Does it cancel out in the market?
Only if everyone errs differently. In a bubble everyone errs in the *same direction*. But to know this is not enough to earn from it: in 1999 many recognised the bubble, bet against it and were bankrupt before it burst.`,
      map: R`| In the rucksack | Prospect theory | Our number |
|---|---|---|
| Counting pieces | expected value | +25 |
| Weighing stones | loss aversion | factor 2.25 |
| Sum on the back | felt value | −37.5 |
| The tenth apple | curve becomes flatter for gains | sell the winner early |
| The tenth stone | flatter for losses | keep the loser |

**The number on the ticket.** You sit in a bad film. You paid 12 for the ticket. Do you stay? The 12 are gone in either case. The only question is whether the next hour is better inside or outside. The purchase price of a share is the ticket.

> Where the picture stops being true: weight does not depend on how one asks. The feeling does: "90% survive" and "10% die" weigh differently, although they are the same.`,
      check: R`?? "I'll wait until the share is back at my purchase price." Which error?
+ Anchoring and loss aversion
- Overconfidence
- Availability
= The purchase price is a number without significance for the future. The hope of avoiding a realised loss makes it significant.
??
?? After reading about a plane crash someone takes the car. Which error?
- Status quo
+ Availability: what comes to mind easily is considered likely.
- Mental accounting
= Per kilometre the car is many times as dangerous. But car accidents are not on the front page.
??
?? A client with a small fortune believes, after three good years, that a fund will always win. What do you do?
+ Explain and show the figures.
- Accept it.
= A thinking error (too small a sample) and little room for mistakes: correct it.
??`,
      traps: R`Intelligent people do not make these errors :: They make them just as often and find better reasons for them.
If one knows the errors, one no longer makes them :: Feelings remain. What helps are rules made beforehand: automatic saving, fixed limits, a second opinion.
Because investors err, the market is easy to beat :: Errors of others are visible only afterwards, and they can last longer than your money.`,
      try: R`Loss weight 2.25, no curvature. (a) 50% chance of +300, 50% of −120. Felt value? (b) How large must the gain be for a 50% loss of 80 to be just accepted? (c) If this coin is tossed 100 times (as in the question at the start), what would a sensible person say?
++ Solution
1. $150-0.5\cdot2.25\cdot120=150-135=+15$. Accepted.
2. $2.25\cdot80=180$.
3. Yes. Over 100 tosses the expected gain is 2,500 with a standard deviation of 1,250, so a loss is very unlikely. Whoever looks only at the individual toss refuses each time and loses 2,500.
++`,
      sum: R`1. Losses weigh about twice as much as equal gains, measured from a reference point such as the purchase price.
2. This is why people sell winners too early and keep losers too long.
3. Thinking errors can be corrected by explanation, emotional ones can only be contained by rules.
4. The poorer the client in relation to the need, the more one must correct instead of adapting.
5. Errors move prices when many make the same one at the same time.`,
      viz: { poBack: root => (() => { const u = (x, l) => x >= 0 ? x : l * x; Z.scale(root, { title: 'Arithmetic against the back', note: 'A coin: heads you win, tails you lose 100. The pans show how it feels.', names: ['Pain of the loss', 'Joy of the gain'], max: 420, sens: 200, eps: 3, sliders: [['g', 'Gain on heads', 50, 400, 5, 150, f(0)], ['l', 'A loss weighs as much as … gains', 1, 3, .05, 2.25, f(2)]],
        left: v => [['stones', -u(-100, v.l), C.bad]], right: v => [['apples', u(v.g, v.l), C.ok]],
        out: v => { const e = .5 * v.g - 50, need = 100 * v.l; return `<span>Average in money: <b>${sg(0)(e)}</b>. ${u(v.g, v.l) + u(-100, v.l) >= 0 ? 'The back agrees: you play.' : 'The back refuses.'} It would agree from a gain of about <b>${f(0)(need)}</b>.</span>`; } }); })(), poPros: root => G(root, 'How gains and losses feel', 'The value function of Kahneman and Tversky', { x: [-200, 200, 'Gain or loss'], y: [-250, 120, 'How it feels'] , vline: 0 }, [
        ['Arithmetic', x => x, 'The calculator', 'A gain of 100 and a loss of 100 are equally far from zero.'],
        ['Feeling', x => x >= 0 ? x ** .88 : -2.25 * (-x) ** .88, 'The human being', 'To the left the curve falls more than twice as steeply. And on both sides it becomes flatter the further one goes.']]) }
    },
    cme: {
      before: R`- Real and nominal returns: [returns](@quant:returns).
- The yield of a bond: [yield and spread measures](@bonds:yields).`,
      ask: R`Over the past 15 years shares have brought **13% a year** and government bonds **5%**. Today shares pay a dividend of **2%**, and the ten-year bond yields **3%**. A client wants a plan for the next ten years. **Which returns do you write down?** Whoever writes 13 and 5 will have an angry client.`,
      like: R`**How far will the swing go?** A child swings from bottom to top, and you photograph it during the upward movement. If you extend the movement, the child is on the moon in ten minutes. Whoever writes 13% for the next ten years because it was 13% for the past fifteen does exactly this.

It is better to ask **what the swing is pushed by**. For shares there are only three hands: what is paid out, what the profits grow by, and how much people *pay* for the profits. The third hand is the swing itself: it goes up, and it comes back.

<viz poSwing>`,
      steps: R`### Step 1. Bonds: the answer is almost printed on them
You buy at a yield of 3% and hold for ten years. You receive the coupons and 100 at the end. What else could come out than about 3%? The 5% of the past arose because yields *fell* and prices rose. From 3% they cannot fall by the same amount once more.
%% Building blocks of a corporate bond
3.0\% || Yield of the government bond.
+1.5\% || Additional yield of a good corporate bond.
-0.5\% || Average losses through default.
=4.0\% || Expected return.
%%

### Step 2. Shares: three sources and no more
You own a piece of all companies. Money can come to you in only three ways.
%% Grinold–Kroner
2.0\%+0.5\% || **Income**: dividends, and shares bought back by the companies.
2.0\%+1.5\% || **Growth of profits**: inflation plus real growth of the economy.
-0.5\% || **Change in valuation**: today people pay 22 times profits. If it slowly falls to 21 in ten years, this costs half a point a year.
2.0+0.5+2.0+1.5-0.5=5.5\% || Expected return.
%%
5.5, not 13. Where did the 13 come from? In the past 15 years valuation rose from 13 to 22 times profits. That alone brought 3.6 points a year. It is like a spring: whoever extrapolates its stretching forgets that it will not become infinitely long.

<viz poCme>

### Step 3. Why building blocks are better than history
Each block can be examined. If somebody tells you "10% for shares", ask: which block is larger? Growth of 6% real? Dividends? The figure falls apart by itself. In addition, *history of a quiet period underestimates risk*: use a long period and several countries, not just the one that won.

### Step 4. Keep it consistent
- Inflation in all blocks must be the same: 2% for shares *and* bonds.
- Extreme estimates are pulled towards a common average (**shrinkage**), since much of what is extreme is chance.
- Give ranges. The standard error of an average over 15 years is about 4 points with a volatility of 16%.

### Step 5. The horizon decides which tool
| Horizon | What matters most |
|---|---|
| months | mood, news: hardly predictable |
| 1–3 years | the **economic cycle**: early recovery favours small and cyclical companies, a late boom commodities, a recession government bonds |
| 7–10 years | **valuation**: high prices today, low returns later |

### Step 6. For other countries: two extreme cases and something between
How high should the return of an Asian market be? If capital could flow freely everywhere (**integrated**), only its contribution to world risk would count. If the market were closed (**segmented**), its own volatility. Reality lies between: **Singer and Terhaar** weight both, for example 80% to 20% for a developed country. Expected currency movements come on top.`,
      map: R`| On the playground | Expected return of shares | Our number |
|---|---|---|
| First hand: money in the pocket | dividends and buybacks | 2.0 + 0.5 |
| Second hand: the child grows | inflation and real growth | 2.0 + 1.5 |
| The swing | change in valuation | −0.5 |
| Extending the photo to the moon | past average | 13% |
| Calm look at the hands | sum of the building blocks | 5.5% |

**The bond is a train ticket.** On the ticket it says when it arrives. Whoever buys at 3% and stays seated for ten years arrives at about 3%. On the way it may shake, but the destination was printed on it from the start.

> Where the picture stops being true: a swing comes back after two seconds. A valuation can stay at the top for ten years, and until then the calm person looks foolish.`,
      check: R`?? A bond yields 1%. In the past 20 years this type of bond has earned 6%. Your estimate for ten years?
- 6%
- 3.5%, the middle
+ About 1%
= The starting yield explains almost everything over ten years. The 6 contained price gains from falling rates.
??
?? "Profits will grow by 8% real per year for ten years." The economy grows by 2%. What is the problem?
+ Profits would become an ever larger share of the economy, which has limits.
- None, companies are more efficient than the state.
= Individual companies can do this, all together cannot in the long run.
??
?? A volatility estimate from 2004 to 2006 is used in 2007. Which trap?
- Survivorship bias
+ The data come from a quiet regime.
- Anchoring
= Whoever measures only good weather does not build a roof.
??`,
      traps: R`The average of the past is neutral :: It is also a forecast, namely that everything that happened will repeat itself, including the rise in valuations.
A good economy means good share returns :: Between countries there is hardly any connection. Growth is often already contained in the price.
Exact forecasts are better than ranges :: A figure with a decimal pretends to know something that nobody knows.`,
      try: R`Dividend yield 3%, share buybacks 0%, inflation 2.5%, real growth 1%, valuation from 12 to 14 within ten years. (a) Contribution of valuation per year? (b) Expected return?
++ Solution
1. $(14/12)^{1/10}-1=1.55\%$.
2. $3+2.5+1+1.55=8.1\%$. A quarter of it rests on hope, namely on rising valuation.
++`,
      sum: R`1. A past average is a forecast too, and it silently repeats past changes in valuation.
2. The best estimate for a bond over its life is its yield, minus expected defaults.
3. Shares have three sources of return: income, growth of profits and change in valuation.
4. Assumptions about inflation and growth must be the same for all asset classes.
5. For one to three years the cycle matters, for ten years valuation.`,
      viz: { poSwing: root => (() => { const val = v => 100 * ((v.e / 22) ** .1 - 1); Z.bars(root, { title: 'What moves the next ten years?', note: 'Shares cost 22 times profits today. The last bar is the swing: what is paid for each unit of profit.', signed: true, max: 9, sliders: [['d', 'Paid out: dividends and buybacks', 0, 6, .1, 2.5, v => f(1)(v) + '%'], ['g', 'Growth of profits', 0, 7, .1, 3.5, v => f(1)(v) + '%'], ['e', 'Price in ten years, times profits', 10, 35, .5, 21, f(1)]],
        rows: v => [['Income', v.d, f(1)(v.d) + '%', C.ok], ['Growth', v.g, f(1)(v.g) + '%', C.water], ['The swing: valuation', val(v), sg(1)(val(v)) + '%', val(v) < 0 ? C.bad : C.hot]],
        out: v => `<span>Expected return: <b>${f(1)(v.d + v.g + val(v))}%</b> a year. ${v.e > 26 ? 'You are counting on people paying even more than today.' : v.e < 16 ? 'With normal old valuations the swing eats up a large part.' : ''}</span>` }); })(), poCme: root => W(root, 'What was in the 13%, and what is in the 5.5%?', 'Building blocks of the return on shares, per cent a year', [
        ['The past', 'Dividends 2.5, growth of profits 6.9 (partly from rising margins), and 3.6 from ever higher valuations.', 'Past 15 years', '13.0%', 100],
        ['Without valuation', 'The spring cannot be stretched a second time.', 'without rising valuation', '9.4%', 72],
        ['Without rising margins', 'Profits can grow faster than the economy for a while, but not for ever.', 'and with profits growing like the economy', '6.0%', 46],
        ['The estimate', 'And half a point less, because today’s valuation is rather high.', 'Next 10 years', '5.5%', 42]]) }
    },
    alloc: {
      before: R`- Ability and willingness to bear risk: [the investment policy](@port:process).
- Present value of a series of payments: [the time value of money](@quant:tvm).`,
      ask: R`Two people each have **500,000**. **Tina**, 35, is a tenured teacher and saves from a secure salary. **Rob**, 58, is an estate agent whose income depends on the property boom. An adviser recommends the same mixture to both, "60% shares". **Why is this wrong for both?**`,
      like: R`**Two boats, one captain's question.** Tina's boat has a heavy keel: a safe salary for 30 years. She can carry a large sail (shares), and the boat still does not capsize. Rob's boat has already set a sail that nobody sees: his income lives off the property boom. If he hoists the same sail as Tina, he has *two*, and both are filled by the same wind.

An adviser who only looks at the bank statement sees two equal boats. So first draw the part under water:

<viz poKeel>`,
      steps: R`### Step 1. The part of wealth that no statement shows
Future income is wealth too. One discounts it, with a rate that fits its safety.
%% Human capital
45{,}000\cdot\frac{1-1.03^{-30}}{0.03}=882{,}000 || Tina: 30 years of a salary almost as safe as a government bond, at 3%.
60{,}000\cdot\frac{1-1.09^{-7}}{0.09}=302{,}000 || Rob: seven years of uncertain income, at 9%.
%%

### Step 2. The complete balance sheet
| | Tina | Rob |
|---|---|---|
| In the bank | 500,000 | 500,000 |
| Future income | 882,000, like a **bond** | 302,000, like **shares and property** |
| **Total** | **1,382,000** | **802,000** |

Suppose that both wanted to hold 40% of their *total* wealth in shares.
%% What the bank account must do
0.40\cdot1{,}382{,}000=553{,}000 || Tina: more than she has. So all of the 500,000 in shares.
0.40\cdot802{,}000=321{,}000 || Rob: this much in total.
321{,}000-302{,}000=19{,}000 || But his income already behaves like shares. So for the 500,000 there is hardly any room for more.
%%
The same wish, one lands at 100% shares, the other at 4%. It is a simplification, but the direction is right: **the portfolio has to complement one's life**. Rob should at least own no property shares.

### Step 3. Three ways to look at the goal
| Way of thinking | The question | For whom? |
|---|---|---|
| **Assets only** | best return per risk? | whoever has no fixed obligations |
| **With liabilities** | does it suffice for what I owe? | pension funds, insurers |
| **By goals** | is there a separate pot for each purpose? | families |

For a pension fund that has to pay in 20 years, a 20-year bond may be *safer* than a savings account: if rates fall, the obligation becomes dearer, but so does the bond.

### Step 4. Glide path
Every year Tina converts a piece of her secure income into bank balance. Her "bond" shrinks. So over the years the share of real bonds in her account should rise. This is the reason for the old rule "fewer shares with age", and it applies to Tina, but hardly to Rob.

<viz poGlide>

### Step 5. Do not let it drift: rebalancing
60 in shares, 40 in bonds. Shares rise by 40%, bonds by 5%.
%% What has become of 60/40
\frac{84}{84+42}=66.7\% || Shares. Without having decided anything you now have more risk, just after a large rise.
%%
One goes back when a class leaves its range. How wide should the range be?
- **Wider** if trading is expensive, or if the class moves with the others.
- **Narrower** if it fluctuates strongly, or if you do not tolerate deviations.

### Step 6. Strategic, tactical, and who decides
The **strategic** mixture answers "what suits us for ten years?". **Tactical** deviations answer "is something unusual now?" and are optional. In an institution: the board decides on goals and the strategic mixture, the investment staff on the implementation. Many poor results do not come from poor ideas, but from the wrong body having decided at the wrong moment.`,
      map: R`| On the water | Asset allocation | Tina and Rob |
|---|---|---|
| Keel, invisible | human capital like a bond | 882,000 |
| Sail that nobody sees | income like shares and property | 302,000 |
| The whole boat | total wealth | 1,382,000 and 802,000 |
| Sail that may still be added | shares in the bank account | 100% and 4% |
| Keel gets lighter each year | glide path | fewer shares with age |

**The hedge that grows.** If you do not cut it, a garden hedge grows most where the sun shines. After a rise in share prices, shares are too large in the portfolio exactly because they have done well. Rebalancing is a pair of shears with a rule: *cut what sticks out*, not what you dislike.

> Where the picture stops being true: a keel stays where it is. A job can be lost, and usually it is lost when shares fall.`,
      check: R`?? An employee of a car manufacturer holds 40% of their savings in shares of their own employer. What do you say?
- Good, they know the company.
+ Income and savings depend on the same company.
= If it goes badly, job and savings are lost together. That is precisely what one should avoid.
??
?? A pension fund has obligations with a duration of 15 and invests in one-year bonds. Rates fall by 1 point. What happens?
- Nothing, one-year bonds are safe.
+ Obligations rise by about 15%, assets hardly at all: a gap.
- The fund gains.
= Safe is only what moves like the obligation.
??
?? After a crash shares have fallen from 60 to 50% of a portfolio. What does a rebalancing rule demand?
+ Buy shares
- Sell shares
- Wait
= It is uncomfortable, and that is why it has to be agreed in advance.
??`,
      traps: R`Age alone determines the share of equities :: What counts is how secure the income is and how much of it is still to come.
Rebalancing increases return :: Above all it keeps risk constant. In long rising markets it costs return.
Ten funds are ten asset classes :: If all contain large American companies, it is one class in ten wrappers.`,
      try: R`Paul: 300,000 in the bank, human capital 700,000, of which half behaves like bonds and half like shares. Goal: 50% of total wealth in shares. How much of the 300,000 in shares?
++ Solution
1. Total: 1,000,000. Goal: 500,000 in shares.
2. Income already contributes 350,000. So 150,000 are missing.
3. That is half of the 300,000.
++`,
      sum: R`1. Total wealth includes future income, which can behave like a bond or like a share.
2. The portfolio should supply what is missing in the rest of life.
3. One can optimise assets alone, assets against liabilities, or goal by goal.
4. As working life passes, secure income is converted into savings, and the share of bonds should rise.
5. Rebalancing keeps the risk that was decided on, even when that is uncomfortable.`,
      viz: { poKeel: root => (() => { const pv = (a, n, r) => r < .0005 ? a * n : a * (1 - (1 + r) ** -n) / r; Z.bars(root, { title: 'The boat including the part under water', note: 'In thousands. 500 in the bank. Goal: a certain share of the total wealth in shares.', sliders: [['a', 'Yearly income', 0, 100, 5, 45, f(0)], ['n', 'Working years left', 0, 35, 1, 30, f(0)], ['q', 'How much the income behaves like shares', 0, 100, 5, 0, v => f(0)(v) + '%'], ['t', 'Wanted in shares, of the total', 10, 80, 5, 40, v => f(0)(v) + '%']], buttons: [['Tina', (s, show, go) => go({ a: 45, n: 30, q: 0 })], ['Rob', (s, show, go) => go({ a: 60, n: 7, q: 100 })]],
        rows: v => { const h = pv(v.a, v.n, .03 + .06 * v.q / 100), need = Math.min(500, Math.max(0, v.t / 100 * (500 + h) - v.q / 100 * h)); return [['In the bank', 500, '500', C.soft], ['Under water: future income', h, f(0)(h), C.water], ['Of the 500 into shares', need, f(0)(need), C.hot]]; },
        out: v => { const h = pv(v.a, v.n, .03 + .06 * v.q / 100), w = v.t / 100 * (500 + h) - v.q / 100 * h; return `<span>${w >= 500 ? 'The keel is heavy enough: <b>everything</b> in the bank may go into shares.' : w <= 0 ? '<b>No sail at all:</b> the income already carries more than enough of this risk.' : `<b>${f(0)(w / 5)}%</b> of the bank account in shares.`}</span>`; } }); })(), poGlide: root => { const hc = t => 45 * (1 - 1.03 ** -(30 - t)) / .03, fin = t => 500 * 1.05 ** t; G(root, 'Tina’s life', 'In thousands; total share quota always 40%', { x: [0, 30, 'Years from now'], y: [0, 2300, 'Thousands'] }, [
        ['Future salary', hc, 'The invisible bond', 'It shrinks with every year that she has worked.'],
        ['Savings', fin, 'The bank account', 'It grows (here at 5% a year, without new savings).'],
        ['Shares she should hold', t => Math.min(fin(t), .4 * (fin(t) + hc(t))), 'The shares', 'At first shares are all of her savings. After about two years only a part, and at retirement 40%. The falling percentage follows from the shrinking salary, not from her age.']]); } }
    },
    optim: {
      before: R`- The best mixture of two funds: [portfolio theory](@port:mpt).`,
      ask: R`Shares and property: both with a volatility of **15%**, correlation **0.9**, account 3%. You estimate the same return for both, **7%**, and the computer recommends **50 to 50**. A colleague corrects shares to **7.2%**. **What does the computer say now?** 73 to 27. And at 7.5%? **106% to −6%.** Why does such an intelligent machine behave so absurdly?`,
      like: R`**The literal genie.** You rub a lamp, and a genie fulfils every wish *exactly as spoken*. "I want the best mixture." You mention in passing that shares might bring 7.2 instead of 7.0. A human being would shrug. The genie says: "So shares are better!" and puts three quarters into them. The genie is not stupid. He just does not know that you **were not sure**.

Two things that are almost alike make him especially wild, because for him there is no reason to hold the slightly worse one. Say your sentence to the genie, and pay attention to how much he reacts:

<viz poGenie>`,
      steps: R`### Step 1. The machine takes you literally
Two very similar investments. If one is even a little better, *for the machine* there is no reason to hold the other: it brings less and hardly reduces risk. For you, 7.0 and 7.2 are the same. The machine does not know that.
| Your estimate for shares | Weight of shares |
|---|---|
| 6.5% | −13% |
| 7.0% | 50% |
| 7.2% | 73% |
| 7.5% | 106% |

The true uncertainty of such an estimate is not 0.2 but 3 points or more. So the weights are noise. In fact it is worse: the machine picks out the investments *whose return you have overestimated most*.

<viz poSens>

### Step 2. Way out one: ask backwards
Instead of "what is best with these returns?" one asks: "which returns would make today's *market* weights the best?" Take 60% shares (volatility 15%) and 40% bonds (volatility 5%), correlation 0.2, and an expected premium of 4% for the whole.
%% Reverse optimisation
\text{shares}: 6.1\%,\qquad\text{bonds}: 0.8\% || The premiums above the account that the market must expect. They follow from each one's contribution to risk.
0.6\cdot6.1+0.4\cdot0.8=4.0 || Check: together the 4% that were assumed.
%%
These figures are reasonable from the start, and with them the machine recommends precisely the market portfolio, and nothing absurd.

### Step 3. Way out two: add your opinion carefully
**Black–Litterman**: start from the implied returns and mix in your own view, weighted by how certain you are. You believe that bonds will bring 2 instead of 0.8, but you are only half convinced. Then one calculates with about 1.4, and shares change slightly too, since the two are related. The result: a little more in bonds than the market. *Without an opinion you hold the market; with an opinion you deviate as far as your conviction goes.*

### Step 4. Way out three: do without returns
Risks can be estimated much better than returns. Where does the risk of the well-known 60/40 portfolio come from?
%% Risk contributions
92\% || from shares, although they are only 60% of the money.
8\% || from bonds.
%%
**Risk parity** distributes *risk* equally: 25% shares and 75% bonds, each contributes half. The volatility is then only 5.8% instead of 9.6%, and those who want more return borrow money. This worked splendidly as long as rates fell, and badly in 2022, when shares and bonds fell together.

### Step 5. Simple protective measures
- **Limits**: at least 5%, at most 40% per class. Effective, but then the limits decide, not the machine.
- **Resampling**: draw 1,000 slightly different inputs, optimise each time, average the weights. Smoother.
- **1/n**: the same amount in each. In many tests better than most complicated methods, because it contains no estimation error.

### Step 6. The good news
Near the best mixture the curve is flat. In the example of [portfolio theory](@port:mpt) the Sharpe ratio is 0.395 with 50% of A, 0.390 with 40% and 0.392 with 60%. **You do not have to be exact, only not completely wrong.** Therefore use an optimiser as a conversation partner: "what would have to be true for 20% in commodities to be right?"`,
      map: R`| With the genie | Optimisation | Our number |
|---|---|---|
| Your careless sentence | estimated return | 7.0 or 7.2 |
| He takes it literally | weight of shares | 50% or 73% |
| What you really know | standard error of the estimate | ± 3 points |
| "What would you have to believe to be happy as you are?" | reverse optimisation | 6.1 and 0.8 |
| Whispering, with an indication of how sure you are | Black–Litterman | 1.4 instead of 2 |

**The camping table on four legs.** 60% shares and 40% bonds looks balanced. But if you put a scale under each leg, 92% of the weight stands on one: shares wobble three times as much. Risk parity moves the top until all legs carry the same.

**Why one need not be exact.** Near the summit a mountain is almost flat. Ten steps to the left or right hardly change the height. But the *map* shows you the summit at a different place each time. So climb up roughly, and then stay there.

> Where the picture stops being true: the genie at least errs without intention. With limits everywhere, it is no longer he who decides but whoever invented the limits.`,
      check: R`?? When does the machine react most violently to small changes in returns?
+ When two investments are very similar (high correlation).
- When they are very different.
- When volatility is low.
= Similar investments replace one another. A tiny advantage decides everything.
??
?? You have no opinion on returns at all. What does Black–Litterman recommend?
- 1/n
+ The market portfolio
- Only the account
= The implied returns come from the market weights, so they lead back to them.
??
?? 60/40 has 92% of its risk in shares. What follows for a year with a crash in shares?
- The 40% in bonds save almost half.
+ The portfolio behaves almost like shares, only on a smaller scale.
= The money is diversified, the risk is not.
??`,
      traps: R`The optimiser finds the best investment :: It finds the one with the largest estimation error upwards.
Risk parity is without risk :: It replaces the risk of shares by the risk of rising rates, usually with borrowed money.
More decimal places in the inputs help :: The error lies in the first digit.`,
      try: R`Shares 16% volatility, bonds 4%, correlation 0. (a) Risk contribution of shares at 50/50? (b) Weights for equal risk?
++ Solution
1. Variances: $0.25\cdot256=64$ and $0.25\cdot16=4$. Shares: $64/68=94\%$.
2. Without correlation the weights are inverse to volatility: 1/16 to 1/4, that is, 20% shares and 80% bonds.
++`,
      sum: R`1. An optimiser reacts violently to tiny differences in expected returns, above all with similar investments.
2. Reverse optimisation derives reasonable returns from the weights of the market.
3. Black–Litterman starts from these and mixes in opinions according to conviction.
4. In a 60/40 portfolio more than nine tenths of the risk come from shares, and risk parity distributes risk equally instead.
5. Near the optimum results are almost the same, so robust and simple beats exact.`,
      viz: { poGenie: root => (() => { const w = v => { const a = v.a - 3, b = 4, r = v.r, x = (a - r * b) / ((a + b) * (1 - r)); return 100 * x; }; Z.bars(root, { title: 'What the genie makes of your sentence', note: 'Shares and property, both with a volatility of 15%. Property is estimated at 7%, the account brings 3%.', signed: true, max: 160, sliders: [['a', 'You mutter: shares bring', 6, 8, .05, 7, v => f(2)(v) + '%'], ['r', 'How alike the two are (correlation)', 0, .95, .05, .9, f(2)]],
        rows: v => [['Shares', w(v), f(0)(w(v)) + '%', C.hot], ['Property', 100 - w(v), f(0)(100 - w(v)) + '%', C.water]],
        out: v => `<span>${Math.abs(w(v) - 50) < 2 ? 'Equal sentences, equal amounts.' : `Your sentence moved by ${f(2)(Math.abs(v.a - 7))} points, the answer by <b>${f(0)(Math.abs(w(v) - 50))}</b>.`} Now make the two less alike and mutter the same.</span>` }); })(), poSens: root => { const w = c => m => { const d = 225 * (1 - c * c), a = (m - 3 - c * 4) / d, b = (4 - c * (m - 3)) / d; return 100 * a / (a + b); }; G(root, 'How nervous is the machine?', 'Property is estimated at 7%. The weight of shares depends on their estimate.', { x: [6, 8, 'Estimated return on shares, %'], y: [-50, 150, 'Weight of shares, %'], fx: v => v.toFixed(1), vline: 7 }, [
        ['Correlation 0.2', w(.2), 'Two different investments', 'A gentle slope: an estimate that is half a point higher adds some percentage points.'],
        ['Correlation 0.7', w(.7), 'Rather similar', 'The line becomes steeper.'],
        ['Correlation 0.9', w(.9), 'Almost the same', 'Within one percentage point the recommendation jumps from "sell short" to "borrow money for it". No estimate is so precise.']]); } }
    },
    constraints: {
      before: R`- The strategic mixture: [principles of asset allocation](@port:alloc).
- Interest on interest: [the time value of money](@quant:tvm).`,
      ask: R`You have **100,000 in a pension account** (tax-free) and **100,000 in an ordinary account**. You want half in bonds (**4%**, taxed at **40% every year**) and half in shares (**7%**, taxed at **20% only on sale**). **Which goes where?** And how much does tax really change?`,
      like: R`**The gardener and the neighbour who picks apples.** The tax office is a neighbour who is entitled to a quarter of your apples. There are two kinds. The impatient one comes *every autumn* and takes a quarter, including the seeds for next year. The patient one waits for twenty years and then takes a quarter of everything. Both take the same share. But with the patient one, *his* apples have been growing on your trees for twenty years, and you have harvested from them too.

Move the years and see how the distance opens up:

<viz poApple>`,
      steps: R`### Step 1. Tax every year or at the end?
100 grow at 6% for 20 years. Tax 25%.
%% The same rate, two moments
1.06^{20}=3.21 || Without tax.
1+(3.21-1)\cdot0.75=2.66 || Tax only at the end: the tax office's share has worked for you in the meantime.
(1+0.06\cdot0.75)^{20}=2.41 || Tax every year: interest on interest shrinks.
%%
The same tax rate, and yet a difference of 25 units per 100. **When** you pay counts as much as how much.

### Step 2. Two possibilities compared
| After 20 years, per 1 invested | Pension account | Ordinary account | Together |
|---|---|---|---|
| Bonds in pension, shares outside | 2.19 | 3.30 | **5.49** |
| Shares in pension, bonds outside | 3.87 | 1.61 | 5.48 |

Practically the same! This surprises many who have learnt the rule "heavily taxed goes into the tax-free account". The rule is right in tendency, but the shares grow more, and what grows more also uses the protection longer. If bonds yield more, or if shares are taxed each year, the first version wins clearly. **So calculate instead of remembering rules.**

### Step 3. The tax office is a silent partner
If the state takes 25% of gains and lets you deduct 25% of losses, then both are reduced by a quarter: return *and* fluctuation. 60 in shares in a taxed account are only 45 in terms of risk. So a taxable investor may hold more shares for the same risk after tax.

### Step 4. Size
| | Small foundation, 8 million | Giant, 200 billion |
|---|---|---|
| Access to good private funds | hardly any | everywhere |
| Costs per unit | high | low |
| A brilliant idea for 200 million | not available | changes the result by 0.1% |
| Problem | expertise | one's own size moves prices |

Both end up with index funds for opposite reasons.

### Step 5. Liquidity is a relationship
A forest cannot be sold quickly. Is that bad? For a university that spends 4% a year: no. For a fund whose investors may leave daily: a disaster. Ask in this order:
%% How much may be illiquid?
4\%+3\% || Worst year: normal spending plus promised payments to private funds.
+20\% || Shares fall, and one wants to buy more to rebalance.
100\%-27\%=73\% || At most this much may be hard to sell. Prudent investors stay far below.
%%

### Step 6. "Over a long time shares are safe"
Half true. Over 20 years the *average yearly* return scatters less: volatility 16% becomes $16/\sqrt{20}=3.6$ points. But the *final amount* scatters more: a deviation of 3.6 points a year, over 20 years, means twice as much or half as much money.

<viz poHor>

### Step 7. Leaving the plan on purpose
**Tactical** deviations: costs are certain, gains uncertain. Rules help: maximum deviation (for example ±5 points), reasons in writing beforehand, an end date. Without an end date every wrong decision becomes a "long-term investment".`,
      map: R`| In the garden | Taxes and limits | Our number |
|---|---|---|
| Neighbour who comes at the end | tax only on sale | 2.66 |
| Neighbour who comes every autumn | yearly tax | 2.41 |
| Garden with a high fence | pension account | tax-free |
| He also carries a quarter of the damage | tax deduction for losses | 60 feel like 45 |

**How much water may be frozen?** An ice block in the cellar is water, but not when you are thirsty. How many blocks may you have? Think of the hottest week of the year (4 + 3 + 20) and keep this much liquid. The rest may be ice, and for ice you are paid better.

> Where the picture stops being true: neighbours can move away. Tax laws change too, and a plan over 30 years that depends on a single rule is not a plan.`,
      check: R`?? An investment grows at 7% without distributions and is taxed only on sale. What happens to the effective yearly tax burden the longer you wait?
+ It falls.
- It stays the same.
- It rises.
= The tax not yet paid keeps earning for you. After decades the burden per year is only a fraction of the nominal rate.
??
?? A fund with daily redemption holds office buildings. What is the danger?
- Low return
+ If many want out at once, buildings cannot be sold in a day.
- Too much liquidity
= Liquidity has to fit the promise. Several property funds had to close in 2008, 2016 and 2022.
??
?? A foundation manager brings an idea with 2% additional return for 0.5% of the assets. What is the effect?
+ 0.01% a year
- 2%
- 0.5%
= 0.5% of 2%. Time and expertise are also scarce resources; it may not be worth it.
??`,
      traps: R`Return before tax is what matters :: You live from what is left. A fund with 6% and little trading can beat one with 7% that realises gains every year.
Time heals every loss :: The yearly average becomes more certain, the final amount less certain.
Selling losers for tax reasons is always right :: Saving tax is a benefit, but one sets a lower purchase price for later. One gains time, not the whole tax.`,
      try: R`100 at 5% for 10 years, tax 30%. (a) Tax each year? (b) Tax at the end? (c) Difference?
++ Solution
1. $1.035^{10}=1.411$: 141.1.
2. $1.05^{10}=1.629$, gain 62.9, minus 30%: 144.0.
3. 2.9. After 30 years it would be 51.9.
++`,
      sum: R`1. Taxes paid later work for the investor in the meantime.
2. Which investment belongs in the tax-free account depends on its return and how it is taxed, so one has to calculate.
3. Taxes reduce risk as well as return, so a taxed share counts for less.
4. Liquidity is a relationship between an investment and what one may have to pay.
5. A longer horizon makes the average more certain and the final amount less certain.`,
      viz: { poApple: root => (() => { const A = v => { const r = v.r / 100, t = v.t / 100, n = v.n; return [(1 + r) ** n, 1 + ((1 + r) ** n - 1) * (1 - t), (1 + r * (1 - t)) ** n]; }; Z.bars(root, { title: 'What has become of 100?', note: 'The same tax rate, taken at two different moments.', sliders: [['n', 'Years', 1, 40, 1, 20, f(0)], ['r', 'Return', 1, 10, .5, 6, v => f(1)(v) + '%'], ['t', 'Tax rate', 0, 50, 5, 25, v => f(0)(v) + '%']],
        rows: v => { const a = A(v); return [['No neighbour', 100 * a[0], f(0)(100 * a[0]), C.soft], ['The patient neighbour: tax at the end', 100 * a[1], f(0)(100 * a[1]), C.ok], ['The impatient one: tax every year', 100 * a[2], f(0)(100 * a[2]), C.bad]]; },
        out: v => { const a = A(v); return `<span>Waiting alone is worth <b>${f(0)(100 * (a[1] - a[2]))}</b> per 100 invested.</span>`; } }); })(), poHor: root => { const m = .055, s = .16; G(root, 'Does time make shares safe?', 'Range of two thirds of all cases, starting with 1', { x: [0, 25, 'Years'], y: [0, 10, 'Final amount'] }, [
        ['Typical result', t => E(m * t), 'The middle', 'Growth of about 5.5% a year.'],
        ['Good luck', t => E(m * t + s * sq(t)), 'The upper edge', 'After 25 years almost 9 times the amount.'],
        ['Bad luck', t => E(m * t - s * sq(t)), 'The lower edge', 'After 25 years 1.8. The probability of a loss falls, but the distance between good and bad luck grows with each year.']]); } }
    },
    active: {
      before: R`- Alpha and factors: [factor models](@port:factors).
- The standard error: [from the sample to the population](@quant:sampling).`,
      ask: R`Manager **One** makes **4 large decisions** a year and is astonishingly good: the correlation between forecasts and results is **0.20**. Manager **Two** makes **400 small ones** and is barely better than chance: **0.05**. **To whom do you give your money?**`,
      like: R`**The casino.** At the roulette table the casino has an advantage of just 2.7%. On a single evening with a single guest anything can happen. With a million games the casino owner sleeps peacefully. Nobody envies him his *talent*. He lives from **small and often**.

Now an incredibly gifted player: he is right far more often, but there are only four games a year. He will be famous or broke, and you will never find out whether it was talent. Compare them:

<viz poCasino>`,
      steps: R`### Step 1. Subtract the index first
Every active fund is an index fund plus a list of bets: "2% more of this, 3% less of that". The bets add up to zero. Only they cost fees, so only they are judged.
%% Two numbers for the bets
\text{active return}=R_p-R_b || Fund minus index, on average per year.
\text{active risk} || Standard deviation of this difference: how far one can lie next to the index (**tracking error**).
IR=\frac{\text{active return}}{\text{active risk}} || The **information ratio**: gain per unit of deviation.
%%

### Step 2. What does success depend on?
Think of a casino. Its advantage in roulette is 2.7%, tiny. But it plays a million times, and the average becomes reliable. A person who bets everything on one number may win more, but nobody would call that a business model. Precision grows with the *root* of the number of independent games. Hence
%% The fundamental law
IR=IC\cdot\sqrt{BR} || Skill per decision (information coefficient) times the root of the number of independent decisions (breadth).
0.20\cdot\sqrt{4}=0.40 || Manager One.
0.05\cdot\sqrt{400}=1.00 || Manager Two.
%%
**Manager Two**, by far. Being a tiny bit better than chance, very often, beats brilliance on rare occasions.

<viz poLaw>

### Step 3. The word "independent"
Manager Three says: "I hold 40 bank shares, that is 40 decisions." No: it is one, namely "banks will rise". Whoever looks at the same signal daily instead of monthly does not have 250 decisions but still about 12. Breadth is usually much smaller than it looks.

### Step 4. What is left of it in practice
Manager Two is not allowed to sell short. A share that has only 0.1% weight in the index can be underweighted by at most 0.1%, however bad the forecast. A part of the knowledge cannot be implemented. The **transfer coefficient** says how much: with 0.6, $1.00\cdot0.6=0.60$ is left.

### Step 5. How bold should one be?
A higher information ratio deserves more active risk.
%% The best amount of active risk
\text{active risk}=\frac{IR}{2\lambda} || λ is the aversion to deviating from the index.
\frac{0.60}{2\cdot0.05}=6\% || With an aversion of 0.05 per point.
0.60\cdot6\%=3.6\% || Expected active return.
%%
Since every client can mix the fund with an index fund, *how much* risk the fund takes does not matter much. What matters is its information ratio.

### Step 6. And the arithmetic of all of them
Before costs all active investors together earn the market return, because together they *are* the market. For everyone who wins, somebody loses. After costs the average loses. So with every active fund ask: *why this one, and at whose expense?* A fund with an **active share** of 25% (only a quarter differs from the index) and full fees has already answered: at yours.`,
      map: R`| In the casino | Fundamental law | Our number |
|---|---|---|
| Advantage per game | $IC$ | 0.20 and 0.05 |
| Number of games that have nothing to do with each other | $BR$ | 4 and 400 |
| How reliable the evening is | $IR$ | 0.40 and 1.00 |
| Bets that the house does not accept | transfer coefficient | 0.6 leaves 0.60 |

**Forty tables, one wheel.** A player puts chips on forty tables and calls this forty games. But all tables are connected to *the same wheel*. Forty bank shares are such tables: when interest rates change, the wheel turns for all.

> Where the picture stops being true: the casino knows its advantage to three decimal places. A manager does not know whether his is 0.05 or zero.`,
      check: R`?? A manager doubles the number of independent decisions, skill stays the same. The information ratio …
- doubles
+ rises by about 41%
- stays the same
= Root of 2. For a doubling one needs four times as many.
??
?? Fund X: active return 4%, active risk 10%. Fund Y: 1.5% and 2.5%. Which is the better manager?
- X
+ Y
= 0.4 against 0.6. With 40% of X and the rest in the index you would have the same active return as with Y, but at higher risk.
??
?? Active share 90%, tracking error 3%. What kind of fund is it?
+ Many small bets on individual companies, without a common direction.
- A hidden index fund
- A bet on one industry
= The portfolio looks completely different from the index, but the deviations cancel out. One industry bet would show a higher tracking error.
??`,
      traps: R`A concentrated portfolio shows conviction, so it is better :: It needs far more skill to achieve the same information ratio.
Information coefficient 0.05 is worthless :: With enough independent decisions it is excellent. Real values lie between 0.02 and 0.10.
The best fund of last year has the highest information ratio :: Over one year chance decides. For 0.5 one needs about 15 years for proof.`,
      try: R`IC 0.04, 225 independent decisions, transfer coefficient 0.5. (a) Information ratio? (b) Active return at 4% active risk? (c) How many decisions does a manager with IC 0.10 need for the same?
++ Solution
1. $0.04\cdot15\cdot0.5=0.30$.
2. 1.2%.
3. $0.30/(0.10\cdot0.5)=6$, squared: 36.
++`,
      sum: R`1. Judge an active fund only by its difference from the index.
2. The information ratio is active return per unit of active risk.
3. It equals skill times the root of the number of independent decisions, reduced by restrictions.
4. Many decisions based on the same reason count as one.
5. All active investors together earn the market return minus costs, so for each winner there is a loser.`,
      sym: R`R_p | Return of the fund | The portfolio as it really is.
R_b | Return of the index | The benchmark, the passive alternative.
\lambda | Aversion to active risk λ | How much somebody dislikes deviating from the index.`,
      viz: { poCasino: root => (() => { const I = (a, b) => a * Math.sqrt(b); Z.bars(root, { title: 'Brilliant and rare against slightly good and often', note: 'Information ratio = skill × √independent decisions.', max: 2, sliders: [['a', 'One: skill', 0, .4, .01, .2, f(2)], ['m', 'One: decisions a year', 1, 50, 1, 4, f(0)], ['b', 'Two: skill', 0, .4, .01, .05, f(2)], ['n', 'Two: decisions a year', 1, 1000, 1, 400, f(0)]],
        rows: v => [['Manager One', I(v.a, v.m), f(2)(I(v.a, v.m)), C.hot], ['Manager Two', I(v.b, v.n), f(2)(I(v.b, v.n)), C.water]],
        out: v => { const a = I(v.a, v.m), b = I(v.b, v.n); return `<span>To catch up with Two, One would need <b>${v.a ? f(0)((b / v.a) ** 2) : '∞'}</b> independent decisions a year.</span>`; } }); })(), poLaw: root => G(root, 'Skill or frequency?', 'Information ratio for different skill', { x: [0, 400, 'Independent decisions per year'], y: [0, 2, 'Information ratio'], fy: v => v.toFixed(1) }, [
        ['IC 0.20', n => .2 * sq(n), 'The genius', 'With four decisions it is only 0.4. With 100 the genius would be unbeatable, but nobody has 100 brilliant ideas a year.'],
        ['IC 0.05', n => .05 * sq(n), 'The diligent one', 'At 400 it reaches 1.0.'],
        ['IC 0.05, short sales forbidden', n => .03 * sq(n), 'With restrictions', 'A transfer coefficient of 0.6 lowers the whole curve.']]) }
    },
    passive: {
      before: R`- Before costs all active investors together earn the market return: [active management in theory](@port:active).`,
      ask: R`You invest **10,000 for 30 years**. The market brings **7%**. The index fund charges **0.05%**, the active fund **1.0%**. The active manager is neither better nor worse than others. **What does the difference of 0.95 points cost you?** And: how can a fund that everyone trades all day long have the right price at any time without anyone calculating it?`,
      like: R`**A bathtub with a very small hole.** Ten thousand litres, and a hole through which 1% flows out each year. You hardly hear it. But every year the tub fills up by 7% *of what is still in it*, so what has trickled away is missing again each time at refilling. After thirty years almost a quarter is missing. The other tub has a hole the size of a needle.

Nobody complains about the fee, because nobody ever sees the tub without the hole. Here it is:

<viz poTub>`,
      steps: R`### Step 1. The price of 0.95 points
%% After 30 years
10{,}000\cdot1.0695^{30}=75{,}063 || Index fund.
10{,}000\cdot1.06^{30}=57{,}435 || Active fund with average skill.
75{,}063-57{,}435=17{,}628 || Almost a quarter of the final amount, almost twice what you invested.
%%
This is the whole argument for index funds. It does not say that markets are perfect, only that the average is average, and that costs are certain.

<viz poFee>

### Step 2. What exactly do you buy? The index
An index is a rule. In an index **weighted by market value** a company's weight grows when its price rises. You never have to rebalance, but you hold most of what is dearest. **Equally weighted** you must sell what has risen again and again, and hold many small companies. **Fundamentally weighted** (by sales, dividends) you lean towards cheap ones. The last two are active ideas in passive clothing (**smart beta**).

### Step 3. How do you copy 8,000 bonds?
| Method | How | When |
|---|---|---|
| Full replication | buy everything | 500 large companies |
| Sampling | 600 papers with the same duration, rating, countries | bonds, small companies |
| Synthetic | a bank promises the return by a swap | hard-to-access markets; there is a counterparty |

What remains as a deviation (**tracking error**): fees, cash lying around, sampling, taxes. Lending securities brings a little back.

### Step 4. The trick of the ETF
An ETF contains shares worth **100.00** per unit. On the exchange somebody buys a lot, and the ETF climbs to **100.40**. Now an **authorised participant** (a large trader) wakes up.
%% How the price finds its way back
-100.00 || Buy the shares contained in one unit.
\text{shares}\to\text{ETF unit} || Hand them to the fund company and receive a new ETF unit. This exchange is called **creation**.
+100.40 || Sell the unit on the exchange.
100.40-100.00=0.40 || Profit without risk. By buying shares and selling units the trader pushes both prices together.
%%
If the ETF is too cheap, the trader does the reverse (**redemption**). So nobody has to set the price. Greed does it.

A side effect: the fund itself does not have to sell shares when investors leave. In the US this saves tax.

### Step 5. When does the trick fail?
When the content itself cannot be traded: at night, during a crisis in bonds. In March 2020 some bond ETFs traded 5% below the official value of their content. Many said the ETF was wrong. In truth it was the other way round: the bonds' prices were old, the ETF showed the real one.

### Step 6. What if everyone does it?
Then nobody would look for right prices any more. We are far from that; a few hundred well-informed investors are sufficient. But effects are visible: shares rise when they are added to an index, and a handful of providers vote at almost every general meeting.`,
      map: R`| In the bathroom | Index investing | Our number |
|---|---|---|
| Needle hole | fee of the index fund | 0.05% |
| Small hole | fee of the active fund | 1.0% |
| Missing after 30 years | difference | 17,628 |

**The ETF and the fruit basket.** In the shop there is a basket with apples and pears. If the basket costs 100.40 and the loose fruit 100.00, a clever boy buys fruit, fills baskets and sells them. He does so *until it is no longer worthwhile*. If the basket is too cheap, he unpacks it. Nobody has to check the price of the basket. The boy sees to it, and only because he wants to earn.

When the fruit market is closed the boy can do nothing. Then the price of the basket is only a rumour, but often the best that is available.

> Where the picture stops being true: baskets are filled within a minute. For 8,000 bonds the boy only gets a sample, and one has to trust that it tastes the same.`,
      check: R`?? An ETF trades at 49.70, its content is worth 50.00. What does an authorised participant do?
- Buy shares, create units, sell units
+ Buy units, exchange them for shares, sell the shares
- Nothing
= Redemption: 0.30 of profit. Buying units pushes their price up.
??
?? Why does a value-weighted index need hardly any trading?
+ Weights change with prices by themselves.
- Because it contains few shares.
- Because trading is forbidden.
= If a share doubles, its weight doubles both in the index and in your portfolio.
??
?? An S&P 500 fund and a fund for small companies in emerging markets. Which has the larger tracking error?
- The first
+ The second
= Trading is expensive there, some shares can hardly be bought, taxes vary. One has to sample.
??`,
      traps: R`Passive means without decisions :: The choice of index is a decision, often the most important one.
Passive funds are safe :: They fall with the market, completely and without a brake.
An ETF is always cheap :: There are ETFs with 0.03 and with 0.95% costs, and for exotic ones the bid–ask spread comes on top.`,
      try: R`An investment of 50,000, 20 years, market 6%, fees 0.1% or 1.3%. (a) Both final amounts? (b) Share lost?
++ Solution
1. $50{,}000\cdot1.059^{20}=157{,}358$ and $50{,}000\cdot1.047^{20}=125{,}283$.
2. 32,075, a good 20% of the final amount.
++`,
      sum: R`1. The average investor earns the market return minus costs, so low costs win reliably.
2. An index is a rule, and choosing it is an active decision.
3. Indexes are copied fully, by a sample or by a swap, and small deviations remain.
4. An ETF's price stays close to its content, because traders can exchange units for shares and back.
5. In a crisis the ETF price may be more honest than the calculated value of its content.`,
      viz: { poTub: root => (() => { const A = v => [10000 * (1 + (7 - .05) / 100) ** v.n, 10000 * (1 + (7 - v.c) / 100) ** v.n]; Z.bars(root, { title: 'Two bathtubs, one hole larger', note: '10,000 invested, market return 7%.', sliders: [['n', 'Years', 1, 45, 1, 30, f(0)], ['c', 'Fee of the active fund', .05, 2.5, .05, 1, v => f(2)(v) + '%']],
        rows: v => { const a = A(v); return [['Index fund, fee 0.05%', a[0], Math.round(a[0]).toLocaleString('en-US'), C.ok], ['Active fund, average skill', a[1], Math.round(a[1]).toLocaleString('en-US'), C.water], ['Trickled away', a[0] - a[1], Math.round(a[0] - a[1]).toLocaleString('en-US'), C.bad]]; },
        out: v => { const a = A(v); return `<span>That is <b>${f(0)(100 * (1 - a[1] / a[0]))}%</b> of the final amount and ${f(1)((a[0] - a[1]) / 10000)} times what you paid in.</span>`; } }); })(), poFee: root => G(root, 'What small percentages do', '10,000 invested at 7% before costs', { x: [0, 30, 'Years'], y: [0, 80, 'Thousands'] }, [
        ['0.05% costs', t => 10 * 1.0695 ** t, 'Index fund', 'After 30 years 75,000.'],
        ['1% costs', t => 10 * 1.06 ** t, 'Average active fund', '57,000. In the first ten years one hardly notices the difference.'],
        ['2% costs', t => 10 * 1.05 ** t, 'With an adviser’s fee on top', '43,000. More than two fifths of the possible final amount are gone.']]) }
    },
  });
})();
(() => {
  const R = String.raw, E = Math.exp, sq = Math.sqrt, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const N = (x, m, s) => E(-(((x - m) / s) ** 2) / 2) / s / sq(2 * Math.PI);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('port', {
    activeeq: {
      before: R`- What active return and active risk are: [active management in theory](@port:active).`,
      ask: R`Company T costs **38**. This morning a competitor offers **50** for each share. The price jumps, but only to **47**. **Why not to 50? And what does the market know that is not in the news?** With this one example you will understand what active equity managers actually do: they hold an opinion against a price.`,
      like: R`**The weather bet at the kiosk.** Somebody sells a voucher: it is worth 50 if it is sunny on Sunday, 38 if it rains. The voucher costs 47. The seller says nothing about the weather, and yet **the price has already told you his forecast**: 75% sun. You do not have to know the price. You have to know whether *you* know the weather better.

This is the whole business of active managers. Set the price and your own opinion:

<viz poVoucher>`,
      steps: R`### Step 1. A price is an opinion
The takeover can fail: the authorities object, or the money is missing. Then the share falls back to about 38.
%% Which probability is in the price?
47=p\cdot50+(1-p)\cdot38 || The price is roughly the average of both outcomes.
p=\frac{47-38}{50-38}=75\% || So the market gives the deal 75%.
%%
If you know (for example as a competition lawyer) that it is 90%, then the share is worth $0.9\cdot50+0.1\cdot38=48.8$ to you, and you buy at 47. This is **event-driven** investing (merger arbitrage). You do not bet on the economy but on one question.
> **Every active strategy has this form: what does the price assume, and why do I believe something else?**

### Step 2. Two schools
| | Fundamental | Quantitative |
|---|---|---|
| How | visits, conversations, annual reports | rules applied to thousands of shares |
| Number of positions | 30 | 300 |
| Strength | sees what is in no database | no moods, great breadth |
| Typical error | falls in love with a story | does not notice that the world has changed |

### Step 3. Which opinions are there?
| Style | What one believes | When it goes wrong |
|---|---|---|
| **Value** | pessimism is exaggerated | when it was justified: the **value trap** |
| **Growth** | profits will grow faster than expected | when growth is only normal: the high price collapses |
| **Quality** | people underestimate how long good companies stay good | at any price |
| **Momentum** | news is digested slowly, so trends continue for months | at sudden reversals, as in spring 2009 |
| **Activist** | the company could be worth more if somebody forced it | when the management resists |

### Step 4. How a rule is built
Example with three shares and two characteristics.
| Share | Cheapness (rank) | Trend (rank) | Sum |
|---|---|---|---|
| X | 1 (cheapest) | 3 | 4 |
| Y | 2 | 1 (best) | **3** |
| Z | 3 | 2 | 5 |

Y is bought, Z is sold. In practice: 3,000 shares, 40 characteristics, monthly. Two characteristics are better than one if they are successful at *different* times. Value and momentum are the most famous pair: one buys what has fallen, the other what has risen.

<viz poStyle>

### Step 5. Which style does a manager really have?
Do not read the brochure.
- **From the holdings**: average price-to-earnings ratio, size. Precise, but only on one day.
- **From the returns**: which mixture of a value index and a growth index best reproduces the monthly returns? If 80% value and 20% growth fit, it is a value fund, whatever it is called.

It is important because one must not confuse a style with talent. In a year in which value wins by 15 points, every value manager looks brilliant.

### Step 6. Bottom-up or top-down
*Bottom-up*: first the company, countries and industries result from it. *Top-down*: first the big picture ("rates will rise, so banks"), then the shares. The second has fewer independent decisions, so by the fundamental law one has to be much better.`,
      map: R`| At the kiosk | Active investing | Our number |
|---|---|---|
| Value with sun and with rain | takeover succeeds or fails | 50 and 38 |
| Price of the voucher | share price | 47 |
| Weather forecast in the price | implied probability $p$ | 75% |
| Your own thermometer | information advantage | 90%, so 48.8 |

**Two ways to find mushrooms.** One walks slowly through a small wood that he has known since childhood and looks under every leaf (*fundamental*, 30 shares). The other flies over a hundred woods with a drone that recognises brown spots (*quantitative*, 300 shares). The first one finds what no drone sees. The second finds more, and sometimes brings home a brown stone.

> Where the picture stops being true: your opinion does not change the weather. If you buy a lot, you change the price.`,
      check: R`?? A takeover offer of 80 in cash, before that the price was 60. Now it is 82. What does the market think?
- The deal will fail.
+ That a higher offer will come.
- That is a pricing error.
= Nobody pays 82 for 80 unless a second bidder or an improved offer is likely.
??
?? A share has a price-to-earnings ratio of 5. A bargain?
- Yes, compared with 20 on average.
+ Only if profits do not collapse. The market expects precisely that.
= A low ratio is an opinion of the market. You need a reason why this opinion is wrong.
??
?? Why is a combination of value and momentum popular?
- Because both always win.
+ Because their losing periods are usually at different times.
= The average return is about the same, but fluctuation is considerably smaller.
??`,
      traps: R`A good company is a good investment :: Only if it is better than the price assumes.
A quantitative strategy is objective :: People have chosen the characteristics, the data and the period.
Someone who has beaten the market for three years has the right style for the next three :: Usually one hires the style that has just finished.`,
      try: R`Offer 30 in cash, price before 21, now 28.2, closing in half a year. (a) Implied probability? (b) Return if it succeeds, per year (simple)? (c) Loss if it fails?
++ Solution
1. $(28.2-21)/(30-21)=80\%$.
2. $1.8/28.2=6.4\%$ in half a year, about 12.8% a year.
3. $7.2/28.2=-25.5\%$. Many small gains, a rare large loss: the same shape as with sold options.
++`,
      sum: R`1. A price contains an opinion, and active investing means holding a well-founded different one.
2. Fundamental managers know much about few companies, quantitative ones a little about many.
3. Styles such as value, growth and momentum are standing opinions about the errors of others.
4. A rule that combines different characteristics fluctuates less than each one alone.
5. The true style is shown by holdings and returns, not by the brochure.`,
      sym: R`p | Probability p | That the takeover succeeds, as contained in the price.`,
      viz: { poVoucher: root => Z.bars(root, { title: 'What does the price believe, what do you believe?', note: '50 if the takeover succeeds, 38 if it fails.', max: 100, sliders: [['p', 'Price of the share', 38, 50, .1, 47, f(1)], ['q', 'Your own probability', 0, 100, 1, 90, v => f(0)(v) + '%']],
        rows: v => [['Probability in the price', 100 * (v.p - 38) / 12, f(0)(100 * (v.p - 38) / 12) + '%', C.hot], ['Your probability', v.q, f(0)(v.q) + '%', C.water]],
        out: v => { const w = 38 + 12 * v.q / 100; return `<span>For you the share is worth <b>${f(1)(w)}</b>, it costs ${f(1)(v.p)}. ${Math.abs(w - v.p) < .15 ? 'You agree with the market: nothing to do.' : w > v.p ? `<b style="color:${C.ok}">Buy.</b> Average gain ${f(1)(w - v.p)}.` : `<b style="color:${C.bad}">Stay away or sell.</b> It is ${f(1)(v.p - w)} too dear.`}</span>`; } }), poStyle: root => G(root, 'Two styles and their mixture', 'Schematic cumulative additional return against the market', { x: [0, 20, 'Years'], y: [-20, 60, 'Lead over the market, %'] }, [
        ['Value', t => 1.8 * t + 12 * Math.sin(t / 3.1), 'Value', 'Long phases of splendour, then ten years of torment.'],
        ['Momentum', t => 1.8 * t - 12 * Math.sin(t / 3.1), 'Momentum', 'Just as good on average, but it shines when value suffers.'],
        ['Half and half', t => 1.8 * t, 'Both together', 'The same lead with much less torment. In reality the balance is of course not so perfect.']]) }
    },
    construct: {
      before: R`- How risk and correlation work together: [several random variables](@quant:multi).
- Information ratio and transfer coefficient: [active management in theory](@port:active).`,
      ask: R`You have three ideas. **X**: 2% additional return, volatility 20%. **Y**: 3%, but volatility 40%. **Z**: 2%, volatility 20%. **Do you put most into Y because it promises most? And does it matter that X and Z are both oil companies?**`,
      like: R`**Three children and one cake with sugar.** Three ideas want to have money from you. Child Y shouts loudest: "I bring 3!" But Y also runs around the most. How much room do you give to somebody who runs around? If you give *half as much*, you get half the pleasure, but only **a quarter of the chaos**. So the calm children get the larger piece, although they promise less.

Then you notice that X and Z are twins and always do the same thing. Two twins are not two opinions.

<viz poKids>`,
      steps: R`### Step 1. First without relatives
Suppose that the three have nothing to do with each other. Then the best rule is: *position proportional to promise divided by variance*.
%% How large should each be?
\frac{2}{20^2}=0.0050 || X, and Z just the same.
\frac{3}{40^2}=0.0019 || Y: promises one and a half times as much but has four times the variance.
42\%,\ 16\%,\ 42\% || Divided by the sum.
%%
**Y gets the least.** Why the square? A position half as large still brings half the gain, but only a quarter of the variance. So one can afford more of what is calm.

### Step 2. Now the relatives
X and Z have a correlation of 0.8: both live off the oil price. Then together they are hardly more than *one* idea. The calculation gives 37%, 25%, 37%. Y gains, because it is the only one that is different.

### Step 3. Compare with "all the same"
| Portfolio | Additional return | Risk | Ratio |
|---|---|---|---|
| One third each, independent | 2.3% | 16.3% | 0.143 |
| Weighted by promise/variance | 2.2% | 13.5% | **0.160** |

The same ideas, 12% better just by the weights.

### Step 4. Costs decide what is an idea at all
Buying and selling costs 1.2% for X. The idea brings 2%. If it takes a year, 0.8 remain. If it only lasts for a quarter and one has to look for a new one four times a year, it loses. So for each idea: *promise minus costs of implementation*.

### Step 5. What you may not say when you may not sell short
You consider company W to be hopeless. It has a weight of 0.1% in the index. Without short selling you can hold 0% instead of 0.1%. That is all you can express. Your best negative ideas are lost.
| Construction | Purchases | Short sales | Market risk |
|---|---|---|---|
| Long only | 100 | 0 | 1 |
| **130/30** | 130 | 30 | 1 |
| Market-neutral | 100 | 100 | 0 |

With 130/30 one sells 30 of the hopeless ones and buys 30 more of the good ones with the money.

### Step 6. Short selling is not buying backwards
<viz poShort>
A share bought at 100 that falls becomes *smaller* in the portfolio: it hurts less and less. A share sold short that rises becomes *larger*: it hurts more and more. In January 2021 the shares of GameStop rose from 20 to over 300 within weeks. Those who had sold short at 20 lost more than 14 times their stake. In addition there are lending fees, and the lender may demand the share back. So keep short positions smaller and more numerous.

### Step 7. Capacity
With 100 million you buy a small company without anyone noticing. With 10 billion you move the price yourself, and your 2% disappears in your own footsteps. Many excellent track records come from the time when the fund was small.`,
      map: R`| With the children | Portfolio construction | Our number |
|---|---|---|
| What each one promises | additional return | 2, 3, 2 |
| How much they run around, squared | variance | $20^2$, $40^2$, $20^2$ |
| Size of the piece | promise divided by variance | 42, 16, 42% |
| Twins | correlation 0.8 of X and Z | 37, 25, 37% |

**The balloon and the stone.** A share you have bought and that falls is a stone that *shrinks* in your hand: it hurts less and less. A share sold short that rises is a balloon that is being pumped up while you hold it: the longer you wait, the larger the share of the room it takes up. Therefore stones may be large, balloons must be small.

> Where the picture stops being true: children can be asked what they promise. The promise of a share is your own guess, and those that promise most are usually guessed worst.`,
      check: R`?? Two ideas promise the same, one has double the volatility. How do the positions relate (independent)?
- 1 to 2
+ 1 to 4
- Equal
= Position is proportional to promise divided by variance, and variance is the square.
??
?? A new idea with a low promise but with a negative correlation to the rest. What do you do?
- Leave it out, too low.
+ Include it, it makes everything else more bearable.
= It lowers total risk, so the others can be larger.
??
?? Which statement about a market-neutral fund is right?
- It has no risk.
+ It earns if its purchases do better than its short sales, whatever the market does.
- It earns when the market falls.
= The risk of being wrong in the selection remains, as well as that of borrowing the shares.
??`,
      traps: R`The greatest conviction gets the greatest weight :: Conviction divided by variance. A wild share needs four times the conviction for the same weight.
Twenty ideas are twenty bets :: If fifteen depend on the oil price, there are about six.
A short sale can lose 100% at most :: This applies to a purchase. With a short sale there is no limit.`,
      try: R`Ideas: P 1.5% with volatility 15%, Q 4% with volatility 40%, independent. (a) Relation of the positions? (b) Weights? (c) Which contributes more to the additional return?
++ Solution
1. $1.5/225=0.00667$ and $4/1600=0.0025$, that is 2.67 to 1.
2. 73% and 27%.
3. P: $0.73\cdot1.5=1.09$, Q: $0.27\cdot4=1.09$. Equal, since both have the same ratio of promise to volatility (0.10).
++`,
      sum: R`1. Portfolio construction turns ideas into positions and can improve the result without a single new idea.
2. Independent ideas get weights proportional to promise divided by variance.
3. Related ideas count as one and must share their weight.
4. Without short sales half of the knowledge remains unused, with short sales come unlimited losses and fees.
5. Costs and one's own size limit what can be earned with an idea.`,
      viz: { poKids: root => (() => { const w = v => { const m = [2, v.y, 2], s = [20, v.s, 20], r = v.r, d = 400 * (1 - r * r), a = (2 * 400 - r * 400 * 2) / (400 * d), x = Math.max(0, a), y = m[1] / s[1] ** 2, t = 2 * x + y; return [x / t, y / t, x / t]; }; Z.bars(root, { title: 'How large is each piece?', note: 'X and Z promise 2% with a volatility of 20%.', max: 60, sliders: [['y', 'Y promises', 1, 8, .5, 3, v => f(1)(v) + '%'], ['s', 'Volatility of Y', 10, 60, 1, 40, v => f(0)(v) + '%'], ['r', 'How alike X and Z are', 0, .95, .05, 0, f(2)]],
        rows: v => { const q = w(v).map(x => 100 * x); return [['X', q[0], f(0)(q[0]) + '%', C.water], ['Y', q[1], f(0)(q[1]) + '%', C.hot], ['Z', q[2], f(0)(q[2]) + '%', C.water]]; },
        out: v => `<span>Promise divided by variance: X ${f(4)(2 / 400)}, Y ${f(4)(v.y / v.s ** 2)}. ${v.r > .5 ? 'The twins share a piece, so Y gets more.' : ''}</span>` }); })(), poShort: root => G(root, 'A purchase and a short sale, both going wrong or right', '100 each at the start', { x: [0, 300, 'Share price later (100 at the start)'], y: [-200, 200, 'Gain or loss'], vline: 100 }, [
        ['Bought', x => x - 100, 'The purchase', 'The worst case is −100, at a price of zero. Upwards there is no limit.'],
        ['Sold short', x => 100 - x, 'The short sale', 'The mirror image: the best case is +100, and at a price of 300 it is −200. The loss has no floor.']]) }
    },
    fimanage: {
      before: R`- Duration, convexity and immunisation: [interest rate risk](@bonds:duration).
- Spot and forward rates: [the term structure](@bonds:curve).`,
      ask: R`An insurer must pay **100 million in exactly seven years**. The rate is **4%** for all maturities. There is no bond that matures in seven years, only zero-coupon bonds with **3** and **10** years. **How can the insurer be sure of having the 100 million, whatever rates do?**`,
      like: R`**Two friends who arrive too early and too late.** You must be at the station in exactly seven hours, but there are only trains with three and with ten hours. If you take one of each, your *average* arrival is right. But why does it help? Because their mistakes are opposite. When rates fall, the early money earns less when reinvested, and the late bond can be sold at a higher price. When rates rise, it is the other way round. **One friend always has exactly the money that the other lacks.**

It works only if the mixture has its centre of gravity at seven. Change it and let rates jump:

<viz poTrain>`,
      steps: R`### Step 1. How much money is needed today?
$100/1.04^7=75.99$ million. If all of it could be invested for seven years at 4%, the matter would be settled.

### Step 2. Why not simply take the three-year bond?
After three years one would have to reinvest at an unknown rate. If rates fall to 2%, about 6.5 million (in today's value) are missing. And with the ten-year bond? One would have to sell it after seven years at an unknown price. With rising rates money would be missing there. The two mistakes are **opposite**. So mix.

### Step 3. The mixture
The average waiting time (duration) must be seven years.
%% Weights
3w+10(1-w)=7 || w is the share of the three-year bond.
w=\tfrac{3}{7}=42.9\% || Solve.
32.57\text{ m and }43.42\text{ m} || Invested in the 3-year and the 10-year bond.
%%

### Step 4. The test
| Rates jump to | Value of the bonds | Value of the obligation | Difference |
|---|---|---|---|
| 2% | 87.25 | 87.06 | **+0.20** |
| 3% | 81.35 | 81.31 | +0.05 |
| 4% | 75.99 | 75.99 | 0 |
| 5% | 71.11 | 71.07 | +0.04 |
| 6% | 66.65 | 66.51 | +0.15 |

Never a shortfall. Even a small gain in both directions, as two payments apart from each other have more **convexity** than a single one.

<viz poImm>

### Step 5. Where is the catch?
**First**, the rates must move *together*. If the short rate falls to 3% and the long one rises to 5%, 3 million are missing. The further apart the bonds, the greater this danger. This is the price of the additional convexity.
**Second**, tomorrow the durations are no longer right: one has to adjust regularly.
**Third**, bonds can default.
Whoever wants none of this buys bonds whose payments fall exactly on the due dates (**cash-flow matching**): more expensive, rigid, restful.

### Step 6. The language of the trade: BPV
How much does the obligation change per basis point? $75.99\text{ m}\cdot\frac{7}{1.04}\cdot0.0001=51{,}148$. The bonds must have the same **basis point value**. If they have less, one fills the gap with futures.

### Step 7. The other task: beat an index
Here there is no due date but a yardstick. There are only five levers.
| Lever | When does it bring something? |
|---|---|
| Duration longer or shorter than the index | when one is right about the level of rates |
| Position on the curve (middle or both ends) | when the *shape* changes |
| More corporate bonds | most of the time, until a crisis |
| Selection of individual bonds | with good analysis |
| **Rolling down** the curve | with a steep and quiet curve |

And an often forgotten one: *not having to sell*. Of 50,000 bonds most do not trade at all on a given day.`,
      map: R`| On the railway | Immunisation | Our number |
|---|---|---|
| Must be there in seven hours | due date | 7 years |
| Early and late train | 3-year and 10-year bond | 42.9% and 57.1% |
| Average arrival | duration | 7 |
| Mistakes that cancel | reinvestment against price | never a shortfall |
| A small gift with every jump | convexity | +0.20 |

**A tailor's order instead.** Whoever wants no mathematics buys for each due date a bond that pays on exactly that day. This is *cash-flow matching*: made to measure, dearer, and it never needs adjusting.

> Where the picture stops being true: both trains run on the same line. If only short rates move (*twist*), one friend loses without the other gaining.`,
      check: R`?? The insurer holds only 10-year bonds. Which change of rates is dangerous?
+ Rising
- Falling
- None
= The bonds lose more (duration 10) than the obligation (duration 7).
??
?? Two immunised portfolios: A with 6 and 8 years, B with 1 and 15 years. Which has the higher risk from a twist of the curve?
- A
+ B
= The more the payments are spread around the due date, the more the shape of the curve matters.
??
?? Assets have a BPV of 40,000, obligations 51,000. What does this mean?
- The insurer is over-protected.
+ If rates fall, obligations rise faster than assets, so duration has to be added.
= The gap is 11,000 per basis point. A fall of 100 basis points would cost about 1.1 million.
??`,
      traps: R`Same duration, so protected against everything :: Only against small parallel movements, and only until the next adjustment.
A higher yield than the obligation needs is a gain :: Usually it is a reward for credit risk. Then the plan contains a danger that immunisation does not cover.
The index of bonds is a natural portfolio :: It is weighted by debt: whoever owes most has the greatest weight.`,
      try: R`Obligation: 50 million in five years, rate 3%. Available: zero-coupon bonds with 2 and 9 years. (a) Present value? (b) Weights? (c) Amounts?
++ Solution
1. $50/1.03^5=43.13$ million.
2. $2w+9(1-w)=5$, so $w=4/7=57.1\%$.
3. 24.65 million in the 2-year and 18.49 million in the 9-year bond.
++`,
      sum: R`1. Bond management is about time: when does money come, when is it needed?
2. If assets and obligation have the same value and duration, small parallel changes in rates do not matter.
3. A portfolio with spread payments gains a little from large parallel moves but suffers when the curve twists.
4. Cash-flow matching is safer, but more expensive and rigid.
5. Whoever wants to beat an index has five levers: duration, curve, credit, selection and rolling down.`,
      sym: R`w | Share w of the 3-year bond | How much of the money goes into the short bond.`,
      viz: { poTrain: root => (() => { const V = (w, y) => { const a = 75.99 * w, b = 75.99 * (1 - w), z = 1 + y / 100; return [a * (1.04 / z) ** 3, b * (1.04 / z) ** 10, 100 / z ** 7]; }; Z.scale(root, { title: 'Bonds against obligation', note: '100 million are due in seven years. Rate at the start: 4%.', names: ['3 and 10 years', 'Obligation'], max: 100, sens: 14, eps: .22, sliders: [['w', 'Share of the three-year bond', 0, 100, .1, 80, v => f(1)(v) + '%'], ['y', 'Rates jump to', 1, 8, .1, 4, v => f(1)(v) + '%']], buttons: [['Centre of gravity at 7 years', (s, show, go) => go({ w: 42.9 })]],
        left: v => { const r = V(v.w / 100, v.y); return [['3 years', r[0], C.water], ['10 years', r[1], C.hot]]; }, right: v => [['due', V(.4, v.y)[2], C.soft]],
        out: v => { const r = V(v.w / 100, v.y), d = r[0] + r[1] - r[2]; return `<span>Duration of the bonds: <b>${f(1)(3 * v.w / 100 + 10 * (1 - v.w / 100))}</b> years. Difference: <b style="color:${d < -.05 ? C.bad : C.ok}">${sg(2)(d)} million</b>.</span>`; } }); })(), poImm: root => { const PV = 75.9918; G(root, 'Surplus or shortfall?', 'Value of the bonds minus value of the obligation, in millions', { x: [1, 7, 'New level of rates, %'], y: [-12, 12, 'Difference, m'], vline: 4 }, [
        ['Only 3-year bond', y => PV * (1.04 / (1 + y / 100)) ** 3 - 100 / (1 + y / 100) ** 7, 'Too short', 'Falling rates lead to a shortfall, since the obligation becomes dearer faster than the bond.'],
        ['Only 10-year bond', y => PV * (1.04 / (1 + y / 100)) ** 10 - 100 / (1 + y / 100) ** 7, 'Too long', 'Just the other way round: rising rates are dangerous.'],
        ['3/7 and 4/7', y => 3 / 7 * PV * (1.04 / (1 + y / 100)) ** 3 + 4 / 7 * PV * (1.04 / (1 + y / 100)) ** 10 - 100 / (1 + y / 100) ** 7, 'The mixture', 'It touches zero at 4% and lies slightly above it everywhere else.']]); } }
    },
    trade: {
      before: R`- Bid and ask prices, order book: [markets and how trading works](@equity:markets).`,
      ask: R`At 9 o'clock a fund manager decides to buy **100,000 shares**. The price is **50.00**. The trader starts at 10, when it is 50.10. He gets **60,000 at 50.20** and **20,000 at 50.45**. The remaining 20,000 were not bought. In the evening the price is **50.80**. The commission was 0.01 per share. **What did trading cost?** The bill shows 800. The truth is 37,800.`,
      like: R`**The person who empties the fruit stall.** You want to buy 60,000 apples. The first 5,000 cost 50.12, for the next the trader opens a new crate for 50.15. Other traders notice that somebody is hungry and change their price tags. So buy slowly? Then it may be that at noon everybody hears the harvest is bad, and the price runs away from you.

**Fast costs footprints, slow costs time.** Between them is a pace at which the sum is smallest, and it depends on how quickly your news gets old:

<viz poPace>`,
      steps: R`### Step 1. The perfect world as a yardstick
Imagine a portfolio on paper that bought all 100,000 at the moment of the decision at 50.00, without costs.
%% Paper against reality
100{,}000\cdot0.80=80{,}000 || Gain of the paper portfolio in the evening.
60{,}000\cdot0.60+20{,}000\cdot0.35-800=42{,}200 || Real gain.
80{,}000-42{,}200=37{,}800 || The difference: **implementation shortfall**.
\frac{37{,}800}{5{,}000{,}000}=0.76\% || Relative to the planned amount: 76 basis points.
%%

### Step 2. Where did it go?
| Part | Calculation | Amount |
|---|---|---|
| **Delay** from 9 to 10 | 80,000 · 0.10 | 8,000 |
| **Market impact** and spread | 60,000 · 0.10 + 20,000 · 0.35 | 13,000 |
| **Not bought** (opportunity) | 20,000 · 0.80 | 16,000 |
| **Commission** | 80,000 · 0.01 | 800 |
| Together | | **37,800** |

> The largest item is what was *not* done. No other measure shows this.

### Step 3. Why did the price climb while buying?
In the order book there are perhaps 5,000 shares on offer at 50.12, 8,000 at 50.15, and so on. Whoever wants 60,000 eats their way up. Others notice that somebody is hungry and raise their prices. A rule of thumb: the impact grows with the *root* of the size relative to daily trading.

### Step 4. The trader's dilemma
**Fast**: large impact. **Slow**: the price may run away. So the right speed depends on *why* you are trading.
| Reason | How long does the advantage last? | Speed |
|---|---|---|
| news that everybody will know tomorrow | hours | fast |
| cheap share, long-term idea | months | slow |
| rebalancing | not at all | slow, as cheaply as possible |
| client needs money | until tomorrow | fixed |

<viz poTrade>

### Step 5. Orders to a machine
| Algorithm | Instruction | Weakness |
|---|---|---|
| **TWAP** | evenly over time | ignores volume |
| **VWAP** | like the volume of the day | predictable |
| **Participation** | always 10% of current trading | end unknown |
| **Arrival price** | hurry at the beginning, then slower | higher impact |
| **Dark pool** | hidden, only at the middle price | perhaps nobody comes |

### Step 6. Which reference is honest?
- *Closing price*: can be influenced by trading at the end.
- *Average of the day (VWAP)*: if you are 40% of the day's trading, the average is your own price. You compare yourself with yourself.
- *Price at the decision*: cannot be embellished. Therefore the shortfall is the standard.`,
      map: R`| At the market | Trading costs | Our number |
|---|---|---|
| Going to the market an hour late | delay | 8,000 |
| Emptying one crate after the other | market impact | 13,000 |
| Apples that you did not get | opportunity cost | 16,000 |
| The bag | commission | 800 |
| Compared with the shopping list | implementation shortfall | 37,800 |

**Marking your own homework.** "I bought cheaper than the average of the day!" If you were 40% of the day's trading, the average *is* you. An honest yardstick is the price at the moment when you wrote the shopping list, because nobody can move it afterwards.

> Where the picture stops being true: at the market you can see the crates. In the stock market most of the supply is hidden, and it hides from precisely those who buy a lot.`,
      check: R`?? A trader always beats the VWAP. Orders take three days on average, and prices usually run away. What is wrong?
+ The reference hides the costs of waiting.
- Nothing, a good trader.
- The VWAP is calculated wrongly.
= Compared with the price at the time of the decision the picture would be a different one.
??
?? You want to buy 30% of the average daily volume, and you have no hurry. What do you do?
- One market order in the morning
+ Spread it over several days, about 10% of trading each
- One limit order for everything, visible to all
= The impact grows with the share of trading. Showing the whole order invites others to run ahead.
??
?? What does it mean if the shortfall is negative?
+ Prices moved in your favour while you were waiting.
- A miscalculation
- That there were no costs
= This happens by chance. Only the average over many orders says something about the quality of trading.
??`,
      traps: R`Commission-free trading is free :: The spread and the impact remain. For large orders they are ten times as high as commissions.
An order that was not executed costs nothing :: It costs the gain that you had expected.
More speed is always better :: Without an urgent reason speed only means paying more.`,
      try: R`Decision to sell 10,000 at 20.00. Sold: 8,000 at 19.90. Closing price 19.60. Commission 0.02 per share. (a) Shortfall? (b) In basis points?
++ Solution
1. Sold shares: $8{,}000\cdot0.10=800$. Not sold: $2{,}000\cdot0.40=800$. Commission: 160. Together 1,760.
2. $1{,}760/200{,}000=0.88\%$: 88 basis points.
++`,
      sum: R`1. The visible commission is the smallest part of trading costs.
2. The implementation shortfall compares reality with a paper portfolio at the moment of decision.
3. It consists of delay, market impact, missed trades and commissions.
4. Haste costs impact, patience costs risk, and the reason for trading decides which is worse.
5. Algorithms divide orders, but none of them removes the dilemma.`,
      viz: { poPace: root => (() => { const I = v => 60 / Math.sqrt(v.h), D = v => v.u * v.h / 2; Z.bars(root, { title: 'How many hours for the purchase?', note: 'Costs in basis points for a large order, a simplified model.', max: 130, sliders: [['h', 'You take … hours', .5, 16, .5, 1, f(1)], ['u', 'The price runs away per hour', 0, 30, 1, 4, v => f(0)(v) + ' bp']], buttons: [['Best pace', (s, show, go) => go({ h: Math.min(16, Math.max(.5, (60 / Math.max(.01, s.u.value)) ** (2 / 3))) })]],
        rows: v => [['Footprints: market impact', I(v), f(0)(I(v)) + ' bp', C.bad], ['Running away: delay', D(v), f(0)(D(v)) + ' bp', C.hot], ['Together', I(v) + D(v), f(0)(I(v) + D(v)) + ' bp', C.ink]],
        out: v => `<span>${v.u < 2 ? 'Nobody knows your news: take your time.' : v.u > 15 ? 'Everybody will know it soon: hurry.' : 'In between: neither rush nor dawdle.'}</span>` }); })(), poTrade: root => G(root, 'Fast or slow?', 'Schematic costs of an order in basis points', { x: [.3, 8, 'Hours until the order is complete'], y: [0, 120, 'Costs, basis points'] }, [
        ['Impact', h => 45 / sq(h), 'The cost of haste', 'The more time, the less one moves the price.'],
        ['Risk of waiting', h => 11 * sq(h) + 2 * h, 'The cost of patience', 'The longer one waits, the further the price can run away.'],
        ['Both together', h => 45 / sq(h) + 11 * sq(h) + 2 * h, 'The sum', 'It is lowest after about three hours. With urgent news the second curve is steeper, and the best point moves to the left.']]) }
    },
    perf: {
      before: R`- Time- and money-weighted returns: [returns](@quant:returns).
- The standard error of an average: [from the sample to the population](@quant:sampling).`,
      ask: R`A fund started with **10 million** and earned **+40%**. Attracted by this, **986 million** flowed in. The next year brought **−10%**. The fund advertises **+12.2% a year**. **Is this correct? How much did the investors really earn? And was the manager good?** Three questions, three tools.`,
      like: R`**The restaurant and its guests.** The cook was brilliant for a year while ten guests came. Then the newspaper wrote about it, and a thousand came, and that evening the food was burnt. *How good is the cook?* You average the evenings: +40, −10. *How did the guests fare?* You ask all the guests: almost all of them had the burnt food. Both answers are correct. They answer different questions.

<viz poRest>`,
      steps: R`### Step 1. How much? Two correct answers
%% The fund and its investors
\sqrt{1.40\cdot0.90}-1=+12.2\% || **Time-weighted**: what one unit invested at the start earned per year. This is how one judges the manager, who does not decide when money comes in.
14+986=1{,}000\to900 || In money: 996 paid in, 900 left.
-9.6\%\text{ a year} || **Money-weighted**: the average investor. A loss of 96 million.
%%
The advertisement is correct, and the investors as a group have lost almost 100 million.

### Step 2. Compared with what?
A return without a yardstick says nothing. A good **benchmark** is known *in advance*, can really be bought, can be measured, and fits the style. "Better than 90% of competitors" is none of these: nobody can buy it.

### Step 3. Why? Dissecting the difference
Another fund earned **7.8%**, its benchmark **7.6%**.
| | Weight fund | Weight benchmark | Return fund | Return benchmark |
|---|---|---|---|---|
| Shares | 70% | 60% | 9% | 10% |
| Bonds | 30% | 40% | 5% | 4% |

%% Brinson attribution
0.10\cdot(10-7.6)+(-0.10)\cdot(4-7.6)=+0.60 || **Allocation**: more in shares, which did better than the average, and less in bonds. A good decision.
0.60\cdot(9-10)+0.40\cdot(5-4)=-0.20 || **Selection**: worse shares than the index, better bonds.
0.10\cdot(9-10)+(-0.10)\cdot(5-4)=-0.20 || **Interaction**: more weight precisely where the selection was poor.
0.60-0.20-0.20=0.20 || Together exactly the difference.
%%
The manager calls himself a "stock picker". But picking shares is what cost him money. He was saved by the allocation.

<viz poAttr>

### Step 4. Skill or luck?
A manager has an **information ratio** of 0.5: that is excellent. How long does it take until one can exclude chance? The proof (t-value) grows with the root of the years: $0.5\cdot\sqrt{T}=1.96$, so $T=15.4$ **years**. With 0.3: 43 years. Practically no manager is ever proven. Therefore one looks at the *process* behind the figures.

### Step 5. Risk belongs to it
| Measure | Divides the excess return by | Useful when |
|---|---|---|
| **Sharpe** | total fluctuation | the fund is all you have |
| **Treynor** | beta | it is one of many |
| **Information ratio** | deviation from the benchmark | you judge an active manager |
| **Sortino** | only downward fluctuation | returns are lopsided |
| **Maximum drawdown** | not a ratio: largest fall from a peak | you want to know what one has to endure |

**Capture ratios** are easy to understand: in rising months the fund takes 90% of the market, in falling ones 70%. Good: it loses less than it leaves out.`,
      map: R`| In the restaurant | Performance | Our number |
|---|---|---|
| Average of the evenings | time-weighted return | +12.2% |
| What the guests ate | money-weighted return | −9.6% |
| Choosing the menu | allocation | +0.60 |
| Cooking the dishes | selection | −0.20 |
| More of precisely the burnt dish | interaction | −0.20 |

**The archer.** Three hits out of three may be luck. How many shots do you need to be sure? The certainty grows with the *root* of the number. To be twice as sure, you have to watch four times as long. With an information ratio of 0.5, watching takes 15 years, and by then the archer has retired.

> Where the picture stops being true: guests do not spoil the soup by coming. A fund that grows a hundredfold can no longer cook the same dish.`,
      check: R`?? A pension fund withdraws half of its money just before a crash. Which figure is right for judging the manager?
+ Time-weighted
- Money-weighted
= The withdrawal was the client's decision. The manager is not responsible for its timing.
??
?? Allocation −0.4, selection +1.1. What do you say to the board?
- The manager should be dismissed.
+ The manager picks well but should leave the weighting of industries to somebody else.
- Everything is fine.
= This is what attribution is for: it shows *which* decision creates value.
??
?? A fund with a Sharpe ratio of 2 sells insurance against crashes, and there has been no crash for five years. What do you think?
- Outstanding
+ The risk has not yet shown itself, and the ratio cannot see it.
= The Sharpe ratio only knows fluctuations that have happened. Here the largest loss is still ahead.
??`,
      traps: R`Average yearly return +25% (after +100% and −50%) :: The money has not grown at all. Returns are multiplied.
Three good years are proof :: With an information ratio of 0.5 the probability of three years in total above the benchmark is 81%, and by pure chance it is still 50%.
A small deviation from the benchmark means quality :: It can also mean that you pay active fees for an index fund.`,
      try: R`Fund: 50% shares with 12%, 50% bonds with 3%. Benchmark: 60/40 with 10% and 3%. (a) Both returns? (b) Allocation? (c) Selection and interaction?
++ Solution
1. Fund 7.5%, benchmark 7.2%.
2. $-0.1\cdot(10-7.2)+0.1\cdot(3-7.2)=-0.28-0.42=-0.70$.
3. Selection $0.6\cdot2+0=1.20$. Interaction $-0.1\cdot2=-0.20$. Together $+0.30$. Good picker, unfortunate weighting.
++`,
      sum: R`1. The time-weighted return judges the manager, the money-weighted return describes the investors.
2. A benchmark must be known in advance and investable, otherwise it is not a yardstick.
3. Attribution splits the difference into allocation, selection and interaction, and so shows which decisions helped.
4. Even excellent skill takes decades to be proven statistically.
5. Every ratio only sees risks that have already shown themselves.`,
      sym: R`T | Number of years T | How long the record must be until chance can be excluded with 95%.`,
      viz: { poRest: root => (() => { const irr = v => { const e = (10 * 1.4 + v.m) * (1 + v.b / 100); let lo = -.99, hi = 3; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; 10 * (1 + m) ** 2 + v.m * (1 + m) > e ? hi = m : lo = m; } return 100 * lo; }; Z.bars(root, { title: 'The cook and the guests', note: 'First year +40% with 10 million. Then new money comes in.', signed: true, max: 45, sliders: [['m', 'New money after the first year, millions', 0, 1000, 2, 986, f(0)], ['b', 'Second year', -40, 40, 1, -10, v => sg(0)(v) + '%']],
        rows: v => { const t = 100 * (Math.sqrt(1.4 * (1 + v.b / 100)) - 1), i = irr(v); return [['The cook: time-weighted', t, sg(1)(t) + '%', C.ok], ['The guests: money-weighted', i, sg(1)(i) + '%', i < 0 ? C.bad : C.water]]; },
        out: v => { const g = (14 + v.m) * (1 + v.b / 100) - 10 - v.m; return `<span>All guests together: <b>${sg(0)(g)} million</b>. ${v.m < 3 ? 'Without new guests both numbers are the same.' : ''}</span>`; } }); })(), poAttr: root => W(root, 'From the benchmark to the fund', 'In percentage points', [
        ['The benchmark', '60% of 10 plus 40% of 4.', 'Benchmark', '7.6', 93],
        ['Allocation', 'More in the winner, less in the loser.', '+ allocation 0.6', '8.2', 100],
        ['Selection', 'The shares he picked lagged behind by a full point.', '− selection 0.2', '8.0', 97],
        ['Interaction', 'And he had more of precisely these shares.', '− interaction 0.2 = fund', '7.8', 95]]) }
    },
    manager: {
      before: R`- What an information ratio is and how long proof takes: [measuring performance](@port:perf).
- Bayes' formula: [probability](@quant:probability).`,
      ask: R`You are to choose a manager. From experience **20 of 100** really have skill. You only consider those who have beaten the index over the **past three years**. **How many of these have skill?** Then: a manager charges **2% plus 20% of gains**. **What is the second part worth, even if the manager can do nothing?**`,
      like: R`**Twenty real dowsers.** In a village a hundred people claim that they can find water with a rod. Twenty of them really can. You let all of them dig three times and invite those who found water. Of the good ones most are there. But of the eighty others so many had *luck* that they are in the majority at your table!

It is not the test that is bad. There are simply **so many more** who cannot do it. Change the village and the length of the test:

<viz poRod>`,
      steps: R`### Step 1. What three good years say
A skilled manager (information ratio 0.5) is ahead after three years with a probability of 81%. One without skill, burdened by fees, with 36%.
%% Count 1,000 managers
200\cdot0.81=162 || Skilled and ahead.
800\cdot0.36=288 || Without skill and ahead anyway.
\frac{162}{162+288}=36\% || Of those with a good record hardly more than a third have skill.
%%
Better than 20%, but you will still be wrong in two of three cases. So the record alone is a weak guide.

### Step 2. What comes before the results
| Question | A good answer | A warning sign |
|---|---|---|
| **Philosophy**: why are prices wrong, and why do you see it? | one clear sentence | "we find good companies" |
| **Process**: how does it become a portfolio? | repeatable steps | the genius decides |
| **People**: who does it, do they stay? | own money in the fund | the founder has just left |
| **Portfolio**: does it contain what was promised? | yes | a value fund with growth shares |

Results come last, as a check: do they look as the process would lead one to expect? A value manager who shines in a growth boom should make you suspicious.

### Step 3. Two mistakes, unequally painful
**Type I**: hiring a poor one. Visible, embarrassing, expensive. **Type II**: rejecting or dismissing a good one. Nobody ever learns of it. So committees prefer well-known names and dismiss after bad years. Studies of thousands of decisions found: on average the *dismissed* afterwards did better than those hired in their place. Luck turns for both.

### Step 4. The performance fee is an option
100 million, volatility 20%, no skill at all, that is, an expected gain of zero. The manager gets 20% of gains.
%% A right without a duty
0.4\cdot20\%\cdot100=8\text{ m} || Average gain if one counts losses as zero (about 0.4 times the volatility).
0.20\cdot8=1.6\text{ m} || Expected fee: 1.6% a year, for nothing.
0.20\cdot16=3.2\text{ m} || And with double the volatility it doubles.
%%
> The manager holds a call option on your money: takes part in gains, not in losses. More risk makes it more valuable, for the manager.

<viz poFeeOpt>

### Step 5. How one tames it
- **High-water mark**: a fee only on gains above the previous peak. Otherwise you pay twice for the same climb.
- **Hurdle**: only on what exceeds, for example, the interest rate.
- **Own money** of the manager in the fund: then losses hurt him too.
- **Clawback** and longer periods.

### Step 6. When should you part?
Not because of a bad year. But when the *reason for hiring* no longer applies: people leave, the style drifts, assets have grown too much. Write these reasons down on the day of hiring.`,
      map: R`| In the village | Choosing a manager | Our number |
|---|---|---|
| Those who really can | share with skill | 20% |
| Found water and can do it | skilled and ahead | 162 of 1,000 |
| Found water by luck | without skill and ahead | 288 of 1,000 |
| Share of real dowsers at the table | after three good years | 36% |

**The friend with whom you go to the horse races.** You give him 100 and say: "Of the winnings you get a fifth." If he loses, he pays nothing. Which horse does he bet on? The *wildest*. For him, losing costs nothing and winning a lot. A performance fee is exactly this offer, and it is worth more, the more the horse kicks. With his own 100 on the same horse he suddenly chooses differently.

> Where the picture stops being true: water is there or it is not. Even a skilled manager has bad years, and even afterwards you do not know which kind you had.`,
      check: R`?? A manager with a high-water mark has fallen from 100 to 60. What can happen?
+ The manager closes the fund and opens a new one, since no fee is in sight.
- The manager works for free with full energy.
- The fee is paid anyway.
= From 60 to 100 a rise of 67% is needed before a fee is due. This protection therefore has a weak spot.
??
?? You interview 50 managers and hire the one with the best five years. Which effect do you underestimate?
- Type II error
+ The best of 50 is mostly the luckiest.
- Survivorship bias alone
= The maximum of many random numbers is always impressive. See [backtesting](@port:backtest).
??
?? Which fee fits a manager who should *not* collect as much money as possible?
- Fixed percentage of assets
+ A low fixed fee and a performance fee with protection
- A high entrance fee
= A fixed percentage rewards size, and size destroys performance in small markets.
??`,
      traps: R`The best quarter of the past five years is the best choice for the next five :: Barely more than a quarter of them are in the top quarter again. This is almost chance.
Low fees are a sign of poor quality :: Fees are the only thing about future returns that is certain. On average cheaper funds do better.
A performance fee makes manager and client partners :: Only in gains. In losses the client stands alone.`,
      try: R`A fund of 50 million, fee 1.5% and 20% of gains, high-water mark 50. Year 1: +20% before fees. Year 2: −10%. Performance fees only on what is left after the fixed fee (fixed fee on the assets at the start of the year). (a) Fees in year 1? (b) In year 2?
++ Solution
1. Fixed: 0.75. Gain 10, after the fixed fee 9.25, of which 20%: 1.85. Together 2.60. End: 57.40, the new high-water mark.
2. Fixed: 0.86. Loss of 5.74, so no performance fee. End: 50.80.
3. Over two years the investor has gained 0.80, the manager 3.46.
++`,
      sum: R`1. A good record raises the probability of skill only moderately, since many without skill are also ahead by luck.
2. Philosophy, process, people and portfolio should fit together, and results serve as a check.
3. Hiring a poor manager is visible, dismissing a good one is not, so committees make the second mistake more often.
4. A performance fee is an option on the client's money and rewards risk.
5. High-water mark, hurdle and own money limit this incentive.`,
      viz: { poRod: root => (() => { const P = (ir, t) => KTPlot.normCdf(ir * Math.sqrt(t)); Z.crowd(root, { title: 'Who sits at your table?', note: '100 managers. The skilled have an information ratio of 0.5, the others lose about 0.2 through fees.', sliders: [['g', 'Really skilled, of 100', 1, 80, 1, 20, f(0)], ['t', 'Years of track record', 1, 20, 1, 3, f(0)]],
        groups: v => { const a = v.g * P(.5, v.t), b = (100 - v.g) * P(-.207, v.t); return [['Skilled and ahead', a, C.ok], ['Only lucky and ahead', b, C.bad], ['Skilled, but behind', v.g - a, C.hot], ['Neither', 100 - v.g - b, C.line]]; },
        out: v => { const a = v.g * P(.5, v.t), b = (100 - v.g) * P(-.207, v.t); return `<span>Of those with a good record <b>${f(0)(100 * a / (a + b))}%</b> are really skilled.</span>`; } }); })(), poFeeOpt: root => G(root, 'Who gets how much?', 'Fund of 100 million, fee 2% and 20% of gains above it', { x: [-30, 40, 'Return before fees, %'], y: [-35, 40, 'Millions'], vline: 0 }, [
        ['Before fees', x => x, 'The result', 'Without fees everything belongs to the client.'],
        ['The client', x => { const g = x - 2; return g > 0 ? g * .8 : g; }, 'What is left', 'On the right the line becomes flatter, on the left it does not.'],
        ['The manager', x => 2 + Math.max(0, x - 2) * .2, 'The manager', 'Never below 2, and rising with gains. This is the picture of a call option plus a fixed salary.']]) }
    },
    gips: {
      before: R`- Time-weighted returns: [measuring performance](@port:perf).`,
      ask: R`A firm manages three accounts with the same strategy: **50 million (+8%)**, **30 million (+11%)**, **20 million (+2%)**. A brochure says: "Our strategy earned **11%**." **Which number should be there, and what else must stand beside it so that you are not deceived?**`,
      like: R`**School marks.** A school advertises: "Our pupils had an average of 1.0!" You ask, and it was *one* pupil. A decent school report needs rules that were written down **before** the exam: all pupils of the year count. Also those who left in the middle. Large classes count more than small ones. And next to the average it says how far apart the pupils were.

GIPS is nothing more than this set of rules. Choose what goes into the brochure and watch the average climb without anyone having become better:

<viz poSchool>`,
      steps: R`### Step 1. All in one pot
The third client had a bad year. The temptation is great to forget this account. The first rule therefore: all accounts with the same strategy that pay fees and are freely managed go into the same **composite**. Beforehand, by written criteria, not afterwards by result.
%% The honest average
\frac{50\cdot8+30\cdot11+20\cdot2}{100}=7.7\% || Weighted by the size of the accounts at the beginning of the year.
%%
7.7, not 11.

### Step 2. How different were the clients' experiences?
%% Dispersion
\sqrt{0.5\cdot0.3^2+0.3\cdot3.3^2+0.2\cdot5.7^2}=3.1\% || Asset-weighted standard deviation of the three accounts around 7.7.
%%
That is a lot for "the same strategy". One should ask why the third client was treated differently. The average alone would have hidden this question.

### Step 3. The whole firm, not a product
"The good department complies with the standards, the poor one is a different firm": this is not possible. The **firm** is defined as it appears to the public. And nobody can comply "partly".

### Step 4. A history that has not been chosen
At least five years (or since inception), growing to ten. Accounts that have left remain in the history for the time they were there. Otherwise only the satisfied would be left.

<viz poGips>

### Step 5. What stands beside each number?
| Column | Why? |
|---|---|
| benchmark | 7.7% is good or bad only in comparison |
| number of accounts and assets | one account is no evidence |
| dispersion | how similar were the experiences? |
| volatility over three years, also of the benchmark | was more risk taken? |
| gross and net of fees | what did the client keep? |
| fee schedule, definition of the composite | what am I looking at? |

### Step 6. What GIPS does not say
It does not say that the manager is good. It only says that the figures are produced according to the same rules as those of others. **Verification** by an outsider confirms the *procedures* of the firm, not each figure. It is voluntary, and yet a large investor will hardly invite anybody without it.`,
      map: R`| At school | GIPS | Our number |
|---|---|---|
| All pupils of the year | composite | three accounts |
| Large classes count more | weighted by size | 7.7% |
| How far apart the marks are | dispersion | 3.1% |
| Those who left stay in the old reports | history of closed accounts | at least five years |
| The school inspector | verification | procedures, not each mark |

> Where the picture stops being true: a pupil's mark says something about the pupil. A return says as much about the weather on the exam day as about the manager, so the benchmark must stand beside it.`,
      check: R`?? A client forbids tobacco shares, which make up 15% of the strategy. Does the account belong in the composite?
- Yes, always
+ It depends on whether the manager can still implement the strategy freely. The firm fixes such criteria in advance.
- No, never
= Accounts without discretion stay out. But the rule must exist before the result is known.
??
?? A client left in June. What happens to the first five months?
+ They stay in the history of the composite.
- They are deleted.
= Deleting them would be survivorship bias: whoever leaves was often dissatisfied.
??
?? "Our firm complies with GIPS except for private equity." Permitted?
- Yes, with this remark
+ No. All or nothing.
= Partial compliance cannot be claimed. Otherwise everyone would exclude their weak spot.
??`,
      traps: R`A GIPS report proves quality :: It proves comparability. A poor manager can comply perfectly.
Verified means that each number has been checked :: What is checked is whether the firm has suitable procedures and applies them to composites.
A model portfolio may be put into the composite :: Only real, managed money. Hypothetical results may be shown separately at best, clearly labelled.`,
      try: R`Accounts: 40 (+6%), 40 (+7%), 20 (+3.5%). (a) Composite? (b) Simple average? (c) Which is required?
++ Solution
1. $(240+280+70)/100=5.9\%$.
2. 5.5%.
3. The asset-weighted one.
++`,
      sum: R`1. A composite contains all accounts of a strategy, chosen by rules made beforehand.
2. Its return is the asset-weighted average, and the dispersion shows how much clients' experiences differed.
3. Only a whole firm can comply, and only completely.
4. Closed accounts remain in the history, and the history must be long enough.
5. The standards make figures comparable, but they say nothing about whether a manager is good.`,
      viz: { poSchool: root => (() => { Z.bars(root, { title: 'Which accounts are in the brochure?', note: 'Three accounts, one strategy: 50 million (+8%), 30 million (+11%), 20 million (+2%).', max: 12, sliders: [['b', 'Account of 30 million, +11%', 0, 1, 1, 1, v => v > .5 ? 'shown' : 'left out'], ['a', 'Account of 50 million, +8%', 0, 1, 1, 1, v => v > .5 ? 'shown' : 'left out'], ['c', 'Account of 20 million, +2%', 0, 1, 1, 1, v => v > .5 ? 'shown' : 'left out']],
        rows: v => { const A = [[50, 8, v.a], [30, 11, v.b], [20, 2, v.c]].filter(x => x[2] > .5), t = A.reduce((s, x) => s + x[0], 0), m = t ? A.reduce((s, x) => s + x[0] * x[1], 0) / t : 0, d = t ? Math.sqrt(A.reduce((s, x) => s + x[0] / t * (x[1] - m) ** 2, 0)) : 0; return [['Advertised return', m, t ? f(1)(m) + '%' : 'none', C.hot], ['Honest return', 7.7, '7.7%', C.ok], ['How far apart the clients were', d, f(1)(d) + '%', C.water]]; },
        out: v => `<span>${v.a > .5 && v.b > .5 && v.c > .5 ? '<b>All in one pot:</b> the average is honest, and the dispersion shows that somebody fared badly.' : 'Something is missing. Look at the dispersion: it shrinks as well, so the question about the third client is never asked.'}</span>` }); })(), poGips: root => W(root, 'How a brochure becomes more beautiful', 'The same firm, more and more left out', [
        ['Honest', 'All three accounts.', 'Composite', '7.7%', 70],
        ['Forget one', '"The third had a special request." Only the first two: (400 + 330)/80.', 'Without the unhappy client', '9.1%', 83],
        ['Only the best', '"A representative account."', 'Only account 2', '11.0%', 100],
        ['Choose the period', 'And of the ten years the best three. GIPS forbids each one of these three steps.', 'Account 2, best three years', '14%', 100]]) }
    },
    macro: {
      before: R`- Expected value: [probability](@quant:probability).
- Beta: [CAPM](@port:capm).`,
      ask: R`Next year will be **good or bad**, each with probability one half. Three papers: **U** pays 120 in the bad and 80 in the good year, **S** always 100, **K** pays 60 in the bad and 140 in the good. **All three pay 100 on average. Why do they not cost the same?** The answer explains interest rates, bonds, shares and crises in one go.`,
      like: R`**A glass of water.** What is it worth? In the kitchen nothing, in the desert a fortune. The glass is the same, *the moment* is different. An investment that pays 120 in the bad year brings water into the desert. One that pays 140 in the good year brings water to the lakeside. On average both bring 100. Nobody would pay the same for them.

> The premium for shares is not a reward for bravery. It is the discount for water that is always delivered to the lake.

Set how dry the bad year is:

<viz poDesert>`,
      steps: R`### Step 1. When is money worth most?
In a bad year your income falls and you have to do without important things. An additional unit of money then is worth a lot. In a good year it buys a third dessert. Say that one unit in the bad year is felt as **1.2**, in the good one as **0.8**.

### Step 2. Calculate prices
A price is the average of the payments, weighted by how urgently they are needed, and discounted (here with 5%).
%% Three papers
\frac{0.5\cdot1.2\cdot120+0.5\cdot0.8\cdot80}{1.05}=99.0 || U, the umbrella: pays when it rains. Expensive.
\frac{0.5\cdot1.2\cdot100+0.5\cdot0.8\cdot100}{1.05}=95.2 || S, the safe one.
\frac{0.5\cdot1.2\cdot60+0.5\cdot0.8\cdot140}{1.05}=87.6 || K, the ice cream: pays when the sun is shining anyway. Cheap.
%%
### Step 3. Turn prices into returns
| Paper | Price | Average payment | Expected return | Reward for risk |
|---|---|---|---|---|
| U, like insurance or gold | 99.0 | 100 | 1.0% | **−4.0%** |
| S, like a short government bond | 95.2 | 100 | 5.0% | 0 |
| K, like shares | 87.6 | 100 | 14.1% | **+9.1%** |

> **Risk premiums are not paid for fluctuation, but for payments at the wrong time.** U fluctuates exactly half as much as K, and yet people *pay* for the privilege of holding it.

### Step 4. Where does the 5% come from?
Even the safe paper brings interest. Two reasons. People are impatient. And they expect to be *richer* tomorrow, so why save? One has to lure them. So: faster growth, higher **real rates**. If the future is uncertain, on the other hand, everybody wants to save, and rates fall. This is why safe rates are lowest in crises.

### Step 5. Build the ladder
%% From the safe rate to property
\text{real rate} || Impatience and growth.
+\text{inflation} || Expected increase in prices, plus a premium for surprises. It is high when inflation comes with recessions (1970s), and negative when bonds rise in recessions (2000–2020): then bonds are umbrellas.
+\text{credit} || Expected defaults, plus a premium, since companies fail precisely in bad years.
+\text{shares} || The remainder after everything else, so it fluctuates most and pays at the worst time.
%%

<viz poMacro>

### Step 6. What this means for the cycle
In a recession profits fall, safe rates fall, and premiums *rise*. Shares lose through the first and the third. Government bonds win through the second. At the trough premiums are highest: *expected returns are best when nobody wants to buy*. At the peak it is the reverse. This is not an anomaly, but the same story: when everybody is poor, everybody demands a lot for bearing more risk.`,
      map: R`| In the desert | Prices and premiums | Our number |
|---|---|---|
| Thirst | value of one unit in the bad year | 1.2 against 0.8 |
| Water in the desert | U, insurance | 99.0, premium −4.0% |
| Always one glass | S, safe bond | 95.2 |
| Water at the lakeside | K, shares | 87.6, premium +9.1% |

**Why is saving cheapest in bad times?** If a drought is announced, everybody wants to fill bottles. So the bottle (the safe bond) becomes dear, and that means: interest rates fall. Whoever has water left then and dares to buy shares is paid best.

> Where the picture stops being true: thirst can be measured. How urgently people need money next year is only seen in the prices themselves.`,
      check: R`?? Gold brings almost no return after inflation in the long run, and people hold it nevertheless. Why?
- They are irrational.
+ They hope that it pays in bad times, and accept little for this.
- Because it is rare.
= The same logic as with U. Whether gold really pays in every crisis is another question.
??
?? People suddenly become more afraid of recessions, nothing else changes. What happens to prices?
+ Shares fall, safe government bonds rise.
- Everything falls.
- Nothing, since nothing has happened.
= The bad state weighs more. Whatever pays then becomes dearer, whatever fails then cheaper.
??
?? Two companies fail with equal probability, one at random (fraud), one in recessions. Which pays the higher spread?
- The first
+ The second
= Expected loss is the same, but the second fails when money is needed most.
??`,
      traps: R`Risk is fluctuation :: Fluctuation that has nothing to do with bad times brings no reward.
In crises rates are high because lending is risky :: *Safe* rates fall. What rises are the premiums above them.
A curve sloping downwards causes recessions :: It mainly expresses that many expect lower short rates. It is a thermometer more than a cause.`,
      try: R`Weights 1.5 (bad) and 0.5 (good), each 50%, discount rate 0. Paper M pays 50 in the bad, 150 in the good. (a) Price? (b) Expected return? (c) And a paper with 150 in the bad and 50 in the good?
++ Solution
1. $0.5\cdot1.5\cdot50+0.5\cdot0.5\cdot150=37.5+37.5=75$.
2. $100/75-1=33\%$.
3. $112.5+12.5=125$: expected return −20%. That is what insurance looks like.
++`,
      sum: R`1. Money is worth more in bad times, so a price depends on when an investment pays.
2. Whatever pays in bad times is expensive and yields little, whatever fails then is cheap and yields much.
3. Real rates come from impatience, growth and caution.
4. Inflation, credit and equity premiums are layers, each paying for a disadvantage at the wrong time.
5. Premiums are highest in recessions, when few are willing to bear risk.`,
      viz: { poDesert: root => (() => { const P = (a, b, v) => (.5 * v.m * a + .5 * (2 - v.m) * b) / 1.05; Z.bars(root, { title: 'Three papers, 100 on average', note: 'Price today with 5% interest. The slider says how much a unit is worth in the bad year (in the good year correspondingly less).', max: 125, sliders: [['m', 'Thirst in the bad year', 1, 1.6, .02, 1.2, f(2)]],
        rows: v => [['U: 120 in the desert, 80 at the lake', P(120, 80, v), f(1)(P(120, 80, v)), C.water], ['S: always 100', P(100, 100, v), f(1)(P(100, 100, v)), C.ok], ['K: 60 in the desert, 140 at the lake', P(60, 140, v), f(1)(P(60, 140, v)), C.hot]],
        out: v => { const r = p => 100 * (100 / p - 1); return `<span>Expected returns: U <b>${f(1)(r(P(120, 80, v)))}%</b>, S <b>${f(1)(r(P(100, 100, v)))}%</b>, K <b>${f(1)(r(P(60, 140, v)))}%</b>. ${v.m < 1.02 ? 'If nobody is ever thirsty, all three cost the same.' : ''}</span>`; } }); })(), poMacro: root => W(root, 'The ladder of returns', 'Schematic, per cent a year in ordinary times', [
        ['Real rate', 'Impatience and growth.', 'Real rate', '1.0', 14],
        ['Inflation', 'Expected price increases and a little uncertainty.', 'Government bond', '3.2', 43],
        ['Credit', 'Defaults and their bad timing.', 'Corporate bond', '4.5', 60],
        ['Property', 'Rent like a bond, value like a share, hard to sell.', 'Property', '6.0', 80],
        ['Shares', 'Last in line, and most sensitive to bad times.', 'Shares', '7.5', 100]]) }
    },
    backtest: {
      before: R`- Hypothesis tests and the problem of many attempts: [hypothesis testing](@quant:testing).
- Sharpe ratio: [portfolio theory](@port:mpt).`,
      ask: R`Somebody shows you a strategy with a **Sharpe ratio of 1.0** over ten years: better than almost every fund. Then you learn that **1,000 rules** were tried to find it. **How good would the best of 1,000 completely worthless rules have been?** The answer: **1.03**.`,
      like: R`**The perfect letter.** Every week a letter comes in which a stranger correctly predicts how the stock market will move. After ten weeks you believe in him and pay. What you do not know: he had sent out 1,024 letters, half with "up", half with "down", and each time went on writing only to those who had received the right one. *Someone* had to receive ten correct letters. It was you.

A computer that tries 1,000 rules is this stranger, and it does not even mean any harm. Look at how good the best **worthless** rule looks:

<viz poLetter>`,
      steps: R`### Step 1. How chance looks
A worthless rule has a true Sharpe ratio of 0. In ten years of data one *sees* something else by chance, with a standard error of $1/\sqrt{10}=0.32$.
%% The best of many
0 || One rule tried: on average zero.
0.49 || The best of 10.
0.79 || The best of 100.
1.03 || The best of 1,000. Without any value, purely by selection.
%%
So the same figure of 1.0 is sensational if it was the only attempt, and worthless if it was the best of a thousand. **The number alone says nothing. You need to know the number of attempts.**

<viz poBest>

### Step 2. How a clean test works
1. Write down an idea *with a reason* (who makes the mistake that I profit from?).
2. Develop the rule on one part of the data, for example 1990–2010.
3. Test it **once** on the rest, 2011–2025.
4. Subtract realistic costs.
"Once" is meant literally. Whoever returns after a poor result, changes something and tests again has turned the test into training.

### Step 3. The rolling window
More honest than one cut: at the end of each year estimate with the *previous* ten years, hold for the next year, move on. In this way at every moment only what was known then is used.

### Step 4. Three ways of looking into the future without noticing
| Trap | Example | Consequence |
|---|---|---|
| **Look-ahead** | annual accounts of 2015 used on 1 January 2016, although they appeared in March | knows profits before everyone else |
| **Survivorship** | "buy what has fallen by 80%", tested with today's list of companies | those that went to zero are missing |
| **Revised data** | growth figures that were corrected two years later | nobody had them at the time |

### Step 5. The past is one path
Rates fell for forty years. A rule that lives from falling rates looks brilliant. So ask different questions:
- **Historical simulation**: draw past months at random. What if the order had been different?
- **Monte Carlo**: draw from a distribution, including worse things than have ever happened.
- **Scenario**: what if it happens as in 1973?
- **Sensitivity**: change 12 months to 11 or 13. If the gain collapses, it was chance.

### Step 6. The haircut
A practical rule: halve the return shown, double the costs assumed, and ask whether you still want it. Studies have found that published strategies lose about a quarter of their return outside the sample, and more than half after publication.`,
      map: R`| With the letters | Backtest | Our number |
|---|---|---|
| Number of letters sent | number of rules tried | 1,000 |
| Ten correct letters | best Sharpe ratio | 1.03 |
| The next letter, before you pay | test outside the sample | once |
| Counting only those who are still alive | survivorship | list of today's companies |
| Reading tomorrow's newspaper | look-ahead | annual accounts in January |

**The target drawn afterwards.** Somebody shoots at a barn door and then draws the target around the hole. Bull's eye! Changing a rule after the test until it fits is drawing the target.

> Where the picture stops being true: the stranger knows that he is cheating. A diligent analyst usually deceives himself first.`,
      check: R`?? A rule with 17 parameters fits the past perfectly. What do you expect?
- An excellent future
+ Disappointment: it has learnt chance by heart.
= With enough knobs any past can be reproduced. Few parameters and a reason are worth more than a perfect fit.
??
?? A strategy wins with a 12-month window, loses with 11 and 13. Verdict?
+ Chance
- 12 is the optimal value.
= A real effect does not hang on a single setting.
??
?? Test data were used three times, each time after an improvement. What are they now?
- Still test data
+ Training data. One needs new ones.
= Each look at the result influences the next version, so the data have been used up.
??`,
      traps: R`A backtest proves that a strategy works :: It can refute an idea but never prove it.
More data are always better :: Data from a world with different rules (fixed exchange rates, no computers) can mislead.
Costs are small, one can forget them :: A strategy that turns over its portfolio every month at 0.5% pays 6% a year.`,
      try: R`A strategy shows a Sharpe ratio of 0.8 over 16 years. (a) t-value? (b) It was the best of 100 attempts. Expected maximum by chance (2.5 standard errors)? (c) Verdict?
++ Solution
1. $0.8\cdot\sqrt{16}=3.2$.
2. $2.5\cdot0.25=0.63$.
3. 0.8 lies above it, but not by much. In contrast to the first impression (t = 3.2) the evidence is only moderate.
++`,
      sum: R`1. The best of many worthless rules always looks good, so one has to know how many were tried.
2. Develop on one part of the data and test once on another.
3. Look-ahead, survivorship and revised data let the future slip into the past.
4. The past is only one path, so complement it with simulations, scenarios and sensitivity.
5. A backtest can refute an idea but not prove it, and every shown return deserves a haircut.`,
      viz: { poLetter: root => (() => { const q = n => { const N = KTPlot.normCdf; let s = 0; for (let i = -600; i < 800; i++) { const x = i / 100, d = N(x + .01) ** n - N(x) ** n; s += (x + .005) * d; } return s; }; Z.bars(root, { title: 'The best of many worthless rules', note: 'True Sharpe ratio of every rule: 0.', max: 2.2, sliders: [['e', 'Rules tried', 0, 4, .1, 3, v => f(0)(10 ** v)], ['t', 'Years of data', 3, 50, 1, 10, f(0)], ['s', 'Sharpe ratio you are shown', 0, 2, .05, 1, f(2)]],
        rows: v => { const b = Math.max(0, q(Math.round(10 ** v.e))) / Math.sqrt(v.t); return [['Shown to you', v.s, f(2)(v.s), C.hot], ['Best worthless rule, on average', b, f(2)(b), C.bad]]; },
        out: v => { const b = Math.max(0, q(Math.round(10 ** v.e))) / Math.sqrt(v.t); return `<span>${v.s > b * 1.35 + .05 ? `<b style="color:${C.ok}">More than luck alone would bring.</b>` : '<b>Luck alone would bring about as much.</b>'} Ask first: how many letters did you send?</span>`; } }); })(), poBest: root => { const n = k => x => k * N(x, 0, .316) * (.5 * (1 + ((z) => { const t = 1 / (1 + .3275911 * Math.abs(z)); const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * E(-z * z); return z < 0 ? -e : e; })(x / .316 / sq(2)))) ** (k - 1); G(root, 'What the best worthless rule looks like', 'Distribution of the observed Sharpe ratio over ten years', { x: [-1, 1.6, 'Observed Sharpe ratio'], y: [0, 4, 'How often'], fx: v => v.toFixed(1), vline: 1 }, [
        ['One attempt', n(1), 'An honest single test', 'Centred at zero. A value of 1.0 (dashed) would be a sensation.'],
        ['Best of 10', n(10), 'Ten attempts', 'Half a point has been won by selection alone.'],
        ['Best of 100', n(100), 'A hundred attempts', 'Values around 0.8.'],
        ['Best of 1,000', n(1000), 'A thousand attempts', 'Now 1.0 is what one must expect from pure chance.']]); } }
    },
    institutions: {
      before: R`- Portfolio and obligations: [principles of asset allocation](@port:alloc).`,
      ask: R`Four institutions each receive **1 billion** on the same day and see the same markets: a **pension fund** with many pensioners, a **university** that is to exist for ever, a **car insurer** and a **state fund** for the next generation. **Why will the four portfolios look completely different, although all four are managed by intelligent people?**`,
      like: R`**Four ships in the same sea.** A lifeboat, a freighter with a fixed timetable, a research ship that never returns home, and a treasure ship for the grandchildren. All see the same waves. Nobody would expect them to have the same sails. And yet people constantly ask: "Why do you not invest like Yale?"

The research ship (university) has a problem that one does not see at first: every year it uses up 5% of its provisions. So it *must* sail fast, otherwise it shrinks. Set its speed:

<viz poShip>`,
      steps: R`### Step 1. Ask only one question: who do you owe what, and when?
| | Owes | When | What would be worst? |
|---|---|---|---|
| **Pension fund** | fixed pensions, perhaps with inflation | the next 30 years | not being able to pay |
| **University** | about 5% a year | for ever | shrinking after inflation |
| **Car insurer** | claims | 1 to 5 years, amount uncertain | supervisors close it |
| **State fund** | nothing fixed | in 50 years | politicians reach into it in a crisis |

### Step 2. What does the university have to earn?
%% Required return
5\%+2.5\%+0.5\%=8\% || Spending, inflation, costs.
1{,}000\cdot(1.08\cdot0.95)^{30}=2{,}160 || With 8% (and 5% spending): in 30 years nominally 2.16 billion, in today's money about 1.03. The capital is preserved.
1{,}000\cdot(1.05\cdot0.95)^{30}=928 || With 5%, as from bonds: in today's money only 442 million. More than half of the university has been eaten up.
%%
So it *must* take risks. It *can*, because it owes no fixed amount and never has to pay out everything. Hence many shares and private investments.

### Step 3. The pension fund
With pensioners money flows out every month. Its obligations behave like long bonds. It holds many of them, plus some shares for the younger ones. And it looks at its **sponsor**: if the company is weak, it cannot fill a gap. A risky fund with a weak sponsor fails exactly when the company does.

### Step 4. The insurer
Claims come soon and unexpectedly. It holds short, good bonds, and only its surplus is invested more boldly. Supervisors demand capital for each risk.

### Step 5. The state fund
Depends on its purpose. *To smooth the budget* (oil price falls): liquid and cautious. *For the grandchildren*: almost everything in shares.

<viz poInst>

### Step 6. Four ways to organise it
| Model | Idea | Works if … |
|---|---|---|
| **Norway** | index funds, cheap, transparent | one is large and the public watches |
| **Yale (endowment)** | half in private investments, external managers | one gets access to the best |
| **Canada** | own teams buy airports and companies | one is large and pays well |
| **LDI** | everything geared to obligations | obligations are fixed |

The most common mistake is to copy Yale without its access, its staff and its patience. In 2009 several universities had promised so much to private funds that they had to borrow to pay salaries.

### Step 7. The human side
Those who decide rarely decide about their own money. The board fears the newspaper more than low returns. Keynes: it is better for one's reputation to fail conventionally than to succeed unconventionally. Good rules (who decides, on what one is judged, over how many years) are therefore worth more than a good idea.`,
      map: R`| At sea | Institution | What follows |
|---|---|---|
| Freighter with a timetable | pension fund | long bonds that fit the dates |
| Research ship without a home port | university | needs 8%, so many shares |
| Lifeboat | car insurer | short, safe, quickly available |
| Treasure ship | state fund | patience, but guard the key |
| Provisions eaten every year | spending 5% | with 5% return: 442 left |

> Where the picture stops being true: a captain sinks with his ship. Those who decide on a fund often leave before the storm.`,
      check: R`?? A pension fund is closed to new members, and the average age is 71. How should its portfolio change?
+ More bonds, more liquidity
- More private equity
- No change
= The horizon shrinks and money flows out. There is less and less time to recover losses.
??
?? Which institution can bear illiquidity best?
- A car insurer
+ A state fund for future generations
- A bank
= Nobody can demand their money back tomorrow. This is what one is paid for.
??
?? A university spends "5% of the average value of the past three years". Why not simply 5% of the current value?
+ So that after a crash professors do not have to be dismissed at once.
- To spend more
- Because of tax
= The rule smooths. It passes shocks on slowly, in both directions.
??`,
      traps: R`The institution with the most money can take the most risk :: Decisive is what it owes, not what it owns.
The Yale model is the best :: It was the best for Yale. The average follower paid more and got less.
A long horizon on paper is a long horizon :: Many discovered in 2008 that theirs lasted until the next board meeting.`,
      try: R`Foundation, 200 million, spends 4%, costs 0.6%, inflation 2.4%. (a) Required return? (b) Real value after ten years with a nominal return of 5%?
++ Solution
1. $4+2.4+0.6=7.0\%$.
2. Per year: $1.05\cdot0.96\cdot0.994/1.024=0.978$. After ten years $0.978^{10}=0.80$: 160 million in today's money.
++`,
      sum: R`1. The portfolio of an institution follows from what it owes, when, and to whom.
2. Endowments must earn spending, inflation and costs, and therefore need risk.
3. Pension funds and insurers measure risk against their obligations and their sponsor or supervisor.
4. Norway, Yale, Canada and LDI are models that each work under certain conditions.
5. Clear responsibilities matter more than single good ideas.`,
      viz: { poShip: root => (() => { const E = v => 1000 * ((1 + v.r / 100) * (1 - v.s / 100) / 1.025) ** 30; Z.tub(root, { title: 'The university after 30 years, in today’s money', note: 'Start: 1 billion. Inflation 2.5% a year.', low: .33, sliders: [['r', 'Return a year, after costs', 2, 12, .25, 5, v => f(2)(v) + '%'], ['s', 'Spending a year', 0, 8, .25, 5, v => f(2)(v) + '%']],
        level: v => E(v) / 2000, inflow: v => ['Return', v.r / 12], outflow: v => ['Spending', v.s / 8], marks: [[.5, 'today: 1,000']],
        out: v => `<span>After 30 years: <b>${f(0)(E(v))} million</b> in today’s money. ${E(v) < 950 ? 'The university is slowly eating itself up.' : E(v) > 1100 ? 'It is growing.' : 'It stays the same size.'}</span>` }); })(), poInst: root => W(root, 'Share of risky and illiquid investments', 'Typical orders of magnitude, in per cent', [
        ['Car insurer', 'Short, good bonds. Only the surplus in shares.', 'Car insurer', '15%', 15],
        ['Mature pension fund', 'Long bonds against pensions, a remainder in shares.', 'Pension fund with many pensioners', '35%', 35],
        ['State fund', 'For the grandchildren: largely shares, but listed and passive.', 'State fund (Norway type)', '70%', 70],
        ['University', 'Shares, private equity, property, forests. Hardly any bonds.', 'University (Yale type)', '90%', 90]]) }
    },
    swf: {
      before: R`- The internal rate of return (IRR): the rate at which all payments together are worth zero. See [the time value of money](@quant:tvm).`,
      ask: R`A pension fund buys a **toll road** in another country: **100 million** today, **9 million** next year, growing by 2% a year, for **25 years**. The plan promises **9.5%** a year. There is no price on any screen and no volatility. **So how risky is it?**`,
      like: R`**A house that nobody looks at.** You own a house on an island without a telephone. For years nobody tells you what it is worth. Is it *safe* because the price never moves? No: you simply do not have a thermometer. A patient whose temperature is not taken does not have a fever, on paper.

So do not ask "how much does it fluctuate?" but **"what could happen to it?"** Tick the events yourself:

<viz poIsland>`,
      steps: R`### Step 1. Do not ask about fluctuation, but about events
A share fluctuates daily. The road does not fluctuate at all, because nobody quotes a price. This does not mean that it is safe. It only means that the thermometer is missing. So one asks: *what could happen, and what would it do to the 9.5%?*

### Step 2. Calculate the stories
| Event | What changes | Yearly return |
|---|---|---|
| **The plan** | – | **9.5%** |
| Income in a currency that loses 2% a year | each payment worth less | 7.3% |
| After eight years a new government cuts the toll by 40% | later payments | 6.8% |
| 25% less traffic from the beginning | all payments | 6.4% |
| Construction costs 130 and takes two years longer | start | 5.2% |

No single event destroys the investment, but each takes away a third of the return. Two at the same time, and one has less than with government bonds.

<viz poSwf>

### Step 3. What is the expected return, honestly?
%% Weighted
0.50\cdot9.5+0.15\cdot6.8+0.20\cdot6.4+0.15\cdot5.2=7.8\% || With probabilities for plan, politics, traffic and construction. Rough, but better than 9.5.
%%
The 9.5% are not the expectation, they are the *best normal case*. This is how one should read every plan.

### Step 4. Decide who bears what
Before buying one can shift risks to those who can bear them best.
| Risk | To whom? | How? |
|---|---|---|
| construction | builder | fixed price, penalty for delay |
| traffic | partly the state | guaranteed minimum income |
| politics | insurer, World Bank | political risk insurance, treaty protection |
| currency | hardly anyone for 25 years | finance it with a loan in the same currency |
| residents, environment | oneself | talk early, not when the bulldozers come |

### Step 5. Why do it at all?
Because patience is rare. Whoever really does not need the money for 30 years is paid for giving up something not needed: saleability. In addition: no fund manager with 2 and 20, influence, income linked to inflation. But the patience must be *real*.

### Step 6. After the purchase
A seat on the board, monthly figures, contact with the authorities. In the portfolio: no country, no industry, no customer too large. Climate has two faces: *physical* (flood) and *transition* (fewer cars). And always the question before going in: **how do we get out?**`,
      map: R`| On the island | Private investment | Our number |
|---|---|---|
| No telephone, no price | no volatility on paper | the thermometer is missing |
| Storm, new mayor, fewer guests | scenarios | 6.4%, 6.8%, 7.3% |
| Average over all the stories | honest expectation | 7.8% instead of 9.5% |
| Who repairs the roof? | sharing out the risks | builder, state, insurer |
| When does the next ferry leave? | exit | ask before buying |

**The brochure of the holiday flat.** It shows the sea in sunshine. Nobody lies: the sun does shine there. But the plan is the photo of the *best normal day*, not of the average.

> Where the picture stops being true: you can sell a house on an island to somebody. For half a motorway in a country in crisis there may be no buyer at all.`,
      check: R`?? An infrastructure fund reports a volatility of 4%, listed infrastructure companies 16%. Same type of assets. Which is closer to the truth?
- 4%
+ 16%
= The 4 come from valuations by experts who rarely change them. The business behind it is the same.
??
?? Which event would a purely financial analysis overlook most easily?
- Rising interest rates
+ Residents who block the construction for years
- Inflation
= It appears in no time series. That is why due diligence includes conversations on site.
??
?? Why finance a road in Mexico with a loan in pesos?
+ If the peso falls, income and debt fall together.
- Because peso interest is lower.
= A natural hedge. The rate may be higher, but currency risk is reduced.
??`,
      traps: R`No price fluctuations, so low risk :: One does not see the fluctuations. The first sale shows them all at once.
The IRR of the plan is the expected return :: It is the return if nothing goes wrong. There are many ways of going wrong and few surprises upwards.
Political risk only exists in poor countries :: Spain cut the promised tariffs for solar power afterwards, Norway those for gas pipelines.`,
      try: R`A solar park costs 50 and brings 5 a year for 20 years: planned return 7.75%. With 10% probability the state cuts the tariff by half from the start; then the total income is only 50. (a) Return in this case? (b) Rough expected return?
++ Solution
1. 50 paid, 50 received: 0%.
2. $0.9\cdot7.75+0=7.0\%$. A small probability of a serious event costs three quarters of a point a year.
++`,
      sum: R`1. Direct investments have no visible price, so risk has to be described as events.
2. For each event one calculates what it does to the return.
3. The planned return is the best normal case, not the expectation.
4. Risks should be given to those who can bear them best, before the contract is signed.
5. The reward is for real patience, so one must be sure of having it.`,
      viz: { poIsland: root => (() => { const irr = v => { const cf = t => 9 * 1.02 ** (t - 1) * (1 - v.q / 100) * (t > 8 ? 1 - v.p / 100 : 1) * (1 - v.c / 100) ** t, pv = r => { let s = 0; for (let t = 1; t <= 25; t++) s += cf(t) / (1 + r) ** t; return s; }; let lo = -.2, hi = .5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; pv(m) > 100 ? lo = m : hi = m; } return 100 * lo; }; Z.bars(root, { title: 'What becomes of the promised 9.5%?', note: '100 million for a toll road, 9 million a year growing by 2%, 25 years.', signed: false, max: 10, sliders: [['q', 'Less traffic than planned', 0, 50, 5, 0, v => f(0)(v) + '%'], ['p', 'Toll cut after eight years', 0, 60, 5, 0, v => f(0)(v) + '%'], ['c', 'Currency loses a year', 0, 5, .5, 0, v => f(1)(v) + '%']],
        rows: v => { const r = irr(v); return [['The plan', 9.5, '9.5%', C.soft], ['After your events', Math.max(0, r), f(1)(r) + '%', r < 5 ? C.bad : C.hot]]; },
        out: v => `<span>${irr(v) < 5 ? 'By now a government bond would have been better.' : 'Each event alone is bearable. Try two at the same time.'}</span>` }); })(), poSwf: root => W(root, 'What is left of the 9.5%?', 'Yearly return in each story', [
        ['The plan', 'Everything goes right.', 'Plan', '9.5%', 100],
        ['The currency', 'The peso loses 2% a year.', 'Weak currency', '7.3%', 77],
        ['The election', 'After eight years the toll falls by 40%.', 'New government', '6.8%', 72],
        ['The cars', 'A quarter fewer than expected.', 'Less traffic', '6.4%', 67],
        ['The construction site', '30% dearer, two years late: the most common story of all.', 'Construction problems', '5.2%', 55]]) }
    },
  });
})();
