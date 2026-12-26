/* Vezetett leckék a gépi tanulás moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, E = Math.exp, max = Math.max;
  KT.lessons('ml', {
    basics: {
      before: R`- Percentages and averages.

Nothing else is needed. This is the first lesson on machine learning.`,
      ask: R`A bank has data on 1,000 finished loans, and **50** of them were not repaid. A program has learned from older loans and now predicts for each of the 1,000 whether it will fail. The salesman says proudly: **"Our program is right in 95% of all cases!"** Would you buy it?`,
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
      viz: { mlFit: root => KT.tools.curves(root, 'More freedom, better model?', 'Error depending on the freedom of the model (typical course)', { x: [1, 12, 'Freedom of the model'], y: [0, 10, 'Error'], zero: false }, [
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
      viz: { mlVote: root => KT.tools.walk(root, 'Five opinions about one customer', 'Income 35, debt 43%; the bar shows how close to certain the method is', [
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
      viz: { mlPca: root => { let D; const mk = () => { let s = 5; const u = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.28318 * u()); return Array.from({ length: 140 }, () => { const l = g() * 6.89, z = g() * 1.58; return [(l - z) / 1.41421, (l + z) / 1.41421]; }); };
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
      viz: { mlLearn: root => KT.tools.curves(root, 'Downhill in the fog', 'Error depending on the weight, and the path of learning', { x: [0, 2, 'Weight'], y: [-.6, 4, 'Error'], fx: v => v.toFixed(1) }, [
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
