/* Vezetett leckék a hedge fundok moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('hf', {
    industry: {
      before: R`- Fees: [fees and incentives](@alts:fees).
- Selling short: [equity markets](@equity:shares) (not essential).`,
      ask: R`You are an excellent judge of companies but have no idea where the stock market is going. Your favourite rises by **12%**, a company you consider bad by **5%**, the market by **8%**. Next year they may all fall by 30%. **How do you earn money from your judgement alone?** In 1949 a journalist called Alfred Jones found the answer.`,
      like: R`**The rower on the river.** You are an excellent rower, and you want to know *how good*. On the river you move fast, but how much of it is the current? If the water flows with you, you are fast even while eating a sandwich. If it flows against you, you row your heart out and drift backwards. Alfred Jones's trick: tie a second boat to yourself that is rowed badly *in the other direction*. The current pulls at both, and **what remains is your rowing**.

Change the current and the size of the second boat:

<viz inRow>`,
      steps: R`### Step 1. Buy the good, sell the bad
With 100 of capital he bought good shares for **110** and *sold short* bad ones for **60** (borrowed, sold, to be bought back later).
%% A good year for the market: +8%
1.1\cdot12=13.2 || The good ones.
-0.6\cdot5=-3.0 || The bad ones rose as well: loss.
13.2-3.0=10.2 || In total.
(1.1-0.6)\cdot8=4.0 || Of this the market gave him so much: net he was 50 invested.
10.2-4.0=6.2 || **This is his judgement.**
%%
In a crash he still loses on the net 50, but not on 100. The idea has outlived him: **isolate what you are good at, and get rid of the rest.**

### Step 2. What makes a hedge fund today?
Not a strategy but *freedom*: selling short, borrowing, derivatives, putting much on one card, illiquid things. In return: only wealthy or professional investors, less protection, notice periods, a share of profits for the manager. The name says as much about the content as "restaurant" says about the food.

### Step 3. Sort by the question "what does it live on?"
| Group | Lives on | In a crash |
|---|---|---|
| [Equity](@hf:equity) | judging companies | loses, less than the market |
| [Event-driven](@hf:event) | mergers, bankruptcies | loses |
| [Relative value](@hf:relval) | small differences in price | earns quietly and sometimes collapses |
| [Macro, futures](@hf:macro) | the large picture, trends | often gains |

### Step 4. How good are they really?
%% An index of 100 funds
70\text{ survive with }11\%,\quad30\text{ die with }-2\% ||
11\% || This is what the database shows: the dead are removed.
0.7\cdot11+0.3\cdot(-2)=7.1\% || This is what investors got. **Four points less.**
%%
Every year 8 to 15% of all funds disappear. And whoever begins to report brings along their beautiful past (**backfill**).

<viz hfBias>

### Step 5. Why did it become less?
Until about 2002 much, since then on average less than a simple share index, with less fluctuation. Not because of stupidity but because of success: from 100 to over 4,000 billion dollars. There are not enough mistakes in the market for everyone.

### Step 6. Who stands around it?
The **prime broker** lends money and shares, and can demand both back on a bad day. The **administrator** calculates the value. The **custodian** holds the assets. The **auditor** checks. If one of these is the manager's cousin: [warning signs](@alts:dd).

### Step 7. Why have any at all?
Not to beat the market. As a building block that *behaves differently*. Whether this is worth 2 and 20 depends on the individual fund, and on whether you find a good one that lets you in.`,
      map: R`| On the river | Hedge fund | Our number |
|---|---|---|
| Current | market | +8% |
| Your boat | bought | 110 |
| Second boat, facing the other way | sold short | 60 |
| Drifting along | net exposure × market | $(1.1-0.6)\cdot8=4.0$ |
| Rowing | judgement of the manager | 6.2 |

**The word "restaurant".** Somebody says: "I ate in a restaurant yesterday." You know neither whether it was good nor what there was. "Hedge fund" is a word of the same kind. It names the licence, not the menu. So the first question is always: *what do you live on?*

> Where the picture stops being true: boats tied together are pulled equally by the current. Real shares have different betas, and in a storm the rope between the boats sometimes stretches just when it is supposed to hold.`,
      check: R`?? A fund is 90 long and 70 short. The market falls by 20%. What do you expect with average judgement?
- −20%
+ −4%
= Net 20 invested. The gross amount of 160 shows how much *judgement* is at stake.
??
?? A database shows an average of 10% a year. What would you calculate with?
- 10%
+ 6 to 8%
= Minus survivorship and backfill.
??
?? What is the greatest danger when a prime broker becomes nervous?
+ It demands more security overnight, and the fund has to sell at the worst time
- It raises fees
= Short-term borrowed money is the Achilles heel of almost all funds that collapsed.
??`,
      traps: R`Hedge funds are hedged :: Many are not. The name has survived, the content has changed.
They bring high returns with high risk :: On average moderate returns with moderate risk and high fees.
The average of the database can be bought :: Not even roughly.`,
      try: R`Long 130 with +7%, short 50 with +9%, market +8%, capital 100. (a) Result? (b) From the market? (c) From judgement?
++ Solution
1. $9.1-4.5=4.6$.
2. $0.8\cdot8=6.4$.
3. −1.8: the long ones were worse than the market and the short ones better.
++`,
      sum: R`1. The original idea was to buy good shares, sell bad ones short, and so isolate one's own judgement.
2. Today a hedge fund is defined by freedom and fees, not by a strategy.
3. The most useful question is what a fund lives on and what happens to it in a crash.
4. Databases show too much, because the dead are missing and the past is embellished.
5. Hedge funds are building blocks that behave differently, not machines for beating the market.`,
      viz: { inRow: root => Z.bars(root, { title: 'Current and rowing', note: 'Bought for 110. The good shares beat the market by 4 points, the bad ones lag 3 behind.', signed: true, max: 45, sliders: [['m', 'Market (current)', -35, 35, 1, 8, v => sg(0)(v) + '%'], ['s', 'Sold short', 0, 110, 5, 60, f(0)]],
        rows: v => { const L = 1.1 * (v.m + 4), S = -v.s / 100 * (v.m - 3); return [['The good ones, bought', L, sg(1)(L), L < 0 ? C.bad : C.ok], ['The bad ones, sold short', S, sg(1)(S), S < 0 ? C.bad : C.ok], ['Of this: current', (1.1 - v.s / 100) * v.m, sg(1)((1.1 - v.s / 100) * v.m), C.soft], ['Of this: rowing', 4.4 + .03 * v.s, sg(1)(4.4 + .03 * v.s), C.water]]; },
        out: v => { const t = 1.1 * (v.m + 4) - v.s / 100 * (v.m - 3); return `<span>Altogether: <b>${sg(1)(t)}</b>. ${v.s > 105 ? 'The current no longer matters at all.' : `Still ${f(0)(110 - v.s)} of 100 drift with the river.`}</span>`; } }), hfBias: root => W(root, 'Where do four points go?', 'Average return per year', [
        ['The brochure', 'The average of all funds in the database.', 'Database', '11.0%', 100],
        ['The dead', '30 of 100 funds have disappeared, usually after losses.', 'With the dead', '7.1%', 65],
        ['The beautiful past', 'New funds bring along only good years. Without these another point or two is missing.', 'Without backfill', '≈ 6%', 55]]) }
    },
    equity: {
      before: R`- The idea of Alfred Jones: [what a hedge fund is](@hf:industry).`,
      ask: R`You have 100 and sell short a share for **10** because the company is doing badly. You are *right*, but first the price **triples**. **How much have you lost, and why does your bet become larger the more wrong you are?**`,
      sym: R`IR | Information ratio | Active return per unit of active risk.
IC | Information coefficient | Correlation between forecast and result: skill.
BR | Breadth | Number of independent decisions per year.`,
      like: R`**The lawnmower you lent on.** You borrow your neighbour's lawnmower and sell it for 10, because next week they will be cheaper. If they really cost 5 then, you buy one, give it back and have earned 5. If they cost 30, you have to give it back all the same. And they can cost 100. *A lawnmower can become cheaper by 100% at most, but there is no upper limit to how dear it can get.*

And there is a second thing that is easily missed. Compare a bought and a borrowed lawnmower on their way:

<viz eqMow>`,
      steps: R`### Step 1. Short is not simply the reverse of long
%% The price rises from 20 to 60
10\to30 || You now owe shares worth 30.
100-20=80 || Your capital.
\frac{30}{80}=38\% || From 10% of your capital to 38%. **A losing position grows by itself.** A winning one shrinks.
%%
| | Bought | Sold short |
|---|---|---|
| Greatest loss | 100% | unlimited |
| Greatest gain | unlimited | 100% |
| Time | works for you (dividends, growth) | works against you (fees, dividends to be paid) |
| If it goes wrong | becomes smaller | becomes larger |

And if everyone has to buy back at the same time, the price explodes (**short squeeze**). In January 2021 a retailer of video games rose from 20 to over 400 within weeks. A fund with 12 billion lost half of its assets.

<viz hfShort>

### Step 2. Three forms, increasingly pure
- **Long/short**: 110 against 60. Half of the market is still inside.
- **Market-neutral**: 100 against 100, with the same beta. Only the difference remains.
- **Short bias**: mostly short. Loses on average, but earns when all others weep.

### Step 3. Where are there differences?
Somebody must have made a mistake or be under pressure. A few that are well documented:
| Observation | Why? |
|---|---|
| After good results the price rises for weeks | people understand slowly |
| Profits without cash are followed by falls | [accruals](@fsa:quality) |
| Whoever issues many shares does badly | managers sell when it is dear |
| Whoever drops out of an index becomes too cheap | index funds *must* sell |

And for each of them: since everyone read about it, it has become smaller.

### Step 4. A little skill, often used
%% The fundamental law
IR=IC\cdot\sqrt{BR} || Skill times the root of the number of independent decisions.
0.10\cdot\sqrt{25}=0.5 || An excellent analyst with 25 ideas.
0.05\cdot\sqrt{400}=1.0 || Half as clever, but 400 ideas: **twice as good**.
%%
A casino does not live on being clever but on playing often. The catch: 400 technology shares are not 400 independent ideas.

### Step 5. A small gain is made large
A market-neutral fund earns 4% with 5% fluctuation. That interests nobody. With threefold leverage it becomes $3\cdot4+3=15\%$ with 15% fluctuation (3% interest on the cash from the short sales). Interesting, and dangerous.

### Step 6. August 2007
Hundreds of computer funds had found the same patterns. So they owned the same shares and had sold the same ones short. *One* had to sell to raise cash. Its long positions fell and its short ones rose. This gave losses to all the others, and they had to sell too. In three days shares moved in a way that should happen once in ten thousand years according to their models. The companies themselves had done nothing.
> The risk was not in the shares but in **who else owned them** (*crowding*).`,
      map: R`| With the lawnmower | Short selling | Our number |
|---|---|---|
| Borrow and sell | short sale | for 10 |
| It has to be given back, whatever it costs | obligation | now 30 |
| Your purse afterwards | capital | $100-20=80$ |
| Size of the trouble | share of capital | $\frac{30}{80}=38\%$ |
| Everyone needs a lawnmower on the same day | short squeeze | 20 to over 400 |

**The door of the cinema.** A hundred people have borrowed the same thing and must bring it back. Somebody shouts "fire". The door is as wide as always, but now everyone wants to go through it at once. The price of a place at the door has nothing to do with the film.

> Where the picture stops being true: a neighbour lends you the lawnmower until Saturday. A broker can demand the shares back *any day*, including the day on which they are dearest.`,
      check: R`?? A short position of 5% of capital doubles in price. What proportion is it now?
- 5%
- 10%
+ 10.5%
= 10 of 95. So one sets a limit beforehand and buys back in time.
??
?? 100 long with beta 1.3, 100 short with beta 0.8. Market −10%. Result with average selection?
- 0
+ −5%
= Same amounts, different betas: a market-neutral fund that is not neutral.
??
?? IC 0.04, 900 independent decisions. IR?
+ 1.2
- 36
= 0.04 · 30. But who has 900 really independent ideas a year?
??`,
      traps: R`Short selling is the mirror image of buying :: Arithmetic and time are against you.
Equal amounts long and short mean no risk :: Beta, industry, size and crowding remain.
A good idea is enough :: You must also be able to hold it until it comes true.`,
      try: R`Capital 100. Long 120 (+6%), short 80 (−3%). Betas 1.1 and 1.0, market +2%. (a) Result? (b) Net beta exposure? (c) From judgement?
++ Solution
1. $7.2+2.4=9.6$.
2. $1.32-0.80=0.52$.
3. $9.6-0.52\cdot2=8.6$.
++`,
      sum: R`1. A losing short position grows by itself, and its loss has no limit.
2. Long/short, market-neutral and short bias differ in how much of the market remains.
3. Profits come from errors and constraints of others, and they shrink when many know them.
4. Many independent small advantages beat a few large ones.
5. The greatest danger is often who else holds the same positions.`,
      viz: { eqMow: root => Z.bars(root, { title: 'How large does the bet become?', note: 'You have 100. Once 10 were bought, once 10 sold short. How much of your capital does the bet then make up?', max: 60, sliders: [['p', 'Price, starting from 20', 0, 80, 1, 60, f(0)]],
        rows: v => { const a = v.p / 2, L = a / (90 + a) * 100, S = a / (110 - a) * 100; return [['Bought: share of your capital', L, f(0)(L) + '%', C.water], ['Sold short: share of your capital', S, f(0)(S) + '%', C.bad]]; },
        out: v => { const a = v.p / 2; return `<span>Bought: <b>${sg(0)(a - 10)}</b>. Sold short: <b>${sg(0)(10 - a)}</b>, you now owe ${f(0)(a)}. ${v.p > 20 ? 'The losing bet has grown, without your doing anything.' : v.p < 20 ? 'The winning bet has shrunk.' : ''}</span>`; } }), hfShort: root => G(root, 'Long and short in the same share', 'Profit from an amount of 10, price 20 today', { x: [0, 80, 'Price later'], y: [-30, 30, 'Profit'], vline: 20 }, [
        ['Bought', p => (p - 20) / 2, 'Bought', 'At worst −10. Upwards everything is open.'],
        ['Sold short', p => (20 - p) / 2, 'Sold short', 'At best +10. At 60 one has lost 20, twice what one put in. And the price does not stop there.']]) }
    },
    event: {
      before: R`- Takeovers from the buyer's point of view: [mergers](@corp:restructuring).`,
      ask: R`A company offers **50** in cash for each share. Yesterday the price was **38**. Today it jumps, but only to **48.50**. **Why does it not go to 50? And should you buy?**`,
      sym: R`p | Probability of success | How likely it is that the takeover takes place.`,
      like: R`**The parcel that is on its way.** Your friend is waiting for a parcel worth 50. It almost certainly arrives. But they would like the money *now* and not have to think about it any more. You give them 48.50 and wait in their place. If it arrives, you have earned 1.50 for waiting. If it is lost, you hold an empty box worth 38. **You have not predicted anything. You have taken over the waiting and the worry.**

How likely must the parcel be?

<viz evParcel>`,
      steps: R`### Step 1. Two endings
In three months either 50, or authorities, banks or shareholders say no: then back to 38.
%% What does the price say?
48.50=p\cdot50+(1-p)\cdot38 || The price lies between the two.
p=\frac{48.50-38}{50-38}=\frac{10.5}{12}=87.5\% || **Implied probability.**
%%
So the question is not "is the company good?" but "**is it more likely than 87.5%?**"

### Step 2. Suppose you have studied it and believe in 95%
%% Expected value in three months
\frac{1.5}{48.5}=+3.1\%,\qquad\frac{-10.5}{48.5}=-21.6\% || Success and failure.
0.95\cdot3.1-0.05\cdot21.6=+1.9\% || Per quarter. About 7.5% a year, and hardly dependent on the economy.
%%

<viz hfDeal>

### Step 3. Why does somebody leave you this?
Whoever has held the share at 38 is happy at 48.50 and does not want to tremble for three months for the last 1.50. Somebody takes this uncertainty from them. You are not a forecaster but an **insurer**.

And like an insurer you have many small premiums and now and then a claim. So never one deal, but **30 to 50**. With 40 deals and a 5% failure rate, all succeed in only 13% of cases. *Failures are normal.*

### Step 4. When does it become dangerous?
If all houses burn at the same time. In autumn 2008 the banks withdrew their promises, and *many* deals collapsed on the same days. That is why the profile looks like a [sold put](@options:strategies) on the market: calm, calm, calm, crash.

### Step 5. Payment in shares
If payment is made not in cash but in 0.8 shares of the buyer, you buy the target *and sell 0.8 of the buyer short*. Otherwise you would be betting on the buyer's price.

### Step 6. Who is good at this?
Not mathematicians but lawyers. Will the competition authority agree? What is written in the clause about a "material adverse change"? How will the largest shareholder vote? This is laborious reading, and for this one is paid.

### Step 7. The relatives
| Strategy | The event | Who has to sell? |
|---|---|---|
| **Spin-off** | a subsidiary becomes independent | index funds that do not want the little one |
| **Distressed** | bankruptcy | funds that may not hold such bonds, *at any price* |
| **Activist** | brings about the event | nobody; the activist persuades |

%% Distressed bonds
40\to60\text{ in two years}:\quad1.5^{1/2}-1=22\%\text{ a year} || If it lasts four years: 11%. **Time** is the most important unknown.
%%`,
      map: R`| With the parcel | Merger arbitrage | Our number |
|---|---|---|
| Parcel arrives | takeover succeeds | 50 |
| Empty box | takeover fails | 38 |
| What you pay your friend | price today | 48.50 |
| How safe the parcel is considered | implied probability | 87.5% |
| Pay for waiting | expected value | +1.9% a quarter |

**The storm insurer.** Thirty houses in thirty countries: a roof flies off now and then, and that has been calculated in. Thirty houses *in the same street*: nothing happens for years, and then one night. In autumn 2008 it turned out that all takeovers stand in the same street, namely the one in which the banks live.

> Where the picture stops being true: parcels are not lost more often because many people bet on their arrival. With takeovers all the arbitrageurs hold the same shares, and if one deal breaks, they sell the others too.`,
      check: R`?? Offer 30, before 20, price 27. Implied probability?
+ 70%
- 90%
= 7 of 10. The market has considerable doubts, usually with good reason.
??
?? The price is 51 with an offer of 50. What does it mean?
- A mistake
+ The market expects a higher offer
= Then the formula gives over 100%, a sign that a third ending is possible.
??
?? A merger fund has had 60 positive months out of 66. What do you conclude?
+ Nothing about the large losses. They are rare and come together.
- That it is very safe
= Look at autumn 2008 and March 2020.
??`,
      traps: R`3% for three months is small :: Per year it is 13%, if it goes well. And 21.6% loss if not.
Many deals mean safety :: Against individual failures. Not against a crisis in which banks do not lend.
Bankruptcy means worthless :: Shares usually yes. Bonds often get 30 to 70%.`,
      try: R`Offer 80 in cash, before 60, price 77, four months. (a) Implied probability? (b) Your estimate: 92%. Expected return? (c) In the year?
++ Solution
1. $17/20=85\%$.
2. $0.92\cdot3.90-0.08\cdot22.08=+1.8\%$.
3. about 5.5%.
++`,
      sum: R`1. After an offer the price shows how likely the market considers its success.
2. Whoever buys insures the transaction: many small gains, a few large losses.
3. Many deals protect against single failures but not against a financial crisis.
4. The work consists of law and reading, not of predicting the market.
5. With bankruptcies the profit comes from sellers who must sell, and time decides on the return.`,
      viz: { evParcel: root => Z.bars(root, { title: 'What does the price believe, and what do you?', note: 'If the deal succeeds 50, if it fails 38. A quarter of a year.', max: 100, sliders: [['p', 'Price today', 38.5, 50, .1, 48.5, f(2)], ['q', 'You believe in', 60, 100, 1, 95, v => f(0)(v) + '%']],
        rows: v => { const i = (v.p - 38) / 12 * 100; return [['The price believes in', i, f(1)(i) + '%', C.water], ['You believe in', v.q, f(0)(v.q) + '%', C.hot]]; },
        out: v => { const e = (v.q / 100 * 50 + (1 - v.q / 100) * 38) / v.p - 1; return `<span>Expected: <b>${sg(1)(100 * e)}%</b> in three months. ${e > 0 ? 'You think the parcel is safer than the price does.' : 'Leave your friend to wait.'} 40 such deals all succeed in ${f(0)(100 * (v.q / 100) ** 40)}% of cases.</span>`; } }), hfDeal: root => W(root, 'Does the deal pay?', 'Expected return in three months for different probabilities', [
        ['You believe 80%', 'You are more pessimistic than the market. Keep away.', 'p = 80%', '−1.9%', 0],
        ['You believe 87.5%', 'Exactly the opinion of the market: nothing to be earned.', 'p = 87.5%', '0.0%', 0],
        ['You believe 95%', 'You know more, or you think you do.', 'p = 95%', '+1.9%', 60],
        ['You believe 100%', 'Whoever thinks so will put everything on one card. This is how funds perish.', 'p = 100%', '+3.1%', 100]]) }
    },
    relval: {
      before: R`- Leverage: [capital structure](@corp:structure).
- Delta and gamma: [the Greeks](@options:greeks) (for Step 5).`,
      ask: R`In a shop window there are two identical watches, one for **100**, the other for **102**. You buy the first, sell the second short, and wait. **A safe profit of 2.** Why did the cleverest people in the world, two of them Nobel Prize winners, lose **4.6 billion** in this way in 1998?`,
      like: R`**Two escalators side by side.** They start at different heights and arrive at the same floor. You *know* that they meet at the top. So you stand with one foot on each. But on the way they do not run evenly: the gap between them first grows wider. And wider. Your judgement about the end is perfect. **The question is only how far you can do the splits.**

With borrowed money your legs become shorter:

<viz rvSplit>`,
      steps: R`### Step 1. Twins on the market
Old and new government bond. Convertible bond and share. Implied and realised volatility. Future and underlying. *Almost* the same, a small difference in price.

### Step 2. Why do they differ?
Because somebody has a reason other than price. Everyone wants the *newest* bond, because it can be sold most easily. Insurers *must* buy long ones. A bank may not enlarge its balance sheet at the end of the quarter. **Whoever fulfils these wishes is paid.**

### Step 3. The trouble with the 2
%% From 2 to 20 per cent
2-1=1 || After financing and costs 1 per 100 remains. Nobody pays 2 and 20 for 1%.
20\times || So buy for 100 with only 5 of your own.
\frac{1}{5}=20\% || Splendid.
%%
**Here leverage is not an option but part of the strategy.**

### Step 4. And now the way there
At the end the twins are equal in price. But *before that* the distance grows from 2 to 6.
%% You are right, and bankrupt
-(6-2)=-4 || Loss on paper.
\frac{-4}{5}=-80\% || Of your capital.
%%
The bank wants more security. You have to sell, just now, and you drive the prices further apart. Others who hold the same have to sell as well. This is what happened to **Long-Term Capital Management** in 1998, and again in a similar way in 2007, 2008 and March 2020. *Months later the prices met.* Without the fund.

<viz hfGap>

> "The market can remain irrational longer than you can remain solvent."

### Step 5. An example: convertible bonds
You buy a convertible bond (100) and sell shares short for 60, so that small movements cancel out.
%% What happens when the share moves?
\text{share}+10\%:\;+6.6-6.0=+0.6 || The bond becomes more like a share: it rises more than expected.
\text{share}-10\%:\;-5.4+6.0=+0.6 || It becomes more like a bond: it falls less.
%%
You earn from *movement*, whatever its direction (**gamma**). You pay for it with time, and you bear the risk that the company goes bankrupt and that everyone wants to get rid of convertible bonds at the same time.

### Step 6. The typical profile
90% of months positive, small fluctuation, a high Sharpe ratio, and every few years −15 to −40%. If you look at three years, you see a money machine. If you look at thirty, you see a **seller of insurance against liquidity crises**. That is not bad: this insurance is needed and paid for. But one holds *less* of it than the Sharpe ratio suggests.

### Step 7. Three questions for such a fund
1. How large is the leverage, and *who can cancel it overnight*? 2. What did the distance do in 2008, and could you have held out? 3. Who else holds this?`,
      map: R`| On the escalators | Relative value | Our number |
|---|---|---|
| Both arrive at the same floor | convergence | the gap becomes 0 |
| Gap at the start | mispricing | 2 |
| Gap on the way | spread widens | 6 |
| Length of your legs | own capital | 5 per 100 |
| It tears | loss of $\frac{-4}{5}$ | −80% |

**Coins in front of a steamroller.** There is a coin on the road every few metres. The steamroller drives slowly, and picking up is easy. One gets quicker, bends down more often, brings one's friends. The coins are real. So is the steamroller. It becomes dangerous on the day everybody is standing in the same spot.

> Where the picture stops being true: escalators do not notice who is standing on them. Markets do: when you are forced to jump off, your own sale pushes the two apart even further.`,
      check: R`?? A strategy earns 0.4% on the amount invested and needs 12% on capital. Which leverage?
- 12
+ 30
= 12/0.4. A movement of 3.3% against you uses up everything.
??
?? Which financing makes relative value safest?
- The cheapest, daily callable
+ One that is guaranteed for a year, even if it is dearer
= Those who died did not die of bad ideas but of short-term loans.
??
?? Sharpe ratio of 2.8 over four calm years. What do you ask?
+ "What have you sold?"
- "How much may I invest?"
= Steady small gains are often insurance premiums. See [smoothed returns](@alts:smooth).
??`,
      traps: R`Arbitrage is free of risk :: Only if one can hold on until the end. Between today and the end lie margin calls.
High leverage is irresponsible :: Here it is necessary. What is irresponsible is high leverage with short-term money.
Small fluctuation is proof of quality :: Whoever insures against earthquakes also has calm years.`,
      try: R`Difference 1.5, costs 0.5, leverage 25. (a) Return on capital? (b) How far may the difference widen before the capital is used up?
++ Solution
1. $1.0\cdot25=25\%$.
2. Capital 4 per 100: from 1.5 to **5.5**.
++`,
      sum: R`1. Relative value buys the cheaper of two similar things and sells the dearer one.
2. The differences exist because others have reasons that are not about price.
3. They are small, so high leverage is part of the strategy.
4. On the way to the right end the difference may widen and use up the capital.
5. The return is a premium for insuring against liquidity crises, and stable financing is the most important protection.`,
      viz: { rvSplit: root => (() => { const path = [2, 3, 4.5, 6, 5, 3, 1, 0]; Z.base(root, { title: 'Can you do the splits until the end?', note: 'The gap starts at 2 and ends at 0. In between it grows.', sliders: [['e', 'Own money per 100', 2, 50, 1, 5, f(0)], ['g', 'Widest gap', 2, 12, .5, 6, f(1)]],
        draw(v, W) { const P = path.map((p, i) => i === 0 ? 2 : i === 7 ? 0 : 2 + (p - 2) * (v.g - 2) / 4), h = 230, X = i => 30 + (W - 50) * i / 7, y = z => 190 - 165 * z / 13, lim = 2 + v.e, dead = P.findIndex(p => p > lim - 1e-9); let q = Z.L(X(0), y(0), X(7), y(0), C.soft, 1.5);
          q += P.slice(1).map((p, i) => Z.L(X(i), y(P[i]), X(i + 1), y(p), dead > 0 && i + 1 > dead ? C.soft : C.hot, 3, dead > 0 && i + 1 > dead ? '5 5' : '')).join('') + P.map((p, i) => `<circle cx="${X(i)}" cy="${y(p)}" r="${i === dead ? 7 : 4}" fill="${i === dead ? C.bad : C.hot}"/>`).join('');
          if (lim < 13) q += Z.L(X(0), y(lim), X(7), y(lim), C.bad, 1.5, '6 5') + Z.T(X(7), y(lim) - 6, 'here your money is gone', { a: 'end', c: C.bad, s: 12 });
          q += Z.T(X(0), 214, 'today', { c: C.soft, a: 'start' }) + Z.T(X(7), 214, 'the gap closes', { c: C.soft, a: 'end' });
          return { svg: q, h, out: `<span>${dead > 0 ? `<b>Bankrupt at a gap of ${f(1)(P[dead])}.</b> The dashed part takes place without you.` : `<b>Arrived.</b> Gain after costs: 1 on ${f(0)(v.e)} of your own, that is ${f(0)(100 / v.e)}%.`} At the widest gap: ${f(0)(-Math.min(100, (v.g - 2) / v.e * 100))}% of your money.</span>` }; } }); })(), hfGap: root => { const g = t => 2 + 4.6 * Math.exp(-((t - 9) ** 2) / 5) - 2 / (1 + Math.exp(-1.2 * (t - 16))); G(root, 'Right in the end', 'Schematic: difference between the twins', { x: [0, 20, 'Months'], y: [0, 8, 'Difference'] }, [
        ['Difference', g, 'The way', 'It should fall from 2 to 0, and in the end it does. But first it rises above 6.'],
        ['Limit with leverage of 20', () => 7, 'Leverage of 20', 'At 7 the capital is gone. It just survives, if the bank stays calm. Usually it does not.'],
        ['Limit with leverage of 33', () => 5, 'Leverage of 33', 'At 5 it is over, in month eight. The convergence in month eighteen takes place without this fund.']]); } }
    },
    macro: {
      before: R`- Fixed exchange rates: [exchange rate regimes](@econ:fxregime).
- Moving averages: [signals](@alts:technical).`,
      ask: R`A manager is wrong **three times out of four**, and is still one of the richest in the industry. A computer has no opinion at all, loses money in most months, and earned **over 15%** in 2008, when everything collapsed. **How do both of them do it?**`,
      like: R`**The fisherman and the great storm warning.** A manager puts out four small nets every week. On average three come up empty and torn, and each of these costs 1. In the fourth there is a tuna, and it brings 8. Whoever watches them for a single day sees a person who destroys nets. **They pay regularly for the chance of being there when something great happens.**

The computer fishes in the same way, only without a hunch. It throws its net wherever the fish have been jumping for months:

<viz maTuna>`,
      steps: R`### Step 1. The lopsided bet
%% Wrong three times, right once
0.25\cdot8-0.75\cdot1=+1.25\% || If it goes wrong −1%, if it goes well +8%.
%%
**Global macro** asks "where is the world going?" and looks for exactly such situations. In 1992 Britain defended a fixed exchange rate that the country could no longer afford. Either it held (small loss) or it broke (large gain). The bet of George Soros brought a billion.

What such situations have in common: something *cannot* go on, and somebody is resisting it. Everyone sees it. The art is **when**, and to lose only 1% each time until then.

### Step 2. The computer without an opinion
**Trend following** observes 60 to 100 markets: shares, interest rates, currencies, oil, wheat. What has been rising for months is bought, what has been falling is sold. No reason is needed.
%% And here as well
0.38\cdot2.6-0.62\cdot1=+0.37 || In units of risk per trade. Wrong in 62% of cases.
%%

### Step 3. Why should this work?
Because great changes do not take place on one day. A recession, a wave of inflation, an energy crisis unfold over months. Participants react one after another: first the attentive ones, then the committees, then everyone.

### Step 4. How much of each?
One barrel of oil fluctuates more than a government bond. So each market gets not the same *amount* but the same **risk**.
%% Capital 100 million, 0.2% risk a day per market
100\text{ m}\cdot0.2\%=200{,}000 || So much may each market move the fund on a normal day.
\frac{200{,}000}{80{,}000\cdot2\%}=125 || Oil contracts of 80,000 that fluctuate by 2% a day.
\frac{200{,}000}{110{,}000\cdot0.4\%}=455 || Bond contracts of 110,000 that fluctuate by 0.4%.
%%
If fluctuation doubles, the position is halved. In this way the fund takes less risk in a storm, automatically.

### Step 5. When does it help?
| Year | Shares | Trend followers |
|---|---|---|
| 2008 | −37% | **about +15 to +20%** |
| October 1987, March 2020 | −20 to −30% within days | hardly any help |
| 2022 | −18% (bonds too) | **about +20%** |
| 2011 to 2019 | excellent | +1 to 2% a year |

It helps in *long* crises, because these are trends too. In a crash within days no trend has formed yet. The name "crisis alpha" therefore promises too much.

<viz hfSmile>

### Step 6. The real difficulty
From 2011 to 2019 almost everyone got out. Shortly before they would have needed it. Whoever holds this strategy must *not judge it alone* but ask: what did it do to the whole portfolio? And hold a moderate amount, **always**.

### Step 7. What can go wrong?
Zigzag: many small losses. Sudden reversal: all trends turn on the same day. Crowding: the large funds have similar signals. And with macro: one manager with one opinion, who has been right for ten years and now believes it is skill.`,
      map: R`| At sea | Global macro, trend following | Our number |
|---|---|---|
| Torn net | small loss | 1% |
| Tuna | rare large gain | 8% |
| How often a tuna comes | hit rate | 25% |
| Per net on average | expected value | +1.25% |
| Boats of different sizes on the same sea | each market the same risk | 200,000 a day |

**The dam wall with a guard.** Everyone sees that the water is rising and that the wall is old. The guard assures them every evening that it will hold. Betting against the wall costs one coin per evening. If it holds, one coin is gone. If it breaks, one is rich. In 1992 the wall was the pound sterling.

> Where the picture stops being true: the fisherman knows how much a net costs. With derivatives a net can become far dearer than planned if the price jumps past the point at which you wanted to stop.`,
      check: R`?? A trend follower holds long positions in bonds. Volatility doubles. What does it do?
+ Halves the position
- Doubles it
= Equal risk, not equal amounts.
??
?? Which crisis is the worst for trend followers?
- Two years of falling prices
+ A crash of a week with an immediate recovery
= It is long when the crash begins, sells at the bottom, and is short when prices rise.
??
?? Success rate 30%, gain 5, loss 1.5. Take it?
+ Yes: +0.45
- No, it loses in 70% of cases
= 1.5 − 1.05. Not how often but how much.
??`,
      traps: R`Macro managers can see the future :: They look for bets in which being wrong is cheap.
Trend following protects in every crash :: Only in slow ones.
Nine poor years mean that a strategy is dead :: They may be the premium for the tenth. But for how long one will believe that should be decided beforehand.`,
      try: R`Capital 50 million, risk 0.15% a day per market. Copper: contract 100,000, 1.5% a day. (a) Number of contracts? (b) After a rise in volatility to 3%?
++ Solution
1. $75{,}000/1{,}500=50$.
2. 25.
++`,
      sum: R`1. Macro looks for lopsided bets: small losses if wrong, large gains if right.
2. Trend followers have no opinion, they buy what is rising and sell what is falling.
3. Great changes unfold slowly, and that is why trends exist.
4. Every market is given the same risk, not the same amount.
5. The strategy helps in long crises, not in sudden crashes, and the calm years in between are hard to bear.`,
      viz: { maTuna: root => Z.crowd(root, { title: 'One hundred nets', note: 'How often may you be wrong and still live well?', sliders: [['p', 'Right in', 5, 80, 1, 25, v => f(0)(v) + '%'], ['w', 'A catch brings', 1, 12, .5, 8, f(1)], ['l', 'A torn net costs', .5, 4, .5, 1, f(1)]], groups: v => [['Catches', v.p, C.ok], ['Torn nets', 100 - v.p, C.soft]],
        out: v => { const e = v.p / 100 * v.w - (1 - v.p / 100) * v.l; return `<span>Per net: <b style="color:${e < 0 ? C.bad : C.ok}">${sg(2)(e)}</b>. It is enough to be right in ${f(0)(100 * v.l / (v.l + v.w))}% of cases.</span>`; } }), hfSmile: root => G(root, 'The smile', 'Schematic: quarterly return for different markets', { x: [-25, 25, 'Shares in the quarter, %'], y: [-28, 28, 'Return, %'], vline: 0 }, [
        ['Shares', x => x, 'Shares', 'A straight line.'],
        ['Trend followers', x => .022 * x * x - 2, 'Trend followers', 'They earn when there is a long movement, in either direction. In the middle, when nothing happens, they lose a little. This resembles a bought straddle, paid for with patience.'],
        ['80 shares, 20 trend followers', x => .8 * x + .2 * (.022 * x * x - 2), 'Together', 'On the right a little less, on the left clearly better. This, and not the 1 to 2% in calm years, is what one buys it for.']]) }
    },
    funds: {
      before: R`- Diversification: [portfolio theory](@port:mpt).
- Fees: [fees and incentives](@alts:fees).`,
      ask: R`You invest in **two** hedge funds. One earns **+20%**, the other **−20%**. Together nothing was earned. **Why have you nevertheless lost 2%?** And how many funds should one have: 5, 15, or 50?`,
      like: R`**Two waiters, one table.** You order from two waiters who settle up separately. One brings a wonderful dish and gets a tip of 4. The other drops his dish on your trousers. He gets no tip, but *he does not pay for the cleaning either*. All in all the evening was average, and you still paid a tip. If both worked for the same restaurant, the manager would say: "One good, one bad, no tip tonight."

Compare separate bills and one bill:

<viz fuTip>`,
      steps: R`### Step 1. Whoever wins gets paid, whoever loses does not pay back
%% Two separate funds
20\%-20\%\cdot20\%=16\% || The winner takes its share.
\frac{16-20}{2}=-2\% || The loser gives nothing back.
%%
Under one roof (**multistrategy**) gains and losses would be offset first: 0. This **netting** is worth a surprising amount.

### Step 2. How many?
Each fund fluctuates by 8%, correlation 0.2.
| Number of funds | 1 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|
| Risk of the mixture, % | 8.0 | 4.8 | 4.2 | 3.9 | 3.7 |

From 1 to 5 much, from 20 to 50 nothing. But with every additional one you have less time for each, and you get more average for full fees. **10 to 20** is a sensible compromise.

### Step 3. Now the same in October 2008
| Number of funds, correlation 0.8 | 1 | 5 | 10 | 50 |
|---|---|---|---|---|
| Risk of the mixture, % | 8.0 | 7.3 | 7.2 | 7.2 |

Diversification has gone, whatever the number. Fifteen names, but all had borrowed from the same bank, held the same shares and needed the same liquidity.

<viz hfMany>

> Add up not names but **exposures**: how much share risk, how much credit, how much sold volatility, how much short-term financing?

### Step 4. Three ways of combining
| | Costs on top | You need | Good |
|---|---|---|---|
| **Yourself** | none | a team | you know what you have |
| **Fund of funds** | 0.5 to 1% | little | access with small amounts |
| **Platform** with dozens of teams | everything passed on: 5 to 8% a year | an invitation | money moves within days to those who are successful; netting |

The last one is expensive, and yet the best of them were the most successful in recent years. A team that loses 5 to 7% is dismissed. That is brutal, and it cuts off large losses.

### Step 5. Portable alpha
A fund earns 3% from skill, independent of the market. You would like that, but not give up your shares. So: 100 in the fund, and with a small deposit futures on 100 of shares. You have the market *and* the skill. It works as long as the fund really is independent. In 2008 many were not, and both fell at the same time.

### Step 6. Monitoring with a calendar
- **Monthly**: did the result fit the market? *Unexplained +8% is as alarming as −8%.*
- **Quarterly**: positions, leverage, people.
- **Yearly**: a visit.
- **Always**: a written list of reasons for leaving.

### Step 7. Contagion
One fund has to sell. Prices fall. Others that hold the same reach their limits and sell too. So for each fund the question is not only "what does it hold?" but "**who else holds it, and with what money?**"`,
      map: R`| In the restaurant | Several funds | Our number |
|---|---|---|
| Tip for the good dish | share of profit | 20% of 20 = 4 |
| Trousers | loss | −20, nothing is given back |
| Separate bills | several single funds | −2% |
| One bill | multistrategy, netting | 0 |

**Fifteen umbrellas from the same factory.** You own fifteen umbrellas, so nothing can happen to you. All of them have the same weak hinge, and they all turn inside out in the same gust. Counting umbrellas is easy. The right question is **how many different hinges** you own.

> Where the picture stops being true: you see a hinge when you look at the umbrella. In funds you often learn only in the storm that all fifteen had borrowed from the same bank.`,
      check: R`?? What reduces the risk of a mixture of 15 funds most in a crisis?
- Five more
+ A few that live on something else (trend followers, for example)
= Not the number but what they have in common.
??
?? A fund that hedges against volatility reports +8% in a calm month. What do you do?
- Congratulate it
+ Ask immediately where it comes from
= The strategy cannot explain it. So it does something other than what it says.
??
?? Three funds of equal size, +15%, +5%, −14%, each 20% of profits, no hurdle. Net result?
+ about +0.7%
- 2.0%
= (12 + 4 − 14)/3 = 0.67 instead of (15+5−14)/3 = 2.0. Two thirds of the profit went into fees.
??`,
      traps: R`More funds mean more safety :: From about 15 on they mean mainly more average.
Correlation from calm years applies in a crisis :: It is exactly then that it rises.
A fund of funds is always too expensive :: For somebody with 5 million and no team it may be the only sensible way.`,
      try: R`Four equal funds: +12, +8, −5, −10; 20% share of profits. (a) Gross? (b) Net separately? (c) Net under one roof?
++ Solution
1. $5/4=1.25\%$.
2. $(9.6+6.4-5-10)/4=0.25\%$.
3. $1.25\cdot0.8=1.0\%$.
++`,
      sum: R`1. With separate funds one pays the winners and gets nothing back from the losers.
2. Risk falls quickly up to about ten funds and hardly at all after twenty.
3. In a crisis correlations rise, and the number no longer helps.
4. So exposures to shares, credit, volatility and financing must be added up, not names.
5. Monitoring asks above all why, and an inexplicable gain is just as alarming as a loss.`,
      viz: { fuTip: root => (() => { const fee = x => x > 0 ? .2 * x : 0; Z.bars(root, { title: 'Separate bills or one?', note: 'Half of the money in each. A fifth of every gain for the manager.', signed: true, max: 32, sliders: [['a', 'Fund A earns', -40, 40, 1, 20, v => sg(0)(v) + '%'], ['b', 'Fund B earns', -40, 40, 1, -20, v => sg(0)(v) + '%']],
        rows: v => { const g = (v.a + v.b) / 2, s = g - (fee(v.a) + fee(v.b)) / 2, o = g - fee(g); return [['Before fees', g, sg(1)(g) + '%', C.soft], ['Two bills', s, sg(1)(s) + '%', C.hot], ['One bill (netting)', o, sg(1)(o) + '%', C.water]]; },
        out: v => { const g = (v.a + v.b) / 2, d = (fee(v.a) + fee(v.b)) / 2 - fee(g); return `<span>${d > .04 ? `Separate bills cost you <b>${f(1)(d)} points</b> more.` : 'Both on the same side of zero: no difference.'}</span>`; } }); })(), hfMany: root => G(root, 'How many funds?', 'Fluctuation of the mixture, each fund 8%', { x: [1, 40, 'Number of funds'], y: [0, 9, 'Fluctuation, %'] }, [
        ['Calm times: correlation 0.2', n => 8 * Math.sqrt(1 / n + (1 - 1 / n) * .2), 'What the brochure shows', 'From 8 to 4.2 with ten funds. After that the curve is flat.'],
        ['Crisis: correlation 0.8', n => 8 * Math.sqrt(1 / n + (1 - 1 / n) * .8), 'October 2008', 'Hardly any benefit, with five or with forty.'],
        ['Correlation 0', n => 8 / Math.sqrt(n), 'What one would wish for', 'Really independent sources of return. Each of them is worth more than ten similar ones.']]) }
    },
  });
})();
