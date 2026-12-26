/* Vezetett leckék a bankszabályozás moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const N = x => .5 * (1 + erf(x / Math.SQRT2));
  const Ninv = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; N(m) < p ? a = m : b = m; } return (a + b) / 2; };
  const corr = p => .12 * (1 + Math.exp(-50 * p));
  const wcdr = (p, r) => N((Ninv(p) + Math.sqrt(r) * 3.0902) / Math.sqrt(1 - r));
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('reg', {
    basel1: {
      before: R`- What a bank does: [banks](@fsa:banks) (helpful).`,
      ask: R`On a June afternoon in **1974** the German authorities close the Herstatt Bank. It has already received its marks, but in New York it is morning, and the dollars it owes **never arrive**. One bank in Cologne, losses all over the world. **How do you write one rule for all banks in the world, and what happens if this rule is too simple?**`,
      sym: R`V | Value of a contract today | Positive: the other side owes us.
a | Add-on factor | Percentage of the notional amount for what the contract might still be worth later.
L | Notional amount | The amount on which the contract is based.
NRR | Net replacement ratio | Net value of all contracts divided by the sum of the positive ones.
C | Credit equivalent amount | A contract translated into a loan of the same risk.`,
      like: R`**The cushion and the four drawers.** A bank carries other people's china. Between the china and the floor lies a cushion: its own money. How thick must it be? A simple rule from 1988: "Sort everything you carry into **four drawers**. Steel balls need no cushion, china cups a full one." This was new: for the first time all banks in the world used the *same drawers*.

Fill the drawers:

<viz b1Dr>`,
      steps: R`### Step 1. What is capital for?
A bank lends 100: 92 from depositors, 8 of its own. If 5 are lost, the owners lose 5 and depositors nothing. If 10 are lost, depositors lose 2. **Capital is the cushion that lies between losses and depositors.** The question of the Basel Committee (1988): how thick must it be?

### Step 2. Sort everything into four boxes
| Weight | What? |
|---|---|
| 0% | cash, OECD governments |
| 20% | OECD banks |
| 50% | mortgages |
| 100% | companies, consumers |

%% A small bank
0\cdot50+0.5\cdot40+1.0\cdot60=80 || Government bonds 50, mortgages 40, company loans 60: **risk-weighted assets**.
8\%\cdot80=6.4 || So much capital it needs. Not 8% of 150.
%%

### Step 3. What about things that are not in the balance sheet?
A swap is worth 2 today and may be worth more tomorrow. So: today's value plus an **add-on** for the future.
%% A swap translated into a loan
C=\max(V,0)+a\cdot L || The general rule.
2+0.5\%\cdot100=2.5 || Notional 100, three years to run. It counts like a loan of 2.5.
%%
And if a bank has many contracts with the same partner? +20 and −15. If the partner goes bankrupt, it would like to collect the 15 and not pay the 20. A **netting agreement** makes a single contract out of them.
%% Netting (add-ons together 4)
20+4=24 || Without the agreement.
NRR=\frac{5}{20}=0.25 || Net 5, gross 20.
5+(0.4+0.6\cdot0.25)\cdot4=7.2 || With it. **A page of paper saves 70%.**
%%

### Step 4. The mistake
All companies weigh 100%. A first-class one pays you 0.5% margin, a shaky one 2% after expected losses.
%% What does the capital earn?
\frac{0.5}{8}=6\%,\qquad\frac{2.0}{8}=25\% || On every 100 lent you need 8, in *both* cases.
%%
What does a clever bank do? It **sells the good loans and keeps the bad ones**. The rule has made banks riskier, and they obeyed it to the letter. This is **regulatory arbitrage**, and it is the thread that runs through everything that came later.

<viz rgArb>

### Step 5. What else was missing?
- Diversification: 1,000 small loans count like one large one.
- Operational risk: fraud, errors, computer failures.
- Market risk: added in 1996, and banks were allowed to use *their own models* (VaR × 3) for the first time. A decision with large consequences.

> Basel I was coarse, but it worked: capital in the world's banks rose. The next question was how to make it finer without making it easier to deceive.`,
      map: R`| When carrying | Basel I | Our number |
|---|---|---|
| Cushion | capital | 6.4 |
| Drawer | risk weight | 0, 20, 50, 100% |
| What it counts as | risk-weighted assets | $0.5\cdot40+1.0\cdot60=80$ |
| Thickness | 8% | $8\%\cdot80=6.4$ |
| Parcel that is only going to be packed | swap: today's value + add-on | $2+0.5\%\cdot100=2.5$ |

**The drawer that says "clothes".** A silk dress and a floor cloth lie in the same drawer and must be washed at the same temperature. Whoever knows this sells the silk and collects floor cloths, for they cost just as much space and bring more. An excellent company and a shaky one had the same weight of 100%. So the good loans left the bank and the bad ones stayed. *Not out of malice, but because the drawer said so.*

> Where the picture stops being true: china does not break more often because all porters stumble on the same day. Loans do.`,
      check: R`?? Which two banks need the same capital under Basel I?
+ 100 to Nestlé, 100 to a kiosk
- 100 of government bonds, 100 of mortgages
= Both are "companies": 100%. That is the problem.
??
?? What counts as Tier 1 capital?
- Subordinated debt
+ Shares and retained earnings
= It absorbs losses while the bank is still alive. Tier 2 only when it is already dead.
??
?? A swap is worth −3 for us, add-on 1. Credit equivalent?
- −2
+ 1
= We owe, so there is nothing to lose today. But that can change.
??`,
      traps: R`8% means 8% of the balance sheet :: Of the *weighted* one. That can be a much smaller amount.
Capital is money lying in a vault :: It is on the liabilities side: who bears the losses. The money itself has been lent.
A simple rule is a safe rule :: It is simple to circumvent as well.`,
      try: R`Government bonds 30, claims on OECD banks 50, mortgages 80, companies 70. (a) RWA? (b) Capital? (c) Mortgages are exchanged for company loans: new capital?
++ Solution
1. $0+10+40+70=120$.
2. 9.6.
3. RWA 160: 12.8.
++`,
      sum: R`1. Capital is the cushion between losses and depositors.
2. Basel I sorted assets into four weights and demanded 8% of the weighted sum.
3. Derivatives count with today's value plus an add-on, and netting reduces it a lot.
4. Because all companies had the same weight, banks sold good loans and kept bad ones.
5. Every rule changes the behaviour of those who are subject to it.`,
      viz: { b1Dr: root => Z.bars(root, { title: 'How thick must the cushion be?', note: 'The bar shows what the content of the drawer counts as.', max: 160, sliders: [['g', 'Government bonds (0%)', 0, 150, 5, 50, f(0)], ['m', 'Mortgages (50%)', 0, 150, 5, 40, f(0)], ['c', 'Companies (100%)', 0, 150, 5, 60, f(0)]],
        rows: v => [['Steel balls: governments', 0, '0', C.soft], ['Wooden bowls: mortgages', v.m / 2, f(0)(v.m / 2), C.water], ['China cups: companies', v.c, f(0)(v.c), C.hot]],
        out: v => { const r = v.m / 2 + v.c, a = v.g + v.m + v.c; return `<span>Counts as ${f(0)(r)}. Cushion: 8%, that is <b>${f(1)(.08 * r)}</b>. Measured against everything carried: ${f(1)(a ? 8 * r / a : 0)}%.</span>`; } }), rgArb: root => W(root, 'What a too simple rule does', 'Return on the capital that has to be held', [
        ['First-class company', 'Margin 0.5, capital 8. Safe, and yet unattractive.', 'Good loan', '6%', 24],
        ['Shaky company', 'Margin after losses 2.0, capital 8 as well.', 'Bad loan', '25%', 100],
        ['The good loan is sold', 'Someone without capital rules buys it. The bank receives a fee and needs no capital.', 'Fee on zero capital', '∞', 100]]) }
    },
    basel2: {
      before: R`- Expected loss: [credit risk basics](@credit:basics).
- Normal distribution: [distributions](@quant:dists).`,
      ask: R`A bank has 100,000 small loans. Each defaults with a probability of **1%**. If they were independent, *exactly* 1,000 would default every year, and no capital would be needed. In reality in the worst year in a thousand it is **14,000**. **Where does this number come from? And how does it become a rule for all banks?**`,
      sym: R`M | State of the economy | Common factor for all borrowers: 0 normal, −3.09 the worst year in a thousand.
Z | Own fate | What affects only this one borrower.
R | Correlation | How strongly borrowers depend on the economy.
x | Health of the borrower | If it falls below a threshold, the borrower defaults.
MA | Maturity adjustment | Surcharge for long loans.
\Phi | Normal distribution function | Probability that a normal variable lies below a value.`,
      like: R`**A hundred thousand sailing boats on one sea.** Each boat has its own small leak, once here, once there. Among 100,000 boats this averages out: 1,000 sink every year. But all of them sail on **the same sea**. On a stormy day it is not a thousand but fourteen thousand. The harbour master therefore does not ask "how good are the boats?" but "*how many sink in the worst storm of a thousand years?*"

Make a storm:

<viz b2Sea>`,
      steps: R`### Step 1. Two reasons for going bankrupt
%% The health of a borrower
x=\sqrt R\cdot M+\sqrt{1-R}\cdot Z || A part from the economy (common to all), a part of their own.
x<\Phi^{-1}(PD)=\Phi^{-1}(0.01)=-2.33 || Default if x falls below the threshold that corresponds to 1%.
%%
The own part cancels out over 100,000 borrowers. The common part does **not**.

### Step 2. What happens in a given year?
Fix the state of the economy. With R = 0.193:
| Economy M | Share of defaults |
|---|---|
| +1 (boom) | 0.1% |
| 0 (normal) | 0.5% |
| −1 | 1.8% |
| −2 | 5% |
| **−3.09** (once in 1,000 years) | **14%** |

%% The worst year
WCDR=\Phi\left(\frac{\Phi^{-1}(PD)+\sqrt R\cdot3.09}{\sqrt{1-R}}\right) || Insert M = −3.09 and solve for Z.
=\Phi\left(\frac{-2.33+0.439\cdot3.09}{0.898}\right)=\Phi(-1.08)=14.0\% || These are the 14,000.
%%

### Step 3. From there to capital
%% Per 100 lent, loss given default 40%
\text{capital}=EAD\cdot LGD\cdot(WCDR-PD) || Only the *surprise*. The expected 1% is paid for by the interest.
100\cdot0.40\cdot(14.0\%-1\%)=5.2 || Against 8 in Basel I.
%%
| PD | Capital per 100 (one year) |
|---|---|
| 0.05% | 0.8 |
| 0.5% | 3.7 |
| 1% | 5.2 |
| 5% | 9.4 |
| 10% | 12.5 |

**Now good and bad borrowers differ.** The kiosk costs more than Nestlé, and selling the good loans no longer pays.

<viz rgIrb>

### Step 4. How large is the correlation?
The Committee fixed it: 0.24 for the best companies, 0.12 for the weakest. The weak one goes bankrupt for its own reasons, the strong one only if everything collapses. Credit cards 0.04, mortgages 0.15. For longer loans there is a surcharge (**MA**), since a loan of five years can also lose value without a default.

### Step 5. Who estimates what?
| | PD | LGD, EAD |
|---|---|---|
| Standardised | rating agency gives a weight | – |
| Foundation IRB | bank | supervisor |
| Advanced IRB | bank | bank |

### Step 6. Three pillars
1. **Minimum capital**: the calculation above. 2. **Supervision**: does it fit *this* bank? 3. **Disclosure**: let the market judge.

### Step 7. What 2008 revealed
- PDs were estimated from good years, so they rise in the recession, and with them the capital needed, when it is scarcest (**procyclical**).
- AAA securitisations needed almost nothing.
- For the same portfolio different banks calculated 8 or 12%.
- Nobody had thought of **liquidity**.`,
      map: R`| At sea | Vasicek, IRB | Our number |
|---|---|---|
| Boat sinks in an average year | $PD$ | 1% |
| Weather common to all | $M$ | −3.09 |
| How strongly the sea shakes everyone | $R$ | 0.193 |
| Boat's own leak | $Z$ | averages out |
| Sunk in the worst storm | $WCDR$ | 14.0% |
| What the harbour fee has already covered | expected loss | 1% |
| Rescue fund | capital | $100\cdot0.40\cdot(14.0\%-1\%)=5.2$ |

**The burnt rolls.** Why does the formula subtract $PD$, the ordinary year? Because the interest already pays for it. A baker calculates burnt rolls into the price. He needs savings only for the day on which the *oven* burns.

> Where the picture stops being true: boats do not sink because their neighbours sink. Companies do. Whoever loses a large customer pulls suppliers down with them, and the formula knows nothing about that.`,
      check: R`?? What happens to WCDR if R = 0?
+ It is equal to PD: no surprise, no capital
- It becomes 0
= Without a common factor everything cancels out in a large portfolio.
??
?? Why is the expected loss subtracted?
- To help the banks
+ It is a cost, already covered by interest and provisions
= Capital is for what is *not* expected.
??
?? The bank changes its PD from 1% to 0.5%. Capital falls by about 30%. What does this tempt it to do?
+ To estimate a little more optimistically
- Nothing
= This is why later there were floors: [final reforms](@reg:reforms).
??`,
      traps: R`The 99.9% means that a bank fails once in 1,000 years :: Only if the model, the correlations and the PDs are right.
More loans make everything safer :: Only against individual fates, not against the economy.
Risk-sensitive is always better :: The more sensitive, the more room for favourable assumptions, and the more procyclical.`,
      try: R`Loan 10 million, PD 2%, LGD 40%, WCDR 19%. (a) Capital? (b) Expected loss? (c) RWA (times 12.5)?
++ Solution
1. $10\cdot0.4\cdot0.17=0.68$ million.
2. 0.08 million.
3. 8.5 million, a weight of 85%.
++`,
      sum: R`1. Borrowers default for their own reasons or because of the economy, and only the second does not cancel out.
2. The formula asks for the share of defaults in the worst year in a thousand.
3. Capital covers the difference between this and the expected share.
4. So good borrowers need less capital than bad ones.
5. In exchange everything depends on estimates, which are made in good years by those who profit from low ones.`,
      viz: { b2Sea: root => (() => { const N = KTPlot.normCdf, I = KTPlot.normInv, q = v => N((I(v.p / 100) - Math.sqrt(v.r) * v.m) / Math.sqrt(1 - v.r)); Z.crowd(root, { title: 'How many of 100 boats sink?', note: 'The sea is common to all, the leak belongs to each one alone.', sliders: [['m', 'Weather M', -3.1, 2, .01, -3.09, f(2)], ['p', 'Sink in an average year', .1, 10, .1, 1, v => f(1)(v) + '%'], ['r', 'How strongly the sea shakes all, R', 0, .5, .001, .193, f(3)]], buttons: [['Calm day', (s, show, go) => go({ m: 0 }, 900)], ['Storm of a thousand years', (s, show, go) => go({ m: -3.09 }, 900)]],
        groups: v => { const x = 100 * q(v); return [['Sunk', x, C.bad], ['Afloat', 100 - x, C.water]]; },
        out: v => { const x = q(v); return `<span>Of 100,000 boats <b>${f(0)(1e5 * x)}</b>. ${v.r < .005 ? 'Without a common sea every year is the same.' : ''} Capital per 100 at a loss of 40 each: <b>${f(1)(Math.max(0, 40 * (x - v.p / 100)))}</b>.</span>`; } }); })(), rgIrb: root => G(root, 'Capital for a loan of 100', 'LGD 40%, one year', { x: [.05, 10, 'Probability of default, %'], y: [0, 14, 'Capital'] }, [
        ['Basel I', () => 8, 'Basel I', 'Always 8, whoever it is.'],
        ['Basel II formula', p => 40 * (wcdr(p / 100, corr(p / 100)) - p / 100), 'The formula', 'Very little for the best, 8 at about 3%, more for the weak ones.'],
        ['Expected loss', p => .4 * p, 'The expected part', 'It comes on top, but is paid for by the interest margin. It grows in a straight line, while the surprise grows quickly at first and then more slowly.']]) }
    },
    basel3: {
      before: R`- Risk-weighted assets: [Basel I](@reg:basel1).`,
      ask: R`In September 2008 banks failed that had **fulfilled every capital requirement** only days before. A bank reports 45 of equity and 500 of risk-weighted assets: 9%. A comfortable cushion? **How much of it is still there when it is needed? Less than you think.**`,
      like: R`**The life jacket that is checked.** On the ship there hang 45 life jackets, that is what the list says. Somebody takes them down. Six are made of paper (*goodwill*): beautiful as long as they are dry. Four only work if one has not fallen into the water (*deferred taxes* from losses: worth something only in profit). **35 are left that carry a person when the ship is sinking.** That was the lesson of 2008: count only those that float *in water*.

Then see how far the 35 reach:

<viz b3Vest>`,
      steps: R`### Step 1. Scratch off what is not capital
%% From book equity to real capital
45 || As it says in the balance sheet.
-6 || **Goodwill**: the premium paid for a takeover. In a bankruptcy it is worth nothing.
-4 || **Deferred tax assets** from old losses: worth something only if profits are made.
=35 || **CET1**, common equity Tier 1. 35/500 = **7.0%**.
%%

### Step 2. Three qualities
| | What? | When does it bear losses? |
|---|---|---|
| **CET1** | shares, retained earnings | immediately |
| **AT1** | perpetual bonds that can be cancelled or converted | when a trigger is reached |
| **Tier 2** | subordinated debt | only when the bank is dead |

### Step 3. Minimum plus buffer
Minimum CET1 4.5%. On top **2.5% conservation buffer**: 7.0% in total. *The buffer is there to be used.* But whoever is inside it may distribute less.
%% The bank loses 10
\frac{35-10}{500}=5.0\% || Still above the minimum of 4.5%: it is alive.
4.5\text{ to }5.125\%\Rightarrow100\% || But in the lowest quarter of the buffer: **no dividend, no bonus**, everything is retained.
%%

<viz rgBuf>

In a boom a further buffer of up to 2.5% may be demanded (**countercyclical**), and the thirty largest banks of the world need 1 to 3.5% more.

### Step 4. A second ruler, deliberately stupid
%% Leverage ratio
\frac{35+5}{1{,}200}=3.3\%\;\geq\;3\% || Tier 1 capital through *all* exposures, without weights.
%%
Before 2008 some banks had 50 times their capital on the balance sheet, all "without risk" according to the models. A simple ruler cannot be deceived by clever weights. It binds banks with many safe assets, the other one the rest. **Two rulers with different weaknesses are better than one good one.**

### Step 5. Who pays if it happens anyway?
Large banks must have additional bonds that can be turned into equity (**TLAC**: at least 18% of RWA). Whoever buys them receives more interest and pays for the rescue (**bail-in**) instead of the taxpayer. In March 2023 this became serious: 16 billion of AT1 bonds of Credit Suisse were written off to zero, although shareholders still received something.

### Step 6. Losses without a default
Two thirds of the losses on derivatives in the crisis came because partners became *less creditworthy*, not because they defaulted. This change in value (**CVA**) now requires capital too: [CVA](@credit:cva).

### Step 7. And the third lesson
Capital does not help if tomorrow nobody lends you money. That is why there are liquidity ratios: [LCR and NSFR](@reg:liqreg).`,
      map: R`| On the ship | Basel III | Our number |
|---|---|---|
| List of life jackets | book equity | 45 |
| Made of paper | goodwill | −6 |
| Only good in dry weather | deferred taxes from losses | −4 |
| Those that float | CET1 | $\frac{35}{500}=7.0\%$ |
| Reserve jackets for everyone to use in a storm | conservation buffer | 2.5% |

**The spare wheel that one may use.** Some drivers do not change to the spare wheel because "then I would have no spare wheel". The buffer is meant to be used. One only has to drive more slowly with it (no dividends) and get a new one at the next opportunity.

> Where the picture stops being true: a life jacket does not frighten the other passengers. If a bank uses its buffer, the market sees it, and that is precisely why banks avoid doing it.`,
      check: R`?? CET1 6.0%. What does it mean?
- The bank is insolvent
+ It is in the buffer and must retain a part of its profits (60%)
= Between 5.75 and 6.375%.
??
?? A bank holds only government bonds with a weight of 0%. Which ruler catches it?
- The risk-based ratio
+ The leverage ratio
= And in 2022 one saw that government bonds can lose much value too.
??
?? Why does goodwill not count?
+ It cannot absorb losses in an emergency
- Because it is hard to calculate
= It is worth something only as long as things go well.
??`,
      traps: R`Buffers are untouchable :: They are there precisely for bad times. But the market punishes those who use them.
AT1 bonds are bonds :: They have the downside of shares and the upside of bonds.
More capital means fewer loans :: A bank does not *spend* capital; it finances loans with it.`,
      try: R`Equity 80, goodwill 12, tax assets 6, RWA 900, total exposure 2,400, AT1 9. (a) CET1 ratio? (b) Leverage ratio? (c) How much loss until the minimum of 4.5%?
++ Solution
1. $62/900=6.9\%$.
2. $71/2{,}400=2.96\%$: **too little!** The simple ruler binds.
3. $62-40.5=21.5$.
++`,
      sum: R`1. Real capital is what is left after deducting goodwill and tax assets.
2. Above the minimum of 4.5% lies a buffer that may be used at the price of lower distributions.
3. The leverage ratio does without weights and catches what models consider harmless.
4. Bondholders of large banks are to pay for a rescue instead of taxpayers.
5. The crisis showed that capital must be better, larger and complemented by liquidity.`,
      viz: { b3Vest: root => (() => Z.tub(root, { title: 'How much floats, and how much lies above the line?', note: 'Capital in % of risk-weighted assets of 500.', sliders: [['g', 'Made of paper: goodwill', 0, 20, 1, 6, f(0)], ['d', 'Only good in dry weather: tax assets', 0, 10, 1, 4, f(0)], ['l', 'Loss in the storm', 0, 25, 1, 0, f(0)]],
        level: v => (45 - v.g - v.d - v.l) / 5 / 10, marks: [[.45, '4.5%: minimum'], [.7, '7.0%: with buffer']], low: .45, outflow: v => [`loss ${f(0)(v.l)}`, v.l / 25],
        out: v => { const c = 45 - v.g - v.d - v.l, r = c / 5; return `<span>Real capital ${f(0)(c)}: <b>${f(1)(r)}%</b>. ${r < 4.5 ? '<b>Below the minimum.</b>' : r < 5.125 ? 'In the lowest quarter of the buffer: no dividend, no bonus.' : r < 7 ? 'Alive, but inside the buffer: payouts are restricted.' : 'Everything all right.'}</span>`; } }))(), rgBuf: root => G(root, 'How much may be paid out?', 'Share of the profit that may be distributed', { x: [4, 9, 'CET1 ratio, %'], y: [0, 110, 'Per cent of profit'], vline: 5 }, [
        ['Conservation buffer', r => r < 5.125 ? 0 : r < 5.75 ? 20 : r < 6.375 ? 40 : r < 7 ? 60 : 100, 'Steps', 'Below 4.5% the supervisor intervenes. Up to 7% the brake is released step by step.'],
        ['With a countercyclical buffer of 1%', r => r < 5.375 ? 0 : r < 6.25 ? 20 : r < 7.125 ? 40 : r < 8 ? 60 : 100, 'In a boom', 'The staircase becomes longer. The same bank with 7.5% may now distribute only 60%. If the crisis comes, the authority cancels the buffer, and all at once there is room.']]) }
    },
    liqreg: {
      before: R`- What liquidity risk is: [liquidity risk](@lq:liqrisk) (helpful, not necessary).`,
      ask: R`A bank has plenty of capital, good loans, and **30** in cash and government bonds. Then a rumour goes round. In the next thirty days **65** could be withdrawn, and only **20** will come in. **Will it survive? And what can it do today so that the answer is yes?**`,
      sym: R`LCR | Liquidity coverage ratio | Liquid assets divided by net outflows of thirty days.
NSFR | Net stable funding ratio | Reliable funding divided by the funding that the assets need.`,
      like: R`**The lunchtime rush.** A small restaurant is worth a lot, has a good chef and full shelves. At noon 65 guests want to eat *within an hour*. 20 meals are already being delivered, 30 are ready in the kitchen. The rest is frozen. **The frozen goods are valuable. They are only not lunch.** A bank with good thirty-year loans is a kitchen full of frozen goods.

Try the two ways of saving lunch:

<viz lqRush>`,
      steps: R`### Step 1. Who will run?
Not all depositors are the same.
| Money from | Amount | Leaves in 30 days | |
|---|---|---|---|
| Families (insured, long relationship) | 200 | 5% | 10 |
| Families, large sums, online | 100 | 10% | 10 |
| Other banks | 40 | **100%** | 40 |
| Unused credit lines of companies | 50 | 10% | 5 |
| **Outflow** | | | **65** |

Professionals leave first and completely, for it is their job.

### Step 2. The calculation
%% LCR
65-20=45 || Net outflow. (Of the inflows at most 75% of the outflows may be counted: nobody should rely on them alone.)
\frac{30}{45}=67\% || **Too little.** At least 100% are required.
%%

### Step 3. What helps?
%% Two attempts
\frac{30+5}{45}=78\% || Swap 5 of loans for government bonds. Expensive, and too little.
\frac{30}{25}=120\% || **Extend 20 of the bank money beyond 30 days**: outflow 45 instead of 65.
%%
The second is cheaper. Liquidity is a question of *who* you borrow from and for how long.

### Step 4. What counts as liquid?
| Level | Example | Counts with | Limit |
|---|---|---|---|
| 1 | cash, central bank money, best government bonds | 100% | none |
| 2A | covered bonds, very good company bonds | 85% | level 2 at most 40% |
| 2B | BBB bonds, large shares | 50% | at most 15% |

And it must not be pledged. In a crisis everybody sells the same thing, therefore these deductions.

<viz rgLcr>

### Step 5. The second question: a year
Does the *financing* fit the *assets*? Each liability gets a mark for reliability, each asset one for how difficult it is to turn into money.
%% NSFR
20+20+0.95\cdot200+0.9\cdot100+0\cdot40=320 || Available: equity, long bonds, families, banks (nothing).
0.05\cdot20+0.65\cdot250+0.85\cdot100=248.5 || Required: government bonds, mortgages, company loans. Cash needs nothing.
\frac{320}{248.5}=129\% || All right.
%%
If 200 from families were replaced by money from other banks: $130/248.5=52\%$. The *same* loans, and a time bomb. This was Northern Rock in 2007.

### Step 6. What is not contained in it
At Silicon Valley Bank customers wanted to withdraw **25% in a single day** and announced 60% for the next, by telephone app. The table says 5 to 10% *a month*. The rates are averages from calmer times. And: does a bank dare to *use* its reserve if everyone sees that the ratio then falls below 100? So far, hardly.`,
      map: R`| At lunchtime | LCR | Our number |
|---|---|---|
| Meals ready | liquid assets | 30 |
| Guests at the door | outflow | 65 |
| Meals being delivered | inflow, at most 75% counts | 20 |
| Still hungry | net outflow | 45 |
| Meals per hungry guest | $LCR$ | $\frac{30}{45}=67\%$ |
| Regulars and travellers | families 5%, banks 100% | who you borrow from decides |

**Reservations.** Regulars come every Tuesday and wait patiently if it takes a little longer. A coach party comes only once, wants everything at once, and is gone. The landlord who only counts chairs sees no difference. *Net stable funding* asks: how many of your chairs are occupied by regulars?

> Where the picture stops being true: guests who see that others are waiting go somewhere else. Depositors who see a queue *join it*.`,
      check: R`?? Which funding lowers the LCR least?
- 100 from money market funds, one month
+ 100 of insured savings
= 5 instead of 100 of outflow.
??
?? A bank finances mortgages with three-month paper. Which ratio notices it?
- LCR, always
+ NSFR
= The LCR looks at only 30 days. If the paper is due in 40, it sees nothing.
??
?? Rates rise and the government bonds in the reserve lose 15%. What happens?
+ The LCR falls, since market values count
- Nothing, they are level 1
= And whoever has to sell them realises the loss: SVB again.
??`,
      traps: R`A solvent bank cannot run out of money :: This is precisely how most die.
Liquid assets are idle :: They earn a little less and buy time. In a crisis time is everything.
Ratios above 100% mean safety :: Above 100% of an *assumed* storm.`,
      try: R`Liquid assets 48; stable deposits 300 (5%), less stable 150 (10%), banks 30, lines 100 (10%); inflows 25. (a) Outflow? (b) LCR? (c) Banks extended for 15?
++ Solution
1. $15+15+30+10=70$.
2. $48/45=107\%$.
3. $48/30=160\%$.
++`,
      sum: R`1. Capital absorbs losses, liquidity absorbs withdrawals.
2. The LCR asks whether liquid assets last through thirty bad days.
3. Different depositors run at different speeds, and professionals run first.
4. The NSFR asks whether long-term assets are financed for the long term.
5. The assumed rates come from calmer times, and today a run can take hours.`,
      viz: { lqRush: root => (() => { const X = v => { const o = 25 + 40 - v.b, i = Math.min(20, .75 * o), a = 30 + v.s; return [a, o - i, a / (o - i) * 100]; }; Z.bars(root, { title: 'Is there enough for thirty days?', note: 'Families and companies withdraw 25, other banks 40. 20 come in.', max: 60, sliders: [['s', 'Thawed: loans exchanged for government bonds', 0, 25, 1, 0, f(0)], ['b', 'Bank money extended beyond 30 days', 0, 40, 1, 0, f(0)]],
        rows: v => { const x = X(v); return [['Ready to serve', x[0], f(0)(x[0]), C.ok], ['Still hungry (net outflow)', x[1], f(1)(x[1]), C.bad]]; },
        out: v => { const x = X(v); return `<span>LCR = <b style="color:${x[2] < 100 ? C.bad : C.ok}">${f(0)(x[2])}%</b>. ${x[2] < 100 ? 'Not everybody gets lunch.' : 'Enough for all.'} ${v.b >= 15 && v.s === 0 ? 'The cheaper way: persuading guests to come tomorrow.' : ''}</span>`; } }); })(), rgLcr: root => G(root, 'How fast does the reserve melt?', 'Reserve of 30, deposits of 340', { x: [0, 30, 'Days'], y: [0, 32, 'Reserve left'] }, [
        ['As assumed (45 net in 30 days)', d => Math.max(0, 30 - 1.5 * d), 'The storm of the rule', 'Empty after 20 days. That is why 67% are not enough.'],
        ['After the extension (25 net)', d => Math.max(0, 30 - 25 / 30 * d), 'With longer bank money', 'After 30 days there are still 5.'],
        ['A run like in 2023 (25% of deposits a day)', d => Math.max(0, 30 - 85 * d), 'The smartphone', 'Empty before lunch. No reserve helps against this, only trust and the central bank.']]) }
    },
    reforms: {
      before: R`- Models and standard weights: [Basel II](@reg:basel2).`,
      ask: R`Regulators send the **same** imaginary portfolio to 32 large banks. Some calculate a capital ratio of **8%**, others **12%**. **What use is a ratio that says more about the calculator than about the bank? And how do you repair this without going back to four boxes?**`,
      sym: R`RWA_{\text{models}} | RWA with own models | Risk-weighted assets as the bank's models calculate them.
RWA_{\text{standard}} | RWA with standard weights | Risk-weighted assets as if the bank used only the prescribed weights.`,
      like: R`**Weighing yourself on your own scales.** 32 people of identical build are asked for their weight. Some say 70 kilos, some 105. All of them have scales *at home that they adjusted themselves*. Nobody lies. But whoever pays by weight adjusts more carefully in one direction than in the other. The rule since then: you may go on using your own scales, **but nobody weighs less than 72.5% of what the public scales in the marketplace show**.

<viz rfScale>`,
      steps: R`### Step 1. The aim in one sentence
**Reduce differences that have no reason in the portfolio.** In three steps: a better standard, tighter models, and a floor between the two.

### Step 2. A standard that looks more closely
Mortgages used to weigh 35%, whatever the house. Now it depends on how much of the house belongs to the bank.
%% A loan of 210,000
\frac{210{,}000}{300{,}000}=70\%\;\Rightarrow\;30\% || Loan-to-value 70%: weight 30%.
\frac{210{,}000}{221{,}000}=95\%\;\Rightarrow\;50\% || The same loan on a cheaper house: weight 50%.
%%
Companies: 20% (AAA) to 150%. Weights now point in the same direction as the risk.

### Step 3. Fences for the models
- Where there is little data (large companies, banks), LGD may no longer be estimated by the bank. For shares there are no own models at all.
- **Input floors**: PD at least 0.05%, LGD of unsecured loans to companies at least 25%. Nobody may claim that something never fails.

### Step 4. The floor
%% The larger one counts
RWA=\max\left(RWA_{\text{models}},\;72.5\%\cdot RWA_{\text{standard}}\right) || For the whole bank.
300\quad\text{against}\quad0.725\cdot480=348 || The bank's models say 300. **348 count.**
\frac{42}{300}=14.0\%\;\to\;\frac{42}{348}=12.1\% || With CET1 of 42. Nothing in the business has changed.
%%

<viz rgFloor>

### Step 5. What does this change in daily life?
The *next* loan decides, not the average. As long as the floor binds, it costs 72.5% of its **standard** weight, whatever the model says.
%% A first-class company without a rating
25\%\;\to\;0.725\cdot65\%=47\% || Almost twice as dear in terms of capital.
%%
Credit card loans, on the other hand, become relatively cheap. So banks will change *whom they lend to*. Which reminds us of [Basel I](@reg:basel1): every rule moves business.

### Step 6. For and against
| For | Against |
|---|---|
| ratios can be compared | good models are rewarded less |
| nobody can calculate the risk away | really safe loans become too dear and move to funds |
| trust | each country introduces it at a different time and with different exceptions |

The last point is ironic: the reform was meant to end differences.

### Step 7. The deeper question
**Precise or robust?** A model with a thousand parameters can be right in more cases and can be bent in more ways. A coarse rule is often wrong, but wrong for everyone in the same way. Basel has moved from coarse (1988) to precise (2004) and has been looking for the middle since then.`,
      map: R`| When weighing | Final Basel III | Our number |
|---|---|---|
| Own scales | internal model | 300 |
| Public scales | standardised approach | 480 |
| "Nobody weighs less than …" | output floor | $0.725\cdot480=348$ |
| Clothes weigh at least half a kilo | input floors | $PD$ at least 0.05% |
| What is reported | ratio | $\frac{42}{348}=12.1\%$ instead of 14.0% |

**The down payment.** Two people borrow the same amount for a house. One has paid a third himself, the other 5%. When things get difficult, who fights for the house, and who posts the key through the letter box? The new weights look at just this.

> Where the picture stops being true: body weight is a fact. "Risk" is not, and the public scales are wrong too. Only they are wrong *equally for everybody*.`,
      check: R`?? Models 400, standard 520. Does the floor bind?
- Yes
+ No
= 0.725 · 520 = 377 < 400. The models are not far below the standard.
??
?? The floor binds. The bank improves its models and saves 20 of RWA. What does it gain?
+ Nothing
- 20
= That is the criticism: the incentive to measure better disappears.
??
?? Why a floor for the PD, too?
+ With no default in ten years an estimate of zero would be tempting, and wrong
- To help rating agencies
= No event in ten years does not mean that there cannot be one.
??`,
      traps: R`The floor makes models superfluous :: They remain important for prices, limits and for banks above the floor.
12% is worse than 14% :: Here it is the same bank, measured with another ruler.
Regulation can be neutral :: Each weight is also a decision about who receives a loan at which price.`,
      try: R`Models 260, standard 420, CET1 36. (a) Floor? (b) Ratio before and after? (c) How much CET1 for the old ratio?
++ Solution
1. 304.5.
2. 13.8% and 11.8%.
3. $13.85\%\cdot304.5=42.2$: 6.2 more.
++`,
      sum: R`1. The same portfolio led to very different ratios, and nobody could compare banks any more.
2. The standard method now distinguishes more finely, for example by loan-to-value.
3. Models are restricted where data are scarce, and inputs have lower limits.
4. The output floor demands at least 72.5% of the standard weights.
5. As long as it binds, the standard weight determines the price of the next loan.`,
      viz: { rfScale: root => Z.bars(root, { title: 'Which of the scales counts?', note: 'Risk-weighted assets. The bank has 42 of capital.', max: 620, sliders: [['m', 'Your own scales (model)', 150, 600, 10, 300, f(0)], ['s', 'Public scales (standard)', 200, 600, 10, 480, f(0)], ['f', 'Floor', 0, 100, .5, 72.5, v => f(1)(v) + '%']],
        rows: v => { const u = v.s * v.f / 100, r = Math.max(u, v.m); return [['Own scales', v.m, f(0)(v.m), C.water], ['Floor from the public scales', u, f(0)(u), C.hot], ['This counts', r, f(0)(r), C.ok]]; },
        out: v => { const u = v.s * v.f / 100, r = Math.max(u, v.m); return `<span>Capital ratio: <b>${f(1)(4200 / r)}%</b>${r > v.m ? `, instead of the ${f(1)(4200 / v.m)}% that the bank would have reported` : ': the floor does not bite'}.</span>`; } }), rgFloor: root => G(root, 'When does the floor bind?', 'Standard RWA 480, CET1 42', { x: [200, 480, 'RWA according to the bank’s models'], y: [0, 22, 'CET1 ratio, %'], vline: 348 }, [
        ['Without a floor', x => 4200 / x, 'Before', 'The lower the models calculate, the more beautiful the ratio. With 200 it would be 21%.'],
        ['With the floor of 72.5%', x => 4200 / Math.max(x, 348), 'Now', 'To the left of 348 nothing is gained any more: 12.1% at most. To the right models still count.']]) }
    },
    sma: {
      before: R`- What operational risk is: [operational risk](@orisk:oprisk) (helpful).`,
      ask: R`How much capital does a bank need against **wrong transfers, fraud and lawsuits**? Two banks of the same size: one has lost **28 million** a year over the last ten years, the other **56**. **Should they need the same?** And how large is the bill?`,
      sym: R`BI | Business indicator | Size of the business, from the profit and loss account.
BIC | Business indicator component | Capital that corresponds to the size.
LC | Loss component | 15 times the average annual loss of ten years.
ILM | Internal loss multiplier | Correction for the bank's own history.
ORC | Operational risk capital | The result.
\ln | Natural logarithm | Slows down growth for large values.
e | Euler's number | About 2.718.`,
      like: R`**Car insurance with a no-claims bonus.** The premium has two parts. The larger the car and the more it is driven, the higher the basic amount: *size*. And then: how often have you had a crash? Whoever has had many accidents pays a surcharge, whoever has had none gets a discount. But not in proportion: twice the accidents do not double the premium. **The past counts, but with the brakes on.**

<viz smCar>`,
      steps: R`### Step 1. Two simple thoughts
1. *Larger* banks make more mistakes. 2. Whoever has made *many* mistakes will probably go on making them.
%% The rule
ORC=BIC\cdot ILM || Size times history.
%%

### Step 2. How large?
Profit does not count, *activity* does. Interest + services + trading, averaged over three years. A trading **loss** of 200 counts exactly like a gain of 200, for both show that much was traded. Our bank: 3,000 million.
%% Like an income tax
12\%\cdot1{,}000=120 || The first billion.
15\%\cdot2{,}000=300 || From 1 to 30 billion.
BIC=420 || Above 30 billion it would be 18%. Large banks pay disproportionately.
%%

### Step 3. How careful?
%% Loss component
LC=15\cdot28=420 || Average annual loss times 15: about as much as an extreme year.
\frac{LC}{BIC}=1 || Exactly average.
%%
%% The multiplier
ILM=\ln\left(e-1+\left(\frac{LC}{BIC}\right)^{0.8}\right) || Looks strange, but does something simple.
\ln(e-1+1)=\ln e=1 || **Average bank: factor 1.** Capital 420.
56\text{ a year}:\;\ln(1.718+2^{0.8})=1.24 || Twice the losses: 521.
0:\;\ln(1.718)=0.54 || No loss at all: 227.
%%

<viz rgSma>

Twice the losses do *not* cost twice the capital but 24% more. The logarithm is a brake: a single catastrophe should not ruin the bank a second time.

### Step 4. What is that worth in practice?
Between 56 and 28 million of losses lie 101 million of capital. At 10% cost of capital, 10 million a year. In addition to the 28 million of losses saved. **So good controls earn money.** This was the purpose.

### Step 5. Why not a model?
Until 2023 banks were allowed to calculate it themselves (AMA). The results of similar banks differed by a factor of **three**. The reason: capital depends on the very largest losses, and nobody has enough of them to estimate their frequency. Here the Committee gave up models completely.

### Step 6. What counts as a loss?
Ten years, every event from 20,000 euros. The *gross* amount. With three dates: happened, discovered, booked. 200 customers charged wrongly by the same error: **one** event.

### Step 7. Criticism
A large fine burdens capital for ten years, although the culprits are long gone. The future does not appear. And many countries set ILM = 1 for everyone, so that the careful bank gets nothing for its care. Then only the size remains, as in the beginning.`,
      map: R`| With the car | Operational risk capital | Our number |
|---|---|---|
| Size of the car, distance driven | $BIC$ | 420 |
| Damage in ten years | $LC$ | $15\cdot28=420$ |
| Surcharge or discount | $ILM$ | 1, for twice the damage 1.24 |
| Premium | $ORC=BIC\cdot ILM$ | 420, or 521 |

**The large kitchen breaks more plates.** Per plate no more than a small one, but there is also more confusion, more shifts, more doors through which somebody can come. That is why the rate rises in steps, as with income tax: 12% on the first billion, 15% on the next, 18% above that.

> Where the picture stops being true: a bad driver has many small accidents. A bank can go ten years without a dent and then lose five billion in one go. The past knows nothing about that.`,
      check: R`?? The trading result is −300. How does it count?
- Not at all
+ With +300
= The absolute value. It measures activity.
??
?? A bank reduces its losses from average to zero. What does it save?
- 100% of the capital
+ 46%
= The factor falls only to 0.54. For even without past losses something can happen tomorrow.
??
?? Why does the rate rise from 12 to 18%?
+ Because large banks lose disproportionately
- To punish large banks
= Complexity grows faster than size.
??`,
      traps: R`Operational risk is small change :: Fines after 2008 cost the largest banks several hundred billion.
A bank with a loss is less risky, since its income is lower :: In the old method it was. That is why absolute values are used now.
No losses in the database means no risk :: Perhaps nobody reports them.`,
      try: R`BI 5,000 million, average annual loss 90. (a) BIC? (b) LC? (c) ILM? (d) ORC?
++ Solution
1. $120+600=720$.
2. 1,350.
3. $(1{,}350/720)^{0.8}=1.654$; $\ln(3.372)=1.215$.
4. 875 million.
++`,
      sum: R`1. Capital for operational risk is size times history.
2. Size is measured by activity, and a loss in trading counts as much as a gain.
3. The rates rise like an income tax.
4. The multiplier is 1 for average losses, 0.54 without any, and rises slowly above that.
5. Models were abandoned here, because extreme losses are too rare to be estimated.`,
      viz: { smCar: root => (() => { const B = b => 120 * Math.min(b, 1) + 150 * Math.max(0, Math.min(b, 30) - 1) + 180 * Math.max(0, b - 30), X = v => { const bic = B(v.b), lc = 15 * v.l, i = Math.log(Math.E - 1 + (lc / bic) ** .8); return [bic, i, bic * i]; }; Z.bars(root, { title: 'Premium of a bank', note: 'Millions. Average annual loss over ten years.', max: 1200, sliders: [['b', 'Size of the business, billion', .5, 5, .1, 3, f(1)], ['l', 'Damage a year', 0, 140, 1, 28, f(0)]],
        rows: v => { const x = X(v); return [['Basic amount: size', x[0], f(0)(x[0]), C.water], ['With surcharge or discount', x[2], f(0)(x[2]), x[1] > 1.005 ? C.bad : C.ok]]; },
        out: v => { const x = X(v); return `<span>Factor <b>${f(2)(x[1])}</b>. ${v.l === 0 ? 'Even whoever has never crashed pays more than half.' : x[1] > 1.2 ? 'Many accidents, but the logarithm is on the brake.' : ''}</span>`; } }); })(), rgSma: root => G(root, 'What do losses cost?', 'Bank with a business indicator of 3 billion', { x: [0, 140, 'Average annual loss, millions'], y: [0, 750, 'Capital, millions'], vline: 28 }, [
        ['With history', l => 420 * Math.log(Math.E - 1 + (15 * l / 420) ** .8), 'The rule', 'From 227 without losses, through 420 on average, up to 704 at 140 a year. Steep at first, then flatter.'],
        ['ILM = 1 (many countries)', () => 420, 'Without history', 'The careful and the careless one pay the same.']]) }
    },
    raroc: {
      before: R`- Expected and unexpected loss: [credit risk basics](@credit:basics).
- Cost of capital: [cost of capital](@corp:costcap).`,
      ask: R`Two departments each earn **14 million** before tax. One grants mortgages, the other loans to start-ups. **Who gets the larger bonus?** One of the two *destroys* value, although it makes a profit.`,
      sym: R`EL | Expected loss | Average credit loss per year.
EC | Economic capital | Amount held against unexpected losses.
\beta_E | Beta | How strongly the business fluctuates with the market.
R_M | Return of the market | Per year.
R_F | Riskless rate | Per year.`,
      like: R`**Two waiters with the same takings.** In the evening both put 14 on the table. One worked in the garden café. The other juggled burning torches among the curtains. *The takings are the same. The insurance for the building is not.* If you give both the same bonus, tomorrow everyone will be juggling torches.

<viz raTorch>`,
      steps: R`### Step 1. What does it endanger?
| (millions) | Mortgages | Start-ups |
|---|---|---|
| Income after funding | 26 | 50 |
| Costs | −12 | −15 |
| Expected losses | −2 | **−26** |
| Interest on the capital (4%) | +2 | +5 |
| **Profit before tax** | **14** | **14** |
| **Capital at risk** | **50** | **125** |

Expected losses are a *cost*, like flour for a baker. The capital is not in the loan. It is put aside for the *surprise* and earns interest there.

### Step 2. Divide
%% RAROC, after 25% tax
\frac{14\cdot0.75}{50}=21\% || Mortgages.
\frac{14\cdot0.75}{125}=8.4\% || Start-ups.
%%
The same profit, two and a half times the danger.

### Step 3. Compare with the hurdle
Shareholders demand 10%.
%% Economic profit
10.5-10\%\cdot50=+5.5 || Mortgages create value.
10.5-10\%\cdot125=-2.0 || **Start-ups destroy value**, although the accounts show a profit.
%%

<viz rgRaroc>

So does one close them? Not necessarily. Perhaps they bring customers who later take out mortgages. But then this should be *stated*, with a number.

### Step 4. Who gets the benefit of diversification?
Both together need not 175 but only 150. To whom do the 25 belong?
| Question | Calculation |
|---|---|
| Is the head of the department good? | **on their own**: 50 and 125. They cannot influence the others. |
| Should we close a department? | **what is saved**: 150 − 125 = 25 for mortgages, 150 − 50 = 100 for start-ups. |
| What should the loan cost? | **divided** so that it adds up to 150. |

One number for all three questions leads to wrong answers.

### Step 5. A trap
A business that fluctuates strongly with the market *has to* earn more. One hurdle for all is therefore too low for it.
%% Corrected for market risk
\text{RAROC}-\beta_E\,(R_M-R_F) || Must be higher than the riskless rate of 4%.
21-0.8\cdot5=17\%,\qquad8.4-1.8\cdot5=-0.6\% || Now the gap is even clearer.
%%

### Step 6. Three decisions in the background
**Horizon**: usually one year. **Confidence**: 99.9%? The higher, the dearer businesses with rare disasters become, and the *order* can change. **PD**: this year's (for prices) or the average over the cycle (for strategy).

### Step 7. What happens when bonuses depend on it?
People optimise the *measure*: risks move to where they are not measured, horizons become shorter. So: first inform, then allocate capital, and only then pay by it.`,
      map: R`| In the café | RAROC | Our number |
|---|---|---|
| Takings | profit before tax | 14 and 14 |
| Broken glasses, every evening | expected losses: a cost | 2 and 26 |
| Building that could burn down | capital at risk | 50 and 125 |
| Takings per danger | $RAROC$ | 21% and 8.4% |
| Rent for the danger | hurdle rate | 10% |
| What the owner really has from it | economic profit | +5.5 and −2.0 |

**The shared umbrella.** Two people going the same way need one umbrella, not two. To whom does the saved one belong? Whoever asks "should I take the second person along?" should charge them only for the *additional* wetness. Whoever asks "who walks well?" should measure each one alone.

> Where the picture stops being true: one can see torches. That a loan is burning you often see only three years later, when the bonus has been spent.`,
      check: R`?? A new loan brings a profit of 1.2 after tax and needs 15 of capital. Hurdle 10%. Accept?
- Yes, it makes a profit
+ No: 8%, and it costs 0.3 of value
= 1.2 − 1.5.
??
?? Expected losses rise from 2 to 4 (mortgages). New RAROC?
+ 18%
- 21%
= 12 · 0.75/50.
??
?? A department raises its RAROC by cutting all business except the best. Good?
+ Not necessarily: value is measured in amounts, not in percentages
- Yes
= 21% on 50 is more than 40% on 5. As with [NPV and IRR](@corp:capex).
??`,
      traps: R`Profit is value :: Only what exceeds the cost of the capital put at risk.
Economic capital is money spent :: It is set aside and earns interest.
RAROC is objective :: It contains the assumptions about correlation, horizon and tail. Ask what happens if they are changed.`,
      try: R`Income 40, costs 14, expected loss 8, capital 90 (4% interest), tax 25%, hurdle 11%. (a) RAROC? (b) Economic profit?
++ Solution
1. $(40-14-8+3.6)\cdot0.75/90=16.2/90=18\%$.
2. $16.2-9.9=+6.3$.
++`,
      sum: R`1. RAROC divides the profit after expected losses by the capital put at risk.
2. Expected losses are costs, and capital is only for the surprise.
3. Value is created only above the cost of capital, so a profit can destroy value.
4. Capital is allocated differently depending on whether one judges people, closes units or sets prices.
5. Businesses with a high beta need a higher hurdle.`,
      viz: { raTorch: root => (() => { const X = v => { const n = v.g * .75; return [n / v.c * 100, n - .1 * v.c]; }; Z.bars(root, { title: 'What remains after the danger has been paid for?', note: 'Mortgages: profit 14, capital at risk 50. The other department can be adjusted. Tax 25%, shareholders want 10%.', signed: true, max: 26, sliders: [['g', 'Profit of the torch jugglers', 0, 35, 1, 14, f(0)], ['c', 'Capital they endanger', 20, 250, 5, 125, f(0)]],
        rows: v => { const x = X(v); return [['Garden café: RAROC', 21, '21%', C.water], ['Torches: RAROC', x[0], f(1)(x[0]) + '%', x[0] < 10 ? C.bad : C.ok], ['Garden café: value created', 5.5, '+5.5', C.water], ['Torches: value created', x[1], sg(1)(x[1]), x[1] < 0 ? C.bad : C.ok]]; },
        out: v => `<span>${X(v)[1] < 0 ? `A profit in the books, a loss for the owners. They would have to earn ${f(1)(.1 * v.c / .75)} at least.` : 'The danger is paid for.'}</span>` }); })(), rgRaroc: root => W(root, 'The same profit, a different value', 'Millions after tax', [
        ['Mortgages: profit', '14 before tax.', 'Profit', '10.5', 84],
        ['Mortgages: price of the capital', '10% on 50.', 'Cost of capital', '−5.0', 40],
        ['Mortgages: value', 'This is what shareholders gain.', 'Value created', '+5.5', 44],
        ['Start-ups: price of the capital', 'The same profit of 10.5, but 10% on 125.', 'Cost of capital', '−12.5', 100],
        ['Start-ups: value', 'With this money shareholders could have earned more elsewhere.', 'Value created', '−2.0', 16]]) }
    },
    capplan: {
      before: R`- CET1 and buffers: [Basel III](@reg:basel3).
- Scenarios: [stress tests](@mr:stress).`,
      ask: R`Spring **2009**: nobody trusts any bank. Then the supervisors announce: "The ten weakest lack **75 billion**." One would expect panic. Instead the markets calm down. **Why does bad news help? And how do you calculate whether a bank survives a recession that has not taken place?**`,
      like: R`**The hospital fire drill.** An announcement is made: "If there were a fire on the third floor, ten beds would not get out in time." Does anyone run away? No, they breathe a sigh of relief. Until then *every* bed could have been one of them. Now there are ten, and one knows what to do. **A number, even a bad one, is a handle. Fear has none.**

Let the storm blow for three years:

<viz cpStorm>`,
      steps: R`### Step 1. A number is better than a fear
Before, *every* bank could be the next one. Afterwards one knew which, and how much. **Uncertainty was worse than the truth.** Since then the stress test has been the core of capital planning.

### Step 2. The question
Not "are we sound today?" but: *if this happens, will we still have enough afterwards to go on lending?*

### Step 3. Three years of storm
CET1 50, RWA 500: 10%. Scenario: unemployment +5 points, house prices −30%, shares −50%.
| | Year 1 | Year 2 | Year 3 |
|---|---|---|---|
| Income before losses | +8 | +7 | +8 |
| Losses on loans and trading | −18 | −11 | −5 |
| Tax (20%) | +2 | +0.8 | −0.6 |
| **CET1** | **42.0** | **38.8** | **41.2** |
| RWA | 530 | 520 | 510 |
| **Ratio** | **7.9%** | **7.5%** | **8.1%** |

%% The lowest point
\frac{38.8}{520}=7.5\% || In year two. 10 − 7.5 = **2.5 points** of loss.
%%

Notice the denominator: RWA *rises* in year 1, although fewer loans are granted, because ratings fall. **Numerator down, denominator up.**

<viz rgStress>

### Step 4. What follows from it?
%% The requirement of tomorrow
4.5\%+2.5\%=7.0\% || Minimum plus one's own loss in the test (**stress capital buffer**).
10\%-7.0\%=3.0\% || Room: 15 million. So much may be paid out or lent.
%%
Whoever takes more risk loses more in the test and needs a larger buffer.

### Step 5. How does a scenario become a loss?
Unemployment → PD of each segment → PD × LGD × EAD, quarter by quarter. Trading: one shock on one day, plus the default of the largest partner. The most frequent mistake is not in the losses but in the **income**: "it has always been good". In a recession volume and margins fall, and funding becomes dearer.

### Step 6. The plan
Written down beforehand: *when* do we do *what*?
1. Below 9%: stop buybacks. 2. Below 8%: cut dividends. 3. Below 7.5%: issue shares or sell units.
And beware of measures that *everyone* would take at the same time. Whoever plans to sell a subsidiary in the crisis will find that nobody is buying.

### Step 7. How do you recognise a poor plan?
- The scenario misses the bank's own weak point (a property bank tests oil prices).
- Averages instead of ranges.
- The board "takes note" of the result, without a question.
- And if everyone knows the test exactly, banks optimise for the test and become similar to one another. Then the next crisis comes from elsewhere.`,
      map: R`| Fire drill | Stress test | Our number |
|---|---|---|
| Imaginary fire | scenario | unemployment +5 points |
| People who do not get out | loss of capital | 10% → 7.5% |
| Most crowded moment on the stairs | lowest point | $\frac{38.8}{520}=7.5\%$ |
| Extra staircase built today | stress capital buffer | 2.5 points |

**The raincoat after the rain.** A person measures how wet they are after coming home. That is an ordinary balance sheet. The stress test asks *before leaving*: "if it pours at three o'clock, where will I be then?" It pays to ask when the sky is blue.

> Where the picture stops being true: a fire drill practises the fire of the past. The next one has never yet been on any list. In March 2023 it was not unemployment but rising interest rates.`,
      check: R`?? Bank A falls from 14 to 9%, bank B from 11 to 9.5%. Who needs the larger buffer?
+ A: it loses 5 points
- B: it has less
= What counts is the fall, that is, the risk of the business.
??
?? What is missing in a test that contains only losses?
+ Income and the development of RWA
- Nothing
= The ratio has a numerator and a denominator, and both move.
??
?? Why is the result published?
- To embarrass banks
+ To end uncertainty and to create discipline
= That was the surprise of 2009.
??`,
      traps: R`The scenario is a forecast :: It is a question: "and what if?".
Passed means safe :: It means: survived *this* storm. The Silicon Valley Bank was not even tested for rising rates.
Capital can be raised when it is needed :: Precisely then nobody wants to buy the shares, or only at a price that ruins the owners.`,
      try: R`CET1 60, RWA 550. Year 1: income 9, losses 24, tax 20%, RWA 580. Year 2: 8, 13, RWA 570. (a) Start? (b) Ratios? (c) Own buffer?
++ Solution
1. 10.9%.
2. $60-12=48$: 8.3%; $48-4=44$: 7.7%.
3. $10.9-7.7=3.2$ points.
++`,
      sum: R`1. A number, even a bad one, calms more than uncertainty.
2. A stress test follows income, losses, capital and risk-weighted assets over several years.
3. The lowest point counts, and in a crisis capital falls while risk weights rise.
4. The bank's own fall in the test becomes its buffer for the future.
5. A good plan names measures and triggers in advance and does not rely on what all others would do too.`,
      viz: { cpStorm: root => (() => { const I = [8, 7, 8], Lo = [18, 11, 5], Rw = [530, 520, 510], run = v => { let c = v.c; const o = [100 * c / 500]; I.forEach((x, i) => { const p = x - Lo[i] * v.s / 100; c += p * .8; o.push(100 * c / (500 + (Rw[i] - 500) * v.s / 100)); }); return o; };
      Z.base(root, { title: 'Three years of storm', note: 'Capital in % of risk-weighted assets of 500.', sliders: [['s', 'Strength of the storm', 0, 200, 5, 100, v => f(0)(v) + '%'], ['c', 'Capital before the storm', 30, 65, 1, 50, f(0)]],
        draw(v, W) { const R = run(v), h = 236, X = i => 40 + (W - 80) * i / 3, y = z => 196 - 176 * Math.max(0, z) / 15, low = Math.min(...R), k = R.indexOf(low); let q = Z.L(X(0) - 20, y(4.5), X(3) + 20, y(4.5), C.bad, 1.5, '6 5') + Z.T(X(3) + 20, y(4.5) + 16, 'minimum 4.5%', { a: 'end', c: C.bad, s: 12 }) + Z.L(X(0) - 20, y(0), X(3) + 20, y(0), C.soft, 1.5);
          R.forEach((z, i) => { if (i) q += Z.L(X(i - 1), y(R[i - 1]), X(i), y(z), C.water, 3); }); R.forEach((z, i) => { q += `<circle cx="${X(i)}" cy="${y(z)}" r="${i === k ? 7 : 5}" fill="${z < 4.5 ? C.bad : i === k ? C.hot : C.water}"/>` + Z.T(X(i), y(z) - 13, f(1)(z) + '%', { b: 1 }) + Z.T(X(i), 218, i ? 'year ' + i : 'today', { c: C.soft }); });
          return { svg: q, h, out: `<span>Lowest point: <b>${f(1)(low)}%</b>, lost on the way: ${f(1)(R[0] - low)} points. ${low < 4.5 ? '<b>Beds are left in the fire.</b> Capital is needed today, not in year two.' : 'The bank goes on lending.'}</span>` }; } }); })(), rgStress: root => { const seg = (v, t) => { const i = Math.min(v.length - 2, Math.floor(t)); return v[i] + (v[i + 1] - v[i]) * (t - i); }; G(root, 'The path through the storm', 'CET1 ratio, per cent', { x: [0, 3, 'Year'], y: [3, 11, 'Per cent'], zero: false }, [
        ['The bank', t => seg([10, 7.92, 7.46, 8.08], t), 'The path', 'Lowest point 7.5% in year two.'],
        ['If RWA had remained the same', t => seg([10, 8.4, 7.76, 8.24], t), 'Without falling ratings', 'A third of a point better. The denominator matters too.'],
        ['Without good income (−3 a year)', t => seg([10, 7.47, 6.54, 6.69], t), 'If the income was too optimistic', 'Now the bank is deep in the buffer. A small assumption in the first line, one whole point at the bottom.'],
        ['Minimum', () => 4.5, 'The minimum', 'Below this the supervisor takes over. The distance is what the test wants to show.']]); } }
    },
    ecagg: {
      before: R`- Correlation: [portfolio theory](@port:mpt).
- VaR and expected shortfall: [risk measures](@mr:measures).`,
      ask: R`Market risk **30**, credit risk **60**, operational risk **20**. **How much is that together?** 110? 92? 70? All three are correct, depending on one assumption that **nobody can check**. And how do you test a number that is supposed to be exceeded **once in 3,333 years**?`,
      sym: R`\rho | Correlation | How strongly two kinds of risk occur together.`,
      like: R`**Three children in the back seat.** One is noisy at 30, one at 60, one at 20. How loud is it altogether? If they all scream *at the same moment*: 110. If each of them screams whenever they like, and one is asleep while the other rages: 70. In reality one infects the other, somewhere in between. **What you need to know is not how loud each one is, but how much they infect one another.** And exactly that is something nobody has measured.

<viz egKids>`,
      steps: R`### Step 1. What is it for?
Regulatory capital comes from a formula for everybody. **Economic capital** is the bank's own answer: *how much do we need for what we actually do?* Prices, limits, bonuses and takeovers depend on it.

### Step 2. Make them comparable
Market risk: thousands of days of data. Credit risk: thirty years. Operational: a handful of catastrophes. First the same horizon (one year) and the same level (99.97%). Even this translation contains assumptions.

### Step 3. Add
%% One assumption, three results
\rho=1:\quad30+60+20=110 || Everything bad happens on the same day.
\rho=0.5:\quad\sqrt{30^2+60^2+20^2+2\cdot0.5\cdot3{,}600}=92 || 3,600 = 30·60 + 30·20 + 60·20.
\rho=0:\quad\sqrt{4{,}900}=70 || They have nothing to do with one another.
%%

<viz rgAgg>

40 units lie between them. And how large is the correlation between a computer failure and a recession? There are no data. So the result is above all an **assumption**, and an honest report shows the *range*.

### Step 4. Is 110 at least cautious?
Not even that. A Hungarian family has a mortgage in Swiss francs. The franc rises. Now they owe more (market risk) *and* can pay less (credit risk). Both **multiply**. If two departments calculate it separately, nobody sees the product.

### Step 5. To whom does it belong?
%% Contribution at 0.5
\frac{30^2+0.5\cdot(30\cdot60+30\cdot20)}{92}=23 || Market: 23 instead of 30.
55 || Credit (instead of 60).
14 || Operational (instead of 20). Together 92.
%%
The department whose risk is *different* from the others receives the largest discount.

### Step 6. Test the untestable
99.97% means: exceeded once in 3,333 years. No backtest can do that. So one collects weaker evidence:
| Test | What does it show? |
|---|---|
| **Use** | do managers really decide by it? If not, why trust it? |
| **Replication** | does someone else get the same result? |
| **Comparison** | with another model, another bank |
| **Lower levels** | 90% can be tested |
| **Sensitivity** | what if the correlation is 0.3 instead of 0.5? |

Together they show whether a model is *reasonable*, not whether it is *right*.

### Step 7. The best advice
> The board must understand the **limits** of the number before it uses the number.

A decimal place ("92.3") suggests a knowledge that does not exist.`,
      map: R`| In the car | Economic capital | Our number |
|---|---|---|
| Child | type of risk | 30, 60, 20 |
| Infection | correlation $\rho$ | 0 to 1 |
| All at once | simple sum | 110 |
| Independently | root of the squares | $\sqrt{4{,}900}=70$ |
| Half and half | $\rho=0.5$ | 92 |

**The candle and the curtain.** A candle: a small risk. A curtain: a small risk. "Together at most the sum", says the textbook. But the candle under the curtain is not the sum, it is a house on fire. The mortgage in Swiss francs was exactly this: the currency was the candle, the borrower the curtain.

> Where the picture stops being true: after a drive you know how loud it was. The once-in-3,333-years event cannot be checked by anyone alive. That is why you should never believe a single number here, only a range.`,
      check: R`?? A bank reports diversification benefits of 40% between credit and operational risk. You ask:
+ Where does the correlation come from?
- How can we get 50%?
= Low assumptions save capital. That makes them popular.
??
?? Which measure is better for distributing capital to departments?
- VaR
+ Expected shortfall
= It averages over the whole tail, so contributions do not jump with a single scenario.
??
?? Two risks each 50 with correlation 0. Together?
- 100
+ 71
= The root of 5,000.
??`,
      traps: R`Adding is always cautious :: Not if risks multiply one another.
A validated model is right :: It has survived attempts to prove it wrong, no more.
Correlation can be read from the data :: For rare events there are hardly any data. It is estimated, borrowed or assumed.`,
      try: R`Market 20, credit 50, operational 15. (a) ρ = 1? (b) ρ = 0? (c) ρ = 0.3?
++ Solution
1. 85.
2. $\sqrt{3{,}125}=55.9$.
3. Mixed terms: $1{,}000+300+750=2{,}050$; $\sqrt{3{,}125+0.6\cdot2{,}050}=66$.
++`,
      sum: R`1. Economic capital is the bank's own estimate of how much it needs for what it does.
2. When risks are added, the assumed correlation decides, and for rare events it can hardly be measured.
3. Risks can also amplify one another, so even simple addition is not always cautious.
4. Extreme quantiles cannot be backtested, so several weaker pieces of evidence are combined.
5. Those who use the number must know its limits.`,
      viz: { egKids: root => (() => { const X = v => Math.sqrt(v.a * v.a + v.b * v.b + v.c * v.c + 2 * v.r * (v.a * v.b + v.a * v.c + v.b * v.c)); Z.bars(root, { title: 'How loud is it altogether?', note: 'The same children, only the infection changes.', max: 200, sliders: [['a', 'Market', 0, 80, 5, 30, f(0)], ['b', 'Credit', 0, 80, 5, 60, f(0)], ['c', 'Operational', 0, 80, 5, 20, f(0)], ['r', 'They infect one another, ρ', 0, 1, .05, .5, f(2)]],
        rows: v => { const s = v.a + v.b + v.c, n = X({ ...v, r: 0 }), x = X(v); return [['Each when they like (ρ = 0)', n, f(0)(n), C.ok], ['Your assumption', x, f(0)(x), C.hot], ['All at the same moment (ρ = 1)', s, f(0)(s), C.bad]]; },
        out: v => { const s = v.a + v.b + v.c, n = X({ ...v, r: 0 }); return `<span>Between the two ends lie <b>${f(0)(s - n)}</b> units, and only one slider separates them.</span>`; } }); })(), rgAgg: root => G(root, 'One assumption decides', 'Market 30, credit 60, operational 20', { x: [0, 1, 'Correlation between the risks'], y: [50, 120, 'Together'], zero: false, vline: .5 }, [
        ['Total capital', r => Math.sqrt(4900 + 7200 * r), 'The total', 'From 70 to 110. Every tenth of correlation is worth about 4.'],
        ['Simple sum', () => 110, 'The sum', 'The distance between the two lines is the "diversification benefit". It exists only as long as the assumption holds.']]) }
    },
  });
})();
