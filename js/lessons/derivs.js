/* Vezetett leckék a származtatott ügyletek moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, max = Math.max, min = Math.min, sq0 = x => Math.sqrt(Math.max(0, x));
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('derivs', {
    types: {
      before: R`- You know what a price is and that it can rise or fall.

Nothing else is needed. This is the first lesson on derivatives.`,
      ask: R`A small airline needs 1,000 barrels of fuel in six months. Today a barrel costs 80. If the price rises to 110, the airline makes a loss for the whole year. **Which contracts take this worry away, and what does each of them cost, in a good year and in a bad one?**`,
      like: R`You are planning a **wedding** for next summer and worry about the price of the dinner.

- You can **wait** and pay what the restaurant charges then.
- You can **shake hands today**: "80 guests, 50 each, whatever happens." Now both sides are bound. If prices rise, the restaurant is annoyed. If they fall, you are. That is a *forward*.
- You can **pay a small fee** so that the restaurant keeps the table and the price for you, but you may still go somewhere else. That is an *option*.
- You can sign for **every birthday of the next ten years** at one fixed price. That is a *swap*.
- And you can insure yourself against the case that the *restaurant goes bankrupt* before the wedding. That is a *credit default swap*.

The airline in our question does the same with fuel. Move the fuel price and compare the bills.

<viz derBill>`,
      steps: R`### Step 1. Without a contract
The bill is 1,000 times the price in six months. At 110 it is 110,000, at 60 it is 60,000. The airline has a risk *because it needs the fuel*, not because it speculates. Whoever does nothing has also made a decision.

### Step 2. A handshake: the forward
The airline agrees with a bank today: *in six months we buy 1,000 barrels from you at 82*. Nobody pays anything now.
%% What is the handshake worth in six months?
\text{price }110:\ \ 110-82=+28 || Per barrel the airline pays 28 less than everybody else.
\text{price }60:\ \ 60-82=-22 || It must pay 82, although the market sells at 60.
\text{payoff}=S_T-K || One line for every case. The result can be negative, because the airline is *obliged*.
\text{fuel bill}=S_T-(S_T-K)=K || Price on the market minus the gain of the contract. The unknown price disappears: 82 in every case.
%%
The same handshake on an exchange, with fixed sizes and dates and with daily settlement, is called a **futures** contract.

### Step 3. A right instead of a duty: the option
The airline would like to be protected at 110 *and* profit at 60. The bank agrees but wants money for it: a call with exercise price 82 for a premium of 5. Now the bill is at most $82+5=87$, and at 60 it is only $60+5=65$. Protection without a duty has a price. A duty on both sides has none.

### Step 4. Many dates: the swap
The airline needs fuel every month for three years. Instead of 36 forwards with 36 different prices it signs one contract with one price: each month it pays 83 and receives the market price. That is a **swap**: a chain of forwards with a common price.

### Step 5. When the danger is a person, not a price
The airline has paid a supplier in advance. What if the supplier goes bankrupt? Against this there is a contract whose payment depends on a default: the **credit default swap**. The buyer pays a regular premium, and the seller pays the loss if the default happens.

<viz derTypes>

### Step 6. Order in one table
| | Who is bound? | Payment today | Result |
|---|---|---|---|
| Forward, futures, swap | both sides | none | a straight line, gain or loss |
| Option, credit default swap | only the seller | premium | a kink, the buyer loses at most the premium |

Every derivative you will ever meet belongs to one of these two lines, or is built from both.`,
      map: R`| At the wedding | Contract | Bill for the airline at 110 and at 60 |
|---|---|---|
| Wait and see | nothing | 110 and 60 |
| Handshake | forward at 82 | 82 and 82 |
| Fee for a reservation | call at 82 for 5 | 87 and 65 |
| All birthdays at one price | swap at 83 | 83 every month |

Two sentences are enough to tell the families apart. *Who can be angry afterwards?* With a handshake both can. With a reservation only the restaurant can, and it was paid for that in advance. *When is money paid?* A handshake costs nothing today, because both take on the same duty. A reservation costs a fee, because only one is bound.

> Where the picture stops being true: you really want the dinner. Many people in the derivatives market want neither the fuel nor the share. They only settle the difference in money, like two people who bet on the price of the dinner without ever being hungry.`,
      check: R`?? The airline has bought the forward at 82. In six months fuel costs 60. What is right?
- The airline lets the contract lapse and buys at 60.
+ The airline must pay 82, 22 more than the market price.
- The bank pays the difference.
= A forward is a duty for both sides. Letting it lapse is possible only with an option, and for that right one pays a premium.
??
?? The forward costs nothing at the start. Does this mean that it is without risk?
- Yes, otherwise one would have to pay.
+ No. It only means that at this price neither side has an advantage today.
= The value starts at zero and may then become a gain or a loss of any size.
??
?? A company wants to bid for a contract abroad and does not know whether it will win. Which instrument fits?
- A forward, because it costs nothing.
+ An option, because the need itself is uncertain.
- A swap, because there are several dates.
= If the bid is lost, the forward would remain as a duty without a need, that is, as a bet. The option can simply lapse.
??`,
      traps: R`Derivatives are always speculation :: The airline speculates if it does *nothing*. The contract takes the uncertainty away. The same contract in the hands of somebody without fuel needs is a bet.
The hedge was a mistake, because the price fell :: The purpose was a known bill, not a low one. Judge the contract together with the business it protects.
A notional of 100 million means that 100 million can be lost :: The notional is only the amount to which prices or rates are applied. With an interest rate swap typically a few percent of it are at risk.`,
      try: R`A farmer will sell 200 tonnes of wheat in autumn. Forward price 210, a put with exercise price 205 costs 8. (a) What does the farmer receive per tonne at final prices of 170 and 260, without a contract, with the forward and with the put? (b) Why is the farmer the seller of the forward and the *buyer* of the put?
++ Solution
1. Without: 170 and 260.
2. Short forward: 210 and 210.
3. Put: at 170 use it, $205-8=197$. At 260 let it lapse, $260-8=252$.
4. The farmer is hurt by *falling* prices. So the contract must gain when prices fall: a forward sold, or a right to sell bought.
++`,
      sum: R`1. A derivative is a contract whose value depends on the price of something else.
2. With forwards, futures and swaps both sides are bound, nobody pays at the start, and the result is a straight line.
3. With options and credit default swaps only the seller is bound, and the buyer pays a premium for this.
4. A futures is a standardised forward with a clearing house and daily settlement, a swap is a chain of forwards.
5. Whether a contract is protection or speculation depends on what else its owner has.`,
      terms: R`notional | The amount to which a contract refers. It is used for calculation and is usually not paid.
hedge | A position that gains when your business loses, so that the sum moves less.`,
      viz: { derBill: root => Z.bars(root, { title: 'The fuel bill per barrel', note: 'Forward at 82. Option with exercise price 82 for a premium of 5.', max: 130, sliders: [['s', 'Fuel price in six months', 40, 130, 1, 110, f(0)]],
        rows: v => [['No contract', v.s, f(0)(v.s), C.bad], ['Forward: fixed for both sides', 82, '82', C.water], ['Option: at most 87, and less if fuel is cheap', min(v.s, 82) + 5, f(0)(min(v.s, 82) + 5), C.ok]],
        out: v => `<span>${v.s > 87 ? 'A dear year: both contracts help, the forward a little more.' : v.s < 77 ? 'A cheap year: the option lets you profit, the forward does not.' : 'Near 82 the premium was the only difference.'}</span>` }), derTypes: root => KT.tools.curves(root, 'What does a barrel cost the airline?', 'All costs together, depending on the market price in six months', { x: [50, 120, 'Market price in six months'], y: [40, 120, 'Cost per barrel'], zero: false }, [
        ['No contract', S => S, 'Nothing done', 'The cost follows the market one to one. At 110 the airline has a problem.'],
        ['Forward at 82', () => 82, 'The forward', 'The line is flat. No fear, but no luck either.'],
        ['Call 82 for 5', S => min(S, 82) + 5, 'The option', 'At most 87. If the price falls, the airline profits, but always 5 less than without a contract.'],
        ['Collar 74/90', S => max(min(S, 90), 74), 'A compromise without premium', 'The airline buys a call at 90 and sells a put at 74 for the same premium. The cost stays between 74 and 90.']]) }
    },
    carry: {
      before: R`- What a forward is: [the kinds of derivatives](@derivs:types).
- Lending and borrowing at interest. At 5% a loan of 100 becomes 105 in a year.
- **Selling short**: borrow an asset, sell it, give it back later.`,
      ask: R`A share costs 100. Everybody expects it to cost 115 in a year. The interest rate is 5%. A bank asks you: **at which price would you agree today to deliver the share in a year?**

Most people say something near 115. The right answer is 105, and whoever offers 115 or 100 can be robbed.`,
      like: R`A friend moves abroad and wants to buy **your bicycle in a year**. "At what price?" he asks. You could guess what bicycles will cost next year. But there is a better way: *write down what it costs you to keep the bicycle until then.*

- You could sell it today for 100 and put the money into the bank. By waiting you lose the interest: **+5**.
- If you have to rent a cellar for it: **+2**.
- If you can let it to tourists in the meantime: **−3**.

The price tag for next year is today's price plus everything that keeping it costs, minus everything that it brings. No forecast appears on the tag. Build it yourself, and then see what happens if the friend offers another price.

<viz derTag>`,
      steps: R`### Step 1. Deliver without any risk
You have promised to deliver a share in a year. How do you sleep well? Buy it **today** and put it in a drawer.
%% The safe way
-100 || Buy the share today.
+100 || Borrow the money for it. Your own money: zero.
-105 || In a year you owe the loan plus 5% interest.
+F || You take the share out of the drawer, deliver it and receive the agreed price.
F=105 || With this price you end at exactly zero.
%%
What the share costs in a year did not appear anywhere. You own it already.

### Step 2. The bank agrees to more: 110
Do exactly the same. You receive 110, owe 105, and keep **5 without risk and without money of your own**. You would do this a million times, and so would everyone else. All want to sell forward, so the forward price falls until it reaches 105. This trade is called **cash and carry**.

### Step 3. The bank wants to pay only 101
Now turn everything around: borrow the share, sell it for 100, put the 100 into the bank, and buy forward at 101. In a year you have 105, pay 101, give the share back, and keep **4**. All want to buy forward, so the price rises to 105.

<viz derCarry>

### Step 4. And the expected 115?
If everyone is convinced that the share will cost 115, that is a gain of 15%. If investors thought this too much for the risk, they would buy *today*, and today's price would rise. So every opinion is already in the 100. The forward price adds only the interest.

### Step 5. When the drawer costs or brings something
The share pays a dividend of 3 just before delivery. While it lies in your drawer, *you* receive it. So you need only $105-3=102$ from the bank. Gold brings nothing, but its safe costs money, say 2. So you need $105+2=107$.
%% One sentence, one formula
F=S(1+r)+\text{costs}-\text{income} || Everything measured in money at the delivery date.
F_0=S_0e^{(r+u-q)T} || The same if interest r, storage u and income q run continuously. "Cost of carry" is the bracket.
%%

### Step 6. A currency is an asset with income
Euros in a drawer earn euro interest. EUR/USD is 1.10, the dollar rate is 4%, the euro rate 2%. Buy euros today with borrowed dollars: you owe $1.10\cdot1.04=1.144$ dollars and own 1.02 euros. So one euro in a year costs $1.144/1.02=1.1216$ dollars. The currency with the *lower* interest is dearer in the forward market. This is no forecast. It is the interest, seen from the other side.`,
      map: R`| With the bicycle | In the formula | Example |
|---|---|---|
| Price today | $S_0$ | 100 |
| Interest you give up | $r$ | +5 |
| Rent for the cellar | storage costs $u$ | +2 for gold |
| Rent from tourists | income $q$ | −3 for a dividend |
| Price tag for next year | $F_0$ | 105, 107 or 102 |

%% The price tag as a formula
F=S(1+r)+\text{cellar}-\text{rent} || Written with money at the end of the year.
F_0=S_0e^{(r+u-q)T} || The same if everything runs like a taxi meter, second by second, and not once a year. That is all that the letter e does here.
%%
**"But next year it will be worth 115!"** Then buy *two* bicycles today and get rich, if you are so sure. If everybody were sure, the price today would already be higher. The price tag does not contradict your forecast. It has nothing to do with it.

**The euro is a bicycle that earns rent.** Whoever keeps euros receives euro interest, whoever sells them receives dollar interest. The price tag of next year contains the difference between the two.

> Where the picture stops being true: there must be somebody who can *keep* the thing. Electricity cannot be put into a cellar, and fresh fish does not keep for a year. For them the price tag says nothing, and forecasts count after all.`,
      check: R`?? The forward price of a share is 105, everybody expects 115. What follows?
- The forward is mispriced.
+ Nothing. 105 comes from the share price of 100 and the interest.
- The share will rise by 5%.
= Expectations are in the share price. The holder of the forward has the chance of 115 and the risk of 80, just like the holder of the share.
??
?? A share without dividend costs 200, interest 3%, one year. A forward is offered at 203. What do you do?
- Buy the share, sell forward.
+ Sell the share short, invest the 200, buy forward.
- Nothing, 203 is correct.
= The fair price is 206. The forward is too cheap, so buy it, and sell the expensive "copy". You keep 206 − 203 = 3.
??
?? Why does the argument fail for electricity?
+ Because it cannot be stored, so nobody can buy today and deliver later.
- Because its price fluctuates too much.
- Because nobody trades it forward.
= Without a drawer there is no safe way of delivering. Then expectations and risk premiums really decide the forward price.
??`,
      traps: R`The forward price is the market's forecast :: It is the spot price plus the cost of holding. It coincides with a forecast only by chance.
A forward price below the spot price means that prices will fall :: It means that holding brings more than it costs: a high dividend, a high foreign interest rate, or a scarce commodity.
Income is subtracted at its value today :: Be consistent. Either subtract the present value from today's price and add interest to the rest, or add interest to the full price and subtract the value of the income at delivery.`,
      try: R`An index stands at 4,000, the dividend yield is 2%, the interest rate 5%, half a year to delivery (simple interest). (a) What is the fair futures price? (b) The futures trades at 4,090. What do you do, and what do you earn?
++ Solution
1. Cost of holding: interest 2.5%, dividends 1% for half a year.
2. Fair price: $4{,}000\cdot(1+0.025-0.01)=4{,}060$.
3. The futures is too dear by 30: buy the shares of the index with borrowed money and sell the futures.
4. At the end: you deliver at 4,090, have received 40 in dividends and owe 4,100. Gain: $4{,}090+40-4{,}100=30$ per index point.
++`,
      sum: R`1. Whoever must deliver later can buy today with borrowed money and wait, so the forward price is today's price plus the cost of waiting.
2. Interest and storage raise the forward price, and income from the asset lowers it.
3. If the forward is too dear, buy the asset and sell forward. If it is too cheap, do the opposite.
4. Expectations are already contained in the spot price and do not appear in the formula.
5. The argument needs an asset that can be stored and borrowed, and where this fails there is only a band or no relation at all.`,
      sym: R`u | Storage rate u | Costs of storing and insuring, as a percentage of the price per year.
F | Forward price F | The price agreed today for delivery and payment later.
S | Price today S | What the asset costs for immediate delivery.`,
      viz: { derTag: root => Z.bars(root, { title: 'Build the price tag for next year', note: 'Start: 100 today. Then compare with the price that somebody offers you.', max: 125, sliders: [['r', 'Interest', 0, 10, .5, 5, v => f(1)(v) + '%'], ['u', 'Cellar', 0, 5, .5, 0, f(1)], ['q', 'Rent received', 0, 8, .5, 0, f(1)], ['o', 'Offer', 90, 120, 1, 110, f(0)]],
        rows: v => { const F = 100 + v.r + v.u - v.q; return [['Price today', 100, '100.0', C.water], ['Fair price tag for next year', F, f(1)(F), C.ok], ['What is offered', v.o, f(1)(v.o), C.hot]]; },
        out: v => { const d = v.o - (100 + v.r + v.u - v.q); return `<span>${Math.abs(d) < .05 ? `<b style="color:${C.ok}">Fair.</b> Nobody can earn anything without risk.` : d > 0 ? `Buy today, keep it, deliver in a year: <b>${f(1)(d)}</b> for certain.` : `Borrow it, sell today, buy back in a year: <b>${f(1)(-d)}</b> for certain.`}</span>`; } }), derCarry: root => KT.tools.walk(root, 'Cash and carry: the forward is offered at 110', 'Share 100, interest 5%, one year', [
        ['Borrow', 'You start with no money at all. The loan of 100 is due in a year with 5 of interest.', 'Today: loan', '+100'],
        ['Buy', 'All of the loan goes into the share. It lies in your drawer.', 'Today: buy the share', '−100'],
        ['Promise', 'You sell the share forward at 110. Nobody pays anything today, so your balance is still exactly zero.', 'Today: sell forward at 110', '0'],
        ['Deliver', 'A year later. Whether the share costs 60 or 160 now does not matter, because the price has been agreed.', 'In a year: deliver the share', '+110'],
        ['Repay', 'The loan with interest.', 'In a year: repay the loan', '−105'],
        ['Result', 'Five, without own money and without risk. Such a trade cannot stay available for long, and at 105 it disappears.', 'What you keep', '+5']]) }
    },
    value: {
      before: R`- How a forward price is formed: [arbitrage and the cost of carry](@derivs:carry).
- Bringing a future amount to today: divide by one plus the interest.`,
      ask: R`In January you agreed to buy a share for **105** in December. In June the forward price for December is **112**. You have paid nothing so far, and you will pay nothing before December. **Do you own something of value today? How much?**

And if you had bought a *futures* instead of a forward, why would the answer be zero?`,
      like: R`Two groups of friends play cards every evening for a year.

The first group **writes everything down**. At the end of the year the notebook is added up and paid. During the year nobody hands over a cent, but after some months one player has a large claim on another in the notebook. Is it worth something? Certainly, *if the other one can still pay in December*.

The second group **settles every evening**. The loser puts the money on the table and then goes home. The notebook is always empty in the morning. Nobody has to trust anybody for longer than one evening. But whoever has a run of bad luck needs cash *every evening*.

The forward is the notebook. The futures is the evening table. To be sure that the money is there in the evening, everybody leaves a deposit with the landlord. Watch the deposit rise and fall with the price:

<viz derTable>`,
      steps: R`### Step 1. Two words that must not be mixed up
The **price** of your forward is 105. It is written in the contract and will never change. The **value** is what somebody would pay today to stand in your place. In January the value was zero, because 105 was the fair price then.

### Step 2. Find the value with an opposite trade
In June, sell the share forward for December at 112. Now you hold two contracts.
%% Two contracts, one certain amount
-105 || December: you buy the share with the old contract.
+112 || December: you deliver the same share under the new contract.
+7 || What remains. The share came in and went out, so its price does not matter.
\frac{7}{1.05^{0.5}}=6.83 || The 7 arrive only in half a year. At 5% interest they are worth 6.83 today.
V_t=\frac{F_t-K}{(1+r)^{T-t}} || With letters: new price minus old price, brought to today.
%%
Your contract is worth **6.83**. For the other side it is worth −6.83.

### Step 3. This value is also a danger
If the other side goes bankrupt today, you lose 6.83. You have to make a new contract at 112 instead of 105. So a forward builds up a hidden claim, larger and larger, as long as the price moves in your favour.

### Step 4. What the futures does differently
A futures pays out this claim **every evening**. You buy one futures at 105 on 100 shares. A deposit of 800 is required (initial margin). It must not fall below 600 (maintenance margin).

<viz derMargin>

At the end the account holds 1,200, and you have paid in 800 + 300. The gain is 100, exactly $(106-105)\cdot100$. A forward would have given the same 100, but at the end and in one piece.

After each settlement the futures starts again at the new price. That is why its value is zero every evening. The value has already moved to your account.

### Step 5. The same thought for an interest rate: the FRA
You will need a loan of 1 million in three months, for three months, and want to know the rate now. A bank agrees on 4.8% with you. Three months later the market rate is 5.6%.
%% Settling a forward rate agreement
5.6\%-4.8\%=0.8\% || You pay 5.6% for the real loan, but the agreement promised 4.8%.
1{,}000{,}000\cdot0.008\cdot\tfrac14=2{,}000 || The difference for a quarter of a year. It would be due at the end of the loan.
\frac{2{,}000}{1+0.056/4}=1{,}972 || The bank pays at the beginning of the loan, so it pays the present value.
%%
It is again "new price minus old price, discounted". Swaps are valued in the same way.`,
      map: R`| At the card table | Contract | Our number |
|---|---|---|
| Entry in the notebook | value of the forward $V_t$ | 6.83 |
| Agreed price in the contract | $K$ | 105 |
| Price for which others would now sign | $F_t$ | 112 |
| Notebook is paid only in December | division by $(1+r)^{T-t}$ | 7 becomes 6.83 |
| Settling every evening | marking to market | value goes back to 0 |
| Deposit with the landlord | initial margin | 800 |
| Below this mark you must fill it up | maintenance margin | 600 |

**Price and value.** The price is *what is written in the contract*, the value is *what the entry in the notebook is worth*. A flat that you rent for 500 on an old contract has the same price in the contract as five years ago. But if others pay 700 today, the contract itself has become valuable.

**The same money, at different times.** Both groups win and lose the same amounts over the year. The first runs the risk that somebody does not pay. The second runs the risk that somebody has to go home *too early* although the cards would have turned.

> Where the picture stops being true: the landlord does not play. The clearing house does stand in for the loser, and for this it takes deposits from everybody and closes the table for whoever does not fill them up.`,
      check: R`?? You are *short* a forward at 50. The forward price for the same date is now 46, one year remains, interest 4%. What is your contract worth?
- −3.85
+ +3.85
- +4.00
= You sell at 50 what can now only be sold at 46. This is an advantage of 4 in a year, so 4/1.04 = 3.85 today.
??
?? The margin account has fallen to 550. Initial margin 800, maintenance 600. How much must be paid in?
- 50
+ 250
- 200
= A call always leads back to the *initial* margin of 800, not only to the limit of 600.
??
?? With a futures on interest rates, prices are quoted as 100 minus the rate. A company fears rising rates for its future loan. What does it do?
- Buy the futures.
+ Sell the futures.
= If rates rise, the futures price falls, and the seller gains. This gain pays for the dearer loan.
??`,
      traps: R`The value of a forward is the difference between spot price and contract price :: Use the *forward* price for the same date and discount, or use the spot price minus the present value of the contract price. Both give the same number.
Margin is a down payment on the price :: It is a deposit. It belongs to you, and you get it back if there are no losses.
If I am right in the end, the futures cannot hurt me :: You must also survive until the end. Whoever cannot meet the call on a bad day is closed out with a loss.`,
      try: R`You bought a forward at 80 on a share without dividends. Now nine months remain, the share costs 85 and the rate is 4% (annual compounding). (a) What is the contract worth, using the spot price? (b) Check with the forward price.
++ Solution
1. $1.04^{0.75}=1.0299$.
2. (a) $85-80/1.0299=85-77.68=7.32$.
3. (b) New forward price: $85\cdot1.0299=87.54$. Value: $(87.54-80)/1.0299=7.32$.
++`,
      sum: R`1. The price of a forward stands in the contract and never changes, and its value starts at zero and moves with the market.
2. The value is the difference between the new and the old forward price, discounted from the delivery date.
3. A futures pays this difference every evening, so its value returns to zero each day.
4. Margin is a deposit, and a call refills it to the initial level, so cash is needed on the way.
5. Forward rate agreements work the same way with an interest rate in place of a price.`,
      viz: { derTable: root => Z.tub(root, { title: 'The deposit with the landlord', note: 'One futures on 100 shares, bought at 105. Every fall of the price by 1 takes 100 out of the deposit.', low: 600 / 1500, marks: [[800 / 1500, 'initial margin 800'], [600 / 1500, 'maintenance margin 600']], sliders: [['p', 'Price of the futures', 98, 111, .5, 104, f(1)]],
        level: v => max(0, 800 + 100 * (v.p - 105)) / 1500, inflow: v => ['price rises', v.p > 105 ? min(1, (v.p - 105) / 5) : 0], outflow: v => ['price falls', v.p < 105 ? min(1, (105 - v.p) / 5) : 0],
        out: v => { const a = 800 + 100 * (v.p - 105); return `<span>In the account: <b>${f(0)(a)}</b></span><span>${a < 600 ? `<b style="color:${C.bad}">Margin call:</b> fill up by ${f(0)(800 - a)} to 800 again, by tomorrow.` : a > 800 ? `You may take out ${f(0)(a - 800)}.` : 'Below the start, but no call yet.'}</span>`; } }), derMargin: root => KT.tools.walk(root, 'Three days on the margin account', '100 shares, bought at 105; deposit 800, lower limit 600', [
        ['Start', 'You pay in the deposit. Nothing has been won or lost.', 'Day 0, price 105', '800', 67],
        ['Day 1', 'The price falls to 103: (103 − 105) · 100 = −200. The account stands exactly at the limit. No call yet.', 'Day 1, price 103: −200', '600', 50],
        ['Day 2', 'The price falls to 102: another −100. Now the account is below 600.', 'Day 2, price 102: −100', '500', 42],
        ['The call', 'You must pay in 300, back to the initial 800 and not only to 600. If you cannot, the position is closed.', 'Margin call: +300', '800', 67],
        ['Day 3', 'The price rises to 106: (106 − 102) · 100 = +400.', 'Day 3, price 106: +400', '1,200', 100],
        ['Settle up', '1,200 in the account minus 800 and 300 paid in gives a gain of 100. That is (106 − 105) · 100.', 'Gain over three days', '+100', 8]]) }
    },
    swaps: {
      before: R`- **Discount factor**: what 1 paid in the future is worth today. 0.94 for two years means that 1 in two years costs 0.94 now.
- Valuing a forward by an opposite trade: [value of forwards](@derivs:value).`,
      ask: R`Your company has a loan of 100 million with a **floating** rate: each year it pays whatever the one-year rate is at that time. You are afraid of rising rates. A bank offers: *you pay us a fixed rate for three years, and we pay you the floating one*. **Which fixed rate is fair?**

You know today's discount factors: **0.98** for one year, **0.94** for two, **0.89** for three.`,
      like: R`Your heating bill is different every winter. The supplier offers you a **flat rate**: *you pay the same amount every year, and we pay your real bills, whatever they are.*

You do not know the future bills. But the supplier can buy gas for the next winters today, so for each winter there is a price that can be *fixed today*: 2.04, 4.26 and 5.62. **How high must the flat rate be so that nobody gives the other a present?**

Not simply the average, because money paid in the first winter weighs a little more than money paid in the third. Look for it yourself. Each bar shows what the flat rate gives or takes in one winter, in today's money.

<viz derFlat>

With the fair rate you pay too much in the first winter and too little in the third. The bars to the left are exactly as long as those to the right.`,
      steps: R`### Step 1. What happens to your loan?
You pay floating to your lender, receive floating from the bank, and pay fixed to the bank. The two floating payments cancel out. What remains is a loan with a fixed rate. Nobody has touched the original contract.

### Step 2. What are the floating payments worth today?
Nobody knows the future rates, but the discount factors contain the rates that can be fixed today (forward rates).
%% From discount factors to rates
\frac{1}{0.98}-1=2.041\% || Rate for the first year.
\frac{0.98}{0.94}-1=4.255\% || Rate for the second year: what turns 0.94 into 0.98.
\frac{0.94}{0.89}-1=5.618\% || Rate for the third year. The market expects rising rates.
2.041\cdot0.98=2,\quad 4.255\cdot0.94=4,\quad 5.618\cdot0.89=5 || Each payment on 100, in today's money.
2+4+5=11 || All floating payments together are worth 11.
100-89=11 || The same without any work: 100 today minus the present value of 100 in three years. This always holds.
%%

### Step 3. The fair fixed rate
%% The fixed side must also be worth 11
s\cdot(0.98+0.94+0.89)=s\cdot2.81 || The same payment s every year, each brought to today.
s=\frac{11}{2.81}=3.915 || Both sides are worth the same with this number.
s=\frac{1-P(T_n)}{\sum_i\tau_iP(T_i)} || With letters. The sum in the denominator is the value of receiving 1 every year.
%%
The fair rate is **3.915%**, an average of 2.04, 4.26 and 5.62, in which earlier years count a little more.

### Step 4. Who pays whom in which year?
<viz derSwap>

In the first year you pay more than you receive. This is no loss. You pay in advance for the later years. It also shows a danger: after the first year the *bank* owes you something in terms of value. If it went bankrupt then, you would lose.

### Step 5. A year later
Two years remain. Rates have risen, and the new discount factors are 0.96 and 0.91. What is your swap worth?
%% Compare with a new swap
\frac{1-0.91}{0.96+0.91}=4.813\% || A new two-year swap would cost 4.813%.
4.813-3.915=0.898 || You pay 0.898 less each year than others would now.
0.898\cdot1.87=1.68 || For two years, in today's money, per 100.
%%
On 100 million the swap is worth **1.68 million** to you. The payer of the fixed rate gains when rates rise. It is the same thought as with the forward: new price minus old price, discounted.`,
      map: R`| Heating | Swap | Our number |
|---|---|---|
| Real bill of a winter | floating payment | 2.04, 4.26, 5.62 |
| Flat rate | swap rate $s$ | 3.915 |
| Weight of a winter in today's money | discount factor $P(T_i)$ | 0.98, 0.94, 0.89 |
| Weights of all winters | the sum in the denominator | 2.81 |
| Both sides equal at the start | value zero | 11 against 11 |

%% The flat rate as a balance
\text{all real bills today}=100-89=11 || What the supplier pays.
\text{all flat payments today}=s\cdot2.81 || What you pay.
s=\frac{11}{2.81}=3.915 || Both pans of the scales are level.
%%
**Why does the contract get a value later?** After a year gas has become dearer. New customers pay a flat rate of 4.813, but you still have your old contract at 3.915. Your neighbour would pay you for it: 0.898 less every winter. That is the value of your swap.

**Why was the payment of the first winter no loss?** You paid 3.915 and used only 2.04. That is like filling a hot-water bottle for later. But it also means that you have *lent* the supplier something. If the supplier goes bankrupt after the first winter, the bottle is gone.

> Where the picture stops being true: nobody heats with a swap. The two parties do not exchange gas or loans, they pay only the difference between flat rate and real bill.`,
      check: R`?? Rates fall after you have agreed to pay fixed. What happens to your swap?
- Its value rises.
+ Its value becomes negative.
- It stays at zero, because no principal is exchanged.
= You pay 3.915%, while new swaps are cheaper. For the bank, which receives fixed, the swap is now worth something.
??
?? A pension fund has obligations far in the future and suffers when rates fall. Which side of a swap helps?
+ Receive fixed.
- Pay fixed.
= Receiving fixed is like holding a long bond with borrowed money. It gains when rates fall, exactly when the obligations become more expensive.
??
?? Why does a currency swap carry more credit risk than an interest rate swap with the same notional?
- Because interest is paid more often.
+ Because the principal is exchanged back at the end at the old rate.
- Because currencies have no forward price.
= If the exchange rate has moved by 20%, 20% of the principal is at stake, and this until the very last day.
??`,
      traps: R`The swap is unfair, because the payer of fixed loses money at first :: The present values of both sides are equal. With a rising curve, the fixed payer pays more at first and receives more later.
The notional is exchanged :: Not in an interest rate swap. There only the difference in interest is paid. In a currency swap it is exchanged.
A swap turns an expensive loan into a cheap one :: It changes the *kind* of rate. The credit margin of the loan remains.`,
      try: R`Discount factors: 0.96 for one year, 0.92 for two. (a) What is the fair two-year swap rate? (b) You receive this rate on 50 million. Right after the start all discount factors change to 0.97 and 0.94. What is your swap worth?
++ Solution
1. $s=\frac{1-0.92}{0.96+0.92}=\frac{0.08}{1.88}=4.255\%$.
2. New rate: $\frac{1-0.94}{0.97+0.94}=\frac{0.06}{1.91}=3.141\%$.
3. You receive 1.114 points more than new swaps pay: $0.01114\cdot1.91\cdot50\text{ million}=1.06$ million. The gain is positive because rates have fallen and you receive fixed.
++`,
      sum: R`1. In an interest rate swap two parties exchange fixed against floating interest on a notional that is not itself paid.
2. The floating side is worth 1 minus the last discount factor per unit of notional.
3. The fair fixed rate makes both sides worth the same, so it is a weighted average of the forward rates.
4. Later the value is the difference between the new and the old swap rate, times the value of receiving 1 each year.
5. The payer of fixed gains when rates rise, the receiver gains when they fall.`,
      sym: R`s | Swap rate s | The fixed rate with which both sides are worth the same today.
\tau_i | Length of period i | In years: 1 for annual, 0.5 for semiannual payments.`,
      viz: { derFlat: root => { const P = [.98, .94, .89], L = [2.0408, 4.2553, 5.618]; Z.bars(root, { title: 'Find the fair flat rate', note: 'Real bill minus flat rate, in today’s money, per 100. To the right: you profit from the flat rate.', signed: true, max: 4, sliders: [['s', 'Flat rate', 2, 6, .005, 5, f(3)]], buttons: [['Find the fair rate', (s, show, go) => go({ s: 3.915 }, 900)]],
        rows: v => { const d = P.map((p, i) => p * (L[i] - v.s)), t = d[0] + d[1] + d[2]; return [...d.map((x, i) => [`Winter ${i + 1}: bill ${f(2)(L[i])}`, x, sg(2)(x), x < 0 ? C.bad : C.ok]), ['All winters together', t, sg(2)(t), C.hot]]; },
        out: v => { const t = 11 - 2.81 * v.s; return `<span>${Math.abs(t) < .015 ? `<b style="color:${C.ok}">Fair.</b> Nobody gives anybody a present.` : t > 0 ? 'Too low: the supplier would lose.' : 'Too high: you would lose.'}</span>`; } }); }, derSwap: root => KT.tools.walk(root, 'Three years, seen from the payer of the fixed rate', 'Per 100 of notional; expected floating rate minus fixed 3.915', [
        ['Year 1', 'You receive 2.04 and pay 3.91. The difference of −1.87 is worth −1.84 today.', 'Receive 2.04, pay 3.91', '−1.84', 100],
        ['Year 2', 'You receive 4.26 and pay 3.91. In today’s money +0.32.', 'Receive 4.26, pay 3.91', '+0.32', 17],
        ['Year 3', 'You receive 5.62 and pay 3.91. In today’s money +1.52.', 'Receive 5.62, pay 3.91', '+1.52', 83],
        ['The sum', '−1.84 + 0.32 + 1.52 = 0. The swap is fair, although no single year is.', 'All three years', '0.00', 0]]) }
    },
    futhedge: {
      before: R`- Forwards and futures: [the kinds of derivatives](@derivs:types), [their value](@derivs:value).
- **Standard deviation** (typical size of a fluctuation) and **correlation** (how strongly two things move together, between −1 and +1).`,
      ask: R`An airline needs 1 million litres of jet fuel in six months. There is no futures contract on jet fuel. But there is one on heating oil, a close relative.

**How much heating oil should the airline buy forward: 1 million litres, more, or less? And how much of the risk really disappears?**`,
      like: R`Put on **headphones that cancel noise**. A small microphone listens to the engine of the aeroplane, and the headphones play exactly the *opposite* sound. Noise plus opposite noise is silence.

That is hedging. The engine is the price of jet fuel, the opposite sound is the futures position. But our headphones have a problem: they do not hear the engine itself, only *a similar engine* next door (heating oil). So two questions arise:

- **How loud should the opposite sound be?** Too soft, and you still hear the engine. Too loud, and you hear the headphones instead.
- **How quiet can it get at best?** That depends only on how similar the two engines sound.

Turn the volume and find the quietest point. Then change the similarity.

<viz derNoise>`,
      steps: R`### Step 1. In which direction?
Ask first: *what hurts?* A rise of the fuel price. So the futures position must gain when prices rise. The airline **buys** futures (long hedge). A farmer, hurt by falling prices, would sell (short hedge).

### Step 2. What if the futures fitted perfectly?
Jet fuel rises by 10 cents, the futures rises by 10 cents. The extra cost and the gain cancel out. One litre of futures for each litre of fuel would be right, and nothing would remain. In reality the two move only *similarly*. The difference between them is called the **basis**, and its movements are the risk that remains.

### Step 3. Look at how they have moved
Over past months: a typical change of jet fuel is $\sigma_S=4$ cents, of the futures $\sigma_F=5$ cents, and the correlation is $\rho=0.8$.

If the futures moves by 5 cents, how much does jet fuel move on average? Not 4, but $0.8\cdot4=3.2$, because they do not always move together. So for each cent of futures movement it is
$$h^*=\rho\,\frac{\sigma_S}{\sigma_F}=0.8\cdot\frac45=0.64$$
The airline buys futures for **640,000 litres** and not for a million. The other fluctuations of heating oil have nothing to do with jet fuel, and a larger hedge would bring them in as a new risk.

### Step 4. Check that 0.64 is the best
Per litre, the hedged position fluctuates by $\Delta S-h\,\Delta F$. Its variance is
%% The variance for different hedge ratios
\sigma^2(h)=\sigma_S^2+h^2\sigma_F^2-2h\rho\sigma_S\sigma_F || Rule for the variance of a difference.
h=0:\ \ 16 || No hedge: 4 squared.
h=1:\ \ 16+25-32=9 || One to one: better, but not the best.
h=0.64:\ \ 16+10.24-20.48=5.76 || The smallest value.
16\cdot(1-0.8^2)=5.76 || The same in short: what remains is the share 1 minus ρ squared.
%%
<viz derHedge>

### Step 5. How good is that?
The variance falls by 64%. That sounds excellent. But people feel the *standard deviation*, and it falls from 4 to $\sqrt{5.76}=2.4$ cents, by only 40%. For a hedge that removes half of the fluctuation one needs a correlation of 0.87.

### Step 6. The same idea elsewhere
- **Shares:** how strongly does my portfolio move when the index moves by 1%? This is beta. Number of contracts = beta times portfolio value divided by contract value.
- **Bonds:** how strongly does the price move when yields move? This is duration. Number of contracts = (value · duration of the portfolio) divided by (value · duration of the futures).

It is always the same question: *how much does my position move when the futures moves by one?*`,
      map: R`| Headphones | Hedge | Our number |
|---|---|---|
| Noise of the aeroplane | $\sigma_S$ | 4 cents |
| Loudness of the similar engine | $\sigma_F$ | 5 cents |
| Similarity of the two sounds | correlation $\rho$ | 0.8 |
| Volume of the opposite sound | hedge ratio $h$ | best: 0.64 |
| Noise that no headphones can remove | basis risk | 2.4 cents |

%% The best volume in two thoughts
\frac{\sigma_S}{\sigma_F}=\frac45=0.8 || First match the loudness: the engine next door is louder, so turn it down.
\rho\cdot0.8=0.8\cdot0.8=0.64 || Then trust it only as far as it is similar. A sound that has nothing to do with yours should not be played at all.
%%
**Why does similarity of 0.8 remove only 40% of the noise?** Because the part that is *not* similar stays completely. Of the variance $0.8^2=64\%$ disappears, and what you hear is the root of the rest: $4\cdot\sqrt{0.36}=2.4$. Silence needs a similarity very close to 1.

**Beta and duration are volume knobs too.** A portfolio with a beta of 1.3 is a louder engine than the index, so you need 1.3 times the opposite sound.

> Where the picture stops being true: headphones measure the sound a thousand times a second. A hedge is set from *past* data and stays for months. If the two engines begin to sound different, you notice it only when it has become loud.`,
      check: R`?? The correlation between your good and the futures is zero. What is the best hedge ratio?
- 1
+ 0
- 0.5
= Then the futures explains nothing of your risk. Every contract only adds a new risk.
??
?? A producer sells futures at 70 today. At the end the spot price is 64 and the futures price 65. Which price has the producer effectively received?
- 70
+ 69
- 64
= 64 from the sale plus a gain of 5 on the futures. In short: 70 plus the final basis of −1.
??
?? A portfolio of 20 million has a beta of 1.5. One index futures is worth 100,000. How many contracts make the portfolio independent of the market?
- Buy 300
+ Sell 300
- Sell 200
= 1.5 · 20,000,000 / 100,000 = 300, and they must gain when the market falls, so they are sold.
??`,
      traps: R`A hedge removes risk :: It exchanges a large risk (the price) for a smaller one (the basis).
A perfect hedge has as many units as the exposure :: Only if both move one to one. Otherwise the best number is ρ·σS/σF per unit.
The hedge lost money, so it was wrong :: If the hedge loses, the business has gained. Decide before the start that both are judged together.
Long needs can simply be hedged with a chain of short contracts :: Each renewal brings a new basis risk, and losses on futures must be paid in cash at once, while the gain on the business comes years later.`,
      try: R`A coffee roaster needs 300 tonnes in four months. Typical changes: roaster's coffee 90 per tonne, futures 100, correlation 0.95. One contract is 10 tonnes. (a) How many contracts, bought or sold? (b) How much typical fluctuation per tonne remains?
++ Solution
1. $h^*=0.95\cdot90/100=0.855$.
2. $0.855\cdot300/10=25.65$, so buy 26 contracts, because rising prices hurt.
3. Remaining: $90\cdot\sqrt{1-0.95^2}=90\cdot0.312=28$ per tonne instead of 90.
++`,
      sum: R`1. Choose the direction by asking what hurts: the futures must gain in exactly this case.
2. A hedge replaces price risk by basis risk, the risk that the two prices do not move together.
3. The best number of futures per unit is the correlation times the ratio of the standard deviations, which is the slope of a regression.
4. The variance falls by the share ρ squared, the standard deviation by clearly less.
5. Beta for shares and duration for bonds answer the same question: how much does my position move with the futures?`,
      viz: { derNoise: root => Z.bars(root, { title: 'Turn the volume of the opposite sound', note: 'Typical monthly fluctuation of the fuel bill, in cents per litre.', max: 6, sliders: [['h', 'Volume (hedge ratio)', 0, 1.6, .01, 1, f(2)], ['r', 'Similarity (correlation)', 0, 1, .05, .8, f(2)]], buttons: [['Find the quietest point', (s, show, go) => go({ h: .8 * s.r.value }, 900)]],
        rows: v => { const q = sq0(16 + 25 * v.h * v.h - 40 * v.h * v.r), b = 4 * sq0(1 - v.r * v.r); return [['Noise without headphones', 4, '4.00', C.soft], ['Noise with this volume', q, f(2)(q), q > 4 ? C.bad : C.water], ['Best possible with this similarity', b, f(2)(b), C.ok]]; },
        out: v => { const d = v.h - .8 * v.r; return `<span>${Math.abs(d) < .006 ? `<b style="color:${C.ok}">Quietest point.</b> Hedge ratio ${f(2)(v.h)}, and ${f(0)(100 * (1 - sq0(1 - v.r * v.r)))}% of the noise is gone.` : d > 0 ? 'Too loud: you hear the headphones.' : 'Too soft: you still hear the engine.'}</span>`; } }), derHedge: root => KT.tools.curves(root, 'How much heating oil is best?', 'Fluctuation per litre in cents, depending on the hedge ratio', { x: [0, 1.6, 'Futures per litre of jet fuel (h)'], y: [0, 7, 'Standard deviation'], fx: v => v.toFixed(1), zero: false }, [
        ['No hedge', () => 4, 'The starting point', 'Without futures the cost per litre fluctuates by 4 cents.'],
        ['Correlation 0.8', h => Math.sqrt(16 + 25 * h * h - 32 * h), 'More and more futures', 'At first the fluctuation falls. At 0.64 it is smallest with 2.4 cents. After that it rises again, and beyond 1.28 the hedge does more harm than good.'],
        ['Correlation 0.95', h => Math.sqrt(16 + 25 * h * h - 38 * h), 'If the two moved more alike', 'The best point is lower (1.25 cents) and lies further to the right, at 0.76.'],
        ['Correlation 0.3', h => Math.sqrt(16 + 25 * h * h - 12 * h), 'If they had little in common', 'The best hedge is small and hardly helps. The curve soon rises above 4.']]) }
    },
    clearing: {
      before: R`- What a forward and a futures are, and what margin means: [the value of forwards and futures](@derivs:value).`,
      ask: R`Three banks have traded with each other. A owes B 100, B owes C 90, C owes A 80. All payments are due tonight. In the afternoon **B goes bankrupt**.

**Who loses how much, and what would be different if a clearing house stood in the middle?**`,
      like: R`Three friends come back from a holiday. A owes B 100, B owes C 90, and C owes A 80. They could run around with notes of 270 in total. Or they put everything on **one table** and let somebody work out what remains: A puts down 20, B and C take 10 each. Done.

This table is the clearing house. But it does more than calculate. It says: *"From now on nobody owes anything to a friend. Everybody owes only the table, and the table owes everybody."* If B disappears overnight, C does not even notice.

Of course somebody must stand behind the table. That is why it is built like a **harbour with several walls**, one behind the other. When a wave comes, the first wall breaks it, and only a larger wave reaches the next one. Send waves of different height:

<viz derWalls>`,
      steps: R`### Step 1. Without a clearing house
C has a claim of 90 against B. An administrator now runs B, collects the 100 from A, and has many other creditors. If they receive 40%, C gets 36 and loses **54**. But C needed the 90 in order to pay A. So A must fear for its 80 as well. A failure at one place becomes a doubt about everybody.

### Step 2. Put somebody into the middle
Now every contract is replaced by two: buyer against clearing house, clearing house against seller. This replacement is called **novation**. Add up what each bank owes and is owed.
%% Netting
\text{A: }+80-100=-20 || A owes the clearing house 20 in total.
\text{B: }+100-90=+10 || B is owed 10.
\text{C: }+90-80=+10 || C is owed 10.
-20+10+10=0 || The clearing house itself has no position. It only stands between.
%%
Payments of 270 have become payments of 40. If B fails tonight, nobody loses anything: B was even owed money.

### Step 3. The real danger: tomorrow
The clearing house settles every evening. So the danger is not the past but the next days. If B fails, its contracts must be sold, and during these days the price can move. For this case the clearing house demands two things.
- **Variation margin**: pay today's loss today.
- **Initial margin**: a deposit for a bad move during the time needed to sell. Say this move is at most 12 in 99 of 100 cases. Then the deposit is 12.

### Step 4. The hundredth case
B fails, and the price moves by 30 before its positions have been sold. Who pays? There is a fixed order, the **default waterfall**.

<viz derFall>

The order is chosen so that whoever took the risk pays first. The survivors come late, but they do come, and so all members have an interest in strict rules.

### Step 5. What has been gained, what has been lost?
Gained: far smaller claims, clear rules, nobody has to trust a stranger. Lost: money that is tied up in deposits. And in a crisis fluctuation rises, so the deposits rise, and **everybody needs cash on the same day, when it is scarcest**. The risk of default has been exchanged for a risk of liquidity. And many small dangers have become one that must never happen: the failure of the clearing house itself.`,
      map: R`| On the table, in the harbour | Clearing house | Our number |
|---|---|---|
| Only the remainder is paid | netting | 40 instead of 270 |
| "You owe only the table" | novation | every contract becomes two |
| Settling every evening | variation margin | today's loss |
| First wall: deposit of the one who left | initial margin | 12 |
| Next walls | default fund, own money of the house | 5, 3 |
| Last wall: the other friends | contributions of the survivors | only in a very large wave |

**Why does the one who caused the damage pay first?** If all paid from a common pot at once, it would be clever to be careless. The order of the walls makes everybody look after their own deposit.

**And why can the harbour itself become dangerous?** In fine weather the walls look too high, and people complain about the cost. When the storm comes, the harbour master demands that everybody *raises the walls today*. All need stones on the same day. This was seen in March 2020: not the losses were the problem, but the cash for the deposits.

> Where the picture stops being true: a harbour protects from the sea, which is not affected by the walls. The deposits themselves can make the storm worse, because members sell things in a hurry in order to pay them.`,
      check: R`?? A bank has bought 500 contracts from X and sold 500 identical ones to Y, both through the clearing house. How large is its risk?
- 1,000 contracts
- 500 contracts
+ None
= Both contracts are against the clearing house and cancel. With direct contracts the bank would depend on X *and* on Y.
??
?? What does the initial margin protect against?
- Losses that have already happened.
+ Losses that may still happen until the position of a defaulter is closed.
- Fraud by the clearing house.
= Past losses are paid daily as variation margin. The initial margin looks forward.
??
?? Why do clearing houses ask for more margin exactly when markets are nervous, and why is this dangerous?
+ Larger possible moves need larger deposits, but everybody has to find cash at the same moment.
- They want to earn from the crisis.
- The rules are set by the government.
= This effect is called procyclicality. It protects the clearing house and strains the members.
??`,
      traps: R`With a clearing house there is no counterparty risk any more :: There is one counterparty left: the clearing house. The risk is smaller and better controlled, but it is concentrated in one place.
The clearing house takes a view on prices :: It has equal positions on both sides. It loses only if a member fails *and* the price moves further than the deposit covers.
All derivatives should be cleared :: A contract that cannot be valued every day or sold to others quickly cannot be cleared safely.`,
      try: R`Four banks: A owes B 60, B owes C 60, C owes D 60, D owes A 40. (a) What are the positions after netting through a clearing house? (b) By how much do the payments shrink?
++ Solution
1. A: $+40-60=-20$. B: $+60-60=0$. C: $+60-60=0$. D: $+60-40=+20$.
2. Before: $60+60+60+40=220$. After: A pays 20, D receives 20, so 40 of payments. That is less than a fifth.
++`,
      sum: R`1. A clearing house becomes the buyer to every seller and the seller to every buyer, so nobody has to trust a stranger.
2. Netting through one centre turns many gross claims into a few small net positions.
3. Variation margin pays past losses every day, and initial margin covers possible losses until a defaulter's positions are closed.
4. If this is not enough, the default waterfall decides who pays: first the defaulter, then the clearing house, then the other members.
5. The price for this safety is a need for cash that is greatest in a crisis, and a single institution that must not fail.`,
      terms: R`novation | One contract is replaced by two new ones, each with the clearing house as the other side.
netting | Claims and debts are set off against each other, and only the difference counts.`,
      viz: { derWalls: root => { const Ls = [['Deposit of the failed member', 12], ['Its part of the default fund', 5], ['Own money of the clearing house', 3], ['Default fund of the others', 1e9]]; Z.bars(root, { title: 'A wave hits the harbour', note: 'How much of the loss does each wall take? (Amounts are invented.)', max: 30, sliders: [['x', 'Loss', 0, 50, 1, 9, f(0)]],
        rows: v => { let r = v.x; return Ls.map(([n, c], i) => { const t = min(r, c); r -= t; return [n + (c < 1e8 ? ` (${c})` : ''), t, f(0)(t), i === 0 ? C.water : i < 3 ? C.hot : C.bad]; }); },
        out: v => `<span>${v.x <= 12 ? 'The deposit is enough. This is meant to happen in 99 of 100 cases.' : v.x <= 20 ? 'The other members have not lost anything yet.' : 'Now the others pay for a member they have perhaps never dealt with.'}</span>` }); }, derFall: root => KT.tools.walk(root, 'Who pays the loss of 30?', 'Default waterfall with invented amounts', [
        ['First the defaulter’s deposit', 'The initial margin of B is used up completely.', 'Initial margin of B: 12', '18 left', 60],
        ['Then the defaulter’s second contribution', 'Every member has paid into a common default fund. The part of B is used first.', 'Default fund, share of B: 5', '13 left', 43],
        ['Then the clearing house', 'It puts in some of its own capital. So it has an interest in setting the deposits high enough.', 'Own capital of the clearing house: 3', '10 left', 33],
        ['Then the others', 'The contributions of A, C and all other members to the fund. Here innocent members begin to pay.', 'Default fund, other members: 10', '0 left', 0],
        ['And if that were not enough?', 'Additional calls on the members up to a limit, reduced payment of gains, and in the end closing all contracts. In practice almost every default ended at the first or second step.', 'Reserve: further calls', 'not needed']]) }
    },
    commodity: {
      before: R`- How a forward price follows from the cost of waiting: [arbitrage and the cost of carry](@derivs:carry).`,
      ask: R`Oil costs 75 today, and a year later it costs 75 again. Two investors held oil futures all year and renewed them every month. **One lost about 9%, the other gained about 10%.** (The first lived in a year with full storage tanks, the second in a year with empty ones.) How can this be, if the price of oil has not moved?`,
      like: R`Stand on an **escalator** without moving your feet. You get somewhere although you do not walk. On which floor you arrive depends on whether you have stepped on the one that goes up or the one that goes down.

The oil price is your feet. The slope of the futures curve is the escalator.

- **Contango** is an escalator that goes *down*. Each month you buy at 75.60 something that is worth 75 at the end. If you want to stay at the same height, you have to walk upwards.
- **Backwardation** is an escalator that goes *up*: you buy at 74.40, and at the end it is worth 75.

And why does it run down in one year and up in another? Think of **bread on the evening before a holiday**. If the shelves are full, nobody pays extra for it now. If only three loaves are left and guests are coming, people pay more for bread *today* than for the promise of bread on Tuesday.

<viz derEsc>`,
      steps: R`### Step 1. Why oil is not a share
A share lies in a computer. Oil needs a tank, and somebody will *burn* it. This gives the owner of a full tank two things that the owner of a share does not have: the cost of storage, and the advantage of being able to go on working when others have run out. This advantage is called the **convenience yield**.

### Step 2. Two states of the world
%% The same formula, two results
F_0=S_0e^{(r+u-y)T} || Interest r and storage u make later delivery dearer, the convenience yield y makes it cheaper.
\text{full tanks: }y\approx0\ \Rightarrow\ F_0>S_0 || Nobody pays for immediate delivery. Later delivery costs more: **contango**. Futures at 75.60.
\text{empty tanks: }y\text{ large}\ \Rightarrow\ F_0<S_0 || Refineries pay extra to get oil *now*. Later delivery is cheaper: **backwardation**. Futures at 74.40.
%%

### Step 3. The first investor: a year in contango
Each month the investor buys the futures at 75.60. At the end of the month a futures must equal the spot price, 75. The investor has lost 0.60, about 0.8%, and does the same again next month.
$$\left(\frac{75}{75.6}\right)^{12}-1=-9.1\%$$

### Step 4. The second investor: a year in backwardation
Now the futures costs 74.40 and rises to 75 each month: +0.8%, twelve times, **+10.1%**. The oil price did the same in both cases, namely nothing.

<viz derRoll>

### Step 5. So where does the return come from?
Three sources, which must be kept apart:
1. the change of the **spot price** (here 0),
2. the **roll return** from the slope of the curve (here −9.1% or +10.1%),
3. **interest** on the cash that lies behind the futures (for example 4%).

A newspaper reports only the first. Over long periods the second has often been more important.

### Step 6. Why can this not be arbitraged away?
In contango everything is in order: one could buy oil, store it and sell forward, and this just covers the cost. In backwardation one would have to *sell* oil from one's tank and buy it back later. But the refinery needs its stock to be able to work. So the forward price has an upper limit, but no firm lower limit. The gap shows how scarce the good is.`,
      map: R`| Escalator and bread | Commodity market | Our number |
|---|---|---|
| Walking on the escalator | change of the spot price | 0% |
| The escalator itself | roll return | −9.1% or +10.1% |
| Coins you find on the way | interest on the cash | 4% |
| Full shelves | $y\approx0$, contango | futures 75.60 |
| Empty shelves | large convenience yield $y$, backwardation | futures 74.40 |

**What is the convenience yield?** It is the good feeling of having bread in the house. You cannot see it on any account. But you can measure it: it is what people pay *more* for bread now than for bread later.

**Why does nobody turn the escalator round?** The one that goes down cannot become too steep: somebody would buy oil, put it into a tank and sell it forward. For the one that goes up there is no such person, because one would have to sell oil that is needed today, and nobody lends the last loaf of bread.

> Where the picture stops being true: an escalator has a constant speed. The futures curve changes its slope and even its direction during the year, often just when the spot price moves too.`,
      check: R`?? The oil curve changes from contango to backwardation. What has probably happened?
- Interest rates have risen.
+ Stocks have become scarce.
- The market expects a higher price next year.
= Backwardation means that immediate delivery is worth a premium. This is the case when tanks are nearly empty.
??
?? A fund holds oil futures in strong contango. The oil price rises by 5% in a year. The fund
- gains 5%.
- gains more than 5%.
+ can lose money.
= The roll costs can be larger than the rise in price. This has happened to many retail investors.
??
?? Why is the convenience yield of gold close to zero?
+ Nobody needs gold for production tomorrow, and huge stocks exist.
- Gold cannot be stored.
- Gold has no futures market.
= Gold is held as an investment and hardly used up. So its forward price follows interest and storage.
??`,
      traps: R`Contango means that the price is expected to rise :: It means that later delivery costs more, usually because interest and storage have to be paid. It is not a forecast.
A commodity fund follows the commodity price :: It follows futures. The slope of the curve and the interest come in addition.
Rolling means losing or gaining money at the moment of the exchange :: At that moment only one contract is exchanged for another at fair prices. The loss or gain arises afterwards, when the new contract moves towards the spot price.`,
      try: R`Gas costs 40 today, the futures for delivery in six months 46. Interest is 4% a year, storage 6% a year. (a) Which futures price would interest and storage alone explain? (b) What does the rest tell you?
++ Solution
1. $40\,e^{(0.04+0.06)\cdot0.5}=40\,e^{0.05}=42.05$.
2. The futures at 46 is above this. With freely available storage one would buy, store and sell forward. So storage must be scarce or full, or the six months lead into the winter, when gas is worth more.
3. Storage for the winter is itself a valuable thing. Its value is the difference that remains.
++`,
      sum: R`1. Commodities are used up and must be stored, so interest, storage and convenience yield all shape the forward price.
2. With full stocks later delivery is dearer (contango), and with scarce stocks it is cheaper (backwardation).
3. The return of a futures investor is spot price change plus roll return plus interest on the cash.
4. In contango the roll costs money each month, in backwardation it brings money.
5. A forward price that is too high can be arbitraged by storing, but one that is too low cannot, because users do not give up their stocks.`,
      sym: R`y | Convenience yield y | The advantage, as a yearly rate, of having the good at hand now. High when stocks are scarce.
u | Storage rate u | Costs of storing and insuring, as a percentage of the price per year.`,
      viz: { derEsc: root => Z.bars(root, { title: 'A year on the escalator', note: 'You buy the next futures every month. Interest on the cash: 4%.', signed: true, max: 40, sliders: [['m', 'Futures compared with spot', -1.6, 1.6, .1, .8, v => sg(1)(v) + '%'], ['s', 'Oil price in the year', -30, 30, 1, 0, v => sg(0)(v) + '%']],
        rows: v => { const r = 100 * ((1 + v.m / 100) ** -12 - 1), t = ((1 + v.s / 100) * (1 + r / 100) - 1) * 100 + 4; return [['Walking: spot price', v.s], ['The escalator: roll return', r], ['Coins on the way: interest', 4], ['Where you arrive', t]].map((x, i) => [x[0], x[1], sg(1)(x[1]) + '%', i === 3 ? C.hot : x[1] < 0 ? C.bad : C.ok]); },
        out: v => `<span>${v.m > .05 ? 'Contango: the escalator goes down.' : v.m < -.05 ? 'Backwardation: the escalator goes up.' : 'A flat curve: the escalator stands still.'}</span>` }), derRoll: root => KT.tools.curves(root, 'A year in which the oil price does not move', 'Value of 100 invested, spot price always 75', { x: [0, 12, 'Month'], y: [85, 118, 'Value'], zero: false }, [
        ['Oil price', () => 100, 'What the newspaper reports', 'Unchanged.'],
        ['Futures in contango', t => 100 * (75 / 75.6) ** t, 'Buy at 75.60, end at 75, twelve times', 'Every month 0.8% is lost. After a year 90.9 are left.'],
        ['Futures in backwardation', t => 100 * (75 / 74.4) ** t, 'Buy at 74.40, end at 75, twelve times', 'Every month 0.8% is gained. After a year it is 110.1.'],
        ['Backwardation plus 4% interest', t => 100 * (75 / 74.4) ** t * Math.exp(.0392 * t / 12), 'And the cash earns interest', 'The futures needed only a deposit. The rest of the money earned interest: about 114.5 at the end.']]) }
    },
    fx: {
      before: R`- You know that money earns interest.
- The idea of a forward price: [arbitrage and the cost of carry](@derivs:carry).`,
      ask: R`One euro costs 1.10 dollars. In dollars you earn 5% a year, in euros 2%. **Why does not everybody move their euros into dollars, collect the extra 3%, and change back after a year?**

There is one answer that is always true and another that is usually told but often wrong. You should be able to tell them apart.`,
      like: R`Two supermarkets. The first gives you 2% of your purchases back at the end of the year, the second 5%. Of course you want to go to the second. But at its door stands somebody who changes your money into the *vouchers of this shop* and back again. And in the window you can read already today at what rate vouchers will be changed back in a year: a little worse, **by exactly 3%**.

That is covered interest parity. The advantage inside the shop is taken back at the exit.

You can also refuse to look at the window and *hope* that the rate at the exit will be better. This is the carry trade. People often compare it with **picking up coins in front of a steamroller**: it goes well a hundred times, coin after coin, and then once it does not. Choose the rate at the exit:

<viz derExit>`,
      steps: R`### Step 1. Read the quote
EUR/USD = 1.10: the **first** currency is the good, the **second** is the money. One euro costs 1.10 dollars. If the number rises to 1.21, the euro has become 10% dearer. The dollar has *not* fallen by 10%: it costs $1/1.21=0.826$ euros instead of $1/1.10=0.909$, which is 9.1% less.

### Step 2. The trip into dollars and back
%% 100 euros on two ways
100\cdot1.02=102 || At home: 2% interest in euros.
100\cdot1.10=110 || Abroad: change into dollars today.
110\cdot1.05=115.5 || Earn 5% interest.
\frac{115.5}{X} || Change back in a year at the rate X. Everything depends on X.
\frac{115.5}{X}=102\ \Rightarrow\ X=1.1324 || With this rate both ways bring the same.
%%
If the euro still costs 1.10 in a year, you have 105 and were clever. If it costs 1.20, you have 96.25 and have lost.

### Step 3. The answer that is always true
You can fix X **today** with a forward contract. If the bank offered 1.10 for next year, everyone would make the trip without risk, and the bank would be ruined. So the forward rate must be exactly 1.1324:
$$F=S\cdot\frac{1+r_{quote}}{1+r_{base}}=1.10\cdot\frac{1.05}{1.02}=1.1324$$
This is **covered interest parity**. The extra 3% is taken back exactly by the forward rate. It is arithmetic, not opinion.

### Step 4. The answer that is often wrong
Without the forward contract you must *hope*. The theory says: on average the dollar will fall by 3%, because otherwise the trip would be too attractive (**uncovered interest parity**). The data say otherwise: currencies with high interest have on average *not* fallen enough. This is why the **carry trade** exists: borrow in the cheap currency, invest in the dear one.

<viz derFx>

The figure shows the catch: small gains for a long time, then a crash.

### Step 5. And in the long run: prices
If a basket of goods costs 100 euros here and 120 dollars there, a rate of 1.20 would make both equally dear. This is **purchasing power parity**. From it follows a rule for changes: the currency with the higher inflation falls by the difference. Over ten years it works fairly well, over one year hardly at all.

### Step 6. The three parities side by side
| Parity | It links | Holds |
|---|---|---|
| Covered interest parity | forward rate and interest rates | almost exactly, by arbitrage |
| Uncovered interest parity | expected spot rate and interest rates | poorly in the short run |
| Purchasing power parity | spot rate and price levels | only over many years |`,
      map: R`| Supermarket | Foreign exchange | Our number |
|---|---|---|
| Bonus in the first and second shop | interest rates | 2% and 5% |
| Changing at the entrance | spot rate $S$ | 1.10 |
| Rate in the window for the exit | forward rate $F$ | 1.1324 |
| Hoping for a better rate at the exit | carry trade | wins as long as the euro stays below 1.1324 |
| The same basket costs 100 here and 120 there | purchasing power parity | rate 1.20 |

%% The exit takes back what the shop gives
\frac{1.05}{1.02}=1.0294 || The shop gives 2.94% more than the one at home.
\frac{1.1324}{1.10}=1.0294 || The rate at the exit is worse by the same factor.
%%
**Purchasing power parity is the price of a coffee.** If a coffee costs 3 euros here and 6 dollars there, travellers find one of the two countries dear. The magazine The Economist has done this comparison with a hamburger since 1986. But nobody flies to New York for a cheaper coffee, and so prices may differ for years before something moves.

> Where the picture stops being true: the rate in the window is exact only as long as banks lend to one another without worries. In 2008 and later it differed a little from the calculation, because dollars themselves had become scarce.`,
      check: R`?? USD/JPY rises from 150 to 160. What has happened?
+ The dollar has become dearer, the yen weaker.
- The yen has become stronger.
- Both have become dearer.
= The first currency is the good. One dollar now costs 160 yen instead of 150.
??
?? Currency A has 1% interest, currency B 7%. In the forward market B is
- dearer than today.
+ cheaper than today, by about 6%.
- the same as today.
= The forward rate takes the interest advantage back. It says nothing about whether B will really fall.
??
?? EUR/USD = 1.10 and USD/CHF = 0.90. What is EUR/CHF?
+ 0.99
- 1.22
- 0.82
= One euro is 1.10 dollars, and each dollar is 0.90 francs: 1.10 · 0.90 = 0.99. The dollar cancels like in a fraction.
??`,
      traps: R`The forward rate is the forecast of the market :: It follows from today's rate and two interest rates. A forecast does not enter.
If the euro rises by 10%, the dollar falls by 10% :: It falls by 9.1%, because the base has changed.
High interest is a present :: It is pay for a risk that usually shows itself all at once.
A company with only domestic customers has no currency risk :: If the currency of a foreign competitor falls, this competitor can suddenly undercut it. This economic risk is often the largest.`,
      try: R`GBP/USD is 1.25. Interest for a year: 4% in pounds, 5.5% in dollars. (a) What is the one-year forward rate? (b) A bank offers 1.28. Where do you borrow, and what do you earn on 1 million pounds?
++ Solution
1. $F=1.25\cdot\frac{1.055}{1.04}=1.2680$.
2. At 1.28 the pound is too dear in the forward market, so sell pounds forward: borrow in *dollars*, change into pounds, invest at 4%.
3. Borrow 1,250,000 dollars and get 1 million pounds. After a year: 1,040,000 pounds, sold at 1.28: 1,331,200 dollars.
4. Repay $1{,}250{,}000\cdot1.055=1{,}318{,}750$. Gain: 12,450 dollars without risk.
++`,
      sum: R`1. In a quote the first currency is the good and the second the money, and a rising number means that the first one becomes dearer.
2. The forward rate is the spot rate corrected by the two interest rates, and this is arithmetic, not a forecast.
3. The currency with the higher interest is cheaper in the forward market.
4. Without a forward contract the interest difference is a reward for a risk, and the carry trade gains slowly and loses suddenly.
5. In the long run exchange rates follow price levels, but over a year they can move far away from them.`,
      sym: R`X | Exchange rate in a year X | How many dollars one euro costs when you change back. Unknown, unless you fix it today.`,
      viz: { derExit: root => Z.bars(root, { title: 'At home or through the other shop?', note: '100 euros after a year. At home always 102. Abroad it depends on the rate at which you change back.', max: 125, sliders: [['x', 'Dollars per euro in a year', .95, 1.35, .0002, 1.1, f(4)]], buttons: [['Use the forward rate', (s, show, go) => go({ x: 1.1324 }, 800)]],
        rows: v => { const a = 115.5 / v.x; return [['At home', 102, '102.00', C.water], ['Through dollars and back', a, f(2)(a), Math.abs(a - 102) < .03 ? C.ok : a > 102 ? C.hot : C.bad]]; },
        out: v => { const d = 115.5 / v.x - 102; return `<span>${Math.abs(d) < .03 ? `<b style="color:${C.ok}">Equal.</b> At 1.1324 the trip brings nothing.` : d > 0 ? `The carry trade wins <b>${f(2)(d)}</b>: a coin picked up.` : `The carry trade loses <b>${f(2)(-d)}</b>: the steamroller.`}</span>`; } }), derFx: root => KT.tools.curves(root, 'A carry trade over eight years', 'Value of 100, invented but typical course', { x: [0, 8, 'Year'], y: [80, 145, 'Value'], zero: false }, [
        ['At home, 2%', t => 100 * 1.02 ** t, 'The quiet way', 'Two percent every year.'],
        ['Hedged trip, 5% minus forward', t => 100 * 1.02 ** t + .6, 'The covered trip', 'With a forward contract you earn exactly the same as at home. (It is drawn a hair higher so that you can see both lines.)'],
        ['Unhedged trip', t => 100 * 1.05 ** min(t, 6) * (t <= 6 ? 1 : t <= 6.5 ? 1 - .5 * (t - 6) : .75 * 1.05 ** (t - 6.5)), 'The uncovered trip', 'Six years the exchange rate hardly moves, and you earn 5%. Then the high-interest currency falls by a quarter within six months, and the whole advantage is gone: you end below the quiet way.']]) }
    },
  });
})();
