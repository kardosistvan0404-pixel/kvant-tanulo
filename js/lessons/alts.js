/* Vezetett leckék az alternatív befektetések moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  KT.lessons('alts', {
    overview: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A house whose value nobody looks at **does not fluctuate**. And yet it can burn down. A fund with forests, toll roads and private companies promises "**9% a year with hardly any fluctuation**". **Is this a gift, or are you simply not looking?**`,
      steps: R`### Step 1. What does "alternative" mean?
Not exotic. Land and trade are thousands of years older than shares. It means *outside the usual channel*, and usually differs in one or more of four things:
| What is different? | Example |
|---|---|
| The **asset** | a bridge instead of a share |
| The **strategy** | selling something one does not own, borrowing |
| The **structure** | ten years in a partnership instead of selling daily |
| The **information** | no price in the newspaper |

### Step 2. Three honest reasons
1. **Another source**: trees grow even in a recession. A hurricane does not care about share prices.
2. **Payment for patience**: whoever can wait ten years is paid by those who cannot.
3. **Room for skill**: thousands of analysts look at Nestlé, two people at a sawmill in Finland.

If somebody can name *none* of the three, they are selling you shares at a higher price.

### Step 3. What it costs
%% From 12% to 9%
12\% || Earned by the investments themselves.
-2.0\% || Fixed fee.
-1.0\%\text{ to }-2.4\% || Share of profit.
\approx 8\text{ to }9\% || What reaches you.
%%
Shares have earned about as much over long periods. So "alternative" is not better by itself. On average, after costs, it is about as good as a simple mixture. **The spread between good and bad managers is much larger than with share funds**: often 10 percentage points and more between the best and the worst quarter.

### Step 4. The optical illusion
An appraiser looks at the forest once a year. In between the curve is straight. That is not calm but silence. If you correct for it, the fluctuation is often *twice* as large: [smoothed returns](@alts:smooth).

<viz alSilent>

### Step 5. Five families
| Family | Earns from | Typical danger |
|---|---|---|
| [Private equity](@pe:basics) | improving and selling companies | debt, patience |
| [Private credit](@pe:credit) | interest | defaults that show up late |
| [Property and infrastructure](@real:property) | rent, tolls | interest rates, tenants |
| [Hedge funds](@hf:industry) | differences in prices | leverage, running for the exit |
| [Raw materials](@derivs:commodity), digital assets | scarcity, premiums | no income of its own |

### Step 6. Three ways in
**Funds** (easy, expensive), **co-investment** (join in on a single deal), **direct** (cheap, needs a team of your own). More on this: [access](@alts:access).

### Step 7. Seven questions, for whatever you are offered
1. Where does the return *come from*? 2. Why does nobody else take it? 3. How do I get out, and what does that cost in a crisis? 4. Who determines the value? 5. What do *they* earn if things go badly for me? 6. What happens in a year like 2008? 7. What would I have had with something simple?`,
      check: R`?? A timber fund has a correlation of 0.05 with shares. What do you ask first?
- How much can I buy?
+ How often is it valued?
= With yearly valuations a low correlation arises by itself. The truth is usually higher.
??
?? Which statement is a real reason for an investment?
- "It has risen by 20% in each of the last three years"
+ "The seller must sell within four weeks, and there are only three buyers"
- "Rich families invest in it"
= The second names a source of the return: payment for liquidity.
??
?? Why is choosing a manager more important here than with share funds?
+ Because the gap between good and bad is much larger
- Because there are fewer
= And because you cannot buy the average.
??`,
      traps: R`Low fluctuation means low risk :: It may mean that nobody has looked.
Alternative investments earn more :: Some do. After costs the average is similar to a mixture of shares and bonds.
More kinds of investment mean more diversification :: Private equity, private credit and high-yield bonds all suffer from the same recession.`,
      try: R`A fund earns 14% before costs. 2% fixed fee, 20% of what remains, 0.5% other costs. (a) Net? (b) Shares bring 9%. What are you paid for ten years without exit?
++ Solution
1. $14-2=12$; $-2.4$; $-0.5$: **9.1%**.
2. 0.1 percentage points. That is not much.
++`,
      sum: R`1. Alternative means outside the usual channel: in the asset, the strategy, the structure or the information.
2. Honest reasons are another source of return, payment for patience, and room for skill.
3. High costs mean that the average is hardly better than a simple mixture.
4. Calm figures often only show that nobody has measured.
5. Ask where the return comes from, how you get out, and who determines the value.`,
      viz: { alSilent: root => { const f = t => 100 + 1.5 * t + 9 * Math.sin(t * 1.9) - 16 * Math.exp(-((t - 5.4) ** 2) / .5); G(root, 'The same forest, seen twice', 'Schematic: value over ten years', { x: [0, 10, 'Years'], y: [75, 130, 'Value'], zero: false }, [
        ['Valued once every two years', t => { const a = Math.floor(t / 2) * 2, w = (t - a) / 2, v = u => 100 + 1.5 * u + (u === 6 ? -4 : 0); return v(a) * (1 - w) + v(a + 2) * w; }, 'What the report shows', 'An almost straight line. Volatility: tiny.'],
        ['If it were traded daily', f, 'What a buyer would pay', 'Good and bad years, and a deep hole in year five. The report shows only a small dent. The risk was always there.']]); } }
    },
    fees: {
      before: R`- What a limited partner and a manager are: [what alternative investments are](@alts:overview).`,
      ask: R`Investors give **100 million**. After **six years** the fund returns **250**. The contract says: "preferred return 8%, 20% for the manager, full catch-up". **Who gets how much?** And why does this clause make the manager like risk?`,
      steps: R`### Step 1. The gardener
You have an apple tree. *A fixed 100 a year*: the gardener does what is needed not to be dismissed. *A fifth of the apples*: the gardener works harder, but also tries daring things. If the harvest doubles, both gain. If the tree dies, you lose the tree, and the gardener loses nothing.

### Step 2. The fixed part
2% of 100 million is 2 million: rent, salaries, travel. Appropriate. 2% of 10 billion is 200 million, *whatever happens*. Some get richer by being large than by being good.

### Step 3. The waterfall: 250 flow down four steps
%% Who drinks first?
100 || **1. Return of capital**: all to the investors.
100\cdot(1.08^6-1)=58.7 || **2. Preferred return**: 8% a year, all to the investors. 91.3 are left.
58.7\cdot\frac{0.2}{0.8}=14.7 || **3. Catch-up**: now everything goes to the manager until they have 20% of the profit so far. 76.6 are left.
76.6=61.3+15.3 || **4. Split 80 to 20.**
14.7+15.3=30=20\%\cdot150 || The manager: exactly a fifth of the *entire* profit.
%%

<viz alFall>

With full catch-up, therefore, the 8% is only a *threshold*. If the fund does well, the manager gets 20% of everything. Without catch-up it would be $0.2\cdot91.3=18.3$. **One word in the contract, 11.7 million.**

### Step 4. When is it paid out?
A sells first with a profit of 70, B later with a loss of 40.
| | After A | At the end | Entitled to |
|---|---|---|---|
| **American** (deal by deal) | 14 | 14 | 6 |
| **European** (whole fund) | 0 | 6 | 6 |

In the American case 8 must be returned (**clawback**), provided that the manager still has them.

### Step 5. The hidden option
The manager gets 20% of the gain and 0% of the loss. This is an option on your money, and it costs you something even if nothing has happened yet.
%% What is it worth?
20\%\cdot0.4\cdot\sigma\cdot100 || Rule of thumb for one year (see [Black–Scholes](@options:bsm)).
\sigma=10\%:\;0.8\qquad\sigma=30\%:\;2.4 || **If risk triples, the option triples in value.** Whoever decides on the risk is the one who owns the option.
%%

### Step 6. Four clauses that restore the balance
| Clause | What it does |
|---|---|
| **Hurdle** | only what is above 8% counts |
| **High-water mark** | first make up the loss, no payment twice |
| **Clawback** | what was paid too early comes back |
| **Own money** | the manager loses too. The strongest of all. |

The high-water mark has a side effect. After −30% the manager must earn +43% first. At 10% a year this takes almost four years without a share of the profit. Many close the fund and open a new one, with the counter at zero.

### Step 7. What is left after ten years?
%% 2 and 20 at 10% a year before costs
100\cdot1.1^{10}=259 || Without costs.
186 || With 2% and 20%: **6.4%** a year. Almost half of the profit has gone.
%%`,
      sym: R`\sigma | Volatility | How strongly the value of the fund fluctuates in a year.`,
      check: R`?? A fund has a hurdle of 8% *without* catch-up. It earns 10%. Carry 20%. Manager's share?
- 2%
+ 0.4%
= Only the 2 points above the hurdle count. With full catch-up it would be 2%.
??
?? A hedge fund stands 25% below its high-water mark. What is the manager tempted to do?
+ Take large risks, or start again with a new fund
- Be cautious
= The option is far out of the money. Only a big movement helps, and somebody else pays for the attempt.
??
?? Which question about the fixed fee matters most?
- Whether it is 1.9 or 2.0%
+ On what amount it is calculated, and whether it falls with size
= 2% on *committed* money in year one, when only 25% has been invested, is 8% on the money that works.
??`,
      traps: R`20% of profit is fair because both have the same interest :: Only upwards. Downwards the manager has nothing to lose except reputation.
A preferred return is a guarantee :: It is only an order of payment. If there is nothing, there is nothing.
Low fees are always better :: 1% for a disguised index is expensive, 2% for real skill can be cheap.`,
      try: R`Capital 100, four years, proceeds 160, preference 7%, carry 20%, full catch-up. (a) Preference? (b) Catch-up? (c) Total for the manager?
++ Solution
1. $100(1.07^4-1)=31.1$.
2. $31.1/4=7.8$. Rest: $160-131.1-7.8=21.1$.
3. $7.8+4.2=12.0=20\%\cdot60$.
++`,
      sum: R`1. The fixed fee pays for work, but with large funds it becomes the actual source of income.
2. Money flows in the order capital, preferred return, catch-up, split.
3. With full catch-up the manager gets the share of the entire profit, not only of what exceeds the hurdle.
4. A share of profits without a share of losses is an option, and its value rises with risk.
5. Hurdle, high-water mark, clawback and above all the manager's own money restore the balance.`,
      viz: { alFall: root => W(root, 'The waterfall', '250 million from top to bottom', [
        ['Capital', 'First everything back that was paid in.', 'Investors', '100.0', 100],
        ['Preferred return', '8% a year for six years.', 'Investors', '58.7', 59],
        ['Catch-up', 'Now it is the manager’s turn alone, up to a fifth of the profit so far.', 'Manager', '14.7', 15],
        ['Split 80', 'What remains is divided.', 'Investors', '61.3', 61],
        ['Split 20', 'Together the manager has 30.0, the investors have 220.0.', 'Manager', '15.3', 15]]) }
    },
    perf: {
      before: R`- Internal rate of return: [investment decisions](@corp:capex).`,
      ask: R`A fund buys a company for **100** and sells it after four years for **160**. That is **12.5%** a year. Another fund does *exactly the same*, but pays for the purchase in the first year with a **loan at 6%** and only then calls the investors' money. Its brochure says **14.7%**. **Who earned more?** The first one.`,
      steps: R`### Step 1. Why not the usual measure?
With a share fund *you* decide when money comes in, so one removes the timing. In private equity the *manager* decides when to call and when to return. This decision belongs to the performance. So one takes the **IRR**: the rate at which the present value of all payments is zero.

### Step 2. The trick from the question
%% The same business, two clocks
-100\;\to\;+160\text{ after 4 years}:\quad 1.6^{1/4}-1=12.5\% || The first fund.
-106\text{ after 1 year}\;\to\;+160\text{ after 4}:\quad\left(\tfrac{160}{106}\right)^{1/3}-1=14.7\% || The second: the clock starts later, but interest had to be paid.
1.60\text{ against }1.51 || Euros returned per euro paid in. **The second has less.**
%%
> Always look at *both*: **IRR** (how fast) and **multiple** (how much).

### Step 3. The second trick: an early success
A fund returns 90 of 100 after one year and another 30 after five. IRR 8.4%, multiple 1.20. Another returns 150 after five: IRR 8.4% as well, multiple **1.50**. The same IRR, and more than twice the profit. Why? The IRR assumes that the 90 went on earning 8.4% elsewhere. Did they?

### Step 4. Three letters for how much
%% Multiples
DPI=\frac{\text{returned}}{\text{paid in}} || Real money. In the end only this counts.
RVPI=\frac{\text{estimated remaining value}}{\text{paid in}} || Hope, estimated by the manager.
TVPI=DPI+RVPI || Together.
%%
TVPI 1.8 with DPI 0.2 after nine years: be careful. Somebody is having trouble selling.

### Step 5. The J
In the first years *every* fund looks poor: fees run from day one, failures show early, successes take time. −8% after two years is not bad, it is young.

<viz alJ>

### Step 6. The fairest question
*What would have become of the same money on the same days in the stock index?*
%% Public market equivalent
PME=\frac{\text{all distributions, carried forward with the index}}{\text{all calls, carried forward with the index}} ||
\frac{198.6}{164.7}=1.21 || A fund with calls of 40, 30, 20, 10 and distributions of 165 in total. 21% more wealth than with the index.
%%
Above 1: better than the exchange. This number cannot be embellished with timing. The choice of index can: small companies with debt are a fairer comparison than the largest ones.

### Step 7. Compare with whom?
Only with funds of the **same vintage**. 2006 bought dear, 2009 cheap. A fund from 2009 with 14% can be below average, one from 2006 with 8% can be excellent.

### And hedge funds?
They have regular returns, so volatility, Sharpe ratio and **maximum drawdown** can be used. With caution, if prices are [smoothed](@alts:smooth) or if the strategy sells insurance.`,
      check: R`?? Fund A: IRR 35%, TVPI 1.15. Fund B: IRR 14%, TVPI 2.1. Which one made investors richer?
- A
+ B
= A had a quick little success. One cannot eat an IRR.
??
?? A fund shows TVPI 1.9 in year 11, of which RVPI 1.3. What do you think?
+ Most is an estimate, and the easy sales are over
- Excellent
= Ask at what price similar companies are really being sold.
??
?? PME 0.95, IRR 11%. Good?
- Yes, 11%
+ No, the index would have brought more in the same period
= In a strong market 11% is little.
??`,
      traps: R`An IRR of 20% means that my money grew by 20% a year :: Only the money that was actually working, and only as long as it was working.
A negative figure after two years is a warning :: It is the normal J-curve.
IRRs of different funds can be averaged :: Not without knowing amounts and periods.`,
      try: R`Paid in 100 (year 0). 40 back in year 3, 110 in year 6. Index: 100, 125, 170. (a) TVPI? (b) PME?
++ Solution
1. $150/100=1.5$.
2. Distributions: $40\cdot170/125+110=164.4$. Calls: $100\cdot170/100=170$. **PME 0.97**: less than the index, in spite of 1.5.
++`,
      sum: R`1. The IRR suits private funds, because the manager decides on the timing.
2. It can be raised by credit lines and early sales without anyone earning more.
3. So one also needs the multiple, and above all the part that has really been paid out.
4. In the first years every fund looks poor.
5. The public market equivalent asks what the same money would have done on the exchange.`,
      viz: { alJ: root => G(root, 'Why the curve looks like a J', 'Schematic: money returned minus money paid in, per 100 promised', { x: [0, 12, 'Year'], y: [-80, 80, 'Net'] }, [
        ['Cash of the investor', t => -72 * Math.exp(-((t - 4) ** 2) / 7) * 1 + 60 / (1 + Math.exp(-1.1 * (t - 8.5))), 'The purse', 'For four years money only goes out. Around year seven it breaks even, after that comes the profit.'],
        ['The index, same dates', t => -72 * Math.exp(-((t - 4) ** 2) / 7) + 42 / (1 + Math.exp(-1.1 * (t - 8.5))), 'The comparison', 'The same calls, invested in the index. Whoever lies above it at the end has a PME above 1.']]) }
    },
    smooth: {
      before: R`- Correlation and volatility: [describing data](@quant:moments).`,
      ask: R`The true value of a building falls by **20%** in one quarter, and then nothing more happens. The appraiser reports **−10%, −5%, −2.5%** … **Who is right? And why does a computer that is fed these reports recommend putting 60% of everything into buildings?**`,
      sym: R`R^{rep} | Reported return | What the appraiser writes.
R^{true} | True return | What a buyer would really have paid.
\rho | Smoothing | Weight of the old figure in the new report; also the autocorrelation of the reports.
\sigma_{rep} | Reported volatility | Calculated from the reports.
\sigma_{true} | True volatility | After removing the smoothing.`,
      steps: R`### Step 1. A slow thermometer
An appraiser asks: "What did comparable houses cost?" The answers are months old. And if unsure, they stay near the last figure, because it can be justified. So the report is a mixture of today and yesterday.
%% The model
R^{rep}_t=(1-\rho)\,R^{true}_t+\rho\,R^{rep}_{t-1} || With ρ = 0.5: half new, half old.
0.5\cdot(-20)+0.5\cdot0=-10 || First quarter.
0.5\cdot0+0.5\cdot(-10)=-5 || Second: nothing has happened any more, but the report still falls.
%%
Nobody is lying. The thermometer is slow.

<viz alSlow>

### Step 2. Three illusions at once
| What the figures show | Truth |
|---|---|
| **Fluctuation**: small | about twice as large |
| **Correlation with shares**: small, since the report falls only in March for what happened in October | considerable |
| **Sharpe ratio**: fantastic | ordinary |

A computer that looks for the best mixture sees: high return, no risk, no connection. Of course it recommends 60%.

### Step 3. How do you notice?
In a proper market yesterday says nothing about today. If a good quarter is *regularly* followed by a good one (**autocorrelation**), then prices are smoothed.

### Step 4. Calculate backwards
%% Unsmoothing
R^{true}_t=\frac{R^{rep}_t-\rho\,R^{rep}_{t-1}}{1-\rho} || The first formula, solved.
\frac{-10-0.5\cdot0}{0.5}=-20 || First quarter: found again.
\frac{-5-0.5\cdot(-10)}{0.5}=0 || Second: correct as well.
%%

### Step 5. How much risk was hidden?
%% Correction of volatility
\sigma_{true}=\sigma_{rep}\cdot\sqrt{\frac{1+\rho}{1-\rho}} || Follows from the model.
\rho=0.5:\quad 6\%\cdot\sqrt{3}=10.4\% || Reported 6, true 10.4.
%%
| ρ | Factor |
|---|---|
| 0.2 | 1.22 |
| 0.4 | 1.53 |
| 0.6 | 2.00 |

### Step 6. And beta?
Shares fall today, the fund reports it over the next three quarters. So measure against today's *and* earlier share returns, and add up: $0.10+0.15+0.12+0.08=0.45$ instead of 0.10.

### Step 7. "But that is just what I like!"
Some say: "I sleep better if I do not see it, and I do not sell in a panic." There is something in it. Smoothing protects against *your own mistakes*. But it does not protect against having to sell. Whoever needs the money in a crisis learns the real temperature at the secondary market: 60 to 80% of the reported value.
> Smoothing hides risk. It does not remove it.`,
      check: R`?? A credit hedge fund has a Sharpe ratio of 2.5 and an autocorrelation of 0.6 in monthly returns. A realistic figure?
- 2.5
+ about 1.25
= The volatility doubles (factor 2.0), so the ratio halves. And even then one should ask what happens in a crash.
??
?? Reported: +4%, then +1%. ρ = 0.5. True second return?
- +1%
+ −2%
= (1 − 0.5 · 4)/0.5 = −2.
??
?? Two property funds: one listed (18% fluctuation), one appraised (7%). They own similar buildings. Which is riskier?
- The listed one
+ Hardly any difference
= The same buildings. One has a fast, somewhat nervous thermometer, the other a slow one.
??`,
      traps: R`Smoothing is manipulation :: Usually it is honest caution. But managers who may estimate values themselves can use it.
Smoothing changes the average return :: Over long periods it does not. It changes fluctuation, beta and correlation.
If I do not sell, I need not care :: Your plan is based on false figures: how much risk you have and how much you can still bear.`,
      try: R`Reported: −3%, −4%, ρ = 0.4, reported volatility 8%. (a) True second return? (b) True volatility?
++ Solution
1. $(-4-0.4\cdot(-3))/0.6=-4.7\%$.
2. $8\cdot1.53=12.2\%$.
++`,
      sum: R`1. Appraised values are a mixture of today's and earlier values.
2. Because of this fluctuation, correlation and beta look too small and the Sharpe ratio too large.
3. Smoothing can be recognised from the fact that one report predicts the next.
4. With one formula the true returns can be calculated back, and volatility rises by a factor of 1.2 to 2.
5. Not seeing the fluctuation protects against panic but not against having to sell.`,
      viz: { alSlow: root => W(root, 'One shock, five reports', 'True change: −20% in quarter 1, then nothing', [
        ['Quarter 1', 'Truth: −20. The report believes half of it.', 'Report', '−10.0%', 100],
        ['Quarter 2', 'Truth: 0. The report catches up.', 'Report', '−5.0%', 50],
        ['Quarter 3', 'Truth: 0.', 'Report', '−2.5%', 25],
        ['Quarter 4', 'Truth: 0.', 'Report', '−1.3%', 13],
        ['Quarter 5', 'After more than a year almost all of the −20 has arrived. But no single report ever showed it.', 'Report', '−0.6%', 6]]) }
    },
    bench: {
      before: R`- PME and vintage: [measuring performance](@alts:perf).`,
      ask: R`A buyout fund earned **12%** a year. Its peers earned **9%**. The stock exchange **13%**. A mixture of small listed companies with debt: **14%**. The manager writes: "**33% better than the average!**" **Was it a good investment?**`,
      steps: R`### Step 1. Three questions, three yardsticks
| Question | Compare with | Here | Verdict |
|---|---|---|---|
| Is the **manager** good? | others doing the same (peers) | 9% | yes, +3 |
| Was the **asset class** the right decision? | what I would otherwise have had | 13% | no, −1 |
| Was the **risk** rewarded? | something listed with the same risk | 14% | no, −2 |

A good manager in a bad class. All three verdicts are correct at the same time. **One yardstick cannot answer three questions.**

<viz alThree>

### Step 2. Why the average of peers is too high
Funds report *voluntarily*. Who does that?
- Those who are successful. The others remain silent (**selection bias**).
- Whoever is dying stops beforehand (**survivorship bias**).
- When a new fund is added, its beautiful past is added too (**backfill bias**).
Together 2 to 5 points a year with hedge funds. So "slightly below average" may be quite normal. And you cannot buy the average.

### Step 3. What a good benchmark must be able to do
Known *in advance*, investable, measurable, unambiguous, appropriate, accepted by the manager, and with the name of someone responsible for it. For an index of world shares all seven are true. For a forest in Finland perhaps three.

### Step 4. The practical compromise
- **Long-term target**: "shares + 3%" or "inflation + 5%".
- **Manager**: peers of the same vintage.
- **Risk**: a mixture of listed things.

With "inflation + 5%" be aware: it says nothing about individual years. In 2008 nobody achieved it, in 2013 everybody did. It is a wish, not a yardstick.

### Step 5. A mixture instead of an index
%% What would the same risk have earned?
R=0.3\%+0.8\cdot R_{\text{shares}}+0.4\cdot R_{\text{credit}} || Regression of a hedge fund on two factors.
0.8\cdot9+0.4\cdot5=9.2\% || One could have had this for almost nothing. If the fund earned 9.5, **0.3** is skill, not 9.5.
%%
This way one also sees what one actually has: 80% shares in disguise.

### Step 6. Two levels at large investors
1. **Reference portfolio**: 70% shares, 30% bonds, for next to nothing. *Did all our cleverness bring more?*
2. **Benchmark for each part**: did each team do its job?
Only the first question is uncomfortable, and that is why it is so rarely asked.

### Step 7. The temptation
Whoever chooses their own yardstick chooses a low one. So: the committee decides, *before* the investment, and nobody changes it after a bad year. A change of benchmark in the small print is one of the most reliable warning signs.`,
      sym: R`R | Return of the fund | Per year.
R_{\text{shares}} | Return of shares | Per year.
R_{\text{credit}} | Extra return of corporate bonds | Per year.`,
      check: R`?? A pension fund wants to know whether it should have invested in infrastructure at all. Yardstick?
- Average of infrastructure funds
+ The return of what was sold to pay for it
= The opportunity cost. The peer group answers a different question.
??
?? A hedge fund "beats cash + 4%" in ten good share years. What does this prove?
+ Very little, if it holds mainly shares
- Skill
= Cash contains no share risk. The yardstick must contain the same risk as the fund.
??
?? In the third bad year a fund changes from "S&P 500" to "global value index". You …
- find it reasonable
+ calculate the old comparison yourself
= If the strategy has really changed, you should have been asked beforehand.
??`,
      traps: R`Better than the average means good :: Better than *which* average? And could one have bought it?
An absolute target needs no comparison :: It only postpones the comparison.
There is one right benchmark :: There is one for each question.`,
      try: R`Fund 10%, peers 11%, shares 7%, listed companies with the same risk 8%. Three verdicts?
++ Solution
Manager: weak (−1). Asset class: a good decision (+3). Risk: rewarded (+2). The next step: the same class, another manager.
++`,
      sum: R`1. Judge the manager, the asset class and the risk with three different comparisons.
2. Averages of fund databases are too high, since only the successful report.
3. Absolute targets are wishes and say nothing about single years.
4. A mixture of factors shows what part of the return one could have had cheaply.
5. The benchmark must be fixed beforehand by someone other than the manager.`,
      viz: { alThree: root => W(root, 'Is 12% good?', 'Return per year', [
        ['The fund', 'As such the number says nothing.', 'Fund', '12%', 86],
        ['Its peers', 'The manager chose better companies than others.', 'Buyout funds', '9%', 64],
        ['The alternative', 'But without private equity you would have had more, and could have sold every day.', 'World shares', '13%', 93],
        ['The same risk', 'Companies of the same size with the same debts, on the exchange. This is the hardest and fairest comparison.', 'Small, with debt', '14%', 100]]) }
    },
    liquid: {
      before: R`- Capital calls: they are explained in [commitments and capital calls](@alts:pacing), but you can read this one first.`,
      ask: R`A university has **100**: **50** in private funds, **30** in shares, **20** in bonds. Every year it spends **5** and has promised the funds another **25**. All goes well for years. Then shares fall by half. **Can it pay its professors?**`,
      steps: R`### Step 1. Rich and yet broke
You own a flat worth 300,000 and 200 in cash. Tomorrow a bill for 10,000 arrives. **Liquidity** is the ability to turn value into money *when it is needed*. Nobody notices it as long as it is there.

### Step 2. A good year
Funds return 10 and call 10. Dividends and interest pay for the 5. Everything runs by itself. The committee thinks: "We could do even more."

### Step 3. The bad year
%% What is left?
30\to15 || Shares halved.
20 || Bonds hold.
50\to40 || Private funds report −20%, late. *But you cannot sell them.*
15+20=35 || Everything that can be turned into money.
%%
%% What is due in the next two years?
2\cdot5=10 || Salaries, scholarships.
20 || Calls: 20 of the 25 promised, because managers now find cheap companies.
0 || Distributions: nobody sells at such prices.
35-30=5 || **Almost nothing is left.** And you had to sell shares at the lowest point.
%%
Now **40 of 45**, that is **89%**, are illiquid. In 2008 this really happened. Some sold fund shares at half price, others borrowed, others stopped building.
> It was not the investments that failed but the plan.

<viz alCrunch>

### Step 4. How much can one bear?
Not the *average* need counts, but that of the worst two years, with calls and without distributions.
| Investor | Obligations | Bearable (rough) |
|---|---|---|
| Young sovereign fund | none | up to 50% |
| Family with much wealth | small | 30 to 40% |
| University that pays a third of its budget from it | large | less than one thinks |
| Pension fund whose members are retiring | very large | 10 to 20% |

### Step 5. Is one paid for it at all?
In theory: yes. Of two equal houses, one of which can be sold only after five years, everyone would pay less for that one. So it brings more (**illiquidity premium**). In practice: studies find 0 to 4% a year. If only patient people are buying, they compete the premium away. What is *certain* is the cost. Whether it is compensated must be asked each time.

### Step 6. The value of being able to act
In the bad year shares are cheap. Whoever has cash can buy, and whoever has none must sell. This freedom appears in no return statistics, and it is a large part of what liquidity is worth.

### Step 7. Ways out, all of them expensive
**Secondary market**: discount of 5 to 40%, highest exactly when one needs it. **Credit line** against the portfolio: agree on it in good times. **Notice periods and gates** in open funds: only a promise. Simplest: hold more bonds than seems necessary.`,
      check: R`?? What decides most about how much illiquidity somebody can bear?
- Wealth
+ Payments that will become due in the worst two years
- Willingness to take risks
= A rich university with large obligations is worse off than a small foundation without any.
??
?? A property fund offers monthly redemption, but its houses take a year to sell. What happens in a crisis?
+ It closes the exit, or the first to leave are paid at the expense of the rest
- Nothing, it is in the contract
= Promise and assets do not match. This pattern repeats itself in every crisis.
??
?? In the bad year the share of private funds rises from 50 to 60%+. What has been bought?
+ Nothing. The other part has shrunk (**denominator effect**).
- More private equity
= Whoever has a fixed limit must now stop, although prices are low.
??`,
      traps: R`Illiquid investments bring more, so long-term investors should hold as many as possible :: Long-term investors have bills to pay too.
I can sell on the secondary market :: You can. The question is at what price, when all want to do so.
Liquidity costs return :: Sometimes it earns the most, namely when others have to sell.`,
      try: R`100: 35 private, 40 shares, 25 bonds. Spending 4 a year, promised 20. Crisis: shares −45%, 15 called in two years, no distributions. (a) Liquid after the fall? (b) After two years? (c) Bearable?
++ Solution
1. $22+25=47$.
2. $47-8-15=24$.
3. Yes: 24 are left, no fire sale. The difference is only 15 points less in private funds.
++`,
      sum: R`1. Liquidity is the ability to turn value into money at the moment when it is needed.
2. In a crisis three things come together: falling prices, calls, and no distributions.
3. The worst two years decide how much illiquidity is bearable, not the average.
4. Compensation for illiquidity is uncertain, its cost is not.
5. Plan ways out in good times, because in bad ones they are closed or expensive.`,
      viz: { alCrunch: root => W(root, 'Two years at the university', 'Money that can be reached', [
        ['Before', 'Shares 30 and bonds 20. It looks comfortable.', 'Liquid', '50', 100],
        ['Shares fall by half', 'Without having spent a single coin.', 'Liquid', '35', 70],
        ['Salaries and scholarships', 'Two years, 5 each.', 'Liquid', '25', 50],
        ['Calls', 'The funds ask for 20 of the 25 promised. Whoever does not pay loses almost everything paid in so far.', 'Liquid', '5', 10]]) }
    },
    pacing: {
      before: R`- What a fund does over its life: [measuring performance](@alts:perf).`,
      ask: R`You want to have **100 at work** in private equity. So you sign for 100. Seven years later you notice: there were never more than **73**, and now it is already falling again. **How much would you have to sign for, and when?**`,
      sym: R`PIC | Paid-in capital | What has been called so far.
C | Commitment | What you have signed for.`,
      steps: R`### Step 1. A bath with the plug out
You sign for 100. The manager calls when a company has been found, and returns when one has been sold. Water runs in and out at the same time. To keep the level, you have to let water in *continuously*.

### Step 2. A simple model (Takahashi and Alexander, Yale)
Three assumptions: *how fast is it called*, *how does it grow*, *how fast does it return?*
%% Year by year, for a commitment of 100
\text{call}=\text{rate}\cdot(C-PIC) || 25% in the first year, 33% of the rest in the second, then 50% of the rest each year.
25,\;25,\;25,\;13,\;6,\;3,\dots || Three quarters have been called after three years.
\text{distribution}=\left(\tfrac{\text{year}}{10}\right)^{1.5}\cdot\text{value} || At first almost nothing, at the end everything.
\text{value}_{\text{new}}=\text{value}\cdot1.12-\text{distribution}+\text{call} || Growth of 12%.
%%
| Year | 1 | 2 | 3 | **4** | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Call | 25 | 25 | 25 | 13 | 6 | 3 | 2 | 1 |
| Distribution | 0 | 3 | 9 | 20 | 29 | 31 | 25 | 16 |
| **Value** | 25 | 50 | 72 | **73** | 59 | 39 | 20 | 7 |

<viz alBath>

### Step 3. How much per year?
Sign for the same amount every year. After ten years you own one fund of every age. Together their value is the sum of the bottom row (all ten years): 346 for every 100 per year.
%% Turned round
\frac{100}{3.46}=29 || Sign for **29 every year** to keep 100 at work in the long run.
%%
If distributions come more slowly, fewer are needed. Rule of thumb: a fifth to a quarter of the target, a little more with fast ones.

### Step 4. Why evenly?
In 2007 everybody wanted to sign, in 2009 nobody. The vintages 2009 to 2011 were excellent. Nobody knows which one will be good. Whoever signs the same amount each year *automatically* buys in the bad years. It is the only timing strategy that works.

### Step 5. What to do with the waiting money?
Signed but not called: around 70 at any time.
| Where? | Advantage | Danger |
|---|---|---|
| Cash | always there | earns little (**cash drag**) |
| Shares | earns more | fallen exactly when calls arrive |
| Bonds of 1 to 3 years | in between | |

%% How much the waiting costs
\frac{70\cdot12\%+30\cdot3\%}{100}=9.3\% || 70 at work at 12, 30 waiting at 3. The brochure says 12.
%%

### Step 6. Overcommitment
Many sign for 130 in order to have 100 at work, and count on distributions to pay for calls. That works for as long as they come. In 2008 and 2022 they stopped, and 130 were still due. So calculate the case *no distributions for two years*: [how much illiquidity is bearable](@alts:liquid).

### Step 7. Whoever does not pay
Under the contract, whoever fails to meet a call loses half or all of what has been paid in so far. The harshest clause in the whole business, and it is applied.`,
      check: R`?? You have reached your target of 100 and stop signing. What happens?
- It stays at 100
+ In four to five years it will have halved
= The plug is out. Stopping today can be noticed only years later, and cannot be repaired quickly.
??
?? Distributions come more slowly than planned. What happens to the value in the funds?
+ It rises above the target
- It falls
= More stays inside for longer. In 2022 and 2023 many were suddenly far above their limits without having bought anything.
??
?? What is the sense of a model whose assumptions are certainly wrong?
+ One sees how much changes if they are different
- None
= Not the forecast is valuable but the question "and what if calls come twice as fast?".
??`,
      traps: R`Sign 100 and you have 100 invested :: At its best about 70, and only for a short time.
The return of the fund is the return of my programme :: The waiting money counts as well.
Once at the target, one can rest :: Only those who go on signing stay there.`,
      try: R`With the table above, sign 20 each year. (a) Value in the long run? (b) Calls per year in the long run? (c) Distributions per year (141 per 100)?
++ Solution
1. $0.2\cdot346=69$.
2. 20.
3. $0.2\cdot141=28$. So in the long run the programme finances itself, in normal years.
++`,
      sum: R`1. A commitment is called over years and flows back at the same time, so it is never fully at work.
2. A simple model with rates of calls, growth and distributions gives the path of value.
3. A constant level requires signing for a constant amount every year.
4. Even signing also protects against buying only in good, expensive years.
5. Waiting money costs return, and overcommitment works only for as long as distributions arrive.`,
      viz: { alBath: root => { const v = [0, 25, 50.2, 72.2, 72.9, 59.1, 38.6, 19.5, 7, 1.5, .2], at = x => { const i = Math.floor(x); return i >= 10 ? (i > 10 || x > 10 ? 0 : .2) : v[i] + (v[i + 1] - v[i]) * (x - i); }; const sum = (t, n, k) => { let s = 0; for (let j = 0; j < n; j++) if (t - j > 0) s += at(t - j) * k; return s; }; G(root, 'One signature or one every year?', 'Money at work', { x: [0, 14, 'Years'], y: [0, 115, 'Value'] }, [
        ['100 once', t => at(Math.min(t, 10.001)), 'One signature', 'Up to 73 in year four, and then it is over.'],
        ['29 every year', t => sum(t, 15, .29), 'Continuously', 'It takes six to seven years, and then the level remains at 100. Water in, water out.'],
        ['29 a year, stopped after five', t => sum(t, 5, .29), 'Stopped', 'Nothing can be seen for one or two years. Then it falls, and nobody can stop it quickly.']]); } }
    },
    risk: {
      before: R`- Why reported values are calm: [smoothed returns](@alts:smooth).
- Liquidity in a crisis: [illiquidity](@alts:liquid).`,
      ask: R`A European fund owns an office tower in New York worth **100 million**. To be safe it protects the *entire* amount against a falling dollar. Then the dollar **rises** by 15%. The tower has become more valuable in euros. **Why is the fund bankrupt nevertheless?**`,
      steps: R`### Step 1. Two instruments in the cockpit
One shows *where the plane is* (value), the other *how much fuel is left* (cash). Investors look at the first and crash because of the second.
%% The "safe" hedge
+15 || The tower, in euros. On paper: nobody buys it today.
-15 || The forward transaction. **To be paid today, in cash.**
0 || Value: everything balanced. Cash: 15 million are missing.
%%
The hedge has removed the currency risk and *created* a liquidity risk. More than one fund has perished from protection.

### Step 2. A better hedge
- **Only part of it**, for example 50%: 7.5 instead of 15.
- **Staggered**: a twelfth of it every month, not everything on one day.
- **A reserve** or credit line for a movement of 20%.
- Or an option: costs a premium, but never requires more.

<viz alHedge>

### Step 3. Which risks does an investor in private funds have?
| Risk | The question |
|---|---|
| Market | How much do valuations fall, only later? |
| **Liquidity** | Do I get out? |
| **Commitment** | Can I pay if everyone calls? |
| Manager | What if it is the worst rather than the average one? |
| Currency | Unknown amounts on unknown days |
| Concentration | Ten funds, but all of them software from 2021 |

### Step 4. Why the usual value-at-risk is worthless here
It is calculated from reported figures, and these are smoothed. A fund with 5% reported fluctuation shows a tiny risk. Better:
1. **Substitute**: listed companies of the same size with the same debts. 25 to 30% fluctuation.
2. **Cash flow at risk**: simulate calls and distributions. "In the worst 5% of cases we have to pay a net 18 within a year."
3. **At the end of its life**: what will the fund have returned in all? Not what it is worth in between.

### Step 5. The jumping share
80 in shares, 20 in private funds. Shares halve.
%% Denominator effect
\frac{20}{20+80}=20\%\;\to\;\frac{20}{20+40}=33\% || Not a single purchase.
%%
Whoever has a rigid limit of 25% has to stop all new commitments, precisely when they are most worthwhile. So set *broad ranges* (15 to 35%), and compensate in the liquid part: reduce listed shares instead, since private equity is share risk too.

### Step 6. Margin with futures strategies
A managed futures fund needs only 10 of 100 as a deposit. The other 90 are not "free", they are the air to breathe. Watch the ratio **margin to equity**. If it rises from 10 to 40%, a bad week will be enough.

### Step 7. Adding everything up
The most dangerous risks lie *between* the boxes: the private credit fund, the high-yield bonds and the buyout fund have lent to and bought *the same* companies. So ask not "how risky is each?" but "**what happens to all of them on the same day?**"`,
      check: R`?? A foundation hedges the currency of its private funds completely. What does it need above all?
+ Cash for the case that the foreign currency rises
- Nothing, it is protected
= The profit is on paper, the loss is due immediately.
??
?? A private equity portfolio reports 8% volatility. Which figure do you use for risk?
- 8%
+ About 25%, like small listed companies with debt
= They are the same kind of company. Only the thermometer is different.
??
?? Cash flow at risk (95%, one year) is 18, cash is 12. What follows?
+ In about one of 20 years money is missing. A line of credit or fewer commitments are needed.
- Everything is fine, 12 is much
= The number says what must be available, not what might be lost.
??`,
      traps: R`Hedging reduces risk :: It exchanges one risk for another. Often currency for liquidity.
Small reported fluctuation means small risk :: It means slow measurement.
What is spread over ten funds is diversified :: Not if all ten bought the same industry in the same year.`,
      try: R`Property of 200 in dollars, 60% hedged. The dollar rises by 12%. (a) Payment due? (b) Gain on the building in euros? (c) Net value?
++ Solution
1. $200\cdot0.6\cdot0.12=14.4$, in cash.
2. +24, on paper.
3. +9.6, and still 14.4 has to be found today.
++`,
      sum: R`1. With private investments, monitor value and cash separately, for the second one kills.
2. A hedge balances values but can demand cash immediately.
3. Risk figures from smoothed reports are worthless, so use listed substitutes and simulated cash flows.
4. When shares fall, the private share jumps by itself, so ranges must be broad.
5. The most dangerous risks are those that several parts of the portfolio share.`,
      viz: { alHedge: root => G(root, 'Cash due after a rise of the dollar', 'Building worth 100 million, payment due in millions', { x: [0, 25, 'Rise of the dollar, %'], y: [0, 26, 'Cash due'], vline: 15 }, [
        ['100% with forwards', x => x, 'Completely protected', 'At +15%: 15 million, now.'],
        ['50% with forwards', x => x / 2, 'Half', '7.5 million. The rest of the currency risk remains, but nobody goes bankrupt.'],
        ['With options', () => 3, 'Options', 'A premium of about 3 million at the beginning, and never anything more. Expensive but calm.'],
        ['Reserve of the fund', () => 8, 'What is available', 'Whoever plans must compare the lines with this one, not with zero.']]) }
    },
    dd: {
      before: R`- What a hedge fund and its service providers are: [hedge fund industry](@hf:industry) (not essential).`,
      ask: R`A fund has earned **1% a month for 15 years**, with only a handful of losing months. Famous families are invested. The auditor is a firm with three employees. When you ask questions, the manager reacts with irritation. **You are allowed to invest, as an exception, if you sign by Friday. What do you do?**`,
      sym: R`p | Probability of fraud | Before or after a warning sign.`,
      steps: R`### Step 1. The service book
Whoever buys a used car takes somebody along who understands cars. Whoever buys a fund for ten million often relies on a pleasant presentation. **Due diligence** is a look at the service book. Its attitude is *friendly mistrust*: "I would believe the same thing if it were untrue. So let me check."

### Step 2. What is a warning sign worth?
Suppose 2% of all funds are frauds. A certain sign (an unknown auditor) appears in 80% of frauds and in 5% of honest funds.
%% Out of 1,000 funds
1{,}000\cdot2\%\cdot80\%=16 || Frauds with this sign.
1{,}000\cdot98\%\cdot5\%=49 || Honest ones with this sign.
p=\frac{16}{16+49}=25\% || From 2 to 25%.
%%
Not proven. But would you board a plane that crashes in one of four cases? **One sign is enough to stop and dig. Two are enough to leave.** (The calculation is explained in [probability](@quant:probability).)

### Step 3. Three examinations by three different people
| | Question | If it goes wrong, you lose |
|---|---|---|
| **Investment** | Is the idea good? Was it skill? | 20% |
| **Operations** | Do the assets exist? Who can move them? Who values them? | **100%** |
| **Law, terms** | What have I signed? | your exit |

Nobody pays you for operational risk. That is why this examiner should have a **veto**: whoever fails here is out, however brilliant.

### Step 4. Red flags
- Results that are too even. In 15 years *something* must go wrong.
- An auditor that nobody knows.
- One person can do everything alone: trade, value, transfer.
- The assets are held by the manager's own company.
- Irritation at simple questions.
- Pressure of time.
- Reports only on paper, and late.

Madoff had **every single one** of them.

<viz alFlags>

### Step 5. Why did clever people overlook it?
Everyone believed that the others had checked. A list of famous names is not evidence. It is a list of people who perhaps thought the same thing.
> Evidence is only what you have verified **yourself, at the source**. Telephone the custodian, but not on the number on the manager's letterhead.

### Step 6. Five questions with great effect
1. Who holds the securities? May I ask them directly?
2. Who calculates the value, and with which prices?
3. How many signatures does a transfer need?
4. How much of your own money is in it?
5. What was your worst mistake? (Whoever cannot think of one is lying or does not notice.)

### Step 7. After signing it begins again
Teams change, funds grow, strategies drift. The fund that was good in 2019 is a different one in 2025. So: a visit every year, monthly comparison of returns with the strategy, a list of reasons that would make you leave, written down on the day of purchase.

And the question from the beginning? **Do not sign.** Nobody has ever become poor by missing a fund that closes on Friday.`,
      check: R`?? A fund has a brilliant strategy, but the manager's brother keeps the accounts. You …
- invest a little less
+ do not invest
= You cannot reduce the probability of a total loss by diversification within the fund. Veto.
??
?? Which proof that the assets exist is the strongest?
- A statement of account that the manager sends you
- The annual report
+ A confirmation that you obtain directly from the custodian
= Paper from the manager proves that the manager has a printer.
??
?? Correlation of an "options strategy" with the market it trades in: 0.05. What do you think?
+ The described strategy cannot have produced these figures
- Excellent diversification
= Exactly this calculation showed one analyst in the case of Madoff, years before, that something was wrong.
??`,
      traps: R`Many famous investors mean that it has been checked :: Often it means that everyone relied on everyone else.
An audited report is protection :: Only if the auditor is real, independent and large enough.
Checking is mistrust and offends good managers :: Good ones expect it and have the documents ready.`,
      try: R`Fraud rate 1%. Sign A in 60% of frauds, 4% of honest funds. Sign B (independent) 70% and 10%. (a) p after A? (b) After A and B?
++ Solution
1. $\frac{0.6}{0.6+3.96}=13\%$.
2. $\frac{0.42}{0.42+0.396}=51\%$. Two signs: more likely than not.
++`,
      sum: R`1. Due diligence is friendly mistrust: check what you would like to believe.
2. A single good warning sign can raise the probability of fraud from two to over twenty per cent.
3. Investment, operations and law are three examinations, and the operational one has a veto.
4. Evidence is only what you have confirmed yourself at the source.
5. After the investment the examination begins again every year.`,
      viz: { alFlags: root => W(root, 'How suspicion grows', 'Probability of fraud (illustrative, independent signs)', [
        ['Before', 'Any fund.', 'Nothing known', '2%', 2],
        ['Unknown auditor', '80% of frauds, 5% of honest ones.', '+ auditor', '25%', 25],
        ['No independent custodian', '70% of frauds, 10% of honest ones.', '+ custodian', '70%', 70],
        ['Returns too even', '60% of frauds, 10% of honest ones.', '+ evenness', '93%', 93],
        ['Pressure of time', '50% of frauds, 20% of honest ones. Now nobody needs to calculate any more.', '+ “by Friday”', '97%', 97]]) }
    },
    access: {
      before: R`- Fees of a fund: [fees and waterfalls](@alts:fees).`,
      ask: R`A pension fund has **500 million** in private equity. It adds up what this costs: **5% a year, 25 million**. "For this we could employ 60 people and do it ourselves!" **Is that right? And from what size on?**`,
      steps: R`### Step 1. Where do the 5% come from?
%% From gross to net
14.0\% || The companies themselves earn this.
-2.0 || Fixed fee.
-2.4 || 20% share of what remains.
-0.6 || Lawyers, administration, transactions.
=9.0\% || Reaches the pension fund.
%%

### Step 2. What does one get for it?
Finding companies, judging, negotiating, improving, selling. And the least visible: that sellers *call you first*.

### Step 3. The ladder
| Step | Cost a year | What you need yourself |
|---|---|---|
| Fund of funds | 6 to 7% | almost nothing |
| **Funds** | 5% | choosing managers |
| **Co-investment** | 1 to 2% | deciding within weeks |
| **Direct** | 1 to 3% | a complete team |

### Step 4. Does an own team pay?
A good team of 30 people costs 12 million a year, whether it manages 100 or 1,000.
%% From what size?
\frac{12}{5\%}=240 || Millions: at this size team and fees cost the same.
500:\quad\frac{12}{500}=2.4\%\text{ instead of }5\% || Saves 13 million a year, **if the team is as good**.
14\%\to12\%:\quad12-2.4=9.6\% || If it selects worse by 2 points, the advantage has shrunk from 2.6 to 0.6.
%%

<viz alOwn>

### Step 5. What do studies say?
Direct investments by large investors did somewhat better than funds after costs, above all close to home and in simple industries. The advantage comes almost entirely from *saved fees*, not from better selection. In remote countries and complicated industries they did worse.

### Step 6. Why does a manager offer you a co-investment without fees?
Good reason: the company is too large for the fund. Bad reason: they are not so convinced and would like to spread the risk (**adverse selection**). So ask: *how much of the fund's own money is in it?* And: *do you offer it to everyone?*

### Step 7. Continuation funds
The manager sells a company from the old fund to a new one, which also belongs to them.
| | Good | Bad |
|---|---|---|
| Why? | the best company needs three more years | new fees, no buyer found |
| Price? | outside offers, independent opinion | the manager's own estimate |
| Choice? | cash or roll over, with 30 days' time | ten days before Christmas |

The manager sits on *both* sides of the table. You can only trust the price if somebody else has put money in at it.

### And the main obstacle?
Not the arithmetic. A public pension fund that pays 60 people market salaries appears in the newspaper. Canada accepted this, many others did not. This is a question of [governance](@corp:governance).`,
      check: R`?? An investor with 80 million considers a team of its own costing 6 million. Verdict?
- Sensible
+ 7.5% a year: far too expensive
= Scale decides. For small ones funds or occasional co-investments are cheaper.
??
?? A fund quadruples its size. What does experience say about returns?
+ They usually fall
- They rise thanks to experience
= More money needs larger deals, where more competitors are. And large fees make one comfortable.
??
?? You are offered a co-investment in a company in which the fund itself invests only 3% of its capital. You …
+ ask why so little
- are pleased about the chance
= The size of their own stake is the most honest statement.
??`,
      traps: R`Doing it oneself is always cheaper :: Only above a certain size, and only if the selection is not worse.
Without fees means free :: One pays with work, speed and concentration in a single company.
A continuation fund is a sale :: It is a transfer from the left hand to the right.`,
      try: R`Costs through funds 4.5%, an own team 9 million a year. (a) Break-even? (b) Savings at 600 million? (c) How much worse may the team select?
++ Solution
1. $9/4.5\%=200$ million.
2. $27-9=18$ million, 3%.
3. By 3 percentage points a year.
++`,
      sum: R`1. Access through funds often costs around five per cent a year.
2. An own team has fixed costs, so size decides whether it pays.
3. The advantage of direct investing comes from saved fees, not from better selection.
4. With co-investments ask why you are being offered them, and how much the manager puts in.
5. In a continuation fund the manager is buyer and seller, so the price needs an outsider.`,
      viz: { alOwn: root => G(root, 'Funds or an own team?', 'Costs per year in millions', { x: [0, 600, 'Invested, millions'], y: [0, 32, 'Costs'], vline: 240 }, [
        ['Through funds: 5%', x => .05 * x, 'Funds', 'They grow with the amount.'],
        ['Own team', () => 12, 'Team', 'It costs 12, whether there is much or little to do. From 240 million on it is cheaper.'],
        ['Team that selects 2 points worse', x => 12 + .02 * x, 'And if it is worse?', 'Then the break-even moves to 400 million. The quality of the team is worth more than its salary.']]) }
    },
    tpa: {
      before: R`- Strategic allocation: [asset allocation](@port:alloc).`,
      ask: R`A pension fund can buy a toll road that earns **6.8%** with moderate risk. The infrastructure department says: "Excellent, but **our box is full**." At the same time the bond department buys something with 4%, because its box is still empty. **What is wrong with this organisation?**`,
      steps: R`### Step 1. A football club with four departments
Defence, midfield, attack and goal each have their own budget and their own list of the best players. Defence buys the best defender, although the team needs a goalkeeper. Every department is good. The team is not.
> **Total portfolio approach**: there is only *one* team. Each purchase must improve the whole.

### Step 2. How does one judge the road then?
Not "is it a good infrastructure investment?" but "**does it make the whole better than what it replaces?**" First, what kind of risk is in it? Traffic depends on the economy (like shares), long fixed income depends on interest rates (like bonds).
%% Translate into simple things
\text{road}\approx40\%\text{ shares}+60\%\text{ bonds} || The same risk.
0.4\cdot7+0.6\cdot4=5.2\% || This is what the risk costs on the exchange.
6.8-5.2=+1.6\% || **More than one could have cheaply.** Buy, and sell exactly 40 of shares and 60 of bonds per 100 for it.
%%
The total risk remains the same, the return rises. And no box was needed.

<viz alTeam>

### Step 3. What does the board still decide?
Only two things. How much risk altogether, expressed in a **reference portfolio** that everyone understands (for example 70% world shares, 30% bonds, cost: next to nothing). And how far one may deviate from it.
| | Classic | One team |
|---|---|---|
| Board | percentages for ten boxes | risk and leeway |
| Question of each team | did I beat my index? | did I improve the whole? |
| Yardstick | ten indexes | one: the reference portfolio |
| Bonus | per department | shared |

### Step 4. What becomes visible
Private credit, high-yield bonds and buyouts lie in three boxes, but all three depend on the same thing: that companies with debts survive. In the box view this is diversification. In the whole view it is three times the same bet.

### Step 5. What it costs
- A **common language** for risk. Otherwise each department translates to its own advantage ("my project is 20% shares at most").
- People who really talk to each other.
- A board that delegates *and* still understands.
- Clear responsibility. "We are all responsible" quickly means nobody.

### Step 6. Does it work?
Surveys of large funds show a lead of 1 to 2% a year for users. But they were also the better-organised ones in the first place. Cause and effect are open. Honestly: a good box system beats a bad team approach.

### Step 7. A new head: the first year
1. *Listen* and understand obligations and beliefs. 2. *Measure*: where does the risk really come from? (Usually 85 to 90% from shares.) 3. *Compare*: did ten years of cleverness beat the simple reference portfolio, after costs? 4. *Begin small*: one joint meeting in which every new idea has to say what it will replace.`,
      check: R`?? An idea earns 7%. Its risk corresponds to 90% shares (7%) and 10% bonds (4%). Buy?
- Yes, 7% is much
+ No: the same risk costs 6.7%, and after effort and illiquidity nothing remains
= +0.3% is no compensation for ten years without exit.
??
?? What replaces the ten benchmarks?
+ One reference portfolio
- Nothing
= Cheap, simple, investable. That is why it is such an uncomfortable yardstick.
??
?? What is the most likely way to fail with this approach?
+ Changing the organisation chart but not the bonuses
- Wrong correlations
= People do what they are paid for. If everyone is measured by their own box, there are boxes.
??`,
      traps: R`A total portfolio approach means no rules :: Fewer percentages, but stricter questions.
It is a mathematical optimisation :: It is above all an organisation and a common language.
Whoever has many boxes is diversified :: Look at what the contents have in common.`,
      try: R`Forest: expected 6.0%, risk like 30% shares and 70% bonds (7% and 4%). A buyout fund: 9.5%, like 130% shares, financed at 3.5%. Which contributes more?
++ Solution
Forest: $0.3\cdot7+0.7\cdot4=4.9$; +1.1. Buyout: $1.3\cdot7-0.3\cdot3.5=8.05$; +1.45. The buyout, but less clearly than 9.5 against 6.0 would suggest.
++`,
      sum: R`1. In a box system each department optimises itself and nobody the whole.
2. The total portfolio approach asks of every purchase whether it is better than what it replaces.
3. For this, each investment is translated into simple risks such as shares and bonds.
4. The board sets the total risk through a cheap reference portfolio.
5. It requires a common language, shared bonuses and clear responsibility, and its benefit is not proven beyond doubt.`,
      viz: { alTeam: root => W(root, 'Is the road worth buying?', 'Expected return', [
        ['The road', 'As such: 6.8%.', 'Toll road', '6.8%', 100],
        ['Its share risk', 'Traffic fluctuates with the economy: 40% shares at 7%.', '40% shares', '2.8%', 41],
        ['Its interest-rate risk', 'Long, stable receipts: 60% bonds at 4%.', '60% bonds', '2.4%', 35],
        ['What remains', 'This part could not have been had cheaply elsewhere. It must be worth the effort and the illiquidity.', 'Extra', '+1.6%', 24]]) }
    },
    replic: {
      before: R`- What hedge funds do: [hedge fund industry](@hf:industry).
- Regression: [linear regression](@quant:regression).`,
      ask: R`A restaurant charges **200** for its menu. You analyse the dishes: 80% of it are good ingredients from the market. You cook it yourself for **20**. A hedge fund index earns **7%** after all costs. A computer mixes shares, bonds and currencies and gets **5.6%**, for a tenth of the fees. **Which is better?**`,
      steps: R`### Step 1. Take it apart
%% Which ingredients are in it?
R=3\%+0.35\cdot5\%+0.25\cdot2\%+0.10\cdot3\%+\text{rest} || Regression on: cash, extra return of shares, of corporate bonds, of currencies.
3+1.75+0.5+0.3=5.55\% || This can be bought with futures for about 0.3%.
7-5.55=1.45\% || The art of the chef, on average.
%%
And now remember: the index of hedge funds is [embellished by 2 to 5 points](@alts:bench). After correction there is often *nothing* left of the art. This says less about the copy than about the average original.

### Step 2. Three ways of cooking it
| Way | What is copied? | Good | Weak |
|---|---|---|---|
| **By factors** | the monthly results | cheap, liquid | runs behind: it imitates the past |
| **By rules** | the *activity*: buy every takeover target | understandable | no selection, large losses if a deal breaks |
| **By distribution** | the *shape* of the results | elegant mathematics | hardly ever used |

### Step 3. Why it lags
The computer looks at the last 24 months. If funds sell their shares in January, it notices in April. In calm times that does not matter, in a crash it does.

<viz alCook>

### Step 4. What cannot be copied
Things without a market price: a claim in insolvency proceedings, a private loan, a brilliant idea. So nobody can copy the *best* funds. But can you get into them? Most are closed or very selective. The honest question is not "copy or Renaissance?" but "copy or the fund that takes *me*?"

### Step 5. Hedge funds for everyone?
Funds with daily exit (**liquid alternatives**) use similar strategies. On average they earn 1 to 2% less a year than their big brothers. Why?
- Daily exit forbids everything that is illiquid, which perhaps pays best.
- Leverage and short selling are limited by law.
- The best managers do not need this business.
As a moderate addition: fine. As "hedge funds for everybody": disappointing.

### Step 6. Caution with packaging
| Product | What is easily overlooked |
|---|---|
| Leveraged index fund (2×, daily) | after +10%, −10% you have not −1 but −4%. In a zigzag it melts away. |
| Structured note with 9% coupon | you have *sold insurance*: in a crash you get the shares |
| Listed private equity company | moves like a share with leverage, often 20 to 30% below its value |

%% Why the double one melts
1.10\cdot0.90=0.99 || Simple: −1%.
1.20\cdot0.80=0.96 || Double each day: −4%, not −2%.
%%

### Step 7. What is it good for?
1. As a **yardstick**: would the copy have done the same? Then why pay 2 and 20? 2. As a **parking place** until a good manager opens. 3. As a **cheap addition** for those with no access.`,
      sym: R`R | Return of the index | Per year, after costs.`,
      check: R`?? A fund charges 2 and 20 and has an R² of 0.92 against four futures. What are you paying for?
+ For ingredients that you can buy yourself for 0.3%
- For skill
= 92% of the fluctuation is bought in. Whether the rest is worth something is shown by the constant term.
??
?? Index +5%, −5%, +5%, −5%. A daily 3× fund?
- −1.5%
+ −4.5%
= (1.15 · 0.85)² = 0.9555. The index itself: −0.5%.
??
?? Which strategy is easiest to copy by rules?
+ Buying announced takeover targets
- Finding undervalued companies in Vietnam
= Public event, known price, clear rule.
??`,
      traps: R`A copy with a correlation of 0.9 is as good as the original :: Correlation says nothing about the level. 1.5% a year may still be missing.
Liquid means equally good, only more comfortable :: One pays for the comfort with return.
A double fund brings double the return :: Per *day*. Over a year it depends on the path.`,
      try: R`Regression: constant 0.4%, 0.5 shares (excess 5%), 0.2 bonds (excess 1.5%), cash 3%. Fee of the fund already deducted. (a) Return? (b) Part that can be copied? (c) Copy with 0.4% costs?
++ Solution
1. $3+0.4+2.5+0.3=6.2\%$.
2. 5.8%.
3. 5.4%. The difference of 0.8 is the price for simplicity, daily exit and no manager risk.
++`,
      sum: R`1. A large part of the return of average hedge funds comes from ingredients that can be bought cheaply.
2. One can copy results with factors, activities with rules, or the shape of the distribution.
3. Copies lag and lack everything illiquid.
4. The best funds cannot be copied, but one can rarely get into them either.
5. Copies are most useful as a yardstick for what one pays a real fund for.`,
      viz: { alCook: root => G(root, 'The copy runs behind', 'Schematic: value over 24 months, crash in month 10', { x: [0, 24, 'Months'], y: [80, 125, 'Value'], zero: false }, [
        ['Hedge fund index', t => t < 10 ? 100 + t : t < 13 ? 110 - 3 * (t - 10) : 101 + 1.1 * (t - 13), 'The original', 'The managers reduced their shares in the second month of the crash.'],
        ['Copy', t => t < 10 ? 100 + .88 * t : t < 13 ? 108.8 - 5 * (t - 10) : 93.8 + .95 * (t - 13), 'The copy', 'Before the crash almost the same. During it the copy still holds what was right last year, and falls more deeply. Afterwards it goes on in parallel.']]) }
    },
    technical: {
      before: R`- What returns and averages are: [describing data](@quant:moments).`,
      ask: R`A trading rule is right in only **38%** of all cases. It wins **1.3%** each time and loses **0.6%** each time. **Would you trade it? And would your answer be the same if every trade cost 0.1%?**`,
      steps: R`### Step 1. More often wrong than right, and yet good
%% Expected value per trade
0.38\cdot1.3-0.62\cdot0.6=+0.12\% || Positive, although it fails in almost two of three cases.
0.12-0.10=+0.02\% || After costs almost nothing is left.
%%
So the hit rate alone says nothing. And **costs decide**. A rule that trades 40 times a year needs 4% merely to pay its costs.

### Step 2. The simplest signal
Average the prices of the last 200 days. Is today's price above it? Then we are in an upward trend: buy. Below: out.
It does not predict anything. It **follows**. So it always comes in too late and goes out too late.

<viz alTrend>

It earns in long movements and loses a little each time in a zigzag. That is why its results look like this: many small losses, few large gains.

### Step 3. Why should trends exist at all?
Not because charts are magic but because people and institutions are slow:
- News gets around gradually. Not everyone reads on the first day.
- A pension fund buys for a billion over *three months*.
- Central banks move in small steps.
- After successes others jump on.

### Step 4. And yet the opposite is also true
| Period | What usually happens | Why? |
|---|---|---|
| Days to weeks | swings back | somebody had to sell in a hurry; whoever helped is paid |
| **3 to 12 months** | **continues** | slowness |
| 3 to 5 years | swings back | exaggeration |

"Trend or reversal?" is therefore the wrong question. The right one is: *over what period?*

### Step 5. Three ways of looking
**Technical**: only price and volume. **Fundamental**: what is it worth? **Behavioural**: what do others feel, and who *has to* act soon? They can be combined well: buy what is cheap *and* has begun to rise. Cheap alone can become cheaper for years.

### Step 6. The greatest danger is you
You test 500 rules on the past. By pure chance, about 25 of them look "significant" at 5%, and the best looks wonderful.
%% How honest is a test?
500\cdot5\%=25 || False discoveries.
%%
So: first the *reason*, then the test. Keep back a part of the data. Subtract costs. And expect half of what the test shows.

### Step 7. What does it bring in a portfolio?
Trend followers often earned money in long crises (2008, 2022), because these are trends as well, downwards. In a sudden crash (March 2020) they were too slow. For this protection one accepts long, boring years. More on this: [macro and futures funds](@hf:macro).`,
      check: R`?? Rule A: 70% hits, wins 0.5, loses 1.5. Rule B: 35% hits, wins 3, loses 1.2. Which one?
- A
+ B
= A: 0.35 − 0.45 = −0.10. B: 1.05 − 0.78 = +0.27. A feels better and is worse.
??
?? A stock falls by 8% in a day without news. What does experience say about the next few days?
+ Rather a small recovery
- Rather a further fall
= Somebody sold hastily. But without news one should first be sure that there really is none.
??
?? A backtest shows 25% a year with 200 parameters. You …
- invest
+ throw it away
= With 200 screws one can adapt to any past.
??`,
      traps: R`A good rule is usually right :: Trend followers are wrong in 60% of cases. What counts is the size of gains and losses.
Charts predict the future :: They show what people are doing. Sometimes this continues.
What has worked for 50 years continues :: Maybe, if there is a reason. When everyone knows it, it usually becomes smaller.`,
      try: R`Hits 42%, gain 2.0%, loss 1.1%, costs 0.15%, 30 trades a year. (a) Per trade? (b) Per year? (c) With twice the costs?
++ Solution
1. $0.84-0.638-0.15=+0.05\%$.
2. about +1.6%.
3. $-0.098\%$ per trade: −2.9% a year. The strategy exists only for whoever trades cheaply.
++`,
      sum: R`1. A rule may be wrong more often than right if gains are larger than losses.
2. Moving averages predict nothing, they follow, and earn only with long movements.
3. Trends arise because information, large orders and institutions are slow.
4. Prices tend to swing back over days and years and to continue over months.
5. Whoever tests many rules will find one that worked by chance, so the reason comes first.`,
      viz: { alTrend: root => { const p = t => 100 + (t < 6 ? 5 * Math.sin(t * 2.1) : t < 16 ? 5 * Math.sin(12.6) + 5.2 * (t - 6) + 1.5 * Math.sin(t * 2) : 52 - 7 * (t - 16) + 2 * Math.sin(t * 2)); const ma = t => { let s = 0, n = 0; for (let u = Math.max(0, t - 4); u <= t + 1e-9; u += .1) { s += p(u); n++; } return s / n; }; G(root, 'Late in, late out', 'Schematic: price over two years', { x: [0, 22, 'Months'], y: [85, 160, 'Price'], zero: false }, [
        ['Price', p, 'The price', 'First a zigzag, then a long rise, then a fall.'],
        ['Average of four months', ma, 'The signal', 'In the zigzag the price crosses the line again and again: many small losses. In month seven it stays above it, until month seventeen. One misses the beginning and the end and still earns the long middle.']]); } }
    },
  });
})();
