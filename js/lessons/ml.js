/* Vezetett leckék a gépi tanulás moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, max = Math.max;
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('ml', {
    basics: {
      before: R`- Percentages and averages.

Nothing else is needed. This is the first lesson on machine learning.`,
      ask: R`A bank has data on 1,000 finished loans, and **50** of them were not repaid. A program has learned from older loans and now predicts for each of the 1,000 whether it will fail. The salesman says proudly: **"Our program is right in 95% of all cases!"** Would you buy it?`,
      like: R`In the **desert** a man earns his living as a weather forecaster. Every evening he says: "No rain tomorrow." He is right on 95 days out of 100. Is he a good forecaster? He has never said anything that would have helped anybody. On the five days when it matters he is always wrong.

The salesman with his 95% may be this man. So the first question about every model is: **how good would somebody be who knows nothing?**

Set how rare the failures are and how good the program is, and compare it with the man in the desert:

<viz mlDesert>`,
      steps: R`### Step 1. What does "learning" mean here?
Nobody wrote rules into the program. It was shown old loans together with their outcome, and it looked for patterns that separate the bad ones from the good ones. This is **supervised learning**: examples with solutions. If there were no solutions and the program only sorted similar customers together, it would be **unsupervised**. If it learned by trying and being rewarded, it would be **reinforcement learning**.

### Step 2. Look at the four boxes, not at one number
The program flags 80 loans as dangerous. 40 of them really failed.
| | Really failed | Really repaid | Sum |
|---|---|---|---|
| **Flagged** | 40 (hit) | 40 (false alarm) | 80 |
| **Not flagged** | 10 (missed) | 910 (right) | 920 |
| **Sum** | 50 | 950 | 1,000 |

%% Four questions to the table
\frac{40+910}{1{,}000}=95\% || How many answers are right? This is **accuracy**, the number of the salesman.
\frac{950}{1{,}000}=95\% || And if we simply say "nobody fails"? Also 95%! This program is useless, and its accuracy is the same.
\frac{40}{50}=80\% || How many of the bad loans are found? This is **recall**.
\frac{40}{80}=50\% || How many of the alarms are right? This is **precision**.
%%
The program is worth something, but not because of the 95%. Whether you buy it depends on what a missed failure costs and what a false alarm costs.

### Step 3. The question that matters more: on which data?
Were the 1,000 loans among those from which the program learned? Then the numbers say nothing. A pupil who knows last year's exam by heart gets full marks on it. The program can do the same: with enough freedom it remembers every coincidence. This is **overfitting**.

So split the data *before* learning:
1. **Training set**: from this the program learns.
2. **Validation set**: with this you choose between variants.
3. **Test set**: this stays in the drawer until the very end and is used **once**.

### Step 4. How much freedom is good?
<viz mlFit>

If the model is too simple, it makes the same mistake again and again (**bias**). If it is too free, it follows chance and looks different with every sample (**variance**). The best model lies in between, and only new data show where.

### Step 5. Why finance is harder than cat pictures
There are millions of cat pictures but only one history of the stock market. A share price contains far more chance than pattern. And a cat does not change its face because somebody recognises it. Markets do: a pattern that many people know disappears.`,
      map: R`| In the desert | Machine learning | Our number |
|---|---|---|
| Rain | the loan fails | 5% |
| "Never any rain" | predicting "nobody fails" | accuracy 95% |
| Rain that was announced | recall | 80% |
| Announced rain that really came | precision | 50% |

**The pupil who learns by heart.** Before the exam one pupil learns the answers of all old exams by heart. In a test with *the old questions* full marks, with new questions helpless. Another has understood three rules and makes a few mistakes in both. The second one is the model you want. *Overfitting* is learning by heart, and the **test set** is the exam with new questions. Whoever has seen it before the exam can only cheat himself.

**The tailor.** A suit that is cut to every fold of your body on one afternoon fits perfectly on this afternoon. After dinner it no longer does. A sack fits always and never. Bias is the sack, variance is the suit that is too tight. A good tailor leaves a little room.

> Where the picture stops being true: the desert stays a desert. On the stock market the climate changes *because* people act on the forecast.`,
      check: R`?? A program for detecting fraud never misses a fraud, but nine out of ten alarms are false. What is true?
- High precision, low recall.
+ High recall, low precision.
- High accuracy, low recall.
= It finds everything (recall 100%), but only 10% of the alarms are right (precision 10%). If checking an alarm is cheap, this may be fine.
??
?? A model has an error of 1% in training and 25% in the test. What has happened?
- Underfitting.
+ Overfitting.
- The test set is wrong.
= It has learned the training data by heart. Remedies: a simpler model, more data, or a penalty for complexity.
??
?? You test 40 variants on the test set and report the best result. What is the problem?
+ The test set has become a part of learning, and the result is too good.
- There is none, the test set was never used for training.
= With 40 attempts one looks good by chance. For choosing there is the validation set.
??`,
      traps: R`A high accuracy means a good model :: Compare it with the simplest rule, such as "nobody fails". With rare events this rule is hard to beat.
More data always help :: More *independent* data. Ten copies of the same year are still one year.
The model has found a cause :: It has found a pattern. Whether the pattern still holds if you act on it is another question.
In time series the split can be random :: Then the program learns from the future. Train on earlier years, test on later ones.`,
      try: R`Of 2,000 payments 20 are fraudulent. A program gives 60 alarms, 15 of them right. Calculate accuracy, recall and precision, and compare with the rule "no fraud anywhere".
++ Solution
1. Missed: 5. False alarms: 45. Right without alarm: $2{,}000-60-5=1{,}935$.
2. Accuracy $(15+1{,}935)/2{,}000=97.5\%$. The simple rule: 99%!
3. Recall $15/20=75\%$, precision $15/60=25\%$.
4. The program is "worse" in accuracy and still useful, because it finds three quarters of the frauds with 60 checks.
++`,
      sum: R`1. Machine learning searches for the rules itself, from examples with solutions, from data without solutions, or by trial and reward.
2. One number is not enough to judge a classifier: look at hits, misses and false alarms.
3. Only results on data that the model has never seen count.
4. Too simple models err systematically, too free ones learn chance by heart.
5. In finance there is little data and much noise, and the patterns react to being used.`,
      viz: { mlDesert: root => Z.bars(root, { title: 'The program and the man in the desert', note: 'He always says: nobody fails. Out of 1,000 loans.', max: 100, sliders: [['b', 'Loans that fail', 1, 50, 1, 5, v => f(0)(v) + '%'], ['r', 'Failures found (recall)', 0, 100, 5, 80, v => f(0)(v) + '%'], ['w', 'Good loans flagged by mistake', 0, 30, 1, 4, v => f(0)(v) + '%']],
        rows: v => { const h = v.b * v.r / 100, w = (100 - v.b) * v.w / 100, a = 100 - w - (v.b - h), p = h + w > 0 ? 100 * h / (h + w) : 0; return [['Right answers of the man in the desert', 100 - v.b, f(0)(100 - v.b) + '%', C.soft], ['Right answers of the program', a, f(0)(a) + '%', C.water], ['Failures that the program finds', v.r, f(0)(v.r) + '%', C.ok], ['Alarms that are right (precision)', p, f(0)(p) + '%', C.hot]]; },
        out: v => { const h = v.b * v.r / 100, w = (100 - v.b) * v.w / 100, a = 100 - w - (v.b - h); return `<span>${a < 100 - v.b - .5 ? 'By accuracy the man in the desert wins, although he is useless.' : a < 100 - v.b + .5 ? 'By accuracy both are equally good. This shows how little accuracy says.' : 'Now the program is better even by this measure.'}</span>`; } }), mlFit: root => KT.tools.curves(root, 'More freedom, better model?', 'Error depending on the freedom of the model (typical course)', { x: [1, 12, 'Freedom of the model'], y: [0, 10, 'Error'], zero: false }, [
        ['Error on training data', x => 8 * E(-.35 * (x - 1)) + .2, 'What the program sees', 'The more freedom, the smaller the error on the data from which it learns. At the end almost zero. This looks wonderful.'],
        ['Part of chance that is learned', x => .055 * (x - 1) ** 2, 'What it learns by heart', 'But with more freedom it also learns the coincidences of this sample.'],
        ['Error on new data', x => 8 * E(-.35 * (x - 1)) + 1.2 + .055 * (x - 1) ** 2, 'What counts', 'The error on new data first falls and then rises again. The best freedom is in the middle, here at about 6. Only a validation set shows it.']]) }
    },
    supervised: {
      before: R`- Training and test data, overfitting: [what machine learning is](@ml:basics).`,
      ask: R`A small bank remembers six customers:

| Customer | Income (thousand) | Debt (% of income) | Repaid? |
|---|---|---|---|
| A | 20 | 50 | no |
| B | 25 | 20 | yes |
| C | 30 | 60 | no |
| D | 45 | 30 | yes |
| E | 50 | 70 | no |
| F | 60 | 40 | yes |

A new customer has an income of **35** and debts of **43%**. **Will this customer repay?** We ask five methods. They will not agree.`,
      like: R`You are looking for a restaurant in a foreign town, and five friends advise you, each in their own way.

- The **neighbour** says: "Look at who is most like you and go where they go." (Nearest neighbours)
- The **questioner** asks one question after another: "Fish or meat? Cheap or dear?" (Decision tree)
- The **accountant** gives points and adds them up. (Regression, support vector machine)
- The **strict accountant** wants a fee for every point you want to include. (LASSO)
- The **crowd** lets a hundred questioners vote, each of whom knows only a part of the town. (Random forest)

For most evenings they agree. The interesting evenings are the others. Move the new customer around on the map of the bank and watch when the advisers begin to quarrel:

<viz mlFriends>`,
      steps: R`### Step 1. The neighbour: who is most similar?
Measure the distance to each old customer. So that both columns count equally, use steps of 10 for both.
%% Distance to customer D
\frac{45-35}{10}=1.0,\qquad\frac{30-43}{10}=-1.3 || Difference in income and in debt.
\sqrt{1.0^2+1.3^2}=1.64 || Distance as on a map, by Pythagoras.
\text{D }1.64,\ \text{A }1.66,\ \text{C }1.77,\ \text{B }2.51,\ \text{F }2.52,\ \text{E }3.09 || All six in order.
%%
The three nearest are D (repaid), A and C (not repaid). Two to one: **will not repay**. This is **k-nearest neighbours** with k = 3. With k = 1 the answer would have been the opposite!

### Step 2. The questioner: which question separates best?
Try all possible questions. "Is the debt above 45%?" separates the six customers perfectly: A, C, E on one side, B, D, F on the other. No question about income can do this. The new customer has 43%: **will repay**. This is a **decision tree**, here with a single question.

### Step 3. The accountant: a score
Give points: debt minus half of income.
%% A straight line as a border
\text{A }40,\ \text{C }45,\ \text{E }45 || The bad ones have high scores.
\text{B }7.5,\ \text{D }7.5,\ \text{F }10 || The good ones have low scores.
\frac{40+10}{2}=25 || Border in the middle between the two groups. A method that looks for the widest gap between them is the **support vector machine**.
43-0.5\cdot35=25.5 || The new customer: just above the border, **will not repay**.
%%
A **logistic regression** also works with a score and turns it into a probability, here just above 50%.

### Step 4. The strict accountant
Does the second column help at all? **LASSO** asks for a fee for every column used. Debt alone already separates the groups, so income is dropped. **Ridge** makes both weights smaller but keeps both. Both protect against overfitting.

### Step 5. The crowd
A single tree is moody. Leave out customer F, and perhaps another question is best. So let hundreds of trees vote, each of them with a random part of the customers and columns: a **random forest**. Suppose 56 of 100 trees say "will not repay". **Boosting** also uses many small trees, but one after another, each trying to repair the mistakes of the previous ones.

<viz mlVote>

### Step 6. What do you learn from the disagreement?
Not that some methods are bad. The customer lies **at the border**, and an honest answer is "about fifty-fifty". Where all methods agree, you can trust them. Where they disagree, a human being should look.`,
      map: R`| Friend | Method | Says about (35; 43) |
|---|---|---|
| Neighbour with one acquaintance | k-nearest, k = 1 | repays |
| Neighbour with three | k = 3 | does not repay |
| Questioner | decision tree at 45 | repays |
| Accountant | score 25.5 against 25 | does not repay |
| Crowd | random forest | 56 of 100 say no |

**A straight fence through a field.** The support vector machine stands before a field with white and black sheep and puts up a fence between them, so that the strip on both sides is *as wide as possible*. Only the sheep closest to the fence decide where it stands. These are the support vectors. All others may walk about as they like.

**Bagging and boosting** are two ways to use many weak helpers. *Bagging* asks a hundred people at the same time and takes the average, like guessing the weight of an ox at a fair. *Boosting* works like a relay of teachers: each one practises with the pupil only what went wrong with the one before.

> Where the picture stops being true: a friend can tell you *why*. The crowd of 500 trees cannot, and in some countries a bank must give a rejected customer a reason.`,
      check: R`?? What happens to k-nearest neighbours if income is entered in euros (35,000) and debt in percent (43)?
- Nothing.
+ Only income counts, because its differences are so much larger.
- Only debt counts.
= A difference of 1,000 euros is then "larger" than one of 40 percentage points. So bring all columns to the same scale first.
??
?? A regulator demands a reason for each rejected loan. Which method fits best?
+ A single small tree or a short score.
- A random forest with 500 trees.
- Boosting.
= The first can be read aloud: "because your debts are above 45%". The others are usually more accurate, but cannot be explained in one sentence.
??
?? What does LASSO do that ridge does not?
- It uses squared weights.
+ It sets unimportant weights exactly to zero.
- It needs no data.
= So LASSO also chooses the columns. Ridge only makes all weights smaller.
??`,
      traps: R`The most complicated method wins :: Often the simple one is only slightly worse. Always start with it as a yardstick.
k = 1 is the most accurate :: It follows every single coincidence. A larger k is calmer, but too large a k no longer sees any differences.
A tree with perfect separation is a good tree :: With six customers it is easy to be perfect. Only new customers show whether 45% is a real border.`,
      try: R`Another customer: income 55, debt 48%. What do (a) the tree, (b) the score and (c) the three nearest neighbours say?
++ Solution
1. Tree: 48 is above 45, so "will not repay".
2. Score: $48-27.5=20.5$, below 25, so "will repay".
3. Distances: F $\sqrt{0.5^2+0.8^2}=0.94$, D $\sqrt{1^2+1.8^2}=2.06$, E $\sqrt{0.5^2+2.2^2}=2.26$. Two repaid, one did not: "will repay".
++`,
      sum: R`1. Supervised methods learn from solved cases, but each has its own idea of what counts as similar.
2. Neighbours vote, trees ask questions, scores draw a line, and support vector machines look for the widest gap.
3. Penalties such as LASSO and ridge keep a model small and protect against learning by heart.
4. Many trees together are more stable than one: a forest votes, boosting corrects mistakes step by step.
5. Start with a simple method, compare on new data, and look closely where the methods disagree.`,
      viz: { mlFriends: root => { const P = [[20, 50, 0], [25, 20, 1], [30, 60, 0], [45, 30, 1], [50, 70, 0], [60, 40, 1]]; Z.bars(root, { title: 'Ask four friends', note: 'To the right: will repay. To the left: will not repay. The length shows how sure the friend is.', signed: true, max: 1, sliders: [['x', 'Income (thousand)', 15, 65, 1, 35, f(0)], ['y', 'Debt, % of income', 15, 75, 1, 43, f(0)]],
        rows: v => { const D = P.map(p => [Math.hypot(p[0] - v.x, p[1] - v.y), p[2]]).sort((a, b) => a[0] - b[0]), k1 = D[0][1] ? 1 : -1, k3 = (D[0][1] + D[1][1] + D[2][1]) * 2 / 3 - 1, t = v.y > 45 ? -1 : 1, c = (25 - (v.y - .5 * v.x)) / 20; return [['Neighbour: the most similar one', k1], ['Neighbour: the three most similar', k3], ['Questioner: debt above 45?', t], ['Accountant: debt minus half of income', max(-1, Math.min(1, c || .001))]].map(([n, x]) => [n, x, x > 0 ? 'repays' : 'does not', x > 0 ? C.ok : C.bad]); },
        out: v => { const D = P.map(p => [Math.hypot(p[0] - v.x, p[1] - v.y), p[2]]).sort((a, b) => a[0] - b[0]), A = [D[0][1] > 0, D[0][1] + D[1][1] + D[2][1] > 1, v.y <= 45, v.y - .5 * v.x < 25], n = A.filter(Boolean).length; return `<span>${n === 4 || n === 0 ? `<b style="color:${C.ok}">All agree.</b> Here you can rely on them.` : `<b>${n} of 4</b> say "repays". The customer lies at the border: a person should look.`}</span>`; } }); }, mlVote: root => KT.tools.walk(root, 'Five opinions about one customer', 'Income 35, debt 43%; the bar shows how close to certain the method is', [
        ['The neighbour', 'Two of the three most similar customers did not repay.', 'k-nearest neighbours: 2 of 3', 'no', 67],
        ['The questioner', '43% is below the border of 45%, but only just.', 'Decision tree: 43 < 45', 'yes', 52],
        ['The accountant', 'The score of 25.5 lies just above the border of 25.', 'Score: 25.5 > 25', 'no', 51],
        ['The strict accountant', 'Debt alone, border at 45.', 'LASSO: only debt', 'yes', 52],
        ['The crowd', '56 of 100 trees say no. This number is the most honest one, because it shows the doubt.', 'Random forest: 56 of 100', 'no', 56]]) }
    },
    unsup: {
      before: R`- Supervised learning works with solved examples: [what machine learning is](@ml:basics). Here there are no solutions.
- Average, variance and correlation.`,
      ask: R`Six funds have had these yearly costs in tenths of a percent: **2, 3, 4, 10, 12, 14**. Nobody tells you which kinds of funds exist. **How can a computer, which knows nothing about funds, discover that there are two kinds?**

And a second question: interest rates for 30 maturities move every day. **Must you really follow 30 numbers?**`,
      like: R`Empty a basket of **socks** onto the bed. Nobody has told you which kinds there are. Still you begin to make piles: dark ones here, coloured ones there. After a while you look at a pile and notice that one sock fits better on the other one. You move it. When nothing moves any more, you have finished. That is **k-means**.

The second half of the lesson is a **photograph**. You want to show a bicycle in *one* picture. From the front you see only a thin line. From the side you see everything that matters. The bicycle has three dimensions, the photo two, and hardly anything is lost, *if you stand on the right side*. PCA is the search for the best place to stand.

How good a single photo is depends on how strongly the numbers hang together:

<viz mlPhoto>`,
      steps: R`### Step 1. Making groups: guess, assign, move, repeat
Choose two starting points, even bad ones: 2 and 3.
%% k-means by hand
\{2\}\ |\ \{3,4,10,12,14\} || Each fund goes to the nearer point. Only the 2 is closer to 2.
2\ \text{ and }\ \frac{3+4+10+12+14}{5}=8.6 || Move each point to the average of its group.
\{2,3,4\}\ |\ \{10,12,14\} || Assign again: the middle between 2 and 8.6 is 5.3. Now 3 and 4 change sides.
3\ \text{ and }\ 12 || New averages.
\{2,3,4\}\ |\ \{10,12,14\} || Assign again: nothing changes. Finished.
%%
The computer has found cheap index funds and expensive active funds, without knowing the words. This is **k-means**. You had to tell it only one thing: that it should look for *two* groups.

### Step 2. Without saying how many
**Hierarchical clustering** starts with six single funds and always joins the two closest: first 2 and 3, then 4 joins them, then 10 and 12, then 14 joins, and at last the two large groups, at a great distance. The big jump in the last step shows that two groups are natural.

### Step 3. Making less: two numbers that say almost the same
Every day the two-year rate and the ten-year rate change. Both have a typical daily change of 5 basis points, and their correlation is 0.9. Turn your head and look along other directions:
%% Two new directions
\text{level}=\frac{x+y}{\sqrt2} || How much do both move together?
\text{slope}=\frac{y-x}{\sqrt2} || How much do they move against each other?
25\cdot(1+0.9)=47.5 || Variance of the level.
25\cdot(1-0.9)=2.5 || Variance of the slope.
\frac{47.5}{47.5+2.5}=95\% || The first direction alone contains 95% of all movements.
%%
You had two numbers, and one is almost enough. This is **principal component analysis (PCA)**: it finds the directions in which the data fluctuate most.

### Step 4. A single day
The two-year rate rises by 4, the ten-year rate by 5. Level: $9/\sqrt2=6.4$, slope: $1/\sqrt2=0.7$. In words: "Rates rose, and the curve became a tiny bit steeper." That is how traders talk, and PCA shows that they are right to talk this way.

<viz mlPca>

### Step 5. With 30 maturities
The same calculation with 30 rates gives a level (85 to 90%), a slope (6 to 10%) and a curvature (1 to 3%). Three numbers instead of thirty, and hardly anything is lost.`,
      map: R`| Socks and photo | Method | Our number |
|---|---|---|
| Piles | clusters | 2, 3, 4 and 10, 12, 14 |
| The typical sock of a pile | centre | 3 and 12 |
| "How many piles?" | the k you must choose | 2 |
| View from the side | first component, the level | 95% |
| What the photo does not show | second component, the slope | 5% |

**Turning your head.** The two rates are given as "two-year" and "ten-year". You look at the same cloud of points with your head tilted by 45 degrees and call the directions "both together" and "against each other". No number has been changed. Only the place from which you look is different, and suddenly almost everything lies on one line.

**An orchestra** plays 30 instruments. Whoever listens in the street does not hear 30 notes but "loud, bright, fast". Level, slope and curvature are these words for the yield curve.

**Describing wine.** You want to describe a hundred wines to a friend with *one* number each. Which one? Two demands seem sensible. The number should **differ a lot** between the wines ("is liquid" is true of all of them and tells nothing). And your friend should be able to **guess the rest** from it, such as colour, strength and age. The surprising thing about principal components is that both demands lead to the same number. You see it in our example: the first component carries 95% of the movement, and whoever knows only this one makes an error of exactly the remaining 5% when guessing the rest. (After [an answer on Cross Validated](https://stats.stackexchange.com/a/140579), told there at a family dinner.)

> Where the picture stops being true: with socks you see at once whether the piles make sense. The computer *always* finds two piles if you ask for two, even in a basket in which all socks are the same.`,
      check: R`?? You start k-means with other points and get other groups. What does this mean?
- The program has an error.
+ k-means can end in different places, so start it several times and keep the tightest result.
- There are no groups.
= It improves step by step and can get stuck. The result depends on the start.
??
?? The correlation between the two rates were 0 instead of 0.9. What would PCA bring?
- Even more.
+ Nothing: both directions would contain 50%.
= PCA saves something only if the data repeat themselves. Without correlation every number is news.
??
?? A fund is described by its size in millions and its costs in percent. What must you do before clustering?
- Nothing.
+ Bring both columns to the same scale.
- Delete the size.
= Otherwise the distance consists almost only of the size.
??`,
      traps: R`The groups found are true :: They are useful or not. With another number of groups or another measure of distance you get others.
The first component always has a meaning :: With interest rates it does. With other data it may be a mixture that nobody can name.
PCA selects the most important columns :: It *mixes* all columns into new ones. Selecting columns is what LASSO does.`,
      try: R`Points: 1, 2, 9, 11, 13. Two groups, start at 1 and 2. Carry out k-means.
++ Solution
1. Assign: {1} and {2, 9, 11, 13}. Averages: 1 and 8.75.
2. Middle: 4.875. Assign: {1, 2} and {9, 11, 13}. Averages: 1.5 and 11.
3. Middle: 6.25. Nothing changes. Finished.
++`,
      sum: R`1. Unsupervised learning looks for order in data without any given solution.
2. k-means repeats two steps: assign each point to the nearest centre, move each centre to the average of its group.
3. Hierarchical clustering joins the closest groups again and again and shows all levels in a tree.
4. PCA finds the directions with the largest fluctuation, so that a few numbers can replace many.
5. For interest rates level, slope and curvature are enough, and before any method all columns need the same scale.`,
      sym: R`x | Change of the two-year rate | In basis points on one day.
y | Change of the ten-year rate | In basis points on one day.`,
      viz: { mlPhoto: root => Z.bars(root, { title: 'How much fits into one photo?', note: 'Two interest rates, each with a typical daily change of 5 basis points.', max: 100, sliders: [['r', 'They move together (correlation)', -1, 1, .05, .9, f(2)]],
        rows: v => { const a = 50 * (1 + v.r); return [['Seen along "both together" (level)', a, f(1)(a) + '%', C.hot], ['Seen along "against each other" (slope)', 100 - a, f(1)(100 - a) + '%', C.water]]; },
        out: v => `<span>${Math.abs(v.r) < .15 ? 'A ball looks the same from every side: no photo is better than another, nothing can be left out.' : v.r > .8 ? 'One photo shows almost everything. You may throw the other away.' : v.r < -.8 ? 'Now the other side is the better place to stand.' : 'One photo is useful, but something important would be missing.'}</span>` }), mlPca: root => { let D; const mk = () => { let s = 5; const u = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.28318 * u()); return Array.from({ length: 140 }, () => { const l = g() * 6.89, z = g() * 1.58; return [(l - z) / 1.41421, (l + z) / 1.41421]; }); };
        const { draw, C1, C2, C4, n0 } = KT.tools; KT.tools.stepper(root, '140 days in one picture', 'Daily changes of two interest rates in basis points', [
          ['Every point is a day', 'To the right: the two-year rate rose. Upwards: the ten-year rate rose. The cloud is narrow, because both usually move together.'],
          ['The long direction', 'Along this line the points are spread most. It means "both by the same amount": the level. It contains about 95% of the fluctuation.'],
          ['The short direction', 'At right angles to it: one up, the other down. This is the slope. Hardly anything happens here, so you may leave it out if you only want a rough picture.']], (i, box) => { D = D || mk(); draw(box, { height: 270, x: { domain: [-20, 20], label: 'Two-year rate', format: n0 }, y: { domain: [-20, 20], label: 'Ten-year rate', format: n0 }, legend: [{ label: 'Days', color: C1 }, ...(i > 0 ? [{ label: 'Level', color: C2 }] : []), ...(i > 1 ? [{ label: 'Slope', color: C4 }] : [])], series: [{ type: 'points', data: D.filter(p => Math.abs(p[0]) < 20 && Math.abs(p[1]) < 20), color: C1, size: 2.5 }, ...(i > 0 ? [{ type: 'line', data: [[-17, -17], [17, 17]], color: C2, width: 3 }] : []), ...(i > 1 ? [{ type: 'line', data: [[-4, 4], [4, -4]], color: C4, width: 3 }] : [])] }); }); } }
    },
    neural: {
      before: R`- What training, error and overfitting mean: [what machine learning is](@ml:basics).
- The **slope** of a curve tells in which direction it goes down.`,
      ask: R`A calculating unit receives the number **2** and should answer **2**. It multiplies its input by a weight, and the weight is **0.5** at first. So it answers 1, which is wrong. **How does it find the right weight by itself, without anybody telling it?**

A language model does nothing else, only with hundreds of billions of weights.`,
      like: R`You stand in a strange **shower**. The water is too cold. You turn the tap a little and wait: *better or worse?* Better, so a little further. When it is nearly right, you turn only by a hair. Nobody has explained to you how the pipes run behind the wall. You only used two things: **how wrong is it now, and in which direction does it get better?**

This is how every neural network learns, only with billions of taps at the same time.

And everybody knows the mistake too: turn the tap *too far*, and it becomes too hot, then too cold, then much too hot. The **learning rate** is how far you turn. Try 0.05, then 0.2, then 0.26:

<viz mlShower>`,
      steps: R`### Step 1. One unit
A **neuron** does three things: multiply inputs by weights, add, and pass the sum through a bend. The most common bend is "negative numbers become 0", called **ReLU**.
$$\text{output}=\max(0,\ w\cdot x+b)$$
Here $w=0.5$, $x=2$ and $b=0$, so the output is 1.

### Step 2. How wrong is it?
Error = (output − target)² = $(1-2)^2=1$. Squared, so that too high and too low both count.

### Step 3. In which direction should the weight move?
Try a slightly larger weight: with 0.51 the output is 1.02, and the error is 0.9604. It has become smaller, so the direction is right. How steep is it?
%% One step of learning
2\cdot(1-2)\cdot2=-4 || Slope of the error: twice the error of the output, times the input. Per 1 of weight the error falls by about 4.
0.5-0.05\cdot(-4)=0.70 || Go a small step downhill. The 0.05 is the **learning rate**.
\max(0,\,0.70\cdot2)=1.40 || New output. The error has fallen from 1 to 0.36.
2\cdot(1.4-2)\cdot2=-2.4 || New slope: less steep, because we are closer.
0.70-0.05\cdot(-2.4)=0.82 || Next step. Output 1.64, error 0.13.
%%
After ten steps the weight is 0.997. Nobody has told the unit that the answer is 1. This is **gradient descent**: feel your way downhill in the fog.

<viz mlLearn>

### Step 4. Why the bend is needed
Without the bend, a hundred layers of multiplying and adding would be again only multiplying and adding: one straight line. With bends one can build shapes. Two units are enough for the distance from zero: $\max(0,x)+\max(0,-x)=|x|$. With many units one can come close to any curve.

### Step 5. From one weight to millions
In a network of several layers a weight at the front affects the error only through all the following layers. **Backpropagation** calculates the slope for all weights in one pass from back to front: each layer tells the one before it how much it contributed to the error. The rest is the same small step, repeated a very large number of times.

### Step 6. Learning without a solution
In **reinforcement learning** there is no right answer, only a reward. The program tries something, remembers what it brought in this situation, and must decide each time: *use* what has worked best so far, or *try* something new? Whoever never tries misses better ways. Whoever always tries never harvests.`,
      map: R`| In the shower | Neural network | Our number |
|---|---|---|
| Tap | weight $w$ | 0.5 at the start |
| Temperature you want | target | 2 |
| Temperature you feel | output | 1 at first |
| How wrong it is | error | 1 |
| "Warmer is better" | slope of the error | −4 |
| How far you turn | learning rate | 0.05 |
| Nobody turns any more | learned | $w\approx1$ |

**Downhill in the fog.** Another picture for the same thing: you stand on a mountain in the fog and want to go to the valley. You cannot see it. But you can feel with your foot where the ground falls, and take one step in this direction. The slope of the ground is the derivative. In steep places you take long steps, near the valley short ones, because the ground becomes flat there.

**Backpropagation is a complaint in a company.** The customer complains to the shop. The shop finds out how much of it was its own fault and passes the rest on to the warehouse, the warehouse to the factory. In one single round, from the back to the front, everybody learns what share they had. Nobody has to try out every screw of the factory.

**The bend (ReLU) is a valve:** it lets water through in one direction only. Pipes without valves can only make more or less of the same. With valves you can build a machine.

> Where the picture stops being true: in the shower there is one best temperature. A large network has countless valleys, and nobody knows whether the one it has found is the deepest.`,
      check: R`?? The learning rate is 0.3 instead of 0.05. What happens in the first step?
- The weight becomes exactly 1.
+ The weight jumps to 1.7, far beyond the goal.
- Nothing changes.
= 0.5 + 0.3 · 4 = 1.7. The output is 3.4, and the error of 1.96 is larger than before. Too large steps jump over the valley.
??
?? Why can a network with very many weights be dangerous?
- It calculates too slowly.
+ It can learn the training data including all coincidences by heart.
- It can only learn straight lines.
= Therefore one stops early, switches off random units during training (dropout), or adds a penalty for large weights.
??
?? What would a deep network without bends be able to learn?
+ Only straight-line relationships.
- Everything, only more slowly.
- Nothing.
= Straight lines put into straight lines give straight lines.
??`,
      traps: R`A neural network works like a brain :: It borrows the word and a rough idea. The learning process is quite different.
More layers are always better :: Only with enough data. With the short history of markets a small model usually wins.
The network finds the best solution :: It finds *a* valley. With other random starting weights it finds another one.
Reinforcement learning can simply practise on the market :: It would need millions of attempts, and each one costs money. So it practises in a simulation, and then it is only as good as the simulation.`,
      try: R`Input 3, target 6, weight 1, no bend needed, learning rate 0.02. Carry out one step. Is the error smaller?
++ Solution
1. Output 3, error $(3-6)^2=9$.
2. Slope: $2\cdot(3-6)\cdot3=-18$.
3. New weight: $1+0.02\cdot18=1.36$. Output 4.08, error $1.92^2=3.69$. Much smaller.
++`,
      sum: R`1. A neuron multiplies its inputs by weights, adds them up and passes the sum through a bend.
2. It learns by measuring the error and moving each weight a small step in the direction in which the error falls.
3. Backpropagation gives this direction for all weights of all layers in one pass from back to front.
4. The bends make curves possible, and many units can approximate any relationship, including pure chance.
5. In reinforcement learning rewards replace solutions, and the program must balance using and exploring.`,
      sym: R`w | Weight w | The number by which the input is multiplied. Learning means changing it.
x | Input x | The number that the unit receives.
b | Shift b | A number that is added. It moves the place of the bend.`,
      viz: { mlShower: root => { const w = v => { let x = .5; const H = []; for (let i = 0; i < Math.round(v.n); i++) { x -= v.l * 8 * (x - 1); if (Math.abs(x) > 50) break; H.push(x); } return x; }; Z.bars(root, { title: 'Turn the tap', note: 'The unit receives 2 and should answer 2. How warm is it after some turns?', signed: true, max: 5, sliders: [['n', 'Turns', 0, 20, 1, 0, f(0)], ['l', 'How far you turn (learning rate)', .01, .28, .01, .05, f(2)]],
        rows: v => { const x = w(v), o = max(0, 2 * x); return [['Temperature you want', 2, '2.00', C.ok], ['Temperature now', o, o > 50 ? 'very hot' : f(2)(o), C.hot], ['The tap (weight)', x, Math.abs(x) > 50 ? 'off the scale' : f(3)(x), C.water]]; },
        out: v => { const x = w(v); return `<span>${v.l > .25 ? `<b style="color:${C.bad}">Too far each time:</b> it swings more and more wildly.` : v.l > .125 ? 'You overshoot each time, but the swings become smaller.' : Math.abs(x - 1) < .01 ? `<b style="color:${C.ok}">Just right.</b>` : 'Step by step it gets warmer.'}</span>`; } }); }, mlLearn: root => KT.tools.curves(root, 'Downhill in the fog', 'Error depending on the weight, and the path of learning', { x: [0, 2, 'Weight'], y: [-.6, 4, 'Error'], fx: v => v.toFixed(1) }, [
        ['Error', w => (2 * w - 2) ** 2, 'The valley', 'The best weight is 1. But the program does not see the whole curve. It only feels the slope at the place where it stands.'],
        ['Slope at 0.5', w => 1 - 4 * (w - .5), 'First look', 'At 0.5 the ground falls steeply to the right. So a large step to the right, to 0.70.'],
        ['Slope at 0.7', w => .36 - 2.4 * (w - .7), 'Second look', 'Here it is less steep. So the next step is smaller, to 0.82. The steps become small by themselves near the bottom.'],
        ['Slope at 1.7', w => 1.96 + 5.6 * (w - 1.7), 'With a learning rate that is too large', 'The first step would have led to 1.7, on the other side and higher up. From there back again, and with an even larger rate it would never settle.']]) }
    },
    text: {
      before: R`- What training data and overfitting are: [what machine learning is](@ml:basics).`,
      ask: R`Three headlines about one company:

1. "Profit rises strongly"
2. "Profit falls"
3. "Loss falls strongly"

**Can a program that only counts words tell which news is good?** Try it by hand, and you will understand both the power and the limits of text analysis.`,
      like: R`Tear up a **letter** into single words, throw them into a bag and shake it. Now give the bag to somebody and ask: was it a love letter or a reminder from the tax office? Surprisingly often the answer will be right: "darling" and "kiss" are words that do not appear in tax letters.

But ask whether the writer *was left or did the leaving*, and the bag cannot help. "I left you" and "you left me" give almost the same shreds.

That is the bag of words, with its strength and its limit. "Loss falls strongly" goes into the bag as good news and comes out as two bad words.`,
      steps: R`### Step 1. From words to a table
Make everything lower case, cut into words, count.
| | profit | loss | rises | falls | strongly |
|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 0 | 1 |
| 2 | 1 | 0 | 0 | 1 | 0 |
| 3 | 0 | 1 | 0 | 1 | 1 |

This is the **bag of words**. The order is lost, as if one had shaken the words in a bag. In return every text has become a row of numbers with which any method can work.

### Step 2. Which words say something?
A word that appears everywhere distinguishes nothing. So rare words get more weight.
%% Weight of a word (IDF)
\ln\frac{3}{2}=0.41 || "profit" is in 2 of 3 texts: low weight.
\ln\frac{3}{1}=1.10 || "rises" is in 1 of 3 texts: high weight.
\ln\frac{3}{3}=0 || A word in all texts would count nothing at all.
\text{weight}=\text{frequency in the text}\cdot\ln\frac{\text{number of texts}}{\text{texts with the word}} || The rule is called TF-IDF.
%%

### Step 3. Judge the tone by counting
A list says: *profit, rises* are positive, *loss, falls* are negative.
| Headline | Positive | Negative | Tone |
|---|---|---|---|
| 1 | 2 | 0 | **+2** good, right |
| 2 | 1 | 1 | **0** neutral, wrong |
| 3 | 0 | 2 | **−2** bad, **quite wrong** |

A falling loss is good news! Counting sees two bad words and misses that they turn each other around.

### Step 4. First repair: pairs of words
Count pairs as well: "loss falls" is a word of its own and goes on the positive list, "profit falls" on the negative one. Now all three are right. But the list grows quickly, and every new phrase must be known in advance.

### Step 5. The leap: meaning as a place
Instead of a list, each word receives a **position** in a space, learned from millions of sentences: words that appear in similar surroundings lie close together. "Loss", "deficit" and "shortfall" become neighbours, although no letter agrees. This is an **embedding**. A **language model** goes one step further: it reads the whole sentence at once and learns by guessing the next word. To guess well after "The loss fell, so the share price …", it must have understood that this is good.

<viz mlText>

### Step 6. And what can go wrong?
- The model writes what is **plausible**, not what is true. Invented numbers look like real ones.
- It may have **seen the future**: a model trained in 2025 "predicts" the year 2023 brilliantly.
- Whatever you type in may **leave the company**.`,
      map: R`| Letter and town | Text analysis | Our example |
|---|---|---|
| Shreds in the bag | bag of words | order is lost |
| "Dear" is in every letter | common word, weight $\ln\frac33=0$ | says nothing |
| "Subpoena" is in few | rare word, weight 1.10 | says a lot |
| Two shreds glued together | pairs of words | "loss falls" |
| Address in a town | embedding | "loss" lives next to "deficit" |

**The map of a town of words.** Imagine that every word has an address. Words that keep the same company live in the same street: *loss, deficit, shortfall*. "Profit" lives in the opposite quarter. Even directions have a meaning: whoever walks from "Paris" to "France" and then walks the same way starting from "Rome" arrives at "Italy". Nobody has drawn this map by hand. It comes from millions of sentences, by watching which words are seen together.

**A language model is a very well-read parrot with a talent.** It has read almost everything and continues every sentence in the way that sounds most likely. To do this well, it has to grasp a great deal. But if the likely continuation is wrong, it says it with the same calm voice. So use it like an extremely quick assistant on the first day at work: impressive, polite, and every number must be checked.

> Where the picture stops being true: a parrot only repeats. A language model can build sentences that nobody has ever written, true ones and invented ones.`,
      check: R`?? In annual reports the word "liability" is counted as negative by a general word list. What is the problem?
+ In accounting it is a neutral technical term, so the list judges wrongly.
- The word is too rare.
- There is none.
= For finance one needs special lists. The same is true for "tax", "cost" or "crude".
??
?? A word appears in every document. What is its TF-IDF weight?
- The highest of all.
+ Zero.
- One.
= The logarithm of 1 is 0. The word distinguishes nothing.
??
?? A language model is tested on share returns of 2019 to 2022 and does brilliantly. What do you ask first?
- How many parameters it has.
+ Until when its training texts reach.
= If it has read texts from 2023, it already knows how the story ended. This is look-ahead bias.
??`,
      traps: R`Counting words is useless :: For many documents it is surprisingly good, fast, and everybody can check why a text got its score.
More text is better data :: A million copies of the same agency report are one piece of information.
A language model that sounds certain is certain :: The tone says nothing about the truth. Ask for the source and check it.`,
      try: R`Headlines: (1) "costs fall", (2) "costs rise", (3) "demand rises". Positive: *rise, rises, demand*. Negative: *fall, costs*. (a) Tone of each? (b) Which are judged wrongly? (c) Name two repairs.
++ Solution
1. (1) −2, (2) 0, (3) +2.
2. (1) is good news and gets −2, (2) is bad news and gets 0. Only (3) is right.
3. Use pairs ("costs fall" is positive), or a model that reads the whole sentence.
++`,
      sum: R`1. Before a computer can work with text, the text must become numbers, and the simplest way is counting words.
2. TF-IDF gives more weight to words that are rare across documents.
3. Counting misses negation and context, and pairs of words repair part of this.
4. Embeddings place words with similar meaning close together, and language models read whole sentences.
5. Language models produce plausible text, so sources, training date and confidentiality must be checked.`,
      viz: { mlText: root => KT.tools.walk(root, '"Loss falls strongly": four readers', 'From −2 (bad news) to +2 (good news)', [
        ['The counter', 'Two negative words: loss, falls. Judgement: bad news.', 'Word list', '−2', 0],
        ['The counter with weights', 'Rare words count more. "Loss" appears only here, so the judgement becomes even more certain, and it is still wrong.', 'Word list with TF-IDF', '−2', 0],
        ['The pair reader', 'It knows "loss falls" as an expression of its own.', 'Pairs of words', '+1', 75],
        ['The sentence reader', 'It takes "strongly" into account too: the loss falls *a lot*. This is very good news.'.replace('*a lot*', '<i>a lot</i>'), 'Language model', '+2', 100]]) }
    },
  });
})();
