/* Vezetett leckék a kötvények moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, P = (y, n, k) => { let s = 100 / (1 + y / 100) ** n; for (let i = 1; i <= n; i++) s += k / (1 + y / 100) ** i; return s; };
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('bonds', {
    types: {
      before: R`- **Interest**: the reward for lending money, in per cent a year.
- An amount received later is worth less today. How much less is shown in the next lesson, [pricing a bond](@bonds:pricing).`,
      ask: R`A solid company wants to borrow **1,000 for five years**. The market demands **5% a year** from it. The company offers you five different papers, and each of them costs exactly 1,000 today. The next morning the market suddenly demands **6%**. **Which of the five loses the most, and which hardly anything?**

Whoever can answer this has understood why there are so many kinds of bonds.`,
      like: R`You own a flat and let it for five years. There are many ways to agree on the rent, and each of them has a brother among the bonds:

- **The same rent every year.** That is the ordinary bond with a fixed coupon.
- **No rent for five years, and a large sum at the end.** The zero-coupon bond.
- **The tenant buys the flat room by room** and pays rent only for the rooms that still belong to you. The amortising bond.
- **The rent is adjusted every year** to what other flats cost. The floater.
- **The rent rises with the price of bread.** The inflation-linked bond.

The next morning all new flats in the town cost more rent. Who is annoyed? The landlord with the old fixed contract, and most of all the one who has agreed to be paid only at the very end. The one whose rent is adjusted anyway shrugs. Move the market and see:

<viz boFlat>`,
      steps: R`### Step 1. Write down who pays what and when
| Paper | Year 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **Fixed coupon** | 50 | 50 | 50 | 50 | 1,050 |
| **Zero-coupon** | 0 | 0 | 0 | 0 | 1,276.28 |
| **Amortising** | 230.97 | 230.97 | 230.97 | 230.97 | 230.97 |
| **Floater** | 50 | market rate | market rate | market rate | 1,000 + market rate |
| **Inflation-linked** | 2% real, on a principal that grows with prices | | | | 1,000 grown with prices |

All five are worth 1,000 today, because each pays 5% on the money that is still lent out.

### Step 2. The amortising bond, one year
%% Where the 230.97 goes
1{,}000\cdot5\%=50 || Interest for the first year.
230.97-50=180.97 || The rest repays part of the debt.
1{,}000-180.97=819.03 || So in the second year only this amount is still lent, and interest falls to 40.95.
%%
The instalment stays the same, but it contains less and less interest and more and more repayment. A mortgage works like this.

### Step 3. The market wants 6%
Now each payment is worth less, the later it comes, the more. The next table shows the result (you will calculate it yourself in the next lesson).
| Paper | New value | Loss | Why |
|---|---|---|---|
| Zero-coupon | 953.71 | **−4.6%** | everything comes at the very end |
| Fixed coupon | 957.88 | −4.2% | almost everything at the end, a little earlier |
| Amortising | 972.95 | −2.7% | half of the money is back after about three years |
| Floater | about 1,000 | **about 0** | the next coupon simply adjusts to 6% |

> The question "how is interest paid?" is in truth the question "who bears the risk of changing interest rates?". With a fixed coupon it is the lender, with a floater the borrower.

### Step 4. And if prices rise?
Suppose everything becomes 3% dearer every year. After five years the 1,000 of the fixed bond buy only as much as 863 today. The **inflation-linked** bond adjusts its principal: it repays $1{,}000\cdot1.03^5=1{,}159.27$, exactly the same purchasing power. In return its coupon is only 2%. So it does not pay less. It leaves out of the coupon what the others pay you as a precaution for inflation.

### Step 5. Add security and rights
So far the borrower was the same. Now the same company adds something, and the interest it has to pay changes.
| What is added | Who gains | Interest demanded |
|---|---|---|
| nothing (plain bond) | nobody | 5.0% |
| a building as security | lender | lower, for example 4.5% |
| "you are paid only after all others" (subordinated) | borrower | higher, for example 7% |
| the company may repay early (**callable**) | borrower | higher, for example 5.6% |
| you may return the paper early (**putable**) | lender | lower, for example 4.7% |
| you may exchange it for shares (**convertible**) | lender | much lower, for example 3% |

<viz boKinds>

You need not learn a list of fifty names. Ask five questions about every paper: *who owes, how is interest paid, how is the principal repaid, what is the security, and who has additional rights?*`,
      map: R`| In the house | Bond | If the market demands 6% |
|---|---|---|
| All the rent at the end | zero-coupon | −4.6% |
| Fixed rent | fixed coupon | −4.2% |
| The tenant buys room by room | amortising | −2.7% |
| Rent follows the market | floater | about 0 |
| The tenant may give notice early | callable | tenant pays more rent for it |
| The landlord may take the flat back | putable | tenant pays less |
| The tenant may become a partner in the house | convertible | tenant pays much less |
| The tenant leaves a deposit | secured | tenant pays less |

One rule decides all these lines: **whoever gets a freedom pays for it, in the rent.** If a contract offers you more than others, look for the freedom that you have given away.

**Why does the longest wait hurt most?** You are waiting for money, and the market now pays more for waiting. The loss is the additional pay for waiting that you do not get, one point for every year. If the money comes back room by room, you can let the rooms that you have been paid for at the new price.

> Where the picture stops being true: a landlord has the flat if the tenant does not pay. The holder of an ordinary bond has only a promise. That is why the question "who owes?" comes before all others.`,
      check: R`?? You expect interest rates to rise strongly. Which of the five papers do you hold?
- The zero-coupon bond
+ The floater
- The fixed-coupon bond
= Its next coupon follows the market, so its price stays close to 100. The zero-coupon bond would lose most.
??
?? A bond of a well-known company pays 1.5 points more than all its other bonds of the same maturity. What do you conclude first?
- A good opportunity, buy quickly.
+ There must be a right given away or an additional risk, so read the terms.
- The company is close to bankruptcy.
= Perhaps the bond is callable or subordinated. The company as such is the same, so its general condition cannot explain a difference between its own bonds.
??
?? Why does an inflation-linked bond have such a low coupon?
- Because states issue it, and states are safe.
+ Because the compensation for inflation comes through the growing principal.
- Because its price cannot fall.
= Ordinary coupons contain a part for expected inflation. Here this part is paid separately and according to actual inflation. Its price can fall, namely when real interest rates rise.
??`,
      traps: R`"Fixed income" means the value is fixed :: Only the plan of payments is fixed. The price moves every day.
A zero-coupon bond pays no interest :: It pays all of it at the end, as the difference between 783.53 today and 1,000 in five years.
A floater has no risk :: It has hardly any *interest rate* risk. If the company becomes less trustworthy, its price falls like any other.`,
      try: R`A company borrows 500 for four years at 6% with equal yearly instalments of 144.30. (a) How much of the first instalment is interest? (b) How much is still owed after the first year? (c) How much interest does the second instalment contain?
++ Solution
1. $500\cdot6\%=30$.
2. $144.30-30=114.30$ is repaid, so $500-114.30=385.70$ is left.
3. $385.70\cdot6\%=23.14$. Less than before, because less is owed.
++`,
      sum: R`1. A bond is a plan of payments, and kinds of bonds differ in who owes, how interest and principal are paid, what secures them, and who has additional rights.
2. The later the money comes back, the more the price reacts to interest rates.
3. A floater passes the interest rate risk to the borrower, a fixed bond leaves it with the lender.
4. Inflation-linked bonds pay a real coupon and let the principal grow with prices.
5. Every right has a price: whoever receives a right accepts a lower yield, and whoever gives one away demands a higher one.`,
      viz: { boFlat: root => Z.bars(root, { title: 'What are the old contracts worth now?', note: 'All were agreed at 5% for 1,000. Move the rate that the market demands today.', max: 1200, sliders: [['y', 'Market demands', 1, 12, .1, 6, v => f(1)(v) + '%']],
        rows: v => { const q = 1 / (1 + v.y / 100), a = (1 - q ** 5) / (v.y / 100), V = [['All at the end (zero-coupon)', 1276.28 * q ** 5], ['Fixed rent (fixed coupon)', 50 * a + 1000 * q ** 5], ['Room by room (amortising)', 230.975 * a], ['Follows the market (floater)', 1000]]; return V.map(([n, x]) => [n, x, `${f(0)(x)}  (${sg(1)((x / 1000 - 1) * 100)}%)`, x < 999.5 ? C.bad : x > 1000.5 ? C.ok : C.water]); },
        out: v => `<span>${v.y > 5.05 ? 'The longer the money is away, the greater the loss.' : v.y < 4.95 ? 'Now the long wait is an advantage: the old contracts pay more than new ones.' : 'At 5% all are worth what was paid for them.'}</span>` }), boKinds: root => KT.tools.walk(root, 'One company, one maturity, six interest rates', 'What the market demands in our example, in per cent a year', [
        ['The plain bond', 'No security, no rights on either side. This is the yardstick.', 'Plain', '5.0%', 63],
        ['Security', 'If things go wrong, a building can be sold. The lender sleeps better and accepts less.', 'Secured', '4.5%', 56],
        ['Last in the queue', 'In a bankruptcy the subordinated lender gets something only when all others have been paid.', 'Subordinated', '7.0%', 88],
        ['The borrower may leave', 'It will do so when rates have fallen, which is just when you do not want it.', 'Callable', '5.6%', 70],
        ['You may leave', 'You will do so when rates have risen. The company pays less for its money because it bears this risk.', 'Putable', '4.7%', 59],
        ['You may change sides', 'If the share rises you become a shareholder. This chance is worth a lot, so the interest is low.', 'Convertible', '3.0%', 38]]) }
    },
    pricing: {
      before: R`- What a bond promises: [the kinds of bonds](@bonds:types).
- **Discounting**: 105 in a year are worth 100 today if you can get 5% elsewhere, because $100\cdot1.05=105$. See [the time value of money](@quant:tvm).`,
      ask: R`A bond pays **6 at the end of each year for three years, and 100 at the end**. Comparable bonds currently bring **5%**. **What is the fair price?** And what is it if tomorrow the market demands 7%?`,
      like: R`Somebody sells a **bag with three envelopes**. On the first is written "6, to be opened in a year", on the second "6, in two years", on the third "106, in three years". What do you pay for the bag?

You would not guess. You would ask for each envelope: *how much must I put into the bank today so that exactly this comes out?* The bag costs the sum. A bond is nothing but this bag.

Two buttons change the content: the coupon written on the envelopes, and the interest that the bank pays elsewhere.

<viz boBag>

Find the setting at which the bag costs exactly 100. You will notice that there are many, and that they all have one thing in common.`,
      steps: R`### Step 1. Take the bond apart
A bond is a bag of payments. Look at each one as if it were sold alone.
%% Three payments, three values
\frac{6}{1.05}=5.71 || 6 in one year. If you put 5.71 aside at 5%, you have exactly 6.
\frac{6}{1.05^2}=5.44 || 6 in two years. Two years of interest are missing.
\frac{106}{1.05^3}=91.57 || The last coupon and the principal together.
5.71+5.44+91.57=102.72 || The bag costs what its contents cost.
%%
> The price is **102.72**. Nobody will sell it to you for less, because its payments can be sold one by one for this amount. Nobody will pay more, because they can put the same payments together for this amount.

### Step 2. Why more than 100?
The market gives 5, the bond pays 6. One extra unit in each of three years. Those three units are worth $1/1.05+1/1.05^2+1/1.05^3=2.72$ today. This is exactly the amount above 100. So a **premium** is nothing but the coupons that are too high, paid in advance.

### Step 3. The market moves to 7%
Do the same with 1.07: $5.61+5.24+86.53=97.38$. The coupon is now one unit too low per year, and the buyer wants to be compensated by a **discount** of 2.62.
| Market rate | Price | Name |
|---|---|---|
| 5% | 102.72 | above par, premium |
| **6%** | **100.00** | par: coupon equals market rate |
| 7% | 97.38 | below par, discount |

Notice that one point less gave **+2.72**, one point more only **−2.62**. The curve is bent in your favour. This is called convexity, and it has a [lesson of its own](@bonds:duration).

<viz boPull>

### Step 4. Time passes, nothing else happens
The market stays at 5%. A year later there are two payments left: 101.86. After another year: 100.95. At the end: 100. The premium melts away. Did you lose money? Look at the first year: you paid 102.72, received 6, and hold something worth 101.86.
%% The return of one quiet year
101.86+6-102.72=5.14 || What you gained in total.
\frac{5.14}{102.72}=5.0\% || Exactly the market rate. The high coupon and the falling price together give 5%.
%%

### Step 5. Buying between two coupon dates
Three months after the issue you buy the bond. A quarter of a year of interest has been earned by the seller.
%% Clean and dirty
102.72\cdot1.05^{0.25}=103.98 || The whole bag has grown by a quarter of a year. This is what you pay: the **full** (or dirty) price.
6\cdot\tfrac{90}{360}=1.50 || The part of the next coupon that belongs to the seller: **accrued interest**.
103.98-1.50=102.48 || The **clean** price shown on the screen.
%%
Why this trouble? The full price climbs day by day and falls by 6 on each coupon date. On a chart this would look like a crash. The clean price is calm and only moves when the market moves.

### Step 6. And if nobody trades it?
You look for relatives. A three-year bond of the same quality yields 4.8%, a five-year one 5.4%. For a four-year bond you take the middle: 5.1%. Then you calculate the price as above. This is **matrix pricing**.`,
      map: R`| The bag | The bond | Our number |
|---|---|---|
| Envelopes | payments | 6, 6, 106 |
| Money that you put into the bank for an envelope | present value | 5.71, 5.44, 91.57 |
| Price of the bag | price of the bond | 102.72 |
| Coupon equal to what the bank pays | par | 100 |
| More written on the envelopes than elsewhere | premium | +2.72 |

**A car with a full tank.** Why are there two prices, clean and dirty? If you buy a used car with 40 litres of petrol in the tank, you pay for the car *and* for the petrol. The value of the car hardly changes from day to day, but the tank is filled and emptied. The seller has filled the tank of the bond for three months: 1.50. So you pay $102.48+1.50=103.98$, but in the newspaper only the car is shown, 102.48. Otherwise one would think that the car loses value whenever the tank is emptied on the coupon date.

**Why does the premium melt?** You have paid for coupons that are too high, in advance. It is like a **ticket for ten swims**: after each swim the card is worth less, and nobody would call that a loss. You have had the swim.

**And matrix pricing** is what an estate agent does with a house that has never been sold: look at the two neighbours, one a little smaller, one a little larger, and take the middle.

> Where the picture stops being true: with real envelopes the money is already inside. With a bond somebody must still put it in, and if this somebody goes bankrupt, the envelope stays empty. That is why a riskier issuer is discounted at a higher rate.`,
      check: R`?? The coupon is 4%, the market demands 4%, maturity 17 years. What is the price?
+ 100
- It cannot be said without a calculator.
- Less than 100, because 17 years is a long time.
= If the bond pays exactly what the market demands, nobody needs a premium or a discount, whatever the maturity.
??
?? You buy at 108 and hold until the end. Your friend says: "You are losing 8." Is your friend right?
- Yes, only 100 comes back.
+ No. The 8 were paid for coupons that are higher than the market rate.
- No, because the price stays at 108.
= The price does fall to 100. But over the years you receive more than others, and both together give you the market rate at which you bought.
??
?? Which price jumps down on a coupon date?
+ The full price
- The clean price
- Both
= Just before the coupon the full price contains the whole coupon, just after it none. The clean price leaves this part out from the beginning.
??`,
      traps: R`A bond at 95 is cheap, one at 110 expensive :: The price only tells how the coupon relates to the market rate. Compare yields, not prices.
When rates rise, the coupon rises :: The coupon is printed on the paper. The *price* does the adjusting.
On the screen it says 102.48, so I pay 102.48 :: You also pay the accrued interest of 1.50.`,
      try: R`A two-year bond with a 3% annual coupon; the market demands 4%. (a) Price? (b) Price after one year if nothing changes? (c) Show that the first year brings 4%.
++ Solution
1. $3/1.04+103/1.04^2=2.88+95.23=98.11$.
2. $103/1.04=99.04$. The discount melts, the price climbs towards 100.
3. $(99.04+3-98.11)/98.11=3.93/98.11=4.0\%$.
++`,
      sum: R`1. The price of a bond is the sum of its payments, each discounted to today.
2. If the coupon is higher than the market rate, the price is above 100, and if it is lower, below 100.
3. Rates up means price down, and the relationship is a curve, not a straight line.
4. With time the price moves to 100 by itself, and this movement makes up for coupons that are too high or too low.
5. The buyer pays the clean price on the screen plus the interest accrued since the last coupon.`,
      viz: { boBag: root => Z.bars(root, { title: 'What is in the bag worth today?', note: 'Three envelopes: coupon, coupon, coupon and 100.', max: 130, sliders: [['c', 'Coupon', 0, 12, .5, 6, f(1)], ['y', 'Market rate', 0, 12, .5, 5, v => f(1)(v) + '%']],
        rows: v => { const q = 1 / (1 + v.y / 100), a = [v.c * q, v.c * q * q, (100 + v.c) * q ** 3], t = a[0] + a[1] + a[2]; return [...a.map((x, i) => [`Envelope ${i + 1}: ${f(1)(i === 2 ? 100 + v.c : v.c)} in ${i ? i + 1 + ' years' : 'a year'}`, x, f(2)(x), C.water]), ['The whole bag', t, f(2)(t), C.hot]]; },
        out: v => `<span>${Math.abs(v.c - v.y) < .01 ? `<b style="color:${C.ok}">Par.</b> The coupon is exactly what the market pays.` : v.c > v.y ? 'Premium: the envelopes contain more than usual.' : 'Discount: the envelopes contain less than usual, so the bag is cheaper.'}</span>` }), boPull: root => KT.tools.curves(root, 'The way to 100', 'Three bonds with ten years left, market rate 5% all the time', { x: [0, 10, 'Years that have passed'], y: [80, 120, 'Price'], zero: false, vline: 10 }, [
        ['Coupon 7%', t => { const n = 10 - t, a = 1.05 ** -n; return 100 * a + 7 * (1 - a) / .05; }, 'Too high a coupon', 'The bond starts at 115.44. Every year a piece of the premium is consumed.'],
        ['Coupon 5%', () => 100, 'Just the right coupon', 'The price remains at 100 as long as the market stays at 5%.'],
        ['Coupon 3%', t => { const n = 10 - t, a = 1.05 ** -n; return 100 * a + 3 * (1 - a) / .05; }, 'Too low a coupon', 'It starts at 84.56 and climbs. All three meet at 100 on the last day, and all three have earned 5% a year.']]) }
    },
    yields: {
      before: R`- How the price follows from a market rate: [pricing a bond](@bonds:pricing). Now we go the other way round.`,
      ask: R`A five-year bond with a coupon of **5** costs **95.79**. The seller says: "It yields 6%." Your colleague says: "5.22%." The bank's system shows: "5.73%." **All three have calculated correctly. How is that possible, and which figure do you need?**`,
      like: R`You drive from one town to another. Three people ask: **"How fast are you?"** and you give three correct answers.

- You look at the *speedometer now*: that is the **current yield**, 5.22%. It says nothing about the rest of the way.
- You look at the navigation system: "average 60 *if you keep this pace*." That is the **yield to maturity**, 6%. The "if" is the important word.
- After the arrival you divide the real distance by the real time: that is the **realised yield**, 5.73%. Now it is certain, but too late to decide.

What can slow you down on the way? The coupons that arrive must be invested again, and nobody knows at which rate. Move it:

<viz boTrip>`,
      steps: R`### Step 1. The colleague: current yield
$5/95.79=5.22\%$. Coupon divided by price. This is what you receive in cash per year. The colleague has forgotten that at the end you get 100 back although you paid only 95.79.

### Step 2. The seller: yield to maturity
One looks for the single rate that discounts all payments to exactly 95.79. There is no formula. One tries.
%% Trial and error
5\%\to100.00 || Too high a price, so the rate must be higher.
7\%\to91.80 || Too low.
6\%\to95.79 || That's it. The **yield to maturity** is 6%.
%%
It contains the coupons *and* the gain of 4.21 at the end, spread over five years.

### Step 3. The bank: what you will really have
The 6% are only reached if you can invest every coupon at 6% again. Suppose you get only 3% for them.
%% Your money after five years
5\cdot\frac{1.03^5-1}{0.03}=26.55 || Five coupons, each growing at 3% until the end.
100+26.55=126.55 || Everything you own after five years.
\left(\frac{126.55}{95.79}\right)^{1/5}-1=5.73\% || Your actual yearly return: the **realised yield**.
%%
With 6% on the coupons it would have been 128.19 and exactly 6%. So yield to maturity is a promise with a condition.

### Step 4. When the issuer may end it
Another five-year bond has the same coupon of 5, costs **104.45**, and the issuer may redeem it at 100 in two years.
| If you calculate until … | Yield |
|---|---|
| the end (5 years) | 4.00% |
| year 3 | 3.41% |
| **year 2** | **2.68%** |

You paid a premium of 4.45 and expected five years to get it back through high coupons. If the bond ends after two, that time is missing. Since the issuer decides, a careful buyer looks at the lowest figure: **yield to worst**, 2.68%.

### Step 5. Is it enough? The spread
Your 6% bond; a government bond of the same maturity yields 3.5%, the swap rate is 3.7%.
| Name | Compared with | Here |
|---|---|---|
| G-spread | government bond of the same maturity | 2.5 points |
| I-spread | swap rate | 2.3 points |
| Z-spread | the *whole* riskless curve, each payment with its own rate | close to 2.5; differs with a steep curve |
| OAS | like Z, after taking out the value of rights | for a plain bond the same as Z |

<viz boSpread>

### Step 6. The money market counts differently
A bill pays 100 in 180 days and costs 98. The trader says "4%".
%% Three readings of the same bill
\frac{2}{100}\cdot\frac{360}{180}=4.00\% || Discount rate: interest on the *final* amount, a year of 360 days.
\frac{2}{98}\cdot\frac{360}{180}=4.08\% || Add-on rate: on the amount *invested*, 360 days.
\frac{2}{98}\cdot\frac{365}{180}=4.14\% || Bond equivalent: on the amount invested, a real year.
%%
> Never compare two yields before you know how they were calculated.`,
      map: R`| On the journey | Bond | Our number |
|---|---|---|
| Speedometer now | current yield | 5.22% |
| "If you keep this pace" | yield to maturity | 6.00% |
| Calculated after arrival | realised yield | 5.73% with 3% on the coupons |
| The ferry may leave earlier than planned | issuer may redeem | yield to worst 2.68% |

**How high is the mountain?** Three books say 2,500 metres, 2,300 metres and 1,400 metres. All are right: one measures from the sea, one from the lake, one from the village. The spreads are such heights. The *G-spread* measures from the government bond, the *I-spread* from the swap rate, the *Z-spread* from the whole ground below, step by step along the path. The *OAS* takes off the snow on the summit first, that is, the value of the rights.

**Miles and kilometres.** The bill in step 6 yields 4.00, 4.08 or 4.14%, and it is the same bill. The first trader measures in miles, the second in kilometres. Before you compare two speeds, look at the unit.

> Where the picture stops being true: on a road you can speed up in order to keep the average. With a bond you cannot do anything. If coupons can only be invested at 3%, the promised 6% are lost.`,
      check: R`?? You buy a zero-coupon bond with a yield of 5% and hold it to the end. Does the reinvestment problem exist?
+ No, there are no coupons to reinvest.
- Yes, as with every bond.
= Therefore a zero-coupon bond that does not default delivers exactly its yield. This is why it is used to secure a future payment.
??
?? A callable bond is trading at 92. Which date gives the yield to worst, most likely?
- The first call date
+ Maturity
- They are all the same.
= You bought below 100. An early redemption at 100 would bring you the gain sooner, so it is *good* for you. The worst case is waiting to the end.
??
?? Bond A: spread 200 bp, callable, OAS 120. Bond B: spread 160 bp, plain. Same quality. Which pays you better for the credit risk?
- A, 200 is more than 160.
+ B, since of A's 200 only 120 are left once the right has been paid for.
- Both the same.
= 80 of A's 200 basis points are the price of the option that you have sold to the issuer. For the plain bond OAS equals 160.
??`,
      traps: R`The yield to maturity is what I will earn :: Only if you hold to the end, nobody defaults, and coupons are reinvested at the same rate.
The highest yield is the best bond :: It is the bond with the greatest risk or the most rights given away.
A spread of 250 means 2.5% profit over the government bond :: Part of it will be eaten up by defaults, part of it pays for poor saleability.`,
      try: R`A three-year bond, coupon 4, price 97.28. (a) Current yield? (b) Show that the yield to maturity is 5%. (c) The government bond yields 3.2%. G-spread?
++ Solution
1. $4/97.28=4.11\%$.
2. $4/1.05+4/1.05^2+104/1.05^3=3.81+3.63+89.84=97.28$. It fits.
3. $5.0-3.2=1.8$ points, that is 180 basis points.
++`,
      sum: R`1. Yield to maturity is the one rate at which all payments together are worth today's price.
2. What you really earn depends on the rate at which you reinvest the coupons.
3. If the issuer may redeem early, look at the lowest yield of all possible dates.
4. A spread is the yield above a riskless yardstick, and the OAS removes the value of embedded rights from it.
5. Money market yields follow their own day counts and bases, so convert before comparing.`,
      viz: { boTrip: root => Z.bars(root, { title: 'Three answers to one question', note: 'Five years, coupon 5, price 95.79. At which rate can you invest the coupons again?', max: 8, sliders: [['r', 'Coupons are reinvested at', 0, 12, .5, 3, v => f(1)(v) + '%']],
        rows: v => { const r = v.r / 100, fv = r ? 5 * ((1 + r) ** 5 - 1) / r : 25, y = 100 * (((100 + fv) / 95.79) ** .2 - 1); return [['Speedometer: current yield', 5.22, '5.22%', C.soft], ['Navigation: yield to maturity', 6, '6.00%', C.water], ['After arrival: realised yield', y, f(2)(y) + '%', Math.abs(y - 6) < .02 ? C.ok : y < 6 ? C.bad : C.hot]]; },
        out: v => `<span>${v.r === 6 ? 'Only now does the promise come true exactly.' : v.r < 6 ? 'The coupons earn too little, so you arrive later than the navigation system said.' : 'The coupons earn more than expected.'}</span>` }), boSpread: root => KT.tools.walk(root, 'What is inside the 6%?', 'An illustrative split of the yield of our corporate bond, in percentage points', [
        ['Waiting', 'What a safe loan brings if prices do not change.', 'Real riskless rate', '1.3', 22],
        ['Inflation', 'Compensation for expected price increases, plus a little for the uncertainty.', '+ inflation = government bond', '3.5', 58],
        ['Expected default', 'On average some companies of this quality fail. This part is not a gain, it only covers losses.', '+ expected loss', '4.3', 72],
        ['Fear', 'Failures come in bad times. For that investors want more than the average loss.', '+ risk premium', '5.4', 90],
        ['Hard to sell', 'And finally something for the fact that a buyer has to be found first.', '+ liquidity = our bond', '6.0', 100]]) }
    },
    curve: {
      before: R`- Discounting each payment by itself: [pricing a bond](@bonds:pricing).`,
      ask: R`Three government bonds cost exactly 100. The **one-year** one has a coupon of **3%**, the **two-year** one **4%**, the **three-year** one **4.5%**. **What do you get for money tied up for exactly three years without any payments in between? And what rate can you secure today for the third year alone?**

Neither number is quoted anywhere. Both are contained in the three prices.`,
      like: R`How do you weigh a **cat** that will not stay on the scales? You step on the scales alone: 70 kilos. Then you take the cat in your arms: 74.5. So the cat weighs 4.5.

That is the whole secret of bootstrapping. The two-year bond is *you and the cat* on the scales: two payments together cost 100. The one-year payment you have weighed alone before. Take it off, and what remains is the two-year payment. Then you take a third animal in your arms, and so on.

The second question of this lesson, the rate for the third year alone, is a question about a **car**. After two hours your average speed was 4.02. After three hours the average is 4.54. How fast did you drive in the third hour? Faster than 4.54, of course, and much faster. Set the averages and watch the last section:

<viz boCar>`,
      steps: R`### Step 1. The first number is simple
The one-year bond has a single payment. So the rate for one year is $z_1=3\%$, and 1 unit in a year costs $1/1.03=0.9709$ today.

### Step 2. The two-year rate
The two-year bond pays 4 in one year and 104 in two. The value of the first payment is already known.
%% Peeling off
4\cdot0.9709=3.88 || The first coupon, at the one-year rate.
100-3.88=96.12 || So the second payment of 104 must be worth this much.
\left(\frac{104}{96.12}\right)^{1/2}-1=4.02\% || This is the two-year **spot rate** $z_2$: what you get without interim payments.
%%

### Step 3. The three-year rate
The same again. The first two coupons of 4.50 are worth $4.50\cdot(0.9709+0.9242)=8.53$. The final 104.50 must be worth 91.47, so $z_3=4.54\%$. This step-by-step peeling is called **bootstrapping**.

### Step 4. The rate for the third year alone
Two ways lead to the same date. Way one: three years at 4.54%. Way two: two years at 4.02%, and then one more year at a rate fixed today, $f$.
%% Both ways must bring the same
1.0454^3=1.1424 || What 1 unit becomes on the direct way.
1.0402^2=1.0820 || What it becomes in the first two years.
f=\frac{1.1424}{1.0820}-1=5.58\% || The rest must be earned in the third year. This is the **forward rate**.
%%
> If somebody offered you a different rate for the third year, you could borrow on one way, invest on the other, and have a profit without risk.

### Step 5. Three curves in one picture
| Maturity | Par rate | Spot rate | Forward for this year |
|---|---|---|---|
| 1 year | 3.00% | 3.00% | 3.00% |
| 2 years | 4.00% | 4.02% | 5.05% |
| 3 years | 4.50% | 4.54% | 5.58% |

Think of a car. The spot rate is the average speed since the start, the forward rate the speed on the last section. If the average is rising, you must be driving *faster* than the average. So with a rising curve the forward rates lie above the spot rates, and with a falling curve below.

<viz boCurve>

### Step 6. Does the market expect 5.58% in two years?
Not necessarily. Whoever lends for three years ties up the money and bears a price risk. For this most investors want something extra. So the 5.58% contain an expectation *and* a premium, and nobody can see where one ends. What you can say: 5.58% is the **break-even**. If the one-year rate in two years is lower, lending for three years was better; if it is higher, it would have been better to wait.

### Step 7. A gain without movement
You buy a three-year zero-coupon bond for 87.53. A year later the curve looks exactly the same. Your bond now has two years left and is valued at the two-year rate: 92.42. A gain of **5.58%**, although nobody ever quoted more than 4.54%. This is **rolling down** the curve. It works as long as the curve does not rise.`,
      map: R`| Cat and car | Yield curve | Our number |
|---|---|---|
| You alone on the scales | one-year bond | $z_1=3\%$ |
| You with the cat | two-year bond with coupon | 100 |
| The cat | two-year payment alone | 96.12, so $z_2=4.02\%$ |
| Average speed since the start | spot rate | 3.00, 4.02, 4.54 |
| Speed in the last hour | forward rate $f$ | 5.58% |

%% The last hour
3\cdot4.54=13.62 || Distance after three hours, roughly.
2\cdot4.02=8.04 || Distance after two hours.
13.62-8.04=5.58 || So this much was driven in the third hour.
%%
The simple subtraction hits the exact 5.58%, because interest on interest hardly matters over such short times.

**A school class** shows the same. The average mark is 4.0. A new pupil comes, and the average rises to 4.1. The newcomer must have been *far* better than 4.1 to pull the whole class up. The forward rate is the mark of the newcomer.

**Rolling down is an escalator.** Your three-year bond stands on the step "three years". In a year it stands on the step "two years", where a lower yield is usual, and a lower yield means a higher price. You were carried without walking.

> Where the picture stops being true: the third hour is already fixed today, although nobody has driven it. The forward rate is not a forecast of the speed. It is the speed at which both routes come out equal.`,
      check: R`?? The two-year spot rate is 4%, the one-year rate is 5%. Is the forward rate for the second year above or below 4%?
- Above
+ Below
= The average has fallen from 5 to 4, so the second year must be below the average: about 3%.
??
?? Why is a two-year bond with a coupon not simply discounted with one yield, but with two spot rates?
+ Because its payments fall on different dates, and each date has its own rate.
- Because one yield is always wrong.
= A yield is a kind of average rate for this particular bond. For comparing or taking bonds apart one needs the rates of the single dates.
??
?? The curve slopes downwards. What do many people read into it?
- That inflation will rise strongly.
+ That short rates are expected to fall, often because of a coming slowdown.
- That long bonds are riskier than ever.
= Long rates lie below short ones only if investors expect much lower short rates later. It is a frequent early sign of a recession, not a certain one.
??`,
      traps: R`The three-year rate of 4.5% applies to the third year :: It is the average of all three years. The third year alone brings 5.58%.
Forward rates are forecasts :: They are the rates that can be fixed today. As forecasts they have often been too high.
Rolling down is a free gain :: It is the reward for bearing the risk that the curve moves up.`,
      try: R`One-year rate 2%; a two-year bond with a coupon of 3% costs 100. (a) Two-year spot rate? (b) Forward rate for the second year?
++ Solution
1. First coupon: $3/1.02=2.941$. The rest: 97.059. $(103/97.059)^{1/2}-1=3.02\%$.
2. $1.03015^2/1.02-1=1.0612/1.02-1=4.04\%$.
++`,
      sum: R`1. A spot rate belongs to a single payment on a single date, a par rate to a bond that costs 100, a forward rate to a period in the future.
2. Spot rates are obtained from bond prices step by step, starting with the shortest.
3. A forward rate makes two ways to the same date equally good.
4. When the spot curve rises, forward rates lie above it, as the speed lies above a rising average.
5. A forward rate is a break-even, containing expectations and a premium.`,
      sym: R`z_1 | One-year spot rate | The yearly rate for money tied up for one year. Here 3%.
z_2 | Two-year spot rate | The yearly rate for money tied up for two years without interim payments. Here 4.02%.
z_3 | Three-year spot rate | The yearly rate for money tied up for three years without interim payments. Here 4.54%.
f | Forward rate for the third year | The rate that can be fixed today for the year between the end of year 2 and the end of year 3.`,
      viz: { boCar: root => Z.bars(root, { title: 'How fast was the last hour?', note: 'First hour: 3.00. Set the averages after two and three hours.', signed: true, max: 10, sliders: [['b', 'Average after 2 hours', 2, 6, .001, 4.02, f(2)], ['c', 'Average after 3 hours', 2, 6, .001, 4.538, f(2)]],
        rows: v => { const g = (a, n, b, m) => 100 * ((1 + a / 100) ** n / (1 + b / 100) ** m - 1), f2 = g(v.b, 2, 3, 1), f3 = g(v.c, 3, v.b, 2); return [['First hour', 3, '3.00', C.water], ['Second hour (forward rate)', f2, f(2)(f2), C.water], ['Third hour (forward rate)', f3, f(2)(f3), C.hot]]; },
        out: v => `<span>${v.c > v.b + .005 ? 'The average is rising, so the last hour was faster than the average.' : v.c < v.b - .005 ? 'The average is falling, so the last hour was slower than the average.' : 'The average did not change, so the last hour was exactly average.'}</span>` }), boCurve: root => { const z = t => 5 - 2.4 * Math.exp(-.35 * t); KT.tools.curves(root, 'Average speed and present speed', 'A typical rising curve', { x: [0, 15, 'Maturity in years'], y: [2, 6, 'Rate, %'], zero: false }, [
        ['Spot rate', z, 'The average', 'For each maturity: the yearly rate for the whole time until then.'],
        ['Forward rate', t => z(t) + t * .35 * 2.4 * Math.exp(-.35 * t), 'The present speed', 'While the average rises, the rate for the next moment must lie above it. Where the spot curve becomes flat, the two meet.'],
        ['Par rate', t => { if (t < .05) return z(0); let a = 0, n = 60; for (let i = 1; i <= n; i++) { const s = t * i / n; a += Math.exp(-z(s) * s / 100) * t / n; } return 100 * (1 - Math.exp(-z(t) * t / 100)) / a; }, 'Bonds with coupons', 'A coupon bond also receives money at the earlier, lower rates. So its rate lies slightly below the spot rate.']]); } }
    },
    duration: {
      before: R`- Price and yield move in opposite directions: [pricing a bond](@bonds:pricing).`,
      ask: R`You need money in about three years and buy the bond you already know: coupon **6**, three years, market rate 5%, price **102.72**. **If rates rise by one point tomorrow, how much do you lose? And is there a moment at which this no longer matters to you?**`,
      like: R`Think of a **seesaw**. The plank is a time axis: at its left end is today, and every metre is one year. Now put a glass on the plank for every payment, at the year in which it is paid. For our bond that is a small glass at year 1, a small one at year 2, and a very tall one at year 3.

Fill each glass with water, but not to the top. The *height of the glass* is the money that will be paid. The *water* is what this money is worth today. The later the payment, the more of the glass stays empty.

Only the water has weight. **Where must you put the support so that the plank stays level?** Not in the middle, because the heavy glass stands at the far end. Try it, then change the coupon and the market rate.

<viz boSaw>

Two things to try. Raise the coupon to 40: the front glasses become heavier, and the balance point moves towards today. Raise the market rate: water evaporates, most of all from the farthest glass, and the balance point moves towards today again.`,
      steps: R`### Step 1. How long do you wait for your money?
You receive 6, 6 and 106 after one, two and three years. Weight every waiting time by what the payment is worth today.
%% The average waiting time
\frac{5.71}{102.72}=5.6\%,\quad\frac{5.44}{102.72}=5.3\%,\quad\frac{91.57}{102.72}=89.1\% || Shares of the price that come back after one, two and three years.
0.056\cdot1+0.053\cdot2+0.891\cdot3=2.84 || The average waiting time in years: the **Macaulay duration**.
%%
Less than three, because a little comes back earlier. For a zero-coupon bond it would be exactly three.

### Step 2. From years to per cent
Why should a waiting time tell anything about price changes? A payment in $t$ years is divided by $(1+y)^t$. If $y$ rises by one point, it is divided $t$ times by something that is about 1% larger. So it loses about $t$ per cent. The whole bond loses the average of these.
%% Modified duration
\frac{2.84}{1.05}=2.70 || Divide once by 1 + y, because the change in per cent is measured relative to 1.05, not to 1.
-2.70\cdot1\%=-2.70\% || The estimate for one point more.
102.72\cdot2.70\%\cdot\tfrac{1}{100}=0.028 || And for one basis point: the bond loses 2.8 cents per 100. Traders call this **DV01**.
%%

### Step 3. Compare with the truth
Calculated exactly, the price at 6% is 100.00: a loss of **2.65%**, not 2.70. If rates fall by a point, the gain is **2.75%**. Both are better for you than the estimate. The straight line touches the curve at today's point and lies below it everywhere else.
%% The correction
\tfrac12\cdot10.1\cdot(0.01)^2=0.05\% || Half the **convexity** times the change squared.
-2.70\%+0.05\%=-2.65\% || Now it is right to two decimals.
%%
For small changes you can forget it. For long bonds and large changes you cannot.

<viz boConv>

### Step 4. The second effect
Rising rates have a good side: you reinvest the coupons better. After three years you have more from the coupons. In the short term the price loss dominates, in the long term the better reinvestment. When are the two equal?
| Rate changes at once to | Price now | Value of everything after **2.84 years** |
|---|---|---|
| 3% | 108.49 | **117.97** |
| 5% | 102.72 | **117.97** |
| 7% | 97.38 | **117.97** |

> At a horizon equal to the Macaulay duration it does not matter where rates go. This is called **immunisation**. Pension funds use it: they choose bonds whose duration matches the time when the pensions must be paid.

### Step 5. What makes a bond nervous?
| Bond (at 5%) | Macaulay | A rise of 1 point costs |
|---|---|---|
| 3 years, coupon 6 | 2.8 | 2.7% |
| 10 years, coupon 5 | 8.1 | 7.4% |
| 30 years, coupon 5 | 16.1 | 13.8% |
| 30 years, zero-coupon | 30 | 24.8% |

Longer maturity: more. Higher coupon: less, because more comes back early. Higher yield: less, because the distant payments weigh less.

### Step 6. When payments themselves react
If the borrower may repay early, falling rates change not only the discount but the payments. Then the waiting-time calculation fails. One raises and lowers the curve a little, values the bond both times with a model, and looks at the difference. This **effective duration** always works.`,
      map: R`| On the seesaw | In the formula | Our bond |
|---|---|---|
| Position of a glass | time $t$ of the payment | year 1, 2, 3 |
| Height of the glass | the payment | 6, 6, 106 |
| Water in the glass | its present value $PV_t$ | 5.71, 5.44, 91.57 |
| All the water together | the price | 102.72 |
| Balance point | Macaulay duration $D$ | 2.84 years |

A child who sits twice as far from the support pushes twice as hard. So the force of a glass is its water times its distance from the support. This one rule of the seesaw gives the formula:
%% The formula comes out of the picture
PV_t\cdot(t-D) || Turning force of one glass: weight times distance. To the left of the support it is negative.
\sum_t PV_t\,(t-D)=0 || The plank is level when all the forces cancel.
D=\frac{\sum_t t\cdot PV_t}{\sum_t PV_t} || Solve for the support: this is the definition of duration, word for word.
\frac{1\cdot5.71+2\cdot5.44+3\cdot91.57}{102.72}=2.84 || With our numbers.
%%
**Why does the balance point also tell the loss?** Let the market rate rise by one point. Now water evaporates: about 1% from the glass at year 1, 2% from year 2 and 3% from year 3. All the water together loses the percentage that belongs to the *average* position, and that is the balance point: about 2.8%, or 2.7% after the division by 1.05.

**And convexity?** It measures how far the glasses stand from the support. Two planks can balance at the same point, one with all the water in the middle and one with water at both ends. The second is more convex.

> Where the picture stops being true: on a real seesaw nothing changes while you look at it. Here the market rate changes the amount of water, so the support has to be moved again after every large move. When a coupon is paid, a glass disappears at the front, and the balance point jumps a little further away from today.

Idea from: [Fixed Income Mathematics, the duration analog](https://touro.pressbooks.pub/fixedincomemathematics/chapter/9-14-the-duration-analog/) and the [Wolfram seesaw demonstration](https://demonstrations.wolfram.com/MacaulayDurationAsTheBalancingPointOfASeesaw/).`,
      check: R`?? Modified duration 7, convexity 60. Rates fall by 2 points. Estimated change?
- +14.0%
+ +15.2%
- +12.8%
= 7 · 2% = 14%, plus ½ · 60 · 0.02² = 1.2%. The correction is always a plus, whichever way rates go.
??
?? You need money in six years and hold bonds with a Macaulay duration of ten. Rates rise. What happens?
- You are protected.
+ You lose: the price loss is greater than the gain from reinvesting.
- You win.
= Your duration is longer than your horizon. Protection needs both to be equal, and since duration changes with time, it has to be restored again and again.
??
?? What is the duration of a floater whose coupon is reset in three months?
- As long as its maturity
+ About 0.25
- Zero
= In three months it is back at 100 whatever happens. Until then it behaves like a three-month paper.
??`,
      traps: R`Duration is the maturity :: Only for a zero-coupon bond. Every coupon pulls it forward.
Convexity is a free gift :: Bonds with much convexity are bought at a slightly lower yield. You pay for it.
A portfolio with duration 5 is protected against every movement of the curve :: Only against a *parallel* one. If short rates fall and long ones rise, two portfolios with the same duration can fare quite differently.`,
      try: R`A two-year bond, coupon 5, yield 5%, price 100. (a) Macaulay duration? (b) Modified duration? (c) Estimated price at 6%, and the exact one?
++ Solution
1. Payments worth 4.76 and 95.24: $0.0476\cdot1+0.9524\cdot2=1.95$ years.
2. $1.95/1.05=1.86$.
3. Estimate $100-1.86=98.14$. Exactly: $5/1.06+105/1.06^2=98.17$. The difference is the convexity.
++`,
      sum: R`1. Macaulay duration is the average waiting time for the money, weighted by present value.
2. Modified duration tells by how many per cent the price moves when rates move by one point.
3. The true relationship is a curve, and convexity corrects the straight line, always to your advantage.
4. Price risk and reinvestment risk cancel out at a horizon equal to the Macaulay duration.
5. If the payments themselves depend on interest rates, one needs effective duration from a model.`,
      sym: R`PV_t | Present value of one payment | What the payment of year t is worth today: the water in this glass. Here 5.71, 5.44 and 91.57.
D | Duration D | The balance point of all payments on the time axis, in years. Here 2.84.
\sum | Sum | Add up over all payments.
t | Time of a payment | In how many years a payment arrives.
y | Yield y | The market rate with which the payments are discounted. Here 5%.`,
      viz: { boSaw: root => KT.scenes.seesaw(root, { n: 3, c: 6, y: 5, s: 2 }), boConv: root => KT.tools.curves(root, 'The straight line and the truth', 'A 30-year bond with a coupon of 5, valued at different market rates', { x: [1, 10, 'Market rate, %'], y: [0, 220, 'Price'], vline: 5 }, [
        ['Exact price', y => P(y, 30, 5), 'The curve', 'At 5% the price is 100. To the left it rises more and more steeply, to the right it flattens.'],
        ['Duration only', y => 100 - 15.37 * (y - 5), 'The straight line', 'Modified duration 15.37. Near 5% it is excellent, at 2% or 9% it is far too pessimistic.'],
        ['With convexity', y => 100 - 15.37 * (y - 5) + .5 * 350.5 * (y - 5) ** 2 / 100, 'The corrected line', 'With the convexity of 350 the estimate follows the curve much longer. Only at very large movements does it leave it.']]) }
    },
    embedded: {
      before: R`- What a right without a duty is worth: [the kinds of options](@options:types).
- Valuation from back to front in a tree of interest rates: [arbitrage pricing with trees](@tsm:trees).`,
      ask: R`A two-year bond pays a coupon of **6**. The one-year rate is **5%** today; in a year it will be **7.5% or 3%**, for the valuation each with probability one half. Three versions are offered: **plain**; one that the **company** may redeem at 100 after a year; one that **you** may return at 100 after a year. **What is each worth?**`,
      like: R`A balloon rises in a room when interest rates fall, and sinks when they rise. The plain bond is a balloon *in the open*.

- With the **callable** bond somebody has put a **ceiling** at 100 into the room: as soon as the balloon wants to rise higher, the company takes it away from you for 100.
- With the **putable** bond *you* have a **floor** at 100: if the balloon wants to sink lower, you hand it back.

A room with a ceiling is worth less than the open air, and a room with a floor is worth more. And here is the point of the whole lesson: **the more the balloon jumps about, the more the ceiling hurts and the more the floor helps.** Make the rates wilder:

<viz boRoom>`,
      steps: R`### Step 1. The plain bond
In a year one payment of 106 is left.
%% From back to front
\frac{106}{1.075}=98.60 || If rates have risen.
\frac{106}{1.03}=102.91 || If they have fallen.
\frac{\frac{98.60+102.91}{2}+6}{1.05}=101.67 || Average, plus the first coupon, discounted for one year.
%%

### Step 2. The company may redeem at 100
When will it do so? If the bond is worth 98.60, it would pay 100 for something that it can have for 98.60. It won't. If it is worth 102.91, it redeems at 100 and borrows more cheaply. So the good case is cut off for you.
%% The callable bond
\frac{\frac{98.60+100}{2}+6}{1.05}=100.29 || 102.91 has been replaced by 100.
101.67-100.29=1.39 || The value of the company's right. You have sold it to the company.
%%

### Step 3. You may return it at 100
You do so when it is worth less, that is, if rates have risen: 98.60 becomes 100.
%% The putable bond
\frac{\frac{100+102.91}{2}+6}{1.05}=102.34 || Now the bad case has been cut off.
102.34-101.67=0.67 || The value of your right.
%%
> **Plain minus the issuer's right = callable. Plain plus your right = putable.** Every bond with rights is a sum of simple things.

### Step 4. What happens when rates fluctuate more?
Let the two cases be 8.75% and 2.15% instead of 7.5% and 3%.
| | Quiet | Wild | |
|---|---|---|---|
| Plain | 101.67 | 101.54 | almost unchanged |
| Callable | 100.29 | **99.75** | falls, for the company's right has become more valuable |
| Putable | 102.34 | **102.75** | rises, for your right has become more valuable |

### Step 5. The price under a ceiling
<viz boCall>
When rates fall, the plain bond rises further and further. The callable one hardly rises above 100, as nobody pays much more for something that can be redeemed at 100 tomorrow. This behaviour is called **negative convexity**: gains are cut, losses are not. The duration changes with it: the callable bond becomes *shorter* when rates fall and *longer* when they rise, always at the wrong moment.

### Step 6. Is the callable one fairly priced? The OAS
Our calculation used riskless rates. In the market the callable bond costs **99.50** instead of 100.29. The difference pays for credit risk and poor saleability. Expressed as a yearly surcharge: add a constant to *all* rates in the tree until 99.50 comes out. The answer is **0.57 points**: the **option-adjusted spread**. If one forgot the right and calculated with the plain bond, one would find 1.18 points and think the bond a bargain. Half of that is only the price of the right you have sold.

### Step 7. The right to change sides
A **convertible** bond of the same company costs 104, may be exchanged for 4 shares, and the share costs 22.
%% Two floors
4\cdot22=88 || The value if you exchange now: **conversion value**.
\text{plain value}=94 || The value as a plain bond with its low coupon, say.
\frac{104}{4}=26 || For you the share costs 26 instead of 22. In return you do not fall below about 94, as long as the company survives.
%%
If the share rises to 35, you own shares worth 140. If it falls to 10, you still have a bond.`,
      map: R`| In the room | Bond | Our number |
|---|---|---|
| Balloon in the open | plain bond | 101.67 |
| Ceiling at 100 | callable bond | 100.29 |
| What you get for accepting the ceiling | value of the company's right | 1.39 |
| Floor at 100 | putable bond | 102.34 |
| Price of the floor | value of your right | 0.67 |
| How much the balloon jumps | volatility of rates | 3 and 7.5%, or 2.15 and 8.75% |

**Negative convexity is bumping your head.** When rates fall, everybody else rises, and you hit the ceiling. When rates rise, there is no floor under you. You take part in every fall, but not in every rise.

**The OAS is the price without the furniture.** Two flats cost the same, but one of them is let to somebody who may leave at any time. To compare the flats, you first take off what this right is worth. If you forget it, the flat looks like a bargain: 1.18 points instead of 0.57.

**The convertible is a caterpillar with a parachute.** As long as the share is low, it crawls along as a bond at about 94. When the share rises, it becomes a butterfly and flies with it: four shares.

> Where the picture stops being true: the ceiling is not hard before the call date, and the price can stand a little above 100. And companies do not always call at the best moment, because issuing a new bond costs money too.`,
      check: R`?? Rates fall sharply. Which of the three gains least?
+ The callable bond
- The putable bond
- The plain bond
= Its price is held down by the redemption price. The putable one behaves like the plain one in this case, because nobody returns it.
??
?? Volatility of interest rates rises, the level stays the same. A callable bond …
+ falls
- rises
- stays unchanged
= The company's right becomes more valuable, and you are the one who has sold it.
??
?? A callable bond yields 6.5%, an equally good plain one 5.9%. The OAS of the first is smaller. What do you buy if you expect calm interest rates less than the market does?
- The callable one, 0.6 points more.
+ The plain one. The additional yield does not even cover the price of the right.
= A smaller OAS means that you are paid less for credit and liquidity after the right has been taken into account.
??`,
      traps: R`A higher coupon makes the callable bond better :: The coupon is the payment for the right that you have given away. Ask whether it is enough.
"Callable" is something the investor can use :: The right belongs to the issuer. The investor's right is called "putable".
A convertible is a bond without risk and with a chance :: If the company fails, share and bond fall together. The floor of 94 lies on the same ground as the share.`,
      try: R`Same tree, but the coupon is 5. (a) Plain bond? (b) Callable at 100? (c) Value of the right?
++ Solution
1. $105/1.075=97.67$ and $105/1.03=101.94$. Average 99.81, plus 5, divided by 1.05: 99.82.
2. 101.94 becomes 100: $(98.84+5)/1.05=98.89$.
3. $99.82-98.89=0.93$. Less than before: with a lower coupon redemption is less attractive.
++`,
      sum: R`1. A bond with rights is worth the plain bond plus the investor's rights and minus the issuer's rights.
2. In the tree one works from back to front, and at each point the holder of the right takes what is better for them.
3. Greater volatility makes callable bonds cheaper and putable bonds dearer.
4. A callable bond has a ceiling: it gets shorter when rates fall and longer when they rise.
5. The OAS is the spread that remains after the value of the right has been removed.`,
      viz: { boRoom: root => Z.bars(root, { title: 'Open air, ceiling and floor', note: 'Two-year bond, coupon 6, rate today 5%. In a year the rate is one of the two values.', signed: true, max: 5, sliders: [['u', 'Rate if it rises', 5, 12, .25, 7.5, v => f(2)(v) + '%'], ['d', 'Rate if it falls', .5, 5, .25, 3, v => f(2)(v) + '%']],
        rows: v => { const a = 106 / (1 + v.u / 100), b = 106 / (1 + v.d / 100), g = (x, y) => ((x + y) / 2 + 6) / 1.05, p = g(a, b), c = g(Math.min(a, 100), Math.min(b, 100)), q = g(Math.max(a, 100), Math.max(b, 100)); return [['Plain bond: distance from 100', p - 100, f(2)(p), C.water], ['With a ceiling (callable)', c - 100, f(2)(c), C.bad], ['With a floor (putable)', q - 100, f(2)(q), C.ok]]; },
        out: v => { const a = 106 / (1 + v.u / 100), b = 106 / (1 + v.d / 100), g = (x, y) => Math.round(100 * ((x + y) / 2 + 6) / 1.05) / 100, p = g(a, b); return `<span>The ceiling costs you <b>${f(2)(p - g(Math.min(a, 100), Math.min(b, 100)))}</b>.</span><span>The floor is worth <b>${f(2)(g(Math.max(a, 100), Math.max(b, 100)) - p)}</b>.</span>`; } }), boCall: root => KT.tools.curves(root, 'Three bonds and the market rate', 'Schematic: ten years, coupon 6; redeemable or returnable at 100', { x: [1, 12, 'Market rate, %'], y: [60, 150, 'Price'], zero: false, vline: 6 }, [
        ['Plain', y => P(y, 10, 6), 'The plain bond', 'The well-known curve. At 6% it costs 100.'],
        ['Callable', y => { const p = P(y, 10, 6); return p - 4 * Math.log(1 + Math.exp((p - 101) / 4)); }, 'The company may redeem', 'On the left the curve bends down and sticks under a ceiling of about 101. On the right, where nobody redeems, it behaves like the plain bond.'],
        ['Putable', y => { const p = P(y, 10, 6); return p + 4 * Math.log(1 + Math.exp((99 - p) / 4)); }, 'You may return it', 'On the right the curve lies on a floor of about 99. On the left it follows the plain bond.']]) }
    },
    mm: {
      before: R`- How a yield is calculated and what the day count means: [yield and spread measures](@bonds:yields).`,
      ask: R`It is Friday. A company has **80 million** in its account and needs it next Wednesday for salaries. A trader at a bank holds government bonds worth 82 million, bought with borrowed money that has to be repaid today. **How can both help each other, and what does the company have in its hands if the bank is closed on Monday?**`,
      like: R`You need money until Wednesday and own a gold watch. You go to a **pawnbroker**. The pawnbroker takes the watch, gives you a little less than it is worth, and on Wednesday you fetch it back for a small extra. If you do not come, the pawnbroker sells it.

That is a repo. The watch is the government bond, the extra is the repo rate, and "a little less than it is worth" is the **haircut**.

For the pawnbroker it does not matter much whether you are honest. What matters is the watch. That is why a bank with a bad name can still borrow against good bonds. But if the pawnbrokers become nervous, they all give less for the same watch, on the same day:

<viz boPawn>`,
      steps: R`### Step 1. A sale with a return ticket
The trader sells the bonds to the company today for 80 million and promises to buy them back on Wednesday for a little more. That is a **repo** (repurchase agreement).
%% The small bit more
80{,}000{,}000\cdot4\%\cdot\tfrac{5}{360}=44{,}444 || Five days of interest at a repo rate of 4%, with a year of 360 days.
80{,}000{,}000+44{,}444=80{,}044{,}444 || The price at which the bonds go back on Wednesday.
%%
Legally two sales, economically a loan with a pledge. For the company it is a safe place to park money (its view: *reverse repo*), for the trader the cheapest way to finance bonds.

### Step 2. Why does the trader hand over 82 for 80?
If the bank closes on Monday, the company sells the bonds. Perhaps they have fallen a little by then. So it wants a buffer.
%% The haircut
\frac{80}{1-2\%}=81.63 || With a **haircut** of 2% the bonds must be worth at least this much.
82\cdot(1-2.4\%)=80.03 || Even after a fall of 2.4% the 80 million are covered.
%%
For government bonds 1–2% are enough, for shares 10% or more. In a crisis haircuts rise, and that is dangerous: with a haircut of 2% one needs 2 of one's own money for bonds of 100, with 10% one needs 10. Whoever has only 2 must sell.

<viz boHair>

### Step 3. The other ways to park money
| Paper | Who owes | Security | Rate, for example |
|---|---|---|---|
| Treasury bill | the state | the state's tax power | 3.8% |
| Repo | a bank or trader | the bonds | 4.0% |
| Certificate of deposit | a bank | none | 4.1% |
| Commercial paper | a good company | none | 4.2% |

The differences look tiny. On 80 million for five days 0.4 points are 4,444. Nobody who needs the money for salaries takes a risk for this. In the money market **return *of* capital comes before return *on* capital**.

### Step 4. How a discount paper is priced
A company issues a 30-day commercial paper with a nominal value of 100 and a discount of 3.9%.
%% Price and true yield
100\cdot\left(1-3.9\%\cdot\tfrac{30}{360}\right)=99.675 || The buyer pays this and gets 100 after 30 days.
\frac{0.325}{99.675}\cdot\frac{365}{30}=3.97\% || What this is on the invested money and in a real year.
%%

### Step 5. The company that lives on 30-day money
Why does somebody finance a factory for years with 30-day papers? Because short money is usually cheaper. Every month the old paper is repaid with a new one: **rolling**. As long as everyone trusts the company, it goes well. In September 2008 a single failed bank was enough, and for weeks nobody wanted to buy new papers from anyone. Healthy companies suddenly had to find billions within days. Therefore every issuer keeps a **backup line** at a bank and pays for it even if it is never used.

### Step 6. The number on which everything hangs
Loans, swaps and floaters worth hundreds of trillions refer to a short-term rate. It used to be **Libor**: banks told each morning what they would *probably* pay. Where one only says something and does not trade, one can cheat, and some did. Today one takes the average of real overnight transactions, for example **SOFR** in the US, which comes from repos like yours.`,
      map: R`| At the pawnbroker's | Money market | Our number |
|---|---|---|
| Gold watch | government bonds | 82 million |
| Money you get | loan | 80 million |
| Price for fetching the watch | repo rate | 4%: 44,444 for five days |
| "A little less than it is worth" | haircut | 2.4% |
| Asking for a loan on your honest face | commercial paper | 4.2% |

**Living from month to month.** A company that finances a factory with 30-day papers is like somebody who has a flat on a *monthly* contract. It is cheaper than a long lease, and for years nothing happens. But every month the landlord could say no. If all landlords say no in the same week, even the tenants who have always paid are in the street. The backup line at the bank is a bed at a friend's place, paid for in advance.

**Why Libor went wrong.** If you ask fishermen in the evening how large their fish *would have been*, you get one answer. If you weigh the fish that were *sold* at the market, you get another. Libor asked, SOFR weighs.

> Where the picture stops being true: a pawnbroker keeps the watch in the safe. The company that receives the bonds may lend them on, and the next one too. So one and the same bond can be the pledge for several loans, and if one of them fails, all of them look for it.`,
      check: R`?? In a repo the bank goes bankrupt. Who has the bonds?
+ The lender of the money, who may sell them.
- The bankruptcy administrator, for they belong to the bank.
- They are divided among all creditors.
= This is the point of the construction as two sales. The lender does not have to wait in the queue of creditors.
??
?? A repo with a haircut of 5%. How much money does a trader get for bonds worth 200?
- 200
+ 190
- 210
= 200 · (1 − 5%) = 190. The remaining 10 must be the trader's own money. The possible leverage is 20.
??
?? A certain bond is in great demand because many want to sell it short. What happens to its repo rate?
- It rises.
+ It falls, sometimes to zero.
- Nothing.
= Whoever wants precisely this bond gives their money for it almost without interest. The bond is said to be "special".
??`,
      traps: R`A repo is a purchase of bonds :: The price risk stays with the seller, as the buy-back price is already fixed. Economically it is a secured loan.
Money market papers cannot lose :: In 2008 a money market fund fell below 1 because it held papers of a failed bank. Losses are rare, but when they come, everyone runs.
Short-term borrowing is cheaper, so it is better :: It is cheaper because the borrower bears the danger that nobody renews.`,
      try: R`A repo: 50 million, 7 days, 3.6%, 360 days. (a) Interest? (b) Bonds needed with a haircut of 3%? (c) The lender could get 3.75% on commercial paper. How much more is this in seven days?
++ Solution
1. $50{,}000{,}000\cdot3.6\%\cdot7/360=35{,}000$.
2. $50/0.97=51.55$ million.
3. $50{,}000{,}000\cdot0.15\%\cdot7/360=1{,}458$. For this one would give up the security.
++`,
      sum: R`1. The money market is the place where money is parked and borrowed for days or months.
2. A repo is a sale with an agreed buy-back, in economic terms a loan secured by bonds.
3. The haircut protects the lender and limits the leverage of the borrower, and in a crisis it rises.
4. Whoever finances long investments with short paper depends on somebody renewing it every time.
5. Reference rates today come from real transactions, no longer from statements by banks.`,
      viz: { boPawn: root => Z.bars(root, { title: 'How much of your own money do you need?', note: 'You hold bonds of 100 and have 4 of your own. The rest is borrowed against the bonds.', max: 100, sliders: [['h', 'Haircut', 0, 20, .5, 2, v => f(1)(v) + '%']],
        rows: v => { const b = v.h ? Math.min(100, 400 / v.h) : 100; return [['Loan for bonds of 100', 100 - v.h, f(1)(100 - v.h), C.water], ['Own money needed for them', v.h, f(1)(v.h), C.bad], ['Bonds you can hold with your 4', b, b >= 100 ? 'all 100' : f(0)(b), C.hot]]; },
        out: v => `<span>${v.h <= 4 ? 'Your 4 are enough. Everything is quiet.' : `<b style="color:${C.bad}">You must sell ${f(0)(100 - 400 / v.h)}</b>, and so must everybody else who was financed like this. This pushes the prices down, and the haircuts rise again.`}</span>` }), boHair: root => KT.tools.walk(root, 'What a trader with 2 million of own money can hold', 'Bonds financed by repo, at different haircuts', [
        ['Calm times', 'Haircut 2%: for every 100 of bonds, 98 are borrowed and 2 are the trader’s own.', 'Haircut 2%', '100 m', 100],
        ['The first doubts', 'Lenders want 4%. With the same 2 million the trader can hold only half. The other half must be sold.', 'Haircut 4%', '50 m', 50],
        ['Everyone sells', 'Because all traders have to sell, prices fall. Falling prices make lenders more cautious: 8%.', 'Haircut 8%', '25 m', 25],
        ['The market stands still', 'For complicated papers the haircut rose to 40 or 100% in 2008. Then nothing can be financed any more. This is a bank run without queues.', 'Haircut 40%', '5 m', 5]]) }
    },
    markets: {
      before: R`- Price and yield move in opposite directions: [pricing a bond](@bonds:pricing). A high yield is a low price.`,
      ask: R`A state needs **100 million** and holds an auction for a one-year loan. Four bidders have sent letters: A wants to lend 30 at **3.00%**, B 25 at **3.02%**, C 40 at **3.03%**, D 30 at **3.05%**. In addition, small savers have ordered 20 at "whatever comes out". **Who gets how much, and at what rate?**`,
      like: R`A ferry has room for 100 cars, and many people want to go. The ferry company collects **sealed envelopes**: how much would you pay? But here it is the other way round: the state is the passenger. It *needs* 100 million, and the lenders write on their envelopes how much interest they *want*. The state opens the cheapest envelopes first, then the next ones, until it has enough. The last envelope that is still opened decides.

Let the state need more or less money and look at who still gets on board:

<viz boFerry>

Look at what happens near 100: a little more demand, and the rate jumps to the next envelope. With few envelopes in the box, a state must take whatever comes.`,
      steps: R`### Step 1. Sort and fill
The small savers' **non-competitive bids** are served first, so 80 are left. Then come the others, starting with the *lowest* rate, for the state wants to borrow cheaply.
| Bidder | Rate | Wants | Gets | Left |
|---|---|---|---|---|
| savers | any | 20 | 20 | 80 |
| A | 3.00% | 30 | 30 | 50 |
| B | 3.02% | 25 | 25 | 25 |
| C | **3.03%** | 40 | **25** | 0 |
| D | 3.05% | 30 | 0 | – |

C gets only $25/40=62.5\%$ of what was wanted. D gets nothing.

### Step 2. Who pays which rate?
- **Single-price auction** (used by the US): everyone gets the last accepted rate, 3.03%, even A, who would have been satisfied with less.
- **Multiple-price auction** (common in many European countries): everyone gets their own bid.

At first sight the second is cheaper for the state. But then bidders become cautious: whoever bids the lowest rate in it has "won" and is annoyed (**winner's curse**). In the single-price auction one can bid honestly.

### Step 3. How good was the auction?
%% Bid-to-cover
\frac{20+30+25+40+30}{100}=1.45 || Demand divided by the amount on offer. Above 2 is comfortable, 1.45 is thin.
%%
A second sign is the **tail**: the distance between the highest accepted rate and the average one. If it is large, the state had to scrape for its last lenders.

### Step 4. How a company does it
A company cannot hold auctions every month. It goes to an investment bank.
| Way | Who bears the risk that nobody buys? |
|---|---|
| **Underwritten** offering | the bank: it guarantees the sale and takes the rest |
| **Best effort** | the company: the bank only tries |
| **Shelf registration** | documents once, then sell in portions whenever the market is good |
| **Private placement** | sold directly to a few large investors, with fewer documents and more negotiation |

### Step 5. A week later you want to sell
There is no exchange price. You ask three dealers. The best says: "99.80 to 100.00." You can sell at 99.80 and buy at 100.00.
%% What it costs
100.00-99.80=0.20 || The **bid–ask spread** for buying and selling once.
\frac{0.20}{4}=5\text{ basis points} || With a duration of 4 this is about 0.05 points of yield, gone for ever.
%%
For a small corporate bond the spread may be 1 or 2. Then a whole quarter or half a year of interest goes into a single purchase and sale. That is why most bonds are bought and kept.

<viz boAge>

### Step 6. Why the youngest costs more
Two government bonds, maturities 10 years and 9 years 9 months, the same state. The newer one (**on the run**) yields 4.00%, the older one 4.05%. Nobody doubts the state. But the new one can be sold in seconds in any amount. Those 5 basis points are the price of being able to leave at any time.

### Step 7. How the state protects itself
If all its debt were due next year, a week of distrust would be enough to ruin it. So a debt agency spreads the maturities over many years, announces a **regular calendar** (surprises cost money), and makes sure that many different groups hold the bonds.`,
      map: R`| At the ferry | Bond market | Our number |
|---|---|---|
| Sealed envelopes | bids | 3.00, 3.02, 3.03, 3.05% |
| "I take any price" | non-competitive bids | 20 |
| Last envelope that is opened | stop-out rate | 3.03% |
| Envelopes per place | bid-to-cover | 1.45 |
| Everybody pays what the last one paid | single-price auction | A gets 3.03, not 3.00 |

**The exchange booth at the airport** explains the bid–ask spread. It buys dollars for less than it sells them. If you change money and change your mind at once, you have less than before, although no rate has moved. For a large currency the booth takes little, for a rare one a lot, because it does not know how long it will sit on it. A small corporate bond is a rare currency.

**Bread from this morning.** The youngest government bond is dearer than one that is three months older, although both will be paid back by the same state. It is not better bread, but everybody asks for it, and you can sell it on at any time. For this comfort people accept 5 basis points less.

> Where the picture stops being true: passengers go once. The same lenders come back to every auction of the state. So the state does not squeeze out the last basis point, but wants them to be content and to return.`,
      check: R`?? In the auction, D had bid 3.01% instead of 3.05%. What would the uniform rate have been?
- 3.03%
+ 3.02%
- 3.05%
= Savers 20, A 30, D 30: that is 80. The last 20 go to B at 3.02%. C gets nothing.
??
?? A bank underwrites an issue at 99.50 and wants to sell at 100. The market falls and it only gets 98. Who has the loss?
+ The bank
- The company
- Both half
= With a guarantee the company has its 99.50. The fee of 0.50 was the payment for precisely this risk.
??
?? Why do corporate bonds trade so rarely?
- Because trading is forbidden for most of them.
+ There are very many different ones, and most buyers want to hold them until maturity.
- Because companies buy them back.
= One company has one share but perhaps fifty bonds. Each individual bond has few owners and rarely a buyer at the same moment.
??`,
      traps: R`In an auction the highest rate wins :: The state borrows. The *lowest* rate is served first, that is, the highest price.
The last quoted price is what I get :: It may be days old, and a dealer's bid lies below it. For large amounts it lies further below.
Issuing abroad or in a foreign currency is a special product :: It is the same bond. Only the place (Eurobond, foreign bond), the law and the currency are different, and with a foreign currency comes a new risk for the borrower.`,
      try: R`On offer: 200, of which 30 non-competitive. Bids: 60 at 2.50%, 70 at 2.52%, 80 at 2.55%, 50 at 2.60%. (a) Uniform rate? (b) How much does the marginal bidder get? (c) Bid-to-cover?
++ Solution
1. 170 remain. $60+70=130$, so 40 are still missing: the rate is 2.55%.
2. 40 of 80, that is 50%.
3. $(30+60+70+80+50)/200=1.45$.
++`,
      sum: R`1. In a government auction the cheapest offers are served first until the amount is reached.
2. In a single-price auction all pay the last accepted rate, in a multiple-price auction everyone pays their own.
3. Companies sell through banks that either guarantee the sale or only try.
4. After the issue bonds trade over the counter through dealers, and the bid–ask spread is the price of leaving.
5. New bonds are liquid and therefore slightly dearer, and old ones lie in portfolios until maturity.`,
      viz: { boFerry: root => Z.bars(root, { title: 'Open the envelopes, the cheapest first', note: 'Amounts in millions. The state needs:', max: 40, sliders: [['n', 'Needed', 30, 145, 5, 100, f(0)]],
        rows: v => { let r = v.n; return [['Savers, any rate', 20], ['A at 3.00%', 30], ['B at 3.02%', 25], ['C at 3.03%', 40], ['D at 3.05%', 30]].map(([n, q]) => { const g = Math.min(q, r); r -= g; return [`${n} (wants ${q})`, g, f(0)(g), g === q ? C.ok : g > 0 ? C.hot : C.soft]; }); },
        out: v => { const s = v.n <= 50 ? '3.00' : v.n <= 75 ? '3.02' : v.n <= 115 ? '3.03' : '3.05'; return `<span>Everybody gets <b>${s}%</b>, the rate of the last envelope.</span><span>Bid-to-cover: <b>${f(2)(145 / v.n)}</b></span>`; } }), boAge: root => KT.tools.curves(root, 'The short youth of a bond', 'Schematic: how much of an issue changes hands per day', { x: [0, 24, 'Months since the issue'], y: [0, 5, 'Traded per day, % of the issue'] }, [
        ['Government bond', t => 4.4 * Math.exp(-((t / 3.2) ** 3)) + .5 * Math.exp(-t / 14) + .1, 'The benchmark', 'For three months it is the youngest of its kind and everybody trades it. Then a newer one takes its place, and trading collapses.'],
        ['Corporate bond', t => 2.2 * Math.exp(-t / 1.1) + .08, 'The corporate bond', 'Lively for a few weeks, until it has found its final owners. After that it may not trade for weeks.']]) }
    },
  });
})();
