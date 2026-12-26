/* Vezetett leckék a működési kockázat részletes moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('op', {
    ident: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A bank's risk list says: "**Risk: poor training.**" And further down: "**Risk: a fine.**" Neither of them is a risk. **What is wrong with this list? And how do you find something that has never happened?**`,
      like: R`**The burnt toast.** On the kitchen list it says: "Danger: absent-mindedness." And below that: "Danger: kitchen black with soot." But what are you supposed to *catch*? The absent-mindedness is always there. The soot comes afterwards. Between the two lies one sentence with a verb: **"Somebody forgets the toast on the hob."** Only now can you ask how often it happens, and hang a smoke detector next to it.

Protection works on both sides of this sentence:

<viz idToast>`,
      steps: R`### Step 1. Three different things
A new employee sends 80,000 to the wrong customer. The customer spends it.
| | In our case | What do you do about it? |
|---|---|---|
| **Cause** | poor training, two similar names on the screen | prevent |
| **Event** | the wrong transfer | notice quickly |
| **Effect** | loss, complaint, perhaps a fine | limit |

The list from the question names a cause and an effect. **The event in the middle is missing**, and only for the event can you ask "how often?" and "how much?". Drawn as a picture it is a **bow tie**: causes on the left, effects on the right, controls on both sides.

### Step 2. Look from above
The board asks a few large questions: *What do we depend on? Where are we weak? What is new?* This shows the forest, but no single tree.

### Step 3. Look from below
Draw the process of a transfer, step by step, and ask at each one: *what could happen here, and what prevents it?* And ask experienced people the three best questions there are:
1. What keeps you awake?
2. What nearly went wrong?
3. **If you wanted to steal from us, how would you do it?**

### Step 4. What has never happened
There are no data about a great data theft. So ten people are asked for its probability. They say "very small" or "sooner or later". Better: **take it apart.**
%% Four small questions instead of one large one
40 || Attempts a year that reach an employee.
\times5\% || The employee is deceived.
\times10\% || Technology does not stop it.
\times25\% || The thief finds something valuable.
=0.05 || **Once in 20 years.** Now everyone can argue about each of the four numbers.
%%
And you see what helps: halving the second (training) or the fourth (encryption) halves the whole.

<viz opBow>

### Step 5. Your workshop is being deceived, by itself
| What happens | What helps |
|---|---|
| Last week's news seems likely | data from many years |
| The first number spoken pulls all others | everyone writes theirs down *first* |
| Nobody contradicts the boss | anonymous rounds (**Delphi**) |
| The range is too narrow | ask: "so in 9 of 10 cases it lies within?" |

### Step 6. Speak one language
If one department calls it "error" and another "fraud", nobody can count. So there are fixed categories of *events* (the Basel list has seven), and separate lists of causes and controls. Then one can ask: *which cause is behind most of our losses?* This is usually the most valuable question of the year.`,
      map: R`| In the kitchen | Operational risk | Our number |
|---|---|---|
| Absent-minded | cause: poor training | not a risk, but a reason |
| Toast forgotten on the hob | **event**: wrong transfer | how often? how much? |
| Soot, fire brigade, landlord | effect: loss, fine | 80,000 |
| Toaster that switches itself off | control on the left | makes it rarer |
| Smoke detector | control on the right | makes it cheaper |

**Ask the burglar.** A family walks through the house looking for weak points, and finds that everything is locked. Then they ask a friend: "If *you* wanted to get in, how would you do it?" He goes straight to the flower pot in which the key lies. The best question of the whole subject is the one from the other side.

> Where the picture stops being true: everybody has seen burnt toast. The event that brings a bank down has never happened there, and it sounds ridiculous when somebody says it aloud for the first time.`,
      check: R`?? "Risk of outdated software." What is this?
- An event
+ A cause
- An effect
= The event would be: "attackers get in through a known gap".
??
?? A workshop estimates 1 million for a fire. Then you ask everyone individually: 1, 6, 15, 3. What happened?
+ Anchoring: the first figure had pulled the others
- They cannot calculate
= That is why one writes first and speaks afterwards.
??
?? In the example, attempts double to 80. New frequency?
- Once in 40 years
+ Once in 10 years
= The factors are multiplied.
??`,
      traps: R`A long risk list is a good one :: 300 entries mean that nobody looks at the ten that matter.
What has not happened is not a risk :: It is merely not in the database.
Near misses are good news :: They are free lessons, if somebody writes them down.`,
      try: R`"A payment above 1 million goes to a fraudster." Attempts 12 a year, the clerk does not notice 10%, the second approver does not notice 30%, the bank cannot recall it 50%. (a) Frequency? (b) With a call-back that stops 90%?
++ Solution
1. $12\cdot0.1\cdot0.3\cdot0.5=0.18$: once in 5 to 6 years.
2. 0.018: once in 55 years.
++`,
      sum: R`1. Distinguish cause, event and effect, for each needs a different answer.
2. Look from above for what threatens the goals, and from below for what can go wrong at each step.
3. Rare events are estimated by taking them apart into small questions.
4. Groups estimate badly in predictable ways, and simple rules help against it.
5. Only with common categories can one count and learn.`,
      viz: { idToast: root => (() => { const X = v => { const n = v.n * (1 - v.p / 100); return [n, n * v.d * (1 - v.r / 100)]; }; Z.bars(root, { title: 'Before the toast or after it?', note: 'Wrong transfers. Protection on the left makes them rarer, protection on the right makes them cheaper.', max: 400, sliders: [['p', 'Left: prevent (training, clearer screen)', 0, 95, 5, 0, v => f(0)(v) + '%'], ['r', 'Right: limit (noticed the same day)', 0, 95, 5, 0, v => f(0)(v) + '%'], ['n', 'Wrong transfers a year without protection', 1, 20, 1, 5, f(0)], ['d', 'Damage of each, thousand', 10, 80, 5, 80, f(0)]],
        rows: v => { const x = X(v), o = v.n * v.d; return [['Without protection', o, f(0)(o), C.bad], ['With yours', x[1], f(0)(x[1]), C.ok]]; },
        out: v => { const x = X(v); return `<span>${f(1)(x[0])} events a year, ${f(0)(v.d * (1 - v.r / 100))} thousand each. ${v.p && v.r ? 'Two half measures together remove more than one of them alone: they multiply.' : 'Try half on each side instead of everything on one.'}</span>`; } }); })(), opBow: root => W(root, 'From 40 attempts to one theft', 'Per year', [
        ['Attempts', 'Deceptive messages that reach an employee.', 'Attempts', '40', 100],
        ['Deceived', '5% click. Training lowers this number.', 'Clicks', '2', 40],
        ['Not stopped', 'Technology stops nine of ten.', 'Inside', '0.2', 15],
        ['Something valuable', 'If the data are encrypted, the thief finds nothing. 25% hit something.', 'Theft', '0.05', 5]]) }
    },
    measure: {
      before: R`- Finding risks: [identification](@op:ident).
- Lognormal and Poisson: [distributions](@quant:dists).`,
      ask: R`A bank has about **two** large operational losses a year. The typical one costs **100,000**. So it needs about 200,000 a year, and perhaps half a million in a bad one? The model says **40 million**. **Where does this number come from, and may one believe it?**`,
      sym: R`\lambda | Frequency | Average number of events a year.
\mu | Location of the lognormal distribution | Logarithm of the typical loss.
\sigma | Spread of the lognormal distribution | How much large losses differ from the typical one.
e | Euler's number | About 2.718.
n | Number of events | In a given year.`,
      like: R`**The insurer in the village.** On average two things break a year. Mostly a window for 100. From time to time a kitchen. And once in a human lifetime **the church burns down**. What does an average year cost? Whoever asks the neighbours hears "about 200". Whoever looks through the parish records for a thousand years finds the church and says "1,000 a year". *Both have counted correctly. Only one has waited long enough.*

Set how large the largest things in the village are:

<viz meVill>`,
      steps: R`### Step 1. Two questions, not one
**How often?** and **how much?** are independent. A department with a thousand small errors is quite different from one with a single catastrophe.

### Step 2. How often: Poisson
%% On average 2 a year
P(n)=\frac{e^{-\lambda}\lambda^n}{n!}\;:\quad0:13\%,\;1:27\%,\;2:27\%,\;5\text{ or more}:5\% || So a year without loss is quite normal and proves nothing.
%%

### Step 3. How much: a long tail
The typical (median) loss is 100,000. But the largest are hundreds of times as large (σ = 1.8).
%% Typical is not average
e^{\mu}=100{,}000 || Half of all losses are smaller.
e^{\mu+\sigma^2/2}=100{,}000\cdot e^{1.62}=505{,}000 || The **average** is five times as large. A few giants pull it up.
2\cdot505{,}000\approx1\text{ million} || Expected annual loss. Not 200,000.
%%

### Step 4. Roll the dice a million times
One year in the computer: draw the number (3), then three amounts (41,000, 920,000, 188,000): 1.15 million. Repeat a million times and sort. The year that is exceeded only once in a thousand: about **40 million**.
%% Without a computer
1-\frac{0.1\%}{\lambda}=99.95\% || In such a year *one* single gigantic loss decides.
e^{11.51+1.8\cdot3.29}=37\text{ million} || The 99.95% loss of the distribution. Almost the same.
%%

<viz opTail>

### Step 5. May one believe it?
The 40 million depend almost only on σ. With σ = 1.6 it would be about 20, with 2.0 about 70. And σ is estimated from a few dozen large losses. **That is why models of similar banks differed by a factor of three**, and why the regulator [abandoned them](@reg:sma). As an instrument for *thinking* they remain valuable.

### Step 6. The memory: a loss database
Each question looks simple and is not:
- **Which date?** Fraud from 2019, found 2022, booked 2024. All three are recorded.
- **Which amount?** Gross. What was recovered is listed separately.
- **One or many?** 200 customers, one error: *one* event.
- **A mistake that brought a gain?** Record it. Next time it costs.
And: a department that never reports anything is not the safest but the **most silent**.

### Step 7. What data do not show
- **Self-assessment**: risk without controls → controls → what remains.
- **Indicators** that move *beforehand*: overtime, updates not installed, complaints not answered. Test: did it rise before the last loss?
- **Scenarios** and the losses of others.
Beware of coloured maps: "rare × terrible" and "frequent × small" receive the same yellow. But one needs capital and the other a better form.`,
      map: R`| In the village | Loss distribution | Our number |
|---|---|---|
| How often something breaks | $\lambda$, Poisson | 2 a year |
| Window | median $e^{\mu}$ | 100,000 |
| Average of everything, church included | $e^{\mu+\sigma^2/2}$ | 505,000 |
| How different the things are | $\sigma$ | 1.8 |
| Church | loss once in 1,000 years | 40 million |
| Year in which nothing broke | $P(0)$ | 13%, proves nothing |

**Two dice.** The first die says *how many* things break. For each of them you throw a second one that says *how much*. A thousand small errors need a lot of throws of the first, a catastrophe only one unlucky throw of the second. Whoever mixes the two into one die can no longer say what to repair.

> Where the picture stops being true: the parish has records for a thousand years. A bank has them for ten. The church in the model is one that nobody has ever seen burning.`,
      check: R`?? A year has passed without any loss (λ = 2). What do you conclude?
- Controls have become better
+ Nothing: this happens in 13% of years
= One in seven or eight years is loss-free by pure chance.
??
?? The median is 50,000, the average 600,000. What does this tell you?
+ A few enormous losses dominate
- There is an error in the data
= Typical of operational losses.
??
?? Which indicator is the best one?
- Losses last quarter
+ Share of computers without current updates
= It moves before something happens.
??`,
      traps: R`Average loss times number is the capital needed :: That is the expected loss. Capital is for the exception.
More data solve the problem :: Hardly: large losses are rare for everyone.
Colours can be added up :: Nine green and one red are not light green.`,
      try: R`λ = 4, median 50,000, σ = 1.5. (a) Average loss? (b) Expected annual loss? (c) P(no loss)?
++ Solution
1. $50{,}000\cdot e^{1.125}=154{,}000$.
2. 616,000.
3. $e^{-4}=1.8\%$.
++`,
      sum: R`1. Frequency and size of losses are modelled separately and combined by simulation.
2. The average loss is far larger than the typical one because of a few giants.
3. The extreme year is almost entirely determined by one single event.
4. That is why results depend on the tail, which can hardly be estimated.
5. Loss data, self-assessment, indicators and scenarios complement each other.`,
      viz: { meVill: root => (() => { const X = v => { const md = 100, mean = md * Math.exp(v.s * v.s / 2), q = 1 - .001 / v.l, big = md * Math.exp(v.s * KTPlot.normInv(q)) + (v.l - 1) * mean; return [v.l * md, v.l * mean, Math.max(big, v.l * mean)]; }; const g = z => z >= 10000 ? f(1)(z / 1000) + ' million' : f(0)(z) + ' thousand';
      Z.base(root, { title: 'Usual, average, terrible', note: 'Thousands. The typical piece of damage is always 100. The scale is stretched: each step to the right is ten times as much.', sliders: [['l', 'Pieces of damage a year, λ', .5, 10, .5, 2, f(1)], ['s', 'How different they are, σ', .2, 2.4, .1, 1.8, f(1)]],
        draw(v, W) { const x = X(v), R = [['"As usual": number × typical', x[0], C.water], ['Average year', x[1], C.hot], ['Once in a thousand years', x[2], C.bad]], lx = z => Math.max(0, Math.min(1, (Math.log10(z) - 1.3) / 4.4)) * (W - 16); let q = '', y = 8; R.forEach(r => { q += Z.T(8, y + 12, r[0], { a: 'start' }) + Z.T(W - 8, y + 12, g(r[1]), { a: 'end', b: 1, c: r[2] }) + Z.B(8, y + 19, W - 16, 14, C.card, .8, 4) + Z.B(8, y + 19, lx(r[1]), 14, r[2], .85, 4); y += 46; });
          return { svg: q, h: y + 2, out: `<span>The church is <b>${f(0)(x[2] / x[0])} times</b> the usual year. ${v.s >= 2.2 ? 'A tiny change of σ, and the result doubles. So how sure are you of σ?' : v.s < .7 ? 'Only windows, no church.' : ''}</span>` }; } }); })(), opTail: root => G(root, 'How large is a loss with this probability?', 'Median 100,000, thousands; logarithmic scale', { x: [0, 3.5, 'Standard deviations (3.29 = once in 2,000 losses)'], y: [2, 5, 'Thousands, power of ten'], zero: false, vline: 3.29 }, [
        ['σ = 1.8', z => Math.log10(100 * Math.exp(1.8 * z)), 'Our estimate', 'At 3.29: 37 million. At 0: 100,000.'],
        ['σ = 1.6', z => Math.log10(100 * Math.exp(1.6 * z)), 'A little smaller', '19 million, only half.'],
        ['σ = 2.0', z => Math.log10(100 * Math.exp(2 * z)), 'A little larger', '72 million, twice as much. In the middle, where there are data, the three lines can hardly be distinguished. On the right, where capital is determined, worlds lie between them.']]) }
    },
    mitigate: {
      before: R`- Measuring risks: [measurement](@op:measure) (helpful).`,
      ask: R`Every year **200** payments go wrong, each costing **1,500**. A second check would cost **120,000** and find 80%. **Introduce it?** Yes. **And a third one, just as good and just as expensive?** No. **Where exactly is the limit? And why does it not help to dismiss the person who made the mistake?**`,
      like: R`**Sieving flour.** The first sieve takes out four fifths of all lumps. The second takes four fifths *of the rest*. The third again, but there is hardly anything left in it. Each sieve is just as good and costs just as much effort, **but each finds less than the one before.** At some point you are sieving for the sake of sieving.

<viz miSieve>`,
      steps: R`### Step 1. Four answers to every risk
**Accept**, **reduce**, **transfer** (insurance), **avoid** (leave the business). "Accept" is a legitimate answer, provided somebody has decided it.

### Step 2. Calculate a control
%% The second check
200\cdot1{,}500=300{,}000 || Damage a year.
80\%\cdot300{,}000=240{,}000>120{,}000 || Saves 240,000: **yes**.
%%
%% The third
300{,}000-240{,}000=60{,}000 || That is all that is left.
80\%\cdot60{,}000=48{,}000<120{,}000 || **No.** Controls have diminishing returns.
%%

<viz opCtrl>

### Step 3. When does it act?
| Kind | When | Example | Weakness |
|---|---|---|---|
| **Preventive** | before | access rights, approval | slows everything down |
| **Detective** | during, after | reconciliation, alarm | somebody has to *react* |
| **Corrective** | afterwards | backup, compensation | the damage is done |

### Step 4. Does the control exist, or only on paper?
Two questions: *is it designed well?* and *is it carried out?* Four ways of finding out, with increasing certainty: ask, read, watch, **do it yourself**.
The famous "four eyes": each of the two relies on the other. So two eyes, and both half closed.

### Step 5. A person has made a mistake. What kind?
| Kind | Example | What helps |
|---|---|---|
| **Slip** | clicked on the wrong line | not training (they know how), but *design* |
| **Mistake** | did not know the rule | training |
| **Violation** | bypassed the rule on purpose | ask why. Often the rule is bad |

If you dismiss the person, the two similar names on the screen remain, and the next person clicks on the wrong one. And nobody will report anything any more. A **just culture** punishes gross negligence, not honest error.

### Step 6. Prevent by design
A plug that fits only one way round. A field that does not accept a date in 1890. A warning only if something is *really* unusual, for ten warnings a day are clicked away without reading. A checklist, as pilots have.

### Step 7. Two moments of danger
- **Something new begins.** A new product, system, reorganisation: here risks arise in concentrated form. Ask law, technology, accounting *beforehand*, not the day before the launch. A pilot with 200 customers is the cheapest insurance.
- **It has happened.** The first hours decide about reputation: admit, explain, help. A bank that reports its own error loses fewer customers than one whose error is found by a journalist.`,
      map: R`| In the bakery | Controls | Our number |
|---|---|---|
| Lumps | damage a year | $200\cdot1{,}500=300{,}000$ |
| First sieve | second check | saves 240,000, costs 120,000 |
| Second sieve | third check | saves 48,000, costs 120,000 |
| Lumps that are left | residual risk | 60,000 |
| Buying sieved flour | transfer, insurance | |
| Baking no bread | avoid | |

**The step everyone trips over.** Thirty people have fallen over the same step. You can dismiss all thirty, or mark the step in yellow. Whoever punishes the person who tripped learns one thing above all: next time nobody will tell them.

> Where the picture stops being true: sieves work independently of one another. Two people who check do not: each thinks that the other is looking.`,
      check: R`?? Experienced nurses regularly mix up two similar-looking bottles. What helps?
- More training
+ Different bottles
= A slip, not a lack of knowledge.
??
?? A control has found nothing for three years. What does it mean?
- It is superfluous
- It works perfectly
+ One does not know. Test it with a planted error.
= Silence of a detector can mean "all well" or "broken".
??
?? Fire insurance: what does it not cover?
- The building
+ The customers who have meanwhile gone elsewhere
= Insurance pays money, not trust.
??`,
      traps: R`More controls mean more safety :: Up to a point. Then people tick boxes.
Whoever made the mistake is the cause :: They are the last link in the chain.
Outsourcing gets rid of the risk :: It exchanges one for another. The responsibility stays: [third parties](@op:third).`,
      try: R`Damage 500,000 a year. Control A: 90,000, prevents 50%. Control B: 60,000, prevents 40%. Both independent. (a) A alone? (b) B on top? (c) B alone?
++ Solution
1. +160,000.
2. 250,000 left, B saves 100,000: another +40,000.
3. +140,000. Best: both, +200,000.
++`,
      sum: R`1. A risk can be accepted, reduced, transferred or avoided, and each must be a decision.
2. A control is worth it if the damage prevented exceeds its costs, and each additional one brings less.
3. Preventive controls are better, detective ones require somebody who reacts.
4. Slips are cured by design, mistakes by training, violations by better rules.
5. New things and the first hours after an event are the most dangerous moments.`,
      viz: { miSieve: root => (() => Z.bars(root, { title: 'What does the next sieve find?', note: '200 wrong payments a year. Each check finds the chosen share of what is still in there.', max: 320, sliders: [['d', 'Damage per mistake', 200, 3000, 100, 1500, f(0)], ['q', 'A sieve finds', 10, 95, 5, 80, v => f(0)(v) + '%'], ['k', 'Cost of a sieve, thousand', 10, 200, 10, 120, f(0)]],
        rows: v => { let r = .2 * v.d; return [1, 2, 3, 4].map(i => { const s = r * v.q / 100; r -= s; return [`Sieve ${i} saves`, s, f(0)(s) + ' thousand', s > v.k ? C.ok : C.bad]; }); },
        out: v => { let r = .2 * v.d, n = 0; for (let i = 0; i < 30; i++) { const s = r * v.q / 100; if (s <= v.k) break; n++; r -= s; } return `<span>Worthwhile: <b>${n || 'none'}</b>. Still in the flour afterwards: ${f(0)(r)} thousand a year. This remainder has to be <i>accepted</i>, and somebody should say so aloud.</span>`; } }))(), opCtrl: root => G(root, 'How many checks?', 'Thousand a year; each check costs 120 and finds 80%', { x: [0, 4, 'Number of checks'], y: [0, 520, 'Thousand'], vline: 1 }, [
        ['Damage that remains', n => 300 * .2 ** n, 'The damage', '300, 60, 12, 2.4. It is never quite zero.'],
        ['Cost of the checks', n => 120 * n, 'The costs', 'Each one costs the same.'],
        ['Both together', n => 300 * .2 ** n + 120 * n, 'The sum', 'Lowest at about one check: 180. With three it is 362, more than with none at all.']]) }
    },
    report: {
      before: R`- What is reported: [measuring operational risk](@op:measure).`,
      ask: R`The report says: "**Operational losses +69%.**" The board is alarmed. But apart from a single fine, losses have **fallen by 16%**. **Which sentence belongs in the report? And why did eighty pages with only green traffic lights appear three weeks before the catastrophe?**`,
      like: R`**The message from the school trip.** "Average state of health of the class: 98%." Yes, one child is in hospital. The average is right, and it is the worst sentence one can send to parents. They need two: **"All are well. Lena has broken her arm, we are with her."** One sentence for everyday life, one for the exception.

<viz reTrip>`,
      steps: R`### Step 1. What a report is for
> A report is successful if somebody **decides differently** after reading it.

Measured by this, most of them fail.

### Step 2. The example, properly
| | This year | Last year |
|---|---|---|
| Sum of losses | 18.6 million | 11.0 |
| of which one fine | 9.4 | 0 |
| **Without it** | **9.2** | **11.0** |
| Number of events | 412 | 430 |
| Average | 45,100 | 25,600 |
| **Median** | **6,200** | **6,400** |

%% Two true sentences
\frac{18.6}{11.0}-1=+69\% || True.
\frac{9.2}{11.0}-1=-16\% || True as well.
%%
**Both belong in it.** Everyday business (number, median): slightly better. The exception: a page of its own with its cause and what is being done. The average helps nobody: no event ever cost 45,100.

<viz opRep>

### Step 3. Who reads it?
| Reader | Question | Length |
|---|---|---|
| Board | Are we within the limits? What is new? What do we have to decide? | 1 to 3 pages |
| Risk committee | Where do we have to act? | 10 |
| Department | What do I do on Monday? | own figures |

The higher up, the fewer numbers and the more *judgement*. And a serious incident is reported **at once**, not in the monthly report.

### Step 4. How do you add up colours?
Nine green departments and one red one. "On average light green"? **No.** Show the *worst*. Or count: "3 of 40 processes are red." Or translate into money. Only never average.

### Step 5. How reports lie without lying
- **Watermelon**: green outside, red inside. Everyone has improved it a little on its way up.
- Limits are moved until everything is green again.
- **The latest quarter always looks good**, for some events have not yet been discovered.
- Forty indicators, not one compared with a limit.
- No department ever reports nothing. If one does, visit it.

### Step 6. Six points on one page
1. What has changed, why, and what do we propose (in *sentences*)? 2. The top risks with an arrow. 3. Losses, the largest with its cause. 4. Only indicators *outside* the limits. 5. Measures: done, on time, late. 6. What is coming?

### Step 7. Compare with the right thing
400 errors: many or few? With 2 million payments, 0.02%. Last year with 1 million payments 300 errors: 0.03%. More errors, and better.`,
      map: R`| On the school trip | Risk report | Our number |
|---|---|---|
| Lena's arm | one large fine | 9.4 million |
| The other children | everyday losses | 9.2 instead of 11.0 |
| "98% healthy" | average per event | 45,100 |
| Usual scratch | median | 6,200 |
| Calling at once, not on Friday | report of serious incidents | immediately |

**The car's dashboard.** It does not show two hundred values from the engine, but four, and one of them lights up red *before* you break down. Eighty pages of green traffic lights are like a dashboard on which every screw is shown. The oil light is somewhere on page 61.

> Where the picture stops being true: the oil light is lit up by a sensor. In a report somebody has to press the button who may be afraid of the answer.`,
      check: R`?? One department has not reported a loss for two years. You …
- praise it
+ visit it
= Everywhere people make mistakes. Where nothing is reported, something is wrong with the reporting.
??
?? What should the board see first?
- A table of all 412 events
+ Three sentences and the decision that is needed
= The table belongs in the appendix.
??
?? Which number describes the everyday business best?
- Average
+ Median and number
= The average follows the single largest event.
??`,
      traps: R`Complete reports are good reports :: Whoever shows everything hides what matters.
Everything green means everything is fine :: Or that nobody dares to say red.
Losses that fall mean less risk :: Perhaps only less reported, or less luck needed. Look at causes and indicators.`,
      try: R`Losses: 5 of 2,000, 3 of 10,000, one of 900,000. (a) Sum, average, median? (b) Write two sentences for the board.
++ Solution
1. 940,000; 104,000; 2,000.
2. "Everyday business is calm: eight events, 40,000 in all. One event of 900,000 needs your decision because …"
++`,
      sum: R`1. A report should lead to decisions, and its reader determines its content.
2. With extreme losses show the everyday business and the exception separately.
3. Never average colours; show the worst or count.
4. Reports become more beautiful on their way up, and silence is not safety.
5. Compare with limits, earlier periods and volume of business.`,
      viz: { reTrip: root => (() => { const T = .001; Z.bars(root, { title: 'Two sentences, both true', note: 'Losses of the bank in millions. Last year 11.0, of which no large single case.', signed: true, max: 160, sliders: [['a', 'Everyday losses this year', 4, 18, .1, 9.2, f(1)], ['b', 'One large single case', 0, 20, .1, 9.4, f(1)]],
        rows: v => { const g = ((v.a + v.b) / 11 - 1) * 100, h = (v.a / 11 - 1) * 100, q = x => x > 0 ? C.bad : C.ok; return [['"Everything together"', g, sg(0)(g) + '%', q(g)], ['"Without the single case"', h, sg(0)(h) + '%', q(h)]]; },
        out: v => { const g = (v.a + v.b) / 11 - 1, h = v.a / 11 - 1; return `<span>${g > .02 && h < -.02 ? '<b>Opposite signs.</b> Whoever reads only one of the sentences decides wrongly.' : g > 0 && h > 0 ? 'Here everyday business is getting worse as well. That is a different problem from one fine.' : 'Both point in the same direction.'} Average per event: ${f(1)((v.a + v.b) / 412 * 1000)} thousand, and no event cost that much.</span>`; } }); })(), opRep: root => W(root, 'What is behind +69%?', 'Losses in millions', [
        ['Last year', 'No extreme event.', 'Last year', '11.0', 59],
        ['This year', 'The headline: +69%.', 'This year', '18.6', 100],
        ['One fine', 'A single event from 2021. Only now has it been booked.', 'of which fine', '9.4', 51],
        ['Everyday business', 'Down 16%. The new form for transfers works.', 'without it', '9.2', 49]]) }
    },
    resil: {
      before: R`- Preventing: [reducing operational risk](@op:mitigate).`,
      ask: R`Card payments fail at 9 in the morning. The bank has set itself the goal of **2 hours**. App: 30 minutes. Login: 1 hour. Account system: **6 hours**. Card network: 1 hour. **How long are your customers without money? And why is a solution for 0.4 million better than one for 3 million?**`,
      like: R`**Getting out of the house with three children.** Shoes: 5 minutes. Coat: 5 minutes. Looking for the cuddly toy: 40 minutes. When do you leave? Not after the average. **After the cuddly toy.** You can practise tying shoelaces as much as you like, it will not get you to school a minute sooner. The solution costs 5 euros: a second cuddly toy in the car.

<viz rsToy>`,
      steps: R`### Step 1. A new question
Previously: *how likely is a failure?* After several large failures (in 2018 a British bank locked out many of its customers for weeks) supervisors ask: "**Assume it has happened.** For how long can your customers bear it, and *how do you know*?"

| | Risk management | **Resilience** |
|---|---|---|
| Looks at | loss for the bank | service for the customer |
| Assumes | controls prevent it | prevention fails some day |

### Step 2. What is a service?
Not "the payment department" but "**the customer can pay by card**". A bank has 10 to 30 such important services.

### Step 3. How long is bearable?
Not "what can we manage?" but "from when on is the damage intolerable?" Card: 2 hours. Loan application: 5 days. This is the **impact tolerance**, and the board decides on it.

### Step 4. Draw the chain
%% The chain is as fast as its slowest link
\max(0.5;\,1;\,6;\,1)=6\text{ hours} || If all can be restarted at the same time. If one after another: 8.5!
6>2 || **Tolerance missed.** Although each system meets its own target.
%%

<viz opChain>

### Step 5. Two solutions
| | Costs a year | Time |
|---|---|---|
| Second account system on standby | 3.0 million | 20 minutes |
| **Emergency mode**: up to 200 euros without a query of the account | **0.4 million** (a few unpaid amounts) | immediately |

The second meets the target at an eighth of the price. One finds it only by asking *what the customer needs* (to pay for the shopping), not what the system needs.

### Step 6. Practise, with unpleasant scenarios
Main data centre gone. Cloud provider gone. 40% of staff ill. **Backups encrypted as well.** The probability is not discussed. And: is the telephone list also available on *paper*? If the network is down, it is no use in the network.
If an exercise always succeeds, it was too easy.

### Step 7. In the crisis itself
Detect → assess → contain → restore → **inform** → learn. Who may switch off? Who speaks to customers? Decided *beforehand*. Afterwards a review **without blame**: which assumption was wrong?

And two old terms: **RTO** (how quickly is it back?) and **RPO** (how old may the restored data be?). And a lesson from 19 July 2024: two data centres with the *same* faulty software fail at the same time. Redundancy means *different*, not *twice*.`,
      map: R`| In the hallway | Resilience | Our number |
|---|---|---|
| Leaving the house | important service | "the customer can pay" |
| School bell | impact tolerance | 2 hours |
| Cuddly toy | slowest link | 6 hours |
| All get dressed at the same time | maximum | $\max(0.5;1;6;1)=6$ |
| One after another | sum | 8.5 |
| Second toy in the car | simple substitute | 0.4 million instead of 3 |

**The power cut and the candle.** You can spend a lot of money on making a power cut less likely. Or you ask: *"The electricity is off now. What do we have to be able to do?"* Cook something warm for the baby, find the stairs. For that a camping stove and a candle are enough. Resilience plans for the evening on which prevention has failed.

> Where the picture stops being true: a hallway is one place. The links of a bank belong to different companies, and some do not know that the others are waiting for them.`,
      check: R`?? Each system meets its RTO of 2 hours; four must be started one after another. Service tolerance 4 hours. Met?
- Yes
+ No: 8 hours
= One must look at the whole service, not at its parts.
??
?? Who sets the impact tolerance?
- The computer department
+ The board
= It is a decision about customers and money, not about technology.
??
?? Main and reserve provider use the same data centre. What have you got?
+ One provider with two invoices
- Redundancy
= Mapping is meant to reveal exactly such things.
??`,
      traps: R`We have a backup, so we are resilient :: Have you ever restored it? How long did it take?
Resilience means nothing fails :: It means that failures remain bearable.
More redundancy is always better :: It costs money and complexity, and identical copies fail together.`,
      try: R`Online banking: tolerance 4 h. Login 1 h, accounts 3 h, network 2 h, one after another. (a) Time? (b) Which is the cheapest approach?
++ Solution
1. 6 h.
2. Restart in parallel: 3 h, without any additional technology.
++`,
      sum: R`1. Resilience assumes the failure and asks how long customers can bear it.
2. Start from services for customers, not from departments or systems.
3. The tolerance is a decision of the board, not a technical value.
4. A service is as fast as its slowest link, or as the sum if everything runs in sequence.
5. Practise severe cases, learn without blame, and remember that identical copies fail together.`,
      viz: { rsToy: root => (() => Z.bars(root, { title: 'When can the customers pay again?', note: 'Hours until each link works again. Bearable: 2 hours.', max: 9, sliders: [['a', 'App', 0, 8, .5, .5, f(1)], ['l', 'Login', 0, 8, .5, 1, f(1)], ['k', 'Account system', 0, 8, .5, 6, f(1)], ['c', 'Card network', 0, 8, .5, 1, f(1)]],
        rows: v => { const V = [v.a, v.l, v.k, v.c], m = Math.max(...V); return ['App', 'Login', 'Account system', 'Card network'].map((n, i) => [n, V[i], f(1)(V[i]), V[i] === m ? C.bad : C.water]); },
        out: v => { const V = [v.a, v.l, v.k, v.c], m = Math.max(...V), s = V.reduce((a, b) => a + b, 0); return `<span>All repaired at once: <b style="color:${m > 2 ? C.bad : C.ok}">${f(1)(m)} hours</b>. One after another: ${f(1)(s)}. ${m > 2 ? 'Only the pink link is worth your money.' : 'Within the tolerance.'}</span>`; } }))(), opChain: root => W(root, 'Card payment, from bottom to top', 'Hours until it works again', [
        ['App', 'Quick.', 'App', '0.5', 8],
        ['Login', 'Twelve other services depend on this server too.', 'Login', '1.0', 17],
        ['Account system', 'Forty years old. Must be checked after each restart.', 'Accounts', '6.0', 100],
        ['Card network', 'External, by contract.', 'Network', '1.0', 17],
        ['With emergency mode', 'Payments up to 200 euros without the account system. The slowest link has been taken out of the chain.', 'Service', '1.0', 17]]) }
    },
    cyber: {
      before: R`- Resilience: [operational resilience](@op:resil).`,
      ask: R`On Tuesday a dangerous gap in your software becomes known. Installing the update *at once* costs **60,000** in overtime. The next regular date is in **30 days**. The probability that somebody exploits it rises by **2% a day**. Damage if so: **8 million**. **Wait or not?**`,
      like: R`**The broken lock in the newspaper.** It says on the front page: "All doors with an X lock can be opened with a paper clip." Your door has an X lock. The locksmith would come today for 60. Or free of charge with his regular visit in thirty days. **Since this morning every burglar has known, and they are not waiting for your appointment.**

Every day somebody presses the door handle:

<viz cyLock>`,
      steps: R`### Step 1. The most clear-cut calculation in this field
%% Waiting 30 days
1-0.98^{30}=45\% || Probability of having been attacked by then.
45\%\cdot8\text{ million}=3.6\text{ million} || Expected damage of waiting.
60{,}000+1\%\cdot1\text{ million}=70{,}000 || At once: overtime, and a small risk that the update breaks something.
%%
**Fifty to one.** Speed with updates is the cheapest protection there is. And yet waiting is the most frequent finding in investigations.

<viz opPatch>

### Step 2. What can be lost?
| | Violated by |
|---|---|
| **Confidentiality** | stolen customer data |
| **Integrity** | a forged payment, one changed digit |
| **Availability** | encrypted computers, overloaded website |

People think of the first. The second is the most dangerous: how long until you *notice* that figures are wrong?

### Step 3. How does an attack proceed?
1. **Look around**: who works there? 2. **Get in**: mostly by an email, a stolen password, an old gap. 3. **Settle in**: build a back door. 4. **Move on** from computer to computer until one with more rights is found. 5. **Strike**.
Weeks pass on average between 2 and 5. **The attacker has to do everything right, you have to notice only once.** That is the good news.

### Step 4. Six tasks
**Govern** (who is responsible?), **identify** (what do we have? a server that nobody knows about is never updated), **protect** (second factor, as few rights as possible, separate networks), **detect**, **respond**, **recover** (backups *separate* from the network, and tried out).

### Step 5. The human being
In a test, 10 to 20% of employees click on a well-made message. After training 3 to 5%. **Never zero.** So systems must be built in such a way that *one* click does not lead to catastrophe.
And new: the voice of the boss on the telephone, imitated by a machine: "Transfer it immediately, I will explain later." There is only one protection: *call back on a known number, without exception, particularly for the boss.*

### Step 6. Test it
Scan (automatic) → **penetration test** (specialists try to get in) → **red team** (a real attack on order, and the defenders do not know about it).

### Step 7. Why is it difficult to calculate?
Because the opponent *learns*. The past says little. And because the same gap hits everyone on the same day: insurance companies therefore limit their cover. Whoever talks to other banks about attacks helps themselves: what hits one today will hit the other tomorrow.`,
      map: R`| At the front door | Cyber risk | Our number |
|---|---|---|
| Broken lock in the newspaper | known gap | since Tuesday |
| Locksmith today | update at once | 60,000 |
| Nobody comes for thirty days | $0.98^{30}$ | 55% |
| Somebody comes | $1-0.98^{30}$ | 45% |
| What they carry away | damage | 8 million, expected 3.6 |

**The library with one changed page.** Theft you notice: the shelf is empty. Fire you notice. But if somebody has changed *a single number* in one of ten thousand books? Confidentiality, availability, integrity: the third is the quietest and the most dangerous.

> Where the picture stops being true: a burglar has to go from house to house. On the internet one person tries all the doors in the world in one night.`,
      check: R`?? A company has the best firewall and one computer that nobody knows about. How safe is it?
+ As safe as that computer
- Very
= That is why the list of all devices comes first.
??
?? Ransomware has encrypted everything, including the backup. What was missing?
- A better virus scanner
+ A backup without a connection to the network
= And an exercise that would have shown this.
??
?? The probability is 0.5% a day. Risk after 90 days?
- 45%
+ 36%
= 1 − 0.995⁹⁰.
??`,
      traps: R`We are too small to be interesting :: Attacks run automatically, against everyone.
Cyber security is a matter for the computer department :: It is a matter for the board. The department cannot decide what one can do without.
A successful test means that we are safe :: Against this team, in this week.`,
      try: R`Gap: 1% a day, damage 5 million, immediate update 40,000, regular in 14 days. (a) Risk? (b) Expected damage? (c) Decision?
++ Solution
1. $1-0.99^{14}=13\%$.
2. 656,000.
3. At once.
++`,
      sum: R`1. Quick updates are the cheapest protection, and waiting costs many times more.
2. Confidentiality, integrity and availability can be violated, and the second is noticed last.
3. An attack consists of several steps over weeks, and each is a chance to notice it.
4. Somebody will always click, so a single error must not be enough.
5. The opponent learns and hits many at the same time, which makes the risk hard to calculate.`,
      viz: { cyLock: root => (() => Z.bars(root, { title: 'What does waiting cost?', note: 'Thousands. Replacing the lock at once: 60 in overtime, plus 10 for the risk that something jams.', max: 5000, sliders: [['d', 'Days of waiting', 0, 90, 1, 30, f(0)], ['p', 'Somebody comes in, per day', 0, 5, .1, 2, v => f(1)(v) + '%'], ['s', 'Damage if they do', 500, 20000, 500, 8000, f(0)]],
        rows: v => { const P = 1 - (1 - v.p / 100) ** v.d; return [['At once', 70, '70', C.ok], ['Waiting', P * v.s, f(0)(P * v.s), C.bad]]; },
        out: v => { const P = 1 - (1 - v.p / 100) ** v.d, d = v.p ? Math.ceil(Math.log(1 - Math.min(.999, 70 / v.s)) / Math.log(1 - v.p / 100)) : 0; return `<span>Chance that somebody has been inside by then: <b>${f(0)(100 * P)}%</b>. ${v.p ? `Waiting is dearer from day ${d} on.` : ''}</span>`; } }))(), opPatch: root => G(root, 'The price of waiting', '2% a day, damage 8 million', { x: [0, 60, 'Days until the update'], y: [0, 6, 'Expected damage, millions'], vline: 30 }, [
        ['Expected damage', d => 8 * (1 - .98 ** d), 'Waiting', 'After one week 1.1 million, after 30 days 3.6.'],
        ['Update at once', () => .07, 'At once', '0.07 million: one can hardly see the line. After half a day waiting is already more expensive.']]) }
    },
    equifax: {
      before: R`- Course of an attack: [cyber risk](@op:cyber).`,
      ask: R`On **7 March 2017** a gap becomes known, and an update is available. On **9 March** an email goes out at Equifax: "Install within 48 hours." In summer the data of **147 million people** are gone. **The instruction was correct and in time. What went wrong between the email and the disaster?**`,
      like: R`**Slices of cheese on the way to the ball.** Between the football and the window hang five slices of cheese. Each has holes, for nothing is perfect. The ball gets stuck in the first, or in the second. One day it flies through all five. **Then everyone looks for "the" culprit slice. There is none.** There were five ordinary holes that lay in a line for one moment.

Make the holes smaller, or hang up another slice:

<viz efChz>`,
      steps: R`### Step 1. Follow the chain
| Date | What happened | What should have caught it |
|---|---|---|
| 9 March | Email to a mailing list. The person responsible is **not on it**. | up-to-date list, confirmation of completion |
| 15 March | A scan looks for the gap and finds nothing. It looked in the **wrong directory**. | list of all systems |
| 13 May | Attackers enter through a portal from the 1970s. | replace old technology, isolate it |
| Until July | They find a file with **passwords in plain text** and reach 48 databases. | encryption, separate networks |
| 76 days | Nobody notices. The monitoring device has been **blind for 19 months**: a certificate had expired. | monitor the monitors |
| 29 July | Certificate renewed. The theft is visible *immediately*. | |

<viz opEfx>

**Every single failure was ordinary.** You will find each of them in every large company. Together they were a catastrophe. This is the **Swiss cheese model**: each protective layer has holes, and one day they lie in a line.

### Step 2. If one had held …
%% What would it have cost?
2+5+20+0.1\approx27\text{ million} || List of systems, automatic updates, separate networks, monitoring of certificates.
1{,}400\text{ million} || The total cost of the theft.
3\%\cdot1{,}400=42\text{ million a year} || Even if one had believed in only 3% a year.
%%
The cheapest item (100,000 for the certificates) would have shortened the attack from 76 days to a few.

### Step 3. Go deeper: why was the list out of date?
*Why* was nobody responsible? The head of security reported to the head of the legal department, not to technology. Both sides hardly spoke. *Why* were there so many old systems? 18 takeovers in a few years. *Why* did nobody repair it? An audit in 2015 had already listed 8,500 open gaps. **They knew.** Growth was rewarded, security was a cost.

> The list of open audit findings is a list of future accidents.

### Step 4. And afterwards?
Six weeks of silence towards the public. An insecure website for victims. Managers had sold shares. The price fell by 35%, three heads left. Communication is a part of security.

### Step 5. Compare: Bangladesh Bank, 2016
35 forged orders for 951 million dollars, on a *Thursday evening*: weekend in Dhaka from Friday, in New York from Saturday, holiday in Manila on Monday. The printer that would have shown it had been switched off. 81 million were gone. The rest was saved among other things by a **spelling mistake** ("fandation").
What do both have in common? The attackers did not use the strongest place but the **joints**: between departments, systems, countries, time zones.

### Step 6. Six sentences to take along
1. You can protect only what you know. 2. An instruction is not a deed. 3. Monitor the monitors. 4. Separate. 5. Old findings are the most dangerous. 6. Speak early.`,
      map: R`| Cheese | Equifax | Our number |
|---|---|---|
| First slice | the email reaches the right person | not on the mailing list |
| Second | scan finds the gap | wrong directory |
| Third | old system is isolated | not isolated |
| Fourth | passwords are encrypted | plain text |
| Fifth | monitoring raises an alarm | blind for 19 months |
| Ball through all of them | theft | 147 million people |

**The smoke detector without a battery.** It hung there, white and reassuring, and everyone who looked up was satisfied. For 19 months. *Who watches the watchman?* The best question about any alarm is: "When did it last go off as a test?"

> Where the picture stops being true: a ball flies at random. An attacker looks for the holes, patiently, and tilts the slices until they lie in a line.`,
      check: R`?? What was "the" cause?
- The gap in the software
- The person who did not install the update
+ There was none: it was a chain
= Each link was necessary, none sufficient.
??
?? A control reports "nothing found". What do you ask?
+ Where did it look, and does it work at all?
- Nothing
= The scan and the monitoring device both reported "nothing".
??
?? What would be the best next step after "please install within 48 hours"?
- A reminder
+ Someone else checks after 48 hours which computers have not been updated
= Instruction, deed, check.
??`,
      traps: R`That could not happen to us :: Every sentence in the table could come from any large company.
Someone made a mistake, so replace them :: The successor inherits the same list, the same systems and the same reporting line.
The update would have been enough :: This time. Without separation and monitoring the next gap would have had the same effect.`,
      try: R`Four independent layers each fail in 10% of cases. (a) All four? (b) And if two of them depend on the same out-of-date list, so that they fail together?
++ Solution
1. 0.01%.
2. 0.1%: ten times as often. Dependence destroys the calculation.
++`,
      sum: R`1. The Equifax theft was not one large failure but a chain of six ordinary ones.
2. If a single layer had held, little would have happened.
3. Behind the technical failures lay unclear responsibility, complexity and false incentives.
4. The weaknesses were known and had been listed for two years.
5. Attackers use the joints between departments, systems and time zones.`,
      viz: { efChz: root => (() => Z.base(root, { title: 'How often does the ball reach the window?', note: 'Out of 10,000 shots. Each slice of cheese stops most of them.', sliders: [['h', 'Holes per slice', 2, 60, 1, 20, v => f(0)(v) + '%'], ['n', 'Slices', 1, 7, 1, 5, f(0)], ['c', 'The holes lie in the same place', 0, 100, 5, 0, v => f(0)(v) + '%']],
        draw(v, W) { const n = Math.round(v.n), p = v.h / 100, P = (1 - v.c / 100) * p ** n + v.c / 100 * p, h = 190, x0 = 34, gap = (W - 100) / (n + 1); let q = Z.L(x0, 95, W - 30, 95, C.bad, 2, '6 6') + `<circle cx="${x0}" cy="95" r="10" fill="${C.ink}"/>` + Z.B(W - 28, 30, 8, 130, C.water, .8, 2) + Z.T(W - 24, 182, 'window', { a: 'end', c: C.water });
          const r = KTPlot.rng(3); for (let i = 1; i <= n; i++) { const x = x0 + gap * i, rad = 5 + 22 * Math.sqrt(p); q += Z.B(x - 9, 22, 18, 146, C.hot, .8, 4) + [95, 95 - 52 + 14 * (r() - .5), 95 + 52 + 14 * (r() - .5)].map((y, k) => `<ellipse cx="${x}" cy="${y.toFixed(1)}" rx="6" ry="${(k ? rad * .6 : rad * .75).toFixed(1)}" fill="${C.card}"/>`).join(''); }
          const N = 1e4 * P; return { svg: q, h, out: `<span>Broken windows: <b>${f(N < 10 ? 1 : 0)(N)}</b> of 10,000. ${v.c >= 50 ? 'If the holes lie in the same place (one missing list for everything), five slices are hardly better than one.' : n >= 5 ? 'Never. Until one day.' : ''}</span>` }; } }))(), opEfx: root => W(root, 'Where could it have been stopped?', 'Attack over 76 days', [
        ['Update', 'If installed in March: no attack.', 'Email to an old list', '✗', 100],
        ['Search', 'If the scan had looked in the right place: no attack.', 'Wrong directory', '✗', 100],
        ['Separation', 'If the portal had been separate: a few thousand records.', 'One network', '✗', 60],
        ['Encryption', 'Without the passwords: one database instead of 48.', 'Plain text', '✗', 30],
        ['Monitoring', 'With a valid certificate: days instead of 76.', 'Expired', '✗', 10]]) }
    },
    aml: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`A gang has a suitcase with **a million in cash**. It cannot buy a house with it, for somebody would ask where it comes from. **How do you turn dirty money into clean money? And at which point can a bank clerk notice it?**`,
      like: R`**Muddy water becomes mineral water.** Somebody has a bucket of muddy water and wants to sell it as spring water. First they pour it, cup by cup, into eight clear streams (*placement*). Then the water flows through many pipes, past bends, into other valleys (*layering*). In the end it comes out of a pretty fountain with a label (*integration*). **At the fountain nobody can see it any more. At the stream one can: it is suddenly brown, in November too.**

<viz amWater>`,
      steps: R`### Step 1. Eight car washes
**1. Placement.** The gang owns eight car washes. Each takes in 1,000 a day and pays 4,000 into the bank. 3,000 are from drugs.
%% How much passes through?
8\cdot3{,}000\cdot300=7.2\text{ million a year} || Without a single suitcase in sight.
%%
**2. Layering.** The car washes pay "rent" to a firm in country A, which gives a "loan" to one in B, which buys "advice" in C. Every step has an invoice.
**3. Integration.** The firm in C buys a hotel. Its profits are taxed and presentable.

### Step 2. Where can you see it?
| Act | What does not fit? |
|---|---|
| Placement | a car wash with 4,000 a day, *in rainy November too* |
| Layering | money that goes out again on the same day; advice nobody needs |
| Integration | a buyer that nobody knows, at an odd price |

The first act is the easiest to recognise. Afterwards everything looks like business.

<viz opAml>

### Step 3. Who really stands behind it?
Company K belongs 60% to L and 40% to M. L belongs half to Ms A and half to a foundation. M belongs 80% to Mr B.
%% Multiply along the chain
0.6\cdot0.5=30\% || Ms A: above 25%, therefore **beneficial owner**.
0.4\cdot0.8=32\% || Mr B: as well.
0.6\cdot0.5=30\% || The foundation: *who controls it?* As long as this is unknown: **no account**.
%%
Look for a **person of flesh and blood**, not for a company.

### Step 4. Not everyone in the same way
A pensioner and a casino with fifty foreign companies need different examinations (**risk-based**). For politicians, high-risk countries and complicated structures: where does the *wealth* come from, and a member of senior management has to sign.

### Step 5. The most important question when opening an account
"What do you need it for?" Without an *expectation* (salary, 3,000 a month) nothing can later be called unusual.

### Step 6. Suspicion
A suspicion is enough, proof is not needed. Report it to the authority. And **do not tell the customer** (*tipping off* is a crime). Quality is measured not by the number of reports but by: how many of the alarms were useful, how quickly, how large is the backlog?

### Step 7. The large cases resemble one another
A small, distant branch with **astonishing profits**. A computer system that is not connected to headquarters. An employee who has warned three times. And everyone thought somebody else was responsible. (In one of the largest cases, about 200 billion euros flowed through a branch with a few hundred employees.)

Terrorist financing is the reverse: *clean* money for a dirty purpose, small amounts. There, names and patterns betray more than sums.`,
      map: R`| With the water | Money laundering | Our number |
|---|---|---|
| Bucket of mud | cash from crime | 7.2 million a year |
| Eight streams | car washes | 3,000 a day each |
| Many pipes | rent, loan, "advice" | three countries |
| Fountain with a label | hotel | taxed profit |
| Whose spring is it? | beneficial owner | $0.6\cdot0.5=30\%$ |

**The Russian doll.** On the outside "Company K". Inside is L and M, inside L there is a foundation … Anyone can open the first doll. The rule says: go on opening until a *person* is inside, and multiply the shares as you go.

> Where the picture stops being true: mud is visible. Money has no colour. The clerk does not see dirt but only that something does *not fit*, and mostly there is a harmless explanation.`,
      check: R`?? A restaurant pays in the same amount every day, including the days on which it was closed. Which act?
+ Placement
- Integration
= Real takings fluctuate.
??
?? X owns 50% of Y, Y owns 40% of Z. Is X a beneficial owner of Z by shares?
- Yes, 50%
+ No, 20%, unless X controls it in another way
= But 50% of Y may mean control of Y. Then look more closely.
??
?? The customer asks why his transfer is taking so long. You have reported a suspicion. What do you say?
- The truth
+ Only that it is being processed, and nothing about the report
= Everything else would be tipping off.
??`,
      traps: R`Money laundering is about cash :: Only the beginning. The large sums move by invoice.
More reports are better :: A flood of worthless ones hides the important ones.
We know our customer :: Do you know who *owns* them, and what they *need* the account for?`,
      try: R`Firm P: 70% Q, 30% Ms C. Q: 45% Mr D, 55% Ms E. Who is a beneficial owner by the 25% threshold?
++ Solution
Ms C 30%: yes. Mr D 31.5%: yes. Ms E 38.5%: yes, and she also controls Q and through it P.
++`,
      sum: R`1. Laundering gives criminal money a legal story in three acts: placement, layering, integration.
2. The first act is easiest to notice, because takings do not fit the business.
3. Behind every company the bank must find the natural person who owns or controls it.
4. The effort follows the risk, and without an expectation nothing is unusual.
5. Suspicion must be reported without proof and without telling the customer.`,
      viz: { amWater: root => (() => Z.bars(root, { title: 'A car wash and its bank account', note: 'A real car wash takes 1,000 a day, in the rain much less.', max: 6500, sliders: [['m', 'Mud added a day', 0, 5000, 250, 3000, f(0)], ['n', 'Number of car washes', 1, 20, 1, 8, f(0)]],
        rows: v => [['Sunny day: paid in', 1000 + v.m, f(0)(1000 + v.m), C.hot], ['Rainy day: paid in', 150 + v.m, f(0)(150 + v.m), C.bad], ['Rainy day: an honest car wash', 150, '150', C.ok]],
        out: v => `<span>Per year <b>${f(1)(v.n * v.m * 300 / 1e6)} million</b> disappears in this way. ${v.m < 800 ? 'With so little mud hardly anyone notices, but then one needs very many streams.' : `On a rainy day ${f(0)((150 + v.m) / 150)} times too much. It takes no computer to notice this, only somebody who looks out of the window.`}</span>` }))(), opAml: root => W(root, 'The journey of a banknote', 'How easy is it to notice?', [
        ['The suitcase', 'Cash smells.', 'Cash', 'very easy', 100],
        ['The car wash', '4,000 a day, summer and winter. A clerk who knows the street notices it.', 'Placement', 'easy', 75],
        ['Rent, loan, advice', 'Three countries, three invoices. Each on its own looks normal.', 'Layering', 'difficult', 30],
        ['The hotel', 'A taxpayer with a good reputation, who sponsors the football club.', 'Integration', 'hardly', 8]]) }
    },
    fraud: {
      before: R`- Money laundering: [AML](@op:aml) (not necessary).`,
      ask: R`A bank's computer raises **900 alarms** a day. One examiner manages **30**. The bank has **22** examiners. **What does the desk look like after three months, and why is this no problem of staff only? Somewhere in the pile lie 300 real frauds.**`,
      like: R`**The kitchen sink.** 900 plates arrive a day, and 660 get washed. 240 stay behind. Not a disaster, you will catch up tomorrow. But tomorrow another 240 stay behind. After three months the kitchen is full to the ceiling, **although everyone worked hard every day**. And somewhere down there, between the plates, lie the knives you are looking for.

<viz frSink>`,
      steps: R`### Step 1. The arithmetic of the backlog
%% Every day a little more
22\cdot30=660 || So many are examined.
900-660=240 || Are left over, *every day*.
240\cdot65=15{,}600 || After three months.
2\%\cdot15{,}600\approx300 || At a hit rate of 2% so many real cases are in the pile, weeks old. **The money is gone.**
%%
> **Capacity is part of the control.** An alarm that nobody reads is not an alarm.

<viz opQueue>

### Step 2. What helps, and what is forbidden?
| Way | Effect |
|---|---|
| 8 more people | the pile stops growing, but does not get smaller |
| Better rules: threshold for harmless groups higher | −25% alarms, −2% hits |
| Most dangerous first instead of oldest first | the largest frauds are found |
| **Raise all thresholds until the staff is sufficient** | **forbidden**, without knowing what one no longer sees |

So test samples *below* the threshold: what would we have missed?

### Step 3. The opponent thinks
Fraud differs from all other operational risks: there is someone on the other side who *learns* from your controls. A fire does not read your fire regulations.
| Inside | Outside |
|---|---|
| hidden trades, forged expenses | stolen cards, false documents |
| collusion with customers | **the customer transfers the money themselves**, deceived on the telephone |

The last one is growing fastest. For the computer everything looks genuine: the right customer, the right device.

### Step 4. The triangle
**Pressure** (debts), **opportunity** (nobody looks), **justification** ("they underpay me"). As a company you can hardly influence the first, a little the third, and the second *very much*. So: separate duties, compulsory holidays, second signature.

### Step 5. How much may one annoy honest people?
%% 1 million payments a day, 100 of them fraudulent
80\text{ stopped},\quad2{,}000\text{ honest ones as well} ||
\frac{2{,}000}{80}=25 || For every fraud, 25 honest customers are disturbed.
%%
Too many? It depends on *how*. A question in the app takes ten seconds. A blocked card at an airport in Brazil loses you the customer.

### Step 6. The story that repeats itself
Quick growth. The control department does not grow at the same rate. Weaknesses are known, deadlines pass. The supervisor criticises, in private. A backlog. A public penalty. And then the most expensive part: looking through years of old transactions again (**look-back**). The repair costs several times the penalty.

### Step 7. It has been discovered. What now?
Secure evidence. Freeze the money, for minutes count. Are there more? Repair the control *and* ask: who could have noticed it? And do not let the culprit go quietly "with a good reference". Everyone in the building is watching.`,
      map: R`| At the sink | Alarms | Our number |
|---|---|---|
| Plates coming in | alarms a day | 900 |
| Plates washed | capacity | $22\cdot30=660$ |
| Left behind | backlog a day | 240 |
| Up to the ceiling | after 65 days | 15,600 |
| Knives in the pile | real frauds | about 300 |

**The goalkeeper and the penalty taker.** Lightning does not care where you put the lightning conductor. A penalty taker does: if you always dive to the left, from tomorrow on he will shoot to the right. Fraudsters read your rules. That is why a rule against fraud ages, and one against fire does not.

> Where the picture stops being true: plates do not run away. The money behind an unread alarm has gone after two days, so it would be better to wash the *sharpest* things first than the oldest.`,
      check: R`?? 30 examiners instead of 22 are hired. What happens to the old pile?
- It disappears
+ It stays: capacity is now exactly 900
= To reduce it one needs more than the inflow.
??
?? A cashier never takes a holiday. Diligent?
- Certainly
+ Possibly somebody who must not be absent, otherwise it would come out
= That is why there are compulsory holidays.
??
?? Which control helps most against "the boss is calling, transfer it immediately"?
+ Call back on a known number
- A longer password
= The attack is aimed at the human being, not at the computer.
??`,
      traps: R`More alarms mean more safety :: Beyond the capacity they mean less.
Fraudsters are strangers :: Many of the most expensive ones had worked there for years and were well liked.
The customer transferred it themselves, so it is their problem :: In more and more countries the bank has to compensate.`,
      try: R`600 alarms a day, 15 people with 32 each, hit rate 3%. (a) Backlog after 50 days? (b) Real cases in it? (c) How many alarms fewer, in per cent, would be needed?
++ Solution
1. $(600-480)\cdot50=6{,}000$.
2. 180.
3. 20%.
++`,
      sum: R`1. If more alarms arise than can be examined, the pile grows every day and real cases grow old in it.
2. Thresholds may be changed only if one has tested what one no longer sees.
3. In fraud there is an opponent who learns from the controls.
4. Of pressure, opportunity and justification a company can mainly influence opportunity.
5. Every control also disturbs honest people, and how it disturbs them is a decision.`,
      viz: { frSink: root => (() => Z.tub(root, { title: 'The pile in the sink', note: 'Full to the brim means 20,000 unread alarms.', sliders: [['a', 'Alarms a day', 300, 1200, 10, 900, f(0)], ['n', 'Examiners', 10, 45, 1, 22, f(0)], ['d', 'Working days', 0, 130, 1, 65, f(0)]], buttons: [['From the first day', (s, show, go) => { s.d.value = 0; show(); go({ d: 65 }, 2200); }]],
        level: v => Math.max(0, v.a - 30 * v.n) * v.d / 20000, inflow: v => [`${f(0)(v.a)} a day`, v.a / 1200], outflow: v => [`read: ${f(0)(Math.min(v.a, 30 * v.n))}`, Math.min(v.a, 30 * v.n) / 1200],
        out: v => { const p = Math.max(0, v.a - 30 * v.n) * v.d; return `<span>Unread: <b>${f(0)(p)}</b>, among them about ${f(0)(.02 * p)} real frauds. ${v.a <= 30 * v.n ? 'The pile no longer grows. But one that is already there does not get smaller by itself.' : `${Math.ceil(v.a / 30) - Math.round(v.n)} more people, or ${f(0)(100 * (1 - 30 * v.n / v.a))}% fewer false alarms, and it stands still.`}</span>`; } }))(), opQueue: root => G(root, 'The pile on the desk', 'Unexamined alarms', { x: [0, 65, 'Working days'], y: [0, 17000, 'Alarms'] }, [
        ['22 people', d => 240 * d, 'As it is', '15,600 after three months.'],
        ['30 people', d => d < 20 ? 240 * d : 4800, 'Eight more from day 20', 'The pile no longer grows. But it is not getting smaller.'],
        ['Better rules (−25% alarms)', d => d < 20 ? 240 * d : Math.max(0, 4800 + 15 * (d - 20)), 'Better rules instead', '675 alarms for 660 places: almost balanced, with the same people.'],
        ['Both', d => d < 20 ? 240 * d : Math.max(0, 4800 - 225 * (d - 20)), 'Both', 'After 21 days the desk is empty. Only now can one say that the control works.']]) }
    },
    third: {
      before: R`- Resilience: [operational resilience](@op:resil).`,
      ask: R`Your bank's core system runs at a provider. The contract can be terminated with **6 months'** notice. Moving to another one takes **18 months**. **What happens if the provider gives notice tomorrow? And who pays if it loses your customers' data?**`,
      like: R`**The driver with your child in the car.** You give your child a lift with somebody else. You have handed over *driving*. If something happens, nobody will accept the sentence "but I wasn't driving". **The task can be handed over, the child remains yours.** So you ask beforehand: does he have a licence, belts, and what if he falls ill on Thursday?

And then there is the gap:

<viz thGap>`,
      steps: R`### Step 1. The sentence from which everything follows
> You can hand over the **work**, but not the **responsibility**.

If the provider loses the data, the *bank's* name is in the newspaper, and the supervisor writes to the *bank*.

### Step 2. The gap
%% The true time of leaving
18-6=12\text{ months} || For a year you depend on the goodwill of a partner from whom you have just separated.
%%
What would have helped? One line in the contract: *assistance for 24 months after termination*. At the beginning it costs nothing. In a dispute it is priceless.

<viz opExit>

### Step 3. Not all 2,000 suppliers are equally important
| | Easy to replace | Hard to replace |
|---|---|---|
| **Critical** | alternative kept ready | **core system: board, exit plan, joint exercises** |
| **Not critical** | standard contract | avoid dependence |

Perhaps 50 belong in the critical row. Whoever treats all alike treats the important ones too lightly.

### Step 4. The invisible concentration
Five different providers. All five rent computers from the same cloud. **You do not have five suppliers but one.** So ask: *who are your suppliers?* (**fourth parties**)

### Step 5. The clauses for the bad day
| Clause | Without it … |
|---|---|
| Service levels with penalties | "as quickly as possible" cannot be enforced |
| Right to audit | you have to believe everything |
| Report of incidents within 24 hours | your own deadline passes while you know nothing |
| Data: where, whose, returned, deleted | the provider has you in its hand |
| Subcontractors only with consent | somebody you do not know has your data |
| Liability | usually limited to *one year's fee*: 2 million, for damage of 200 |

### Step 6. Three cases
**Target, 2013**: the attackers came in with the access of the *heating engineer*. 40 million card numbers. *Every access counts.*
**SolarWinds, 2020**: the poisoned update came through a trusted channel, to 18,000 customers.
**Morgan Stanley**: old computers were given to a cheap removal firm. They were sold on the internet, *with the customers' data*. Well over 100 million in penalties. *The end counts as well.*
In all three cases nobody had asked: "**What could this supplier do to us in the worst case?**"

### Step 7. Beforehand, during, afterwards
*Before*: why are we doing this, and can we still judge the work ourselves later? *During*: monthly figures, a visit every year, by people who understand the subject. *Afterwards*: an exit plan that has been played through at least once on paper.`,
      map: R`| With the child | Outsourcing | Our number |
|---|---|---|
| Driving | task | the core system |
| Child | responsibility | cannot be handed over |
| How long until you have another driver | moving | 18 months |
| "From Thursday on I can't" | notice period | 6 months |
| Standing in the rain | gap | $18-6=12$ |

**Five taxis, one garage.** You have the numbers of five taxi firms, so nothing can go wrong. All five have their cars repaired and refuelled at the same garage. If it burns down, you have the numbers of five firms. Ask not only for your suppliers but for *theirs*.

> Where the picture stops being true: another driver can be found tomorrow. Moving a bank's core system is more like moving house with a hundred thousand lodgers while they are asleep.`,
      check: R`?? Which supplier deserves the most attention?
- The most expensive one
+ The one whose failure would hit customers and who is hard to replace
= Price says little. The heating engineer was cheap.
??
?? A provider refuses the right to audit: "nobody else asks for that". What do you do?
+ For a critical service: do not sign
- Accept a certificate
= A certificate says what was tested. Ask what was *not* tested.
??
?? The provider becomes insolvent. What is most urgent?
- Damages
+ Access to data and continued operation
= That is why data belong in a standard format and copies in your own hands.
??`,
      traps: R`Outsourced means it is no longer our risk :: The work is gone, the risk has changed.
A large provider is safe :: Large ones fail too, and then for all at the same time.
The contract is a matter for lawyers :: They write it. What has to be in it, the department must know.`,
      try: R`Notice 9 months, migration 14, assistance after termination 3. (a) Gap? (b) What would you negotiate?
++ Solution
1. $14-9-3=2$ months.
2. At least 6 months of assistance: a reserve for the unexpected.
++`,
      sum: R`1. The work can be handed over, the responsibility cannot.
2. The true time of leaving is the time of migration, not the period of notice.
3. Effort depends on how critical a service is and how hard it is to replace.
4. Different suppliers may depend on the same fourth party.
5. The contract is written for the bad day, and the relationship ends only when the data have been deleted.`,
      viz: { thGap: root => (() => Z.bars(root, { title: 'The provider gives notice tomorrow', note: 'Months. How long are you without a net?', max: 38, sliders: [['m', 'You need for moving', 1, 36, 1, 18, f(0)], ['k', 'Notice period', 0, 24, 1, 6, f(0)], ['h', 'Help after the end, by contract', 0, 24, 1, 0, f(0)]],
        rows: v => { const g = Math.max(0, v.m - v.k - v.h); return [['Moving takes', v.m, f(0)(v.m), C.soft], ['Covered: notice period', v.k, f(0)(v.k), C.water], ['Covered: help after the end', v.h, f(0)(v.h), C.ok], ['Without a net', g, f(0)(g), g ? C.bad : C.ok]]; },
        out: v => { const g = Math.max(0, v.m - v.k - v.h); return `<span>${g ? `<b>${f(0)(g)} months</b> in which you depend on the goodwill of somebody you have just quarrelled with.` : 'No gap. One line in the contract has done this.'}</span>`; } }))(), opExit: root => W(root, 'The provider gives notice', 'Months', [
        ['The contract', 'After six months the provider may switch off.', 'Notice', '6', 33],
        ['Reality', 'Choose, negotiate, transfer data, test, changeover.', 'Migration', '18', 100],
        ['The gap', 'A year without a contract. At what price? At any price.', 'Gap', '12', 67],
        ['With one line in the contract', 'Six months of notice and 24 of assistance: a reserve of a year.', 'Assistance', '+24', 100]]) }
    },
    invest: {
      before: R`- Clients and their risk: [private clients](@wealth:client) (helpful).`,
      ask: R`Mrs K is **68**. She has **90,000** in savings and needs **400 a month** from it. An adviser recommends a note on three shares: "**7% interest!**" If the weakest share falls by more than 40%, she bears its entire loss. She signs. **Was this allowed? And would it have been if she had asked for it herself?**`,
      like: R`**The mushroom seller and the pensioner.** She wants something light for supper. He recommends the most beautiful mushroom he has: "Tastes seven per cent better!" In very small print: "Poisonous if the summer was dry." Neither can tell by looking at it. **He knows it, she does not, and the truth comes only after six years.** An apple seller needs few rules, a mushroom seller many.

Would she notice the difference between the promise and what is in it?

<viz ivMush>`,
      steps: R`### Step 1. Why more rules than for apples?
With an apple you see immediately whether it is fresh. With a structured bond you see it after six years. **One side knows more, and the truth comes late.** From these two facts follow all the rules of this chapter.

### Step 2. Does it suit her? Three questions
| Question | Mrs K | |
|---|---|---|
| Knowledge and experience? | savings accounts and bond funds | ✗ |
| Can she bear the loss? | 40% of 90,000 is 36,000: seven years of what she lives on | ✗ |
| Does it fit her aim? | needs income every month, the coupon is conditional | ✗ |

%% What she really needs
400\cdot12=4{,}800\;\Rightarrow\;\frac{4{,}800}{90{,}000}=5.3\% || Even this is ambitious without touching the capital. An honest conversation would begin here.
%%
Three times no: the recommendation was **not permitted** (**suitability test**).

### Step 3. And if she wants it herself?
Then the smaller test applies (**appropriateness**): only knowledge and experience. It is missing, so there has to be a clear warning, and then she may. What is *not* allowed: "please sign here that you wanted it yourself".

<viz opSuit>

### Step 4. Who deserves how much protection?
| | Who? | Protection |
|---|---|---|
| **Retail** | everyone else | full |
| **Professional** | institutions, large companies | reduced |
| **Counterparty** | banks, funds, states | minimal |

One can always ask for *more* protection. Less requires a test.

### Step 5. Who pays the adviser?
If the manufacturer pays 3% commission, it is easy to guess what will be recommended. So in Europe (**MiFID II**): independent advisers may take no commission, and all costs must be shown in euros. The manufacturer must also say *for whom* a product was made, and *for whom not* (**target market**). In this case it would have said: "not for people who live on their capital".
In the USA (**Regulation Best Interest**): the seller must put the client's interest first, but remains a seller. A registered adviser has the stricter duty of a trustee.

### Step 6. The pattern of the great scandals
| Case | Core |
|---|---|
| Payment protection insurance, UK | sold to people who could *never* claim. 38 billion pounds repaid |
| Swiss franc loans, Central Europe | instalments +50% after the franc rose. Nobody had explained it |
| Minibonds, Hong Kong | complicated debt "like a savings account" |

> High margin + sales targets + complicated product + trusting customers.

Any compliance department can search for exactly this combination. In its own house.

### Step 7. What compliance does, and does not do
Advises *beforehand*, monitors, trains, reports directly to the board. It does not take over the responsibility: **whoever sells is answerable for it.**`,
      map: R`| At the stall | Investor protection | Our number |
|---|---|---|
| Something light for supper | aim | 400 a month |
| Never picked mushrooms herself | knowledge, experience | none |
| Has only this one supper | ability to bear losses | 36,000 is seven years |
| He recommends it | suitability test | three times ✗ |
| She insists on it herself | appropriateness, warning | then she may |

**The doctor and the patient's order.** If you *ask the doctor*, they must look at everything and may only prescribe what helps. If you go to the *chemist* and say "that one there", they check only whether you know what it is, and warn you. Two roles, two standards. It is forbidden for the doctor to say: "Just sign that you wanted it yourself."

> Where the picture stops being true: after the mushroom you feel ill the same night. With a structured note the seller has long since received his commission, and works somewhere else.`,
      check: R`?? A retired physics professor with 3 million wants to buy options without advice. What is needed?
+ The appropriateness test, and possibly a warning
- The full suitability test
= No recommendation, so only knowledge and experience count.
??
?? Which product would you examine first as a compliance officer?
- The best-selling savings account
+ The one with the highest margin per customer
= See the pattern.
??
?? The client signs "I understand all the risks". What is this worth?
- It protects the bank
+ Little, if the recommendation was unsuitable
= The duty lies with the adviser and cannot be signed away.
??`,
      traps: R`A signature makes a sale correct :: It proves that somebody signed.
Suitable means that it will earn money :: It means that it fits the client, on the day of the recommendation, whatever happens afterwards.
A warning in the small print is enough :: The rule says: clear, and not misleading.`,
      try: R`Mr L, 45, engineer, 200,000 in savings, secure income, experience with share funds, wants to retire at 65. Recommended: 30,000 in a broad emerging markets fund. Suitable?
++ Solution
Knowledge: yes. Ability to bear losses: 15%, income secure: yes. Aim: 20 years: yes. Suitable. It must be written down *why*, and the costs shown in euros.
++`,
      sum: R`1. Financial products need more rules, because one side knows more and mistakes show up late.
2. A recommendation must fit knowledge, ability to bear losses, and aims.
3. Without a recommendation only knowledge is tested, and if it is missing there must be a warning.
4. Commissions steer advice, so they are restricted and have to be disclosed.
5. Scandals follow a pattern of high margin, sales pressure, complexity and trust.`,
      viz: { ivMush: root => (() => Z.bars(root, { title: 'What happens to her 90,000?', note: 'After six years, coupons included. If the weakest share falls by more than 40%, she bears its entire loss.', max: 135, sliders: [['w', 'The weakest of the three shares', -90, 40, 1, -45, v => sg(0)(v) + '%'], ['c', 'Coupons really paid (of six)', 0, 6, 1, 3, f(0)]],
        rows: v => { const k = v.w < -40 ? 90 * (1 + v.w / 100) : 90, c = 90 * .07 * v.c; return [['Capital back, thousand', k, f(1)(k), k < 90 ? C.bad : C.ok], ['Coupons', c, f(1)(c), C.hot], ['What she would have needed: 400 a month', 28.8, '28.8', C.water]]; },
        out: v => { const k = v.w < -40 ? 90 * (1 + v.w / 100) : 90, c = 90 * .07 * v.c; return `<span>${v.w < -40 ? `<b>${f(0)(90 - k)} thousand lost.</b> One of three shares was enough.` : 'It went well. That does not make it suitable.'} The best possible result: 127.8. The worst: almost nothing.</span>`; } }))(), opSuit: root => W(root, 'Three questions about Mrs K', 'A single "no" is enough', [
        ['Does she understand it?', 'She does not know what "worst of three" means. Do you?', 'Knowledge', 'no', 20],
        ['Can she bear it?', 'If one of the shares halves: −45,000. That is nine years of her supplement.', 'Loss', 'no', 100],
        ['Does it do what she needs?', 'She needs 400 on the first of each month, not perhaps 7% in a year.', 'Aim', 'no', 40]]) }
    },
    valid: {
      before: R`- Models that estimate default: [scoring](@credit:scoring).`,
      ask: R`A model predicted **30** defaults among 1,000 customers. **47** occurred. The developer says: "Bad luck." You are the examiner. **Is it bad luck, or is the model wrong? And what exactly is wrong with it?**`,
      sym: R`z | Test value | Deviation from the forecast in standard deviations.
n | Number of customers | In the class.
p | Forecast probability | Default probability given by the model.`,
      like: R`**The weather forecaster on the witness stand.** He said "8% chance of rain" two hundred times. So it should have rained on 16 days. It rained on **27**. "Bad luck!" One can check that. Let two hundred days with a real 8% chance pass, over and over again: how often does chance produce 27?

<viz vaRain>`,
      steps: R`### Step 1. Your job
A developer loves their model. That is human. So somebody else has one task: **try to prove that it is wrong.** If this fails, one may trust it. For that you need competence, independence, and enough weight for your "no" to count (**effective challenge**).

### Step 2. Look at the classes
| Class | Customers | Forecast | Actual |
|---|---|---|---|
| A (1%) | 500 | 5 | 6 |
| B (3%) | 300 | 9 | 14 |
| C (8%) | 200 | 16 | **27** |

%% Luck or not?
z=\frac{\text{actual}-\text{expected}}{\sqrt{n\,p\,(1-p)}} || How many standard deviations away?
\text{A}:\frac{6-5}{2.2}=0.45\qquad\text{B}:\frac{14-9}{2.95}=1.7 || A: quite normal. B: borderline.
\text{C}:\frac{27-16}{3.84}=2.9 || **Not bad luck.** This happens by chance about twice in a thousand.
%%

<viz opVal>

### Step 3. What exactly is wrong?
Two different questions:
- **Does it sort correctly?** A 1.2%, B 4.7%, C 13.5%: yes, the order is right (**discrimination**).
- **Is the level right?** No, far too low (**calibration**).
Like a thermometer that always shows 5 degrees too little: you can still tell the warmer day. *Diagnosis:* probably estimated in good years. *Remedy:* recalibrate, and until then a surcharge.

### Step 4. The other four blocks
1. **Idea**: does the theory fit the *purpose*? A model for calm markets is not suited to a stress test.
2. **Data**: do they describe today's customers? Was 2009 removed "as an outlier"?
3. **Programme it again**, independently. Errors in the code are more frequent than errors in the theory.
4. **Compare and torture it**: another model; interest of −1%, volatility of 200%. A price must not become negative.

### Step 5. Not every model deserves the same effort
Capital, derivatives prices: everything, every year. A planning aid in a spreadsheet: a look every three years. The prerequisite is a *list* of all models, including the spreadsheet that only Peter understands.

### Step 6. A finding needs five things
Description, effect in *money*, urgency, a name, a date. Results: approved, approved *with conditions*, rejected.

### Step 7. Models that learn by themselves
Additional questions: is there a simpler one that is almost as good? Then take it. What decided in *this one* case? Does it discriminate through the postcode? Did information from the future slip into the data? With language models examine the *use*: fixed questions with known answers, and a human being wherever a mistake is expensive.
> The most frequent finding is not a wrong formula. It is: nobody knows any more *why* it was done this way.`,
      map: R`| With the weather | Model validation | Our number |
|---|---|---|
| "8%" on 200 days | forecast for class C | $200\cdot8\%=16$ |
| Days on which it rained | defaults | 27 |
| Usual ups and downs | $\sqrt{n\,p\,(1-p)}$ | 3.84 |
| How unusual | $z=\frac{27-16}{3.84}$ | 2.9 |
| Rain on "80%" days more often than on "8%" days | discrimination | the order is right |
| Rain exactly as often as said | calibration | the level is too low |

**The watch that is five minutes slow.** It does not stand still and does not jump, it is just slow. That is easy to correct: add five minutes. A watch that sometimes runs faster and sometimes slower cannot be saved. *A wrong level is repairable, a wrong order is not.* So first ask which of the two it is.

> Where the picture stops being true: rainy days are almost independent of each other. Defaults are not: in a recession they come together, so 27 may be bad luck after all, but bad luck of a kind the model should have known.`,
      check: R`?? Forecast 2% for 400 customers, 11 defaults. z?
- 0.4
+ 1.1
= (11 − 8)/√(400 · 0.02 · 0.98) = 3/2.8. No reason for alarm.
??
?? With 20 customers and 2 defaults instead of 1 the test finds nothing. What does it prove?
- That the model is good
+ Nothing: with so few data almost everything passes
= Absence of evidence is not evidence.
??
?? Staff correct the model's result in 30% of cases. What do you do?
+ Find out who is right more often, the staff or the model
- Forbid it
= Either the model or the staff has a problem.
??`,
      traps: R`Validated means correct :: It means: no serious error has been found so far, for this purpose.
A purchased model is the vendor's responsibility :: It is the user's.
A model with better figures on old data is better :: Perhaps it has only memorised them: [overfitting](@ml:basics).`,
      try: R`Class: 250 customers, forecast 4%, 17 defaults. (a) Expected? (b) z? (c) Verdict?
++ Solution
1. 10.
2. $7/\sqrt{9.6}=2.26$.
3. Too low with about 98% certainty: look for the reason, surcharge in the meantime.
++`,
      sum: R`1. Validation is the attempt by independent people to prove that a model is wrong.
2. A test shows whether a deviation is still chance.
3. Distinguish whether the model sorts correctly and whether its level is right.
4. Idea, data, recalculation, comparison and outcome are five separate examinations.
5. Effort depends on importance, and the most frequent deficiency is missing documentation.`,
      viz: { vaRain: root => (() => Z.cloud(root, { title: 'Bad luck, or a wrong forecast?', note: 'Each dot is one attempt in which the forecast was right. The line is what really happened.', x: [0, 45, 'number of events', [0, 10, 20, 30, 40]], sliders: [['n', 'Days (customers)', 50, 400, 10, 200, f(0)], ['p', 'Forecast', 1, 20, 1, 8, v => f(0)(v) + '%'], ['k', 'Really happened', 0, 45, 1, 27, f(0)]], dist: v => ({ m: v.n * v.p / 100, s: Math.sqrt(v.n * v.p / 100 * (1 - v.p / 100)), k: v.k }),
        out: v => { const m = v.n * v.p / 100, s = Math.sqrt(m * (1 - v.p / 100)), z = (v.k - m) / s; return `<span>Expected ${f(1)(m)}, usual fluctuation ±${f(1)(s)}. Distance: <b>${f(1)(z)} standard deviations</b>. ${Math.abs(z) > 2.6 ? '<b>Not bad luck.</b>' : Math.abs(z) > 1.6 ? 'Borderline: look more closely.' : 'Quite normal.'}</span>`; } }))(), opVal: root => { const d = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / 2.5066; G(root, 'Is 27 still chance?', 'Class C: 200 customers, forecast 8%', { x: [0, 40, 'Number of defaults'], y: [0, .11, 'Probability'], vline: 27 }, [
        ['If the model is right', x => d(x, 16, 3.84), 'The forecast', 'Between 9 and 23 defaults would be normal. 27 lies far outside.'],
        ['If the true rate is 13%', x => d(x, 26, 4.76), 'Another explanation', 'With a rate of 13%, 27 is quite ordinary. This is the much more plausible story.']]); } }
    },
  });
})();
