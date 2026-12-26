/* Vezetett leckék a részvények moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  KT.lessons('equity', {
    markets: {
      before: R`- A share is a part of a company that can be sold to somebody else. Nothing more is needed.`,
      ask: R`Your app shows a share at **20.00**. You tap "buy 1,000 at market price". A second later the confirmation says: average price **20.051**. **Where do the 51 units go, and to whom?** And a friend tells you that with the bank's money you could buy double the amount. **At what price will the bank sell your shares without asking you?**`,
      steps: R`### Step 1. Look behind the screen: the order book
There is not *one* price. There are two queues.
| Want to buy (**bids**) | | Want to sell (**asks**) | |
|---|---|---|---|
| 400 at | **19.98** | 300 at | **20.02** |
| 600 at | 19.95 | 500 at | 20.05 |
| | | 1,000 at | 20.10 |

The 20.00 on the screen is only the middle. Nobody sells at 20.00.

### Step 2. Your order eats its way through
%% 1,000 shares at any price
300\cdot20.02=6{,}006 || The cheapest seller has only 300.
500\cdot20.05=10{,}025 || Then the next one.
200\cdot20.10=4{,}020 || And 200 from the third.
\frac{20{,}051}{1{,}000}=20.051 || Your average price.
%%
The 51 units went to those who had been waiting patiently in the queue. You paid for **immediacy**.

### Step 3. The alternative: wait
A **limit order** "at most 20.00" would stand at the front of the left queue. Perhaps somebody will sell to you at 20.00. Perhaps the price runs away, and you get nothing.
| | Execution | Price |
|---|---|---|
| **Market order** | certain | uncertain |
| **Limit order** | uncertain | certain |
| **Stop order** ("sell if it falls to 18") | only when 18 is reached, then like a market order | uncertain |

> Every trader has to choose between immediacy and price. There is no order that guarantees both.

### Step 4. Why are there dealers at all?
Buyer and seller rarely come at the same second. A dealer always offers both: buys at 19.98, sells at 20.02, and earns the **spread** of 0.04. Is this easy money? Not quite. Among the customers are some who *know more*. The dealer loses to them and has to get it back from everyone else. So the less is known about a company, the wider the spread.

### Step 5. Buying with the bank's money
You buy 100 shares at 100: 5,000 of your own, 5,000 borrowed. The bank demands that at least **25%** of the value always belongs to you (**maintenance margin**).
%% When does the bank call?
100P-5{,}000 || What belongs to you at a price P.
\frac{100P-5{,}000}{100P}=0.25 || The limit.
P=\frac{5{,}000}{75}=66.67 || Below this price you have to pay in more, or the bank sells.
%%
A fall by a third, and you have lost 3,333 of 5,000, that is two thirds. The worst thing is not the loss but that *somebody else decides when you sell*, usually at the worst moment.

<viz eqMargin>

### Step 6. Selling what you do not own
In a **short sale** you borrow a share, sell it at 100, and hope to buy it back at 80. If it rises to 150, you have lost 50. The loss has no upper limit, and here too margin is needed.

### Step 7. What all this is good for
Anna wants her money back in two years, Ben's factory needs ten. The exchange solves this: Ben keeps the money for ever, and Anna sells her share to Carla. In the **primary market** Ben gets money, in the **secondary market** only the owner changes. Without the second nobody would buy in the first.`,
      check: R`?? You want to sell a rarely traded share. What is the more sensible order?
- Market order
+ Limit order
- It does not matter
= With a thin order book a market order can fall down several steps. With a limit you control the price.
??
?? Which market gives a company new money?
+ The primary market
- The secondary market
- Both
= If you buy a Siemens share on the exchange, Siemens gets nothing. The previous owner gets the money.
??
?? The bank demands 50% own money at the start. What is the maximum leverage?
- 1.5
+ 2
- 5
= With 5,000 you can buy 10,000. A 10% price change then means 20% on your money.
??`,
      traps: R`A stop order guarantees the price :: It only becomes a market order at 18. If the share opens at 14 after bad news, you get 14.
The displayed price is the price for any amount :: It applies to the first few hundred shares.
A narrow spread is a sign of a good company :: It is a sign of much trading and little secret knowledge.`,
      try: R`Asks: 200 at 50.10, 400 at 50.20. You buy 500 at market. (a) Average price? (b) You bought them with 40% borrowed money, maintenance margin 30%. At what price does the bank get in touch?
++ Solution
1. $(200\cdot50.10+300\cdot50.20)/500=50.16$.
2. Loan: $0.4\cdot25{,}080=10{,}032$. $500P-10{,}032=0.3\cdot500P$, so $P=10{,}032/350=28.66$.
++`,
      sum: R`1. A market consists of two queues, and the displayed price is only the middle between them.
2. A market order buys certainty of execution, a limit order certainty of price.
3. The spread pays dealers for immediacy and for the danger that others know more.
4. Buying on credit doubles gains and losses and lets the bank decide when you must sell.
5. The secondary market gives companies nothing directly, but without it nobody would finance them.`,
      sym: R`P | Share price P | The price at which the bank's limit is just reached.`,
      viz: { eqMargin: root => G(root, 'How much of it is still yours?', '100 shares bought at 100, half with borrowed money', { x: [45, 140, 'Share price'], y: [-110, 100, 'Per cent'], vline: 66.67 }, [
        ['Change in the share, %', p => p - 100, 'The share', 'At the dashed line of 66.67 it has fallen by a third.'],
        ['Change in your money, %', p => 2 * (p - 100), 'Your money', 'Twice as steep: at 66.67 two thirds are gone, at 50 everything.'],
        ['Your part of the value, %', p => 100 * (p - 50) / p, 'The view of the bank', 'At a price of 100 half is yours. At 66.67 it is only a quarter: now the bank reacts.']]) }
    },
    indexes: {
      before: R`- Returns in per cent: [returns](@quant:returns).
- Market value of a company = share price times number of shares.`,
      ask: R`A small country has only three companies. **A**: price 100, 1 million shares. **B**: price 20, 10 million shares. **C**: price 50, 2 million shares. Today A rises to **110**, B falls to **19**, C rises to **60**. **By how much did "the market" rise?** The newspapers write 11.2%, 8.3% and 5.0%. All three have calculated correctly.`,
      steps: R`### Step 1. What happened
| | Price change | Market value before | after |
|---|---|---|---|
| A | +10% | 100 m | 110 m |
| B | −5% | **200 m** | 190 m |
| C | +20% | 100 m | 120 m |

### Step 2. First newspaper: add the prices
%% Price-weighted
\frac{110+19+60}{100+20+50}-1=\frac{189}{170}-1=11.2\% || Like the Dow Jones or the Nikkei. A counts five times as much as B, just because its *share price* is five times as high.
%%
Is there a reason for this? No, only history: in 1896 one had pencil and paper. If A splits each share into ten, its influence falls to a tenth, although nothing has happened.

### Step 3. Second newspaper: all alike
%% Equally weighted
\frac{10-5+20}{3}=8.3\% || How the average *company* did.
%%

### Step 4. Third newspaper: what did investors earn?
%% Weighted by market value
\frac{110+190+120}{100+200+100}-1=\frac{420}{400}-1=5.0\% || All investors together had 400 and now have 420.
%%
This is the only one of the three that describes the wealth of all investors. That is why most important indexes (S&P 500, MSCI, Stoxx) are built like this. In practice one counts only the shares that are really traded (**free float**).

> There is no neutral index. Each weighting is a decision about who counts.

### Step 5. Which of them can you hold?
Imagine you hold each index. Tomorrow A's price doubles.
- **By market value**: A's weight doubles in the index *and* in your portfolio. Nothing to do.
- **Equally**: you must sell A and buy B and C, again and again. This costs money, and you always hold many small companies.
- **By fundamentals** (sales, dividends): you hold more of what is cheap relative to its size.

The first has one drawback: what has become overpriced has the greatest weight. In 1989 Japan made up almost half of the world index.

### Step 6. The oldest trick in advertising
A fund writes: "+6.0% a year, the index only +5.0%." The index is a **price index**: without dividends. With 2% dividends the **total return** is 7%.
%% 40 years make the difference
1.05^{40}=7.0 || Only prices.
1.07^{40}=15.0 || With reinvested dividends: more than twice as much.
%%
<viz eqTr>

### Step 7. Maintenance
**Rebalancing** brings weights back to target. **Reconstitution** exchanges members. If it becomes known that a share will enter a large index, all index funds must buy on the same day. Others know this and buy earlier. So index funds buy dear and sell cheap: a cost that appears on no bill.`,
      check: R`?? A price-weighted index contains X (price 500, small company) and Y (price 50, giant). Which moves the index more?
+ X
- Y
- Both the same
= The share price decides. The size of the company plays no role.
??
?? A fund beats a price index by 1% a year. Dividends are 2.5%. How good is it?
- 1% better than the market
+ 1.5% worse than the market
- Equal to the market
= The honest comparison is the index with dividends.
??
?? Why does an equally weighted index often do better in years in which small companies do well?
+ It gives them the same weight as giants.
- It has lower costs.
- Because it is rebalanced rarely.
= It contains a hidden bet on small companies. It pays off in some years and not in others.
??`,
      traps: R`The Dow Jones is "the market" :: Thirty companies, weighted by the accident of their share price.
An index has no costs :: The index does not. Whoever copies it pays for trading, above all with equal weights.
The level of an index says how expensive the market is :: It says nothing. 40,000 against 5,000 only means that they started at different points.`,
      try: R`Two companies: P (price 40, 5 million shares), Q (price 10, 40 million shares). P falls by 10%, Q rises by 5%. All three index changes?
++ Solution
1. Price: $(36+10.5)/50-1=-7.0\%$.
2. Equal: $-2.5\%$.
3. Value: before 200 + 400, after 180 + 420 = 600: 0.0%.
++`,
      sum: R`1. An index is an average, and the weighting decides what it says.
2. Price weighting is a historical accident, equal weighting shows the average company, value weighting shows what all investors earned.
3. Only a value-weighted index needs almost no trading.
4. Always compare including dividends, for over decades they make up more than half of the result.
5. Changes in the members of an index cause hidden costs for those who copy it.`,
      viz: { eqTr: root => G(root, 'With and without dividends', '1 invested', { x: [0, 40, 'Years'], y: [0, 16, 'Value'] }, [
        ['Price index', t => 1.05 ** t, 'The number in the news', 'After 40 years 7.0.'],
        ['With dividends', t => 1.07 ** t, 'What investors really had', '15.0. More than half of the final amount comes from dividends and the interest on them.'],
        ['Fund with "+6%"', t => 1.06 ** t, 'The fund in the advertisement', 'Above the first curve, below the second. In truth it lost against the market.']]) }
    },
    efficiency: {
      before: R`- Beta: [CAPM](@port:capm).
- p-value and many attempts: [hypothesis testing](@quant:testing).`,
      ask: R`At 10.00 a company reports profits that are 20% higher than a year ago. The share **falls by 4%** within a second. At 10.05 you read the news and want to buy: "Good news, cheaper price!" **Why did the share fall, and what have you still to gain at 10.05?**`,
      steps: R`### Step 1. What was already in the price?
Yesterday analysts expected **+30%**. This hope was in yesterday's price. The news is not "+20%" but "10 points less than expected". So the fall is logical.
> Prices do not react to news but to **surprises**.

### Step 2. Why does it look like chance?
Everything foreseeable is already included. Only surprises move the price. And surprises are unpredictable, otherwise they would not be surprises. So in a well-functioning market price changes *must* look like a random walk. Not because investors are mad, but because they are attentive.

### Step 3. Three degrees
| Form | The price contains | Useless would then be | Evidence |
|---|---|---|---|
| **Weak** | all past prices | chart analysis | largely true |
| **Semi-strong** | everything published | reading annual reports | roughly true for large companies |
| **Strong** | even secrets | insider knowledge | not true, hence the prohibition |

### Step 4. How to measure it
On the day of the news the market rose by 1%. The share has a beta of 1.2 and usually gains 0.1% a day by itself.
%% Abnormal return
0.1+1.2\cdot1=1.3\% || What one would have expected without the news.
-4.0-1.3=-5.3\% || The effect of the news. This is the **abnormal return**.
%%
Do this for hundreds of announcements and draw the average.

<viz eqEvent>

If the line jumps on day 0 and is then flat, the market is efficient in the semi-strong form: whoever buys the next day gains nothing any more. In fact, after profit surprises one sees a small drift over weeks. This is one of the best-documented **anomalies**.

### Step 5. Why are errors not corrected immediately?
You discover a share that is 20% too dear. To correct this you would have to
- borrow it and pay a fee,
- bear that it first rises by another 50%,
- explain to your clients for two years why you are losing money.

These **limits to arbitrage** are the reason why prices can deviate: a little for large shares, much for small ones that are difficult to borrow. "Markets can remain irrational longer than you can remain solvent."

### Step 6. The paradox
If everyone believed that prices were always right, nobody would check them, and they would soon be wrong. The market is efficient *because* many do not believe it. For the effort they are paid a little: just as much as the effort costs.

### Step 7. What does it mean for you?
Do not ask "is the market efficient?" but "**is it efficient here, for me, after costs?**". Three questions before each purchase: Why does this opportunity exist? Who is on the other side? Why has nobody else taken it? Without an answer it is probably an error of yours.`,
      check: R`?? A share rises for five days in a row. In a weakly efficient market this means for tomorrow …
- a further rise is likely
- a fall is due
+ nothing
= If the five days said anything about tomorrow, people would have bought or sold today, and the information would be used up.
??
?? A bank fails, and the shares of its competitors rise. What does the price say?
+ That investors expect them to win customers.
- That the market is inefficient.
= A price translates news into expected future profits, here surprisingly quickly.
??
?? Shares of small companies beat the market for 50 years, and hardly any more after the study was published in 1981. What explains it?
- Small companies have become worse.
+ Investors read the study and bought, or the effect was partly chance.
= Knowledge that brings money destroys itself.
??`,
      traps: R`Efficient means that prices are right :: It means that nobody can know in which direction they are wrong. Afterwards many were far off.
A crash refutes efficiency :: It may have been a surprise. Only a *predictable* crash would be a refutation.
Because some investors beat the market, it is not efficient :: Among 100,000 coin-tossers some win ten times in a row.`,
      try: R`A share with a beta of 0.8 and a daily trend of 0% rises by 3% on the day of a takeover rumour, the market falls by 1%. On the next day: share +0.2%, market +0.5%. (a) Abnormal returns? (b) Is there a sign of a slow reaction?
++ Solution
1. Day 0: $3-(-0.8)=3.8\%$. Day 1: $0.2-0.4=-0.2\%$.
2. No, everything happened on the first day.
++`,
      sum: R`1. Prices react to surprises, because everything expected is already included.
2. Therefore price changes look random in an attentive market.
3. The weak form concerns past prices, the semi-strong public information, the strong also secrets.
4. An abnormal return is the difference from what beta and the market would have led one to expect.
5. Errors remain where correcting them is expensive or dangerous, and knowledge of them wears off.`,
      viz: { eqEvent: root => { const j = (a, d) => t => t < 0 ? 0 : a + d * (1 - Math.exp(-t / 12)); G(root, 'What happens after a surprise?', 'Schematic: accumulated abnormal return after unexpectedly good profits', { x: [-20, 60, 'Days before and after the news'], y: [-1, 8, 'Per cent'], vline: 0 }, [
        ['Efficient market', j(4, 0), 'As in the textbook', 'A jump, then calm. On the next day there is nothing left to gain.'],
        ['What is often measured', j(4, 2), 'Reality', 'After the jump the line climbs a little further for weeks. News is digested slowly, above all with small companies.'],
        ['Rumours beforehand', t => t < 0 ? 2.2 * Math.exp(t / 6) : 4, 'When somebody knows more', 'If the line rises *before* the news, someone has probably talked.'.replace('*before*', '<i>before</i>')]]); } }
    },
    shares: {
      before: R`- What a bond is: [the kinds of bonds](@bonds:types).`,
      ask: R`A company earns **20** in a normal year, **50** in a good one and **5** in a bad one, before paying its lenders and owners. Lenders are due **8** of interest, preference shareholders **4**. **How much is left for ordinary shareholders? And why do the shares fluctuate so much more than the business?**`,
      steps: R`### Step 1. The queue at the counter
Employees, suppliers and tax office have already been paid. (We ignore tax on profits here.)
| | Bad | Normal | Good |
|---|---|---|---|
| Earned | 5 | 20 | 50 |
| Lenders: 8, a **duty** | 5 (and trouble) | 8 | 8 |
| Preference shares: 4, only if there is something left | 0 | 4 | 4 |
| **Ordinary shares: the rest** | **0** | **8** | **38** |

The business fluctuates between 5 and 50, the share between 0 and 38: from normal to good the business has grown two and a half times, the share almost fivefold.
> A share is a claim to **what is left**. Therefore it receives nothing in bad times and everything above the fixed amounts in good ones.

But it can never cost you more than you paid (**limited liability**). So it resembles an option on the company.

### Step 2. The bundle of rights
A share does not entitle you to a chair from the office. It gives you: a part of the remainder, a vote, and the right to sell the bundle.

### Step 3. Preference shares: neither fish nor fowl
4 a year, fixed. Before ordinary shareholders, after lenders. If they are not paid, nobody can demand bankruptcy. If they are **cumulative**, the missed amount must be made up before ordinary shareholders receive anything. Value: like an eternal bond. At a required 6%: $4/0.06=66.7$.
| Variant | Whose right? | Dividend |
|---|---|---|
| Callable | the company may take them back | higher |
| Putable | the holder may return them | lower |
| Convertible | the holder may exchange them for ordinary shares | lower |
| Participating | receives extra in very good years | lower |

### Step 4. Not every vote counts the same
A founder holds 15% of the shares, but a class with ten votes each. The others have one vote.
%% Power
15\cdot10=150 || Votes of the founder.
85\cdot1=85 || Votes of all others.
\frac{150}{235}=64\% || The founder decides alone, with 15% of the money.
%%
Splendid as long as the founder is a genius. If not, nobody can remove him.

### Step 5. Book value and market value
The owners have put in and left in **100**. That is the **book value**. The company earns 20 a year on it. If investors would be content with 10%, they would gladly pay 200 for the 20 a year: the **market value**.
%% Why the ratio is 2
\frac{\text{return on equity}}{\text{required return}}=\frac{20\%}{10\%}=2 || Without growth. The market pays twice the books, because the company earns twice as much as demanded.
%%
So a ratio of 0.6 does not mean "cheap", but: "we do not believe that this company earns what we demand".

<viz eqResidual>

### Step 6. Foreign shares at home
A bank buys shares in Tokyo, locks them away and issues certificates in dollars: **depository receipts**. If the company cooperates, they are *sponsored* and you may vote. The currency risk remains: whoever buys a Japanese company in dollars still owns a piece of yen.

### Step 7. Listed or private
Private: no daily price, less information, difficult to sell, in return more time and direct influence. More in [private equity](@pe:process).`,
      check: R`?? A company skips the dividend on cumulative preference shares of 5 for two years. In the third year things go well. What do ordinary shareholders get?
- The usual dividend at once
+ Nothing until 15 per preference share have been paid
- Half
= Two missed ones plus the current one. Only with non-cumulative shares would the missed ones be lost.
??
?? Which paper of the same company has the highest expected return?
- The bond
- The preference share
+ The ordinary share
= It stands last in the queue and bears what is left of the risk.
??
?? A share trades at 0.5 times book value. What is the most sensible first question?
+ Will the company earn less than owners demand, or are the assets worth less than in the books?
- How many can I buy?
- Is this forbidden?
= The market rarely gives away half. Usually it doubts either future profits or the assets.
??`,
      traps: R`Preference means better :: Preference only in the order. Upwards the holder is limited, like a bondholder.
Dividends are a duty of the company :: They are a decision. Interest is a duty.
A high share price means a valuable company :: What counts is price times number of shares. A share at 500 may belong to a small company.`,
      try: R`Earned 60; interest 20; 10 preference shares at 1.5 each; 20 ordinary shares. (a) Per ordinary share? (b) And if 40 are earned?
++ Solution
1. $60-20-15=25$, so 1.25 per share.
2. $40-20-15=5$, so 0.25. A third less for the company, 80% less for the shareholder.
++`,
      sum: R`1. An ordinary share is a claim to what remains after everyone else has been paid.
2. This is why shares fluctuate much more than the business, but the loss is limited to what was paid.
3. Preference shares are valued like eternal bonds, with a place between lenders and shareholders.
4. Voting rights can be separated from money, and then the ownership of a minority decides.
5. The ratio of market to book value compares the return earned with the return demanded.`,
      viz: { eqResidual: root => G(root, 'Who gets how much?', 'For every amount the company earns', { x: [0, 50, 'Earned before lenders and owners'], y: [0, 50, 'Paid out to each group'], vline: 20 }, [
        ['Lenders', x => Math.min(x, 8), 'First the lenders', 'Up to 8 they get everything, after that nothing more.'],
        ['Preference shares', x => Math.min(Math.max(0, x - 8), 4), 'Then the preference shares', 'Between 8 and 12 it is their turn.'],
        ['Ordinary shares', x => Math.max(0, x - 12), 'The rest', 'Up to 12 nothing. From there every additional unit belongs to them. The picture is that of a call option on the company.']]) }
    },
    issuance: {
      before: R`- What a share is and what the primary market is: [markets](@equity:markets).`,
      ask: R`A share costs **25**. The company needs money and offers every shareholder **one new share at 20 for every four old ones**. You hold four. **Is this a gift of 5? And what if you do nothing?**`,
      steps: R`### Step 1. Calculate before and after
%% The value of a small piece of the company
4\cdot25=100 || Your four old shares.
100+20=120 || You buy the new one for 20. The company now has these 20 in the bank.
\frac{120}{5}=24 || Each of the five shares is worth this much afterwards.
%%
You had 100 in shares and 20 in cash. Now you have 5 · 24 = 120. **Neither gained nor lost.** The discount is no gift: the price of all shares falls from 25 to 24.

### Step 2. And if you do nothing?
%% The forgetful shareholder
4\cdot24=96 || 4 lost.
25-24=1 || So the right belonging to each old share is worth 1. Those four rights could be sold for 4.
%%
> In a **rights issue** you may take part or sell your right. Only one thing is wrong: throwing the letter away.

### Step 3. Going public
Now a family that wants to sell shares for the first time (**IPO**). The seller knows everything, the buyers nothing. Almost every rule serves to bridge this gap.
1. A bank examines the company. *Its reputation* vouches for it.
2. A **prospectus** lists all risks.
3. Managers travel for two weeks from investor to investor.
4. The bank writes down who would buy how much at which price: **book-building**.
5. From this it determines the price, for example 20.

### Step 4. Why does it jump on the first day?
On the first day the share closes at 23. On average it is +10 to 20%. This is money the family has given away. Why?
%% The curse of the winner
\text{good issue}: \text{everyone wants it, you get } 10 || You ordered 100. Those who know the business have also ordered.
\text{poor issue}: \text{nobody wants it, you get } 100 || The informed have stayed away.
\frac{10\cdot(+3)+100\cdot(-1)}{110}=-0.64\text{ per share} || Good issues gain 3, poor ones lose 1. The average issue gains, but the uninformed investor loses, because of holding mostly the poor ones.
%%
To keep the uninformed from staying away altogether, issues must be cheap on average. In addition: large investors are rewarded for telling the bank honestly what they would pay.

<viz eqIpo>

In the long run the picture turns: over three to five years new listings have on average earned less than comparable companies. Companies go public when enthusiasm is greatest.

### Step 5. The way back: buybacks
A company with 100 shares at 10 has 200 in cash and buys back 20 shares. The company is worth 200 less, but there are 20 shares fewer: $(1{,}000-200)/80=10$. Again nothing gained. Only if the share was *too cheap* do the remaining owners win, at the expense of those who sold.

### Step 6. Cutting the cake: splits
One share at 300 becomes three at 100. Nobody is richer. Nevertheless prices often rise a little, because management shows confidence that the price will stay high.

### Step 7. The dividend calendar
| Day | What happens |
|---|---|
| Declaration | "We pay 1.00" |
| **Ex-dividend day** | whoever buys from now on no longer gets it. The price falls by about 1.00 |
| Record day | one looks who is in the register |
| Payment day | the money arrives |

Buying the day before "to collect the dividend" brings nothing except tax.`,
      check: R`?? A share at 60, rights issue 1 for 2 at 45. Price afterwards?
- 52.50
+ 55
- 60
= (2 · 60 + 45)/3 = 55. One right per old share is worth 5.
??
?? A hot new listing. You ordered 500 and got all of them. How do you feel?
- Happy
+ Worried: the others apparently wanted fewer.
= With good issues one gets only a few. Full allocation is a warning sign.
??
?? The share price falls by 2 on the ex-dividend day, the dividend was 2. Has the shareholder lost?
- Yes
+ No, the 2 are on their way to the account (apart from tax).
= The money leaves the company, and so its value falls by just this amount.
??`,
      traps: R`New shares at a discount are a bargain :: The old ones fall accordingly. The discount is an incentive to take part, not a gift.
Buybacks increase the value of the company :: The company becomes smaller. Per share it stays the same at a fair price.
After a split the share is cheaper :: One gets a third for a third of the money.`,
      try: R`Price 40, issue 1 for 3 at 32. You hold 300. (a) New price? (b) Value of a right? (c) You sell all rights. Final wealth?
++ Solution
1. $(3\cdot40+32)/4=38$.
2. $40-38=2$.
3. $300\cdot38+300\cdot2=12{,}000$: the same as before.
++`,
      sum: R`1. In a rights issue the price of all shares falls to the average, and the right makes up for it exactly.
2. Whoever neither uses nor sells the right loses.
3. In an IPO the seller knows more than the buyers, and bank, prospectus and discount bridge the gap.
4. Uninformed investors receive many of the poor issues and few of the good ones.
5. Buybacks and splits change the number of pieces, not the size of the cake.`,
      viz: { eqIpo: root => W(root, 'Who earns on the first day?', 'A company sells 10 million shares', [
        ['The family', 'It receives 20 per share.', 'Family gets', '200 m', 87],
        ['The first day', 'The share closes at 23. Whoever was allotted shares could sell at this price.', 'Value in the evening', '230 m', 100],
        ['Left on the table', 'The difference belongs to the clients of the bank. It is the largest item of the costs, and appears on no bill.', 'Given away', '30 m', 13],
        ['The bank', 'And its official fee, in the US often 7%.', 'Fee', '14 m', 6]]) }
    },
    industry: {
      before: R`- Return on capital: profit divided by the money invested. The **cost of capital** is what investors demand for it.`,
      ask: R`Airlines transport billions of people, nobody can do without them, and their managers are capable. Yet over decades they have hardly earned their cost of capital. A company with three competitors that checks **lifts** earns 25%. **Why does the less important business earn so much more?**`,
      steps: R`### Step 1. Profit is a cake with five guests
Usefulness for society and profit for owners are two different things. Michael Porter asks: *who can take something from us, and how easily?*
| Who? | How do they take it? | Airlines | Lift maintenance |
|---|---|---|---|
| **Competitors** | lower prices | many, same product, empty seat worthless after take-off | few, everyone looks after their own lifts |
| **New entrants** | come as soon as something can be earned | leasing an aircraft is enough | needs engineers in every town |
| **Substitutes** | set an upper limit | train, video conference | none: stairs? |
| **Suppliers** | raise prices | two aircraft makers, pilots, airports | many |
| **Customers** | press down prices | compare in seconds | the caretaker does not compare |

Five times bad against five times good. This is the answer.

### Step 2. The most common mistake: growth = good
The market for solar panels grew by 30% a year. And almost all manufacturers lost money. For growth attracts people, and anyone could build a factory.
> Ask not "does this industry grow?" but "**who is prevented from coming in?**". Better a boring industry with high walls.

### Step 3. Measure how crowded it is
Industry 1: shares of 40, 30, 20 and 10%. Industry 2: 20 companies with 5% each.
%% Herfindahl index
40^2+30^2+20^2+10^2=3{,}000 || Few large ones: highly concentrated.
20\cdot5^2=500 || Many small ones: fragmented.
%%
Squaring gives the large ones more weight. Few competitors *can* leave each other in peace. But they do not have to: two are enough for a price war (Airbus and Boeing).

### Step 4. Industries grow old
<viz eqLife>
In the **shake-out** too much has been built, and the weak go under. In **maturity** a few share the market. In **decline** everything depends on who leaves: the last can live very well (tobacco).

### Step 5. Where does your industry end?
Does a manufacturer of film cameras compete with other film cameras? In 2005 it seemed so. It was the telephone that destroyed all of them. If you draw the boundary too narrowly, you miss the killer. If you draw it too widely, everything is a competitor. The best test: *what would the customer do if we did not exist?*

### Step 6. The weather around it
**PESTLE**: politics, economy, society, technology, law, environment. Not a list to be filled in, but one question for each: could it change one of the five forces? Example: a law forces banks to open their customers' data. The door for new entrants opens.

### Step 7. What can the single company do?
Three ways: be the **cheapest**, be **different** (and get more for it), or serve a **niche** better than anyone else. Whoever tries everything at once ends up between two stools.`,
      check: R`?? A new industry grows by 40% a year. Any start-up can enter with 100,000. What return do you expect in the long run?
- High, because of growth
+ About the cost of capital, or less
= Without a wall competitors come until nothing more can be earned.
??
?? HHI rises through a merger from 1,600 to 2,300. Who will be interested?
+ The competition authority
- Only the shareholders
- Nobody
= A strong rise to a high level points to more market power. This is precisely what authorities check.
??
?? Printer makers sell printers cheaply and ink dearly. Which force does this change?
- Threat of new entrants
+ Power of the customers: once the printer is bought, they cannot simply switch.
- Power of the suppliers
= This is called switching costs. They turn a comparing customer into a captive one.
??`,
      traps: R`An indispensable product means high profits :: Water, flights and food are indispensable. Whoever can be replaced earns little.
A large market is a good market :: What matters is what part of it one can keep.
Few competitors means peace :: Two with high fixed costs and equal products can fight each other to the last cent.`,
      try: R`Shares: 35, 25, 15, 10, 10, 5. (a) HHI? (b) The first and the third merge. New HHI? (c) Verdict?
++ Solution
1. $1{,}225+625+225+100+100+25=2{,}300$.
2. $50^2+625+100+100+25=3{,}350$.
3. A rise of 1,050 (twice 35 times 15) in an already concentrated market. An authority would hardly permit it.
++`,
      sum: R`1. The industry often decides more about profits than the management.
2. Five forces compete for the profit: rivals, entrants, substitutes, suppliers and customers.
3. Growth attracts competitors, only barriers protect profits.
4. Concentration can be measured, but few competitors are no guarantee of peace.
5. Define an industry by what the customer would do instead.`,
      viz: { eqLife: root => { const S = t => 100 / (1 + Math.exp(-(t - 14) / 3.2)) - (t > 36 ? 1.9 * (t - 36) ** 1.15 : 0); G(root, 'The life of an industry', 'Schematic', { x: [0, 50, 'Years since the first product'], y: [-30, 110, 'Index'] }, [
        ['Sales', S, 'Sales', 'Slow beginnings, explosion, saturation, decline.'],
        ['Number of companies', t => 3 + 85 * Math.exp(-(((t - 13) / 6) ** 2)) + 10 / (1 + Math.exp(-(t - 15) / 2)), 'Companies', 'They come with growth, and there are too many. Around year 18 the shake-out begins.'],
        ['Return above cost of capital', t => -20 * Math.exp(-t / 4) + 18 * Math.exp(-(((t - 9) / 4) ** 2)) - 22 * Math.exp(-(((t - 19) / 3.5) ** 2)) + 14 / (1 + Math.exp(-(t - 25) / 2)), 'Profits', 'First losses, then a short golden age, a deep valley during the shake-out, and calm profits for the few survivors.']]); } }
    },
    company: {
      before: R`- What protects profits: [industry analysis](@equity:industry).`,
      ask: R`Two companies each earn **100** and want to grow by **6% a year**. **Lena's** company earns **24%** on new investments, **Otto's** only **8%**. Investors demand **8%**. **Which is worth more, and by how much?** Hint: with Otto growth is worth *nothing at all*.`,
      steps: R`### Step 1. Growth costs money
To earn 6 more next year, one must invest something today. How much depends on the return.
%% What must be put back?
\frac{6\%}{24\%}=25\% || Lena needs a quarter of her profit for the growth.
\frac{6\%}{8\%}=75\% || Otto needs three quarters.
%%

### Step 2. What is left for the owners?
Lena: 75. Otto: 25. Both grow at 6%.
%% Value
\frac{75}{0.08-0.06}=3{,}750 || Lena.
\frac{25}{0.08-0.06}=1{,}250 || Otto.
\frac{100}{0.08}=1{,}250 || Otto, if he did not grow at all and distributed everything!
%%
> **Growth creates value only if the return on new money is higher than what it costs.** At 8% against 8% it makes no difference. At 5% every step of growth *destroys* value.

The same profit, the same growth, a threefold value.

<viz eqGrow>

### Step 3. Where does a return of 24% come from?
Not from "good management" (competitors say this too). There are only a few mechanisms.
| Mechanism | Example | How does it end? |
|---|---|---|
| Lower costs through size or place | the only quarry for 100 km | new technology |
| Customers pay more for the brand | luxury watches | taste changes |
| Changing is a nuisance | hospital software | a standard makes it easy |
| Everyone is there because everyone is there (network) | payment cards | a new platform for the young |
| Law | patent | runs out |

Whoever says "advantage" must be able to say *which* and *how long*. One sees it in the figures: 24% for fifteen years means something holds others off. If it falls from 24 to 14, the wall has a hole, whatever the annual report says.

### Step 4. One customer under the magnifying glass
A subscription costs 10 a month, of which 6 remain after direct costs. A customer stays for 20 months on average. Winning one costs 80 in advertising.
%% Unit economics
6\cdot20=120 || What a customer brings.
\frac{120}{80}=1.5 || Per unit of advertising. Above 1 the business makes sense, 3 is considered good.
%%
If this figure is below 1, growing quickly makes the losses larger.

### Step 5. Why profits fluctuate more than sales
Sales 100, variable costs 40%, fixed costs 45, interest 5. What happens at ±10% sales?
| Sales | Operating profit | After interest |
|---|---|---|
| 90 | 9 | 4 |
| **100** | **15** | **10** |
| 110 | 21 | 16 |

10% more sales: +40% operating profit (**operating leverage**, from fixed costs), +60% profit before tax (plus **financial leverage**, from debt). Both work downwards in the same way.

### Step 6. What does the boss do with the money?
In ten years a chief executive decides on an amount as large as the entire company: reinvest, buy others, repay debt, distribute. Look back: What did the last three takeovers bring? Were shares bought back when they were cheap or when everyone was cheerful? This **capital allocation** says more than any interview.`,
      check: R`?? A company with a return of 6% on new projects and capital costs of 9% doubles its size in five years. The share price …
+ falls, compared with a company that stays small and distributes
- doubles
- rises in proportion to profit
= Profit grows, value does not. Each project takes 9 from the owners and gives back 6.
??
?? Fixed costs are high, variable ones low. What do you expect in a recession?
- Hardly any change
+ Profit collapses
= Fixed costs remain. This is why airlines and steelworks fall deepest.
??
?? A company earns 30% on capital and only 5% of its profit can be reinvested. What should it do with the rest?
- Buy another company at any price
+ Distribute it
- Hoard it
= If there are no more projects with a high return inside, the owners can use the money better.
??`,
      traps: R`Rising profits prove that management is good :: One can always buy rising profits with additional capital. Look at profit *per unit invested*.
Market leadership is an advantage :: It is usually the result of an advantage. Without one it is lost.
Growing companies are worth more :: Only if they earn more on new money than it costs.`,
      try: R`Profit 50, growth 4%, return on new capital 16%, capital costs 9%. (a) Which part of profit has to be reinvested? (b) Value? (c) Value without growth? (d) What is growth worth?
++ Solution
1. $4/16=25\%$.
2. $37.5/(0.09-0.04)=750$.
3. $50/0.09=556$.
4. 194.
++`,
      sum: R`1. Growth has to be paid for with reinvested profits, and the return on them decides how much.
2. Growth creates value only if this return exceeds the cost of capital.
3. High returns last only if a mechanism such as costs, brand, switching costs, network or law protects them.
4. Fixed costs and interest make profits fluctuate more than sales.
5. How management uses the money over many years is the most important track record.`,
      viz: { eqGrow: root => { const v = roi => g => 100 * (1 - g / roi) / (8 - g) ; G(root, 'What is growth worth?', 'Value of a company with a profit of 100 and capital costs of 8%', { x: [0, 6.5, 'Growth, % a year'], y: [0, 45, 'Value, hundreds'], fx: x => x.toFixed(0) }, [
        ['Return on new money 8%', g => v(8)(g), 'Otto', 'A horizontal line at 1,250. He may grow or not, it is all the same.'],
        ['24%', g => v(24)(g), 'Lena', 'With growth of 6% the value triples.'],
        ['6.7%', g => Math.max(0, v(6.7)(g)), 'Someone worse than Otto', 'The more this company grows, the less it is worth. At 6% more than half of its value is gone.']]); } }
    },
    approaches: {
      before: R`- Present value: [the time value of money](@quant:tvm).`,
      ask: R`A company owns **two buildings** worth 60 and has **debts of 20**. It earns **5 a year**, growing by 2%. Comparable companies cost **14 times** their profit. Investors demand 9%. You get three values: **40, 73 and 70**. The share price corresponds to **65**. **What do you do with three different answers?**`,
      steps: R`### Step 1. Three questions about a house
| Question about a house | For a company | Name |
|---|---|---|
| What would it cost to build it? | assets minus debts | **asset-based** |
| What rent does it bring in? | present value of future money | **absolute** (cash flow) |
| What did the neighbour's house cost? | comparison with similar ones | **relative** (multiples) |

There are no other families. Every method in this field is a relative of one of the three.

### Step 2. Calculate
%% Three values
60-20=40 || Assets minus debts.
\frac{5\cdot1.02}{0.09-0.02}=73 || Profits as if all were distributed, growing by 2% for ever.
14\cdot5=70 || At the neighbour's price.
%%

### Step 3. Read the *differences*
The most interesting result is not a number.
- **40 against 73**: the company is worth more than its parts. It earns more than two buildings alone could: customers, name, knowledge. If it were the other way round (assets 100, earnings value 60), one would have to ask why it is not sold in pieces.
- **73 against 70**: market and calculation agree, roughly. If the neighbours cost 25 times, perhaps the whole street would be too expensive. The comparison would never tell you.

### Step 4. How sure is the 73?
%% Small changes in the assumptions
\frac{5.15}{0.09-0.03}=86 || Growth of 3 instead of 2%.
\frac{5.05}{0.10-0.01}=56 || Demand of 10% and growth of 1%.
%%
Between 56 and 86 everything is defensible. So a price of 65 is neither cheap nor dear. One would buy only with a **margin of safety**, for example below 50.

<viz eqFoot>

### Step 5. Turn the question round
Instead of "what is it worth?" ask: "**what must happen for 65 to be right?**"
%% What is in the price?
65=\frac{5(1+g)}{0.09-g}\;\Rightarrow\;g=1.2\% || The market expects growth of 1.2%.
%%
Now you only have to judge whether 1.2% is plausible. This is easier than knowing the future. If the answer were "30% for 15 years", you would know enough.

### Step 6. Which method for whom?
| Company | Suitable |
|---|---|
| mature, stable dividends; banks | [dividends](@equity:ddm) |
| earns money but pays little out | [free cash flow](@equity:fcf) |
| makes losses, pays nothing, books are reliable | [residual income](@equity:residual) |
| property, mines, holding companies | assets |
| several different businesses | each part with its own method, then add up (**sum of the parts**) |
| quick overview | [multiples](@equity:multiples) |

### Step 7. Equity or everything?
Whoever buys the whole company also takes over its debts and its cash. **Enterprise value** = shares + debts − cash. Compare a flat with a mortgage: it costs what you pay the seller plus what you now owe the bank.`,
      check: R`?? Your model says 50, the price is 47. Buy?
- Yes, 6% too cheap
+ No, your model is not that precise.
= With an uncertainty of ±20% the price lies in the middle of your range.
??
?? All companies in an industry cost 40 times their profit, one costs 30 times. What does the relative method say, and what does it conceal?
+ The one is cheap relative to the others; it conceals that all may be too expensive.
- Nothing
- That the industry is good
= Relative valuation inherits the errors of the market. Technology shares in 2000 were the standard example.
??
?? Shares 80, debts 30, cash 10. Enterprise value?
+ 100
- 120
- 90
= 80 + 30 − 10. The buyer gets the cash immediately.
??`,
      traps: R`The most complicated method is the most accurate :: More steps contain more assumptions. The uncertainty lies in the inputs.
If model and price differ, the price is wrong :: First look for the error in yourself. Many others have calculated too.
Average the three values and you are done :: Averaging throws away the most valuable thing: the reason for the difference.`,
      try: R`Profit 8, no growth, demand 10%. Assets 100, debts 30. Neighbours cost 9 times. Price 60. (a) Three values? (b) What strikes you?
++ Solution
1. Earnings 80, assets 70, comparison 72.
2. All three lie between 70 and 80, the price at 60. That is a reason to look more closely: what does the market know that is not in the figures? If nothing is found, there is a margin of safety.
++`,
      sum: R`1. There are three ways of valuing: by assets, by future money, and by comparison.
2. Their differences are more instructive than their average.
3. Values react strongly to small changes in growth and required return, so think in ranges.
4. The best question is often what would have to happen for the present price to be right.
5. The method must suit the company, and enterprise value includes debts.`,
      sym: R`g | Growth g | By how much profit grows per year, for ever.`,
      viz: { eqFoot: root => W(root, 'The valuation at a glance', 'Lowest and highest reasonable value of each method (the bar shows the upper end)', [
        ['Assets', 'Buildings could bring in 55 to 65, minus 20 of debts.', 'Assets', '35 – 45', 52],
        ['Comparison', 'Neighbours cost 12 to 16 times.', 'Multiples', '60 – 80', 93],
        ['Future money', 'With different growth and return.', 'Cash flow', '56 – 86', 100],
        ['The price', '65 lies within two of the three ranges. No reason to act.', 'Market', '65', 76]]) }
    },
    ddm: {
      before: R`- The perpetuity with growth: [the time value of money](@quant:tvm).`,
      ask: R`A company has just paid a dividend of **2.00**. For the next **four years** it will grow by **12% a year**, after that by **4%** for ever. You demand **9%**. The share costs **50**. **What is it worth to you? And how much of it lies in the distant future that nobody can see?**`,
      steps: R`### Step 1. Start with a simple machine
A machine pays 5 next year and 2% more each year after that. Elsewhere you get 5%. Value: $5/(0.05-0.02)=167$. Why minus growth? Each year you *lose* 5% through waiting and *gain* 2% through the increase. A net 3% remain. A share is such a machine.
%% Gordon model
V_0=\frac{D_1}{r-g} || Next dividend, divided by required return minus growth.
%%

### Step 2. "But I will sell in three years"
Then somebody will buy from you. What do they pay? The present value of the dividends *after that*. So the value for you is: three dividends plus the present value of all others. The same. The holding period drops out.

### Step 3. Our company grows in two stages
With 12% growth forever the formula breaks down (12 is more than 9: it would become infinite). So calculate the lively years one by one.
| Year | Dividend | Worth today |
|---|---|---|
| 1 | 2.24 | 2.06 |
| 2 | 2.51 | 2.11 |
| 3 | 2.81 | 2.17 |
| 4 | 3.15 | 2.23 |
| **Together** | | **8.57** |

### Step 4. And the calm afterwards
%% The value at the end of year 4
D_5=3.147\cdot1.04=3.273 || The first dividend of the calm phase.
\frac{3.273}{0.09-0.04}=65.46 || Gordon, applied in year 4.
\frac{65.46}{1.09^4}=46.37 || Brought back to today.
8.57+46.37=54.94 || The value of the share.
%%
At 50 it is cheap to you. But look: **84% of the value lies after year 4.** This is normal. It only shows on what thin ice one stands.

### Step 5. How thin?
Growth in the calm phase of 4.5 instead of 4%: 60.3. 3.5%: 50.5. Half a point shifts the value by 8 to 10%. And the eternal growth can never exceed that of the economy, or the company would one day be larger than the world.

<viz eqDdm>

### Step 6. The other way round: what return is in the price?
At a price of 50, which $r$ makes the calculation come out right? By trial: **9.5%**. If you demand 9, buy. If you demand 11, don't. This is often the more honest question.

### Step 7. A gentle landing: the H-model
In reality growth does not drop overnight from 12 to 4 but gradually, say over eight years. A good approximation:
%% H-model
\frac{2\cdot1.04}{0.05}+\frac{2\cdot4\cdot(0.12-0.04)}{0.05}=41.6+12.8=54.4 || Value without the lively phase, plus half of the time (4 years) times the additional growth.
%%

### Step 8. "And if there is no dividend?"
Then the company keeps the money in order to pay more later. If it *never* pays anything, neither dividends nor buybacks nor through a sale, the share is indeed worthless. For companies without dividends use [free cash flow](@equity:fcf).`,
      check: R`?? r = 8%, g = 3%, next dividend 2.50. Value?
- 31
+ 50
- 83
= 2.50/0.05. If g were 4%, it would be 62.50: a quarter more.
??
?? The company pays out more from now on and so grows more slowly. New projects brought exactly 9% (= r). What happens to the value?
+ Nothing
- It rises
- It falls
= At a return equal to the required one it does not matter whether the money is distributed or reinvested. See [company analysis](@equity:company).
??
?? In a model 95% of the value comes from the terminal value. What do you do?
- Throw the model away
+ Be particularly careful with r and g and show a range
= For fast-growing companies this is normal. But the result then depends almost entirely on two numbers.
??`,
      traps: R`Use the dividend just paid in the formula :: The formula needs the *next* one: D₁, not D₀.
g can be as high as the past growth :: For ever only roughly as high as the economy, 2 to 4%.
A higher dividend makes the share more valuable :: Money paid out is missing in the company. What counts is what return it would have earned there.`,
      try: R`Dividend just paid 1.00, growth of 20% for two years, then 5%, required return 10%. Value?
++ Solution
1. $D_1=1.20$, $D_2=1.44$. Present values: $1.091+1.190=2.281$.
2. In year 2: $1.44\cdot1.05/(0.10-0.05)=30.24$. Today: $30.24/1.21=24.99$.
3. Together 27.27. Of this 92% are terminal value.
++`,
      sum: R`1. A share is a machine that pays growing dividends, and its value is their present value.
2. With constant growth the value is the next dividend divided by the required return minus growth.
3. With several stages one calculates the lively years individually and the calm ones with the formula.
4. Most of the value lies in the distant future, so small changes in the assumptions have large effects.
5. Solving for the return hidden in the price is often more honest than calculating a value.`,
      sym: R`V_0 | Value today | What the share is worth to you now.
r | Required return r | What you demand per year. Here 9%.
g | Eternal growth g | Growth of the dividend in the calm phase. Here 4%.
D_5 | Dividend in year 5 | The first one that grows by only 4%.`,
      viz: { eqDdm: root => { const pv = 8.5658, D4 = 3.14704, k = 1.09 ** 4; G(root, 'Half a point of growth', 'Value of the share for different growth in the calm phase', { x: [0, 7, 'Growth after year 4, %'], y: [0, 130, 'Value'], vline: 4 }, [
        ['The four lively years', () => pv, 'What can be foreseen', '8.57, whatever happens later.'],
        ['Total value', g => pv + D4 * (1 + g / 100) / (.09 - g / 100) / k, 'And the rest', 'At 4% growth 54.9, at 6% 87. The closer growth comes to the required return, the more the curve shoots up.'],
        ['Price', () => 50, 'The price of 50', 'It crosses the curve at 3.4%. So this is the growth the market expects if it also demands 9%.']]); } }
    },
    fcf: {
      before: R`- Perpetuity with growth and terminal value: [dividend discount models](@equity:ddm).
- Depreciation: machines lose value each year. This is counted as a cost, although no money flows.`,
      ask: R`You are thinking of buying a whole bakery chain. Sales **500**, operating costs **380**, depreciation **30**, tax **25%**, new ovens **45**, additional stock **10**, interest **12**, new loans **8**, debts **200**. The books show a profit of **58.5**. **How much could you really take out each year, and what is the chain worth?**`,
      steps: R`### Step 1. From sales to money that belongs to *everyone*
%% Free cash flow to the firm (FCFF)
500-380-30=90 || Operating profit.
90\cdot(1-0.25)=67.5 || After tax, as if there were no debts.
+30 || Depreciation back: it was a cost on paper, no money has left.
-45 || New ovens. This money has really left.
-10 || More flour and unpaid bills, since the business is growing.
67.5+30-45-10=42.5 || **Free**: available for lenders *and* owners.
%%
42.5, not 58.5. The profit in the books is not lying in the till.

### Step 2. And what belongs to *you*?
%% Free cash flow to equity (FCFE)
(90-12)\cdot0.75=58.5 || Profit after interest and tax.
58.5+30-45-10=33.5 || The same corrections.
33.5+8=41.5 || Plus the new loan: this money also comes to you.
%%

### Step 3. Two flows, two rates
| Flow | Belongs to | Discount with | Gives |
|---|---|---|---|
| FCFF 42.5 | lenders and owners | average cost for both (**WACC**), 8% | value of the *company* |
| FCFE 41.5 | owners | what *owners* demand, higher | value of the *shares* |

> Never mix them. It is the most frequent and most expensive error in the whole field.

### Step 4. The value
Suppose the flow grows by 3% for ever.
%% Company and shares
\frac{42.5\cdot1.03}{0.08-0.03}=875.5 || Value of the whole company.
875.5-200=675.5 || Minus the debts: this is what the shares are worth.
%%

### Step 5. The favourite trick
Somebody shows you the calculation without new ovens beyond the replacement of worn-out ones and without additional stock: free cash flow 67.5, still 3% growth. Value: **1,390 instead of 876**. An eternally growing company that no longer invests! Always check: *does the investment match the growth assumed?*

<viz eqFcf>

### Step 6. The tail wags the dog
If one forecasts three years individually and then uses the formula, 87% of the value lies in the terminal value. This is not an error, companies live long. But it obliges you to look at the *last* year of the forecast with particular care: are the margins normal? Or is it a boom year, continued for ever?

### Step 7. When which one?
- **FCFF** if the debt ratio changes: new loans and repayments make FCFE jump wildly.
- **FCFE** if the debt ratio is stable.
- **Neither** for banks: for them, debts are raw material. There use dividends or [residual income](@equity:residual).`,
      check: R`?? A company sells more on credit, and customers pay later. Profit rises. Free cash flow …
- rises just as much
+ may fall, because money is tied up in unpaid bills
- does not change
= Working capital rises. Many fast-growing companies went bankrupt with excellent profits.
??
?? FCFF is discounted with the return demanded by the owners (12%) instead of the WACC (8%). The value is then …
+ too low
- too high
- right
= The flow also belongs to the lenders, who are content with less.
??
?? Depreciation is raised by 10, tax 25%, everything else stays the same. FCFF?
- Falls by 10
- Unchanged
+ Rises by 2.5
= Depreciation itself is not a flow of money, but it saves tax: 10 · 25%.
??`,
      traps: R`Interest has to be deducted for the FCFF :: No, the lenders belong to "everyone". Their tax advantage is contained in the WACC.
EBITDA is a cash flow :: It ignores tax, new machines and stock. "Does the tooth fairy pay for the machines?" asked Warren Buffett.
Free cash flow has to be positive :: Growing companies invest more than they earn. The question is at what return.`,
      try: R`Operating profit 200, tax 30%, depreciation 50, investment 80, additional working capital 20, WACC 10%, growth 4%, debts 300, 50 shares. (a) FCFF? (b) Value of the company? (c) Per share?
++ Solution
1. $140+50-80-20=90$.
2. $90\cdot1.04/(0.10-0.04)=1{,}560$.
3. $(1{,}560-300)/50=25.20$.
++`,
      sum: R`1. Free cash flow is what can be taken out without harming the business.
2. Start with profit, add depreciation, deduct investments and additional working capital.
3. FCFF belongs to all providers of capital and is discounted at the WACC, FCFE belongs to the owners and at their required return.
4. Growth without investment is an error that greatly inflates the value.
5. Most of the value lies in the terminal value, so the last forecast year must be a normal one.`,
      viz: { eqFcf: root => W(root, 'From sales to free money', 'The bakery chain', [
        ['Sales', 'Everything the customers pay.', 'Sales', '500', 100],
        ['Flour, wages, rent', '380 go at once.', 'After operating costs', '120', 24],
        ['Tax', '25% of 90 (after depreciation of 30).', 'After tax', '97.5', 19.5],
        ['Ovens', 'New ones for 45.', 'After investment', '52.5', 10.5],
        ['Stock', 'And 10 are tied up in flour and unpaid bills.', 'Free cash flow', '42.5', 8.5]]) }
    },
    multiples: {
      before: R`- The Gordon model: [dividend discount models](@equity:ddm).
- Enterprise value: [approaches to valuation](@equity:approaches).`,
      ask: R`Two companies in the same industry each earn **1.00 per share**. **Snail** costs **8.57**, **Hare** **20**. Both distribute 60% of their profits, and investors demand 9% from both. A colleague says: "Snail is less than half the price. A bargain!" **What does the price of 20 say about Hare, and who is cheap?**`,
      steps: R`### Step 1. The price per square metre
**P/E** = price divided by earnings: 8.6 and 20. This is like the price per square metre of a flat: quick, understandable, and no verdict. A flat by the sea costs more per square metre than one next to a motorway, and yet can be the better purchase.

### Step 2. What is hidden in the multiple
Take Gordon and divide by the earnings.
%% The justified P/E
P_0=\frac{D_1}{r-g} || The value of a share.
\frac{P_0}{E_1}=\frac{D_1/E_1}{r-g}=\frac{0.60}{0.09-g} || 60% of earnings are distributed.
%%
Three things determine it: payout, risk (in $r$) and growth.

### Step 3. Insert
| Growth | Justified P/E |
|---|---|
| 2% | $0.60/0.07=8.6$ |
| 4% | $0.60/0.05=12$ |
| 6% | $0.60/0.03=20$ |

So Snail is *exactly* right if it grows by 2%, and Hare if it grows by 6%. Neither is cheap. **The multiple is not an answer but a question: what growth would justify it, and do I believe in it?**

<viz eqPe>

### Step 4. Which denominator?
| Multiple | Advantage | Danger |
|---|---|---|
| **P/E** (earnings) | what owners care about | accounting, one-off items, losses |
| **P/B** (book value) | stable, good for banks | brands and knowledge are missing |
| **P/S** (sales) | always positive, hard to manipulate | ignores whether anything is earned |
| **P/CF** (cash flow) | closer to money | which cash flow? |
| **EV/EBITDA** | independent of debts | ignores necessary investment |

### Step 5. Above and below must fit
The price belongs to the *owners*, so it needs a figure *after* interest. The enterprise value belongs to *all*, so it needs one *before* interest. Two identical hotels, EBITDA 10 each. A has no debts and costs 100. B has debts of 60 and its shares cost 40.
%% Same hotel, different picture
\frac{100}{10}=\frac{40+60}{10}=10 || EV/EBITDA: equal, as it should be.
%%
With "price/EBITDA" B would look like a bargain at 4.

### Step 6. The trap at the top
A steel producer: boom year earnings 10, price 60, P/E **6**. Crisis year: earnings 0.5, price 30, P/E **60**. If one follows the P/E, one buys at the top and sells at the bottom. For cyclical companies, use the average earnings of a whole cycle: at 4, the P/E is 15 at the top and 7.5 at the bottom. Now it says what it should.

### Step 7. How to compare properly
1. Find really similar companies (growth, risk, return, not just the same industry).
2. Take the **median**, one outlier ruins the mean.
3. Correct for differences: higher growth, higher multiple.
4. Ask whether the whole industry is too expensive.`,
      check: R`?? Payout 50%, required return 10%, growth 5%. Justified P/E?
- 5
+ 10
- 20
= 0.50/0.05.
??
?? Interest rates rise by one point, everything else stays the same. Which company's P/E falls most?
+ That of the fast-growing one
- That of the slow-growing one
- Both the same
= With 6% growth, r from 9 to 10% makes 20 into 15 (−25%). With 2%, 8.6 becomes 7.5 (−12.5%).
??
?? Two companies have a P/E of 15. One has high debts. What is a fairer comparison?
- P/B
+ EV/EBITDA
- Dividend yield
= Debts increase earnings per share and risk at the same time. EV/EBITDA looks at the business before financing.
??`,
      traps: R`A P/E of 20 means that I get my money back in 20 years :: Only without growth and if everything were distributed. It is a statement about growth, risk and payout.
A low P/E is cheap :: Often it means that the market expects falling earnings.
The PEG ratio (P/E divided by growth) settles the matter :: It ignores risk and payout and assumes a straight line where there is a curve.`,
      try: R`P/E 18, payout 45%, required return 8%. (a) What growth is in the price? (b) You believe in 6%. What is the justified P/E?
++ Solution
1. $0.45/(0.08-g)=18$, so $0.08-g=0.025$ and $g=5.5\%$.
2. $0.45/0.02=22.5$. A quarter higher than now.
++`,
      sum: R`1. A multiple compares a price with a quantity such as earnings, sales or cash flow.
2. Behind a P/E ratio stand payout, required return and growth.
3. A high multiple asks for a reason and a low one too, neither is a verdict.
4. Price goes with figures after interest, enterprise value with figures before interest.
5. For cyclical companies use average earnings, or the multiple misleads at every turning point.`,
      sym: R`P_0 | Price today | Price of one share.
E_1 | Earnings next year | Profit per share expected for the coming year.
r | Required return r | What investors demand per year. Here 9%.
g | Growth g | How fast earnings and dividends grow for ever.`,
      viz: { eqPe: root => G(root, 'Which P/E is justified?', '60% of earnings are distributed', { x: [0, 7, 'Growth, % a year'], y: [0, 40, 'P/E'], vline: 6 }, [
        ['Required return 9%', g => 60 / (9 - g), 'An ordinary company', 'At 2% growth 8.6, at 6% exactly 20. The curve becomes steeper and steeper.'],
        ['Required return 11%', g => 60 / (11 - g), 'A riskier one', 'With the same growth it deserves a much lower multiple: at 6% only 12.'],
        ['Required return 7.5%', g => 60 / (7.5 - g), 'A very stable one', 'At 6% growth it would be 40. Small differences in risk have large effects.']]) }
    },
    residual: {
      before: R`- Present value and terminal value: [dividend discount models](@equity:ddm).
- **Book value**: what the owners have put in and left in the company.`,
      ask: R`Your brother-in-law's shop contains **100** of your money and makes a profit of **15** a year. Investors demand **10%** for such a risk. **How much is the shop worth?** The interesting thing: you already know most of the answer today, without any forecast.`,
      steps: R`### Step 1. Profit is not yet a success
The accountant deducts the interest for the bank, but nothing for *your* 100. You, however, could have earned 10 elsewhere.
%% Residual income
0.10\cdot100=10 || What your money would have earned elsewhere.
15-10=5 || The real success: what is *above* it.
%%
With a profit of 8 the shop would have made a "loss" of 2, although the books show a profit.

### Step 2. A simple thought
If the shop always earned exactly 10, what would it be worth? Precisely 100: you would get exactly what you demand. So everything above comes from the *excess*.
> **Value = what is in it + present value of all future excess profits.**

%% The formula
V_0=B_0+\sum\frac{RI_t}{(1+r)^t} || Book value plus discounted residual incomes.
%%

### Step 3. How long does the excess last?
This is the decisive question. Competitors see the 15% and open shops too. A **persistence factor** ω says what part is left each year.
| ω | Meaning | Value |
|---|---|---|
| 0 | next year everything has been competed away | $100+\frac{5}{1.10}=104.5$ |
| **0.6** | 60% is left each year: 5, 3, 1.8, … | $100+\frac{5}{1.10-0.6}=110$ |
| 1 | for ever (without growth) | $100+\frac{5}{0.10}=150$ |

On average over many companies about 0.6 has been measured. Strong brands: more. Extraordinarily high returns: less.

<viz eqRi>

### Step 4. The same result as with dividends?
Let the shop distribute 60% of its profit (9) and reinvest 40%, at 15% for ever. Growth: $0.4\cdot15\%=6\%$.
%% Two ways
\frac{9}{0.10-0.06}=225 || Dividends (Gordon).
100+\frac{5}{0.10-0.06}=225 || Book value plus growing excess.
%%
Identical, as it must be. Then why another method?

### Step 5. The advantage: where the uncertainty lies
In the dividend model 80 to 90% of the value lies in the distant future. Here a large part (100 of 110) is *in the books today*. Only the smaller remainder is estimated. In addition it works for companies that pay no dividend, or whose free cash flow is negative for years. And it forces one to say openly how long an advantage lasts.

### Step 6. Its relative in companies: EVA
The same idea for all providers of capital: operating profit after tax minus WACC times capital employed. Many firms pay their managers according to it, so that they do not treat capital as free.

### Step 7. The weak point
It trusts the books. If a change in value goes directly into equity, bypassing the income statement (for example currency differences), a part is missing. The condition is called **clean surplus**: new book value = old + profit − dividend. Where brands and software are not in the books, the return on equity looks too high.`,
      check: R`?? A company earns 7% on its equity, investors demand 10%. Its value relative to the books?
- Above
+ Below
- Equal
= The excess is negative. Every year it takes something from its owners compared with the alternative.
??
?? Equity 400, profit 50, required return 12%. Residual income?
- 50
+ 2
- −2
= 50 − 48. A profit of 50 looks good, but hardly more than what was demanded.
??
?? A pharmaceutical company: patent runs out in two years. ω?
+ Low after the expiry
- Close to 1
= The excess rests on the patent. One would calculate two years individually and then use a low persistence.
??`,
      traps: R`A company with a profit creates value :: Only if the profit exceeds what the owners could have got elsewhere.
Residual income gives a higher value than dividends :: With the same assumptions both give the same. If they differ, there is a contradiction in the assumptions.
Book value is the value of the assets on sale :: It is what was once paid minus depreciation.`,
      try: R`Book value 50, return on equity 18%, required return 12%, persistence 0.5. (a) First residual income? (b) Value? (c) Ratio of value to book?
++ Solution
1. $(0.18-0.12)\cdot50=3$.
2. $50+3/(1.12-0.5)=50+4.84=54.84$.
3. 1.10.
++`,
      sum: R`1. Residual income is profit minus what the owners could have earned elsewhere.
2. A company is worth its book value plus the present value of all future residual incomes.
3. How long the excess lasts is expressed openly by the persistence factor.
4. With the same assumptions the result equals that of the dividend model, but more of it is known today.
5. The method depends on honest books, that is, on clean surplus accounting.`,
      sym: R`V_0 | Value today | What the shop is worth.
B_0 | Book value today | What the owners have put in and left in it. Here 100.
RI_t | Residual income in year t | Profit minus the required return on the book value.
r | Required return r | What owners demand per year. Here 10%.
t | Year t | Number of years from now.`,
      viz: { eqRi: root => G(root, 'How long does the excess last?', 'Residual income in each year, 5 in the first', { x: [1, 15, 'Year'], y: [0, 6, 'Residual income'], fy: v => v.toFixed(0) }, [
        ['ω = 1', () => 5, 'For ever', 'Nobody ever copies the business. Value 150.'],
        ['ω = 0.6', t => 5 * .6 ** (t - 1), 'The average', 'After three years only 1.8 are left. Value 110.'],
        ['ω = 0.9', t => 5 * .9 ** (t - 1), 'A strong brand', 'It takes seven years until half has gone. Value 125.']]) }
    },
    private: {
      before: R`- Three approaches to valuation: [approaches](@equity:approaches).
- Free cash flow: [free cash flow](@equity:fcf).`,
      ask: R`A brewery is for sale. The books show an operating profit of **300**. The owner pays himself a salary of **40**, although a manager would cost **120**. The building belongs to him, rent is **24** below the market. The family car (**12** a year) runs through the company. You could buy **100%** or **10%**. **Is 10% worth a tenth?** Not even nearly.`,
      steps: R`### Step 1. What would a stranger earn?
%% Normalise
300-80=220 || A manager costs 80 more than the owner has taken.
220-24=196 || The rent that a stranger would have to pay.
196+12=208 || The car has nothing to do with beer.
%%
Not 300 but **208**. A third of the profit was unpaid work and a gift from the owner to himself.

### Step 2. What return does one demand?
Compare with a listed brewery and add what is worse here.
| Building block | |
|---|---|
| Riskless rate | 3% |
| Premium for shares | 5% |
| Small company | 4% |
| Three customers bring half of sales, everything depends on the owner | 3% |
| **Together** | **15%** |

### Step 3. The value of the whole
After tax of 25% and with investment equal to depreciation, 156 are free. Growth 3%.
%% Income approach
\frac{156\cdot1.03}{0.15-0.03}=1{,}339 || For somebody who gets everything and can decide everything.
%%
As a check: similar breweries were sold for 6 to 7 times operating profit: $6.5\cdot208=1{,}352$. This fits.

### Step 4. And 10%?
Whoever holds 10% cannot replace the manager, cannot fix a dividend, cannot sell the building. And nobody is waiting to take over these 10%.
%% Two discounts, one after the other
10\%\cdot1{,}339=133.9 || A tenth of the whole.
133.9\cdot(1-0.20)=107.1 || **No control**: minus 20%.
107.1\cdot(1-0.25)=80.3 || **Hard to sell**: minus 25% of the remainder.
1-0.80\cdot0.75=40\% || Together 40%, not 45: discounts are multiplied.
%%

<viz eqPriv>

### Step 5. The most important question comes first: what for?
| Purpose | Definition of value | For the brewery, for example |
|---|---|---|
| Tax, inheritance | **fair market value**: two arbitrary well-informed people | 1,300 |
| Sale to a competitor | **investment value**: for this buyer, with savings | 2,100 |
| Divorce | depends on the law, often without discount | 1,339 |
| Loan | what would be left on a sale | 800 |

All four are right. Whoever gives a value without a purpose has not finished their work.

### Step 6. Beware of the starting point
Published multiples of listed companies apply to *small holdings that can be sold at once*. Multiples from takeovers contain a *control premium*. Before applying a discount one has to know which kind of value one started from. Otherwise one deducts something that was never in it.`,
      check: R`?? The owner pays rent of 50 to himself, the market rent is 30. How do you correct the profit?
+ Plus 20
- Minus 20
- Not at all
= A stranger would only pay 30. The profit was too low.
??
?? 30% control discount and 20% marketability discount. Together?
- 50%
+ 44%
- 25%
= 1 − 0.7 · 0.8 = 0.44.
??
?? Why would a competitor pay more than a financial investor?
- Because it has more money
+ Because it saves double administration and can use the sales network
= Synergies exist only for this buyer. Hence investment value is higher than fair market value.
??`,
      traps: R`The profit in the tax return is the starting value :: Private companies are run so as to pay little tax. Normalise first.
A discount of 40% is unfair :: It describes what one can do with the holding. Whoever cannot decide or sell has less.
One takes the multiples of listed companies :: They are larger, more diversified and can be sold in a second.`,
      try: R`Operating profit 90, owner's salary 30 too high, private flat 10 as an expense. No tax, no growth, required return 20%. (a) Normalised profit? (b) Value of 100%? (c) Value of 5% with discounts of 15% and 30%?
++ Solution
1. $90+30+10=130$.
2. 650.
3. $32.5\cdot0.85\cdot0.70=19.3$.
++`,
      sum: R`1. First normalise: what would a stranger earn who runs the business in the usual way?
2. The required return contains additional premiums for size, dependence and special risks.
3. A small holding is worth less than its share, since it brings neither control nor a quick sale.
4. Discounts are multiplied, and one has to know what they start from.
5. The purpose determines the definition of value, so several values can be right at once.`,
      viz: { eqPriv: root => W(root, 'From the books to your 10%', 'The brewery', [
        ['In the books', 'Operating profit of 300 at 6.5 times. This is how the owner would like to calculate.', '10% of 6.5 · 300', '195', 100],
        ['Normalised', 'A stranger earns only 208.', '10% of the real value', '134', 69],
        ['Without control', 'You may vote, but it changes nothing.', '− 20%', '107', 55],
        ['Hard to sell', 'And whoever wants to get out has to look for a long time.', '− 25%', '80', 41]]) }
    },
  });
})();
