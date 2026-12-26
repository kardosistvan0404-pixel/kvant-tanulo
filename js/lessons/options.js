/* Vezetett leckék az opciós modulok köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, max = Math.max;
  const N = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), p = Math.exp(-x * x / 2) / 2.506628 * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  const bs = (S, K = 100, T = 1, s = .2, r = .05) => { const v = s * Math.sqrt(T), d = (Math.log(S / K) + r * T) / v + v / 2; return S * N(d) - K * Math.exp(-r * T) * N(d - v); };
  KT.lessons('options', {
    types: {
      before: R`- You know what a **share** is and that its price changes every day.
- You know that money can be borrowed and invested at an interest rate.

Nothing else is needed. This is the first lesson on options.`,
      ask: R`A share costs 100 today. A bank shows you eight contracts on this same share, all running for one year. Their prices lie between 5.32 and 17.22. It is the same share, the same year and the same bank. **Why does one contract cost three times as much as another?**

By the end of the lesson you can answer this for every line of the bank's list, without any formula, just by asking what the contract lets you do.`,
      like: R`Think of **train tickets**. All of them take you to the same town. Still one costs 20 and another 70. The cheap one is valid on one train only. The dear one is valid on any train of the day, may be returned, and may be passed on to a friend. Nobody asks why it is dearer: *you are allowed to do more with it.*

Options are tickets of this kind. The town is always the same (the share), and only the rules on the back of the ticket differ. In this lesson you learn to read the back of the ticket.`,
      steps: R`We take one ordinary contract, learn to read it, and then change **one** property at a time. After each change we ask a single question: did the holder gain or lose something?

### Step 1. Read the contract
The first line of the list says: *European call, exercise price 100, one year, 10.45*. In words: you pay 10.45 today. In one year, and only then, you may buy the share for 100. You do not have to.
- The share costs 130 then: you buy for 100 something that is worth 130. The right brings you 30.
- The share costs 80 then: you would not pay 100 for it. You let the right lapse. It brings you 0, never less.

### Step 2. Find the other side
Your 10.45 went to somebody. This person, the writer, has to deliver the share for 100 if you ask for it. If the share costs 130, the writer loses exactly the 30 that you receive. The writer never has a choice. **The holder decides, the writer obeys**, and the premium is the pay for obeying.

### Step 3. Split the price in two
Suppose the share already stands at 112 and the contract costs 18.
%% What are you paying 18 for?
112-100=12 || What the right would bring if you could use it right now. This is the **intrinsic value**.
18-12=6 || The rest. You pay it for what may still happen until the end: the **time value**.
\text{price}=\text{intrinsic value}+\text{time value} || True for every option. On the last day nothing can happen any more, so the time value is zero.
%%

### Step 4. Change one property at a time
Now go through the figure. Every step changes one thing in the ordinary contract. Cover the explanation, and guess first whether the price goes up or down.

<viz optTypes>

### Step 5. The rule behind the list
You have used the same thought eight times:

> Every additional freedom of the holder makes an option dearer or leaves its price unchanged. Every additional condition makes it cheaper or leaves it unchanged.

With this rule you can place a contract that you have never seen. What does it let you do that the ordinary one does not? What does it take away?`,
      map: R`| On the ticket | Kind of option | Price against the ordinary one |
|---|---|---|
| Valid on one train only | European | the starting point |
| Valid on any train of the day | American | dearer or equal |
| Valid on a few named trains | Bermudan | in between |
| Not valid if you have changed trains in one certain town | barrier (knock-out) | cheaper |
| You pay the average fare of the month | Asian | cheaper |
| At the end of the day you may choose the best train | lookback | much dearer |
| The one who has to run the train | the writer | *receives* the money |

**Intrinsic value and time value on the platform.** Your ticket fixes a fare of 100, and today's fare at the counter is 112. If you travelled now, the ticket would save you 12: the intrinsic value. But the ticket is still valid for months, and the fare may rise further. For this chance people pay another 6: the time value. When the last train is in the station, there is no chance left, only what the ticket saves now.

> Where the picture stops being true: a train ticket is used up when you travel. Most options are never "travelled" at all. They are sold on before the last day or settled in money, just like a ticket whose fare difference is paid out.`,
      check: R`?? You have sold a put with an exercise price of 100. The share falls to 70. What happens?
- You may sell the share for 100.
- Nothing, because you can let the right lapse.
+ You have to buy the share for 100, although it is worth 70.
= The holder of the put has the right to sell for 100, and uses it. You are the writer, so you must buy. You lose 30 minus the premium that you received.
??
?? An American and a European call have the same exercise price and the same expiration date. Which statement is always true?
+ The American one costs at least as much.
- The American one costs more.
- They cost the same.
= Freedom can never hurt, so it cannot be cheaper. But it need not be dearer either: for a call on a share without dividends the additional freedom is worth nothing.
??
?? The share is at 95, the call with exercise price 100 costs 7. How large is its time value?
- 2
+ 7
- 12
= Using the right now would bring nothing, because the share is cheaper in the market. The intrinsic value is 0 (never negative), so the whole price of 7 is time value.
??`,
      traps: R`"Short call" means a right to sell :: No. It means that you have *sold* somebody the right to buy. The right to sell is a put. *Call* and *put* name the right, *long* and *short* tell on which side of it you are.
American options are traded in America, European ones in Europe :: The names only tell when the right may be used: at any time, or only at the end.
Out of the money means worthless :: It means only that using it now would bring nothing. There is still time, so the price is positive.
A warrant is just an option with another name :: If the company itself wrote it, new shares are created at exercise and each old share is worth a little less. With an ordinary option nothing changes for the company.`,
      try: R`A bank offers you this contract on a share at 100: *on four fixed dates during the year you may buy at 100; but if the share ever costs 130 or more, the contract ends without payment.* Name the two changes compared with the ordinary call. In which direction does each push the price?
++ Solution
1. Four exercise dates instead of one make it a **Bermudan** option. This is an additional freedom, so the price does not fall. Without dividends the freedom is worth nothing for an ordinary call. Here it is worth something, because you can take your money before the barrier is reached.
2. The end at 130 is a **knock-out barrier**. It takes away the best outcomes and makes the contract much cheaper. With a single date at the end, the contract would cost only 3.33 instead of 10.45.
3. Together: a calculation gives about 7.70, clearly more than 3.33 and still less than 10.45. The two changes pull in opposite directions, and you could name both directions without calculating.
++`,
      sum: R`1. An option is a right for the holder and a duty for the writer, and the premium pays for the duty.
2. A call is the right to buy, a put the right to sell, and each of them can be bought or sold.
3. The price consists of intrinsic value, which exercise would bring now, and time value, which pays for what may still happen.
4. Kinds of options differ in the right, the date, the underlying, the settlement, the writer and the importance of the path.
5. More freedom for the holder never makes an option cheaper, and more conditions never make it dearer.`,
      terms: R`writer | The seller of an option. Receives the premium and must do what the holder decides.
premium | The price of the option, paid once at the start.
intrinsic value | What exercise would bring right now. Never below zero.
time value | The part of the price above the intrinsic value. It pays for what may still happen until expiration.`,
      viz: { optTypes: root => KT.tools.walk(root, 'One property changes, everything else stays the same', 'Share 100, exercise price 100, one year, interest 5%, volatility 20%', [
        ['The ordinary call', 'The right to buy at 100 after exactly one year. This is our yardstick.', 'European call', '10.45', 61],
        ['Turn the right around', 'The right to <b>sell</b> at 100. It is cheaper, because a share grows on average (at least with the interest), which helps the buyer and hurts the seller.', 'European put', '5.57', 32],
        ['More freedom in time', 'The same put, but it can be used on any day. If the share falls very low early, you take the money at once and earn interest on it. This freedom costs 0.52 more.', 'American put', '6.09', 35],
        ['A step instead of a slope', 'You receive 10 if the share ends above 100, and nothing otherwise. The large gains are missing, and so the price is low.', 'Digital call, pays 10', '5.32', 31],
        ['Average instead of the last price', 'What counts is the average price during the year. An average fluctuates less than a single price, so large gains are rarer.', 'Asian call', '5.78', 34],
        ['An additional condition', 'The contract dies as soon as the share touches 90. A condition takes something away, so it must be cheaper than the ordinary call.', 'Knock-out call at 90', '8.67', 50],
        ['A look back', 'You may buy at the <b>lowest</b> price of the whole year. No regret about the wrong moment any more, and this is by far the dearest contract.', 'Lookback call', '17.22', 100],
        ['The whole list', 'Now read the list once more from top to bottom. For each line you can say what the holder gained or lost against the first line. That is the answer to the question from the beginning.', 'Both rights together (straddle)', '16.02', 93]]) }
    },
    payoff: {
      before: R`- The four positions: call and put, each bought or sold. See [the kinds of options](@options:types).
- You can read a simple diagram: a value on the horizontal axis, a result on the vertical one.`,
      ask: R`A share costs 50. Two contracts are offered, both with an exercise price of 50 and three months to run:

| Contract | Price today |
|---|---|
| Call: the right to buy at 50 | 4 |
| Put: the right to sell at 50 | 3 |

**From which share price on do you really earn money, and how much can go wrong?** The question has four answers, one for each position. We work out the first one in full, and the other three then follow almost by themselves.`,
      like: R`A bicycle shop sells you a **voucher for 4**: with it you may buy a certain bicycle for 50 in three months, whatever its price is then.

- The bicycle costs 60 then: the voucher saves you 10. You paid 4 for it, so you are 6 better off.
- It costs 52: the voucher saves only 2. You *still use it*, although you are 2 worse off than without the whole story. Throwing it away would cost you the full 4.
- It costs 40: you buy the bicycle without the voucher and throw the voucher away.

The voucher is a call. The put is the opposite paper: a second-hand dealer **promises to take your bicycle for 50**, however old it looks by then. Move the price and watch all four people: the two who bought a paper, and the two who sold it.

<viz optShop>`,
      steps: R`### Step 1. Go through some final prices
Do not start with a formula. Ask what a sensible holder of the **call** does at different final prices.
| Share at the end | What do you do? | Payoff | Minus premium | Profit |
|---|---|---|---|---|
| 40 | let it lapse | 0 | −4 | **−4** |
| 50 | makes no difference | 0 | −4 | **−4** |
| 52 | buy at 50, worth 52 | 2 | −4 | **−2** |
| 54 | buy at 50, worth 54 | 4 | −4 | **0** |
| 60 | buy at 50, worth 60 | 10 | −4 | **+6** |

Look at the line with 52. You use the right although you end with a loss. This is correct: without using it, you would lose 4 instead of 2. The premium is gone in any case, so it must not influence the decision.

### Step 2. Turn the table into a formula
%% From the table to one line
S_T>K:\ \ S_T-K || Above the exercise price you buy for K and own something worth the final price.
S_T\le K:\ \ 0 || Otherwise you do nothing.
\text{payoff}=\max(S_T-K,\,0) || Both lines at once: take the larger of the two numbers. The sign "max" does nothing else.
\text{profit}=\max(S_T-K,\,0)-c || The premium is paid in every case, so it is deducted in every case.
S_T-K-c=0\ \Rightarrow\ S_T=K+c || Break-even: set the profit to zero. Here 50 + 4 = 54.
%%

### Step 3. Draw it, then mirror it, then turn it
<viz optFour>

### Step 4. Check with one number
Take a final price of 44 and read all four positions: long call −4, short call +4, long put 6 − 3 = +3, short put −3. The two call results add up to zero, and so do the two put results. This must be so at every price, because the money only moves between buyer and writer.`,
      map: R`| In the shop | Sign | Our number |
|---|---|---|
| Price printed on the voucher | $K$ | 50 |
| Price of the bicycle in three months | $S_T$ | unknown |
| Price of the voucher | $c$ | 4 |
| What the voucher saves you | $\max(S_T-K,\,0)$ | 10 if the bicycle costs 60 |
| Bicycle price at which you have your money back | $K+c$ | 54 |

The strange sign $\max$ is nothing but **the drawer into which you put a useless voucher**. The saving $S_T-K$ could be −10, but nobody forces you to use the voucher, so the worst value is 0.

**The shop has the mirror image.** What you save, the shop loses. It kept your 4 in every case, and for this it must stand by its promise on the day on which the bicycle costs 90.

> Where the picture stops being true: a shop hands out vouchers to bring in customers and does not mind the loss. The writer of an option wants to earn with the 4 and has no other business that would pay for the damage.`,
      check: R`?? A put with exercise price 50 was bought for 3. At the end the share costs 48. What is right?
- Do not use it, because you make a loss anyway.
+ Use it: the payoff is 2 and the loss shrinks to 1.
- Use it: the profit is 2.
= Payoff 50 − 48 = 2. Minus the premium of 3 this is −1. Without exercise you would lose 3.
??
?? Which position can lose more than any amount you name in advance?
- Long put
- Short put
+ Short call without owning the share
= A share price has no upper limit, and the writer of the call must deliver at 50. The short put can lose at most 47, because a price cannot fall below zero: 50 − 3.
??
?? The call costs 6 instead of 4. What happens to the diagram of the profit?
+ The whole line moves down by 2, and the break-even point moves from 54 to 56.
- The kink moves to 52.
- The slope becomes flatter.
= The kink lies at the exercise price, which has not changed. The premium only shifts the height.
??`,
      traps: R`If the share rises, the call earns money :: Only if it rises by more than the premium. With a rise from 50 to 53 the holder still loses 1.
I should not exercise, because the option cost more than it brings :: Past costs are gone. Compare only what happens *from now on* with and without exercise.
The writer of a put bets on rising prices :: It is enough if the price does not fall much. The writer earns the same 3 whether the share stands still or doubles.`,
      try: R`A share costs 20. You **sell** a put with exercise price 18 for 1.20. (a) Where is your break-even point? (b) What do you earn at 25, at 17 and at 10? (c) What is your largest loss?
++ Solution
1. Profit of the short put: $1.20-\max(18-S_T,\,0)$.
2. Break-even: $18-1.20=16.80$.
3. At 25: +1.20. At 17: $1.20-1=+0.20$. At 10: $1.20-8=-6.80$.
4. Largest loss: the share becomes worthless, $1.20-18=-16.80$.
++`,
      sum: R`1. The payoff is what the option brings at the end, and it is never negative for the holder.
2. The profit is the payoff minus the premium, so the whole line moves down by the premium.
3. The kink always lies at the exercise price, the break-even point is the premium further out.
4. Buyer and writer have mirror images, and their results add up to zero at every price.
5. Whether to exercise depends only on the payoff, never on the premium already paid.`,
      viz: { optShop: root => { const C = KT.scenes.C, p = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(0); KT.scenes.bars(root, { title: 'Four people and one bicycle', note: 'Exercise price 50, the call costs 4, the put 3. Profit of each person at the end.', signed: true, max: 26, sliders: [['s', 'Price at the end', 30, 75, 1, 52, v => v.toFixed(0)]],
        rows: v => { const c = Math.max(v.s - 50, 0) - 4, q = Math.max(50 - v.s, 0) - 3; return [['Bought the voucher (long call)', c], ['Sold the voucher (short call)', -c], ['Has the promise to sell at 50 (long put)', q], ['Gave this promise (short put)', -q]].map(r => [r[0], r[1], p(r[1]), r[1] < 0 ? C.bad : C.ok]); },
        out: v => `<span>${v.s > 54 ? 'The voucher has paid for itself.' : v.s > 50 ? 'The voucher is used, but it has not paid for itself.' : 'The voucher goes into the drawer.'}</span><span>Buyer and seller together are always at zero.</span>` }); }, optFour: root => KT.tools.curves(root, 'Four positions, one after the other', 'Exercise price 50, call premium 4, put premium 3', { x: [30, 70, 'Share price at expiration'], y: [-20, 20, 'Result'] }, [
        ['Payoff of the call', S => max(S - 50, 0), 'What the call brings at the end', 'Flat up to 50, because you do not use the right. From 50 on it rises by 1 for every 1 of the share.'],
        ['Profit, long call', S => max(S - 50, 0) - 4, 'Deduct the premium', 'The whole line moves down by 4. It crosses zero at 54: this is the break-even point. The kink is still at 50.'],
        ['Profit, short call', S => 4 - max(S - 50, 0), 'Turn it upside down: the writer', 'What you win, the writer loses. At most 4 are earned, and to the right the loss has no end.'],
        ['Profit, long put', S => max(50 - S, 0) - 3, 'The right to sell', 'Now the slope lies on the left: the put earns when the share falls below 47. If the share rises, the 3 are lost and nothing more.'],
        ['Profit, short put', S => 3 - max(50 - S, 0), 'And its mirror image', 'The writer of the put earns 3 as long as the share stays above 50, and has to pay when it falls. This is the business of an insurance company.']]) }
    },
    bounds: {
      before: R`- Payoffs of call and put: [payoff and profit](@options:payoff).
- **Present value**: 1 paid in a year at a rate of 5% is worth $e^{-0.05}=0.9512$ today.
- **Selling short**: you borrow a share, sell it, and must give it back later.`,
      ask: R`A share costs 100, the riskless rate is 5%. Somebody offers you a call with an exercise price of 90 and one year to run, **for 12**. You have no model, no forecast, and no idea how much the share fluctuates.

**Can you still say whether 12 is a sensible price?** Yes. You can even earn money with it that nobody can take from you.`,
      like: R`Two hotels stand side by side. Room A has a view of the sea. Room B has the same view, *and* on rainy days you get a free dinner. Nobody knows how often it will rain. But one thing you know without any forecast: **B cannot be cheaper than A.** If it were, you would rent B for a season, let it to the guests of A, and keep the difference.

That is the whole method of this lesson. We do not calculate what the dinner is worth. We only look for two packages, one of which is *never worse* than the other. Put both on a pair of scales and play with the price of the call.

<viz optHotel>`,
      steps: R`### Step 1. A first try
The right to buy at 90 something that costs 100 seems to be worth at least 10. So 12 looks fine. But the thought forgets something: you pay the 90 only **in a year**.

### Step 2. The exercise price in today's money
To have 90 ready in a year, you need $90\cdot0.9512=85.61$ today. Compare two ways to own the share at the end:
%% Two baskets
\text{A: one share, cost }100 || At the end you own the share, whatever it is worth.
\text{B: call}+85.61\text{ in the bank} || At the end the bank account holds 90. If the share costs more than 90, use the call and pay with it: you own the share. If it costs less, keep the 90, which is more than the share.
\text{B}\ \ge\ \text{A at the end} || In no case is B worse. Sometimes it is better.
c+85.61\ge100 || What is never worse later cannot be cheaper today.
c\ge14.39 || The lower bound. The offer of 12 lies below it.
%%
The general form is the same sentence with letters: $c\ge S_0-Ke^{-rT}$.

### Step 3. Take the money
A price below the bound is not just "cheap". It can be turned into a certain profit. You buy the cheap basket B and sell the dear basket A.
| Today | Cash |
|---|---|
| Sell the share short | +100.00 |
| Buy the call | −12.00 |
| Put into the bank | −85.61 |
| **Left over** | **+2.39** |

In one year the bank account holds 90. If the share costs 130, use the call, pay 90 and give the share back. If the share costs 70, buy it for 70, give it back, and 20 are left in addition. **You keep 2.39 in every case.** Many people would do this at once, the call would become dearer, and the offer would disappear.

### Step 4. The upper bound
Nobody pays more than 100 for the right to *buy* something that costs 100. So the price lies between 14.39 and 100. The fair price with a volatility of 20% is 16.70, not far above the lower bound.

<viz optBounds>

### Step 5. What follows for early exercise
Now use the bound for a new question. You hold an **American** call and could exercise it today. It would bring $100-90=10$. But the bound says that the call is worth at least 14.39. Whoever exercises throws away at least 4.39: the interest on the 90, which you would pay a year too early. So an American call on a share without dividends is never exercised early. If you no longer want it, sell it.

With a **put** it is the other way round, because there you *receive* the exercise price. Waiting costs interest. If the share has fallen almost to zero, take the money.`,
      map: R`| Hotel | Finance | Our numbers |
|---|---|---|
| Room A: sea view | one share | 100 |
| Room B: sea view and more | call and 85.61 in the bank | at least 100 |
| Rainy day with a free dinner | the share ends below 90: you keep 90 in money, which is more than the share | 20 if the share ends at 70 |
| B cheaper than A | arbitrage | 2.39 at a call price of 12 |

$c\ge S_0-Ke^{-rT}$ is therefore only the sentence "B is at least as dear as A", with the money in the bank moved to the other side.

**Why not exercise early?** An American call is like an invitation to dinner that is valid all year, for which you pay the bill of 90 only when you come. Whoever comes today pays the bill today. Whoever waits until the last evening gets the same dinner and keeps 90 in the bank for a year. With a put you do not pay the bill, you *receive* it, and then it may be good to come early.

> Where the picture stops being true: hotels have different owners and you cannot let a room for them. The argument needs a market in which everybody can buy, sell and borrow at once and almost without costs.`,
      check: R`?? What is the lower bound for a European put with exercise price 110 on the same share (100, 5%, one year)?
- 10
+ 4.64
- 0
= The exercise price in today's money is 110 · 0.9512 = 104.64. Minus the share price of 100 this gives 4.64. It is less than 10, because the holder of the put receives the 110 only in a year.
??
?? Volatility rises, everything else stays the same. What happens to the prices?
+ Call and put both become dearer.
- The call becomes dearer, the put cheaper.
- Both bounds rise.
= Both holders take part only in the good half of the fluctuation. The bounds contain no volatility at all, so they do not move.
??
?? When can it be right to exercise an American call early?
- When the share has risen strongly.
- When you expect the share to fall.
+ Just before a dividend that is larger than the interest and the insurance you give up.
= A strong rise is no reason, because selling the call brings more. Only a dividend, which the holder of the option does not get, can be worth more than waiting.
??`,
      traps: R`A deep in-the-money European put is worth at least K − S :: Not if it is European. You get K only at the end, so the bound is the present value of K minus S. A European put can be worth less than exercise would bring.
Early exercise secures the gain :: Selling the option secures it as well, and brings at least as much.
The bounds are the price :: They only say what is impossible. Where between them the price lies depends on volatility.`,
      try: R`A share without dividends costs 60. A European put with exercise price 70, half a year to run, costs 7. The rate is 4%. Is there a certain profit?
++ Solution
1. Present value of the exercise price: $70e^{-0.02}=68.61$.
2. Lower bound: $68.61-60=8.61$. The put at 7 is too cheap by 1.61.
3. Today: borrow 68.61, buy the share for 60 and the put for 7. Left over: 1.61.
4. In half a year you owe 70. If the share costs less than 70, use the put and receive exactly 70. If it costs 85, sell it, pay 70, and keep 15 in addition.
++`,
      sum: R`1. Some prices are impossible, because they would allow a profit without risk, and this can be shown without any model.
2. A call is worth at least the share price minus the exercise price in today's money, and at most the share price.
3. A put is worth at least the exercise price in today's money minus the share price, and at most the exercise price.
4. Without dividends an American call is never exercised early, because selling it brings more.
5. An American put can be worth exercising early, because the holder receives the money sooner.`,
      viz: { optHotel: root => { const C = KT.scenes.C, g = v => v.toFixed(2); KT.scenes.scale(root, { title: 'Two rooms on the scales', note: 'Left: the share. Right: the call and 85.61 in the bank. B is never worse, so its pan must not be the lighter one.', names: ['A: share', 'B: call + bank'], sens: 25, eps: .01, sliders: [['c', 'Price of the call', 5, 30, .1, 12, g]],
        left: () => [['share', 100, C.water]], right: v => [['bank', 85.61, C.ok], ['call', v.c, C.hot]], out: v => v.c < 14.385 ? `<span><b style="color:${C.bad}">Impossible price.</b> B is better and cheaper. Whoever buys B and sells A keeps <b>${g(14.39 - v.c)}</b> for certain.</span>` : `<span><b style="color:${C.ok}">Possible.</b> The extra <b>${g(v.c - 14.39)}</b> is the price of the free dinners, and only a model can say whether it is fair.</span>` }); }, optBounds: root => KT.tools.curves(root, 'Where the price of the call can lie', 'Exercise price 90, one year, interest 5%', { x: [50, 130, 'Share price today'], y: [0, 100, 'Price of the call'] }, [
        ['Upper bound: the share', S => S, 'The ceiling', 'The right to buy the share can never cost more than the share itself.'],
        ['Exercise now: S − 90', S => max(S - 90, 0), 'A floor that is too low', 'What immediate exercise would bring. It is a floor for the American call, but not the best one.'],
        ['Lower bound: S − 85.61', S => max(S - 85.61, 0), 'The real floor', 'The exercise price is paid later, so it costs only 85.61 in today’s money. The floor lies 4.39 higher than before.'],
        ['Fair price, volatility 20%', S => bs(S, 90), 'The price itself', 'It floats above the floor. The distance is the insurance: it is largest near the exercise price, where the outcome is most uncertain.']]) }
    },
    parity: {
      before: R`- Payoffs of call and put, see [payoff and profit](@options:payoff).
- Two things that are worth the same in every possible future must cost the same today.`,
      ask: R`A share costs 100. A call with exercise price 100 and one year to run costs 10.45. The riskless rate is 5%. **What must the put with the same exercise price and date cost?**

You are not told how much the share fluctuates. Still the answer is a single number, correct to the cent.`,
      like: R`You want to go to an open-air concert, but you do not want to get wet. There are two ways:

- **Anna** buys a seat in the open and an *insurance against rain*: if it rains, she may move to a covered seat.
- **Ben** buys a *covered seat* and the right to *move into the open* if the sun shines.

In the sun both sit in the open. In the rain both sit under the roof. Whatever the weather, they sit side by side. So the two packages must cost the same. If they did not, people would buy the cheap one and sell the dear one until they did.

Nobody had to look at the weather forecast for this. Now put the two packages on the scales and find the price of the put.

<viz optConcert>`,
      steps: R`### Step 1. Two people with different baskets
**Anna** owns the share and buys the put. The put is her insurance: she can always sell for 100.
**Ben** owns no share. He puts $100\cdot0.9512=95.12$ into the bank, which will be 100 in a year, and buys the call.

### Step 2. What do they have in a year?
| Share at the end | Anna: share + put | Ben: bank + call |
|---|---|---|
| 60 | 60 + 40 = **100** | 100 + 0 = **100** |
| 90 | 90 + 10 = **100** | 100 + 0 = **100** |
| 100 | 100 + 0 = **100** | 100 + 0 = **100** |
| 130 | 130 + 0 = **130** | 100 + 30 = **130** |

Line by line the same. Try any other number yourself. Both have the larger of 100 and the share price.

<viz optParity>

### Step 3. So they cost the same today
%% From the picture to the price of the put
\underbrace{p+100}_{\text{Anna}}=\underbrace{10.45+95.12}_{\text{Ben}} || Same result in every future, therefore the same price today.
p=10.45+95.12-100 || Bring the share to the other side.
p=5.57 || The answer to our question.
p+S_0=c+Ke^{-rT} || The same with letters: **put–call parity**.
%%
Nowhere did we need a probability, a volatility or an opinion about the share.

### Step 4. What if the market says something else?
The put is quoted at 6.50. Then Anna's basket costs 106.50 and Ben's 105.57. Sell the dear one, buy the cheap one: sell the put (+6.50), sell the share short (+100), buy the call (−10.45), put 95.12 into the bank. **0.93 is left today**, and in a year everything cancels.

### Step 5. Read the equation in other ways
Bring the terms to other sides, and each time a new sentence appears.
- $S_0=c-p+Ke^{-rT}$: a share can be rebuilt from a bought call, a sold put and money in the bank.
- $p=c-S_0+Ke^{-rT}$: whoever can price calls can also price puts.
- $c-p=S_0-Ke^{-rT}$: call minus put is a contract to buy the share at $K$ in every case, that is, a **forward**.`,
      map: R`| At the concert | In the market | Our number |
|---|---|---|
| Open seat | the share, $S_0$ | 100 |
| Insurance against rain | the put, $p$ | 5.57 |
| Covered seat | $K$ certain at the end: $Ke^{-rT}$ in the bank | 95.12 |
| Right to move into the open | the call, $c$ | 10.45 |
| The weather | the share price at the end | does not matter |

%% The formula is a pair of scales
S_0+p=c+Ke^{-rT} || Anna's pan and Ben's pan are level.
p=c+Ke^{-rT}-S_0 || Take the share off Anna's pan. To keep the balance, take the same off Ben's pan.
c-p=S_0-Ke^{-rT} || Or take the put and the bank money off both pans: what is left is a contract to buy the share later, a forward.
%%
Every way of writing the parity is one way of taking weights off *both* pans at the same time.

> Where the picture stops being true: the scales are exact only for European options. If Anna may change her seat at any time during the concert (American options), the two are no longer always side by side, and only a range is left. Dividends are a sandwich that only the owner of the open seat gets: they must be put on the scales as well.`,
      check: R`?? In the example the call becomes dearer by 1, share and rate stay the same. What happens to the put?
- It becomes cheaper by 1.
+ It becomes dearer by 1.
- That depends on volatility.
= In p = c − S₀ + Ke^(−rT) only c has changed. If the market expects larger fluctuations, both rise together and by the same amount.
??
?? The share pays a dividend with a present value of 3 before expiration. What must be changed?
+ Use 97 instead of 100 for the share.
- Use 103 instead of 100 for the share.
- Nothing.
= Anna receives the dividend in addition, Ben does not. To compare equal things, deduct the present value of the dividend from the share price. The put then costs 8.57.
??
?? Why does the equation hold only for European options?
- American options have other payoffs at the end.
+ With American options one of them can be used up before the end, and then the two baskets are no longer equal.
- American options are not traded on shares.
= The table compares the final date. If the put you sold is exercised in March, your basket has changed.
??`,
      traps: R`Parity tells whether the call is fairly priced :: It only links call and put. Both can be too dear at the same time.
If the equation fails, there is free money :: First look for a dividend, for the fee for borrowing the share, and for an American right. Only then look for the free money.
The bond in the equation is worth K :: It is worth K *at the end*. Today it is the present value of K. Forgetting the discount is the most common mistake.`,
      try: R`A share costs 48, exercise price 50, half a year, rate 6%. The put costs 4.10. (a) What must the call cost? (b) Which basket copies a bought share?
++ Solution
1. Present value of the exercise price: $50e^{-0.03}=48.52$.
2. $c=p+S_0-Ke^{-rT}=4.10+48-48.52=3.58$.
3. Share: buy the call, sell the put, put 48.52 into the bank. Cost: $3.58-4.10+48.52=48.00$.
++`,
      sum: R`1. Share plus put and bank account plus call bring the same in every possible future.
2. Therefore they cost the same today: p + S₀ = c + Ke^(−rT).
3. If you know three of the four prices, you know the fourth, without any assumption about volatility.
4. Call minus put with the same exercise price is a forward purchase of the share.
5. Dividends are deducted from the share price, and with American options only an interval remains.`,
      viz: { optConcert: root => { const C = KT.scenes.C, g = v => v.toFixed(2); KT.scenes.scale(root, { title: 'Anna and Ben on the scales', note: 'Both packages bring the same in every future. Move the price of the put until the scales are level.', names: ['Anna', 'Ben'], sens: 12, eps: .015, sliders: [['p', 'Price of the put', 0, 12, .01, 9, g]], buttons: [['Find the balance', (s, show, go) => go({ p: 5.57 }, 800)]],
        left: v => [['share', 100, C.water], ['put', v.p, C.bad]], right: () => [['bank', 95.12, C.ok], ['call', 10.45, C.hot]], out: v => { const d = 100 + v.p - 105.57; return `<span>${Math.abs(d) < .015 ? `<b style="color:${C.ok}">Level.</b> The put costs 5.57.` : d > 0 ? `Anna’s package is <b>${g(d)}</b> too dear: sell it, buy Ben’s, keep the difference.` : `Anna’s package is <b>${g(-d)}</b> too cheap: buy it, sell Ben’s, keep the difference.`}</span>`; } }); }, optParity: root => KT.tools.curves(root, 'Two baskets, one line', 'Values in one year, exercise price 100', { x: [50, 150, 'Share price at the end'], y: [0, 160, 'Value'] }, [
        ['Share', S => S, 'Anna’s share', 'It is worth what it is worth: a straight line.'],
        ['Put', S => max(100 - S, 0), 'Anna’s put', 'It pays what is missing up to 100.'],
        ['Share + put', S => max(S, 100), 'Anna’s basket', 'Add the two heights at every price. Below 100 the put fills the gap exactly, so the sum is flat at 100.'],
        ['Call', S => max(S - 100, 0), 'Ben’s call', 'It pays what lies above 100. Ben’s bank account always holds 100.'],
        ['Bank 100 + call', S => 100 + max(S - 100, 0) - .8, 'Ben’s basket', 'Lift the call by 100. The line falls exactly on Anna’s line. (It is drawn a hair lower so that you can see both.)']]) }
    },
    binomial: {
      before: R`- Payoff of a call and of a put, see [payoff and profit](@options:payoff).
- **Discounting**: at 2% interest, 1 paid in a year is worth $1/1.02$ today.
- Two unknown numbers can be found from two equations.`,
      ask: R`A share costs 100. In a year it will cost either **110** or **90**, nothing else is possible. The bank pays and charges 2%. **What is a call with exercise price 100 worth today?**

It pays 10 in the good case and 0 in the bad one. Most people ask first: how likely is the good case? You will see that this question is not needed.`,
      like: R`Two teams play. A **bookmaker** takes bets, but does not care at all who wins. The bookmaker looks at the money on the table and sets the odds so that the result is the same whichever team wins. An expert comes along and says: "The first team will win for sure!" The bookmaker shrugs. The odds do not follow the *truth*, they follow from *what can be balanced*.

The seller of an option is such a bookmaker. The "match" has two results: share at 110 or share at 90. Instead of collecting bets on the other team, the seller buys some shares and borrows some money, until both results come to the same.

**You are the bookmaker now.** Find the number of shares and the loan with which your basket brings exactly what the call brings: 10 in the good case and 0 in the bad case.

<viz optBook>`,
      steps: R`### Step 1. Copy the call with things that have a price
We look for a basket of shares and bank money that brings 10 in the good case and 0 in the bad one. How many shares?
%% Find the basket
10-0=10 || The call differs by 10 between the two cases.
110-90=20 || One share differs by 20.
\Delta=\frac{10}{20}=0.5 || So half a share moves exactly as much as one call. This number is called **delta**.
0.5\cdot110-10=45 || In the good case half a share is worth 55, which is 45 too much.
0.5\cdot90-0=45 || In the bad case it is worth 45, again 45 too much. The same amount in both cases!
\frac{45}{1.02}=44.12 || So borrow 44.12 today. You owe exactly 45 in a year.
%%
Half a share, bought partly with a loan of 44.12, brings 10 or 0, exactly like the call.

### Step 2. What does the copy cost?
Half a share costs 50. The loan pays 44.12 of it. The rest, **5.88**, comes from you. Since the copy brings the same as the call, the call must also cost 5.88. If it costs 7, sell it, build the copy for 5.88, and keep 1.12 without risk.

Nobody asked how likely the good case is. If it is very likely, this is already contained in the share price of 100.

### Step 3. A shortcut that gives the same number
Copying at every point would be tedious. Ask instead: with which probability $\pi$ would the **share** earn exactly the bank rate?
%% The risk-neutral probability
\pi\cdot110+(1-\pi)\cdot90=102 || On average the share should bring 102, like 100 in the bank.
\pi=\frac{102-90}{110-90}=0.6 || Solve for π.
\frac{0.6\cdot10+0.4\cdot0}{1.02}=5.88 || Average payoff of the call with this probability, brought to today. The same 5.88!
\pi=\frac{(1+r)-d}{u-d} || With letters: u = 1.1 is the factor for a rise, d = 0.9 the factor for a fall.
%%
The 0.6 is **not** a forecast. It is a calculating tool, the only probability that agrees with today's share price.

### Step 4. Two years
Let the share move by +10% or −10% again in the second year. The end prices are 121, 99 and 81. Work from the back to the front, one small tree at a time.

<viz optTree>

### Step 5. A put that may be used early
Turn to an **American put** with exercise price 100. At the end it pays 0, 1 or 19. Look at the lower point after one year, where the share costs 90.
- Waiting is worth $(0.6\cdot1+0.4\cdot19)/1.02=8.04$.
- Using the put now brings $100-90=10$.

Ten is more than 8.04, so you use it, and you write **10** at this point. At the upper point waiting is worth $0.4\cdot1/1.02=0.39$. Today: $(0.6\cdot0.39+0.4\cdot10)/1.02=4.15$. The European put, which has to wait, is worth 3.38. The freedom to act early costs 0.77.

> This comparison at every point is the whole method for American options. No formula can do it, a tree can.`,
      map: R`| At the bookmaker's | In the tree | Our number |
|---|---|---|
| The two results of the match | $u$ and $d$ | 1.10 and 0.90 |
| What must be paid if the first team wins | the call in the good case | 10 |
| Counter-bet that balances the book | $\Delta$ shares and a loan | 0.5 and 44.12 |
| The odds the bookmaker writes on the board | $\pi$ | 0.6 |
| The opinion of the expert | the true probability | is not used |

**Why exactly half a share?** The share *swings* by 20 between the two results, the call by 10. If you want to balance a child of 10 kilos on one side with a child of 20 kilos on the other, you need half the lever. That is all that $\Delta$ says.

**What is $\pi$, then?** Turn the odds on the board into probabilities and you get numbers that add up to 1, but they describe the *board*, not the match. In the same way $\pi=0.6$ describes the share price of 100 and the bank rate of 2%. Whoever believes in 80% may be right, and still the call costs 5.88.

**Two raffle tickets.** Imagine that two tickets are on sale. The "good" one pays 1 if the share rises, the "bad" one pays 1 if it falls. They cost 0.588 and 0.392. Whoever buys both gets 1 for certain and pays 0.980, exactly $1/1.02$. Now *everything* is a shopping list. The share is 110 good and 90 bad tickets: $110\cdot0.588+90\cdot0.392=100$. The call is 10 good ones: $10\cdot0.588=5.88$. And where is $\pi$? Divide the price of the good ticket by the price of both: $0.588/0.980=0.6$. So a **risk-neutral probability is a ticket price**, only rescaled so that both together make 1. It says what a ticket costs, not how often it wins. (After [an answer on Quantitative Finance Stack Exchange](https://quant.stackexchange.com/a/201).)

> Where the picture stops being true: a real bookmaker adds a margin and may be left with an unbalanced book. The seller in the tree can always balance it exactly, because there are only two results. With jumps or many possible results this is no longer so.

Idea from: the parable of the bookmaker in Baxter and Rennie, *Financial Calculus*; also used in the [MIT lecture on risk-neutral valuation](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/e7f5a44f61593657a8215a9b824a705b_TnS8kI_KuJc.pdf).`,
      check: R`?? The good case becomes much more likely, but the share still costs 100 and still goes to 110 or 90. What happens to the call?
- It becomes dearer.
+ Its price stays 5.88.
- It becomes cheaper.
= The basket that copies the call has not changed, and neither has its price. An option is priced *relative* to the share.
??
?? The possible prices are 120 and 80 instead of 110 and 90. What happens to the call?
+ It becomes dearer, because its payoff in the good case is 20.
- It stays the same, because the average is the same.
- It becomes cheaper, because the share can fall further.
= The bad case still brings 0. Delta is again 0.5, the loan is 40/1.02 = 39.22, and the price is 10.78. More fluctuation, dearer option.
??
?? You write the value at a point of the tree for an American option. Which number is right?
- The value of exercising now.
- The average of the two values that follow, discounted.
+ The larger of the two.
= The holder chooses what is better at this moment.
??`,
      traps: R`The risk-neutral probability is the true one :: It is the probability in an imaginary world where nobody asks for a reward for risk. The true probability is usually higher, because shareholders want such a reward.
Delta stays the same for the whole life :: After every move a new small tree begins with a new delta. The basket must be adjusted, which is why traders speak of dynamic hedging.
Two possible prices are nonsense, so the model is useless :: With 50 or 500 small steps there are many possible prices, and the result approaches the Black–Scholes–Merton value.`,
      try: R`A share costs 40 and will cost 46 or 36 in three months. Interest for the three months is 1%. Price a call with exercise price 42 by copying, then check with the risk-neutral probability.
++ Solution
1. Payoffs 4 and 0. Delta: $\frac{4-0}{46-36}=0.4$.
2. In the bad case $0.4\cdot36=14.40$. Loan today: $14.40/1.01=14.26$.
3. Price: $0.4\cdot40-14.26=1.74$.
4. Check: $\pi=\frac{40.40-36}{46-36}=0.44$, and $0.44\cdot4/1.01=1.74$.
++`,
      sum: R`1. With two possible prices, shares and a loan can copy an option exactly, and the option costs what the copy costs.
2. Delta, the number of shares in the copy, is the difference of the option values divided by the difference of the share prices.
3. The same price is the discounted average with the risk-neutral probability, at which the share earns the riskless rate.
4. The true probability of a rise plays no part.
5. Longer trees are solved from back to front, and for American options you take the larger of waiting and exercising at each point.`,
      sym: R`\Delta | Delta: shares in the copy | How many shares move exactly like one option. In the first tree 0.5.
\pi | Risk-neutral probability π | The probability with which the share earns exactly the bank rate. In the example 0.6. Not a forecast.
u | Factor for a rise | The share price is multiplied by it in the good case. In the example 1.1.
d | Factor for a fall | The share price is multiplied by it in the bad case. In the example 0.9.`,
      viz: { optBook: root => { const C = KT.scenes.C, g = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2); KT.scenes.bars(root, { title: 'Balance the book', note: 'Your basket: some shares at 100, partly paid with a loan at 2%. Make it bring 10 and 0.', signed: true, max: 60, sliders: [['n', 'Shares', 0, 1, .01, .8, v => v.toFixed(2)], ['b', 'Loan today', 0, 100, .01, 60, v => v.toFixed(2)]], buttons: [['Show the solution', (s, show, go) => go({ n: .5, b: 44.12 }, 900)]],
        rows: v => { const a = v.n * 110 - v.b * 1.02, z = v.n * 90 - v.b * 1.02; return [['Basket if the share goes to 110 (goal: 10)', a, g(a), Math.abs(a - 10) < .06 ? C.ok : C.water], ['Basket if the share goes to 90 (goal: 0)', z, g(z), Math.abs(z) < .06 ? C.ok : C.water], ['What the basket costs you today', v.n * 100 - v.b, g(v.n * 100 - v.b), C.hot]]; },
        out: v => { const w = v.n * 20, ok = Math.abs(v.n - .5) < .003 && Math.abs(v.b - 44.12) < .06; return `<span>Difference between the two cases: <b>${g(w)}</b> (the call: 10.00)</span><span>${ok ? `<b style="color:${C.ok}">Balanced.</b> The copy costs 5.88, so the call costs 5.88.` : Math.abs(w - 10) < .1 ? 'The swing is right. Now set the loan.' : w > 10 ? 'Too many shares: the basket swings more than the call.' : 'Too few shares: the basket swings less than the call.'}</span>`; } }); }, optTree: root => KT.tools.walk(root, 'From the back to the front', 'Call with exercise price 100, probability 0.6 up and 0.4 down, interest 2% a year', [
        ['The last column', 'After two years the share costs 121, 99 or 81. The call pays only at 121.', 'End: payoffs at 121 / 99 / 81', '21 / 0 / 0', 100],
        ['The upper point', 'The share stands at 110. From here it goes to 121 or 99. Discounted average: (0.6 · 21 + 0.4 · 0) / 1.02.', 'After one year, share at 110', '12.35', 59],
        ['The lower point', 'The share stands at 90. From here it goes to 99 or 81, and the call pays nothing in either case.', 'After one year, share at 90', '0.00', 0],
        ['Today', 'Now one more small tree with the values 12.35 and 0: (0.6 · 12.35 + 0.4 · 0) / 1.02.', 'Today, share at 100', '7.27', 35],
        ['And the copy?', 'Delta today is (12.35 − 0) / 20 = 0.62. If the share rises to 110, delta becomes 21 / 22 = 0.95, so you buy more shares with borrowed money. If it falls, you sell all of them. Every purchase is paid with the loan, never with new money of your own.', 'Delta today, then after a rise', '0.62 → 0.95', 45]]) }
    },
    greeks: {
      before: R`- What a call costs and why it can be copied with shares: [the binomial tree](@options:binomial) or [the Black–Scholes–Merton model](@options:bsm).
- The **slope** of a curve: by how much the height changes if you go one step to the right.`,
      ask: R`A trader has **sold 1,000 calls** at 10.45 each (share 100, exercise price 100, one year, 5% interest, 20% volatility). The trader does not want to bet on the share. Tomorrow the share may cost 98 or 102.

**What must the trader do today so that tomorrow does not matter, and which dangers remain?** Every Greek is the answer to one part of this question.`,
      like: R`Sit down at the wheel of a **car**. The instruments tell you what is happening to you:

- The **speedometer** says how far you get if nothing changes: that is **delta**.
- The **accelerator** changes the speed itself: that is **gamma**. A racing car changes its speed in a moment, a lorry slowly.
- The **fuel gauge** falls while you simply stand in the queue with the engine running: that is **theta**.
- The **weather** outside makes the road more dangerous or calmer without any change in your driving: that is **vega**.

A driver who looks only at the speedometer knows where the car will be in a second, but not in a minute. Our trader makes exactly this mistake after buying the 637 shares. Move the share, the days and the nervousness of the market, and watch what each instrument contributes.

<viz optDash>`,
      steps: R`### Step 1. Delta: how much does one call move?
Put 101 instead of 100 into the formula: the call costs 11.10 instead of 10.45, about 0.64 more. This number is **delta**. If the share rises by 1, a thousand sold calls cost the trader about 637. A thousand *shares* would bring 1,000, so 637 shares bring exactly 637. The trader buys **637 shares**.

### Step 2. Is that enough? Test it
| Share tomorrow | 1,000 sold calls | 637 shares | Together |
|---|---|---|---|
| 98 | +1,236 | −1,274 | **−38** |
| 100 | 0 | 0 | **0** |
| 102 | −1,311 | +1,274 | **−37** |
| 110 | −7,212 | +6,370 | **−842** |

For a move of 2 the damage shrinks from 1,311 to 37. But something strange remains: the trader loses a little in **both** directions, and with a large move quite a lot. Why?

### Step 3. Gamma: delta itself moves
The price of the call is not a straight line. It bends upwards. At 102 delta is already 0.673 and no longer 0.637. The number that measures the change of delta is **gamma**, here 0.0188 per 1 of share price.
%% Where the loss of 37 comes from
\text{delta part: }0.637\cdot2=1.27 || What the straight line explains. The shares cover it.
\text{gamma part: }\tfrac12\cdot0.0188\cdot2^2=0.038 || What the bend adds. The half appears because delta grows gradually: on the way it is on average only half as far as at the end.
1{,}000\cdot0.038\approx38 || For all calls. This is the loss in the table.
\text{for a move of 10: }\tfrac12\cdot0.0188\cdot10^2=0.94 || Five times the move, twenty-five times the damage, because the move is squared.
%%
<viz optGreek>

### Step 4. Theta: why would anybody accept this?
If the trader loses whenever something moves, where is the profit? In the quiet days. Each day without movement the call loses about **0.018** of its value, that is 18 for a thousand. This is **theta**. The seller earns it, the buyer pays it. So the business of the trader is: *collect 18 a day and pay for the movements.* With daily movements of about 1.4 both sides are equal.

### Step 5. Vega and rho: the other two dangers
The share does not move at all, but the market becomes nervous and calculates with a volatility of 21% instead of 20%. Now each call costs 10.83 instead of 10.45. The trader loses **375**, and the shares do not help. This sensitivity is **vega**. **Rho** does the same for the interest rate: one point more makes the call 0.53 dearer.

### Step 6. All in one line
$$\Delta V\approx \Delta\,\delta S+\tfrac12\Gamma\,(\delta S)^2+\Theta\,\delta t+\nu\,\delta\sigma+\rho\,\delta r$$
Read it slowly: the change in value is the straight part, plus the bend, plus the time, plus the mood, plus the interest. Nothing more is in it than the steps you have just done.`,
      map: R`At school you learned how far a car gets when it accelerates: *speed times time plus half the acceleration times time squared*. Put this next to the formula of the option trader:
%% The same formula twice
\text{way}\approx \text{speed}\cdot t+\tfrac12\,\text{acceleration}\cdot t^2 || The car.
\Delta V\approx \Delta\,\delta S+\tfrac12\,\Gamma\,(\delta S)^2 || The option. The "time" of the car is now the movement of the share.
0.637\cdot2+\tfrac12\cdot0.0188\cdot2^2=1.31 || With our numbers: this is how much dearer the call becomes if the share rises by 2.
%%
The half stands there for the same reason in both: the speed grows *gradually*, so on the way it is on average only half as much larger as at the end.

| In the car | Greek | One sold call, hedged |
|---|---|---|
| Speedometer | delta $\Delta$ | cancelled by 0.637 shares |
| Accelerator | gamma $\Gamma$ | loses in both directions |
| Fuel used while standing | theta $\Theta$ | +0.018 a day for the seller |
| Weather | vega $\nu$ | −0.375 per point |
| Slope of the road | rho $\rho$ | −0.53 per point |

**Delta hedging is cruise control.** It keeps the speed at zero now. But the road bends, and the control must be adjusted again and again. Whoever adjusts rarely is surprised in the curves. Whoever adjusts all the time pays for every adjustment.

**The hourglass.** The sand of theta does not run evenly. For an option at the money it runs faster and faster towards the end, because the last days contain a larger part of the remaining chance.

**The bet during the match.** Your team is one goal behind. After ten minutes the bet on it is still worth something. If nothing happens, it is worth less with every minute, although nobody has scored: that is **theta**. Two minutes before the end nobody will buy it from you. **Vega** can be seen here as well. Suppose word gets round that goals fall more often in this league than everybody thought. Ten minutes into the match this makes your bet clearly more valuable. In the last minute it no longer helps, because there is no time left in which the goals could fall. That is why options with a long life react so strongly to volatility and those about to expire hardly at all. (After answers on [Personal Finance](https://money.stackexchange.com/a/98446) and [Quantitative Finance Stack Exchange](https://quant.stackexchange.com/a/16802).)

> Where the picture stops being true: a car has one speed. An option has another speed at every share price, and it can be driven by five things at the same time.

Idea from: [the options dashboard of the Options Industry Council](https://www.optionseducation.org/videolibrary/introducing-the-greeks-your-options-dashboard) and [the metaphors at IBKR Campus](https://ibkrcampus.com/campus/traders-insight/no-math-no-problem-learning-options-greeks-through-metaphors/).`,
      check: R`?? Tomorrow the share stands at 102. What does the trader do to be safe again?
+ Buy about 36 more shares.
- Sell about 36 shares.
- Nothing, the hedge is finished.
= Delta has risen from 0.637 to 0.673, so 673 shares are needed. The trader who sold options always buys after a rise and sells after a fall, which costs money each time.
??
?? You have *bought* a call and hedged it with shares sold short. What is good for you?
- A quiet market.
+ Large movements, in whichever direction.
- Falling volatility.
= Your gamma is positive, so both directions bring a gain. You pay for it with theta on every quiet day.
??
?? Can gamma be removed by trading the share?
- Yes, with a larger number of shares.
+ No, only with other options.
- Yes, by trading more often.
= A share is a straight line, so it has no bend. Only something that is itself bent can cancel a bend.
??`,
      traps: R`Delta-neutral means riskless :: Only for small moves of the share. Gamma, vega and time remain.
Delta is the probability of ending in the money :: It is close to it, but not the same. In the example delta is 0.637 and the risk-neutral probability 0.560.
Theta is a loss that good traders avoid :: It is the price of gamma. Whoever wants to gain from movement must pay for time.
Vega is largest for short options :: Vega grows with the time to run. Gamma is the one that is largest shortly before the end, at the exercise price.`,
      try: R`You own 200 puts with delta −0.40, gamma 0.05 and theta −0.02 a day. (a) How many shares do you need for a delta of zero? (b) The share jumps by 3 on the same day. What is your approximate result, including one day of theta?
++ Solution
1. Delta of the puts: $200\cdot(-0.40)=-80$. So buy 80 shares.
2. After the hedge the straight part cancels.
3. Gamma part: $200\cdot\tfrac12\cdot0.05\cdot3^2=45$.
4. Theta: $200\cdot(-0.02)=-4$.
5. Together about **+41**, and it would be the same for a fall by 3.
++`,
      sum: R`1. Each Greek says how much the option value changes if one input moves a little and all others stay the same.
2. Delta is the number of shares that hedge one option, and it is right only for small moves.
3. Gamma measures the bend: the buyer of options gains from it in both directions, the seller loses.
4. Theta is the price of gamma, paid by the buyer for each day.
5. Vega and rho measure the danger from volatility and interest, and shares cannot hedge them.`,
      viz: { optDash: root => { const C = KT.scenes.C, g = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(0); KT.scenes.bars(root, { title: 'The dashboard of the trader', note: '1,000 calls sold and 637 shares bought. What does each instrument add to the result?', signed: true, max: 1000, sliders: [['s', 'Share moves by', -10, 10, .5, 4, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1)], ['d', 'Days pass', 0, 30, 1, 1, v => v.toFixed(0)], ['v', 'Volatility changes by', -5, 5, .5, 0, v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1)]],
        rows: v => { const a = -637 * v.s + 637 * v.s, m = -500 * .0188 * v.s * v.s, t = 17.6 * v.d, w = -375 * v.v; return [['Delta: hedged away', a], ['Gamma: the bend', m], ['Theta: the days', t], ['Vega: the nervousness', w], ['Together', a + m + t + w]].map((r, i) => [r[0], r[1], g(r[1]), i === 4 ? C.hot : r[1] < 0 ? C.bad : C.ok]); },
        out: v => `<span>${v.s ? `The movement costs ${(9.4 * v.s * v.s).toFixed(0)}, a quiet day brings 18.` : 'The share stands still: the trader earns the sand in the hourglass.'}</span>` }); }, optGreek: root => KT.tools.curves(root, 'Why a straight hedge cannot cover a bent price', 'Call with exercise price 100, one year', { x: [80, 120, 'Share price'], y: [-5, 30, 'Price of the call'] }, [
        ['Price of the call', S => bs(S), 'The curve', 'This is what one call costs at different share prices. It bends upwards.'],
        ['Hedge: 0.637 shares', S => 10.4506 + .6368 * (S - 100), 'The straight line', 'The shares move along a straight line that touches the curve at 100. Near this point you can hardly see a difference.'],
        ['What the seller loses', S => bs(S) - 10.4506 - .6368 * (S - 100), 'The gap', 'The distance between the two. It is zero at 100 and grows on both sides. This is gamma.'],
        ['Price after half a year', S => bs(S, 100, .5), 'Time passes', 'The curve sinks from day to day. At 100 it has fallen from 10.45 to 6.89 after half a year. This is theta, the income of the seller.'],
        ['Volatility 30%', S => bs(S, 100, 1, .3), 'The market becomes nervous', 'The whole curve rises, at 100 to 14.23, although the share has not moved. This is vega.']]) }
    },
    vol: {
      before: R`- The Black–Scholes–Merton formula and its five inputs: share price, exercise price, time, interest rate, volatility.
- **Standard deviation**: the typical distance of numbers from their average.
- **Vega**: how much an option price changes when volatility rises by one point.`,
      ask: R`A share costs 100. A call with exercise price 100 and one year to run is traded at **11.20**. Over the last weeks the share has fluctuated in a way that corresponds to 20% a year, and with 20% the formula gives only 10.45.

**Is the option too dear, or does the market know something?** To answer, you need two different numbers that are both called volatility.`,
      like: R`There are two ways to learn how stormy the coast is.

**First way:** read the *weather diary* of the last weeks. This is the **historical volatility**. It is exact, but it speaks about yesterday.

**Second way:** ask an *insurer* what a storm insurance costs for the coming year. If the premium has doubled since last month, the insurer expects something, even if the sky is blue today. You can turn the premium back into the number of storms the insurer must have had in mind. This is the **implied volatility**.

The formula of Black, Scholes and Merton is the machine that turns storms into premiums. We need the machine the other way round, and it has no reverse gear. So one does what one does with an old radio: *turn the knob until the station comes in clearly.*

<viz optKnob>`,
      steps: R`### Step 1. Measure the past
Six daily returns of another share, in percent: +1.0, −2.0, +1.5, −0.5, −1.0, +1.0. How strongly does it fluctuate?
%% From six days to a yearly number
1.0-2.0+1.5-0.5-1.0+1.0=0 || The average is zero, so each number is already its distance from the average.
1+4+2.25+0.25+1+1=9.5 || Square each one, so that falls and rises both count, and add.
\frac{9.5}{6-1}=1.90 || The average square. Divide by 5 instead of 6, because the average was estimated from the same data.
\sqrt{1.90}=1.38 || Back from squares: a typical day moves by 1.38%.
1.38\cdot\sqrt{252}=21.9 || From a day to a year with 252 trading days. The root appears because rises and falls partly cancel.
%%
This is the **historical volatility**: 21.9% a year. With six days it is very inaccurate. In practice one takes 30 to 250 days.

### Step 2. Ask the market instead
Now turn the formula around. We know the price, 11.20, and look for the volatility that gives it. There is no formula for this, but there is a simple way: guess, look, correct.
%% Searching for the volatility
\sigma=20\%:\ 10.45 || First guess. The price is 0.75 too low.
\frac{0.75}{0.375}=2 || Vega says: one point more of volatility brings 0.375. So 2 points are missing.
\sigma=22\%:\ 11.20 || Second guess. It fits.
%%
The **implied volatility** is 22%. This is what the price says about the coming year. The past said 20%.

### Step 3. Read the difference
Now you can answer the first question. The market expects 22% or is ready to pay for safety. Usually it is both: options are insurance, and insurance costs more than the average damage. For share indices the implied number has on average been a few points above what then happened. So 11.20 is not simply too dear. It is a bet with a price: a buyer who hedges earns only if the share fluctuates by *more than 22%*.

### Step 4. Repeat it for other exercise prices
Take options on the same share with the same date, but with other exercise prices. If the model were right, each would give 22%. In reality you find something like this:

<viz optSmile>

### Step 5. Why is the curve not flat?
The formula assumes that log returns follow a bell curve. A bell curve practically excludes a crash. Buyers remember 1987 and 2008 and pay more for puts far below the price than the formula says. The only number in the formula that can absorb this surcharge is volatility. So the skew does not say that the share has several volatilities. It says **how the market corrects a model that is too simple.**`,
      map: R`| On the coast | In the option market | Our number |
|---|---|---|
| Weather diary | historical volatility | 20% |
| Insurance premium | price of the option | 11.20 |
| Storms the insurer has in mind | implied volatility $\sigma$ | 22% |
| Margin of the insurer | risk premium | about 2 points |
| Houses close to the water pay more | the skew | low exercise prices |

**Why is the insurer usually above the diary?** Because somebody has to be paid for carrying the damage of the bad year. If the premium were only the average damage, nobody would write insurance. This is why implied volatility is on average above the volatility that then happens.

**What is the smile?** One and the same insurer covers a hut on the hill and a house on the beach. If you calculate back from each premium, you get "more storms" for the house on the beach. Of course there is only *one* weather. But the machine knows only one knob, so everything that it does not understand (floods, broken dikes) ends up in the number of storms.

**And the root of 252?** A sleepwalker who takes one step a day, to the left or to the right, is not 252 steps away after 252 days, but only about 16. That is why a daily volatility of 1.38% becomes 21.9% and not 348%.

> Where the picture stops being true: an insurer cannot call off a storm, and neither can the customers. But option traders react to one another, and their fear can itself move the price of the share.`,
      check: R`?? The implied volatility of an option is 30%, the share has fluctuated by 20% so far. What do you know for certain?
- The option is too dear.
- The share will fluctuate by 30%.
+ With 30% in the formula you get the market price.
= Everything else is interpretation. The higher number may be a forecast, a premium for risk, or a coming event such as results.
??
?? A put with exercise price 80 has a higher implied volatility than one at 100. Is the put at 80 dearer in money?
+ No. It costs less money, but more than the formula with the lower volatility would say.
- Yes, always.
- They cost the same.
= Implied volatility compares prices with the model. In money a put far below the share price is cheap, because it is rarely used.
??
?? The index volatility is 16% a year. How large is a typical daily move?
- 0.06%
+ about 1%
- 4%
= Divide by the root of 252, which is about 16. So 16% a year is about 1% a day.
??`,
      traps: R`To get the yearly number, multiply by 252 :: Multiply by the *root* of 252, about 15.9. Variances add up over time, volatilities do not.
Implied volatility is the best forecast :: It contains a forecast and a premium for risk, so on average it is too high.
Call and put with the same exercise price have different implied volatilities :: Then put–call parity would be violated. If you find a difference, the dividend or the rate used is wrong.`,
      try: R`A share costs 50. Its daily returns have a standard deviation of 1.5%. An at-the-money call for three months costs 2.60. Interest is zero. (a) What is the historical volatility? (b) Estimate the implied one with the rule of thumb $c\approx0.4\,S_0\,\sigma\sqrt T$.
++ Solution
1. Historical: $1.5\%\cdot\sqrt{252}=23.8\%$.
2. $2.60=0.4\cdot50\cdot\sigma\cdot\sqrt{0.25}=10\,\sigma$.
3. Implied: $\sigma=26\%$, about two points above the past.
++`,
      sum: R`1. Historical volatility is measured from past returns, and a daily number becomes a yearly one with the root of 252.
2. Implied volatility is the number that makes the formula give the market price, and it is found by guessing and correcting.
3. The implied number contains a forecast and a premium for risk, so it is usually above what then happens.
4. Different exercise prices give different implied volatilities: a skew for shares, a smile for currencies.
5. The smile shows where the bell curve of the model is wrong, above all in the case of a crash.`,
      viz: { optKnob: root => { const C = KT.scenes.C, N = x => window.KTPlot.normCdf(x), c = s => { const d = .05 / s + s / 2; return 100 * N(d) - 95.1229 * N(d - s); }; KT.scenes.bars(root, { title: 'Turn the knob until the price fits', note: 'Share 100, exercise price 100, one year, 5%. The market price of the call is 11.20.', max: 20, sliders: [['s', 'Volatility you put in', 5, 45, .1, 12, v => v.toFixed(1) + '%']], buttons: [['Search as the computer does', (s, show, go) => go({ s: 22 }, 1200)]],
        rows: v => { const p = c(v.s / 100), ok = Math.abs(p - 11.2) < .025; return [['Price from the formula', p, p.toFixed(2), ok ? C.ok : C.water], ['Price in the market', 11.2, '11.20', C.hot]]; },
        out: v => { const d = c(v.s / 100) - 11.2; return `<span>${Math.abs(d) < .025 ? `<b style="color:${C.ok}">Clear reception.</b> The implied volatility is 22%.` : d < 0 ? `Too low by ${(-d).toFixed(2)}: turn the knob up by about ${(-d / .375).toFixed(1)} points.` : `Too high by ${d.toFixed(2)}: turn the knob down by about ${(d / .375).toFixed(1)} points.`}</span>`; } }); }, optSmile: root => KT.tools.curves(root, 'One share, many implied volatilities', 'Implied volatility in percent for options with the same date', { x: [70, 130, 'Exercise price (share at 100)'], y: [10, 40, 'Implied volatility, %'], zero: false }, [
        ['What the model says', () => 22, 'The model', 'One share, one volatility. The line is flat at 22%.'],
        ['Shares: skew', k => 22 - .22 * (k - 100) + .0022 * (k - 100) ** 2, 'What the share market says', 'Low exercise prices have higher volatilities: protection against a crash is in demand. The line falls to the right.'],
        ['Currencies: smile', k => 22 + .011 * (k - 100) ** 2, 'What the currency market says', 'Here large moves in both directions are feared, so both ends rise.'],
        ['Shares after a fall', k => 28 - .3 * (k - 100) + .0022 * (k - 100) ** 2, 'And in a crisis', 'The whole curve rises and becomes steeper. The curve is alive: traders draw it again every day.']]) }
    },
    exotics: {
      before: R`- Payoffs of ordinary calls and puts, see [payoff and profit](@options:payoff).
- The price of an option is a discounted average of its payoffs in the risk-neutral world.`,
      ask: R`A share starts at 100. During the year it is recorded four times. We look at two possible years:

| | Start | March | June | September | December |
|---|---|---|---|---|---|
| **Year A** (rough) | 100 | 88 | 104 | 96 | 116 |
| **Year B** (smooth) | 100 | 106 | 112 | 118 | 104 |

Seven contracts, all with an exercise price of 100, run through these two years. **Which contract pays how much, and why do they not agree which year was better?** If you can do this with two years, you can also do it with 100,000 simulated ones, and then you have their price.`,
      like: R`Two hikers start at a height of 100 metres and walk for a year. Hiker A goes up and down a lot and ends high. Hiker B rises steadily and falls back at the end. At the finish stand several **judges**, and each has another rule for the prize:

- The first judge looks only at the *height at the finish*.
- The second takes the *average height* of the whole walk.
- The third pays from the *lowest point* of the walk up to the finish.
- The fourth has drawn a *river* at 90 metres: whoever gets wet feet is out.
- The fifth pays *only* those with wet feet.

The hikers are the same, the walks are the same. Only the judges differ. That is all that "exotic" means. Choose a walk and move the river.

<viz optHike>`,
      steps: R`### Step 1. The ordinary call looks only at the end
Year A: $116-100=16$. Year B: $104-100=4$. For this contract A was the better year, and what happened on the way does not matter.

### Step 2. Change what is measured
%% The same years, other measures
\text{Asian A: }\frac{88+104+96+116}{4}=101\ \Rightarrow\ 1 || What counts is the average price. In the rough year it is hardly above 100.
\text{Asian B: }\frac{106+112+118+104}{4}=110\ \Rightarrow\ 10 || The smooth year was high most of the time. Now B is better.
\text{Lookback A: }116-88=28 || You may buy at the lowest price of the year, which was 88.
\text{Lookback B: }104-100=4 || The lowest price was the start.
\text{Digital: }10\text{ and }10 || Above 100 at the end, so the fixed amount is paid. How far above does not matter.
%%

### Step 3. Add a condition
A **barrier** at 90. The *knock-out* call dies when the share touches it, the *knock-in* call only comes to life then.
| Contract | Year A | Year B |
|---|---|---|
| Down-and-out call, barrier 90 | 0 (dead since March) | 4 |
| Down-and-in call, barrier 90 | 16 | 0 (never born) |
| **Sum** | **16** | **4** |

Look at the sum: in both years it is exactly the ordinary call. This must be so in *every* year, because either the barrier is touched or it is not. So the two prices must also add up to the price of the ordinary call: $8.67+1.79\approx10.45$.

### Step 4. From two years to a price
<viz optExo>

### Step 5. Understand a new contract
For each contract you meet, ask three questions.
1. **Only the end, or also the way?** If the way counts, you need simulation or a special formula.
2. **How many things does it depend on?** With two shares the correlation becomes an input.
3. **Can I build it from known pieces?** Then you know the price at once, as with knock-in and knock-out.`,
      map: R`| On the walk | Contract | Year A | Year B |
|---|---|---|---|
| Height at the finish | ordinary call | 16 | 4 |
| Average height | Asian call | 1 | 10 |
| From the lowest point to the finish | lookback call | 28 | 4 |
| Dry feet needed | down-and-out call | 0 | 4 |
| Wet feet needed | down-and-in call | 16 | 0 |

**Why are knock-in and knock-out together the ordinary option?** Every hiker has either wet or dry feet. So for every walk exactly *one* of the two judges pays, and pays the same as the first one. Whoever has both judges on their side does not have to care about the river.

**Why is the average cheaper?** One stormy afternoon can throw the finish far up or down, but hardly the average of the year. An average is calm, and calm makes options cheap.

**And how do you find the price?** Send 100,000 hikers on their way by computer, let your judge pay each of them, and take the average, discounted to today. For this method it does not matter how odd the judge is.

> Where the picture stops being true: hikers do not know where the river is. Near a barrier the traders do know, and their own hedging can push the price into the water.`,
      check: R`?? Why is the Asian call cheaper than the ordinary one, although it did better in year B?
- Because it pays later.
+ Because an average fluctuates less than a single price, and options live from fluctuation.
- Because the average is always below the last price.
= Sometimes it brings more, sometimes less. Over all years the large payoffs are missing. In the example 5.78 instead of 10.45.
??
?? Volatility rises. What happens to an up-and-out call?
- It always becomes dearer, like every option.
+ It may become cheaper, because the barrier is touched more often.
- Nothing, the barrier protects it.
= Two effects work against each other: larger gains, but also a greater chance of losing everything.
??
?? A chooser lets you decide after six months whether it is a call or a put. Compared with buying both (a straddle) it costs
- the same.
- more, because you can decide.
+ less, because in the end you keep only one of them.
= The holder of the straddle keeps both rights until the end. In the example 13.85 against 16.02.
??`,
      traps: R`Exotic means dear :: Most exotics are *cheaper* than the ordinary option, because they contain an additional condition. That is why they are sold.
A cheap knock-out is a bargain :: It dies exactly in the situations you often wanted it for. Read which paths have been cut off.
If it can be priced, it can be hedged :: Close to a barrier delta jumps from one value to another. The calculated price then says little about the real costs of the hedge.`,
      try: R`A third year: start 100, then 95, 89, 92, 98. What do the ordinary call, the Asian call, the lookback call, the digital (10) and the down-and-in **put** with barrier 90 pay? The exercise price is 100.
++ Solution
1. Ordinary call: the end is 98, so 0. Digital: 0.
2. Average: $(95+89+92+98)/4=93.5$, so the Asian call pays 0.
3. Lookback: lowest price 89, so $98-89=9$.
4. The barrier 90 was touched in June (89), so the put is alive: $100-98=2$.
++`,
      sum: R`1. An exotic option changes at least one thing: what is measured, which condition applies, when one may act, or how many underlyings count.
2. Averages make options cheaper, looking back makes them dearer, and additional conditions make them cheaper.
3. A knock-in and a knock-out with the same data together are the ordinary option.
4. Every contract that can be described can be priced by simulation: many paths, average payoff, discount.
5. A calculated price is no promise that the contract can be hedged, especially close to a barrier.`,
      terms: R`barrier | A price level. If the share touches it, the contract comes to life (knock-in) or ends (knock-out).
simulation | Letting the computer draw very many random price paths and averaging what the contract pays.`,
      viz: { optHike: root => { const C = KT.scenes.C, Y = [[100, 88, 104, 96, 116], [100, 106, 112, 118, 104]]; KT.scenes.bars(root, { title: 'One walk, five judges', note: 'Prizes in metres above 100. The river is the barrier.', max: 28, sliders: [['y', 'Walk', 1, 2, 1, 1, v => v < 1.5 ? 'A, rough' : 'B, smooth'], ['b', 'River at', 80, 99, 1, 90, v => v.toFixed(0)]],
        rows: v => { const w = Y[v.y < 1.5 ? 0 : 1], e = Math.max(w[4] - 100, 0), wet = Math.min(...w) <= v.b, a = Math.max((w[1] + w[2] + w[3] + w[4]) / 4 - 100, 0); return [['Height at the finish (ordinary call)', e, C.water], ['Average height (Asian)', a, C.water], ['From the lowest point (lookback)', w[4] - Math.min(...w), C.water], ['Only with dry feet (knock-out)', wet ? 0 : e, C.ok], ['Only with wet feet (knock-in)', wet ? e : 0, C.bad]].map(r => [r[0], r[1], r[1].toFixed(0), r[2]]); },
        out: v => { const w = Y[v.y < 1.5 ? 0 : 1]; return `<span>Heights on the way: <b>${w.join(', ')}</b></span><span>The last two judges together always pay as much as the first.</span>`; } }); }, optExo: root => { let p = null; const m = 60, runs = 2000; const sim = () => { let s = 7; const u = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()); const o = []; for (let i = 0; i < runs; i++) { let S = 100, a = 0, lo = 100; for (let j = 0; j < m; j++) { S *= Math.exp(.03 / m + .2 / Math.sqrt(m) * g()); a += S; lo = Math.min(lo, S); } o.push([max(S - 100, 0), max(a / m - 100, 0), S - lo, S > 100 ? 10 : 0, lo > 90 ? max(S - 100, 0) : 0]); } return o; };
        const L = ['Ordinary call', 'Asian call', 'Lookback call', 'Digital, pays 10', 'Knock-out call, 90'], NN = [1, 10, 100, 2000];
        KT.tools.stepper(root, 'More and more simulated years', 'Average payoff in today’s money, 60 observations a year', NN.map((n, i) => [`${n === 1 ? 'One simulated year' : n + ' simulated years'}`, ['A single year says nothing about the price. It is one ticket of a lottery.', 'Ten years already show an order, but it would look different with ten other years.', 'With a hundred years the averages come close to the prices of the list.', 'With two thousand years they are close to the calculated prices 10.45, 5.78, 17.22, 5.32 and 8.67. The lookback call stays a little lower and the knock-out call a little higher, because the computer looks only 60 times a year at the lowest price and at the barrier.'][i]]), (i, box) => { p = p || sim(); const n = NN[i], av = L.map((_, k) => p.slice(0, n).reduce((t, r) => t + r[k], 0) / n * .9512), M = max(...av, 1); box.innerHTML = `<div class="ls-walk">${L.map((l, k) => `<div class="${i === 3 ? 'on' : ''}"><span>${l}</span><i style="width:${av[k] / M * 100}%"></i><b>${av[k].toFixed(2)}</b></div>`).join('')}</div>`; }); } }
    },
    strategies: {
      before: R`- The four basic positions and their diagrams, see [payoff and profit](@options:payoff).
- Put–call parity helps, but is not required.`,
      ask: R`You own a share that costs 100. You are worried about the coming year, but you do not want to sell. The option prices (one year, 5%, 20%) are:

| Exercise price | Call | Put |
|---|---|---|
| 90 | 16.70 | 2.31 |
| 100 | 10.45 | 5.57 |
| 110 | 6.04 | 10.68 |

**What can you do, what does it cost, and what do you give up?** From this one situation we build, step by step, all important strategies.`,
      like: R`Imagine the value of your share as a balloon in a **room**. Without options the room has neither floor nor ceiling: the balloon can rise without end and fall without end.

- **Buying a put** puts in a *floor*. The balloon cannot fall below it. Somebody has to build the floor, and that costs money.
- **Selling a call** puts in a *ceiling*. Somebody pays you for it, because everything above the ceiling now belongs to them.
- **Both together** make a room with a floor and a ceiling: the collar. The money for the ceiling pays for the floor.

Every strategy with options is such a building made of the same four bricks. Move the share and see how the bricks add up.

<viz optRoom>`,
      steps: R`### Step 1. The only technique you need
A strategy is a sum. Write the result of each piece for some final prices and **add the lines**. As an example, share plus a put at 90:
| Share at the end | Share | Put 90 (cost 2.31) | Together |
|---|---|---|---|
| 70 | −30 | +20 − 2.31 = +17.69 | **−12.31** |
| 90 | −10 | −2.31 | **−12.31** |
| 100 | 0 | −2.31 | **−2.31** |
| 130 | +30 | −2.31 | **+27.69** |

Below 90 the loss no longer grows. This is the **protective put**: insurance with a deductible of 10 and a premium of 2.31.

### Step 2. Let somebody else pay the premium
Sell a call at 110 in addition and receive 6.04. Now you have a **collar**.
%% The collar
6.04-2.31=3.73 || You receive more than you pay. This is income today.
\text{worst case: }90-100+3.73=-6.27 || The share falls below 90, and you sell for 90 with your put.
\text{best case: }110-100+3.73=+13.73 || The share rises above 110, and you must deliver for 110.
%%
You have exchanged the part above 110 for protection below 90. This is no gift: whoever buys your call gets the good years.

<viz optStrat>

### Step 3. Without the share: a view with a limit
You do not own the share but expect a moderate rise. The call at 100 costs 10.45. Sell the call at 110 for 6.04, and the package costs only **4.41**. Above 110 the two calls cancel, so at most $10-4.41=5.59$ can be earned. This is the **bull spread**.

### Step 4. A view without a direction
Something will happen, but you do not know what. Buy call *and* put at 100: $10.45+5.57=16.02$. This **straddle** earns below 83.98 and above 116.02. In between you lose. So it is not enough that the share moves. It must move by **more than the market already expects and has priced**.

### Step 5. Choose by opinion, not by name
Ask two questions: do I expect the price to go up, down or nowhere? And do I expect more or less fluctuation than the market? The answer to both leads to the strategy. No strategy is better in itself. In each possible future another one wins.`,
      map: R`| In the building | Strategy | Our numbers |
|---|---|---|
| Floor at 90 | protective put | costs 2.31 |
| Ceiling at 110 | covered call | brings 6.04 |
| Floor and ceiling | collar | brings 3.73, result between −6.27 and +13.73 |
| A staircase from 100 to 110 that ends there | bull spread | costs 4.41 |
| Two slides, one to each side | straddle | costs 16.02 |

**The insurance on the car** says the same as the floor. A put at 90 is a policy with a *deductible* of 10: small scratches you pay yourself. A put at 100 has no deductible and therefore costs 5.57 instead of 2.31.

**The covered call is a flat with a tenant.** You receive rent every month, but on the day on which the house becomes really valuable, the tenant has the right to buy it at the old price.

**The straddle is a bet on a noisy party.** You do not care which neighbour plays the music, as long as it is loud. But the market has already printed "loud" on the entrance ticket: only if it becomes *louder than 16.02* do you earn anything.

> Where the picture stops being true: floor and ceiling stand only on the last day exactly where you have drawn them. Before that they are of rubber, because the options still contain time value.`,
      check: R`?? You own the share and sell the call at 110 for 6.04 (covered call). The share falls to 60. What is your result?
- +6.04
+ −33.96
- 0, because the call protects you
= The share loses 40, the premium remains: −40 + 6.04. A covered call lowers the loss a little, but it is no insurance.
??
?? The day after good company results the share has risen by 3%, and your straddle has lost value. Why?
- The put is worth nothing now.
+ The large move was already in the price, and implied volatility has fallen.
- A straddle only gains when prices fall.
= Before results options are dear, because everyone expects a move. When the uncertainty is over, both options lose time value.
??
?? Buy one call at 90 and one at 110, sell two at 100. Cost 1.84. When does this butterfly bring the most?
+ If the share ends exactly at 100.
- If the share moves far in one direction.
- If the share ends at 90 or 110.
= At 100 the call at 90 pays 10 and the others nothing: profit 8.16. At 90 and below, and at 110 and above, the payoff is zero.
??`,
      traps: R`A covered call is additional income without risk :: You sell the good years for cash and keep the bad ones. The payoff is that of a sold put.
A zero-cost collar is free :: You pay with the gains above the upper limit.
Selling options with a high chance of success is a safe business :: Many small gains and a rare very large loss. The high chance of success is already contained in the price.`,
      try: R`Buy the put at 100 and sell the put at 90 (**bear spread**). (a) What does it cost? (b) Largest profit, largest loss, break-even? (c) Check with a final price of 94.
++ Solution
1. Cost: $5.57-2.31=3.26$.
2. Below 90 the payoff is 10, so the largest profit is $10-3.26=6.74$. The largest loss is 3.26, at 100 and above.
3. Break-even: $100-3.26=96.74$.
4. At 94: the put at 100 pays 6, the other nothing: $6-3.26=+2.74$.
++`,
      sum: R`1. Every strategy is a sum: add the results of the pieces at each final price.
2. A protective put is insurance, a covered call sells the good years, and a collar does both.
3. Spreads limit cost and gain, so they fit moderate opinions.
4. Straddles and strangles bet on the size of the move, and it must be larger than the market expects.
5. No strategy is best in itself: choose the one that expresses your opinion and whose loss you can bear.`,
      viz: { optRoom: root => { const C = KT.scenes.C, g = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2); KT.scenes.bars(root, { title: 'Floor and ceiling', note: 'You own a share bought at 100, a put at 90 (cost 2.31) and have sold a call at 110 (received 6.04).', signed: true, max: 42, sliders: [['s', 'Share at the end', 60, 140, 1, 75, v => v.toFixed(0)]],
        rows: v => { const a = v.s - 100, p = Math.max(90 - v.s, 0) - 2.31, c = 6.04 - Math.max(v.s - 110, 0); return [['The share alone', a], ['The floor (put at 90)', p], ['The ceiling (call sold at 110)', c], ['All together: the collar', a + p + c]].map((r, i) => [r[0], r[1], g(r[1]), i === 3 ? C.hot : r[1] < 0 ? C.bad : C.ok]); },
        out: v => `<span>${v.s < 90 ? 'You stand on the floor: whatever the share does, you lose 6.27.' : v.s > 110 ? 'You touch the ceiling: more than 13.73 is not possible.' : 'Between floor and ceiling you move freely with the share.'}</span>` }); }, optStrat: root => KT.tools.curves(root, 'From the share to the collar', 'Profit compared with a share price of 100', { x: [60, 140, 'Share price at expiration'], y: [-40, 40, 'Profit'] }, [
        ['Share alone', S => S - 100, 'Where you start', 'Every 1 up is a gain of 1, every 1 down a loss of 1.'],
        ['With a put at 90', S => S - 100 + max(90 - S, 0) - 2.31, 'Protective put', 'The loss stops at 12.31. On the right you are always 2.31 below the share alone: this is the premium.'],
        ['With a sold call at 110', S => S - 100 - max(S - 110, 0) + 6.04, 'Covered call', 'On the left 6.04 better than the share alone, on the right the gain stops at 16.04.'],
        ['Collar 90/110', S => S - 100 + max(90 - S, 0) - 2.31 - max(S - 110, 0) + 6.04, 'Both together', 'Floor at −6.27, ceiling at +13.73. The future has become a corridor.'],
        ['Straddle at 100', S => Math.abs(S - 100) - 16.02, 'For comparison: a bet on movement', 'The straddle needs no share. It earns only outside 83.98 and 116.02.']]) }
    },
  });
})();
