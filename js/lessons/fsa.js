/* Vezetett leckék a számvitel moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('fsa', {
    process: {
      before: R`- Plus and minus. This lesson is the entrance to everything about accounting.`,
      ask: R`Mira opens a flower shop. At the end of the first month she says: "My **profit is 340**." Her friend looks at the account: "But from selling flowers only **200** have come in!" **Who is right, and where are the other 140?** With this one month you will understand all three financial statements.`,
      like: R`**A film and three photos.** A company is a film that never stops. The three statements are three different ways to describe it. The **balance sheet** is a *photo* on the evening of the 31st: what stands where? The **income statement** is the *story* of the month: who gave what, what was used up? The **cash flow statement** is the *video camera above the till*: when did a hand go in, when did one come out?

If Mira sells flowers on credit, something happens in the story but nothing in front of the camera. If she buys the van, a lot happens in front of the camera and almost nothing in the story. That is the whole secret of the missing 140.

<viz faFilm>`,
      steps: R`### Step 1. One sentence rules everything
Everything a company has came from somewhere: from the owner or from somebody who lent it.
%% The balance sheet
\text{what it has}=\text{what it owes}+\text{what belongs to the owner} || Assets = liabilities + equity. The same money seen twice: what it was used for, and who it came from.
%%

### Step 2. Follow the month
| What happens | Cash | Customers owe | Stock | Van | Loan and bills | Mira's part |
|---|---|---|---|---|---|---|
| Mira puts in 2,000 | 2,000 | | | | | 2,000 |
| Bank lends 1,000 | 3,000 | | | | 1,000 | 2,000 |
| Van for 1,800 | 1,200 | | | 1,800 | 1,000 | 2,000 |
| Flowers for 600 | 600 | | 600 | 1,800 | 1,000 | 2,000 |
| Flowers that cost 500 are sold for 1,100, of which 300 on credit | 1,400 | 300 | 100 | 1,800 | 1,000 | **2,600** |

Check each line: left side = right side. In the last one $1{,}400+300+100+1{,}800=3{,}600=1{,}000+2{,}600$. Only the *sale* has made Mira richer. The loan and the van have not.

### Step 3. What no one has paid yet
On the 31st she remembers three things:
- The van has lost value: **50** (**depreciation**).
- Her helper is owed wages of **200**.
- The bank is owed interest of **10**.

No money has moved. And yet the month has cost these amounts.
%% Profit
1{,}100-500-50-200-10=340 || Everything that was *earned* in this month, minus everything that was *used up* for it.
%%
> This is **accrual accounting**: things are recorded when they happen, not when money flows. Otherwise the month with the van would look like a disaster, and the next one like a triumph.

### Step 4. From 340 to 200
%% The path from profit to cash
340+50=390 || Depreciation was a cost without payment. Add it back.
390-300=90 || 300 of sales have not arrived yet.
90-100=-10 || 100 are still standing in the shop as flowers.
-10+210=200 || Wages and interest have not been paid yet: still in the account.
%%
Both are right. **340** says how well the shop *worked*, **200** what came into the till from the business.

<viz faMonth>

### Step 5. How the statements hang together
The **income statement** is the film of the month. Its last number, 340, goes into Mira's part of the **balance sheet** ($2{,}000+340=2{,}340$). The **cash flow statement** explains why the account has changed; its last number is the cash in the balance sheet. If you change one, the others must change too. This is why embellishing figures is harder than it looks.

### Step 6. Where opinion comes in
Why 50 of depreciation and not 30? Because Mira *estimates* that the van lasts three years. Will the customers pay the 300? An estimate. In these estimates lies all the information, and also all the room for beautifying.

### Step 7. What does the auditor say?
Not "the company is good". Not "there is no fraud". But: "with reasonable assurance the statements give a fair picture according to the rules". The rules are called **IFRS** in most of the world and **US GAAP** in the US.`,
      map: R`| In the cinema | Accounting | Our number |
|---|---|---|
| Photo on the last evening | balance sheet | 3,600 = 1,000 + 2,600 |
| Story of the month | income statement | 340 |
| Camera above the till | cash flow from operations | 200 |
| Things that happened without the camera seeing them | accruals | 140 |

**The seesaw with two pans.** Everything in the shop was paid for by somebody. If you put something on the left (a van), either something else disappears on the left (cash) or somebody on the right has lent it. So the scale *cannot* tip. If it does, somebody has written something down wrongly.

> Where the picture stops being true: a photo shows what is there. In the balance sheet many things are estimated, and some of the most valuable ones are not in the picture at all.`,
      check: R`?? Mira repays 400 of the loan. What happens to her profit?
- It falls by 400
+ Nothing
- It rises
= Cash and debt both fall by 400. She has become neither richer nor poorer. Only the interest is a cost.
??
?? A customer pays 500 in December for flowers for a wedding in May. In December this is …
- revenue
+ a debt: Mira owes flowers
- profit
= It is earned only when she delivers. Until then it stands among the liabilities.
??
?? Profits rise every year, the account shrinks. Is this possible?
+ Yes, if more and more is tied up in unpaid bills, stock and machines
- No, one of them is wrong
= Fast-growing companies often look like this, and it can ruin them.
??`,
      traps: R`Profit is the money in the bank :: Profit is an opinion about performance, cash is a count.
A large balance sheet total means a rich company :: Perhaps everything has been borrowed.
Equity is a pot of money :: It is only the difference between assets and debts. It may be sitting in vans and flowers.`,
      try: R`Second month: sales 1,500 (all paid in cash), the customers from the first month pay their 300, flowers bought and paid 700, stock at the end 200, wages of 210 from last month paid, new wages 250 and interest 10 paid, depreciation 50. (a) Flowers used? (b) Profit? (c) Cash from the business?
++ Solution
1. $100+700-200=600$.
2. $1{,}500-600-250-10-50=590$.
3. $1{,}500+300-700-210-250-10=630$. This time more cash than profit, since the bills of the first month have been settled.
++`,
      sum: R`1. Everything a company has was given by owners or lent by others, so assets equal liabilities plus equity.
2. Profit is what was earned minus what was used up for it, whether or not money has moved.
3. Cash flow explains the difference between profit and the bank account.
4. The three statements are linked, and a change in one shows up in the others.
5. Accrual accounting shows performance better, at the price of estimates.`,
      viz: { faFilm: root => Z.bars(root, { title: 'The story and the till camera', note: 'Mira’s month: sales 1,100, flowers used 500, depreciation 50.', signed: true, max: 700, sliders: [['c', 'Of the sales on credit', 0, 1100, 50, 300, f(0)], ['s', 'Flowers bought but not yet sold', 0, 500, 50, 100, f(0)], ['w', 'Wages and interest not yet paid', 0, 210, 10, 210, f(0)]],
        rows: v => { const cash = 340 + 50 - v.c - v.s + v.w; return [['The story: profit', 340, '340', C.ok], ['Seen by the camera: cash', cash, f(0)(cash), cash < 0 ? C.bad : C.water]]; },
        out: v => `<span>Between them: +50 van used up, −${f(0)(v.c)} customers owe, −${f(0)(v.s)} still in the shop, +${f(0)(v.w)} not yet paid.</span>` }), faMonth: root => W(root, 'From profit to the till', 'Mira’s first month', [
        ['Profit', 'What the month has brought.', 'Profit', '340', 87],
        ['Depreciation', 'The van has lost value, but nobody was paid for this.', '+ 50', '390', 100],
        ['Unpaid by customers', 'Sold, but the money has not arrived.', '− 300', '90', 23],
        ['Flowers in the shop', 'Paid for, but not yet sold.', '− 100', '−10', 0],
        ['Unpaid by Mira', 'Wages and interest: a cost, but the money is still there.', '+ 210 = cash from the business', '200', 51]]) }
    },
    income: {
      before: R`- Profit, depreciation and accruals: [how the statements fit together](@fsa:process).`,
      ask: R`Two software firms are exactly alike. Each spends **100 a year** on developing software that is used for **four years**. **A** books the 100 as a cost at once, **B** as an investment. In the first year A shows a profit of **50**, B one of **125**. **Who is better? And when does the difference disappear?**`,
      like: R`**The winter coat.** You buy a coat for 100 and wear it for four winters. What did you spend on clothes this year? One person says "100, and nothing for the next three years". The other says "25 a year". Same coat, same money. But if somebody asks *how well you managed this year*, the two look completely different.

As long as you buy a new coat every year, both end up with 100 a year. Only somebody whose wardrobe is *growing* looks permanently better with the second method. Let the spending grow:

<viz faCoat>`,
      steps: R`### Step 1. Two honest books
Both have sales of 300 and other costs of 150. Without development 150 are left.
| Year | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **A**: cost at once | 100 | 100 | 100 | 100 | 100 |
| Profit of A | 50 | 50 | 50 | 50 | 50 |
| **B**: 25 a year for each version | 25 | 50 | 75 | 100 | 100 |
| Profit of B | **125** | 100 | 75 | 50 | 50 |

The same cash, the same customers, the same business. From year 4 both show the same profit. But if B spends *more every year* because it is growing, the difference never disappears.

### Step 2. What else looks different
| | A (**expense**) | B (**capitalise**) |
|---|---|---|
| Assets | smaller | larger |
| Cash flow from operations | lower | **higher**: the 100 stand under investment |
| Fluctuation of profit | larger | smaller |

> Before comparing two companies, put them on the same basis: subtract the capitalised amount from B's profit and cash flow, and add back its amortisation.

### Step 3. When is a sale a sale?
A garage sells a car including three years of service for **30,000**. Separately the car would cost 29,000, the service 3,000. When has it earned what? Money has arrived, but the service has not been provided.
%% Dividing the promise
30{,}000\cdot\frac{29}{32}=27{,}188 || The car: earned today, as soon as it is handed over.
30{,}000\cdot\frac{3}{32}=2{,}812 || The service: 937 in each of the three years.
%%
This is the five-step rule in short: *contract, promises, price, divide the price, recognise when fulfilled*. The payment plays no role.

### Step 4. One-off, every year
"Without the exceptional costs of the restructuring we would have earned 80." Look at the past six years. If there was something exceptional each time, the exceptional is the rule. Then spread it over the years instead of leaving it out.

### Step 5. What is your part of it? Earnings per share
Profit 100, preference dividends 10, 50 shares.
%% Basic
\frac{100-10}{50}=1.80 || What belongs to one ordinary share.
%%
But there are employees with **options** (10 shares at a price of 20, the share stands at 25), and a **convertible bond** (200 at 5%, exchangeable for 8 shares, tax 25%). A cautious person asks: what would be left if everybody exercised?
%% Diluted, step by step
10-\frac{10\cdot20}{25}=2 || The company receives 200 and could buy back 8 shares with it. So only 2 are really additional.
\frac{90}{52}=1.73 || With the options.
\frac{90+200\cdot5\%\cdot0.75}{52+8}=\frac{97.5}{60}=1.63 || With the bond: interest is no longer paid (+7.5), but there are 8 more shares.
%%
**1.63** is the figure for cautious people: **diluted earnings per share**.

<viz faEps>`,
      map: R`| With the coat | Accounting | Our number |
|---|---|---|
| "I spent 100 today" | expense, company A | profit 50 |
| "25 a winter" | capitalise, company B | profit 125 |
| A new coat each year | steady state | both 50 from year 4 |
| Growing wardrobe | growing company | the difference stays |

**The holiday with full board.** You pay for a package: flight, hotel, diving course. When has the travel company earned its money? Not when you pay but *when it delivers*: the flight on day one, the course on day ten. The garage divides its 30,000 in the same way between car and service.

> Where the picture stops being true: a coat wears out visibly. Nobody can see whether software is worn out after four years or after two, so the management may choose, within limits.`,
      check: R`?? A telephone company capitalises the costs of winning customers over three years, its competitor does not. Which shows the higher operating cash flow?
+ The first
- The second
- Both the same
= For the first the money appears under investments. The total change in cash is the same.
??
?? A fitness studio sells yearly memberships for 600 in January. Revenue in January?
- 600
+ 50
- 0
= One twelfth of the promise has been fulfilled. 550 are a liability.
??
?? A convertible bond would *raise* earnings per share if converted. What do you do?
- Include it anyway
+ Leave it out
= Diluted earnings show the worst case. Anything that improves it (antidilutive) is left out.
??`,
      traps: R`A higher profit means a better company :: First ask what has been booked as an investment.
Revenue is what was invoiced :: It is what has been delivered. The invoice may come earlier or later.
"Adjusted" profit is the real one :: It is the profit the management would like you to see. Read what was adjusted.`,
      try: R`Profit 240, 100 shares, options for 20 shares at 30, share price 40. (a) Basic? (b) Diluted? (c) And if the share price is 25?
++ Solution
1. 2.40.
2. $20-600/40=5$ additional shares: $240/105=2.29$.
3. The options are out of the money, nobody would exercise. Diluted = basic = 2.40.
++`,
      sum: R`1. Profit depends on rules about when something counts as revenue and as an expense.
2. Capitalising raises profit, assets and operating cash flow today, and in a growing company the effect stays.
3. Revenue is recognised when a promise is fulfilled, and mixed contracts are divided.
4. Exceptional items that come every year belong to the business.
5. Diluted earnings per share show what would remain if all rights to new shares were used.`,
      viz: { faCoat: root => (() => { const A = v => { const s = t => 100 * (1 + v.g / 100) ** (t - 1), y = Math.round(v.y); let b = 0; for (let k = Math.max(1, y - 3); k <= y; k++) b += s(k) / 4; return [s(y), b]; }; Z.bars(root, { title: 'The same coats, two ways of writing them down', note: 'Before development the company earns 150 in the first year, growing like the development costs.', signed: true, max: 260, sliders: [['y', 'Year', 1, 10, 1, 1, f(0)], ['g', 'Growth of spending', 0, 25, 1, 0, v => f(0)(v) + '%']],
        rows: v => { const a = A(v), p = 150 * (1 + v.g / 100) ** (Math.round(v.y) - 1); return [['A: profit, everything at once', p - a[0], f(0)(p - a[0]), C.water], ['B: profit, spread over four years', p - a[1], f(0)(p - a[1]), C.hot]]; },
        out: v => { const a = A(v); return `<span>B looks better by <b>${f(0)(a[0] - a[1])}</b>. The till contains the same in both companies.</span>`; } }); })(), faEps: root => W(root, 'What belongs to one share?', 'The cautious calculation', [
        ['Simple', '90 divided by 50 shares.', 'Basic', '1.80', 100],
        ['With the employees', 'Two additional shares.', '+ options', '1.73', 96],
        ['With the convertible bond', 'Interest of 7.5 is saved, eight more shares share the profit.', '+ convertible bond = diluted', '1.63', 90]]) }
    },
    balance: {
      before: R`- Assets, liabilities, equity: [how the statements fit together](@fsa:process).`,
      ask: R`Two drinks companies both earn **20** a year, with an equally strong brand. **A** has built up its brand over decades with advertising. Its equity in the books: **100**. **B** bought its brand from somebody for 300. Its equity: **400**. A's return on equity is **20%**, B's **5%**. **Is A four times as good?**`,
      like: R`**Two libraries.** One woman has written fifty books herself in her life. Another bought the same fifty books in a shop. An official makes a list of possessions *from the receipts*. The buyer owns 300 in books. The author owns "paper, value: zero". The official is no fool. He only has one rule: **what I have no receipt for, I do not write down.**

So the return "per unit of written-down possessions" is highest for those who have made the most themselves. Set how much was bought:

<viz faLib>`,
      steps: R`### Step 1. What the photo does not show
Advertising is an expense in the year in which it is paid. So A's brand is *nowhere* in its books. B paid a price for the same thing, so it is there: at 300.
%% Same business, two pictures
\frac{20}{100}=20\% || A: the brand is missing.
\frac{20}{400}=5\% || B: the brand is there.
%%
Neither is wrong. **A balance sheet shows what was bought, not what was built.** The most valuable things (brands, knowledge, customers, people) are therefore often invisible.

### Step 2. Three yardsticks in one table
| Yardstick | Example | Strength | Weakness |
|---|---|---|---|
| **Historical cost** | land from 1960 at the price of 1960 | can be proven | old |
| **Fair value** | shares at yesterday's price | current | fluctuates, sometimes estimated |
| **Present value** | lease and pension obligations | shows the burden | depends on the interest rate |

They are added up as if they were the same thing. So the total is not a value in any strict sense, and equity in the books is not what the company is worth.

### Step 3. Financial papers: three drawers
The same bond can be booked differently depending on *why* one holds it.
| Drawer | Purpose | Value | Fluctuations go to … |
|---|---|---|---|
| Amortised cost | hold and collect | cost | nowhere (perhaps in the notes) |
| Fair value through OCI | hold *or* sell | market | equity, past the profit |
| Fair value through profit | trade | market | profit |

In 2023 a Californian bank held bonds in the first drawer. The market value lay 15 billion below. It was written in the notes. When customers withdrew their money and the bonds had to be sold, the loss became real within two days.

### Step 4. Goodwill: the price of hope
B's purchase in detail: identifiable things (machines, brand, minus debts) worth 340, price paid 400.
%% The remainder
400-340=60 || **Goodwill**: synergies, a well-trained team, or simply overpayment. Nobody knows exactly.
%%
It is not depreciated but tested each year. An **impairment** of goodwill says: "we paid too much". No money flows, that happened years ago. But it tells you something about the judgement of the management.

### Step 5. The other side: not every debt is alike
Ask for each: *who, when, how is it settled?*
- 50 paid in advance by customers: settled with goods. Pleasant.
- 50 of bank loans due in four months: dangerous if the bank does not extend.
- 50 of deferred tax: perhaps never due.

### Step 6. Can it pay its bills?
%% Three sieves
\text{current ratio}=\frac{120}{80}=1.5 || Everything that becomes money within a year, divided by everything due within a year.
\text{quick ratio}=\frac{120-60}{80}=0.75 || Without stock: it still has to be sold.
\text{cash ratio}=\frac{20}{80}=0.25 || Only what is there now.
%%
<viz faSieve>`,
      map: R`| In the library | Balance sheet | Our number |
|---|---|---|
| Books written by oneself | brand built up by advertising | not recorded |
| Books with a receipt | purchased brand | 300 |
| Income per recorded possession | return on equity | 20% and 5% |
| Paid more than the shelf price, in a good mood | goodwill | price of hope |

**Three rulers taped together.** Land at the price of 1960, shares at yesterday's price, pensions at an estimated present value: it is as if one ruler were in centimetres, one in inches and one made of rubber. One may add up the numbers. One should just not call the sum "length".

> Where the picture stops being true: the author can sell her manuscripts. A company cannot sell its good name without the rest of the company.`,
      check: R`?? Company A (brand built) is bought by C for 500. What happens to the brand in C's books?
- It stays invisible
+ It appears at its present value
- It is booked at the advertising costs of the past
= By a purchase what was built becomes what was bought. For the same company, the picture changes overnight.
??
?? A bank holds bonds at amortised cost. Rates have risen strongly. What do you look for?
+ The market value in the notes
- The profit
- The goodwill
= The balance sheet is silent. The loss exists all the same, and it becomes visible if the bonds have to be sold.
??
?? Goodwill of 200 is written off. What happens to cash?
- −200
+ Nothing
- +200
= Profit and equity fall, cash does not. It was paid at the time of the acquisition.
??`,
      traps: R`Equity in the books is the value of the company :: It is what was put in and left in, measured with different yardsticks.
A high return on equity means a good business :: It can also mean that the most valuable things are missing from the books or that there is much debt.
Goodwill is something good :: It is a remainder. The name comes from a time when one hoped it was the good will of the customers.`,
      try: R`Current assets 200 (cash 30, receivables 80, stock 90), short-term debts 160 (of which 60 customer prepayments). (a) Current, quick and cash ratio? (b) What changes in your judgement because of the prepayments?
++ Solution
1. 1.25, $110/160=0.69$, $30/160=0.19$.
2. 60 of the 160 are settled with goods, not with money. Money is due only for 100. The situation is better than it looks.
++`,
      sum: R`1. A balance sheet is a photo: it shows what was bought, not what was built.
2. It mixes historical cost, fair value and present value, so the total is not a value.
3. How a financial paper is booked depends on the purpose, and losses can hide in the notes.
4. Goodwill is the price paid beyond everything identifiable, and an impairment admits an overpayment.
5. For each debt ask who is owed, when, and how it is settled.`,
      viz: { faLib: root => Z.bars(root, { title: 'The same drink, a different receipt', note: 'Both companies earn 20 a year and have the same brand.', max: 420, sliders: [['b', 'Paid for the brand (on the receipt)', 0, 400, 10, 300, f(0)], ['p', 'Profit a year', 5, 40, 1, 20, f(0)]],
        rows: v => [['A: equity in the books', 100, '100', C.water], ['B: equity in the books', 100 + v.b, f(0)(100 + v.b), C.hot]],
        out: v => `<span>Return on equity: A <b>${f(0)(v.p)}%</b>, B <b>${f(1)(100 * v.p / (100 + v.b))}%</b>. In the till, both have the same ${f(0)(v.p)}.</span>` }), faSieve: root => W(root, 'Three sieves', 'Can debts of 80, due within a year, be paid?', [
        ['Everything', 'Cash 20, receivables 40, stock 60.', 'Current ratio', '1.50', 100],
        ['Without stock', 'Goods must first be sold. In an emergency they bring only a fraction.', 'Quick ratio', '0.75', 50],
        ['Only cash', 'If from tomorrow nobody pays and nobody buys.', 'Cash ratio', '0.25', 17]]) }
    },
    cashflow: {
      before: R`- The path from profit to cash: [how the statements fit together](@fsa:process).`,
      ask: R`A shop chain reports a profit of **80**. Depreciation was **20**. Customers owe **45** more than a year ago, there are goods for **30** more on the shelves, and suppliers are owed **10** more. New shops cost **60**, a new loan brought **40**, and **25** of dividends were paid. **How much money has come in, and is this company healthy?**`,
      like: R`**The bathtub of the shop.** Profit is what the meter on the tap *says*. The water is what is really in the tub. Between them are hoses: customers who have not paid yet (water you have sold but which is still in the pipe), goods on the shelves (water in buckets), and bills not yet paid (borrowed buckets of the neighbour).

The tub has three openings: the daily business, purchases for the future, and lenders and owners. Watch the level, not the meter:

<viz faBath>`,
      steps: R`### Step 1. Start with the profit and remove what is not money
%% Cash from operations
80+20=100 || Depreciation: a cost without payment.
100-45=55 || Sold to customers who have not paid.
55-30=25 || Money that now stands on the shelves.
25+10=35 || Bills that we have not yet paid.
%%
> Rule: **more of an asset costs money, more of a debt brings money.**

Of 80 of profit only **35** arrived in the till.

### Step 2. Three doors
Money can come and go only through three doors.
| Door | Here | Sign |
|---|---|---|
| **Operations**: the daily business | +35 | + |
| **Investment**: things for the future | −60 | − |
| **Financing**: lenders and owners | 40 − 25 = +15 | + |
| **Change in the account** | **−10** | |

### Step 3. Read the signs
| Operations | Investment | Financing | Usually this is … |
|---|---|---|---|
| + | − | − | a healthy adult: earns, invests, gives back |
| − | − | + | a young company: lives on investors |
| **+** | **−** | **+** | **growth beyond its own strength** |
| − | + | − | an emergency: sells machines to repay debts |

Our chain is the third case. It has borrowed 40 and paid 25 to its owners at the same time. In plain words: *the dividend came from the bank.*

### Step 4. Free cash flow
%% What is really left
35-60=-25 || After the investments the company is short of 25.
%%
That is not bad in itself: new shops can bring money later. But it means that others are paying for the growth, and one day they may no longer want to.

### Step 5. The most important comparison
**Cash conversion** = cash from operations divided by profit: $35/80=44\%$. In a good year around 100%. If it stays below 100% for years, there are only two explanations: the company grows very fast, or the profits exist only on paper.

<viz faConv>

### Step 6. The direct way
One can also simply list what came in and went out: received from customers, paid to suppliers, paid to staff. The result is the same 35. It is easier to read, but few companies publish it.
%% Received from customers
\text{sales}-\text{increase in receivables}=500-45=455 || With sales of 500. This is how one can reconstruct it oneself.
%%

### Step 7. A popular error
"Depreciation is a source of cash." If it were doubled, profit would be 60, and 40 would be added back: again 100. **Nothing changes**, except tax. Adding it back only corrects a deduction made before.`,
      map: R`| At the tub | Cash flow statement | Our number |
|---|---|---|
| The meter on the tap | profit | 80 |
| Water still in the pipe | receivables | −45 |
| Water in buckets | inventory | −30 |
| Buckets borrowed from the neighbour | payables | +10 |
| Water that has arrived | cash from operations | 35 |
| Really left after the purchases | free cash flow | −25 |

**The rule as a sentence.** *What I give to others or put on the shelf, I no longer have. What others leave with me, I have for now.* More of an asset costs money, more of a debt brings money.

> Where the picture stops being true: one can postpone paying the neighbour until 2 January, and on 31 December the tub looks full. So look at several years.`,
      check: R`?? Suppliers are paid after 90 instead of 60 days. Cash from operations …
+ rises, but only once
- rises every year
- falls
= The debt grows once to a higher level. In the next year the effect is gone. A good question about any sudden improvement.
??
?? A company sells its receivables to a bank just before the end of the year. What do you see?
- Higher profit
+ Higher cash from operations, without a single additional sale
- Nothing
= Economically it is a loan. Look for it in the notes.
??
?? Operations +50, investment +80, financing −130. What do you suspect?
- A healthy company
+ It is selling parts of itself to repay debts.
- A young company
= That can be sensible, but not for long. One can sell a machine only once.
??`,
      traps: R`Cash flow cannot be manipulated :: It is harder, but possible: pay later, sell receivables, move costs to "investment".
A negative free cash flow is bad :: Not if the investments earn more than they cost. The question is *what for*.
The change in the account is the most important figure :: A loan makes it look good. Look at the first door.`,
      try: R`Profit 50, depreciation 30, receivables −10, stock +25, suppliers −5, investment 40. (a) Cash from operations? (b) Free cash flow? (c) Conversion?
++ Solution
1. $50+30+10-25-5=60$. (Receivables have fallen: +10. Debts to suppliers have fallen: −5.)
2. 20.
3. $60/50=120\%$. Good.
++`,
      sum: R`1. The indirect method starts with profit and removes everything that is not money.
2. More of an asset costs cash, more of a debt brings cash.
3. Money moves through three doors, and the pattern of signs tells which phase a company is in.
4. Free cash flow is what is left after investment.
5. If profit is higher than operating cash flow for years, look for the reason.`,
      viz: { faBath: root => Z.tub(root, { title: 'What is left in the tub?', note: 'Level at the start: 50 in the account. Profit 80, depreciation 20, new loan 40.', low: .3, sliders: [['r', 'Customers owe more', 0, 100, 5, 45, f(0)], ['s', 'More goods on the shelves', 0, 60, 5, 30, f(0)], ['i', 'New shops', 0, 100, 5, 60, f(0)], ['d', 'Dividends', 0, 60, 5, 25, f(0)]],
        level: v => (50 + 110 - v.r - v.s - v.i + 40 - v.d) / 130, inflow: v => ['Operations ' + f(0)(110 - v.r - v.s), Math.max(0, (110 - v.r - v.s) / 110)], outflow: v => ['Shops and dividends ' + f(0)(v.i + v.d), Math.min(1, (v.i + v.d) / 120)], marks: [[50 / 130, 'at the start: 50']],
        out: v => { const o = 110 - v.r - v.s, e = o - v.i + 40 - v.d; return `<span>Of 80 of profit <b>${f(0)(o)}</b> arrived (${f(0)(100 * o / 80)}%). Change in the account: <b>${sg(0)(e)}</b>. ${o - v.i < v.d && v.d > 0 ? 'The dividend comes from the bank, not from the business.' : ''}</span>`; } }), faConv: root => G(root, 'When profit and cash part company', 'Schematic: two companies with the same profits', { x: [1, 8, 'Year'], y: [-20, 120, 'Amount'] }, [
        ['Reported profit', t => 60 + 6 * t, 'The profit', 'Both report the same: steady growth, year after year.'],
        ['Cash of the honest one', t => 58 + 6 * t + 9 * Math.sin(2.3 * t), 'The first company', 'Cash fluctuates around the profit. This is how it should be.'],
        ['Cash of the other', t => 62 - 9.5 * (t - 1), 'The second company', 'The gap grows every year. In many of the great accounting scandals this picture could be seen years before.']]) }
    },
    inventory: {
      before: R`- Profit = revenue minus what was used up for it: [how the statements fit together](@fsa:process).`,
      ask: R`A dealer buys coffee three times: **100 sacks at 10**, **100 at 12**, **100 at 14**. Then **200 sacks are sold at 20**. **What is the profit?** 1,800, 1,600 and 1,400 are all correct. And the company with the *lowest* profit has the *most* money.`,
      like: R`**Milk cartons in the fridge.** You buy three times: the milk gets dearer each time. Now you drink two cartons. Which ones? If you take *from the front* (the oldest), you have drunk cheap milk, and expensive milk is left. If you take *from the back*, you have drunk dear milk, and an old cheap carton is left. In the end the same three cartons have been bought. **The rule only decides which receipt lands in the bin and which in the fridge.**

<viz faMilk>`,
      steps: R`### Step 1. Which sacks were sold?
Nobody knows, they all look the same. So one needs a rule.
| Rule | Sold are … | Cost | **Profit** | Left in stock |
|---|---|---|---|---|
| **FIFO**: first in, first out | 100 at 10, 100 at 12 | 2,200 | **1,800** | 100 at 14 = 1,400 |
| **Average** | 200 at 12 | 2,400 | **1,600** | 1,200 |
| **LIFO**: last in, first out | 100 at 14, 100 at 12 | 2,600 | **1,400** | 100 at 10 = 1,000 |

Sales were 4,000 each time. Add up cost and remaining stock: always 3,600. The rule only decides *which part goes where*.

### Step 2. What is good about each?
- FIFO: the stock is valued at current prices. The *balance sheet* is realistic. But 400 of the profit exist only because prices have risen.
- LIFO: today's sales are compared with today's costs. The *profit* is realistic. But in the balance sheet there may be prices from 1975.

IFRS forbids LIFO, US GAAP permits it.

### Step 3. Why would anyone want a lower profit?
%% Tax of 25%
1{,}800\cdot25\%=450 || With FIFO.
1{,}400\cdot25\%=350 || With LIFO.
450-350=100 || Real money that stays in the company.
%%
The company that *looks* worse *is* better off. A nice reminder that profit is not everything.

### Step 4. Make them comparable
Companies using LIFO state in the notes how much higher the stock would be under FIFO: the **LIFO reserve**, here $1{,}400-1{,}000=400$. Add it to the stock, and add the *increase* in the reserve to the profit. Then both speak the same language.

<viz faInv>

### Step 5. If goods lose value
The remaining sacks have become mouldy and will bring only 900. If the books say 1,400, 500 must be written off *at once*. Losses are recorded immediately, gains only on sale.

### Step 6. A trick with the factory
A factory has fixed costs of 1,000 a month and sells 100 pieces. If it produces 100, each carries 10 of the fixed costs. If it produces **200**, only 5.
%% The disappearing costs
100\cdot10=1{,}000 || Fixed costs in the profit if 100 are produced.
100\cdot5=500 || If 200 are produced. The other 500 are now lying in stock.
%%
Profit has risen by 500, without a single additional sale. In the balance sheet one sees it: stock grows faster than sales. This is one of the most reliable warning signs.`,
      map: R`| In the fridge | Inventory | Our number |
|---|---|---|
| Drink the oldest first | FIFO | cost 2,200, left 1,400 |
| Pour everything together | average cost | cost 2,400, left 1,200 |
| Drink the newest first | LIFO | cost 2,600, left 1,000 |
| All receipts together | cost + remaining stock | always 3,600 |
| Difference between the two fridges | LIFO reserve | 400 |

**The antique carton.** Whoever has always taken from the back has at the very back a carton from 1975 with its price from then. If one day everything is drunk, this old price appears in the profit all at once. This is called a LIFO liquidation, and it looks like a miracle.

> Where the picture stops being true: you would notice if you drank sour milk. In accounting the rule need not have anything to do with which sack really left the warehouse.`,
      check: R`?? Prices *fall* steadily (electronics). Which method shows the higher profit?
- FIFO
+ LIFO
- Both the same
= With falling prices everything is reversed: the oldest goods were the dearest.
??
?? A LIFO company sells more than it buys and digs into stock from 1980. What happens to profit?
+ It jumps up, because very old, cheap costs are used
- It falls
= This is called LIFO liquidation. It cannot be repeated, so take it out of the figures.
??
?? Sales +5%, stock +30%. Which question do you ask first?
+ Is something new being launched, or are goods not selling?
- Has the tax rate changed?
= In the second case write-downs will follow. The answer is often in the interview with the management, and the proof comes in the next quarter.
??`,
      traps: R`The method describes which goods physically leave the warehouse :: It is only a rule for the books. A supermarket sells old milk first and may still use average cost.
Higher profit under FIFO means more money :: Before tax the money is the same. After tax it is even less.
Growing stock is a sign of strength :: Only if it grows together with orders.`,
      try: R`Bought: 50 at 8, 50 at 9. Sold: 60 at 15. (a) Profit with FIFO? (b) With LIFO? (c) LIFO reserve?
++ Solution
1. Cost $400+90=490$, sales 900, profit 410.
2. Cost $450+80=530$, profit 370.
3. Stock FIFO $40\cdot9=360$, LIFO $40\cdot8=320$. Reserve 40.
++`,
      sum: R`1. If equal goods were bought at different prices, a rule decides which cost is used first.
2. When prices rise, FIFO shows higher profits and stock, LIFO lower profits and lower tax.
3. The LIFO reserve makes companies comparable.
4. Losses in value are booked at once, gains only on sale.
5. Producing more than is sold moves fixed costs into stock and raises profit without a sale.`,
      viz: { faMilk: root => (() => { const A = v => { const p = [10, 10 + v.d, 10 + 2 * v.d]; return { fifo: 100 * (p[0] + p[1]), avg: 200 * p[1], lifo: 100 * (p[2] + p[1]) }; }; Z.bars(root, { title: 'One fridge, three rules', note: '3 × 100 sacks, the first at 10. 200 sacks are sold at 20.', max: 2600, sliders: [['d', 'Change in price per purchase', -3, 4, .5, 2, v => sg(1)(v)], ['t', 'Tax rate', 0, 40, 5, 25, v => f(0)(v) + '%']],
        rows: v => { const a = A(v); return [['FIFO: from the front', 4000 - a.fifo, 'profit ' + f(0)(4000 - a.fifo), C.hot], ['Average: all mixed', 4000 - a.avg, 'profit ' + f(0)(4000 - a.avg), C.water], ['LIFO: from the back', 4000 - a.lifo, 'profit ' + f(0)(4000 - a.lifo), C.ok]]; },
        out: v => { const a = A(v), d = (a.lifo - a.fifo) * v.t / 100; return `<span>${Math.abs(d) < 1 ? 'With constant prices all rules agree.' : `LIFO pays <b>${f(0)(Math.abs(d))}</b> ${d > 0 ? 'less' : 'more'} tax than FIFO. This is real money.`}</span>`; } }); })(), faInv: root => W(root, 'Three profits from one event', 'Sales of 4,000 every time', [
        ['FIFO', 'The cheapest sacks are used up first.', 'Profit with FIFO', '1,800', 100],
        ['Average', 'All sacks cost 12.', 'Profit with average cost', '1,600', 89],
        ['LIFO', 'The dearest first.', 'Profit with LIFO', '1,400', 78],
        ['And the till after tax', 'The same purchases and sales, but tax differs: 4,000 − 3,600 = 400 before tax; after tax −50 with FIFO and +50 with LIFO.', 'Cash after tax: FIFO / LIFO', '−50 / +50', 5]]) }
    },
    longlived: {
      before: R`- Depreciation as a cost without payment: [how the statements fit together](@fsa:process).`,
      ask: R`An airline buys an aircraft for **100** and expects to fly it for **20 years**. After five years the management says: "It will last **30 years**." In the same year the profit rises, and the share too. Not one additional passenger has flown. **What happened, and how do you notice it?**`,
      like: R`**A tube of toothpaste.** You buy it for 100 and it lasts for twenty weeks. Nobody pays anything in week seven, but the tube gets thinner. So you write down 5 each week. After five weeks somebody says, "If we squeeze more gently, it lasts for thirty weeks." From this moment you write down only 3. **Not a gram of toothpaste has been added.** It is only that every week suddenly looks cheaper.

<viz faTube>`,
      steps: R`### Step 1. Distribute the price
Nobody pays anything in year 7. But the aircraft is being used up. So the 100 are spread over the years.
%% Straight line
\frac{100}{20}=5 || Per year (with a residual value of zero). This is **depreciation**.
100-5\cdot5=75 || Book value after five years.
%%
> Depreciation is an *allocation*, not a valuation. The book value of 75 does not say what a buyer would pay.

### Step 2. A new opinion about the lifetime
%% The remaining 75 over 25 more years
\frac{75}{25}=3 || Instead of 5.
%%
Costs fall by 2 per aircraft and year. With 100 aircraft these are 200 of additional profit, from a single sentence in the notes. The right question: are the machines really maintained better, or was it a poor year?

### Step 3. Fast or slow?
Machine for 100, five years.
| Year | 1 | 2 | 3 | 4 | 5 | Sum |
|---|---|---|---|---|---|---|
| Straight line | 20 | 20 | 20 | 20 | 20 | 100 |
| **Double declining** (40% of what is left) | 40 | 24 | 14.4 | 8.6 | 13.0 | 100 |

In total the same. Fast depreciation suits things that quickly become outdated. For *tax* everyone likes it: pay later.

<viz faDep>

### Step 4. If something breaks: impairment
Book value 60. But the machine will bring in only 40 (present value), and somebody would pay 35.
%% Write-down (IFRS)
\max(40,\ 35)=40 || **Recoverable amount**: one would do whatever is better.
60-40=20 || Loss, at once in the profit.
%%
Under US GAAP one first checks whether the *undiscounted* future receipts reach the book value at all. And a later recovery may not be recorded. Under IFRS it may.

### Step 5. The year after the disaster
Depreciation is lower now, equity is smaller. The same business suddenly shows
%% The beautiful picture
\text{before}: \frac{10}{100}=10\% || Profit 10 on equity of 100.
\text{after a write-down of 40}: \frac{10+4}{60}=23\% || Depreciation lower by 4 a year, equity lower by 40.
%%
Therefore new managers like to write off as much as possible in their first year (**big bath**): the predecessor gets the blame, the successor the good figures.

### Step 6. How old are the machines?
%% A look inside the factory from outside
\frac{\text{accumulated depreciation}}{\text{yearly depreciation}}=\frac{60}{5}=12\text{ years} || Average age.
\frac{\text{remaining book value}}{\text{yearly depreciation}}=\frac{40}{5}=8\text{ years} || Remaining life.
%%
If the age rises from year to year, the company is living off its substance. Its profits look good until everything has to be replaced at once.

### Step 7. Things one cannot touch
Patents have an end and are written off. Brands without an end are tested annually. **Research** is always a cost, **development** may be capitalised under IFRS once it is clear that it will work. See [the income statement](@fsa:income).`,
      map: R`| Toothpaste | Long-lived assets | Our number |
|---|---|---|
| Price of the tube | cost | 100 |
| Written down each week | depreciation | 5, later 3 |
| Still in the tube, by the notes | book value | 75 |
| Large strips at first, small ones later | declining balance | 40, 24, 14.4 … |
| Cap lost, the rest has dried up | impairment | −20 |

**The bicycle in the cellar.** In your notes it is worth 60. You could still use it (worth 40 to you) or sell it (35). You would do *whatever is better*, so it is worth 40. The missing 20 were lost long ago. The impairment only admits it.

> Where the picture stops being true: one can weigh a tube. Nobody weighs an aircraft, and those who decide on the remaining lifetime are often the same ones who are paid according to the profit.`,
      check: R`?? Machine 80, residual value 8, eight years, straight line. Depreciation per year?
- 10
+ 9
- 8
= (80 − 8)/8. The residual value is not used up.
??
?? A company sells a machine with a book value of 30 for 45. What happens?
+ A gain of 15, which does not come from the normal business
- Revenue of 45
- Nothing
= The gain shows that too much had been depreciated before. For forecasts one leaves it out.
??
?? Two companies are alike, but one depreciates fast. In year 1 it shows …
- a higher return on assets
+ a lower profit and lower assets
- a higher profit
= Later it is reversed. Over the whole life both are equal.
??`,
      traps: R`Depreciation puts money aside for the next machine :: No money is put anywhere. Whoever does not save will have to borrow.
The book value is roughly the market value :: Buildings are often worth much more, special machines nearly nothing.
After an impairment the company has become better :: Only its ratios have.`,
      try: R`Machine 120, residual value 20, planned five years, straight line. After two years it is clear that it will last six more years. (a) Book value after two years? (b) New yearly depreciation?
++ Solution
1. $(120-20)/5=20$ a year, so $120-40=80$.
2. $(80-20)/6=10$. Half as much as before.
++`,
      sum: R`1. Depreciation spreads the price of a long-lived thing over the years of its use.
2. It rests on estimates of lifetime and residual value, and changing these changes the profit.
3. Methods differ only in timing, not in the total.
4. An impairment records a loss at once and makes later years look better.
5. From accumulated and yearly depreciation one can read how old the equipment is.`,
      viz: { faTube: root => (() => { Z.bars(root, { title: 'Squeeze more gently on paper', note: 'Aircraft for 100, originally planned for 20 years. 100 aircraft in the fleet.', max: 12, sliders: [['a', 'New opinion after … years', 1, 15, 1, 5, f(0)], ['n', 'New total lifetime', 16, 40, 1, 30, v => f(0)(v) + ' years']],
        rows: v => { const n = (100 - 5 * v.a) / (v.n - v.a); return [['Written off each year before', 5, '5.00', C.soft], ['Written off each year now', n, f(2)(n), C.hot]]; },
        out: v => { const n = (100 - 5 * v.a) / (v.n - v.a); return `<span>Profit of the fleet: <b>${sg(0)(100 * (5 - n))}</b> a year. Still in the tube: ${f(0)(100 - 5 * v.a)} per aircraft, exactly as before.</span>`; } }); })(), faDep: root => G(root, 'Book value of a machine', 'Bought for 100, five years', { x: [0, 5, 'Years'], y: [0, 100, 'Book value'] }, [
        ['Straight line', t => 100 - 20 * t, 'Evenly', 'The same amount every year.'],
        ['Double declining', t => { const k = Math.floor(t), v = [100, 60, 36, 21.6, 12.96, 0]; return k >= 5 ? 0 : v[k] + (v[k + 1] - v[k]) * (t - k); }, 'Fast at first', 'After two years only 36 are left. In the last year the rest is written off.'],
        ['A used-car dealer', t => 100 * Math.exp(-.45 * t) * .85 + (t < .02 ? 15 : 0), 'What a buyer would pay', 'The market follows neither rule. Depreciation distributes cost; it does not estimate a price.']]) }
    },
    leases: {
      before: R`- Present value of equal payments: [the time value of money](@quant:tvm).
- Assets and liabilities: [the balance sheet](@fsa:balance).`,
      ask: R`A retailer rents a shop for **five years at 100 a year**, with no right to leave earlier. Until 2018 one read in its balance sheet: nothing. **How much debt does the retailer really have, and what does the contract cost in the first year?** The answers: 421, and not 100 but 109.5.`,
      like: R`**The gym with a five-year contract.** "I have no debts," says your friend, "I only pay 100 a year for the gym." Can he stop? No, he has signed for five years. Then ask the question differently: how much would he have to put into an account *today* so that all instalments are paid from it? 421. This is his debt. That it is called "subscription" does not help him if he loses his job.

<viz faGym>`,
      steps: R`### Step 1. A debt without the name
The retailer *must* pay 100 five times. The bank, too, would demand five instalments for a loan. Where is the difference? Only in the word. How large would the loan be, at 6%?
%% Present value
100\cdot\frac{1-1.06^{-5}}{0.06}=421.24 || This much one could have borrowed today with five instalments of 100.
%%
So since 2019: on the left an asset of 421 (**right of use**), on the right a debt of 421.

### Step 2. Each payment has two parts
| Year | Debt at the start | Interest 6% | Repayment | Debt at the end |
|---|---|---|---|---|
| 1 | 421.2 | **25.3** | 74.7 | 346.5 |
| 2 | 346.5 | 20.8 | 79.2 | 267.3 |
| 3 | 267.3 | 16.0 | 84.0 | 183.3 |
| 4 | 183.3 | 11.0 | 89.0 | 94.3 |
| 5 | 94.3 | 5.7 | 94.3 | 0 |

### Step 3. What stands in the profit?
The right of use is used up evenly: $421.24/5=84.25$ a year. Plus interest.
%% Cost of the lease
84.25+25.27=109.5 || First year: more than the rent.
84.25+5.66=89.9 || Last year: less.
\text{all five together}=500 || Exactly the five payments. Only the distribution is different.
%%

<viz faLease>

### Step 4. What an analyst sees
| | Before | Now |
|---|---|---|
| EBITDA | after rent | **higher**: rent has disappeared, replaced by depreciation and interest |
| Debts | hidden | visible |
| Cash from operations | −100 | higher: repayment is now under financing |

Nothing has changed in the *business*. Whoever compares 2018 with 2020 without correction sees a miracle. Under US GAAP many leases (*operating*) still show an even cost of 100 a year, but the debt is there too.

### Step 5. The same idea with bonds
A company borrows 1,000 for three years with a coupon of 4%, but the market demands 6%. It only gets **946.5**.
%% Effective interest
946.5\cdot6\%=56.8 || Cost of the first year.
56.8-40=16.8 || Only 40 are paid. The rest is added to the debt.
946.5+16.8=963.3 || Then 981.1, then 1,000: exactly what has to be repaid.
%%
> One principle for everything: **a debt is the present value of its payments, and interest is its growth.**

### Step 6. Debts without a date
Guarantees, lawsuits, dismantling a power station: **provisions**. Rule: *probable* and *can be estimated* → into the balance sheet. Only *possible* → into the notes (**contingent liability**). The most unpleasant things are often in small print.`,
      map: R`| In the gym | Lease | Our number |
|---|---|---|
| "Only 100 a year" | instalments | 5 × 100 |
| Money needed today for all of them | lease liability | 421 |
| Your right to train | right of use, asset | 421, then 84.25 less each year |
| The account earns interest, you do not | interest cost | 25.3 in the first year |

**Why is the first year the dearest?** At the beginning the debt is large, so the interest is large. It is the same with every loan for a house: the first instalments are almost all interest, the last ones almost all repayment.

> Where the picture stops being true: gyms rarely go bankrupt because you do not come. A retailer with a hundred such contracts can.`,
      check: R`?? A company signs many new leases. Which figure improves, although nothing has become better?
+ EBITDA
- Net profit in the first year
- Debt ratio
= Rent disappears from operating costs. Therefore EBITDA comparisons between tenants and owners were wrong for years, and those between years around 2019 are wrong now.
??
?? A shop is rented for eleven months. What is entered?
- An asset and a debt
+ Only the rent as a cost
= Short contracts of up to a year are exempt.
??
?? A bond was issued at 105 because its coupon is higher than the market rate. The yearly interest cost is …
- higher than the coupon
+ lower than the coupon
- equal to the coupon
= The premium of 5 is spread over the years as a reduction of the cost.
??`,
      traps: R`Leasing avoids debt :: It avoids the word. The payments are just as binding.
Interest cost is what is transferred :: With bonds sold below 100 a part of the interest is only paid at the end.
What is not in the balance sheet is not dangerous :: A lawsuit in note 27 has ruined more than one company.`,
      try: R`Three years of rent at 50, rate 5%. (a) Debt at the start? (b) Interest and repayment in year 1? (c) Total cost in year 1?
++ Solution
1. $50\cdot2.7232=136.2$.
2. Interest 6.8, repayment 43.2.
3. $136.2/3+6.8=45.4+6.8=52.2$.
++`,
      sum: R`1. A long rental contract without a right to leave is a debt equal to the present value of the payments.
2. Each payment consists of interest and repayment.
3. The cost is higher than the rent at first and lower later, and in total the same.
4. The change of rules raised EBITDA and debts without changing any business.
5. All long-term debts follow one principle: present value, growing with interest.`,
      viz: { faGym: root => (() => { const pv = v => v.r < .01 ? v.a * v.n : v.a * (1 - (1 + v.r / 100) ** -v.n) / (v.r / 100); Z.bars(root, { title: 'What does the contract really cost?', note: 'Fixed instalments, no way out.', sliders: [['a', 'Instalment a year', 20, 200, 10, 100, f(0)], ['n', 'Years', 1, 20, 1, 5, f(0)], ['r', 'Interest rate', 0, 12, .5, 6, v => f(1)(v) + '%']],
        rows: v => { const p = pv(v), d = p / v.n, i = p * v.r / 100, last = d + v.a - v.a / (1 + v.r / 100); return [['Debt that nobody mentions', p, f(0)(p), C.bad], ['Cost in the first year', d + i, f(1)(d + i), C.hot], ['Cost in the last year', last, f(1)(last), C.water]]; },
        out: v => `<span>All years together: <b>${f(0)(v.a * v.n)}</b>, whichever way one records it. Only the distribution changes.</span>` }); })(), faLease: root => { const b = [421.24, 346.51, 267.3, 183.34, 94.34]; G(root, 'What does the shop cost per year?', 'The same contract, three views', { x: [1, 5, 'Year'], y: [0, 120, 'Amount'] }, [
        ['Rent paid', () => 100, 'The payment', '100 each year. This is what the retailer transfers.'],
        ['Cost in the books', t => { const k = Math.min(3, Math.floor(t) - 1), f = t - 1 - k; return 84.25 + .06 * (b[k] + (b[k + 1] - b[k]) * f); }, 'Depreciation plus interest', 'Starts at 109.5 and falls to 89.9. The average is 100.'],
        ['Interest in it', t => { const k = Math.min(3, Math.floor(t) - 1), f = t - 1 - k; return .06 * (b[k] + (b[k + 1] - b[k]) * f); }, 'The interest', 'It falls, since the debt falls. This is why the total cost falls.']]); } }
    },
    taxes: {
      before: R`- Depreciation spreads a price over the years: [long-lived assets](@fsa:longlived).`,
      ask: R`A machine costs **100** and lasts **five years**. In the report for shareholders the company deducts **20 a year**. The tax office permits **50 a year for two years**. Before this machine the profit is **60**, the tax rate **25%**. In the first year it pays **2.5** of tax. In the report it says **10**. **Where are the missing 7.5?**`,
      like: R`**The friend who lets you pay later.** You go out to eat with a friend. In your own notebook you write down fairly: 10 each evening. But the friend is generous: "Give me 2.5 for now, we will settle up later." Your notebook says 10, the wallet has lost 2.5. The missing 7.5 have not been given to you. They stand in the notebook under **"I still owe him"**. In the later years you pay 15 while the notebook says 10, and the debt disappears.

Set how fast the tax office allows you to write off:

<viz faFriend>`,
      steps: R`### Step 1. Two books, both honest
| Year | 1 | 2 | 3 | 4 | 5 | Sum |
|---|---|---|---|---|---|---|
| Profit in the report | 40 | 40 | 40 | 40 | 40 | 200 |
| Tax on it (25%) | 10 | 10 | 10 | 10 | 10 | **50** |
| Profit for the tax office | 10 | 10 | 60 | 60 | 60 | 200 |
| Tax paid | 2.5 | 2.5 | 15 | 15 | 15 | **50** |

In total the same. The company has not saved tax but **postponed** it.

### Step 2. A debt grows and shrinks
%% The debt to the state
10-2.5=7.5 || After year 1: a **deferred tax liability** (DTL).
7.5+7.5=15 || After year 2 the maximum.
15-5=10,\ 5,\ 0 || From year 3 on more is paid than the report shows. After year 5 everything has been settled.
%%
An interest-free loan. The state gives it on purpose, so that companies buy machines.

<viz faTax>

### Step 3. The reverse
The company expects warranty costs of 40 and records them today. The tax office: "Come back when you have paid." So it pays 10 more now and 10 less later: a claim, a **deferred tax asset** (DTA). The best-known one arises from losses: a loss of 100 may be deducted from later profits. At 25%: a claim of 25. But only *if there are later profits*.

### Step 4. The question that sorts everything
> **Will the difference reverse?**

- *Yes* → **temporary** → deferred tax.
- *No*: a fine that is never deductible, tax-free interest → **permanent** → no deferred tax. It only changes the **effective tax rate** (tax in the report divided by profit before tax).

### Step 5. What to do with a DTL as an analyst?
| Situation | Will it ever be paid? | Treat as |
|---|---|---|
| the company grows and keeps buying machines | new postponements replace the old | equity |
| the business shrinks | the bill will come | debt |
| unclear | nobody knows | ignore |

The same line, three correct treatments.

### Step 6. And with a DTA?
It is worth as much as future profits are certain. If the management does not believe in them, it deducts something (**valuation allowance**). A company that writes off its whole DTA says: "we do not expect to earn anything." And if it suddenly releases the allowance, profit jumps, without any cash. This often happens in just the year in which a target had to be reached.

### Step 7. If the tax rate changes
The rate falls from 25 to 20%. A DTL of 15 becomes 12: a gain of 3. A DTA of 15 becomes 12 as well: a loss of 3. In 2017 US banks reported billions in losses *because of* a tax cut.`,
      map: R`| Among friends | Taxes | Our number |
|---|---|---|
| Your fair notebook | tax expense in the report | 10 a year |
| Money from your wallet | tax paid | 2.5, 2.5, 15, 15, 15 |
| "I still owe him" | deferred tax liability | 7.5, then 15, then 0 |
| "He still owes me an evening" | deferred tax asset | from losses or warranties |
| The parking ticket of that evening | permanent difference | never settled up |

**Will he ever ask for it?** If you go out every week and postpone something each time, the debt stays, although each single evening is settled. So with growing companies one treats it almost like own money. If the friendship ends, he asks for all of it.

> Where the picture stops being true: a friend does not change the price of the old dinners. If the state changes the tax rate, all deferred debts are recalculated at once.`,
      check: R`?? A company has only a fine of 20 that the tax office does not accept. Profit before tax 100, rate 25%. Effective rate?
- 25%
+ 30%
- 20%
= Tax on 120 = 30, on a profit of 100: 30%. No deferred tax, since nothing reverses.
??
?? DTL increases each year for ten years. The company is growing. What is the most sensible view?
+ It is practically never repaid: more like equity.
- It will be due next year in full.
= As long as investments grow, each repayment is replaced by a larger postponement.
??
?? Profit before tax 50, tax −30 (a gain), "release of a valuation allowance". What do you say about the profit of 80?
- Excellent year
+ 30 of it bring no money and cannot be repeated.
= Look at the profit before tax, and at the reason why it was released precisely now.
??`,
      traps: R`Tax in the report is what was paid :: It is what belongs to the profit of the year. What was paid stands in the cash flow statement.
A deferred tax liability is a debt to be paid soon :: Often never. It is not even a bill, only a difference between two books.
A low effective tax rate is a sign of clever management :: Perhaps only a one-off. Ask whether it can last.`,
      try: R`Machine 60, report: 3 years at 20; tax: 1 year with all 60. Rate 30%, profit before the machine 100 a year. (a) Tax paid and in the report in year 1? (b) DTL after each year?
++ Solution
1. Paid: $(100-60)\cdot30\%=12$. In the report: $80\cdot30\%=24$.
2. 12, then paid 30 against 24: 6, then 0.
++`,
      sum: R`1. Companies keep one set of books for shareholders and one for tax, and both are legal.
2. Differences that reverse later create deferred tax, permanent ones only change the effective rate.
3. A deferred tax liability is an interest-free postponement, a deferred tax asset a claim that needs future profits.
4. How an analyst treats a DTL depends on whether it will ever be paid.
5. Changes in the tax rate or the valuation allowance move profit without moving cash.`,
      viz: { faFriend: root => (() => { const T = v => { const n = Math.round(v.n), y = Math.round(v.y); let d = 0; for (let t = 1; t <= y; t++) d += 10 - .25 * (60 - (t <= n ? 100 / n : 0)); const paid = .25 * (60 - (y <= n ? 100 / n : 0)); return [paid, d]; }; Z.bars(root, { title: 'Notebook, wallet and debt', note: 'Machine for 100, five years. Profit before it 60 a year, tax 25%.', signed: true, max: 26, sliders: [['y', 'Year', 1, 5, 1, 1, f(0)], ['n', 'Tax office allows it within … years', 1, 5, 1, 2, f(0)]],
        rows: v => { const t = T(v); return [['Notebook: tax in the report', 10, '10.0', C.soft], ['Wallet: tax paid this year', t[0], f(1)(t[0]), C.water], ['"I still owe him": deferred tax', t[1], f(1)(t[1]), C.hot]]; },
        out: v => `<span>${T(v)[0] < 0 ? 'This year money even comes back.' : T(v)[1] < .01 ? 'Everything is settled.' : 'An interest-free loan from the state.'}</span>` }); })(), faTax: root => W(root, 'The debt to the tax office', 'Deferred tax liability at the end of each year', [
        ['Year 1', '10 in the report, 2.5 paid.', 'After year 1', '7.5', 50],
        ['Year 2', 'Once again. The maximum has been reached.', 'After year 2', '15', 100],
        ['Year 3', 'For tax the machine has been used up. Now 15 are paid, although the report shows 10.', 'After year 3', '10', 67],
        ['Year 4', 'And again 5 less.', 'After year 4', '5', 33],
        ['Year 5', 'Everything has been settled. What remains is the advantage of having paid later.', 'After year 5', '0', 0]]) }
    },
    quality: {
      before: R`- Why profit and cash differ: [the cash flow statement](@fsa:cashflow).`,
      ask: R`Two companies report a profit of **100**, with equal sales and assets of **500**. In the first **95** arrived as cash, in the second **20**. **Which one do you believe, and what would you look at next?** In the great accounting scandals this one comparison would have been enough to become suspicious years before.`,
      like: R`**The fisherman's stories.** Two fishermen both say, "I caught 100 kilos." One has 95 in his boat. The other has 20 in the boat and 80 "in the net that I have not hauled in yet". It may be true. But if he tells you the same thing next month and the month after, and the net is never hauled in, you know what is going on.

Accruals are the fish in the net. A few are normal. Move the boat's content:

<viz faFish>`,
      steps: R`### Step 1. Split the profit
%% Profit = cash + estimates
100-95=5 || First company: 5 are **accruals**, that is, estimated and not yet received.
100-20=80 || Second company: 80.
\frac{5}{500}=1\%,\qquad\frac{80}{500}=16\% || Relative to assets, so that companies of different sizes can be compared.
%%
Accruals are not forbidden. But they must turn into cash one day. If they pile up, profit has left reality behind. Studies over decades: companies with the highest accruals earn less in the following years, and their shares do worse.

### Step 2. The staircase
It hardly ever begins with fraud.
1. A cautious or an optimistic estimate. Both permitted.
2. The estimate is chosen so that the target is reached.
3. Business is arranged for the figures: a sale on 30 December with a right to return.
4. Invoices to customers who do not exist.

Those who have fallen down usually say: "I only wanted to bridge *one* bad quarter." But whoever brings forward sales from January has a hole in January, and needs an even larger one.

<viz faStair>

### Step 3. Why do people do this?
The **fraud triangle**: *pressure* (bonus, analysts' expectations, a loan condition), *opportunity* (weak controls, complicated structure), *rationalisation* ("everybody does it"). One corner alone is everyday life. All three: look twice.

### Step 4. Where to look
| Sign | What it may mean |
|---|---|
| receivables grow faster than sales | sold too early, or invented |
| stock grows faster than cost of sales | goods do not sell, or costs are parked there |
| depreciation falls relative to assets | lifetimes extended |
| margins rise, those of competitors fall | too good to be true |
| always exactly one cent above expectations | the target determines the result |
| auditor or finance director has left | they know more than you |
| "exceptional" costs every year | normal costs with a disguise |

No single one proves anything. **Three at the same time** are a reason to read the notes with a pencil.

### Step 5. Two things that are often confused
*Quality of the report*: does it describe honestly what happened? *Quality of the profit*: will it be repeated? An honest report can show a poor profit (from the sale of a building). The reverse is dangerous: a beautiful profit in a poor report.

### Step 6. Let formulas help
The **M-score** combines eight such signs into one number for the likelihood of manipulation, the **Z-score** five ratios for the danger of bankruptcy. They are like a smoke detector: often false alarms, but it would be foolish to do without one. Students at Cornell found Enron with the M-score in 1998, three years before the collapse.`,
      map: R`| At the harbour | Earnings quality | Our number |
|---|---|---|
| "I caught 100" | reported profit | 100 |
| Fish in the boat | cash from operations | 95 and 20 |
| Fish in the net | accruals | 5 and 80 |
| Compared with the size of the boat | relative to assets | 1% and 16% |

**The first lie is a loan.** Whoever counts a few of tomorrow's fish today must catch these *and* tomorrow's quota tomorrow. So tomorrow he borrows a little more. This staircase goes in only one direction, and at the top it is no wider than at the bottom.

> Where the picture stops being true: a fisherman must bring his catch ashore every evening. A company can explain for years why the net is still in the water.`,
      check: R`?? Sales +10%, receivables +40%. What do you ask?
- Whether new shops were opened
+ Whether customers got longer payment terms or goods were pushed into the trade at the end of the year
= Four times faster is hard to explain with normal business.
??
?? A company regularly makes provisions in good years that are far too high. Is this good quality?
- Yes, it is cautious.
+ No, it builds a hidden reserve from which bad years will be embellished later.
= Too conservative is also inaccurate. In both cases one does not see what really happened.
??
?? Accruals of 16% of assets in a company that doubles its sales every year. Verdict?
- Fraud
+ Possibly natural, as fast growth ties up money, but needs checking
= Growth explains a lot. The test: does the money come one or two years later?
??`,
      traps: R`A clean auditor's opinion means there is no fraud :: The auditor checks with samples and relies on documents that somebody shows them.
Whoever manipulates breaks the law :: Most of it happens within the rules, by choosing estimates.
A high cash flow proves honesty :: Cash flow can be embellished too, by selling receivables or paying later.`,
      try: R`Assets at the start 800, at the end 1,000. Profit 120. Cash from operations 30, for investment −20. (a) Accruals from the cash flow side (profit − operating − investment cash flow)? (b) Relative to average assets? (c) Last year it was 2%. What do you do?
++ Solution
1. $120-30-(-20)=110$.
2. $110/900=12\%$.
3. A leap. Look for the line that has risen: receivables, stock or "other assets", and read the note on it.
++`,
      sum: R`1. Profit consists of cash and estimates, and the estimated part deserves suspicion if it keeps growing.
2. Manipulation usually begins with small permitted steps and has to become larger each time.
3. Pressure, opportunity and rationalisation together are dangerous.
4. Compare receivables, stock and depreciation with sales, and margins with those of competitors.
5. A single sign proves nothing, but three at once are a reason to dig.`,
      viz: { faFish: root => Z.bars(root, { title: 'In the boat and in the net', note: 'Reported profit 100, assets 500.', signed: true, max: 110, sliders: [['c', 'Arrived as cash', -20, 110, 1, 20, f(0)]], buttons: [['First fisherman', (s, show, go) => go({ c: 95 })], ['Second fisherman', (s, show, go) => go({ c: 20 })]],
        rows: v => [['Reported', 100, '100', C.soft], ['In the boat: cash', v.c, f(0)(v.c), C.ok], ['In the net: accruals', 100 - v.c, f(0)(100 - v.c), C.bad]],
        out: v => { const a = (100 - v.c) / 5; return `<span>Accruals relative to assets: <b>${f(1)(a)}%</b>. ${a > 10 ? 'Ask to see the net.' : a > 4 ? 'Worth a look at the receivables and the stock.' : 'He may stay.'}</span>`; } }), faStair: root => G(root, 'Why one bad quarter is not enough', 'Schematic: sales brought forward from the next quarter', { x: [1, 8, 'Quarter'], y: [60, 200, 'Index'], zero: false }, [
        ['Real sales', () => 100, 'The truth', 'The business is stagnating at 100.'],
        ['Reported sales', t => 100 + 4.5 * (t - 1), 'What investors want to see', 'Growth of 4 to 5% per quarter.'],
        ['Borrowed from the future', t => 60 + 2.25 * (t - 1) * t, 'What must be brought forward', 'The bottom edge is zero. Each quarter the hole of the previous one is added. After two years more than a whole quarter is missing. Then it collapses.']]) }
    },
    ratios: {
      before: R`- Balance sheet and profit: [how the statements fit together](@fsa:process), [the balance sheet](@fsa:balance).`,
      ask: R`Within three years a retailer has raised its **return on equity from 15% to 20%**. The manager is celebrated. You find: the margin has stayed at 5%, sales per unit of assets have *fallen* from 2.0 to 1.6. **Then where does the improvement come from, and is it one?**`,
      like: R`**The doctor and the three pulse points.** The patient says, "I feel much better!" Pulse up, colour in his cheeks. The doctor looks more closely: heart weaker, lungs weaker, but he has drunk four cups of strong coffee. The total number looks better, the body is worse.

DuPont is this examination: one number, three causes. *Margin* and *turnover* are heart and lungs. *Leverage* is the coffee.

<viz faPulse>`,
      steps: R`### Step 1. Only three levers
How does a company turn its owners' money into profit?
%% DuPont
\frac{\text{profit}}{\text{equity}}=\frac{\text{profit}}{\text{sales}}\cdot\frac{\text{sales}}{\text{assets}}\cdot\frac{\text{assets}}{\text{equity}} || Sales and assets cancel out. So this is always true.
%%
**Margin** (how much of each unit of sales is left), **turnover** (how much is sold with the assets), **leverage** (how many assets stand on one unit of equity).

### Step 2. Insert
| | Margin | Turnover | Leverage | ROE |
|---|---|---|---|---|
| Three years ago | 5% | 2.0 | 1.5 | **15%** |
| Today | 5% | 1.6 | **2.5** | **20%** |

### Step 3. The diagnosis
Margin times turnover is what the *business* earns on its assets: 10% then, **8% now**. It has become worse. That the owners nevertheless get more is due only to more debt: of 100 of assets 33 used to be borrowed, now 60.
> Same result, different meaning. The number says "better", the decomposition says "**weaker and riskier**".

<viz faDup>

### Step 4. Neither is better: two ways to 15%
A jeweller: margin 20%, turnover 0.5, leverage 1.5. A discounter: margin 2%, turnover 5, leverage 1.5. Both 15%. So one does not ask "is a margin of 2% low?" but "low *for whom*?". A jeweller with 10% margin has a problem at the core, and so does a discounter with a turnover of 3.

### Step 5. Four families of ratios
| Family | Question | Example |
|---|---|---|
| **Activity** | how quickly does money go round? | days until customers pay: $365\cdot\frac{\text{receivables}}{\text{sales}}$ |
| **Liquidity** | can it pay next month? | current assets / short-term debts |
| **Solvency** | can it bear its debts for years? | operating profit / interest |
| **Profitability** | is it worth it? | margin, ROA, ROE |

### Step 6. How fast can it grow by itself?
It earns 20% and pays out 40%, so 60% remain in the company.
%% Sustainable growth
0.60\cdot20\%=12\% || Faster only with new shares or a higher share of debt.
%%

### Step 7. Three traps
- The balance sheet shows *one day*. A toy manufacturer looks different in October from January.
- Compare a flow (profit of the year) with the *average* balance of the year.
- After large buybacks equity can be tiny or negative. Then ROE is meaningless. Use the return on all invested capital.`,
      map: R`| At the doctor's | DuPont | Then and now |
|---|---|---|
| Heart | margin | 5% and 5% |
| Lungs | turnover | 2.0 and 1.6 |
| Coffee | leverage | 1.5 and 2.5 |
| The body without coffee | return on assets | 10% and 8% |
| How the patient feels | return on equity | 15% and 20% |

**Jeweller and greengrocer.** The jeweller sells one ring a week and earns a lot on it. The greengrocer earns a cent on each apple, but he sells out *five times a week*. Both live equally well. So "a margin of 2%" is no more bad news than "the greengrocer earns only a cent on an apple".

> Where the picture stops being true: a doctor knows normal values for every human being. For companies they differ from industry to industry, so always compare with neighbours.`,
      check: R`?? A supermarket has a current ratio of 0.8. Alarming?
- Yes, below 1
+ No, customers pay immediately and suppliers after 60 days
= Compare with other supermarkets. For a machine builder 0.8 would be alarming.
??
?? Margin falls from 8 to 6%, turnover rises from 1.0 to 1.5, leverage stays at 2. ROE?
+ Rises from 16 to 18%
- Falls from 16 to 12%
- Stays the same
= The company sells more cheaply but faster. Whether this was the plan can be read in the strategy.
??
?? Operating profit 60, interest 40. What do you say?
- Good: it covers the interest
+ Thin: if profit falls by a third, there is nothing left for anybody else
= Interest cover of 1.5. A normal recession is enough.
??`,
      traps: R`More ratios give a better picture :: Without a question forty ratios are forty numbers.
A higher ROE is always good :: It can come from more debt or from less equity after a loss.
The industry average is the right goal :: The average includes the weak ones, and different accounting methods.`,
      try: R`Sales 800, profit 40, assets 500, equity 200. (a) The three levers? (b) ROE? (c) The company repays 100 of debt with new equity of 100. ROE with the same profit?
++ Solution
1. Margin 5%, turnover 1.6, leverage 2.5.
2. 20%.
3. Equity 300: 13.3%. (In truth a little more, since interest is saved.) The business is unchanged, only safer.
++`,
      sum: R`1. A ratio answers a question, so first ask the question.
2. Return on equity is margin times turnover times leverage.
3. Only the first two show the strength of the business, the third shows the risk of the owners.
4. Compare with the past, with similar companies, and with common sense.
5. Beware of single days, of mixing flows and balances, and of tiny equity.`,
      viz: { faPulse: root => Z.bars(root, { title: 'Heart, lungs and coffee', note: 'Return on equity = margin × turnover × leverage.', max: 40, sliders: [['m', 'Margin', 1, 20, .5, 5, v => f(1)(v) + '%'], ['t', 'Turnover', .3, 5, .1, 1.6, f(1)], ['l', 'Leverage', 1, 5, .1, 2.5, f(1)]], buttons: [['Three years ago', (s, show, go) => go({ m: 5, t: 2, l: 1.5 })], ['Today', (s, show, go) => go({ m: 5, t: 1.6, l: 2.5 })]],
        rows: v => [['The body: return on assets', v.m * v.t, f(1)(v.m * v.t) + '%', C.ok], ['With coffee: return on equity', v.m * v.t * v.l, f(1)(v.m * v.t * v.l) + '%', C.hot]],
        out: v => `<span>Of 100 of assets <b>${f(0)(100 * (1 - 1 / v.l))}</b> are borrowed. ${v.l > 3 ? 'With so much coffee a small fright is enough.' : ''}</span>` }), faDup: root => W(root, 'Three years in three levers', 'The retailer', [
        ['Then: the business', '5% margin times 2.0.', 'Return on assets then', '10%', 50],
        ['Then: the owners', 'Times 1.5.', 'Return on equity then', '15%', 75],
        ['Today: the business', '5% times 1.6. Shelves that turn over more slowly.', 'Return on assets today', '8%', 40],
        ['Today: the owners', 'Times 2.5. The debt covers up the weakness.', 'Return on equity today', '20%', 100],
        ['Today with the old debt', 'This would be the honest comparison.', 'With leverage of 1.5', '12%', 60]]) }
    },
    model: {
      before: R`- Free cash flow: [free cash flow valuation](@equity:fcf).
- Margin and turnover: [ratio analysis](@fsa:ratios).`,
      ask: R`A company has sales of **1,000**, variable costs of **50%** of sales and fixed costs of **350**. You expect **10% more sales**. A beginner writes: "Then profit rises by 10% too, and free cash flow as well." **Both are wrong. In which direction?**`,
      like: R`**A wedding with 10% more guests.** The bride asks, "Ten percent more guests, so ten percent more expensive?" No. The band and the hall cost the same whether 100 or 110 come. Only the food grows. If the guests *pay* for their meal, the surplus therefore rises by much more than 10%. But then come things one forgot: more chairs have to be bought beforehand and more food put into the fridge. **More profit, and yet less money in the till than one thought.**

<viz faWed>`,
      steps: R`### Step 1. Sales first
Everything else depends on it. Take two ways and compare.
- *From above*: the market is 10,000 and grows by 4%; the company's share rises from 10.0 to 10.6%: $10{,}400\cdot10.6\%=1{,}102$.
- *From below*: 50 shops with 20 each, plus 5 new ones: $55\cdot20=1{,}100$.

Both say 1,100. If the second had resulted in a market share of 60%, somebody would be dreaming.

### Step 2. Which costs move along?
%% Profit
1{,}000-500-350=150 || Operating profit today.
1{,}100-550-350=200 || Next year. The rent does not rise just because more is sold.
\frac{200}{150}-1=+33\% || Not +10%.
%%
This is **operating leverage**. With −10% sales it would be 100: −33%.

### Step 3. Growth eats money
More sales mean more unpaid bills, more stock, more machines.
%% What the growth costs
100\cdot15\%=15 || Additional working capital: 15 per 100 of sales.
40+40=80 || Machines: 40 to replace worn-out ones (= depreciation), 40 for the growth.
%%

### Step 4. The free cash flow
%% Next year
200\cdot0.75=150 || After tax of 25%.
150+40-80-15=95 || Plus depreciation, minus investment and working capital.
%%
The beginner without investment and working capital: 150 + 40 − 40 = **150**. That is 58% too much, every year. **Free growth is the most common error in models.**

<viz faMod>

### Step 5. How far into the future?
As long as you have an *idea*: usually five to ten years, until everything is normal. After that a simple formula, without miracles: growth no higher than the economy, margin no higher than competition permits, and *investment that matches the growth*.

### Step 6. Your head works against you
| What we do | Antidote |
|---|---|
| continue the last three years | look at **base rates**: how many firms of this size have grown by more than 20% for ten years? About one in fifty |
| are too certain | three scenarios with probabilities |
| take the company's forecast as an anchor | write down your own first |
| look for confirmation | note beforehand what would change your mind |

### Step 7. Does the model hold together?
Three checks: Does the balance sheet balance? Does the cash at the end agree with the cash flow statement? And do the implied figures make sense (market share, margin, return on capital in year 10)? A return on capital of 60% in year 10 means that you do not believe in competition.`,
      map: R`| At the wedding | Financial model | Our number |
|---|---|---|
| Hall and band | fixed costs | 350 |
| Food per guest | variable costs | 50% of sales |
| 10% more guests | sales growth | 1,100 |
| Surplus | operating profit | 150 → 200, +33% |
| More chairs, fuller fridge | investment and working capital | 40 + 15 |

**The weather forecaster and the calendar.** For tomorrow one looks at the clouds. For a day in ten years one looks at the *calendar*: in July it is about 25 degrees. In the same way, a model needs ideas for five years and after that only the calendar: average growth, average margin.

> Where the picture stops being true: a hall can be cancelled in time. Real fixed costs often only turn out to be fixed when business is poor.`,
      check: R`?? A steelworks and a consultancy both lose 10% of sales. Whose profit falls more?
+ The steelworks'
- The consultancy's
- Both the same
= High fixed costs. A consultancy can reduce staff and travel more quickly.
??
?? Your model shows growth of 15% a year with constant fixed assets for ten years. What is wrong?
- Nothing, efficiency
+ Sales per machine would have to quadruple.
= 1.15 to the power of ten is 4. Check implied figures.
??
?? Terminal value with growth of 6% for ever. Verdict?
- Fine for a good company
+ Impossible: at some point it would be larger than the economy.
= 2 to 3% nominal, roughly the growth of the economy, is the upper limit.
??`,
      traps: R`A detailed model is a precise model :: Two hundred lines with invented numbers are not better than ten.
The model gives the value :: It shows what must be true for a value. The conviction must come from elsewhere.
The base case is the most likely one :: It is often the management's wish. Reality has more ways of being worse.`,
      try: R`Sales 500, variable costs 60%, fixed 120, tax 30%, depreciation 20. Next year +20%; working capital 10% of additional sales; investment 45. (a) Operating profit today and then? (b) Free cash flow?
++ Solution
1. $500-300-120=80$. Then $600-360-120=120$ (+50%).
2. $84+20-45-10=49$.
++`,
      sum: R`1. A model forces you to say what would have to be true for a price to be right.
2. Start with sales, once from the market and once from the single shop.
3. Fixed costs make profit move more strongly than sales.
4. Growth needs working capital and machines, and forgetting them creates free growth.
5. Use base rates, scenarios and plausibility checks against your own optimism.`,
      viz: { faWed: root => (() => { const M = v => { const s = 1000 * (1 + v.g / 100), e = s * (1 - v.v / 100) - (850 - 10 * v.v); return [e, e * .75 + 40 - 40 - .4 * (s - 1000) - .15 * (s - 1000)]; }; Z.bars(root, { title: 'Guests, surplus, till', note: 'Sales 1,000, operating profit 150. With other cost shares the fixed costs are chosen so that the 150 stay.', signed: true, max: 300, sliders: [['g', 'More sales', -20, 30, 1, 10, v => sg(0)(v) + '%'], ['v', 'Share of costs that grows with sales', 10, 85, 5, 50, v => f(0)(v) + '%']],
        rows: v => { const m = M(v); return [['Today’s operating profit', 150, '150', C.soft], ['Next year’s operating profit', m[0], f(0)(m[0]), C.ok], ['Free cash flow', m[1], f(0)(m[1]), C.water]]; },
        out: v => { const m = M(v); return `<span>Sales <b>${sg(0)(v.g)}%</b>, profit <b>${sg(0)(100 * (m[0] / 150 - 1))}%</b>. Growth ate <b>${f(0)(.55 * 10 * v.g)}</b> of cash for machines, stock and unpaid bills.</span>`; } }); })(), faMod: root => W(root, 'From more sales to less money', 'Next year’s free cash flow', [
        ['Operating profit', '10% more sales, 33% more profit.', 'Operating profit', '200', 100],
        ['Tax', 'A quarter goes.', 'After tax', '150', 75],
        ['Worn-out machines', 'Depreciation of 40 comes back, and 40 replace what is worn out.', 'Without growth investment', '150', 75],
        ['Machines for the growth', 'Without them the additional sales are impossible.', '− 40', '110', 55],
        ['Stock and unpaid bills', 'And 15 are tied up in the business.', '− 15 = free cash flow', '95', 47]]) }
    },
    intercorp: {
      before: R`- Assets, debts, equity: [the balance sheet](@fsa:balance).`,
      ask: R`A group has its own sales of **1,000**, a profit of **100** and debts of **300**. It holds **49%** of a subsidiary with sales of **500**, a profit of **50** and debts of **500**. The report shows debts of **300**. Then it buys **2% more**. Now it says: debts **800**. **What has changed?** In the business: practically nothing.`,
      like: R`**How much of the neighbour's house do you put into your photo album?** With 3% you are a *guest*: you paste in the price of your ticket. With 49% you are a *flatmate*: one line, "my part of the house, 147". With 51% you hold the *keys*, and then the whole house comes into the album, every wall and every mortgage. Below there is a small note: "49% belongs to somebody else."

From 49 to 51 only two bricks have changed hands. The album looks like that of a different family:

<viz faAlbum>`,
      steps: R`### Step 1. How much do you have to say?
| Holding | Role | In the books |
|---|---|---|
| 3% | **spectator** | market value; income = dividend |
| 20–50% | **co-pilot**: significant influence | one line: **equity method** |
| over 50% | **pilot**: control | everything is added up: **consolidation** |

The percentages are only rules of thumb. What counts is real power.

### Step 2. The co-pilot: 49%
The dividend would be a poor measure, for one could influence it oneself. So one records one's *share of the profit*, paid out or not.
%% One line
100+0.49\cdot50=124.5 || Profit of the group.
0.49\cdot300=147 || Value of the holding: its share of the subsidiary's equity of 300. It grows with profits and falls with dividends received.
%%
Sales: 1,000. Debts: 300. *The 500 of debt of the subsidiary appear nowhere.*

### Step 3. The pilot: 51%
Whoever controls, controls everything. So **100%** is added up, not 51%.
| | 49% | 51% |
|---|---|---|
| Sales | 1,000 | **1,500** |
| Debts | 300 | **800** |
| Profit for the group's owners | 124.5 | 125.5 |
| Belongs to others (**non-controlling interest**) | – | 24.5 of the profit |
| Margin (profit of all / sales) | 12.5% | **10%** |

> Profit is almost the same, everything else looks different. Therefore look for large holdings *just below 50%*: what is hiding behind them?

<viz faHold>

### Step 4. Buying a company
On the day of the purchase all identifiable things are valued at *today's* price, including those that were not in the seller's books (customer list, brand). What is paid beyond this is goodwill.
%% Example
500 || Purchase price.
300+80+40=420 || Equity in the books, plus machines undervalued by 80, plus a brand of 40.
500-420=80 || **Goodwill**.
%%
Afterwards depreciation is higher (on the higher values), so the profits of the acquired company look lower than before.

### Step 5. Growth, real or bought?
The group reports: "sales +50%". Of this 0% is organic. Always separate what was *bought* from what has *grown*. Many "growth companies" have only been buying.

### Step 6. Companies that nobody controls on paper
A company with a tiny equity, founded for a single purpose, for example to buy receivables. Nobody holds more than 50%. But if somebody bears its losses and pulls the strings, they must consolidate it (**variable interest entity**). This rule exists because of Enron, which had hidden its debts in hundreds of such firms.

### Step 7. For the analyst
Put everything on the same basis: either add the 49% holding proportionally (49% of sales and debts) for both companies being compared, or for neither. And note: the profit from a co-pilot's holding is not cash. Only the dividend is.`,
      map: R`| In the album | Holdings | Our number |
|---|---|---|
| Guest | market value | 3% |
| Flatmate, one line | equity method | 124.5 of profit, value 147 |
| Keys: the whole house | consolidation | sales 1,500, debts 800 |
| "Part of it belongs to Aunt Rosa" | non-controlling interest | 24.5 of the profit |

**Paid for the view.** You buy a flat for 500. Walls, floor and kitchen together are worth 420. The other 80 you paid because you like the area and hope for good neighbours. This is goodwill. It cannot be sold on its own, and if a motorway is built, it is gone.

> Where the picture stops being true: keys are visible. Real control can also exist with 40% if the rest is scattered among a thousand owners.`,
      check: R`?? You hold 30%. The company earns 100 and pays a dividend of 40. How does your line change?
- +12
+ +18
- +30
= +30 (share of profit) − 12 (dividend received).
??
?? In consolidation 100% of the profits are added, although you hold 70%. Where do the 30% go?
- They are left out
+ To non-controlling interests, shown separately
= The first line shows what you control, the last what belongs to you.
??
?? A company switches from 51% to 49%. What happens to its debt ratio?
+ It improves visibly, although nothing has been repaid
- Nothing
- It gets worse
= The debts of the subsidiary disappear from view. This is the reason for asking.
??`,
      traps: R`At 51% one adds 51% of sales :: 100%, because one controls 100%. The other 49% of equity and profit are shown separately.
Profit from associated companies is money :: Only the dividend arrives.
Goodwill is the difference between price and book value :: First all identifiable things are revalued. Only the rest is goodwill.`,
      try: R`Parent: sales 400, profit 40. Subsidiary: sales 200, profit 30, holding 40%. (a) Profit and sales with the equity method? (b) If it were 60%: sales, profit of the owners, minority?
++ Solution
1. Profit $40+12=52$, sales 400.
2. Sales 600, owners $40+18=58$, minority 12.
++`,
      sum: R`1. How a holding is shown depends on influence: spectator, co-pilot or pilot.
2. The equity method shows one line that moves with the share of profit and the dividends.
3. With control everything is added up at 100%, and the share of others is shown separately.
4. The same facts give different sales, debts and margins just above and just below 50%.
5. Separate bought growth from real growth, and profit shares from cash.`,
      viz: { faAlbum: root => Z.bars(root, { title: 'What is pasted into the album?', note: 'Group: sales 1,000, debts 300, profit 100. Subsidiary: 500, 500, 50.', max: 1550, sliders: [['h', 'Your holding', 1, 100, 1, 49, v => f(0)(v) + '%']], buttons: [['49%', (s, show, go) => go({ h: 49 }, 300)], ['51%', (s, show, go) => go({ h: 51 }, 300)]],
        rows: v => { const c = v.h > 50; return [['Sales', c ? 1500 : 1000, c ? '1500' : '1000', C.water], ['Debts', c ? 800 : 300, c ? '800' : '300', C.bad], ['Profit for you, ×10', 10 * (100 + (v.h < 20 ? 0 : v.h / 100 * 50)), f(1)(100 + (v.h < 20 ? 0 : v.h / 100 * 50)), C.ok]]; },
        out: v => `<span>${v.h < 20 ? '<b>Guest:</b> market value, and dividends when they come.' : v.h <= 50 ? '<b>Flatmate:</b> one line, equity method. The 500 of debt appear nowhere.' : `<b>Keys:</b> everything is added up, and ${f(0)(100 - v.h)}% belongs to others.`}</span>` }), faHold: root => W(root, 'Two per cent more', 'What the report shows', [
        ['At 49%', 'The holding is a single line.', 'Debts shown', '300', 37],
        ['At 51%', 'All debts of the subsidiary are now visible.', 'Debts shown', '800', 100],
        ['And the profit at 49%', 'Share of the subsidiary: 24.5.', 'Profit for the owners', '124.5', 99],
        ['Profit at 51%', 'Hardly any difference. The rule changes the picture, not the business.', 'Profit for the owners', '125.5', 100]]) }
    },
    pensions: {
      before: R`- A long-term debt is the present value of its payments: [leases and bonds](@fsa:leases).
- Duration: [interest rate risk](@bonds:duration).`,
      ask: R`A company promises its employees a pension. The obligation is **1,000** today, and **900** have been put aside. During the year nobody makes a mistake, contributions are paid, and the investments earn a good **8%**. Then the interest rate falls by **one point**, and suddenly **214** are missing instead of 58. **What kind of debt is this?**`,
      like: R`**The promise to the grandchild.** Grandfather has promised: "On your eighteenth birthday you will get a car." He has a savings tin with 900, and today the car would cost 1,000. During the year he puts money in, the tin earns interest, and he also becomes one year older, so the birthday comes closer. All good. Then he reads: **interest rates have fallen.** The tin will earn less until then. So today he would need *much* more in it for the same car, although nobody has changed the car.

The further away the birthday, the stronger this lever. Move the interest rate:

<viz faTin>`,
      steps: R`### Step 1. Who bears the risk?
| | Defined **contribution** | Defined **benefit** |
|---|---|---|
| Promise | "we pay 5% of your salary into your account" | "you will get 60% of your last salary until you die" |
| Risk of poor returns and long life | the employee | **the company** |
| In the books | one line: the contribution | everything that follows |

### Step 2. The obligation over the year
%% What is owed
1{,}000 || Present value of all pensions earned so far.
+40 || **Service cost**: everyone has worked one more year.
+50 || **Interest cost**: 5% of 1,000. Everything has come one year nearer.
-50 || Paid to pensioners.
=1{,}040 || At the end of the year.
%%

### Step 3. The money put aside
%% The fund
900+72+60-50=982 || Return of 8%, contributions of 60, pensions paid of 50.
982-1{,}040=-58 || **Funded status**: 58 are missing. This stands in the balance sheet as a debt.
%%

### Step 4. Now the interest rate falls by one point
The pensions will be paid over decades, with an average waiting time (duration) of about 15 years. So
%% One point less
1{,}040\cdot15\%=156 || The obligation rises by about this much. Nobody has worked one hour more.
58+156=214 || The gap has almost quadrupled.
%%
If the fund had held long bonds, it would have risen as well. This is the idea of [liability-driven investing](@port:fimanage).

<viz faPen>

### Step 5. What of this stands in the profit?
If everything went into the profit, it would jump about meaninglessly. So:
- into the **profit**: service cost and interest,
- past the profit into equity (**OCI**): changes in estimates and surprises in the return.

One difference has consequences: under IFRS the return in the profit is calculated with the *discount rate* (5% of 900 = 45), under US GAAP with an *expected return* chosen by the management. If it "expects" 7.5%, that is 67.5. **22.5 of additional profit from optimism alone.**

### Step 6. Three screws
| Assumption | Turned like this, the debt looks smaller |
|---|---|
| Discount rate | higher |
| Growth of salaries | lower |
| Life expectancy | shorter |

Compare them with those of competitors. Somebody whose employees die earlier than everyone else's has either a sad or a creative explanation.

### Step 7. What does the analyst do?
Add the 58 (or 214) to the debts. Count only the service cost as an operating expense: interest and return belong to financing. And look at the *contributions*: that is the money that really flows.

**Shares as salary** follow the same spirit: options for employees are a cost, even if no money flows. The owners pay with a part of their company.`,
      map: R`| Grandfather | Pension fund | Our number |
|---|---|---|
| Price of the car in today's money | present value of the obligation | 1,040 |
| Another year of promises | service cost | +40 |
| The birthday comes nearer | interest cost | +50 |
| Savings tin | plan assets | 982 |
| What is missing | funded status | −58, later −214 |

**Who is worried?** If grandfather had said, "I will give you 5 a month, make something of it," the grandchild would have the worries (*defined contribution*). He said, "You will get a car." So *he* lies awake (*defined benefit*).

> Where the picture stops being true: a birthday has a date. How long pensioners live nobody knows, and each additional year of life is another car.`,
      check: R`?? A company changes its assumption about salary growth from 3 to 2%. What happens today?
+ The obligation falls, and equity rises.
- Salaries fall.
- Nothing.
= Only an estimate has changed. Ask why it was changed just now.
??
?? Which pension plan makes a company more sensitive to interest rates?
- Defined contribution
+ Defined benefit, financed with shares
= The obligation behaves like a long bond, the fund does not. The gap is a hidden bet on rates.
??
?? US company: expected return 8%, actual 2%. Profit is based on …
+ 8%
- 2%
= The difference disappears in OCI and is spread over many years. Profit looks calm, equity does not.
??`,
      traps: R`The pension fund is separate, so it does not concern shareholders :: The gap has to be filled by the company. Several large car makers were ruined by it.
A good year for shares solves the problem :: If rates fall at the same time, the obligation may rise faster.
Share options for employees cost nothing :: They cost the shareholders a part of every future gain.`,
      try: R`Obligation 500, service cost 15, rate 4%, pensions paid 25. Fund 480, return 5%, contributions 20. (a) Obligation at the end? (b) Fund? (c) Status? (d) Duration 12, the rate falls by half a point. New status?
++ Solution
1. $500+15+20-25=510$.
2. $480+24+20-25=499$.
3. −11.
4. $510\cdot6\%=30.6$ more: about −42.
++`,
      sum: R`1. In a defined benefit plan the company owes decades of pensions and bears all the risks.
2. The obligation grows with work and time and falls with payments.
3. A fall in interest rates raises it by its duration, without anybody doing anything.
4. The profit only shows the calm part, and surprises go past it into equity.
5. An analyst treats the gap as debt and compares the assumptions with those of others.`,
      viz: { faTin: root => Z.scale(root, { title: 'Promise against savings tin', note: 'Obligation 1,040, tin 982. The obligation has a duration of about 15 years.', names: ['Promised', 'In the tin'], sens: 420, eps: 6, sliders: [['d', 'Interest rate changes by', -2, 2, .1, 0, v => sg(1)(v) + ' points'], ['h', 'Duration of the investments', 0, 18, 1, 0, v => f(0)(v) + ' years']],
        left: v => [['pensions', 1040 * (1 - .15 * v.d), C.bad]], right: v => [['fund', 982 * (1 - v.h / 100 * v.d), C.ok]],
        out: v => { const g = 982 * (1 - v.h / 100 * v.d) - 1040 * (1 - .15 * v.d); return `<span>${g < 0 ? 'Missing' : 'Surplus'}: <b>${f(0)(Math.abs(g))}</b>. ${v.h > 13 ? 'The tin moves along with the promise: this is liability-driven investing.' : v.d < -.4 ? 'Nobody has done anything wrong, and yet the gap has grown.' : ''}</span>`; } }), faPen: root => G(root, 'The gap and the interest rate', 'Obligation of 1,040 with a duration of 15, at 5%', { x: [3, 7, 'Interest rate, %'], y: [700, 1500, 'Amount'], zero: false, vline: 5 }, [
        ['Obligation', r => 1040 * Math.exp(-.15 * (r - 5)), 'What is owed', 'It behaves like a very long bond.'],
        ['Fund in shares', () => 982, 'What is there', 'Shares do not react to rates in a predictable way (drawn as unchanged). At 4% the gap is 200, at 6% there is a surplus.'],
        ['Fund in long bonds', r => 982 * Math.exp(-.15 * (r - 5)), 'The protected fund', 'It moves along. The gap of 58 stays about the same whatever rates do.']]) }
    },
    multinat: {
      before: R`- Exchange rate: how many units of one currency one unit of the other costs.
- Assets and debts: [the balance sheet](@fsa:balance).`,
      ask: R`A European group has a factory in Mexico: cash and receivables **100**, machines and stock **400**, debts **350** (million pesos). The peso falls from **0.10 to 0.08** euros. Report 1 says: **"loss of 3 million euros"**. Report 2, on the same factory, says: **"gain of 5 million"**. **How can the same event have two signs?**`,
      like: R`**Two ways to look at the holiday flat.** You own a flat in Mexico with a peso mortgage. The peso falls. *First view*: "My flat in Mexico is a small world of its own. It is worth 500 in pesos, of which 350 are owed. What is left is now worth less in euros." **Loss.** *Second view*: "I paid for the flat in euros back then, and it is as good as before. But the mortgage in pesos has become ridiculously small." **Gain.**

Nobody has miscalculated. They only disagree about **which part is touched by the exchange rate**: everything, or only money and debts.

<viz faMex>`,
      steps: R`### Step 1. Is the factory a person of its own?
**Independent**: it buys, sells, thinks in pesos. Then the parent owns a *whole foreign company*.
**Extended arm**: it assembles parts for the parent and really thinks in euros. Then the books should look *as if the parent had done everything itself*.
The question is called: what is its **functional currency**?

### Step 2. Independent: everything at today's rate
%% Current rate method
500\cdot0.10-350\cdot0.10=15 || Before: assets minus debts, in millions of euros.
500\cdot0.08-350\cdot0.08=12 || After.
12-15=-3 || Loss. It affects *everything the parent owns net* (150 million pesos).
%%
This loss does **not** go into the profit but is parked in equity (**CTA**), since the parent is not selling the factory.

### Step 3. Extended arm: only money at today's rate
The machines were bought with euros, at the time at 0.10. Their price in euros does not change because of today's rate.
%% Temporal method
100\cdot0.08+400\cdot0.10=48 || Cash at today's rate, machines at the rate of the day of purchase.
48-350\cdot0.08=20 || Debts at today's rate: they have become smaller in euros.
20-15=+5 || Gain. It affects only *money minus debts*: 100 − 350 = −250.
%%
Whoever has more debts than money in a falling currency wins. This gain goes into the **profit**.

> Two methods, two exposures: **net assets** in the first (usually positive), **net monetary assets** in the second (usually negative). Hence the opposite signs.

<viz faFx>

### Step 4. Three effects that are always confused
| Effect | Example | Does money flow? |
|---|---|---|
| **Transaction** | an invoice of 1 million dollars, due in three months | yes |
| **Translation** | converting the books, as above | no |
| **Economic** | the Mexican competitor suddenly sells more cheaply in Europe | not visible in any book, often the largest |

### Step 5. Real growth?
The factory sold 1,000 pesos last year, 1,120 this year: +12%. The average rate went from 0.100 to 0.092.
%% Constant currency
\frac{1{,}120\cdot0.092}{1{,}000\cdot0.100}-1=+3\% || Growth in the group report.
+12\% || Growth in constant currency.
+7\% || Mexican inflation, say. So in reality perhaps 5% more goods.
%%
Always ask for the figures in constant currency, and in countries with high inflation also subtract that.

### Step 6. When money melts
If prices double in three years (**hyperinflation**), amounts from different months are no longer comparable. IFRS: first adjust everything to today's purchasing power, then convert. US GAAP: treat it as an extended arm (temporal method).

### Step 7. What happens to ratios?
With the current rate method all balance sheet items are multiplied by the same number: ratios such as current assets to debts stay as they were in pesos. With the temporal method they are distorted, as old and new rates are mixed.`,
      map: R`| The flat | Currency translation | Our number |
|---|---|---|
| A small world of its own | current rate method | exposure 150, −3 |
| My extended arm | temporal method | exposure −250, +5 |
| Which language do the walls speak? | functional currency | pesos or euros |
| Entered in the back of the notebook | CTA in equity | not in the profit |

**The thermometer in Fahrenheit.** If you convert the temperature, it does not get warmer. Translation changes the numbers of the report, not the factory. It is different with a real bill in dollars that is due in three months: there money flows, and this really hurts.

> Where the picture stops being true: you know how you think of your holiday flat. For a group the choice of the functional currency is a judgement, and it happens to decide on which side the gain appears.`,
      check: R`?? The foreign currency *rises*. The subsidiary is independent and has positive net assets. The parent's equity …
+ rises
- falls
- stays the same
= Whatever is owned net is worth more in the home currency.
??
?? An extended arm has cash of 50 and debts of 200, the foreign currency rises. Profit of the group?
- Rises
+ Falls
= Net −150 in a rising currency: the debts become dearer.
??
?? Which of these is a real loss of money?
- Translation loss in equity
+ Receivable of 1 million dollars when the dollar falls before payment
= That is a transaction effect. Fewer euros arrive.
??`,
      traps: R`The group may choose the method :: The facts decide (in which currency are prices set and costs paid?). But there is room for judgement.
A translation gain is a good result :: No money flows, and the next year can reverse it.
Growth in the report is growth of the business :: It contains exchange rates and inflation.`,
      try: R`Subsidiary: cash 40, machines 160, debts 120. The rate rises from 0.50 to 0.55. (a) Result under the current rate method? (b) Under the temporal method (machines at 0.50)?
++ Solution
1. Net 80: $80\cdot0.05=+4$.
2. Money minus debts: −80. $-80\cdot0.05=-4$.
3. The same event, opposite signs.
++`,
      sum: R`1. The decisive question is whether a foreign subsidiary is independent or an extended arm of the parent.
2. Independent: everything is converted at today's rate, and the difference goes into equity.
3. Extended arm: money at today's rate, machines at the old one, and the difference goes into the profit.
4. The exposures are net assets in one case and net monetary assets in the other, so the signs often differ.
5. Judge growth in constant currency, and separate transaction, translation and economic effects.`,
      viz: { faMex: root => Z.bars(root, { title: 'The same peso, two reports', note: 'Million pesos: cash and receivables 100, machines and stock 400. Rate before: 0.10 euros.', signed: true, max: 16, sliders: [['e', 'Rate now', .06, .14, .005, .08, f(3)], ['d', 'Debts in pesos', 0, 500, 10, 350, f(0)]],
        rows: v => { const x = v.e - .1, a = (500 - v.d) * x, b = (100 - v.d) * x; return [['A world of its own: everything', a, sg(1)(a) + ' m', a < 0 ? C.bad : C.ok], ['Extended arm: only money and debts', b, sg(1)(b) + ' m', b < 0 ? C.bad : C.ok]]; },
        out: v => `<span>Touched by the rate: <b>${f(0)(500 - v.d)}</b> in the first view, <b>${sg(0)(100 - v.d)}</b> in the second. ${v.d > 100 && v.d < 500 ? 'Opposite signs, so opposite results.' : 'Same sign: now both reports agree on the direction.'}</span>` }), faFx: root => G(root, 'One factory, two methods', 'Effect on the group, in millions of euros', { x: [.05, .15, 'Euros per peso after the change (0.10 before)'], y: [-14, 14, 'Gain or loss'], fx: v => v.toFixed(2), vline: .1 }, [
        ['Independent', r => 150 * (r - .1), 'Current rate method', 'Net assets of +150: a rising line. A falling peso causes a loss, in equity.'],
        ['Extended arm', r => -250 * (r - .1), 'Temporal method', 'Net monetary assets of −250: a falling line. A falling peso brings a gain, in the profit.']]) }
    },
    banks: {
      before: R`- Leverage and return on equity: [ratio analysis](@fsa:ratios).`,
      ask: R`A bank has assets of **1,000** and equity of **80**. It earns **8.2**: a respectable 10% on equity. In the notes you find that **2% of the loans** are probably lost, and nothing has been booked. **How bad is this?** With a shoe factory it would be a detail. Here it costs more than an entire year's profit.`,
      like: R`**A tightrope walker with an umbrella.** A shoemaker walks on a pavement: if he stumbles, he scrapes his knee. A bank walks on a rope: 92 of 100 steps are made with *other people's* money. Its umbrella for balance is the equity, 8 of 100. A gust of 2% is a breeze for the shoemaker. On the rope it takes away almost a fifth of the umbrella.

That is why with a bank everybody stares at one thing: **how many loans will fail, and has this been admitted?**

<viz faRope>`,
      steps: R`### Step 1. Money is the raw material
A factory borrows money *in order to* buy leather. A bank borrows money in order to lend *money*. So debts are not its financing but its merchandise. The usual ratios fail: a leverage of 12 would be suicide for the factory, for the bank it is normal.

### Step 2. How a bank earns money
%% One year
700\cdot5\%+300\cdot2\%=41 || Interest on loans and on safe papers.
920\cdot1.5\%=13.8 || Interest for the depositors.
41-13.8=27.2 || **Net interest income**. Relative to 1,000: a margin of 2.7%.
27.2-15-4=8.2 || Minus costs of 15 and expected loan losses of 4. (No tax, for simplicity.)
\frac{8.2}{80}=10\% || Return on equity.
%%

### Step 3. A small error in a large number
%% The hidden losses
700\cdot2\%=14 || Not booked.
\frac{14}{80}=17.5\% || Almost a fifth of the equity.
\frac{80-14}{1{,}000}=6.6\% || What is left. Supervisors may intervene here.
%%
> Because equity is so thin, everything depends on one estimate by the management: **how many loans will fail?**

### Step 4. So look at the provisions first
| Compare | Warning sign |
|---|---|
| provisions with loans that are no longer being paid | the cover falls |
| provisions with actual losses of later years | always too low |
| with banks that have similar customers | much less |
| growth of loans with that of others | whoever grows fastest usually takes what others have refused |

Reducing provisions improves the profit immediately, just like an accounting trick.

### Step 5. Three ways to die
Customers do not pay (**asset quality**), interest rates jump (**sensitivity**), depositors want their money (**liquidity**). Against all three there is only one cushion: **capital**. Together with *management* and *earnings* this gives the well-known checklist **CAMELS**.

<viz faBank>

### Step 6. Insurers: the other way round
They get the money first and learn the cost later.
%% Combined ratio
\frac{72+30}{100}=102\% || Claims of 72 and costs of 30 for premiums of 100: a loss of 2 in insurance.
150\cdot4\%=6 || But the premiums received are invested until the claims come (**float**).
6-2=+4 || Altogether a profit.
%%
Two questions: do they insure at a sensible price (below 100% is good)? And are the **reserves** for old claims sufficient? Reserves that are too small are the insurer's version of embellished profits, and it can take ten years until one notices.

### Step 7. What does not work with banks
No free cash flow, no EV/EBITDA: debts are raw material. Suitable are the return on equity, the ratio of price to book, dividends and [residual income](@equity:residual).`,
      map: R`| On the rope | Bank | Our number |
|---|---|---|
| Umbrella | equity | 80 of 1,000 |
| Gust of wind | hidden loan losses | 14 |
| Part of the umbrella that is gone | share of equity | 17.5% |
| Pay for a whole year on the rope | profit | 8.2 |
| Looking down to see how far it is | provisions | first thing to check |

**The greengrocer of money.** He buys apples for 1.5 and sells them for 5. Money is simply his apple. From the 27.2 that remain he pays the shop (15) and the apples that will rot (4). If he says "this year only half as many will rot", his profit is higher *immediately*. Whether it is true will be known in two years.

> Where the picture stops being true: a rope walker falls alone. A bank falls together with others who hold on to the same rope.`,
      check: R`?? A bank grows its loans by 30% a year in a market that grows by 4%. What do you think?
- Excellent sales
+ It is probably taking the risks others do not want, or is too cheap
= The losses come two to three years later. Until then everything looks splendid.
??
?? Combined ratio 97%, investments bring 5. Which insurer is this?
+ One that earns with insurance *and* with investments
- One with a loss
= 3 from insurance plus 5.
??
?? Provisions fall from 10 to 4, and profit rises by 6. The number of late payers has not changed. Quality of the profit?
- High
+ Low
= The increase comes from an estimate, not from the business.
??`,
      traps: R`A bank with a high return on equity is a good bank :: It may simply have less equity. Look at the return on assets too.
Government bonds are safe, so they need no attention :: Against default, not against rising rates.
A combined ratio above 100% means that the insurer is losing money :: The investment income may more than make up for it, as long as interest rates are high enough.`,
      try: R`Bank: loans 400 at 6%, other 100 at 2%, deposits 460 at 2%, equity 40, costs 9, loan losses 3. (a) Net interest income? (b) Profit and return on equity? (c) What if losses are 9 instead of 3?
++ Solution
1. $24+2-9.2=16.8$.
2. 4.8, that is 12%.
3. −1.2. A loss, just because 1.5% more of the loans have failed.
++`,
      sum: R`1. For banks debt is raw material, so ordinary ratios do not work.
2. They live on the interest margin, minus costs and loan losses.
3. Equity is thin, so small errors in estimating losses have large effects.
4. Look first at provisions, then at rates, liquidity and capital.
5. Insurers receive money first and learn the costs later, so price and reserves decide.`,
      viz: { faRope: root => Z.tub(root, { title: 'How much is left of the umbrella?', note: 'Assets 1,000, of which loans 700. Equity 80.', low: .45, sliders: [['l', 'Loans lost and not yet admitted', 0, 12, .25, 0, v => f(2)(v) + '%']],
        level: v => (80 - 7 * v.l) / 100, outflow: v => ['Loss ' + f(1)(7 * v.l), Math.min(1, v.l / 10)], marks: [[.8, 'reported equity: 80'], [.45, 'here the supervisors come']],
        out: v => `<span>Left: <b>${f(1)(80 - 7 * v.l)}</b>, that is ${f(1)((80 - 7 * v.l) / 10)}% of assets. ${v.l ? `This eats <b>${f(1)(7 * v.l / 8.2)}</b> years of profit.` : 'Now admit the 2% from the notes.'}</span>` }), faBank: root => W(root, 'How much equity survives?', 'Equity of 80 on assets of 1,000', [
        ['In the report', 'Everything looks solid.', 'Equity', '80', 100],
        ['Hidden loan losses', '2% of the loans.', 'After 14', '66', 82],
        ['Bonds at market value', 'Rates have risen by 2 points. Bonds of 300 with a duration of 5 have lost 30.', 'After 30', '36', 45],
        ['Rumours', 'Depositors withdraw 10%. Loans have to be sold quickly at a discount.', 'After 25', '11', 14]]) }
    },
    integrate: {
      before: R`- Leases as debts: [leases](@fsa:leases). Age of machines: [long-lived assets](@fsa:longlived). Return and leverage: [ratio analysis](@fsa:ratios).`,
      ask: R`**Company A** earns **22%** on its capital, its competitor **B** only **11%**. The share of A costs twice as much. Everyone says: "Simply the better company." **You have one afternoon and the annual reports. How do you find out whether this is true?**`,
      like: R`**The detective.** There are two people in the room, one with muddy shoes, one with clean ones. A beginner writes down, "the second one is more orderly". The detective asks: *is there another reason?* Perhaps he has just come by taxi. Perhaps the shoes are new. Every innocent explanation leaves a trace at a certain place, and he goes there.

22 against 11 are the muddy shoes. Go through the traces one by one:

<viz faDet>`,
      steps: R`### Step 1. Begin with the doubt, not with the table
22 against 11 in the same business. There are only a few possible reasons.
1. A really is better.
2. A has *old* machines that have already been written off.
3. A *rents* where B has bought.
4. A books as an investment what B books as a cost (or the other way round).
5. A one-off event.

Each of them leaves traces in a certain place. Now you know where to look.

### Step 2. The first trace: note 14, "short-term leases and service contracts"
A uses shops for which it pays under contracts that do not appear as debt. Present value: 60. The interest in it: 3.
%% Correction
\frac{22}{100}=22\% || As reported.
\frac{22+3}{100+60}=15.6\% || With the rented shops as capital.
%%

### Step 3. The second trace: the machines
Accumulated depreciation divided by yearly depreciation: A's machines are 14 years old on average, B's 5. As new, A's would be worth 40 more, and depreciation would be 4 higher.
%% Same age
\frac{25-4}{160+40}=10.5\% || With machines as new as B's.
%%

<viz faAna>

### Step 4. The result
A earns **10.5%**, B 11%. A is not better but *older, and rents*. In a few years it will have to replace everything at once. And the share costs twice as much.
> An approximate correction in the right direction is worth more than a precise figure on the wrong basis.

### Step 5. Look for contradictions
In a true story words, profit, cash and balance sheet fit together. In an embellished one something sticks out, for it is hard to change all four at once.
| What they say | What you check |
|---|---|
| "Demand is strong" | why is stock rising? |
| "Record profit" | why has the credit line been drawn? |
| "Conservative financing" | why are there guarantees of 300 in note 27? |
| "We are investing in the future" | why is investment below depreciation? |

### Step 6. Six steps, as a habit
Purpose → collect → make comparable → calculate → interpret → **decide and follow up**. Most beginners put 90% of their time into calculating. Professionals put it into the third and the fifth.

### Step 7. End with a decision
Not "ROE is 22%", but: "*I expect 10 to 12% for A in three years, because it has to replace its machines. At the present price, this means that the share is too expensive. I would be wrong if the maintenance reports show that the machines last ten years longer.*" The last sentence is the most important. Without it the work is not finished.`,
      map: R`| Detective work | Analysis | Our number |
|---|---|---|
| Muddy shoes | striking difference | 22% against 11% |
| "He came by taxi" | A rents what B has bought | 15.6% |
| "The shoes are new" | B's machines are younger | 10.5% |
| Do the statements fit together? | words, profit, cash, balance sheet | contradictions |

**Four witnesses.** Words, profit, cash and balance sheet are witnesses of the same evening. One can persuade one of them, perhaps two. All four hardly ever. So question them separately and look for the place where they contradict each other.

> Where the picture stops being true: a detective wants the truth down to the last detail. An analyst has an afternoon, and "about 10 instead of 22" is enough to decide.`,
      check: R`?? Company X uses LIFO, Y FIFO, prices are rising. What do you do before comparing the margins?
+ Convert X to FIFO with the LIFO reserve
- Compare anyway
- Take the average of both
= Otherwise you measure the difference in the rules, not in the business.
??
?? After your corrections the ranking of two companies is reversed. What does it mean?
- You have made a mistake
+ The reported difference came from accounting, not from the business.
= This happens more often than one thinks. That is the reason for the work.
??
?? Which sentence is a good end to an analysis?
- "The company is solid."
+ "I expect 12% ± 2, and I would be wrong if the largest customer leaves."
- "All 40 ratios are in the appendix."
= It can be checked, and it names what would refute it.
??`,
      traps: R`First calculate everything, then see :: One sees forty numbers. A question tells you which three you need.
Corrections must be exact :: ±20% is enough if it changes the picture. No correction at all is certainly wrong.
The management knows best :: It knows most and also has the greatest interest in how the story is told.`,
      try: R`A: operating profit 30, capital 150. Off the books: leases with a present value of 50, interest in them 2.5. A capitalised development costs of 10 this year (amortisation of older ones: 4; book value 26); its competitor books everything as a cost. (a) Reported return? (b) After both corrections?
++ Solution
1. 20%.
2. Profit $30+2.5-10+4=26.5$. Capital $150+50-26=174$. Return 15.2%.
++`,
      sum: R`1. An analysis starts with a question or a doubt, not with a table of ratios.
2. Before comparing, put companies on the same basis: leases, age of assets, capitalisation, inventories, holdings.
3. A rough correction in the right direction beats a precise number on the wrong basis.
4. Look for contradictions between words, profit, cash and balance sheet.
5. End with a decision, its reason, and the sentence that says when you would be wrong.`,
      viz: { faDet: root => (() => { const R = v => [(22 + (v.r > .5 ? 3 : 0) - (v.m > .5 ? 4 : 0)), 100 + (v.r > .5 ? 60 : 0) + (v.m > .5 ? 40 : 0)]; Z.bars(root, { title: 'Is A really better?', note: 'Return on capital. B earns 11%.', max: 24, sliders: [['r', 'Trace 1: rented shops counted as capital', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no'], ['m', 'Trace 2: machines as new as those of B', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no']],
        rows: v => { const r = R(v), q = 100 * r[0] / r[1]; return [['Company A', q, f(1)(q) + '%', q > 14 ? C.hot : C.water], ['Company B', 11, '11.0%', C.soft]]; },
        out: v => { const r = R(v); return `<span>A: ${f(0)(r[0])} earned on ${f(0)(r[1])} of capital. ${v.r > .5 && v.m > .5 ? '<b>Case solved:</b> A is not better, but older, and it rents.' : 'Something is not yet explained.'}</span>`; } }); })(), faAna: root => W(root, 'The miracle disappears', 'Return on capital of company A', [
        ['Reported', 'Twice as good as B.', 'As reported', '22%', 100],
        ['With the rented shops', 'What one uses permanently is capital.', 'With leases', '15.6%', 71],
        ['With machines of the same age', 'Old machines have hardly any book value and little depreciation.', 'And with new machines', '10.5%', 48],
        ['Company B', 'The boring competitor.', 'Company B', '11%', 50]]) }
    },
  });
})();
