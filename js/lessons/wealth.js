/* Vezetett leckék a vagyonkezelés moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('wealth', {
    client: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`Anna has **1 million** and says: "I want a good return with little risk." So do we all. She needs **40,000** a year for the next 25 years. In March 2020 she sold everything after a fall of 15%. **What percentage of shares should she have? Her sentence does not help. The other two facts do.**`,
      like: R`**The bridge with two signs.** A lorry comes to a bridge. The first sign says "maximum 49 tonnes": that is what the *bridge* can bear. The second hangs in the cab: "above 33 tonnes I get dizzy and jump out": that is what the *driver* can bear. Which one do you obey? **The smaller one.** A bridge that would have held is no use to a driver who has jumped.

Build both signs yourself:

<viz clBridge>`,
      steps: R`### Step 1. Three things that are all called "risk"
| | The question | How do you find out? |
|---|---|---|
| **Capacity** | How much *can* she lose before her plan fails? | calculate |
| **Tolerance** | How much *is she willing* to lose? | ask, better: look at what she *did* |
| **Perception** | How dangerous does it feel *today*? | read the newspaper |

The adviser may change the perception by explaining, must respect the tolerance, and must never exceed the capacity.

### Step 2. Calculate the capacity
%% What must not be lost
40{,}000\cdot19.52=781{,}000 || Present value of 25 years at 2% real interest.
1{,}000{,}000-781{,}000=219{,}000 || This is what she can do without.
\frac{219{,}000}{45\%}=487{,}000 || In a severe crash shares fall by 45%. So at most **49%** in shares.
%%

### Step 3. Look at the tolerance
%% What she was able to bear in 2020
\frac{15\%}{45\%}=33\% || She sold at −15% of her wealth. With a third in shares she would have to bear exactly that much in a crash.
%%
**The smaller one counts: about a third.** Whoever recommends 49% to her has calculated correctly and will still be wrong: she will sell at the bottom.

<viz weAnna>

### Step 4. What to ask instead of "what is your risk tolerance?"
- What did you do in March 2020? What would you do differently today?
- What should the money *make possible*?
- What are you afraid of?
- Who else decides?
Behind the wish for security there may be a childhood in which everything was lost, behind the wish for return a brother-in-law. Whoever does not know this recommends the right portfolio to the wrong person.

### Step 5. Why not just like a pension fund?
| Pension fund | Private person |
|---|---|
| lives for ever | gets married, divorced, ill, dies |
| pays no tax | pays tax on almost everything |
| has a committee | has a sleepless night |

### Step 6. What is good advice worth?
%% An illustrative calculation
200{,}000 || Anna's shares before the crash of 34%.
132{,}000 || At the bottom she wants to sell. The adviser talks to her for an hour.
200{,}000 || Five months later the old level has been reached again.
68{,}000 || **The value of that hour.**
%%
Studies find the benefit of advice less in selecting securities than in taxes, discipline, and a sensible plan.

### Step 7. Who pays the adviser, and for what?
| Paid by | Good | Temptation |
|---|---|---|
| commission | cheap for those who do nothing | to trade a lot |
| % of assets | grows with you | never to say "pay off your mortgage first" |
| hour or flat fee | neutral | deters small clients |

None is free of conflict. It has to be *disclosed*.`,
      map: R`| On the road | Risk profile | Our number |
|---|---|---|
| Sign at the bridge | capacity: calculated | $\frac{219{,}000}{45\%}$, that is 49% |
| Sign in the cab | tolerance: observed | $\frac{15\%}{45\%}=33\%$ |
| Fog, in which the bridge looks lower | perception | changes with the newspaper |
| Smaller sign counts | risk profile | about a third |

**The doctor and the patient's wish.** "I want to be slim and never go without anything." The doctor does not write this down as a treatment goal. They ask what the patient ate yesterday. *Anna's sentence is a wish. March 2020 is her diet diary.*

> Where the picture stops being true: a bridge bears the same weight every day. People feel strong after good years and weak after bad ones. So look at what they did in a bad one.`,
      check: R`?? A 30-year-old with a safe job and no dependants cannot sleep after −5%. What decides?
- Capacity: high, so 90% shares
+ Tolerance: begin low, explain, increase in steps
= They could bear it, but will not hold it. A plan that is given up brings nothing.
??
?? A 70-year-old wants 100% shares, with just enough money for the rest of life. What decides?
+ Capacity
- Tolerance: it is their money
= They *want* to but *cannot*. The adviser has to say so clearly, and in writing.
??
?? "I would hold on if it fell by 30%." How reliable is this?
- Very
+ Not very, if it has never happened to them
= Behaviour in the past beats answers in a questionnaire.
??`,
      traps: R`A questionnaire measures risk tolerance :: It measures the mood on the day of filling it in.
Young people should have many shares :: *Can*. Whether they will hold them is another question.
The best portfolio is the one with the highest return per risk :: The best is the one the client still has in ten years.`,
      try: R`Wealth 2.0 million, need 60,000 a year for 30 years at 2% real (factor 22.40). Sold at −20% in 2008. Crash 45%. (a) Capacity? (b) Tolerance? (c) Recommendation?
++ Solution
1. $2{,}000-1{,}344=656$; $/0.45=1{,}458$: 73%.
2. $20/45=44\%$.
3. About 45%, and talk about it again.
++`,
      sum: R`1. Capacity is calculated, tolerance is observed, perception changes with the news.
2. The lower of capacity and tolerance limits the risk.
3. Past behaviour says more than any questionnaire.
4. The value of advice lies mainly in discipline, tax and planning.
5. Every form of payment has a conflict of interest, which must be disclosed.`,
      viz: { clBridge: root => (() => { const X = v => { const pv = v.w * (1 - 1.02 ** -v.y) / .02, cap = Math.max(0, Math.min(100, (1000 - pv) / 450 * 100)), tol = Math.min(100, v.t / .45); return [cap, tol, pv]; }; Z.bars(root, { title: 'What do the bridge and the driver bear?', note: 'Wealth 1 million. A severe crash costs shares 45%.', max: 100, sliders: [['w', 'Needs a year, thousand', 0, 60, 1, 40, f(0)], ['y', 'For … years', 5, 40, 1, 25, f(0)], ['t', 'Sold everything at a loss of', 5, 45, 1, 15, v => f(0)(v) + '%']],
        rows: v => { const x = X(v); return [['The bridge: capacity', x[0], f(0)(x[0]) + '%', C.water], ['The driver: tolerance', x[1], f(0)(x[1]) + '%', C.hot], ['Allowed in shares', Math.min(x[0], x[1]), f(0)(Math.min(x[0], x[1])) + '%', C.ok]]; },
        out: v => { const x = X(v); return `<span>Must not be lost: ${f(0)(x[2])} thousand. ${x[0] < x[1] ? 'Here the bridge decides. No courage makes it stronger.' : 'Here the driver decides. No calculation makes them braver.'}</span>`; } }); })(), weAnna: root => G(root, 'How much can go wrong?', 'Loss in a crash (shares −45%), thousands', { x: [0, 100, 'Share of shares, %'], y: [0, 460, 'Loss'], vline: 33 }, [
        ['Loss in a crash', s => 4.5 * s, 'The loss', 'With 60% shares it is 270,000.'],
        ['Capacity', () => 219, 'What she can', 'Up to 49% her plan survives.'],
        ['Tolerance', () => 150, 'What she will bear', 'Up to 33%. Beyond that she sells at the bottom, as she did in 2020. The lower line counts.']]) }
    },
    capital: {
      before: R`- Present value: [the time value of money](@quant:tvm).`,
      ask: R`Two people retire with **1 million** each and withdraw **50,000** a year. Both earn **the same returns** over fifteen years, only in **reverse order**. One then still has **863,000**, the other **nothing**. **How can that be?** And what is the most valuable thing that a 28-year-old with 8,000 in the bank owns?`,
      like: R`**The herb on the windowsill.** You have a pot of basil and pick a handful every week. If it gets sun at first, it becomes bushy, and later you can pick through three dark weeks. If the dark weeks come *first*, you pick the few leaves off a tiny plant. When the sun finally shines, there is only a stalk, and **a stalk without leaves cannot use the sun**. The same weather, the same number of sunny days, the same handful. Only the order.

Turn the weather round, and pick less:

<viz caHerb>`,
      steps: R`### Step 1. The invisible fortune
%% A salary of 45,000 for 37 years
\text{present value}\approx1{,}070{,}000 || With 2% growth and 4.5% interest.
8{,}000 || The bank account.
%%
This is **human capital**: more than 99% of the wealth, and no statement shows it. In the course of life one is exchanged for the other. *Saving is translating work into later freedom.*

### Step 2. It has a character
The salary of a civil servant is like a **bond**: they may hold more shares. The income of a stockbroker is itself like a **share**: caution with the rest. Whoever has savings in shares of their own employer doubles the same bet.

### Step 3. Saving or return: what counts more?
%% 6,000 a year, 5%
\text{after 10 years}:\;75{,}000\;\text{(+2 points of return: }83{,}000,\;\text{+50\% saving: }113{,}000) ||
\text{after 35 years}:\;542{,}000\;\text{(+2 points: }829{,}000,\;\text{+50\%: }813{,}000) ||
%%
In the first years the **savings rate** counts, later the **return**. Whoever thinks about the best fund at 25 is thinking about the wrong thing.

### Step 4. The order
Fifteen returns, from +22% to −18%, average 3.2%.
| After year | Good years first | Bad years first |
|---|---|---|
| 1 | 1,159 | 855 |
| 5 | 1,667 | 386 |
| 10 | 1,789 | 183 |
| 15 | **863** | **0** |

Whoever withdraws 50 from 500 takes 10%, not 5. The shares sold at the bottom are missing in the recovery. This is **sequence risk**. *Without* withdrawals the order would not matter at all.

<viz weOrder>

What helps? Two years of expenses in cash. Spend less in bad years. More bonds in the five years before and after retirement, when the wealth is at its largest.

### Step 5. Will it be enough?
Averages are therefore useless. Simulate thousands of lives and count. "In 85% it lasts." That is not a grade but the beginning of a conversation: *in 15 of 100 futures you would have to spend less. Would that be possible, and on what?*

### Step 6. People think in goals
| Goal | How certain? | Portfolio |
|---|---|---|
| Roof, food, health | 97% | safe bonds, annuity |
| Habits, holidays | 85% | mixed |
| World tour, inheritance | 60% | shares |

Together it is mathematically not perfect. But everybody understands it, and therefore sticks to it.

### Step 7. Write it down
On one page (**investment policy statement**): goals, time, need, limits, mixture, when we rebalance, and *what we do if it falls by 30%*. Signed on a calm day, for reading on a bad one.`,
      map: R`| On the windowsill | Retirement | Our number |
|---|---|---|
| Plant | savings | 1 million |
| Handful every week | withdrawal | 50,000 a year |
| Weather | returns | on average 3.2% |
| Dark weeks at the beginning | sequence risk | 0 instead of 863,000 |
| Not picking | saving phase | order does not matter |

**The well in the cellar.** A 28-year-old thinks they own 8,000. In their cellar there is a well that gives 45,000 every year for 37 years: worth over a million. *They are rich, only not liquid.* So they need no caution with the 8,000, but very much with the well: that is what one insures, and trains.

> Where the picture stops being true: basil dries up completely. A person can eat less in a dark year, and this flexibility is worth more than any clever fund.`,
      check: R`?? A 26-year-old teacher and a 26-year-old musician save the same. Who can hold more shares?
+ The teacher
- The musician
= Safe income is like a large bond.
??
?? Which year is the worst for a crash?
- 20 years before retirement
+ The first year of retirement
- The last year of life
= The wealth is at its largest, and withdrawals begin.
??
?? Someone withdraws nothing and adds nothing. Returns +20, −10 or −10, +20: what is better?
- The first
+ The same
= 1.2 · 0.9 = 0.9 · 1.2. Only cash flows make the order important.
??`,
      traps: R`5% average return means 5% can be withdrawn :: Only if every year brings 5%. That never happens.
Shares are for the young because they have time :: Above all because their work is a large, fairly safe asset.
90% probability of success is a promise :: It is a calculation with assumptions about the coming thirty years.`,
      try: R`1,000, withdrawal of 60 at the beginning of each year. Returns: (a) +20, 0, −20. (b) −20, 0, +20.
++ Solution
1. $940\to1{,}128$; $1{,}068$; $1{,}008\to806$.
2. $940\to752$; $692$; $632\to758$. The same average, 48 less after only three years.
++`,
      sum: R`1. For young people the ability to work is by far the largest asset.
2. The kind of income determines how much risk the rest may have.
3. At first the savings rate counts, later the return.
4. With withdrawals the order of returns decides, and bad first years are the worst.
5. Separate portfolios for separate goals are not perfect but are kept.`,
      viz: { caHerb: root => (() => { const a = [1000, 1159, 1309, 1447, 1565, 1667, 1746, 1798, 1835, 1839, 1789, 1686, 1506, 1281, 1009, 863], R = a.slice(1).map((x, i) => x / (a[i] - 50)), run = (r, w) => r.reduce((V, g) => { V.push(Math.max(0, (V[V.length - 1] - w) * g)); return V; }, [1000]);
      Z.base(root, { title: 'Sun first or darkness first', note: 'One million, the same fifteen returns, once in this order and once reversed. Thousands.', sliders: [['w', 'Picked every year', 0, 90, 5, 50, f(0)]],
        draw(v, W) { const A = run(R, v.w), B = run([...R].reverse(), v.w), h = 230, m = Math.max(...A, ...B, 1000), X = i => 14 + (W - 90) * i / 15, y = z => 196 - 176 * z / m, p = S => S.map((z, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${y(z).toFixed(1)}`).join(''); let ya = y(A[15]), yb = y(B[15]); if (Math.abs(ya - yb) < 18) { const c = (ya + yb) / 2; ya = c - 9; yb = c + 9; }
          return { svg: Z.L(X(0), y(0), X(15), y(0), C.soft, 1.5) + `<path d="${p(A)}" fill="none" stroke="${C.ok}" stroke-width="3"/><path d="${p(B)}" fill="none" stroke="${C.bad}" stroke-width="3"/>` + Z.T(X(15) + 8, ya + 4, f(0)(A[15]), { a: 'start', b: 1, c: C.ok }) + Z.T(X(15) + 8, yb + 4, f(0)(B[15]), { a: 'start', b: 1, c: C.bad }) + Z.T(X(0), 218, 'today', { a: 'start', c: C.soft }) + Z.T(X(15), 218, 'year 15', { a: 'end', c: C.soft }), h,
            out: `<span><b style="color:${C.ok}">Green</b>: sun first. <b style="color:${C.bad}">Pink</b>: darkness first. ${v.w === 0 ? '<b>Whoever does not pick ends up at the same place</b>, whatever the order.' : B[15] <= 0 ? 'Only a stalk remains.' : 'It survives because less is picked.'}</span>` }; } }); })(), weOrder: root => { const a = [1000, 1159, 1309, 1447, 1565, 1667, 1746, 1798, 1835, 1839, 1789, 1686, 1506, 1281, 1009, 863], b = [1000, 855, 660, 537, 448, 386, 336, 295, 257, 219, 183, 146, 108, 66, 19, 0], at = v => t => { const i = Math.min(14, Math.floor(t)); return v[i] + (v[i + 1] - v[i]) * (t - i); }; G(root, 'Two retirees, the same returns', 'Thousands; 50 withdrawn every year', { x: [0, 15, 'Year of retirement'], y: [0, 2000, 'Wealth'] }, [
        ['Good years first', at(a), 'Lucky', 'When the bad years arrive there is plenty to draw on.'],
        ['Bad years first', at(b), 'Unlucky', 'After three years half is gone. The good years do come, but there is hardly anything left that could grow.']]); } }
    },
    tax: {
      before: R`- Compound interest: [the time value of money](@quant:tvm).`,
      ask: R`Two sisters each invest **100,000** at **6%** for **30 years**. Both pay **25%** tax on the gain. One ends up with **375,000**, the other with **456,000**. **The same investment, the same tax rate. Where do the 81,000 come from?**`,
      like: R`**The snowball and the shovel.** Two sisters roll a snowball down a hill. The state is entitled to a quarter of all the snow that is added. With the first it comes along after *every* turn and shovels away a quarter of the new snow. With the second it waits at the bottom. It takes the same quarter there. But on the way down **the snow that was not yet shovelled away has collected snow itself.**

Roll:

<viz taSnow>`,
      steps: R`### Step 1. *When* is the question
%% The two sisters
6\%\cdot0.75=4.5\%:\;100\cdot1.045^{30}=375 || The first pays every year, e.g. on interest.
100\cdot1.06^{30}=574 || The second only on sale. Until then everything goes on working.
574-25\%\cdot474=456 || Then she pays.
%%
The tax that was not yet paid was an **interest-free loan from the state**. This is the core of the whole subject: *not avoiding, but postponing and placing cleverly.*

<viz weSisters>

### Step 2. What is taxed how?
| | Rate (often) | When? |
|---|---|---|
| Interest, rent | full | every year |
| Dividends | reduced | every year |
| Price gains | reduced | **on sale** |

So a bond at 5% and a share that rises by 5% are two quite different things after tax. (Rules differ from country to country, the principle does not.)

### Step 3. Three drawers
- **Taxable**: tax on everything, all the time.
- **Deferred**: contributions deductible, withdrawals taxed.
- **Exempt**: contributions out of taxed money, never again after that.
%% Second or third? With 10,000 of salary, 25% tax
10{,}000\cdot5.743\cdot0.75=43{,}076 || Deferred: everything grows, then tax.
10{,}000\cdot0.75\cdot5.743=43{,}076 || Exempt: first tax, then growth. **The same!**
%%
Multiplication does not care about order. So only this counts: *will your tax rate be higher or lower later than now?* Student today, consultant tomorrow: the third. High earner before retirement: the second.

### Step 4. What into which drawer?
What is taxed heavily every year (bonds, funds that trade a lot) into the protected ones. Shares held for a long time into the taxable one. This **asset location** costs nothing and brings about 0.2 to 0.5% a year.

### Step 5. Even losses are useful
A position is 20,000 down. Sell, offset the loss against gains, buy something *similar*.
%% What is it worth?
25\%\cdot20{,}000=5{,}000 || Less tax today.
-5{,}000 || But more later, since the new purchase price is lower.
5{,}000\cdot(1.06^{10}-1)\cdot0.75\approx3{,}000 || What remains is the interest on the deferral, over ten years.
%%
Nice, but not a miracle. And beware: not the *same* security within the waiting period.

### Step 6. In which order to withdraw?
Usual: first the taxable drawer, then the deferred one, the exempt one last. Better: a little from the deferred one *every year*, as long as the tax rate is low.

### Step 7. The tail must not wag the dog
"If I sell, a quarter goes to the state!" So somebody keeps 40% of their wealth in one share. It falls by 60%. **25% of the gain saved, 60% of the price lost.** First the investment decision, then the tax.`,
      map: R`| On the hill | Tax | Our number |
|---|---|---|
| Snow added with each turn | return | 6% |
| Shovel after every turn | taxed every year | $6\%\cdot0.75=4.5\%$ |
| Shovel at the bottom | taxed on sale | 25% of 474 |
| Snow collected by the snow that was left | deferral | 81 |
| Short hill | short period | hardly any difference |

**The cloakroom.** Muddy boots, wet coat, umbrella: each thing has its place, and the hall stays clean. Bonds, whose interest is taxed every year, belong in the sheltered drawer. A share that you will not sell for twenty years can stay outside, it does not drip. *The same things, only hung up differently.*

> Where the picture stops being true: the shovel at the bottom may have become larger by then. Whoever defers for thirty years is also betting on tomorrow's laws.`,
      check: R`?? A tax-exempt bond yields 3.4%, a taxable one 5%, tax rate 35%. Which one?
+ The exempt one
- The taxable one
= 5 · 0.65 = 3.25%. With a tax rate of 25% it would be the other way round.
??
?? Tax rate today 42%, in retirement 25%. Which drawer?
+ Deferred
- Exempt
= Deduct at 42, pay at 25. A gift of 17 points.
??
?? A fund turns over its whole portfolio every year. In which drawer does it do the least harm?
- Taxable
+ Protected
= It realises gains every year, like the first sister.
??`,
      traps: R`Tax-free is always better :: Compare after tax: taxable yield times (1 minus tax rate).
Loss harvesting cancels tax :: It postpones it.
Never sell, because of the tax :: A gain on which tax must be paid is still a gain.`,
      try: R`50,000 for 20 years at 7%, tax 30%. (a) Taxed every year? (b) Only at the end?
++ Solution
1. $50\cdot1.049^{20}=130.2$.
2. $50\cdot1.07^{20}=193.5$; $193.5-0.3\cdot143.5=150.4$. 20,000 more.
++`,
      sum: R`1. Deferred tax goes on earning, like an interest-free loan.
2. Interest is usually taxed fully every year, price gains only on sale.
3. Deferred and exempt accounts are the same if the tax rate is the same.
4. Put what is taxed heavily every year into the protected accounts.
5. Tax comes after the investment decision, never before it.`,
      viz: { taSnow: root => (() => { const X = v => { const r = v.r / 100, t = v.t / 100, a = 100 * (1 + r * (1 - t)) ** v.y, g = 100 * (1 + r) ** v.y, b = g - t * (g - 100); return [a, b, g]; }; Z.bars(root, { title: 'Shovelled every year or once at the end?', note: 'Thousands, starting from 100.', max: 620, sliders: [['y', 'Years', 1, 35, 1, 30, f(0)], ['r', 'Return', 1, 8, .5, 6, v => f(1)(v) + '%'], ['t', 'Tax', 0, 50, 5, 25, v => f(0)(v) + '%']], buttons: [['Roll from the top', (s, show, go) => { s.y.value = 1; show(); go({ y: 30 }, 2600); }]],
        rows: v => { const x = X(v); return [['Shovelled every year', x[0], f(0)(x[0]), C.hot], ['Shovelled once at the bottom', x[1], f(0)(x[1]), C.ok]]; },
        out: v => { const x = X(v); return `<span>Difference: <b>${f(0)(x[1] - x[0])}</b>. The shovel at the bottom takes ${f(0)(x[2] - x[1])}, and nevertheless more is left.</span>`; } }); })(), weSisters: root => G(root, 'The two sisters', '100,000 at 6%, tax rate 25%, value after tax', { x: [0, 40, 'Years'], y: [0, 800, 'Thousands'], vline: 30 }, [
        ['Tax every year', t => 100 * 1.045 ** t, 'First sister', '4.5% net, year after year.'],
        ['Tax at the end', t => 25 + 75 * 1.06 ** t, 'Second sister', 'After ten years only 4,000 apart. After thirty 81,000. Deferral needs time.'],
        ['No tax', t => 100 * 1.06 ** t, 'Exempt account', 'If the money put in has already been taxed.']]) }
    },
    risks: {
      before: R`- Human capital: [goals and capital](@wealth:capital).`,
      ask: R`A family with two small children insures the **telephone** and the **luggage**, but not the **income** of the parent who earns 60,000 a year. **How much is missing if this parent dies tomorrow?** And the other way round: **why does a life annuity pay more than any bond?**`,
      like: R`**The goose that lays the eggs, once more.** A family insures the basket (telephone) and the eggs in it (luggage). On the goose that lays 60,000 a year there is no insurance: "Nothing has ever happened to her." **Whoever insures the small and forgets the large has read the brochure, not the table.**

How much would be missing?

<viz riGoose>`,
      steps: R`### Step 1. When is insurance sensible?
On average you lose by it, for the insurer has costs. You buy it nevertheless if the loss would be **unbearable**.
| | Rare | Frequent |
|---|---|---|
| **Terrible** | insure | avoid |
| **Small** | bear | bear, or prevent |

The telephone is at the bottom. The income is at the top left.

### Step 2. How much life insurance?
%% Replace the lost human capital
60-15=45 || Income in thousands, minus what the parent would have used personally.
45\cdot17.41=784 || For 25 years, at 3%.
784-100=684 || Minus savings. **Around 700,000.**
%%
This sounds like a lot. For a healthy 35-year-old it costs less than an evening meal a month, if it is pure *term* insurance. With age it is needed less, since work has turned into savings.

<viz weNeed>

And the most frequent mistake: **disability** is more probable than death at this age, and more expensive, for the person still has to live.

### Step 3. The opposite risk: living too long
Whoever retires at 65 lives to about 85 *on average*. But perhaps to 100.
%% How much may you use each year from 100?
\frac{100}{14.88}=6.7 || If you knew that it would be 20 years (3% interest).
\frac{100}{21.49}=4.7 || For 35 years, to be on the safe side. **30% less, every year, just in case.**
%%

### Step 4. Together it is cheaper
1,000 people of high age each put in 100 for a year. 10% die. Interest 3%.
%% Whoever remains
\frac{103}{0.9}=114.4 || **14.4% instead of 3%.** Paid by those who are no longer there.
%%
This is the **mortality credit**. No bond in the world can offer it. That is why an annuity pays more than a bond of the same safety. It is not a trick but an insurance against a long life.

### Step 5. Why does nobody want it?
"And if I die tomorrow, the money is gone!" That is true, and it is *exactly* what pays for the others. The idea is stronger than the calculation (**annuity puzzle**). A compromise: an annuity for the *basic needs*, everything else remains free.

Caution: if it does not rise with inflation, 1,000 a month are worth only 550 after 30 years at 2%.

### Step 6. The household as an enterprise
Four columns on one sheet, once a year: *What do we have? What could destroy it? How likely, how bad? What do we do (avoid, reduce, pass on, bear)?*`,
      map: R`| On the farm | Insurance | Our number |
|---|---|---|
| Goose | human capital of the earner | 60 a year |
| Eggs she eats herself | own consumption | 15 |
| All eggs of the next 25 years, today | present value | $45\cdot17.41=784$ |
| Larder | savings | 100 |
| Price of the insurance | term life cover | less than an evening meal a month |

**The shared table of the hundred-year-olds.** Twenty friends lay out food for their old age. Alone, each must fill the larder for thirty-five years, for perhaps *they* will be the one who reaches a hundred. Together they fill it for the average. Those who leave the table early leave their portions to those who stay. *This is why an annuity pays more than any bond*: the surplus comes not from the interest but from the empty chairs.

> Where the picture stops being true: one cannot replace a parent with 700,000. The insurance only makes sure that grief and eviction do not come in the same month.`,
      check: R`?? Which insurance does a single 28-year-old without dependants need most?
- Life insurance
+ Disability insurance
- Luggage insurance
= Nobody lives on their income except themselves. But they do for another 40 years.
??
?? Who gains from a life annuity in a mathematical sense?
+ Those who live longer than average
- Everybody
= Those who die early pay for them. That is why healthy people buy them, and the insurer calculates accordingly (adverse selection).
??
?? A family has 3 million and earns 100,000. How much life insurance?
+ Hardly any
- 2 million
= The savings already replace the income.
??`,
      traps: R`Insurance is a poor investment :: It is no investment. A fire insurance that never paid was not a waste.
Insure what happens often :: What happens often is part of the budget.
With savings one needs no annuity :: Only if one knows how old one will be.`,
      try: R`Income 80, own use 20, for 18 years at 2.5% (factor 14.353), savings 250. (a) Need? (b) And in ten years (8 years left, factor 7.170, savings 500)?
++ Solution
1. $60\cdot14.353-250=611$ thousand.
2. $430-500<0$: none any more.
++`,
      sum: R`1. Insure what is rare and unbearable, and bear yourself what is frequent and small.
2. The need for life insurance is the lost income after own consumption, minus savings.
3. Disability is more likely than death and is usually forgotten.
4. An annuity shares the risk of a long life, and the money of those who die early pays for the others.
5. An annuity for basic needs and freedom for the rest is a sensible compromise.`,
      viz: { riGoose: root => (() => { const A = n => n <= 0 ? 0 : (1 - 1.03 ** -n) / .03; Z.bars(root, { title: 'If the goose is no longer there', note: 'Thousands, 3% interest.', max: 1700, sliders: [['i', 'Income a year', 20, 100, 5, 60, f(0)], ['u', 'Used personally', 0, 40, 5, 15, f(0)], ['n', 'Years until the children are independent', 0, 30, 1, 25, f(0)], ['s', 'Savings', 0, 800, 50, 100, f(0)]],
        rows: v => { const n = Math.max(0, v.i - v.u) * A(v.n); return [['Eggs that will be missing, worth today', n, f(0)(n), C.bad], ['Already in the larder', v.s, f(0)(v.s), C.ok], ['To be insured', Math.max(0, n - v.s), f(0)(Math.max(0, n - v.s)), C.hot]]; },
        out: v => { const n = Math.max(0, v.i - v.u) * A(v.n); return `<span>${n <= v.s ? '<b>No insurance needed any more.</b> The larder has replaced the goose.' : `Compare: a telephone costs 1. Here ${f(0)(n - v.s)} times as much is at stake.`}</span>`; } }); })(), weNeed: root => { const af = n => n <= 0 ? 0 : (1 - 1.03 ** -n) / .03; G(root, 'Work turns into savings', 'Family, thousands', { x: [35, 65, 'Age of the earner'], y: [0, 950, 'Amount'] }, [
        ['Human capital for the family', a => 45 * af(60 - a), 'The invisible fortune', 'At 35: 784,000. It disappears by itself, year by year.'],
        ['Savings', a => 100 * 1.05 ** (a - 35) + 12 * (1.05 ** (a - 35) - 1) / .05, 'The savings', 'They grow slowly at first and then faster.'],
        ['Insurance needed', a => Math.max(0, 45 * af(60 - a) - 100 * 1.05 ** (a - 35) - 12 * (1.05 ** (a - 35) - 1) / .05), 'The gap', 'Largest at the beginning, zero shortly before 50. Whole-life insurance would go on and be paid for nothing.']]); } }
    },
    concentrated: {
      before: R`- Diversification: [portfolio theory](@port:mpt).`,
      ask: R`Somebody founded a company that is now worth **40 million**: **95%** of their wealth. You say: "Diversify!" They smile: "This company made me rich. Your diversified portfolio has never made anyone rich." **Who is right?** And a single share with an expected return of **8% a year**: **why does it probably *lose* over 20 years?**`,
      like: R`**The hero of the desert.** A man crosses the desert without water and is celebrated. He writes a book: "Courage pays." You read it and nod. **The others who set off do not write books.** Around him lie sixty of a hundred who did the same thing. The founder who smiles at you is not lying. He is the survivor.

Send a hundred founders into the desert with one share each:

<viz coDes>`,
      steps: R`### Step 1. Both are right
> **Concentration creates wealth. Diversification preserves it.**

The question is in which phase a person is.

### Step 2. The average nobody experiences
One share: expected +8% a year, fluctuation 45%. Twenty years.
%% Two completely different numbers
1.08^{20}=4.7 || The **average** over many such shares: from 1 to 4.7.
e^{20\,(0.077-0.45^2/2)}=0.62 || The **typical** one (half are above, half below): **−38%**.
%%
How so? −50% needs +100%. Fluctuation eats away at growth. The average is produced by a few giants, and most are losers. The probability of having less than at the beginning after 20 years is **60%**.
%% The same with 16% fluctuation (diversified)
e^{20\,(0.077-0.16^2/2)}=3.6 || Typical: almost as much as the average.
%%
This is also what happened: since 1926 more than half of all American shares have earned less than short-term government bills, and about 4% of companies produced the entire gain.

<viz weOne>

### Step 3. Why do people not sell?
Tax, control, loyalty, gratitude, "I know it". Some are reasons, some feelings. Do not argue with "you must". Ask:
> *If you had 40 million in cash today: would you buy only this one share with it?*

### Step 4. First the family, then courage
How much does the family need, *whatever* happens to the company? Perhaps 6 million. **This amount has to be outside.** With the other 34 one may be brave. This sentence persuades more often than any statistics.

### Step 5. It is not all or nothing
| Way | What happens | Drawback |
|---|---|---|
| **Sell in steps** | 5% each quarter, by a fixed plan | tax |
| **Collar** | buy a put at 90, pay for it by selling a call option at 118 | no gain above 118 |
| **Borrow** against it | 50% of the value, invested broadly | if it falls, the bank wants money |
| **Exchange fund** | contribute it together with others | tied up for seven years |
| **Give away** | to a foundation, without tax on the gain | gone |

%% The collar
\text{below }90:\;90,\qquad90\text{ to }118:\;\text{the price},\qquad\text{above }118:\;118 || From an open future to a corridor. In some countries, if it is too narrow, it counts as a sale.
%%

### Step 6. Three cases
**Listed share**: everything above is possible. **Own company**: sell a part to a fund, recapitalise, sell to employees. Preparation takes years: [exit](@pe:exit). **Executives**: salary, bonus, shares, options and pension all depend on *one* company. When it is doing badly, they lose five things at once.`,
      sym: R`e | Exponential function | Growth with continuous compounding.`,
      map: R`| In the desert | Single share | Our number |
|---|---|---|
| Those who set off | many equal cases | 100 |
| Hero with a book | the few giants | five times and more |
| Average of all | $1.08^{20}$ | 4.7 |
| The one in the middle | $e^{20\,(0.077-0.45^2/2)}$ | 0.62 |
| Those who do not write | losers | 60 of 100 |

**Getting off the horse.** Somebody has won the race of their life on this horse. "Sell it?" It would be treason. So ask differently: *"If you were standing at the horse market today with 40 million, would you spend all of it on a single horse?"* Nobody has ever answered yes. And they do not have to sell the horse, only a few legs: step by step, or with a put as a saddle belt.

> Where the picture stops being true: the desert treats everybody the same. A founder knows their company and can steer it. That is worth something, but less than it feels like.`,
      check: R`?? An employee has 60% of their savings in shares of their own employer. What is the strongest argument against it?
+ Job and savings would be gone on the same day
- The share is overvalued
= Human capital and financial capital depend on the same thing. Remember Enron.
??
?? Which question comes first?
- How do I save tax?
+ How much must be safe outside the company?
- Which bank?
= Only then does the technique make sense.
??
?? A single share has an average return like the market, but more fluctuation. What do you get for it?
- More return
+ Nothing: the additional risk could have been diversified away
= The market pays only for risk that cannot be avoided: [CAPM](@port:capm).
??`,
      traps: R`I know the company, so it is less risky :: You know its *business*. Nokia's managers also knew theirs.
It has always recovered :: About 40% of all companies had a fall of 70% without a recovery.
Tax makes selling impossible :: 25% of the gain is certain and limited. The risk is not.`,
      try: R`Expected 9% a year, fluctuation 40%, 10 years. (a) Average? (b) Typical value (ln 1.09 = 0.086)?
++ Solution
1. 2.37.
2. $e^{10(0.086-0.08)}=1.06$. The average more than doubles, the typical one stands still.
++`,
      sum: R`1. Concentration creates wealth and diversification preserves it.
2. With strong fluctuation the average return comes from a few giants, while the typical share loses.
3. First set aside what the family needs whatever happens.
4. Between keeping and selling there are steps, collars, loans, exchange funds and gifts.
5. For employees and founders work, income and wealth often depend on the same company.`,
      viz: { coDes: root => (() => { const X = v => { const s = v.s / 100, z = (Math.log(1.08) - s * s / 2) * Math.sqrt(v.t) / s, N = KTPlot.normCdf, big = 1 - N((Math.log(5) - (Math.log(1.08) - s * s / 2) * v.t) / (s * Math.sqrt(v.t))); return [100 * (1 - N(z)), 100 * big]; };
      Z.crowd(root, { title: 'A hundred people with one single share each', note: 'Expected return 8% a year for everybody.', sliders: [['s', 'Fluctuation', 10, 60, 1, 45, v => f(0)(v) + '%'], ['t', 'Years', 1, 30, 1, 20, f(0)]], groups: v => { const [l, b] = X(v); return [['Heroes: five times as much or more', b, C.ok], ['A little more than at the start', 100 - l - b, C.water], ['Less than at the start', l, C.bad]]; },
        out: v => { const s = v.s / 100; return `<span>Average: ${f(1)(1.08 ** v.t)} times. The person in the middle: <b>${f(2)(Math.exp((Math.log(1.08) - s * s / 2) * v.t))}</b> times. ${v.s < 20 ? 'With a mixture there are few heroes and few dead.' : 'The heroes pull the average upwards.'}</span>`; } }); })(), weOne: root => G(root, 'Average and typical', 'Value of 1 with an expected return of 8% a year', { x: [0, 20, 'Years'], y: [0, 5, 'Value'] }, [
        ['Average of both', t => 1.08 ** t, 'The average', 'The same for the single share and for the portfolio.'],
        ['Typical portfolio (16%)', t => Math.exp((Math.log(1.08) - .0128) * t), 'Broadly diversified', 'The typical experience is close to the average.'],
        ['Typical single share (45%)', t => Math.exp((Math.log(1.08) - .10125) * t), 'One share', 'The typical experience is a loss. The same average, a completely different life.']]) }
    },
    transfer: {
      before: R`- How long does the money last: [goals and capital](@wealth:capital).`,
      ask: R`A couple aged 65 has **3 million** and wants to give the children something *now*, "before the state takes it". They need **60,000** a year. **How much may they give away without ringing their children's doorbell at the age of 88?** And how does one give a nineteen-year-old something without giving it to them?`,
      like: R`**The oxygen mask on the plane.** "Put on your own mask first, then help children." It sounds heartless and is the opposite: whoever faints helps nobody. Parents who give away too much too early are later sitting at the door of those they wanted to help. *First comes the air for thirty-five years. Only what lies above it is a gift.*

<viz trMask>`,
      steps: R`### Step 1. First yourself
%% Core capital
60{,}000\cdot27.08=1{,}625{,}000 || 35 years (up to 100), 1.5% real interest.
+500{,}000 || Reserve: care, bad markets.
\approx2{,}125{,}000 || **Core capital.** This remains.
3{,}000{,}000-2{,}125{,}000=875{,}000 || Only this may be given away.
%%
Many give too early, out of fear of tax, and then depend on their children. *No tax saving in the world is worth that.*

<viz weCore>

### Step 2. Give now or bequeath later?
With equal tax rates and equal rules: **the same**, for multiplication does not care about order. What tips the scales?
| For giving now | For later |
|---|---|
| annual tax-free amounts expire if unused | control, and the possibility of changing one's mind |
| future growth takes place with the children | the purchase price is often reset on inheritance: old gains are never taxed |
| one can see what they do with it | one does not know what one will still need |

%% Use the annual allowance
50{,}000\text{ a year},\;15\text{ years at }5\%:\;1{,}079{,}000 || In the children's hands.
30\%\cdot1{,}079{,}000=324{,}000 || Inheritance tax saved. *Without any trick, only by starting early.*
%%
(Amounts and rules differ from country to country.)

### Step 3. The English invention
A gives something to B so that B manages it *for* C: a **trust**. It separates three things that normally belong together: **owning, deciding, enjoying**. With it one can
- provide for a grandchild without giving a nineteen-year-old a million,
- look after a disabled child for life,
- protect wealth from creditors or a divorce.

| | Revocable | Irrevocable |
|---|---|---|
| Can I change it? | yes | no |
| Does it count as mine for tax and creditors? | yes | **no** |

There is no third column. *Protection costs control.* In countries with civil law, foundations and life insurance do similar things.

### Step 4. The law has its own opinion
In much of Europe spouses and children have a right to a **compulsory portion**, whatever the will says. In marriage there is separate or community property. With two passports and three houses several laws apply at once. This is not a task for amateurs.

### Step 5. Give to something good
Tax often helps: gifts to a foundation are deductible, and gains on the donated share are not taxed. Give the share with the largest gain, not cash.

### Step 6. What matters most costs nothing
**Talk about it.** Most disputes arise not because the distribution is unjust but because it is a *surprise*. And: name who decides if you no longer can (power of attorney, living will). That is more urgent than the will.`,
      map: R`| On the plane | Estate planning | Our number |
|---|---|---|
| Your own mask | core capital | 2,125 thousand |
| Air per minute × length of flight | need × years | $60{,}000\cdot27.08$ |
| Turbulence | reserve | 500 |
| Then the others | what may be given | 875 |

**The key with an uncle.** You want to give your nineteen-year-old nephew a car, but not the key for tonight. So you give the car to a sensible uncle: he hands out the key for the driving test, for moving house, for work. The car belongs *to neither of them alone*. That is a trust.

> Where the picture stops being true: the plane lands at a known time. Nobody knows how long their own flight will take. That is why one plans up to a hundred.`,
      check: R`?? Parents transfer the house to their children to protect it, but keep the right to revoke. Creditors come. What happens?
+ The house counts as the parents'
- It is protected
= Whoever can take it back still owns it.
??
?? Which asset is best given to a charity?
- Cash
+ Shares bought long ago at a tenth of today's price
- Shares that have fallen
= The gain is never taxed. (Sell the fallen ones and use the loss.)
??
?? Two children, one with the family business (4 million), one with nothing. Solution?
+ Compensate the other one: with other assets or a life insurance
- Half of the business for each
= Equal is not always fair, and half a business each is the classic beginning of a dispute.
??`,
      traps: R`Give early to save tax :: Only from what is certainly not needed.
A will settles everything :: Compulsory portions, marriage law, insurance contracts and joint accounts often take precedence.
Trusts are for hiding money :: Today they have to be declared almost everywhere. They are for managing and protecting.`,
      try: R`Need 40,000, 30 years at 2% real (factor 22.40), reserve 300,000, wealth 1.5 million. (a) Core capital? (b) What may be given away? (c) If they need 55,000?
++ Solution
1. $896+300=1{,}196$ thousand.
2. 304,000.
3. $1{,}232+300=1{,}532$: nothing.
++`,
      sum: R`1. First calculate what you need yourself for life, with a reserve.
2. With equal rules, gifts and bequests have the same effect; allowances, growth and control make the difference.
3. A trust separates owning, deciding and enjoying.
4. Protection from tax and creditors costs control.
5. The law and the family should both be consulted in good time, for surprises create disputes.`,
      viz: { trMask: root => (() => { const A = n => n <= 0 ? 0 : (1 - 1.015 ** -n) / .015; Z.tub(root, { title: 'What stands above the line?', note: 'Wealth 3 million. Below the line lies the air that you need yourselves.', sliders: [['c', 'Needed a year, thousand', 30, 120, 5, 60, f(0)], ['n', 'For … years', 10, 40, 1, 35, f(0)], ['r', 'Reserve, thousand', 0, 1000, 50, 500, f(0)], ['g', 'Given away, thousand', 0, 2500, 25, 0, f(0)]],
        level: v => (3000 - v.g) / 3400, marks: [[v => Math.min(.99, (v.c * A(v.n) + v.r) / 3400), 'your own air']], outflow: v => [`gift ${f(0)(v.g)}`, v.g / 2500],
        out: v => { const k = v.c * A(v.n) + v.r, x = 3000 - v.g - k; return `<span>Own air: ${f(0)(k)}. ${x >= 0 ? `Still <b>${f(0)(x)}</b> to give.` : `<b style="color:${C.bad}">${f(0)(-x)} too much.</b> The children's doorbell will ring one day.`}</span>`; } }); })(), weCore: root => W(root, 'What may be given away?', 'Couple aged 65, thousands', [
        ['Wealth', 'House not included.', 'Wealth', '3,000', 100],
        ['Life until 100', '60 a year for 35 years, growing with prices.', '− living', '1,625', 54],
        ['Reserve', 'Five years of care, or a crash at the beginning.', '− reserve', '500', 17],
        ['Surplus', 'This can be passed on today, without fear.', 'May be given', '875', 29]]) }
    },
    family: {
      before: R`- Compound interest: [the time value of money](@quant:tvm).`,
      ask: R`Two founders have **100 million**. Thirty years later there are **eight** grandchildren. **How much must the wealth grow so that each of them is as rich as the grandparents were?** And why do families lose their fortune at the **dining table** and not on the stock exchange?`,
      like: R`**The cake that would have to bake itself.** Two grandparents share a large cake. Their children bring partners, the grandchildren too. Thirty years later eight people sit at the table and all expect a piece *as large as grandmother's*. So the cake must have become four times as large in the meantime. While everybody has been nibbling. **It is not the oven that fails. It is the arithmetic of heads.**

<viz faCake>`,
      steps: R`### Step 1. The arithmetic of heads
%% From two to eight
\frac{8}{2}=4 || Four times as many heads.
4^{1/30}-1=4.7\% || A year in real terms, *after* tax, costs and expenses.
4.7+2\text{ (inflation)}+1.5\text{ (living)}+1\text{ (costs)}+1.5\text{ (tax)}\approx10.7\% || This is what the investments would have to earn. For thirty years. **That hardly ever works.**
%%
Whoever understands this decides differently: not "the money will last for ever", but *education instead of dependence*.

<viz weHeads>

### Step 2. Where the money really goes
Research on families over several generations names the same causes again and again: lack of trust and communication, unprepared heirs, no common purpose. Bad investments come far behind. So you first have to look after **people**.

### Step 3. Three circles
*Family*, *ownership*, *company*. Everyone stands in one, two or all three.
| Person | Stands in | Wants |
|---|---|---|
| Manager, no shares | family, company | reinvest |
| Sister with shares, works elsewhere | family, ownership | dividends |
| Uncle without either | family | to be asked |
| Hired chief executive | company | clear instructions |

Nobody is malicious. *They stand in different places.* So each circle needs its own table: family council, shareholders' meeting, board. The quarrel begins when a question of one circle is discussed at the table of another. ("Why does *he* get a company car?" at Christmas.)

### Step 4. A constitution
Written down *before* it is needed: Who may work in the company (with what education, after how many years elsewhere)? How are shares sold? What is distributed? How do we decide if we disagree?

### Step 5. An office of one's own
A **family office** looks after investments, tax, property, education, travel.
%% From what size?
\frac{2.0}{100}=2.0\% || 2 million of costs with a wealth of 100 million: too dear.
\frac{2.0}{250}=0.8\% || With 250: acceptable.
%%
Below that, several families share one. Its greatest advantage: independence. Its greatest danger: *nobody controls it*. "We are among ourselves" is how theft goes unnoticed for ten years. So: external audit, two signatures, separate custodian. See [operations](@alts:dd).

### Step 6. Things that give pleasure
Yachts, horses, art, a vineyard. Costs of 5 to 10% of the value a year, no income. Completely all right, if it is entered under *consumption* and not under "investment".

### Step 7. What helps
Begin with small sums at 16. A joint charitable fund: here heirs learn to decide *together*, with money that does not make anyone envious. And tell them early how much there is, and what it is for.`,
      map: R`| At the table | Family wealth | Our number |
|---|---|---|
| Cake | wealth | 100 million |
| Heads at the table | generations | 2 become 8 |
| How fast it would have to rise | $4^{1/30}-1$ | 4.7% |
| Everybody nibbles | expenses, tax, costs, inflation | 6% |
| Together | required return | 10.7% |

**Three hoops in the gym.** On the floor lie three overlapping hoops: *family*, *ownership*, *company*. Each member of the family stands somewhere, and from there they see something different. The sister sees a dividend, the brother a new machine. Before they argue about who is right, somebody should ask: "Which hoop are you standing in?"

> Where the picture stops being true: a cake can only be eaten. A family can also teach its grandchildren to bake, and that is the only one of these numbers that is not limited.`,
      check: R`?? A daughter owns 30% of the company and does not work there. She criticises low dividends. She is …
- greedy
+ in the ownership circle and has a legitimate question
= The shareholders' meeting is the right place for it.
??
?? A family has 60 million. A family office of its own?
- Yes
+ Rather a shared one
= At 1.5 to 2 million a year it would cost 2.5 to 3%.
??
?? What prepares heirs best?
+ Responsibility for small sums and real mistakes
- Not telling them so that they remain modest
= Surprised heirs are unprepared heirs.
??`,
      traps: R`Good investments preserve family wealth :: They are necessary but not sufficient. Families fail because of people.
Equal treatment is fair :: Someone who works in the company and someone who does not need different things, and clear rules.
Within the family one needs no controls :: Precisely there, for nobody dares to ask.`,
      try: R`From 3 to 9 heads in 25 years. (a) Real growth needed? (b) With 2% inflation and 3% for living, costs and tax?
++ Solution
1. $3^{1/25}-1=4.5\%$.
2. about 9.5%.
++`,
      sum: R`1. The number of heads usually grows faster than wealth can.
2. Families lose their wealth through lack of trust, communication and preparation, not through poor investments.
3. Family, ownership and company are three circles with different interests.
4. Each circle needs its own place and rules agreed in good time.
5. An office of one's own is worthwhile only from about 100 to 250 million, and needs outside control.`,
      viz: { faCake: root => (() => { const X = v => { const k = (v.h / 2) ** (1 / v.y) - 1; return [100 * k, v.c]; }; Z.bars(root, { title: 'How fast does the cake have to rise?', note: '100 million, two people today. In % a year.', max: 14, sliders: [['h', 'Heads at the end', 2, 24, 1, 8, f(0)], ['y', 'After … years', 10, 60, 5, 30, f(0)], ['c', 'Nibbled away: living, costs, tax, inflation', 0, 8, .5, 6, v => f(1)(v) + '%']],
        rows: v => { const x = X(v); return [['For more heads', x[0], f(1)(x[0]) + '%', C.water], ['To make up for the nibbling', x[1], f(1)(x[1]) + '%', C.hot], ['The investments have to earn', x[0] + x[1], f(1)(x[0] + x[1]) + '%', x[0] + x[1] > 8 ? C.bad : C.ok]]; },
        out: v => { const x = X(v), e = x[0] + x[1]; return `<span>${e > 8 ? 'Hardly anyone manages this for so long.' : 'Possible.'} If they earn only 7%, each head owns <b>${f(0)(100 * (1 + (7 - v.c) / 100) ** v.y / v.h)} million</b> at the end instead of 50.</span>`; } }); })(), weHeads: root => G(root, 'Wealth per head', '100 million, 2 people today, 8 in thirty years; real', { x: [0, 30, 'Years'], y: [0, 70, 'Millions per head'] }, [
        ['Real growth of 2%', t => 50 * (1.02 / 1.0473) ** t, '2% after everything', 'A good result for real life. Nevertheless each grandchild has only 23 million: less than half.'],
        ['Real growth of 0%', t => 50 / 1.0473 ** t, 'Everything is spent', '12.5 million. In the next generation about 3.'],
        ['Real growth of 4.7%', () => 50, 'What would be needed', 'The horizontal line. Hardly any family has achieved it for thirty years.']]) }
    },
  });
})();
