/* Gépi tanulás és adattudomány: alapelvek, felügyelt és felügyelet nélküli módszerek, neurális hálók, szövegfeldolgozás, nyelvi modellek. */
KT.theory('ml', {
  sym: [
    ['\\lambda', 'Penalty strength', 'How strongly large coefficients or complexity are punished; chosen by validation.'],
    ['TP', 'True positives', 'Cases of the class sought that were recognised.'],
    ['FP', 'False positives', 'False alarms: cases wrongly assigned to the class.'],
    ['TN', 'True negatives', 'Cases correctly recognised as not belonging to the class.'],
    ['FN', 'False negatives', 'Missed cases.'],
  ],
  mods: {
    basics: {
      t: 'What machine learning is, and what it is not', d: 'types of learning, training and test, overfitting, bias and variance, evaluation',
      x: String.raw`
## From the ground up
How do you explain to a computer what a cat looks like? You could write rules: ears pointed, whiskers, four legs. It'll fail with the first cat curled up asleep. Or you show it 100,000 pictures marked "cat" or "not a cat" and let it find the rules by itself. That is **machine learning**: not programming the solution but the *search* for a solution.

**Three ways of learning**, as with children. *With a teacher* (**supervised**): examples with solutions: this borrower paid, that one didn't. *Without a teacher* (**unsupervised**): only data; find groups and patterns yourself: which customers resemble one another? *By trying* (**reinforcement**): act, receive reward or punishment, improve: this is how one learns to ride a bicycle, and how a program learned chess.

**The main problem is learning by heart.** A pupil who learns the answers to last year's exam by heart gets 100% on last year's and fails this year's. A flexible model can do that too: it remembers every coincidence in the data (**overfitting**). Therefore data are divided: one part to learn (training), one to decide between variants (validation), one that nobody touches until the end (test). Only the last counts. The opposite mistake: too simple a model that doesn't even understand the training (**underfitting**).

**Finding the middle between the two is the whole art.** Technically this is called the *bias–variance trade-off*: simple models make the same mistake systematically, complicated ones a different one with every new sample.

**How does this differ from statistics?** Statisticians ask: *what's the relationship, and how certain is it?* Machine learners: *how good is the prediction on new data?* The first gives coefficients with explanations, the second often a black box that hits. In finance one should remain modest: there are few data (one history!), much noise, and opponents who react. What works with cat pictures works much less well with share prices: cats don't change their appearance because someone recognises them.

## In detail
In classical statistics a human being states the model ("return depends linearly on beta") and the data provide the numbers. In **machine learning** the algorithm also searches for the *form* of the relationship. The aim is a good prediction, less an explanation.

| | Statistics | Machine learning |
|---|---|---|
| Question | is the effect real? | how well does it predict? |
| Form | given | is found |
| Quality | t-value, $R^2$ | error on new data |
| Words | variable, coefficient | feature, weight; target, label |

## Three kinds of learning
Supervised learning :: Examples with the right answer (**labels**). Number as target: **regression**; category: **classification**. Predict defaults, prices, fraud.
Unsupervised learning :: No answers; the algorithm looks for structure. **Clustering** (groups) and **dimension reduction** (fewer variables).
Reinforcement learning :: An agent acts, receives rewards, and learns by trial and error. Trading, hedging, games.

In between: semi-supervised (few labels) and self-supervised (language models that predict the next word).

## Never test on what has been learnt
1. **Training set** (about 60%): estimates the parameters.
2. **Validation set** (20%): chooses the model and its **hyperparameters** (settings that are fixed before learning, such as the depth of a tree).
3. **Test set** (20%): used once, at the end, for an honest assessment.

**k-fold cross-validation:** divide the data into $k$ parts; each serves as validation once, the others as training; average the errors. Uses scarce data better. **For time series** order must be kept: always learn from the past and predict the future, otherwise information leaks (**look-ahead**).

## Overfitting: the main enemy
A flexible model can learn every example by heart including chance. It is brilliant in training and fails on new data.
$$\text{expected error}=\text{bias}^2+\text{variance}+\text{noise}$$
Bias error :: Model too simple, misses the pattern (**underfitting**). High error in training *and* test.
Variance error :: Model too flexible, reacts to accidents of the sample. Low error in training, high in test.
Base error :: Noise that no model can predict.

With growing complexity bias falls and variance rises; the best model lies in between. Remedies: more data, fewer features, **regularisation** (penalty for complexity), early stopping, averaging of many models.

Finance is particularly difficult: little signal, much noise, few independent data (one history), and relations that change *because* somebody trades on them.

## Evaluating a classification
!! Example: 200 loans, 50 of them defaulted
| | Predicted default | Predicted good |
|---|---|---|
| Actual default | TP 40 | FN 10 |
| Actual good | FP 20 | TN 130 |

- **Accuracy** $=\frac{170}{200}=85\%$. Misleading with rare events: whoever always says "good" reaches 75% here.
- **Precision** $=\frac{TP}{TP+FP}=66.7\%$: how many alarms are right? Important if false alarms are expensive.
- **Recall (sensitivity)** $=\frac{TP}{TP+FN}=80\%$: how many cases are found? Important if missing one is expensive.
- **F1** $=\frac{2\cdot P\cdot R}{P+R}=72.7\%$: harmonic mean of both.
- **False positive rate** $=\frac{FP}{FP+TN}=13.3\%$.
!!
**ROC curve and AUC:** recall against false positive rate for all thresholds; 0.5 is chance, 1 perfect. For regressions: RMSE (large errors weigh more), MAE.

## Preparing data
Cleaning (missing, wrong, duplicate values), **scaling** (standardise to mean 0 and deviation 1, or normalise to 0 to 1; indispensable for methods that measure distances), handling of outliers, **feature engineering** (forming new variables, e.g. ratios; one-hot encoding of categories), selection of features. This takes up most of the time in practice.

## Can it be explained?
Many methods are "black boxes". Aids: **feature importance** (how much worse without this variable?), partial dependence plots, SHAP values (contribution of each variable to a single prediction). A supervisor or a rejected customer may demand an explanation, so a somewhat less accurate but understandable model is often the better one.

## Judging a classifier
!! Example
1,000 loans, 60 defaults. Model flags 90, of which 42 rightly.
| | Default | No default |
|---|---|---|
| Flagged | 42 | 48 |
| Not flagged | 18 | 892 |
Accuracy $\frac{934}{1000}=93.4\%$: yet a model that always says "pays" has 94.0%! *Precision* $\frac{42}{90}=47\%$; *recall* $\frac{42}{60}=70\%$; $F_1=0.56$. If an overlooked default costs 40 and a wrongly refused loan 3: model $18\cdot40+48\cdot3=864$; without one 2,400. *The right yardstick is money.*
!!
Cross-validation :: Divide the data into ten parts, learn ten times on nine and test on the tenth. With time series: only test on *later* data.
ROC, AUC :: Share of hits against false alarms at every threshold; area 0.5 = coin, 1 = perfect.
` },
    supervised: {
      t: 'Supervised methods, one by one', d: 'ridge, LASSO, SVM, KNN, trees, random forest, boosting: idea, formula, strengths, weaknesses',
      x: String.raw`
## From the ground up
Every supervised method answers the question: "What will happen with this new case?" They differ in *how* they learn from old cases. It's like asking different people for advice.

**The accountant (penalised regression)** adds up points, but has to pay for every criterion used. So it keeps only what's really worthwhile. *LASSO* deletes the unimportant entirely, *ridge* only makes it smaller. Result: a short, understandable formula.

**The neighbour (K nearest neighbours)** looks for the seven most similar cases and does what happened to the majority. No theory at all. Works well if "similar" is properly defined, and gets lost with too many characteristics, because then everyone is far away from everyone.

**The border guard (support vector machine)** looks for the broadest possible strip separating the good from the bad. Only the cases on the edge of the strip count.

**The game of twenty questions (decision tree):** "Income over 30,000? Yes → existing debts over 40%? …" Everybody understands it; but it's moody: a few other data, and the tree looks different.

**The crowd (random forest):** hundreds of trees, each with other data and other questions; the majority decides. Individual moods cancel each other out. Less transparent, but much more reliable. **The learner from mistakes (boosting):** one small tree after another, each concentrating on what the previous ones got wrong. Often the winner in competitions with tables, and the quickest to learn by heart if not stopped.

**Which one?** Need reasons (e.g. for refusing a loan): accountant or a single tree. Want accuracy: crowd or boosting. Few data: simple methods. Always start with the simplest as a yardstick: often the complicated one is only 1% better, and then it's not worth it.

## Penalised regression
Ordinary regression with a hundred variables fits noise. A penalty keeps coefficients small:
$$\min\ \sum(Y_i-\hat Y_i)^2+\lambda\sum|b_j|\ \ (\text{LASSO}),\qquad \min\ \sum(Y_i-\hat Y_i)^2+\lambda\sum b_j^2\ \ (\text{ridge})$$
LASSO :: Sets unimportant coefficients exactly to **zero**: selects variables. Prefer it if only few variables are believed to matter.
Ridge :: Makes all of them smaller but keeps them. Good with strongly correlated variables.
Elastic net :: Mixture of both.

$\lambda=0$ is ordinary regression; with $\lambda\to\infty$ only the mean remains. The best value comes from validation. Variables must be standardised first, because the penalty depends on units. The constant is not penalised.

## k-nearest neighbours (KNN)
"Tell me who your neighbours are." A new case gets the majority label (or the average) of the $k$ most similar known cases. No training at all, any form of boundary is possible. **Small** $k$: overfitting; **large** $k$: smooth and coarse. Rule of thumb about $\sqrt n$, odd. Weaknesses: needs scaled data, slow with large data, fails with many dimensions, since then everything is far apart (**curse of dimensionality**).

## Support vector machine (SVM)
Separates two classes by the line (hyperplane) with the **widest margin** to the nearest points. Only these **support vectors** matter, so outliers far from the boundary do no harm. If a clean separation is impossible: **soft margin** allows errors for a penalty. With a **kernel** the data are mapped into a higher dimension, where a straight plane corresponds to a curved boundary. Good for many features and few data, e.g. texts.

## Decision trees (CART)
A sequence of questions: "Debt/income above 0.4?" → "Late payments?" → "Default". At each node the question is chosen which makes the groups purest.
$$\text{Gini}=1-\sum p_k^2,\qquad \text{entropy}=-\sum p_k\log_2p_k$$
!! Example
A node with 50 defaults and 50 good loans has a Gini of 0.5. A question divides it into (40, 10) and (10, 40): each has $1-0.8^2-0.2^2=0.32$. Gain: 0.18. The question with the largest gain is asked first.
!!
Advantages: easy to read, no scaling, interactions and non-linear effects are found automatically. Disadvantage: strong overfitting. Remedies: maximum depth, minimum number per leaf, **pruning** afterwards.

## Ensembles: many heads are better than one
Voting :: Different methods vote.
Bagging (bootstrap aggregating) :: Many trees, each on a bootstrap sample; average. Reduces *variance*.
Random forest :: Bagging, and in addition each split may use only a random selection of features. The trees become more different, so averaging helps more. Robust, few settings; hard to read.
Boosting :: Trees one after another, each correcting the errors of its predecessors. Reduces *bias*. AdaBoost weights the wrongly classified cases more heavily, **gradient boosting** learns the remaining residuals. Often the best result for tables; may overfit if it runs too long.

Averaging works because errors cancel. If $n$ predictions each have variance $\sigma^2$ and correlation $\rho$, the variance of the average is $\rho\sigma^2+\frac{1-\rho}n\sigma^2$: diversification, exactly as with portfolios.

## Logistic regression
Still the workhorse for yes/no questions: gives probabilities, is quick and explainable. Any more complicated method should first have to prove that it is better.

## Which one when?
| Situation | Choice |
|---|---|
| numerical target, roughly linear, many variables | LASSO, ridge |
| numerical target, complicated relations | random forest, boosting, neural network |
| yes/no, must be explained | logistic regression, single tree |
| yes/no, accuracy matters most | boosting, random forest |
| many features, few cases | SVM, LASSO |
| no labels | see unsupervised learning |

## How does a tree choose its question?
!! Example
100 customers, 20 defaults. Impurity (Gini) $2\cdot0.2\cdot0.8=0.320$. *Question A:* income low? yes 40 (16 defaults), no 60 (4): $0.4\cdot(2\cdot0.4\cdot0.6)+0.6\cdot(2\cdot0.0667\cdot0.9333)=0.192+0.075=0.267$. *Question B:* tenant? yes 50 (12), no 50 (8): $0.5\cdot0.365+0.5\cdot0.269=0.317$. A reduces impurity by 0.053, B by 0.003: A comes first.
!!
Hyperparameter :: What the model doesn't learn itself but is told (depth of the tree, penalty λ, number of neighbours): chosen on validation data.
Pruning, early stopping, regularisation :: Three words for the same thing: prevent learning by heart.
` },
    unsup: {
      t: 'Unsupervised learning: PCA and clustering', d: 'principal components with example, k-means, hierarchical clustering, uses in finance',
      x: String.raw`
## From the ground up
You move into a new office and find 5,000 unsorted photographs. No labels, nobody to ask. What do you do? You make piles: beach, mountains, family. No one told you which piles there should be: the photos themselves suggest them. **Unsupervised learning** does this with data. There's no right answer, only more or less useful orders.

**Two tasks.** *Make less*: a hundred characteristics that largely say the same thing → a few that contain the essentials (**dimension reduction**). *Make groups*: a thousand funds → five kinds (**clustering**).

**Principal component analysis (PCA)** is best understood through a shadow. A teapot has three dimensions, its shadow two. Turned cleverly, the shadow shows immediately: teapot. Turned badly: a circle. PCA finds the direction of light in which the shadow retains the most. For interest rates it turns out that a single direction ("all rise together") contains some 85 to 90% of all movements, the second ("short against long") 6 to 10%, the third ("middle against the ends") 1 to 3%. Thirty maturities, three numbers. Hence *level, slope, curvature*.

**K-means:** scatter five flags at random; each point goes to the nearest flag; each flag moves to the middle of its points; repeat until nothing changes. Quick, but the number of groups has to be specified, and the outcome depends on the start. **Hierarchical:** always join the two most similar, until all are one; the family tree shows every level, and you cut where it suits you.

**Before you start: same scale!** If one characteristic is measured in euros (thousands) and another in per cent, only the euros count.

**What's the use in finance?** Risk models with a few factors; portfolios diversified by behaviour rather than industry label; recognition of unusual transactions (belongs to no pile).

## Principal component analysis (PCA)
Ten interest rates almost always move together. In truth there are not ten sources of movement but two or three. PCA finds them.

**Idea:** look for the direction in which the data scatter most: that is the first **principal component**, a weighted sum of all variables. The second is the direction with the largest remaining variance that is uncorrelated with the first, and so on.

**Mathematically:** the **eigenvectors** of the covariance matrix are the directions (weights), the **eigenvalues** their variance. Share explained $=\frac{\lambda_k}{\sum\lambda_j}$.

!! Example: two rates
Changes of the two- and ten-year rate each have a variance of 1, correlation 0.8. The eigenvalues are $1+0.8=1.8$ and $1-0.8=0.2$. Directions: $(1,1)/\sqrt2$, both rise together (**level**), and $(1,-1)/\sqrt2$, they move apart (**slope**). The first explains $1.8/2=90\%$.
!!

For yield curves: level about 80 to 90%, slope up to 10%, curvature a few percent. For shares: the first component is the market, the next ones are industries.

**How many to keep?** *Scree plot*: where the curve bends; or as many as explain 85 to 95%. **Before:** standardise, otherwise the variable with the largest unit dominates. **Weaknesses:** components have no name of their own, only linear relations, weights change over time.

**Uses:** hedge with few instruments, scenarios for risk models, removal of multicollinearity before a regression, compression of features.

## k-means clustering
Divide the data into $k$ groups such that members of one group are similar.
1. Choose $k$ centres at random.
2. Assign each point to the nearest centre.
3. Move each centre to the mean of its points.
4. Repeat 2 and 3 until nothing changes.

It minimises the **within-cluster sum of squares (inertia)**. Distance: *Euclidean* (as the crow flies) or *Manhattan* (sum of the absolute differences). The result depends on the starting points, so run it several times. **Choosing** $k$: elbow method (where does inertia stop falling quickly?), **silhouette** (is each point closer to its own group than to the next one? from −1 to 1). Weaknesses: only roundish groups, sensitive to outliers and scale.

## Hierarchical clustering
Agglomerative (bottom-up) :: Each point is a cluster; the two most similar are merged until only one is left.
Divisive (top-down) :: Begin with one cluster and divide.

The result is a tree (**dendrogram**); where it is cut decides on the number of groups. Distance between groups: single (nearest members), complete (farthest), average linkage, Ward (least increase of variance).

## Use in finance
| Task | Method |
|---|---|
| grouping shares by behaviour instead of by official sector | clustering on correlations |
| comparing companies ("peers") | clustering on ratios |
| types of customers, of hedge funds | clustering |
| market regimes (calm, crisis) | clustering, hidden Markov models |
| unusual transactions, fraud | distance from all clusters (**anomaly detection**) |
| portfolios without inverting a covariance matrix | hierarchical risk parity |

> There is no "right" result without labels. A cluster is a suggestion. Whether it is useful is decided by whether it makes economic sense and remains stable in other data.

## K-means by hand
!! Example
Funds by volatility (%): 4, 5, 6, 14, 16, 21. Two groups, start at 4 and 5. Round 1: {4}, {5, 6, 14, 16, 21} → centres 4 and 12.4. Round 2: {4, 5, 6}, {14, 16, 21} (6 is nearer to 4) → 5 and 17. Round 3: no change. Finished. Sum of squared distances $2+26=28$. With three groups {4,5,6}, {14,16}, {21}: 4. With four: 2.5. The bend is at three: a reasonable number (**elbow method**).
!!
Eigenvalue, eigenvector :: Size and direction of a principal component. Share explained = eigenvalue ÷ sum of all.
Loading :: How strongly each original variable is contained.
` },
    neural: {
      t: 'Neural networks and reinforcement learning', d: 'neuron, layers, backpropagation, network types, exploration and exploitation, Q-learning',
      x: String.raw`
## From the ground up
A single nerve cell can do little: it receives signals, and if they're strong enough together, it fires. Eighty billion of them can write poetry. **Neural networks** imitate this idea in a very simplified way: simple calculating units, connected in layers. The first layer sees the raw numbers, the next simple patterns, the next patterns of patterns.

**What does a unit do?** Multiplies each input by a weight, adds everything up, and passes the result through a bend (**activation function**). Without the bend, a hundred layers would be no more than one single straight line; the bend enables curves. With enough units one can approximate *every* relationship: a mathematical fact that is simultaneously its strength and its danger (including learning noise by heart).

**How does it learn?** At first the weights are random and so are the answers. One measures the error, asks for each weight "would the error become smaller if you were a little larger or smaller?", and shifts all of them a tiny step in the right direction. Like someone in the fog feeling their way downhill with their feet (**gradient descent**). *Backpropagation* is merely a clever way of answering the question for millions of weights at once. After thousands of steps the network can do it.

**Special builds.** For pictures: the same small pattern detector glides over everything (convolution). For sequences: with memory (recurrent, LSTM). For language: each word looks at every other and decides who's important to it (*attention*, transformer): the basis of today's language models.

**Reinforcement learning** has no solution given, only a reward. The program tries, remembers what worked in which situation, and must balance: *use* the known (exploit) or *try* something new (explore)? In finance: splitting up large orders, hedging options with costs. The difficulty: in the real market one can't try things ten million times.

## One neuron
$$a=g\left(w_1x_1+w_2x_2+\dots+b\right)$$
Weighted sum of the inputs, plus a constant (**bias**), sent through an **activation function** $g$. With the logistic function a single neuron is precisely logistic regression.
!! Example
Inputs 0.8 and 0.5; weights 0.5 and −0.3; constant 0.1. Sum: $0.4-0.15+0.1=0.35$. Logistic function: $\frac1{1+e^{-0.35}}=0.587$.
!!

Sigmoid :: Between 0 and 1; for probabilities at the output.
Tanh :: Between −1 and 1.
ReLU :: $\max(0,x)$: simple, fast, standard inside networks.
Softmax :: Turns several outputs into probabilities that add up to 1.

Without a non-linear activation, any number of layers would only be one linear function.

## Networks
Input layer → one or more **hidden layers** → output layer. Each neuron receives the results of the previous layer. "Deep" means many layers: the first recognise simple patterns, later ones combine them. A network with one hidden layer can approximate any continuous function (**universal approximation**), but that does not mean that it can learn it from few data. Number of parameters: 10 inputs, one hidden layer with 20 neurons, one output: $10\cdot20+20+20+1=241$.

## Learning: backpropagation
1. **Forward:** calculate the output.
2. **Error:** loss function, e.g. squared error or cross-entropy.
3. **Backward:** use the chain rule to determine how much each weight contributed.
4. **Step:** $w_{new}=w_{old}-\eta\frac{\partial\text{loss}}{\partial w}$. $\eta$ is the **learning rate**: too large, it jumps around; too small, it takes for ever.
5. Repeat with small groups of data (**mini-batches**); a complete pass is an **epoch**.

Against overfitting: early stopping, **dropout** (randomly switching off neurons), penalties on weights, more data. Vanishing gradients in deep networks: ReLU, residual connections.

## Types
Feedforward (MLP) :: Tables, option prices, scoring.
Convolutional (CNN) :: Looks at small sections: images, order books.
Recurrent (RNN, LSTM) :: Has a memory: sequences, time series.
Transformer :: **Attention**: each word looks at all others and decides which are relevant. Basis of large language models.
Autoencoder :: Compresses and reconstructs; finds anomalies.
Generative adversarial network (GAN) :: One network forges, the other detects; produces synthetic data.

## Reinforcement learning
An **agent** is in a **state**, chooses an **action**, receives a **reward** and gets into a new state. It looks for a **policy** that maximises the sum of discounted rewards.

Exploration against exploitation :: Try something new or use what works? $\varepsilon$-greedy: with probability $\varepsilon$ a random action, otherwise the best known; $\varepsilon$ is reduced over time.
Q-value :: Expected total reward if one takes action $A$ in state $S$ and acts optimally thereafter.
Monte Carlo update :: $Q_{new}=Q_{old}+\alpha\,(R-Q_{old})$ with the total reward $R$ actually obtained in the episode.
Temporal difference (Q-learning) :: $Q_{new}=Q_{old}+\alpha\left[r+\gamma\max_{a}Q(S',a)-Q_{old}\right]$: uses the estimate of the next state, without waiting for the end.
Deep reinforcement learning :: A neural network takes the place of the table of Q-values.

!! Example: a slot machine with three arms
Averages so far: 1.2, 0.9, 1.5. With $\varepsilon=10\%$ play arm 3 with a probability of 93.3% (90% + a third of 10%), and the others with 3.3% each. If arm 3 now pays 0.5 with $\alpha=0.1$: new value $1.5+0.1\,(0.5-1.5)=1.4$.
!!

**In finance:** splitting large orders, hedging options with transaction costs, portfolio decisions over several periods. Difficulty: the agent needs very many attempts, and the market offers only one history. So one trains in simulations, and is then dependent on their quality.

## One step of learning
!! Example
One unit, no bend: $\hat y=wx$; $x=2$, truth 10; start $w=3$: $\hat y=6$; error² = 16. Slope of the error in $w$: $2(\hat y-y)x=-16$. Learning rate 0.05: $w=3+0.8=3.8$: $\hat y=7.6$, error² 5.76. Next: slope −9.6: $w=4.28$: 8.56: 2.07 … → 5. With learning rate 0.3: $w=7.8$: 15.6: error² 31: overshoots, gets worse. *Too small: takes for ever; too large: never arrives.*
!!
Epoch, batch, dropout :: One pass through all the data; group per step; randomly switching off units during learning, so that the network doesn't rely on individual ones.
` },
    text: {
      t: 'Big data, text and language models', d: 'the Vs, project steps, text preparation, bag of words, sentiment, embeddings, LLMs, dangers',
      x: String.raw`
## From the ground up
Most information about companies isn't in tables but in sentences: annual reports, news, telephone conferences, posts. A human being reads perhaps five reports a day. A computer reads a million, but doesn't *understand* them; it counts. The question of text analysis was for a long time: how far can you get by counting? Surprisingly far.

**From text to numbers in steps.** Break up into words, make everything lower case, remove "the" and "and", reduce to word stems ("rises, rose, rising" → "rise"). Then count: each document becomes a row with the frequency of each word (**bag of words**). Order is lost: "dog bites man" = "man bites dog". Rare words count for more than frequent ones (**TF-IDF**). Pairs of words ("not good") rescue some of the meaning.

**Mood (sentiment):** positive minus negative words. A trap: in everyday lists "liability", "tax", "crude" are negative; in finance neutral. So specialist dictionaries are needed.

**The leap: meaning as a place.** Instead of counting, each word receives a position in a space with several hundred dimensions, so that similar ones are close together (**embeddings**). Then you can calculate: king − man + woman ≈ queen. *Language models* go further: they've read a large part of the internet with a single task: guess the next word. In order to be good at this, they have had to learn grammar, facts and something that looks like reasoning.

**What are they useful for in finance?** Summarising, comparing contracts, answering questions about documents, writing code, extracting data. **What should one beware of?** They formulate the plausible, not the true: invented sources sound just like real ones. They may have seen the test before (**look-ahead**: a model trained in 2025 "predicts" 2023). They don't know today's news unless you give it to them. And whatever you type in may leave the company.

## What is "big"?
Volume, **velocity** (in real time), **variety** (tables, text, images, sound), and **veracity** (is it true?). Sources: exchanges, companies, individuals (posts, searches), machines and sensors (**internet of things**). **Alternative data**: satellite images of car parks, card payments, app usage. Questions before use: is it legal, does it contain personal data, how long is the history, and does it still contain an advantage if all competitors buy it?

## Steps of a project
| Tables | Text |
|---|---|
| 1. Define the task | 1. Formulate the problem |
| 2. Collect data | 2. Collect texts (**curation**) |
| 3. Clean and transform (**wrangling**) | 3. Clean and prepare |
| 4. Explore: charts, choose and form features | 4. Explore: frequencies, word clouds |
| 5. Train, tune, evaluate | 5. Train, tune, evaluate |

Tuning: **grid search** tries out combinations of hyperparameters. **Ceiling analysis** asks which part of a chain of models would bring most if it were perfect.

## Preparing text
1. **Clean:** remove HTML tags, unnecessary punctuation, numbers (or replace by a token), spaces.
2. **Lowercase.**
3. **Stop words** out: "the", "is". (Caution: "not" can be decisive.)
4. **Stemming** (cutting to the stem: "analys") or **lemmatisation** (dictionary form: "analyse").
5. **Tokenise:** divide into words.

Result: **bag of words**, the set of words regardless of order; as a table: **document-term matrix**. **N-grams** keep neighbours: "stock_market", "not_good".

**Which words matter?** Very frequent and very rare ones do not. **TF–IDF** $=\text{frequency in the document}\cdot\ln\frac{\text{number of documents}}{\text{documents with the word}}$ is large for words that are typical of this text. A word that occurs in 5 of 100 documents and makes up 2% of a text: $0.02\cdot\ln20=0.060$.

## Judging the tone
Dictionary method :: Count positive and negative words. General dictionaries fail in finance: "liability", "tax", "capital" are not negative there. Hence special lists (Loughran–McDonald).
Supervised learning :: Humans label some thousand sentences, a classifier learns.
Language models :: Understand context: "The loss was smaller than feared" is good news.

Uses: annual reports, press conferences, minutes of central banks, news, analysts' reports, complaints.

## From words to vectors
Embedding :: Every word becomes a point in a space with some hundred dimensions; words with similar meanings lie close together. "King − man + woman ≈ queen" became famous.
Contextual embedding :: The same word gets another vector according to the sentence ("bank" of a river, "bank" with money). BERT, FinBERT.
Large language model (LLM) :: A transformer with billions of parameters, trained to predict the next word on a huge quantity of text; then refined with examples and human feedback.

**Working with an LLM:** *prompt* (instruction), *few-shot* (some examples in the prompt), *fine-tuning* (further training on own data), *retrieval-augmented generation* (relevant documents are looked up first and handed over with the question, so the answer can cite its source).

## What can go wrong
- **Hallucination:** fluent, plausible, wrong. Numbers and quotations always have to be checked.
- **Look-ahead in backtests:** the model has read about the future while being trained: "predicting" 2020 with a model trained in 2023 proves nothing.
- Confidential data in public services.
- Bias from the training texts.
- Not reproducible: the same question, a different answer.
- **Herding:** if all use the same model, all react in the same way.
- Unclear responsibility. The person who signs remains responsible.

## Fintech around it
Robo-advisers (automated portfolios, fully digital or with human advisers), algorithmic trading, digital payments, credit scoring for people without a credit history, supervision by data analysis (**regtech, suptech**), distributed ledgers.

## TF-IDF calculated
$$\text{TF-IDF}=\frac{\text{occurrences in the document}}{\text{words in the document}}\cdot\ln\frac{\text{documents}}{\text{documents containing the word}}$$
!! Example
Report with 2,000 words; "growth" 20 times, in 900 of 1,000 reports: $0.010\cdot0.105=0.00105$. "Impairment" 6 times, in 50 reports: $0.003\cdot3.0=0.0090$: *nine times as important*, although it occurs more rarely.
!!
Prompt, context, retrieval :: The instruction; what the model can see at the moment; fetch relevant documents beforehand and hand them over: reduces invention.
Fine-tuning :: Continue training on one's own examples.
Alternative data :: Satellite images, card payments, app downloads: question of legality, personal data, and how long the advantage lasts.
` },
  },
});
