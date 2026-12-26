/* Vezetett leckék az átvilágítás köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('dd', {
    process: {
      before: R`- What hedge funds and private equity are: [alternatives](@alts:overview).
- Conditional probability: [probability](@quant:probability) (helpful).`,
      ask: R`Of 100 fund managers perhaps **20** really have skill. Your examination is good: it recognises 7 out of 10 of them. A manager has **passed**. **How likely is it that they have skill? 37%.** What must one do to get beyond 80%, and why do committees nevertheless regularly dismiss the wrong ones?`,
      like: R`**Panning for gold.** In the river there are 20 nuggets among 100 yellow stones. Your sieve is good: 70% of the gold remains in it, and only 30% of the other stones. Nevertheless, most of what glitters in the sieve is not gold, **because there were so many more of the others**. So you pan again. And once more. But with *another* sieve: whoever shakes the same stones in the same sieve once more finds the same ones again.

<viz prPan>`,
      steps: R`### Step 1. Why does selection matter at all?
Whoever buys an index fund buys an average. Whoever buys a private equity fund buys *people*. The difference between good and poor: 1 to 2 percentage points a year with listed shares, **10 to 15** with private equity. So **due diligence** (the examination before signing) is a large part of the return.

### Step 2. What does "passed" mean?
Your examination passes 70% of the skilled, and wrongly also 30% of the others.
%% Count 100 managers
20\cdot0.7=14 || Skilled ones who pass.
80\cdot0.3=24 || Others who pass.
\frac{14}{14+24}=37\% || Better than 20%. Still a minority!
%%

### Step 3. Look a second time, but differently
%% A second, independent examination of the same quality
14\cdot0.7=9.8,\qquad24\cdot0.3=7.2 ||
\frac{9.8}{17}=58\% || And a third time: 76%, a fourth: **88%**.
%%
**Independent** is the decisive word. Figures, visit, references, operations are four views. The same track record looked at four times is one.

<viz ddBase>

### Step 4. The funnel
Need (which gap in the portfolio?) → 400 names → filter: 60 → documents and call: 20 → visit: 8 → deep examination: 4 → committee: 1 or 2. Three to nine months.
Two traps right at the top: whoever begins with a *manager* instead of a need collects funds. And a filter "best quarter over the last three years" mainly selects **past luck**.

### Step 5. The seven questions, and one more
What is the goal? What is the process? Where does the value come from? Who does it? Does the process explain the return? How is risk controlled? How is the firm run?
And: "**Tell us about your worst investment.**" Whoever has a process tells you what they changed. Whoever has none blames the market.

### Step 6. Average and veto
| | Weight | A | B |
|---|---|---|---|
| Strategy | 40% | 8 | 9 |
| Team and risk | 35% | 8 | 8 |
| Operations | 25% | 7 | **3** |
| Total | | **7.75** | **7.15** |

Even if B were ahead: **3 in operations is a veto.** No return makes up for the possibility that the assets do not exist.

### Step 7. Two mistakes, only one of which hurts
| | Consequence | Who sees it? |
|---|---|---|
| Hired someone without skill | losses | **everyone** |
| Dismissed or rejected someone with skill | missed gains | **nobody** |

Committees fear the visible one. So they hire after good years and dismiss after bad ones. A study of thousands of such decisions by pension plans: the *dismissed* managers did somewhat better afterwards than their successors.
The antidote is one page, written on the day of the purchase: *why do we buy, and in which circumstances would we sell?* Do not sell because of a return, but because **a reason has gone**.`,
      map: R`| At the river | Selecting managers | Our number |
|---|---|---|
| Gold among the stones | managers with skill | 20 of 100 |
| Gold that stays in the sieve | recognised | 14 |
| Yellow stones in the sieve | wrongly passed | 24 |
| Gold in the sieve | what "passed" is worth | $\frac{14}{14+24}=37\%$ |
| Another sieve | independent examination | 58%, 76%, 88% |

**The restaurant that was full yesterday.** You dismiss the cook after three bad evenings and hire the one who has just had three excellent ones. Both now cook as usual. So the old one becomes better and the new one worse, *as soon as you have changed*. Committees do this every three years, and are surprised.

> Where the picture stops being true: gold remains gold. A manager with skill can become rich, tired or too large, and then the sieve of last year says nothing.`,
      check: R`?? Base rate 10% instead of 20%, same examination. "Passed" means?
- 37%
+ 21%
= 7 of 34. The rarer the skill, the less a test proves.
??
?? A manager has had two bad years; people, process and risk are unchanged. What does your page say?
+ Probably: hold
- Sell
= Unless the loss is larger than what had been described as possible.
??
?? "Decide by Friday, then the fund is closed." What do you do?
- Hurry
+ Go without
= Time pressure is a sign in itself.
??`,
      traps: R`Thorough examination finds the good ones :: It improves the odds. It gives no certainty.
Famous co-investors have examined it :: They thought the same of you.
A good record is the best argument :: One of four, and the one most easily produced by luck.`,
      try: R`Base rate 30%, examination recognises 80%, wrongly passes 25%. (a) After one? (b) After two independent ones?
++ Solution
1. $24/(24+17.5)=58\%$.
2. $19.2/(19.2+4.4)=81\%$.
++`,
      sum: R`1. In alternative investments the choice of manager is a large part of the return.
2. Because skill is rare, a passed examination means less than one thinks.
3. Several independent views increase certainty much more than one very thorough one.
4. Operational deficiencies are a veto that no return can compensate for.
5. Write down on the day of purchase why you buy and when you would sell, since the invisible mistake is dismissing the wrong one.`,
      viz: { prPan: root => (() => { const X = v => { const k = Math.round(v.n), g = v.g * (v.p / 100) ** k, o = (100 - v.g) * (v.q / 100) ** k; return [g, o, 100 * g / (g + o)]; }; Z.crowd(root, { title: 'What is in the sieve?', note: 'Of all managers who have passed so far, 100 are shown.', sliders: [['n', 'Independent examinations', 0, 5, 1, 1, f(0)], ['g', 'With skill among 100', 1, 60, 1, 20, f(0)], ['p', 'Skilled ones who pass', 40, 95, 5, 70, v => f(0)(v) + '%'], ['q', 'Others who pass', 5, 90, 5, 30, v => f(0)(v) + '%']], groups: v => { const x = X(v); return [['Gold', x[2], C.hot], ['Yellow stones', 100 - x[2], C.soft]]; },
        out: v => { const x = X(v); return `<span>Of 100 there are ${f(1)(x[0] + x[1])} left, of whom ${f(1)(x[0])} have skill: <b>${f(0)(x[2])}%</b>. ${v.q >= v.p ? 'This sieve only makes noise.' : v.n >= 4 ? 'Rather certain, but three quarters of the gold have been thrown away on the way.' : ''}</span>`; } }); })(), ddBase: root => W(root, 'How certain are you?', 'Probability that the manager has skill', [
        ['Before the examination', 'One in five.', 'Base rate', '20%', 20],
        ['The figures', 'Track record good.', 'After 1', '37%', 37],
        ['The visit', 'You have spoken to people in the second row.', 'After 2', '58%', 58],
        ['The references', 'Including those who were not on the list.', 'After 3', '76%', 76],
        ['The operations', 'Four independent views. There will still be one in eight who has fooled you: hence spread your money.', 'After 4', '88%', 88]]) }
    },
    invest: {
      before: R`- Factors and alpha: [multifactor models](@port:mpt) or [regression](@quant:regression).
- Sharpe ratio: [performance](@alts:perf).`,
      ask: R`A fund earned **11%** a year for six years, with a fluctuation of only 8%. Sharpe ratio 1.0. "Outstanding!" After one afternoon with a calculator **4.3%** of it is left as possible skill, the Sharpe ratio is **0.69**, and whether it was not luck is open. **Where did the rest go?**`,
      sym: R`t | Test value | How many standard errors away from zero.
T | Years | Length of the record.
SR | Sharpe ratio | Excess return per unit of fluctuation.`,
      like: R`**The heavy suitcase.** Somebody is selling a suitcase "with 11 kilos of gold". You put it on the scales: 11 kilos, correct. Then you unpack. Three are the suitcase itself. 3.7 are stones that you can pick up anywhere on the path. 4.3 kilos are left that *look like* gold. And one third of them you cannot see clearly, because the light in the shop flickers. **You have not been cheated. You have only been told the weight of everything together.**

<viz ivCase>`,
      steps: R`### Step 1. Begin with a suspicion
> A high return is a payment **for something**: for risk, for waiting, for work, or for skill. Find out for what.

### Step 2. Take away what can be bought cheaply
%% 11% a year, safe rate 3%
0.3\cdot5\%+0.4\cdot4\%+0.2\cdot3\%=3.7\% || Shares, credit, small companies: that is what a regression finds. A cheap index fund could have delivered it.
11-3-3.7=4.3\% || **Alpha**: perhaps skill.
%%

<viz ddPeel>

### Step 3. Is the fluctuation real?
The monthly returns resemble the previous month's (autocorrelation 0.35). This happens if prices are *estimated* and adjusted slowly.
%% Unsmooth
8\%\cdot\sqrt{\frac{1.35}{0.65}}=11.5\% || The true fluctuation.
\frac{8}{11.5}=0.69 || Sharpe instead of 1.0.
%%

### Step 4. Skill or luck?
%% Alpha 4.3%, fluctuation not explained by the factors 7%, six years
t=\frac{4.3}{7/\sqrt{6}}=1.5 || Below 2: could still be chance.
t=SR\cdot\sqrt{T}=2\;\Rightarrow\;SR=1:\;4\text{ years},\quad SR=0.5:\;16\text{ years} || So long you would have to watch.
%%
Not proof, but a reason for further questions.

### Step 5. Whose record is it?
Same people? Same size (50 million then, 2 billion now)? Real money or simulated? *All* accounts or the best? After fees? Audited?

### Step 6. Who gets out first?
| Can be sold within | Share |
|---|---|
| 5 days | 50% |
| 60 days | 30% |
| a year | 20% |

40% of investors leave. They are paid from the quick half. For those who stay: only **17%** is still quickly saleable. *The mismatch is borne by those who remain.* ([Details](@lq:funds))
And: is the head of risk allowed to say no to the portfolio manager? "Which scenario would halve your fund?" The answer "none" is a wrong answer.

### Step 7. Red and green
**Red**: no losing month; Sharpe above 2 for years; "proprietary" as an answer; larger than the market in which it claims to trade; ninety per cent positive months (such a fund usually *sells insurance*).
**Green**: closed the fund to new money, has its own wealth in it, describes mistakes precisely, tells the same story as the analysts *when they are asked separately*.
And the last test: **can you explain the strategy in five sentences?** If not after two hours, do not invest.`,
      map: R`| Suitcase | Track record | Our number |
|---|---|---|
| Weight of everything | return | 11% |
| Suitcase itself | safe rate | 3% |
| Stones from the path | factors | $0.3\cdot5\%+0.4\cdot4\%+0.2\cdot3\%=3.7\%$ |
| Perhaps gold | alpha | 4.3% |
| Flickering light | smoothed prices | 8% is in truth 11.5% |
| How sure is it gold? | $t$ | 1.5: could be chance |

**The archer and the painted target.** Somebody shows you a barn wall: the arrow is stuck exactly in the middle! Only later do you notice that the paint of the target is still wet. *First* shot, *then* painted. Always ask when the strategy was described: before or after the return.

> Where the picture stops being true: gold can be tested in a laboratory in ten minutes. For skill one needs sixteen years, and by then the manager has retired.`,
      check: R`?? Fund 9%, safe 3%, share beta 0.8, premium 5%. Alpha?
- 6%
+ 2%
= 9 − 3 − 4.
??
?? 95% of months positive, average small. What do you ask for?
- A higher allocation
+ The worst month, and what happened in 2008 and 2020
= Probably it collects premiums.
??
?? Sharpe 0.7. After how many years is t = 2?
+ About 8
- 3
= (2/0.7)².
??`,
      traps: R`Low fluctuation means low risk :: Or prices that nobody has checked.
Alpha is skill :: It is what the model does not explain. Including luck and forgotten factors.
Six years is a long record :: For statistics it is short.`,
      try: R`13% a year, safe 4%, betas: shares 0.5 (5%), credit 0.3 (4%). Fluctuation 9%, autocorrelation 0.25, residual 6%, five years. (a) Alpha? (b) Adjusted Sharpe? (c) t?
++ Solution
1. $13-4-2.5-1.2=5.3\%$.
2. $9\%\cdot\sqrt{1.25/0.75}=11.6\%$: 0.77.
3. $5.3/(6/\sqrt5)=2.0$: just.
++`,
      sum: R`1. First ask what a return is a payment for.
2. A regression separates what could be bought cheaply from possible skill.
3. Smoothed prices hide risk and embellish the Sharpe ratio, but this can be corrected.
4. Even good records are often too short to rule out luck.
5. Liquidity, independence of risk control and a comprehensible strategy count as much as the return.`,
      viz: { ivCase: root => (() => Z.bars(root, { title: 'Unpacking 11% a year', note: 'Safe rate 3. Shares bring 5, credit 4, small companies 3 on top.', signed: true, max: 11.5, sliders: [['a', 'Behaves like shares', 0, 1, .05, .3, f(2)], ['c', 'Like credit', 0, 1, .05, .4, f(2)], ['s', 'Like small companies', 0, 1, .05, .2, f(2)], ['t', 'Years observed', 1, 20, 1, 6, f(0)]],
        rows: v => { const b = 5 * v.a + 4 * v.c + 3 * v.s, r = 8 - b; return [['The suitcase: safe rate', 3, '3.0', C.soft], ['Stones: could be bought cheaply', b, f(1)(b), C.water], ['Perhaps gold: alpha', r, f(1)(r), r < 0 ? C.bad : C.hot]]; },
        out: v => { const r = 8 - 5 * v.a - 4 * v.c - 3 * v.s, t = r / (7 / Math.sqrt(v.t)); return `<span>How sure? t = <b>${f(1)(t)}</b>. ${t > 2 ? 'Hard to explain by luck alone.' : t > 0 ? `Could still be chance. ${f(0)(Math.ceil((14 / Math.max(r, .1)) ** 2))} years would be needed.` : 'Stones, and too dear at that.'}</span>`; } }))(), ddPeel: root => W(root, 'What is left of 11%?', 'Per cent a year', [
        ['The brochure', 'Six years, on average.', 'Return', '11.0', 100],
        ['Without the safe rate', 'Everybody gets that at the bank.', 'minus 3.0', '8.0', 73],
        ['Without the share market', 'Beta 0.3.', 'minus 1.5', '6.5', 59],
        ['Without credit risk', 'Beta 0.4. Five of the six years were good for credit.', 'minus 1.6', '4.9', 45],
        ['Without small companies', 'This may be skill. Or luck: t is 1.5.', 'minus 0.6', '4.3', 39]]) }
    },
    ops: {
      before: R`- Operational risk: [overview](@orisk:oprisk).`,
      ask: R`About **half** of all failed hedge funds did not fail because of bad investments but because of false valuations, theft, or two bookkeepers for two billion. **How much more must a fund earn to make up for poor operations? And which single question exposes most of it?**`,
      like: R`**The bakery with one key.** The bread is excellent. In the evening the same person who sells the bread counts the takings, writes them in the book and takes them to the bank. An honest person! Probably. **But no one will ever learn if not.** The question is not "is he honest?" but "*who would notice?*" And for this risk nobody gives you even a cheaper roll.

<viz osKey>`,
      steps: R`### Step 1. A risk that nobody pays for
Whoever bears share risk is rewarded in the long run. Whoever bears the risk that the cashier disappears with the till is not.
%% Two equally good funds
9\%-1\%\cdot100\%\approx8\% || Fund with poor operations: 1% probability a year that everything is gone.
8.3\%-0.1\%\cdot100\%\approx8.2\% || Decent fund, a little less return.
%%
**So there is no reason to accept it.** That is why other people carry out the operational examination, and they have a *veto*.

### Step 2. Follow a trade
Have *one* trade shown to you on the screen: idea → order → execution → confirmation by the other side → booking → comparison with bank and administrator → valuation → report.
At every station one question: **who does this, and could the same person do the next step as well?** Whoever trades must not confirm, value or pay.

### Step 3. Follow the money
Seven in the evening. *Could one single person now transfer 10 million to an unknown account?* How many signatures? To which accounts can money go at all? Have it **tried out**, not explained.

<viz ddOps>

### Step 4. Do not believe, ring up
| Who? | What do you check? |
|---|---|
| **Custodian** | Ring *yourself*, number from the public register: do the assets exist? |
| **Administrator** | Does it obtain prices itself, or copy the manager's? |
| **Auditor** | Known in this business? Changed recently? |
| **Directors** | On how many boards do they sit? 200? |

These telephone calls would have exposed most great frauds.

### Step 5. Who says what it is worth?
Exchange price → several brokers → model, in this order, and by people *outside* trading. Test: three difficult positions. At what price were they in the books the month before the sale, at what price were they sold? If there is a jump downwards each time, you know where the truth lies.

### Step 6. Give marks, but not only on average
| Area | Weight | Mark (1 to 5) |
|---|---|---|
| Cash, assets | 25% | 4 |
| **Valuation** | 20% | **2** |
| Segregation | 20% | 3 |
| Service providers | 15% | 5 |
| Compliance | 10% | 4 |
| Technology | 10% | 3 |

Average **3.45**: good. Rule: average at least 3 *and* no mark below 3. **Failed.** One leak is enough to sink a ship, however beautiful the rest is.
What now? Do not say no, but *on one condition*: independent valuation before the first euro. The manager will agree more easily than ever again, for **your influence is greatest before you sign.**

### Step 7. The visit
Speak alone with people in the *second* row. Look at screens, not slides. Ask for the list of errors. "We have no errors" means: nobody writes them down. Write the memo the same evening.
And remain humble: several people acting together with professional forgeries will deceive you too. The last protection is size: *no fund so large that its total loss would ruin you.*`,
      map: R`| In the bakery | Operational check | Our number |
|---|---|---|
| Good bread | good investments | 9% a year |
| One key for everything | lack of separation of duties | 1% a year, everything gone |
| On average | $9\%-1\%\cdot100\%$ | 8% |
| Bakery with two keys, slightly worse bread | decent fund | 8.2% |
| "Who would notice?" | the most important question | |

**The hygiene inspector does not taste.** He opens the fridge. He does not care whether the sauce is a poem. That is why it should not be the gourmet who makes the inspection, and why the inspector may close the place, *however good it tastes*.

> Where the picture stops being true: a dishonest baker takes twenty euros a day. In a fund it can be everything on one afternoon.`,
      check: R`?? Who may set the prices of positions that are hard to value?
- The trader, they know them best
+ Somebody who earns nothing from a high price
= Knowledge plus interest is a dangerous mixture.
??
?? "Our administrator checks everything." Next question?
+ Which prices does it obtain itself, and for how many per cent of the assets?
- None
= Many only add up what they are given.
??
?? A small fund with four people cannot separate duties. What do you do?
- Overlook it
+ Require that the administrator and custodian take over the second signature
= Segregation can be bought in.
??`,
      traps: R`An excellent return shows that operations are in order :: Particularly good returns are sometimes the *result* of poor valuation.
Documents prove something :: They prove that a document exists.
A well-known name protects :: That is exactly what everybody thought.`,
      try: R`Marks: cash 5 (30%), valuation 4 (25%), segregation 2 (25%), rest 5 (20%). (a) Average? (b) Verdict by the rule?
++ Solution
1. $1.5+1.0+0.5+1.0=4.0$.
2. Failed: segregation 2. Condition: second signature by the administrator.
++`,
      sum: R`1. About half of hedge fund failures have operational causes, and nobody is paid for this risk.
2. Follow one trade and one payment, and ask at each step who does it and who checks.
3. Confirm assets, administrator and auditor yourself and directly.
4. A single serious weakness is a veto, whatever the average says.
5. Demand improvements before signing, and limit the size of each fund.`,
      viz: { osKey: root => (() => { const S = ['Decides', 'Confirms with the other side', 'Values', 'Pays', 'Reports to you']; Z.base(root, { title: 'How many people have to be in league?', note: 'Five steps of a trade. How many different people carry them out?', sliders: [['n', 'Different people', 1, 5, 1, 2, f(0)], ['x', 'One of them is from outside the firm', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no'], ['p', 'Chance that everything disappears, a year', 0, 3, .1, 1, v => f(1)(v) + '%']],
        draw(v, W) { const n = Math.round(v.n), col = [C.hot, C.water, C.ok, C.bad, C.soft]; let q = ''; S.forEach((s, i) => { const o = Math.min(n - 1, Math.floor(i * n / 5)), y = 8 + i * 34, out = v.x > .5 && o === n - 1; q += Z.B(8, y, W - 16, 27, col[o], .22, 6, col[o]) + Z.T(18, y + 18, s, { a: 'start' }) + Z.T(W - 18, y + 18, out ? 'outside' : 'person ' + (o + 1), { a: 'end', b: 1, c: col[o] }); });
          return { svg: q, h: 180, out: `<span>${n === 1 ? '<b>One person can do it alone</b>, and nobody would notice.' : `${n} people would have to be in league${v.x > .5 ? ', one of whom you pay yourself' : ''}.`} At this chance ${f(0)(100 * (1 - (1 - v.p / 100) ** 10))}% of such funds are gone after ten years. A return of 9% then brings about ${f(1)(9 - v.p)}%.</span>` }; } }); })(), ddOps: root => W(root, 'How many must join in to steal 10 million?', 'The more people, the safer', [
        ['The founder alone', 'Trades, books, transfers. He is very charming.', 'Persons', '1', 10],
        ['Trading and bookkeeping separate', 'But both report to the founder.', 'Persons', '2', 25],
        ['Independent administrator', 'Another firm, another city, own books.', 'Persons', '3', 50],
        ['Custodian pays only to known accounts', 'And the investors receive their confirmation directly from it.', 'Persons', '4', 100]]) }
    },
    terms: {
      before: R`- Fees in alternatives: [fees](@alts:fees).`,
      ask: R`"**2 and 20, quarterly liquidity.**" Two funds with the same sentence in the brochure and the same investments: +20%, −10%, +12%. After three years one leaves you **111.5**, the other **108.7**. And from the day you want to leave, "quarterly" takes a **year**. **Where in the 200 pages is this hidden?**`,
      like: R`**The gym contract.** On the poster: "20 a month, you can cancel any time!" On page 7: cancel by registered letter, ninety days before the end of a quarter, in the first year with a penalty, and if too many cancel at once, only a quarter each. **"Any time" was not a lie. It meant: you may send the *letter* at any time.** And two missing lines cost you a tip for the same kilo that you had already lost once before.

<viz teGym>`,
      steps: R`### Step 1. The first fund
Management fee 2%, 20% of profits, but only above 4% (**hurdle**) and only once the old peak has been reached again (**high-water mark**).
%% Three years
100+20-2-0.2\cdot(18-4)=115.2 || Performance fee 2.8.
115.2-11.5-2.3=101.4 || Loss, no performance fee.
101.4+12.2-2.0=111.5 || Below the old peak of 115.2: **no** performance fee.
%%

### Step 2. The second: two lines are missing
%% Without hurdle, without high-water mark
100+20-2-0.2\cdot18=114.4 || 3.6.
114.4-11.4-2.3=100.7 ||
100.7+12.1-2.0-0.2\cdot10.1=108.7 || **You pay again for a gain you had already had.**
%%
2.8 of 100, for two lines. And if the fee is collected *monthly* instead of yearly, each good month in a bad year costs something too.

<viz ddTerms>

### Step 3. And what does the fund pay?
Law and audit: usual. Rent, salaries, travel, data (**pass-through**): may add 3 to 7% a year. It is on page 143 under "expenses".

### Step 4. Getting out
You have been in for a year and want to leave.
%% "Quarterly with 60 days' notice, gate 25%"
\text{today}+\text{notice}\to\text{end of quarter: month }3 || The first 25%.
\text{months }6,\;9,\;12 || 25% each.
%%
**A year.** And in addition: 5 to 10% are held back until the audit; difficult positions go into a **side pocket** (until they are sold, perhaps years); and the manager can suspend everything. *When, and who decides?*

### Step 5. Clauses for the bad day
| Clause | Question |
|---|---|
| **Key person** | If X leaves, do you get out? |
| Removal | 50% of votes for fraud. And without a reason? |
| **Clawback** | Returned if too much was paid? Guaranteed by whom? |
| Indemnification | Do *you* pay for the manager's mistakes? |
| Limits | "The fund may invest in anything" |
| **Most favoured nation** | Do you see what others have negotiated? |

### Step 6. Put the documents next to each other
The brochure says: quarterly. The contract with the lending bank says: *if the value falls by 15% in a month, we may cancel.* The assets take a year to sell. Each document is all right on its own. **Contradictions are found by whoever places them side by side.** And if they contradict one another: the *contract* counts, not the brochure.

### Step 7. What can you negotiate?
In order of value: **information** · equal treatment · key person · hurdle · a lower fee for a long commitment. Arguments: size, being early, patience.
> If somebody refuses *information*, that is not a negotiating position. It is an answer.`,
      map: R`| In the gym | Fund terms | Our number |
|---|---|---|
| Tip only for *new* records | high-water mark | old peak 115.2 |
| No tip for the first 4 kilos | hurdle | 4% |
| Contract with both lines | what is left | 111.5 |
| Without | what is left | 108.7 |
| Towels, water, electricity separately | pass-through costs | 3 to 7% a year |
| "Any time" | notice, quarter, gate | about a year |

**The revolving door.** It lets a quarter of those waiting out at each turn. On a quiet day you are outside in a second. When the alarm goes off, everyone is standing in front of it. *Nobody has locked you in. It is only turning slowly.*

> Where the picture stops being true: you can leave a bad gym and lose twenty a month. Here your entire savings are in the changing room.`,
      check: R`?? High-water mark 120, fund at 105 rises to 118. Performance fee?
+ None
- 20% of 13
= The old peak has not yet been reached.
??
?? Lock-up 1 year, half-yearly, 90 days' notice. In month 10 you decide to leave. When do you get your money at the earliest?
- Month 12
+ Month 18
= Month 10 + 3 = 13: the date in month 12 has been missed.
??
?? Which clause protects you if the star manager leaves?
- High-water mark
+ Key person clause
= But only if it names the right people.
??`,
      traps: R`2 and 20 is 2 and 20 :: See the calculation.
A clawback protects me :: If the money has been spent and nobody guarantees it, it is a sentence on paper.
Nobody reads 200 pages, so it cannot be important :: That is precisely why it stands there.`,
      try: R`100, +15%, −5%, +8%. 1.5% and 20%, high-water mark, no hurdle. (a) Three year-ends? (b) Fees in all?
++ Solution
1. $100+15-1.5-2.7=110.8$; $110.8-5.5-1.7=103.6$; $103.6+8.3-1.6=110.3$ (below 110.8).
2. $4.2+1.7+1.6=7.5$.
++`,
      sum: R`1. The same headline fee can cost very different amounts, depending on hurdle, high-water mark and timing.
2. Expenses charged to the fund can exceed the management fee.
3. Actual exit time results from lock-up, notice, gate, holdback and side pockets together.
4. Protective clauses for key persons, removal and clawback count on the bad day.
5. Compare the documents with each other, and regard refused information as an answer.`,
      viz: { teGym: root => (() => { const run = (R, h, w) => { let x = 100, hw = 100, F = []; R.forEach(r => { const g = x * r / 100, m = .02 * x, net = g - m - (h ? .04 * x : 0), p = .2 * Math.max(0, w ? Math.min(net, x + g - m - hw) : net); F.push(p); x = x + g - m - p; hw = Math.max(hw, x); }); return [x, F]; };
      Z.bars(root, { title: 'Three years, two contracts', note: 'Management fee 2%, a fifth of the profit. What do you own in the end, out of 100?', max: 150, sliders: [['a', 'Year 1', -30, 40, 1, 20, v => sg(0)(v) + '%'], ['b', 'Year 2', -30, 40, 1, -10, v => sg(0)(v) + '%'], ['c', 'Year 3', -30, 40, 1, 12, v => sg(0)(v) + '%']],
        rows: v => { const R = [v.a, v.b, v.c]; return [['With hurdle and high-water mark', run(R, 1, 1)[0], f(1)(run(R, 1, 1)[0]), C.ok], ['Without the two lines', run(R, 0, 0)[0], f(1)(run(R, 0, 0)[0]), C.bad]]; },
        out: v => { const R = [v.a, v.b, v.c], g = run(R, 1, 1), b = run(R, 0, 0), s = F => F.map(z => f(1)(z)).join(' + '); return `<span>Tips paid with the lines: ${s(g[1])}, without: ${s(b[1])}. ${v.b < 0 && v.c > 0 && b[1][2] > g[1][2] + .05 ? '<b>In year three you pay a second time for the same climb.</b>' : ''}</span>`; } }); })(), ddTerms: root => { const L = a => t => { const i = Math.min(2, Math.floor(t)); return a[i] + (a[i + 1] - a[i]) * (t - i); }; G(root, 'Same investments, different small print', 'Value of 100', { x: [0, 3, 'Year'], y: [95, 125, 'Value'], zero: false, vline: 2 }, [
        ['Before fees', L([100, 120, 108, 120.96]), 'The investments', '+20%, −10%, +12%: 121.'],
        ['With hurdle and high-water mark', L([100, 115.2, 101.4, 111.5]), 'The first contract', '111.5.'],
        ['Without', L([100, 114.4, 100.7, 108.7]), 'The second contract', '108.7. The difference arises above all in the third year: payment for a gain you had already paid for.']]); } }
    },
    fraud: {
      before: R`- Normal distribution: [distributions](@quant:dists) (for step 3).`,
      ask: R`A fund reports **1% a month**, ten years long. Of 120 months only **5** were negative. With its strategy, **24** would have been normal. **What does this tell you? And why can the best forger in the world not keep it up for ever?**`,
      like: R`**The fountain that drinks itself.** In the square stands a fountain, crystal clear, it always runs equally strongly. People throw in coins, and those who want coins back get them immediately. What nobody sees: there is *no water pipe*. The fountain pumps its own water round. Every drop that somebody takes with them is missing below. The level is sinking, **while the plaque on the front reports it rising**.

<viz ddFount>`,
      steps: R`### Step 1. It begins small
A bad quarter. The manager "smooths" *one* price and intends to correct it next month. Next month is bad too. Most fraud is not planned. It *slides*. With others deception is the business from the first day.

### Step 2. A machine that eats itself
**Ponzi scheme**: old investors are paid with the money of new ones. 100 million paid in, 10% promised, nothing invested. The founder takes 3 a year, investors withdraw 8% of what is on their *statements*.
| Year | On paper | In the till |
|---|---|---|
| 0 | 100 | 100 |
| 1 | 102 | 89 |
| 3 | 106 | 67 |
| 6 | **113** | **32** |

If in year 6 only a third want their money, it is all over. It needs ever more new money. **Madoff did not fall through supervisors, but because in 2008 clients needed their money.**

<viz ddPonzi>

### Step 3. Calculate how probable it is
The strategy described (shares with protection) would have to fluctuate by at least 1.2% a month.
%% With an average of 1%
P(\text{loss})=P\!\left(Z<-\frac{1.0}{1.2}\right)=20\% || One month in five.
20\%\cdot120=24 || Expected. Reported: **5**. Less than one in a million.
%%
Not proof. But a reason for one question: *what are you really doing?*

### Step 4. Further traces
- Many months of +0.1%, conspicuously few of −0.1%: small losses are **rounded up**.
- Last digits not evenly distributed: people cannot invent chance.
- No connection with any market, not even with the one in which the fund claims to be.
- A volume larger than the whole market. (Madoff's alleged options exceeded everything that was open on the exchange. **One call to the exchange would have been enough.**)

### Step 5. Three questions stop nearly every fraud
1. **Do the assets exist?** Confirmation directly from the custodian.
2. **Are they worth what is claimed?** Independent prices.
3. **Who can move the money?**
Not one of them requires mathematics.

### Step 6. Why did clever people fall for it?
| Reason | "…" |
|---|---|
| Others are in it | "They will have checked." |
| Authority | "He was chairman of an exchange!" |
| Not greed | 10% a year *without fluctuation* is more seductive than 40% |
| Delegation | the feeder funds were paid for checking, and for not finding anything |
| **Favourable suspicion** | "Perhaps he uses his knowledge of customers' orders, to *our* advantage." They suspected a crime, and bought *because* of it |

### Step 7. You suspect something. What now?
Do not confront. Do not wait. *Withdraw your money*, document, get a lawyer, report. (Whoever withdrew more than they had put in at Madoff had to give it back later.)
And as you will not discover everything: **no fund above 2 to 5% of your assets.** It is the only protection that works even if every examination has failed.`,
      map: R`| In the square | Ponzi scheme | Our number |
|---|---|---|
| Plaque | statements | 100, 102, 106, 113 |
| Water that is really there | money in the till | 100, 89, 67, 32 |
| New coins | new investors | have to become more and more |
| Everyone wants their coins on one day | crisis | 2008 |
| Always runs equally strongly | 5 negative months of 120 | 24 would be normal |

**The coin that never shows tails.** Ten times heads: strange. A hundred and fifteen of a hundred and twenty, where ninety-six would be normal: that is no lucky streak but a different coin. You do not have to prove what is wrong with it. *You just do not have to play.*

> Where the picture stops being true: anyone can look under the fountain. A fund says "that is our secret". But precisely this is the answer you needed.`,
      check: R`?? A Ponzi scheme is most vulnerable when …
- prices rise
+ many need cash at the same time
= That is why so many were discovered in 2008.
??
?? A fund: average 0.8% a month, fluctuation 2%. Share of negative months?
- 10%
+ About 34%
= P(Z < −0.4). Ask if it reports 8%.
??
?? The manager is offended by your question about the custodian. What does this mean?
+ It is an answer
- One should be polite and not ask again
= Honest people are used to the question.
??`,
      traps: R`Fraud promises enormous returns :: The clever kind promises boring ones.
The supervisor has checked it :: Several times, with Madoff. Nobody asked the depository.
I would notice :: So thought 40,000 others.`,
      try: R`Fund: 0.9% a month, plausible fluctuation 1.5%, 96 months, 9 negative. (a) Expected number? (b) Verdict?
++ Solution
1. $P(Z<-0.6)=27\%$: 26.
2. Extremely unlikely: ask for confirmation from the custodian.
++`,
      sum: R`1. Many frauds begin with a small correction of a price and then slide.
2. A Ponzi scheme needs more and more new money and collapses when many want theirs back.
3. Returns that are too even are often more conspicuous than high ones, and this can be calculated.
4. Existence, value and access to assets, confirmed directly, stop nearly every fraud.
5. Trust in others' examination has deceived the experienced, so limit the size of every investment.`,
      viz: { ddFount: root => (() => { const run = v => { const P = [100], T = [100]; for (let i = 0; i < 12; i++) { const p = P[i], t = T[i], w = .08 * p * 1.0; P.push(p * (1 + .1) - w * 1.0 + v.n); T.push(t - 3 - w + v.n); } return [P, T]; }; Z.base(root, { title: 'The plaque and the pipe', note: '100 paid in, nothing invested, 10% a year promised. 8% of the statements are withdrawn, 3 go to the founder.', sliders: [['n', 'New money every year', 0, 30, 1, 0, f(0)]],
        draw(v, W) { const [P, T] = run(v), h = 236, mx = Math.max(...P, 120), lo = 0, X = i => 14 + (W - 28) * i / 12, y = z => 20 + 176 * (mx - z) / (mx - lo), z0 = T.findIndex(t => t <= 0), n = z0 > 0 ? z0 : 12, p = S => S.slice(0, n + 1).map((z, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${y(Math.max(z, lo)).toFixed(1)}`).join('');
          let q = Z.L(X(0), y(0), X(12), y(0), C.soft, 1.5) + `<path d="${p(P)}" fill="none" stroke="${C.ok}" stroke-width="3"/><path d="${p(T)}" fill="none" stroke="${C.bad}" stroke-width="3"/>`;
          if (z0 > 0) q += Z.L(X(z0), y(0), X(z0), 20, C.hot, 1.5, '5 5');
          return { svg: q + Z.T(X(0), 226, 'today', { a: 'start', c: C.soft }) + Z.T(X(12), 226, 'year 12', { a: 'end', c: C.soft }), h, out: `<span><b style="color:${C.ok}">Green</b>: on the plaque. <b style="color:${C.bad}">Pink</b>: in the fountain.</span><span>${z0 > 0 ? `<b>Dry in year ${z0}.</b> The plaque then says ${f(0)(P[z0])}.` : `Still wet after twelve years: ${f(0)(T[12])} in the fountain, ${f(0)(P[12])} on the plaque.`} ${v.n ? 'New coins buy time, and make the crash larger.' : ''}</span>` }; } }); })(), ddPonzi: root => { const p = t => 100 * 1.02 ** t, c = t => 100 - 3 * t - 8 * (1.02 ** t - 1) / Math.log(1.02) * .99; G(root, 'On paper and in the till', 'Without new money', { x: [0, 9, 'Year'], y: [-10, 125, 'Millions'], vline: 6 }, [
        ['On the statements', p, 'What clients believe', 'Rises year after year, despite all withdrawals. Everybody is satisfied.'],
        ['In the till', c, 'What is there', 'After six years 32, after nine nothing at all.'],
        ['If a third want out', t => p(t) / 3, 'The end', 'Where this line crosses the till, one bad autumn is enough. Here shortly before year 6.']]); } }
    },
    cases: {
      before: R`- Operational examination: [ODD](@dd:ops).`,
      ask: R`Seven funds, **tens of billions** of dollars lost, among the investors the best-known names in the world. Afterwards everyone said: "Nobody could have known." **With five simple questions one could have known in every one of the cases. Which five?**`,
      like: R`**The car inspection.** Nobody at the inspection asks: "Do you feel that this car is good?" They step on the brake. They shine a lamp underneath. *Five movements, ten minutes*, and it does not matter how beautiful the paintwork is and how famous the previous owners were. In all seven cases the brake was missing. Nobody had stepped on it, **because so many well-known people were already sitting in the car**.

How much do five simple questions catch, if each finds only some?

<viz csCar>`,
      steps: R`### Step 1. Madoff: do the assets exist?
Reported: about 10% a year, hardly ever a loss. 65 billion on the statements. *No trades.* His firm was broker, custodian and manager in one, the auditor three people in a small office.
**The question:** "Please let the depository confirm the holdings to us *directly*."

### Step 2. Bayou: who is the auditor?
After losses the fund dismissed its auditor and **founded one of its own**, which confirmed everything. A look at the public register: the firm had one client, and belonged to a manager of the fund.
**Abraaj** (14 billion, private equity): borrowed money just before the reporting date, to show full accounts. It was discovered by an investor who asked for bank statements *for several days*.

### Step 3. Amaranth: how large are you relative to the market?
9 billion, "multi-strategy". In one week 5 billion were lost with natural gas. The monthly letters showed that half the risk lay there.
> A name is not diversification.

### Step 4. Lancer: could you sell at that price?
Large blocks of tiny shares.
%% The last day of the month
1{,}000{,}000\text{ shares at }2=2\text{ million} || That is what the block is worth.
\text{buys }1{,}000\text{ shares at }5 || Costs 5,000. The last price is now 5.
1{,}000{,}000\cdot5=5\text{ million} || **+150%**, for the report. And a performance fee.
%%
**A price is what you would get for *everything*.**

### Step 5. LTCM: what if your lenders withdraw?
Two Nobel Prize winners. 125 billion in assets on 5 of own money.
%% Leverage
\frac{125}{5}=25\;\Rightarrow\;-4\%\text{ on assets}=-100\% || And all trades were the same one in different clothes: *it becomes calm again*. In 1998 it did not.
%%
They were right, incidentally. The trades would have paid off, *later*.

### Step 6. Archegos: do the banks know about each other?
One family office, several banks, each believed it was the only one. Total position more than five times its own money, in some companies more than half of all freely tradable shares. When prices fell all sold at once. Loss for the *banks*: over 10 billion.

<viz ddCases>

### Step 7. The five questions
| Question | Would have exposed |
|---|---|
| Who holds the assets, confirmed directly? | Madoff, Abraaj |
| Who really is the auditor? | Bayou, Madoff |
| How large are you relative to the market? | Amaranth, Lancer, Madoff, Archegos |
| What if your lenders withdraw? | LTCM, Archegos, Amaranth |
| What explains this return? | Madoff, LTCM |

Mathematics is needed for none of them. What is needed is the courage to ask, **and the willingness to go without if the answer does not come.**`,
      map: R`| At the inspection | The five questions | Case |
|---|---|---|
| Is there an engine inside? | Do the assets exist? Confirmed directly? | Madoff |
| Who stamped the service book? | Who is the auditor? | Bayou |
| Does it also stand still *tomorrow*? | Statements for several days | Abraaj |
| Is it too heavy for the bridge? | How large relative to the market? | Amaranth |
| Who set the price? | Who values it? | Lancer |

**The full restaurant.** You see a full restaurant and go in. Those inside also went in because it was full. The first one was there because it was raining. Nobody has read the menu. A list of famous investors is a list of people who thought that *somebody else had looked*.

> Where the picture stops being true: a car stands still during the inspection. A fund smiles, invites you to lunch, and makes you feel that the question is embarrassing. Ask it all the same.`,
      check: R`?? Which of the cases were *not* fraud?
- Madoff, Bayou
+ Amaranth, LTCM
= Concentration and leverage are sufficient. (Archegos ended in court.)
??
?? A fund owns 30% of the free shares of a company. Which question?
+ How long would selling take, and at what price?
- None, a good investment
= On paper yes.
??
?? "Assets confirmed on 31 December." What is missing?
- Nothing
+ 30 December and 2 January
= Abraaj.
??`,
      traps: R`Nobel laureates are a guarantee :: LTCM had two.
Large investors have examined it :: In every one of the seven cases there were large investors.
It was a unique event :: The same five questions, seven times.`,
      try: R`A fund reports: 800 million, leverage 6, half in one commodity whose contracts are 20% held by the fund, lender may cancel daily. Which questions?
++ Solution
Three, four, five: size relative to market, lenders, explanation of the return. −17% on assets wipes everything out, and at 20% of the market it cannot get out.
++`,
      sum: R`1. Direct confirmation of assets would have exposed Madoff and Abraaj.
2. Service providers must be examined themselves, for an auditor can be invented.
3. Size relative to the market makes losses inescapable and prices unreliable.
4. Leverage makes even correct ideas fatal if lenders withdraw.
5. Well-known investors prove nothing, and five simple questions would have been enough.`,
      viz: { csCar: root => (() => Z.bars(root, { title: 'What do simple questions find?', note: 'A few funds in a large number are fraudulent. Each question is asked independently of the others.', max: 100, sliders: [['q', 'Questions asked', 0, 5, 1, 5, f(0)], ['h', 'Each one catches a fraud with a probability of', 10, 90, 5, 60, v => f(0)(v) + '%'], ['f', 'Asked, but answer not checked', 0, 100, 5, 0, v => f(0)(v) + '%']],
        rows: v => { const p = v.h / 100 * (1 - v.f / 100), c = 100 * (1 - (1 - p) ** Math.round(v.q)); return [['Frauds found', c, f(0)(c) + '%', C.ok], ['Frauds that slip through', 100 - c, f(0)(100 - c) + '%', C.bad]]; },
        out: v => `<span>${v.f >= 50 ? '"Yes, of course we have an auditor." <b>Asking is not checking.</b>' : v.q >= 5 ? 'None of the questions is clever. Together they are.' : 'Add another question.'}</span>` }))(), ddCases: root => W(root, 'How little is enough?', 'Fall in assets that wipes out all own money', [
        ['No leverage', 'Everything would have to fall to zero.', 'Pension fund', '−100%', 100],
        ['Leverage 2', 'An ordinary share fund on credit.', 'Leverage 2', '−50%', 50],
        ['Leverage 5', 'Archegos. In concentrated shares!', 'Archegos', '−20%', 20],
        ['Leverage 25', 'LTCM. For quiet government bonds that seemed little.', 'LTCM', '−4%', 4]]) }
    },
    gp: {
      before: R`- Buyouts and multiples: [buyout](@pe:buyout).
- IRR, TVPI, DPI: [private equity](@pe:basics).`,
      ask: R`Two private equity managers show you their last fund. **Both have doubled the money: 2.0×.** You will be bound for **twelve years**. One of them you should take, the other not. **What do you ask for in order to see the difference?**`,
      sym: R`\Delta | Change | Between purchase and sale.`,
      like: R`**Two football coaches, both 20 goals.** With the first, ten players scored about two each. With the second, one single player scored eleven, *and he has been sold*. Next season you engage the coach, not the player. **The total is the same. What you are buying is what can happen again.**

<viz gpGoal>`,
      steps: R`### Step 1. Ask for the list, not the average
Ten investments of 10 each, value 200.
| Fund | The ten multiples |
|---|---|
| A | 2.4 · 2.3 · 2.2 · 2.1 · 2.1 · 2.0 · 2.0 · 1.8 · 1.7 · 1.4 |
| B | **11.0** · 2.0 · 1.5 · 1.5 · 1.2 · 1.0 · 0.8 · 0.5 · 0.3 · 0.2 |

%% Without the best
\text{A: }\frac{200-24}{90}=1.96\times\qquad\text{B: }\frac{200-110}{90}=1.0\times || One lucky hit. And four of ten investments lost money.
%%
For [venture capital](@pe:venture) B would be quite normal. For a buyout fund it is a warning. Next question: *who found the 11×, and is that person still there?*

### Step 2. Where did the profit come from?
Purchase: annual profit (EBITDA) 20, price 8 times, debt 100, own money 60. Sale: profit 28, price 10 times, debt 60, own money 220.
%% Gain 160, in three parts
8\cdot8=64 || **Growth**: the company earns more. (40%)
2\cdot28=56 || **Multiple**: buyers pay more. (35%)
40 || **Debt repaid.** (25%)
%%
In the same years the multiples of all competitors rose from 8 to 10. So 35% was a *gift of the market*. **Calculate the next fund without it.**

<viz ddBridge>

### Step 3. Paid or estimated?
| | Fund II | Fund III (young) |
|---|---|---|
| Total value (TVPI) | 2.0 | **1.8** |
| **Paid out (DPI)** | 1.9 | **0.1** |

Fund III consists of 1.7 in *estimates*, by the manager, just when they are raising Fund IV. Ask: at what value was a company in the books shortly before its sale, and what did it bring? Careful managers sell 10 to 20% *above* their estimate.

### Step 4. Does the past help?
Before 2000: yes. After a top fund another came in almost half of the cases (chance: a quarter). Since then hardly in buyouts. In venture still, since good founders go to good names. **At the bottom it persists everywhere: poor remain poor.** So use the past above all to *exclude*.

### Step 5. Has the job changed?
From 300 million to 1,200 is not "more of the same". Larger companies, more competitors, auctions. And: 2% of 1,200 is 24 million a year, whatever happens. *What does this person live on: success or size?*

### Step 6. Whom do you ring?
Those on the list. **And those who are not.** Former employees. The head of a company that failed: *"How did they behave when things went badly?"* Investors who did not come back.
Own money: 2 to 5%, in cash. Who receives the profit share? If the founders keep everything, the best thirty-five-year-olds will leave.

### Step 7. Spread it nevertheless
One fund loses money in 20 to 30% of cases. Ten different ones together: 1 to 2%. So 8 to 15 managers, over 3 to 5 years, start small with new ones. And the most dangerous decision is the most convenient one: **signing again with the old manager without looking.**`,
      map: R`| On the pitch | Private equity manager | Our number |
|---|---|---|
| Goals altogether | multiple | 2.0 and 2.0 |
| Goals without the star | without the best | 1.96 and 1.0 |
| Wind at their backs | higher multiples for everyone | $2\cdot28=56$ |
| Trained | growth | $8\cdot8=64$ |
| Somebody carried water | debt repaid | 40 |
| Will the team remain the same? | key persons | twelve years |

**Marriage, not a taxi.** With a bad taxi driver you get out at the next corner. Here you are getting into a car for twelve years, and the doors have no handles on the inside. So you do not ask "how fast does he drive?" but "how does he behave when he is lost?" Call people who have already got out.

> Where the picture stops being true: in football one sees every match. With private equity you see a result only after ten years, and by then the next two funds have already been sold.`,
      check: R`?? Purchase: profit 10, multiple 7, sale: profit 15, multiple 7, debt unchanged. Where does the gain come from?
+ Entirely from growth
- From the multiple
= 5 · 7 = 35.
??
?? TVPI 2.1, DPI 0.2, IRR 45%. What do you say?
- Excellent
+ Interesting, let us wait until something has been paid out
= A high IRR of a young fund says little.
??
?? The IRR is 25% with a credit line and 18% without. What does this mean?
+ Money was called later; in truth hardly anything is different
- The manager is better
= Ask for both.
??`,
      traps: R`2.0× is 2.0× :: See the list.
Top quartile :: Almost every manager is in it, depending on the year, group and date they choose.
We have had good experience for years :: With which people, and in which size of fund?`,
      try: R`Purchase: profit 12, multiple 9, debt 60. Sale: profit 18, multiple 8, debt 40. (a) Own money? (b) Gain in three parts?
++ Solution
1. $108-60=48$; $144-40=104$: +56.
2. Growth $6\cdot9=54$; multiple $-1\cdot18=-18$; debt 20. Achieved *against* the market: a good sign.
++`,
      sum: R`1. Averages hide whether a fund was good throughout or had a single lucky hit.
2. The gain is split into growth, multiple and debt reduction, and the multiple is often a gift of the market.
3. Young funds consist of estimates, so look at what has really been paid out.
4. Persistence today mainly helps to exclude poor managers.
5. Check size, incentives and unofficial references, and spread over many managers and years.`,
      viz: { gpGoal: root => (() => { const A = [2.4, 2.3, 2.2, 2.1, 2.1, 2, 2, 1.8, 1.7, 1.4], B = [11, 2, 1.5, 1.5, 1.2, 1, .8, .5, .3, .2]; Z.base(root, { title: 'Take away the best ones', note: 'Ten investments of 10 each. The dashed line: money back.', sliders: [['k', 'Leave out the best', 0, 5, 1, 0, f(0)]], buttons: [['Without the best one', (s, show, go) => go({ k: 1 }, 400)]],
        draw(v, W) { const k = Math.round(v.k), h = 236, half = W / 2, y = z => 186 - 150 * z / 11.5; let q = ''; [['Fund A', A, C.water], ['Fund B', B, C.hot]].forEach(([n, S, c], j) => { const x0 = j * half + 12, bw = (half - 24) / 10, r = S.slice(k), m = r.reduce((a, b) => a + b, 0) / r.length; q += Z.T(x0 + (half - 24) / 2, 16, n, { b: 1 }); S.forEach((z, i) => { q += Z.B(x0 + i * bw + 1.5, y(z), bw - 3, 186 - y(z), i < k ? C.card : c, i < k ? 1 : .85, 2, i < k ? C.soft : undefined); }); q += Z.L(x0, y(1), x0 + half - 24, y(1), C.soft, 1.5, '5 4') + Z.L(x0, 186, x0 + half - 24, 186, C.soft, 1.5) + Z.T(x0 + (half - 24) / 2, 212, `${f(2)(m)} times`, { b: 1, c: m < 1.05 ? C.bad : C.ok, s: 15 }); });
          const mA = A.slice(k).reduce((a, b) => a + b, 0) / (10 - k), mB = B.slice(k).reduce((a, b) => a + b, 0) / (10 - k); return { svg: q, h, out: `<span>${k === 0 ? 'Both have doubled the money. Now take away the best one.' : `Without the best ${k === 1 ? 'one' : k}: A still ${f(2)(mA)}, B only <b>${f(2)(mB)}</b>. ${k === 1 ? 'Is the person who found the eleven still there?' : ''}`}</span>` }; } }); })(), ddBridge: root => W(root, 'From 60 to 220', 'Where did the 160 come from?', [
        ['Invested', 'Own money.', 'Purchase', '60', 27],
        ['Growth', 'Profit from 20 to 28, at the old price of 8 times. That is work.', '+ growth 64', '124', 56],
        ['Multiple', 'From 8 to 10. All competitors became dearer too. That is weather.', '+ multiple 56', '180', 82],
        ['Debt repaid', 'From the company\'s own money. That is discipline.', '+ debt 40', '220', 100]]) }
    },
    standards: {
      before: R`- Fees and documents: [terms](@dd:terms).`,
      ask: R`The report says: "**Fee 2.0%.**" You ask for the same report on a standard form. Now it says: **4.0%**. Nobody has lied. **What does a form know that a brochure does not? And what will no form in the world ever find out?**`,
      like: R`**The price per kilo.** On one packet it says "only 1.99!", on the other "family size, 30% more!". No one is lying. And no one can compare. Then the law comes: *underneath, in small print, the price per kilo*. **The crisps have not become any cheaper. But now the shopping takes three seconds.** That is all a standard form can do, and it is a great deal.

<viz sdKilo>`,
      steps: R`### Step 1. The fund of 100 on the standard form
| | |
|---|---|
| Management fee | 2.0 |
| Less credit | −0.4 |
| Other expenses of the partnership | 0.9 |
| Fees charged to the companies in the fund | 1.5 |
| **Total** | **4.0** |

The last line: the manager sends *your* companies invoices "for advice". It is your money, from another pocket. The brochure is right: the *management fee* is 2.0%.

<viz ddStd>

### Step 2. Why standards?
If every investor asks different questions and every manager answers in a different form, nobody can compare. A **standard** is a common language. Voluntary: neither a law nor a seal of quality. Whoever deviates must say why (**comply or explain**).

### Step 3. Who is who?
| | For whom? | For what? |
|---|---|---|
| **SBAI** | hedge funds | disclosure, valuation, risk |
| **AIMA** | hedge funds | questionnaires |
| **ILPA** | private equity | reports, contracts |
| **GIPS** | everyone | calculating and showing returns |
| **PRI** | everyone | responsible investment |

Three ideas are behind all of them: *the manager earns when you earn* · *somebody checks* · *you see it*.

### Step 4. Not the result, but the path
A standard does not say what a building is worth. It says: somebody other than the seller has valued it, by a method written down beforehand, the same every year. *It standardises the process, not the price.*

### Step 5. How to read an answer
**Question**: "Describe the independence of valuation." **Answer**: "Valuations are prepared in accordance with our policy and reviewed by the administrator."
Sounds good. What does it *not* say?
1. Who obtains the prices? 2. For what share is there no market? 3. What does "reviewed" mean? 4. How often did the administrator disagree?
**So an answer is a list of questions for the visit.**

### Step 6. The best trick
Place last year's questionnaire beside this year's. **What has disappeared?** Last year: "Risk management reports to the board." This year: "Risk management is firmly integrated into the investment process." One sentence, and somebody has lost their independence.
Then compare with other sources: the authority's register, audited accounts, number of employees in professional networks.

### Step 7. What no form finds out
Questionnaires find **carelessness**. A fraudster fills them in without any mistakes. And if 200 investors send the same 300 questions, a machine answers, and nobody looks at the unusual any more.
> A standard does not replace thinking. It makes sure that you have not *forgotten* to think of something.`,
      map: R`| In the supermarket | Standards | Our number |
|---|---|---|
| "Only 1.99!" | fee in the brochure | 2.0% |
| Price per kilo | total on the standard form | 4.0% |
| Contents without the packaging | what is credited | −0.4 |
| Bag, deposit, service charge | expenses, invoices to companies | 0.9 and 1.5 |
| "Not applicable, because …" | comply or explain | a reason must be given |

**The table of contents on medicines.** It says exactly what is in it, always in the same place. It does not say whether it helps *you*. Nor whether the chemist is honest. A form answers the questions that somebody thought of when it was printed.

> Where the picture stops being true: the scales in the supermarket are checked by the state. Most of these forms are filled in by the manager himself.`,
      check: R`?? Management fee 1.5, credit 0.5, expenses 0.6, company fees 0.8. Total on 100?
+ 2.4%
- 1.5%
= 1.5 − 0.5 + 0.6 + 0.8.
??
?? A small new fund does not fulfil all points of a standard and explains why. Verdict?
- Exclude
+ Look at the reasons
= Comply *or explain*.
??
?? "In which case did ESG change a decision?" Why is this a better question than "do you have an ESG policy"?
+ It can only be answered with a fact
- It is shorter
= Everybody has a policy.
??`,
      traps: R`Signed means complied with :: Often nobody checks.
More questions, more knowledge :: The hundredth question costs the attention that the first would have needed.
A completed questionnaire is an examination :: It is the preparation for one.`,
      try: R`Fund of 250: fee 2% on 300 committed, credit 1.0, expenses 1.6, company fees 2.4. (a) Total burden? (b) In % of 250?
++ Solution
1. $6.0-1.0+1.6+2.4=9.0$.
2. 3.6%.
++`,
      sum: R`1. Standard forms show the whole burden of fees, which a brochure divides up.
2. Standards are voluntary common languages: deviations are allowed but must be explained.
3. They regulate the process of valuation and reporting, not the result.
4. Read answers for what they do not say, and compare them with last year's.
5. Forms find carelessness but not fraud, so they prepare thinking and do not replace it.`,
      viz: { sdKilo: root => (() => Z.bars(root, { title: 'The price per kilo', note: 'What a fund of 100 really costs a year.', max: 6, sliders: [['m', 'On the poster: management fee', 0, 3, .1, 2, v => f(1)(v) + '%'], ['c', 'Credited back', 0, 2, .1, .4, v => f(1)(v) + '%'], ['o', 'Other expenses', 0, 3, .1, .9, v => f(1)(v) + '%'], ['p', 'Invoices to your companies', 0, 3, .1, 1.5, v => f(1)(v) + '%']],
        rows: v => { const t = v.m - v.c + v.o + v.p; return [['On the poster', v.m, f(1)(v.m) + '%', C.water], ['Per kilo', t, f(1)(t) + '%', t > v.m + .05 ? C.bad : C.ok]]; },
        out: v => { const t = v.m - v.c + v.o + v.p; return `<span>In ten years, on 100 that would otherwise grow by 12% a year: <b>${f(0)(100 * (1.12 ** 10 - (1.12 - t / 100) ** 10))}</b> less. The poster lets you expect ${f(0)(100 * (1.12 ** 10 - (1.12 - v.m / 100) ** 10))}.</span>`; } }))(), ddStd: root => W(root, 'From 2.0 to 4.0', 'Per 100 invested, per year', [
        ['The brochure', 'Correct, word for word.', 'Management fee', '2.0', 50],
        ['Credit', 'Part of the company fees is refunded.', 'after credit', '1.6', 40],
        ['Expenses', 'Law, audit, travel, data.', 'plus expenses', '2.5', 63],
        ['The other pocket', 'Your companies pay the manager for "advice".', 'plus company fees', '4.0', 100]]) }
    },
    tail: {
      before: R`- Diversification: [portfolio theory](@port:mpt).
- Puts: [option strategies](@options:strategies).`,
      ask: R`Five different strategies, each with a fluctuation of 10%. Together only **6%**. Then a crisis comes, and without your having changed anything it is **18%**. **What has become of diversification? And why do people cancel their insurance shortly before the fire, again and again?**`,
      like: R`**Five friends who never call at the same time.** You have lent money to five friends, and they pay you back at different times. One is always short, the others are not. Lovely. You believe you have five *different* friends. Then the factory closes in which, as you now notice, **all five work**. On Monday the telephone rings five times.

<viz tlFrnd>`,
      steps: R`### Step 1. Why large losses are so terrible
%% How much must be earned to recover?
-10\%\;\Rightarrow\;+11\%\qquad-30\%\;\Rightarrow\;+43\%\qquad-50\%\;\Rightarrow\;+100\% || Not proportional. One loss of 50 is far worse than five of 10.
%%
And they come when jobs and credit disappear as well. A **tail event**: far outside the usual, or simply: *a loss that forces you to act.*

### Step 2. Where did the diversification go?
%% Five strategies, equal parts
10\%\cdot\sqrt{0.2+0.8\cdot0.2}=6\% || Calm: correlation 0.2.
20\%\cdot\sqrt{0.2+0.8\cdot0.8}=18.3\% || Crisis: correlation 0.8 **and** fluctuation doubled. Three times the risk.
%%
In calm times news about *individual* things moves prices. In a crisis there is only one cause: **everybody needs cash.** You sell what can be sold.
And look closely: shares, credit, carry, volatility strategies. In different clothes they all sell insurance against *the same* fire.

<viz ddTail>

### Step 3. Seven protections, none perfect
| | Costs | In a crash? | In a slow decline? |
|---|---|---|---|
| **Less risk** | lost return | yes | yes |
| Government bonds | little | mostly (not 2022) | it depends |
| Buying puts | **1 to 3% a year** | **yes** | weakly |
| Long volatility | very much | yes | no |
| Trend following | little | not on the first day | **yes** |
| Stop-loss | whipsaws | price gaps! | yes |

No row says "yes" everywhere. So combine.

### Step 4. What may insurance cost?
Portfolio 100. Protection from −15% on costs 0.45 a quarter.
%% Per year
4\cdot0.45=1.8\% || Premium.
\frac{35-15}{12}=1.7\% || If a crash of −35% comes every 12 years: almost fair.
\frac{35-15}{20}=1.0\% || Every 20 years: expensive.
%%
But the 20 arrive when shares are at 65 and everybody else is selling. **With them you buy cheaply.** And whoever is insured dares to hold more shares. Both belong in the calculation. The honest comparison is always: *would simply less risk have been cheaper?*

### Step 5. Insurance must also be sold
In March 2020 such options rose tenfold and lost nearly everything within weeks. So write it down beforehand: sell a third at five times, a third at ten times. *Whoever waits for the end gets nothing.*

### Step 6. The forgotten part: your obligations
Tails kill less through losses than through **bills**. Capital calls, margins, salaries, withdrawals. In 2008 famous endowments sold private equity at 60% of its value. Not because it was bad, but because they had no cash.
Cheapest protection of all: less leverage, *two years' expenses in safe assets*.

### Step 7. Seven years without a fire
Then somebody on the committee says: "It has cost us 13% in all, and never brought anything." The insurance is cancelled. Often shortly before.
So agree *beforehand* how success will be measured: as part of the whole, not as a line of its own that loses in nine years out of ten.
> Nobody complains that the house has not burned down. Except in investment committees.`,
      map: R`| Among friends | Portfolio in a crisis | Our number |
|---|---|---|
| Five different friends | strategies | correlation 0.2, together 6% |
| The same factory | common cause: everyone needs cash | correlation 0.8 |
| Everything is dearer too | fluctuation doubles | 20% |
| Monday | total | 18.3% |
| Climbing out of the hole | recovery | −50% needs +100% |

**Fire insurance after nine quiet years.** "Nine premiums paid, nothing happened. Money down the drain." In the tenth year the family cancels. You can guess the rest. A premium is not wasted because the house is still standing. *It is the price for having been able to sleep.*

> Where the picture stops being true: a house burns down or it does not. Markets come back, and whoever pays so much for protection every year that nothing is left of the return has burnt down slowly.`,
      check: R`?? −40%. How much is needed to recover?
- 40%
+ 67%
= 1/0.6 − 1.
??
?? A fund with 92% positive months and an excellent Sharpe ratio. What is its probable job?
+ It sells insurance against tails
- It protects against tails
= Look at the ten worst market months.
??
?? In 2022 shares and bonds fell together, slowly, over months. What helped?
- Puts
+ Trend following, cash
= Protection fits a particular kind of fire.
??`,
      traps: R`Diversification protects in a crisis :: Least of all when it is needed most.
An insurance that has never paid was a bad investment :: As long as the house is standing, that is good news.
Tail events are unpredictable, so one cannot prepare :: The day is unpredictable. The consequences are not.`,
      try: R`Four strategies, 12% each, equal weights. (a) Correlation 0.1? (b) 0.7 and double fluctuation? (c) Protection costs 1.5%, pays 18 in a crash: every how many years would it have to come?
++ Solution
1. $12\sqrt{0.25+0.75\cdot0.1}=6.8\%$.
2. $24\sqrt{0.25+0.75\cdot0.7}=21\%$.
3. Every 12 years.
++`,
      sum: R`1. Large losses need disproportionate gains to recover.
2. In a crisis correlations and fluctuations rise together, so diversification shrinks when it is needed.
3. No protection works in every kind of decline, so several are combined.
4. Insurance is to be compared with simply taking less risk, and it needs a plan for selling it.
5. Cash for obligations is the cheapest protection, and success must be judged by the whole portfolio.`,
      viz: { tlFrnd: root => (() => { const S = (n, r, s) => s * Math.sqrt(1 / n + (1 - 1 / n) * r); Z.bars(root, { title: 'How much do five strategies fluctuate together?', note: 'Each one alone by 10%, in a crisis by more.', max: 30, sliders: [['n', 'Number of strategies', 1, 20, 1, 5, f(0)], ['r', 'They depend on the same thing', 0, 1, .05, .2, f(2)], ['s', 'Each one alone fluctuates', 5, 30, 1, 10, v => f(0)(v) + '%']], buttons: [['The factory closes', (s, show, go) => go({ r: .8, s: 20 }, 1300)], ['Quiet times', (s, show, go) => go({ r: .2, s: 10 }, 900)]],
        rows: v => { const x = S(Math.round(v.n), v.r, v.s); return [['Each one alone', v.s, f(0)(v.s) + '%', C.soft], ['All together', x, f(1)(x) + '%', x > 12 ? C.bad : C.ok]]; },
        out: v => { const x = S(Math.round(v.n), v.r, v.s); return `<span>${f(1)(x / 6)} times as much as in quiet times. After a very bad year (twice this fluctuation, ${f(0)(2 * x)}%) you need a gain of <b>${f(0)(100 * (1 / (1 - Math.min(.95, 2 * x / 100)) - 1))}%</b> to be back where you were.</span>`; } }); })(), ddTail: root => G(root, 'Five strategies together', 'Fluctuation of the whole', { x: [0, 1, 'Correlation between the strategies'], y: [0, 22, 'Fluctuation, %'], vline: .2 }, [
        ['Each 10%', r => 10 * Math.sqrt(.2 + .8 * r), 'Calm', 'At 0.2: 6%. Two fifths of the risk have disappeared.'],
        ['Each 20%', r => 20 * Math.sqrt(.2 + .8 * r), 'Crisis', 'You jump to this line and at the same time to the right, to 0.8: 18.3%.']]) }
    },
  });
})();
