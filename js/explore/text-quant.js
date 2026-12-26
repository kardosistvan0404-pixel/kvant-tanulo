/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ prob
A probability is a number between 0 and 1 that states how much one expects something. It can come from counting, from symmetry or from judgement. The important question is what it depends on: almost every probability is conditional.
1 :: "30% chance of rain" means: out of 100 such days it rains on about 30. It isn't refuted by one dry day, only by many forecasts compared with outcomes.
2 :: Addition ("or"), multiplication ("and"), complement, independence. Tree diagram for steps. Counting: combinations $\binom{n}{k}$ if order doesn't matter.
3 :: Expected value $E(X)=\sum p_ix_i$. Total probability: weighted over scenarios. Bayes: $P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}$. Default rate 2%, alarm in 90% of defaults and 10% of others: $\frac{0.018}{0.018+0.098}=15.5\%$.
5 :: Confusing $P(A\mid B)$ with $P(B\mid A)$; ignoring the base rate; treating dependent things as independent (defaults in a crisis); gambler's fallacy.
8 :: Bayes as a habit: start with the base rate, then update by how much more likely the new information is in one case than in the other.
@@ dist
A distribution says which values are possible and how likely each is. Whoever chooses one says something about the world: whether extremes occur, whether there's a lower limit, whether two sides are equal.
1 :: Random variable: number that depends on chance. Discrete (count) or continuous (measure). The distribution function gives the probability of being below a value.
2 :: Bernoulli and binomial (hits), Poisson (rare events), uniform, normal, lognormal (prices), exponential (waiting time), t, chi-square, F, beta, generalised Pareto.
3 :: Standardise: $z=\frac{x-\mu}{\sigma}$. Mean 8%, volatility 16%: probability of a loss $N(-0.5)=30.9\%$. Prices: $\ln S_T$ is normal with mean $\ln S_0+(\mu-\frac{\sigma^2}{2})T$.
4 :: Normal rules: 68% within one, 95% within two (1.96), 99.7% within three standard deviations. Quantile is the reverse question: which value belongs to 1%?
7 :: Returns approximately normal over months, with fat tails over days; prices lognormal; defaults Poisson or binomial; losses from operations heavy-tailed.
8 :: Choice in three questions: can the value be negative? Is it symmetrical? How often have extremes really occurred?
@@ mstat
A thousand returns can't be read, four numbers can: where's the middle, how much does it fluctuate, is it lopsided, how heavy are the ends? And for two series a fifth: do they move together?
1 :: Moments: mean, variance, skewness, kurtosis. The sample gives estimates, with an error of their own.
2 :: Position: mean, median, mode, quantile. Spread: range, mean absolute deviation, standard deviation, downside. Form: skewness, excess kurtosis. Together: covariance, correlation.
3 :: $s^2=\frac{1}{n-1}\sum(x_i-\bar x)^2$; $n-1$ since the mean was estimated from the same data. Per year: $\sigma\sqrt{252}$ from days, if they're independent. $r=\frac{s_{xy}}{s_xs_y}$.
4 :: Mean below median: left tail. Excess kurtosis of 5: extremes much more common than normal. Correlation 0.7: half (0.49) of variance shared.
5 :: One outlier pulls the mean; correlation doesn't see curves and isn't causality; averages of percentages mislead.
6 :: Jarque–Bera tests normality: $\frac n6\left(S^2+\frac{K^2}{4}\right)$, critical 5.99. Rank correlation and median are robust.
8 :: Always look at the picture first: four data sets with the same numbers can look completely different (Anscombe).
@@ multi
A portfolio is a sum of random variables. Its fluctuation depends less on the individual ones than on how they hang together, and that needs a table rather than a number: the covariance matrix.
1 :: Joint distribution → marginal (one alone) and conditional (one, given the other). Independent = the joint one is the product.
2 :: Covariance matrix, correlation matrix, conditional expectation, multivariate normal distribution (linear combinations remain normal).
3 :: $E(R_p)=w'\mu$, $\sigma_p^2=w'\Sigma w$. $n$ assets need $\frac{n(n-1)}{2}$ covariances: for 100 that's 4,950.
7 :: Safety first (Roy): choose the portfolio with the largest $\frac{E(R_p)-R_L}{\sigma_p}$: 9%, 12%, minimum 3%: 0.5, i.e. shortfall probability of 31%.
8 :: A valid matrix never gives negative variance (positive semi-definite). Estimates from few data violate practical sense: see [[rmt]].
@@ stable
Add up normal numbers and you get a normal number. There are other distributions with this property, but with tails so heavy that variance is infinite. For them the usual tools fail.
1 :: Stable: sum has the same shape, only stretched. Generalised central limit theorem: sums with heavy tails tend towards stable instead of normal.
2 :: Four parameters: $\alpha$ (tail, 2 = normal), $\beta$ (lopsidedness), scale, position. Cases with formula: normal, Cauchy ($\alpha=1$), Lévy ($\alpha=\frac12$).
3 :: Tail: $P(|X|>x)\sim x^{-\alpha}$. Scaling over time: $n^{1/\alpha}$ instead of $\sqrt n$. With $\alpha=1.7$, ten days: 3.87 instead of 3.16.
5 :: With $\alpha<2$ there's no variance: sample volatility doesn't settle as data grow. Real daily returns tend to have tail exponents of 3 to 4: heavier than normal, lighter than stable.
8 :: Estimate $\alpha$ with the Hill estimator or by regression in the tail. Between both worlds: tempered stable, [[evt|generalised Pareto]].
@@ samp
We see a part and want to know the whole. Sampling theory says how far the part may be off, and this error can be calculated without knowing the truth: that's one of the most beautiful ideas of statistics.
1 :: Population (fixed, unknown) and sample (known, accidental). An estimate is itself a random variable with its own distribution.
2 :: Simple random, stratified, cluster; non-random: convenience, judgement. Estimator, estimate, standard error, degrees of freedom.
3 :: Standard error $\frac{s}{\sqrt n}$. Interval: $\bar x\pm t\cdot\frac{s}{\sqrt n}$. Mean 1%, $s=5\%$, 100 months: $1\%\pm1\%$. For half the error you need four times the data.
4 :: 95% interval: in 95 of 100 samples the interval would contain the truth. Not: "the truth is with 95% within *this* one". Good estimators: unbiased, efficient, consistent.
5 :: Data mining, selection, survivorship, look-ahead, period chosen; time dependence makes the real standard error larger.
8 :: Central limit theorem: the average is almost normally distributed, whatever the original looks like, if $n$ is large (30 as a rule of thumb, with heavy tails far more).
@@ test
A test works like a trial: the null hypothesis is presumed innocent until the evidence speaks clearly against it. Not convicted doesn't mean proven innocent.
1 :: Null hypothesis (nothing special), alternative (what you'd like to show). Compare the observed deviation with what chance alone produces.
2 :: One- or two-sided; error of the first kind (false alarm, $\alpha$) and second kind (overlooked, $\beta$); power $=1-\beta$; p-value.
3 :: $t=\frac{\bar x-\mu_0}{s/\sqrt n}$. 0.8% average, 4%, 64 months: 1.6 < 2.0: not rejected. Variance: chi-square; two variances: F; pairs: test the differences.
5 :: p-value isn't the probability that the null hypothesis is true. Significant isn't the same as important: with a million data everything is significant.
6 :: Non-parametric tests (ranks, signs) for small samples, outliers or ranked data.
7 :: Has the manager skill? Did volatility change? Is the difference between two funds real? Statistical *and* economic significance after costs.
8 :: Order: hypothesis → level → rule → data → decision. Whoever chooses the hypothesis after looking at the data cheats, mostly themselves.
@@ indep
Do two features have something to do with each other, or does it only look like it? For numbers one uses correlation, for ranks rank correlation, for categories a table.
1 :: Independence: knowing one changes nothing about the other's distribution. The null hypothesis is always "no relationship".
2 :: Pearson (linear, normal), Spearman (ranks, robust), chi-square (categories).
3 :: $t=\frac{r\sqrt{n-2}}{\sqrt{1-r^2}}$: $r=0.3$, $n=50$: 2.18, significant. Table: $\chi^2=\sum\frac{(O-E)^2}{E}$ with $E=\frac{\text{row}\cdot\text{column}}{\text{total}}$ and $(r-1)(c-1)$ degrees of freedom.
4 :: Standardised residuals $\frac{O-E}{\sqrt E}$ show *where* in the table the relationship is: above 2 noteworthy.
8 :: Expected frequencies below 5 make the test unreliable: merge categories. With large $n$ a tiny $r$ is significant too: 0.03 at 10,000.
@@ manytest
Test 100 useless ideas at 5%, and five "work". If only those five are published, one reads a literature of errors. Finance has this problem in a pure form.
1 :: At 20 tests the probability of at least one false hit is $1-0.95^{20}=64\%$.
3 :: Bonferroni: $\frac{\alpha}{m}$ (strict). Holm: stepwise. Benjamini–Hochberg: controls the *share* of false discoveries: compare the $k$-th smallest p-value with $\frac{k}{m}\alpha$.
4 :: For new factors a $t$ of 3 rather than 2 is demanded today. A Sharpe ratio must be reduced by the number of attempts ("deflated").
5 :: p-hacking (try until it fits), HARKing (hypothesis afterwards), publication bias, garden of forking paths.
6 :: State the hypothesis first, keep a holdout sample, count all attempts, replicate in other markets, demand an economic reason.
8 :: Illusions of chance: a coin shows five heads in a row in 32 series once; among 10,000 managers ten beat the market ten years in a row by pure chance.
@@ boot
There's only one sample, but one can draw from it again and again, with replacement. The fluctuation between these artificial samples shows how uncertain the estimate is, without any formula.
1 :: The sample stands in for the population: what the sample is for the truth, the resample is for the sample.
2 :: Ordinary bootstrap, block bootstrap (keeps time dependence), parametric, residuals; jackknife (leave out one at a time).
3 :: Draw $n$ with replacement, calculate the statistic, repeat 10,000 times; the standard deviation of the results = standard error; 2.5% and 97.5% quantiles = interval. On average 63.2% of the originals occur in each resample.
4 :: Applicable to median, Sharpe ratio, VaR, everything without a simple formula.
5 :: Can't invent what's missing in the sample (extremes!); fails with strong dependence and infinite variance.
7 :: Skill of funds: how many would have such an alpha by luck? Confidence bands for risk figures; [[ml|bagging]].
8 :: With time series choose a block length around $n^{1/3}$ and test whether the result depends on it.
@@ reg
Draw a line through a cloud of points so that the squares of the vertical distances are as small as possible. The slope says: if $X$ rises by one, by how much does $Y$ rise on average?
1 :: Describe, explain, forecast: three uses with different demands. $Y=b_0+b_1X+\varepsilon$; $\varepsilon$ is everything else.
2 :: Slope, intercept, residual, standard error, $R^2$, ANOVA table. Assumptions: linear, constant variance, independent, normal residuals.
3 :: $b_1=\frac{Cov(X,Y)}{Var(X)}$, $b_0=\bar Y-b_1\bar X$. Test: $t=\frac{b_1-0}{s_{b_1}}$. In simple regression $F=t^2$ and $R^2=r^2$.
4 :: $R^2$: share of explained variation. 0.36 for a single share against the index is common: 64% is its own risk.
5 :: Extrapolating beyond the data, outliers with leverage, omitted variables, spurious regression between trends.
6 :: Look at residuals: funnel (variance not constant), curve (form wrong), wave (dependence). Remedies: logarithms, robust errors.
7 :: [[capm|Beta]], [[fhedge|hedge ratio]], style analysis, elasticities. A dummy variable compares two groups.
8 :: Forecast interval is wider than that of the mean, since the individual value contributes its own scatter; widest far from $\bar X$.
@@ mreg
Usually there are several causes. Multiple regression tries to separate them: what does $X_1$ do if everything else remains the same? This "holding constant" is its power and also its weakest promise.
1 :: Each coefficient is a partial slope. If a relevant variable is left out that's connected with the others, its effect is attributed to them.
2 :: Adjusted $R^2$, F-test for groups, standard errors, dummies, interactions, logistic regression for yes/no.
3 :: $F=\frac{(SSE_R-SSE_U)/q}{SSE_U/(n-k-1)}$: do $q$ variables together contribute something? Adjusted $R^2=1-\frac{n-1}{n-k-1}(1-R^2)$.
4 :: Logit: $\ln\frac{p}{1-p}=b_0+b_1x$; one unit more multiplies the odds by $e^{b_1}$: 0.7 doubles them.
5 :: Omitted variable: bias = effect of the missing × its relation with the included. $1\cdot0.5$: a coefficient of 1 becomes 1.5.
6 :: Checks in [[diag]]; robust standard errors by default with financial data.
7 :: Fama–French, hedonic property prices, default models ([[score]]), attribution of funds.
8 :: Report: coefficient with interval, economic size ("one standard deviation more means …"), number of data, everything that was tried.
@@ diag
A regression always gives numbers, even if nothing is right. Diagnosis checks whether the assumptions hold, as a doctor does with the laboratory values before the operation.
1 :: Two sorts of errors: those that make coefficients wrong (omitted variable, wrong form) and those that only make the *standard errors* wrong (heteroskedasticity, autocorrelation).
2 :: Heteroskedasticity (Breusch–Pagan, White), autocorrelation (Durbin–Watson, Breusch–Godfrey), multicollinearity (VIF), non-normality, influential points (leverage, Cook).
5 :: Multicollinearity: high $R^2$ but no significant variable. VIF $=\frac{1}{1-R_j^2}$ above 10 is alarming. Positive autocorrelation makes t-values far too large.
7 :: Factor regressions with monthly data: use Newey–West. Portfolio of similar factors: coefficients unstable, forecasts nevertheless usable.
8 :: Quick test: residuals against forecast, residuals against time, QQ plot, leverage against residual. Four pictures, two minutes.
@@ modsel
A model with more variables always fits past data better, and future data often worse. Choosing means finding the point where additional fit is only noise that's learned by heart.
1 :: Bias–variance trade-off: too simple is systematically wrong, too complicated jumps with every data set.
2 :: Forward, backward, best subset; information criteria; cross-validation; penalties: ridge (squares), lasso (absolute values, sets to zero), elastic net.
3 :: $AIC=n\ln\frac{SSE}{n}+2k$, $BIC=n\ln\frac{SSE}{n}+k\ln n$: smaller is better. BIC punishes more from $n=8$, so chooses smaller models. Lasso: minimise $SSE+\lambda\sum|b|$.
4 :: Best model by AIC forecasts better, by BIC is more likely the true one if it's among the candidates.
5 :: Tests *after* selection are too optimistic: the p-values no longer apply. Stepwise regression is the classic source of illusion.
6 :: Nested test (F), forecast comparison (Diebold–Mariano), check on untouched data.
7 :: Many similar factors for few months: lasso selects, ridge shares. In both cases standardise the variables first.
8 :: Several models averaged usually beat the best single one.
@@ causal
Ice cream sales and drownings rise together, and yet ice cream doesn't kill. Data show what goes together; to find out *why* you need an experiment or a clever substitute.
1 :: Causal effect: difference between what happened and what would have happened without. The second is never seen; hence comparison groups.
2 :: Randomised experiment (gold standard); natural experiment; instrumental variables; difference-in-differences; regression discontinuity; matching.
3 :: Difference-in-differences: (treated after − before) − (control after − before): (12 − 8) − (9 − 7) = 2. Instrument: influences $X$ but $Y$ only through $X$; estimate $\frac{Cov(Z,Y)}{Cov(Z,X)}$.
5 :: Common cause (confounder), reverse causality, selection, conditioning on a consequence (collider). Weak instruments mislead more than none.
6 :: Parallel trends before the intervention? Placebo test at another date? Sensitivity to unknown factors?
8 :: For investors: before a signal gets money, ask why it should work and what would end it.
@@ panel
Many companies over many years: panel data show differences *between* companies and changes *within* one. That's how things that never change (culture, location) can be eliminated without having been measured.
1 :: Two sources of variation: between and within. A simple regression mixes them and may show the opposite of what holds within each company.
3 :: Fixed effects: subtract each company's mean (or a dummy each), random effects: treat differences as random. Hausman test: different results speak for fixed. First differences as an alternative.
5 :: Fixed effects can't estimate anything that doesn't change over time. Errors of the same company are related: cluster standard errors, otherwise t-values are far too high.
6 :: Time effects for common shocks (crisis years). Unbalanced panel: ask *why* companies disappear.
8 :: Fama–MacBeth: one regression per month over all shares, then average the coefficients: the classic way to test whether factors are paid.
@@ ts
A time series has a memory: today resembles yesterday. A model describes this memory with few numbers and uses it for a forecast that gets closer to the mean the further it looks ahead.
1 :: Stationary: mean, variance and autocorrelation don't change over time. Only then can one learn from the past. White noise: no memory at all.
2 :: AR (depends on old values), MA (on old shocks), ARMA, seasonal terms. Tools: ACF and PACF: with AR(p) the PACF breaks off, with MA(q) the ACF.
3 :: AR(1): $x_t=b_0+b_1x_{t-1}+\varepsilon_t$, mean $\frac{b_0}{1-b_1}$, stationary if $|b_1|<1$. $b_0=1$, $b_1=0.8$, today 10: 9, 8.2, 7.56 … → 5. Half-life $\frac{\ln0.5}{\ln0.8}=3.1$.
5 :: Structural breaks, forecasts with parameters from another era, overfitted orders. Durbin–Watson doesn't apply with lagged variables.
7 :: Volatility ([[volest]]), interest rates, seasonality of sales, spreads. Returns themselves have hardly any memory.
8 :: Box–Jenkins: identify → estimate → check residuals (Ljung–Box) → forecast → compare out of sample by RMSE with the simplest model ("like yesterday").
@@ nonstat
Share prices and price levels wander without a home to return to. If you compare two such series, you almost always find a "significant" relationship that means nothing.
1 :: Random walk: tomorrow = today + chance. Variance grows with time, shocks remain for ever. Trend: deterministic (returns to the line) or stochastic (doesn't).
2 :: Unit root, order of integration I(1), differences, ARIMA, seasonality, cointegration, error correction.
3 :: Dickey–Fuller: $\Delta x_t=b_0+g\,x_{t-1}+\varepsilon$; $g=0$ means unit root; critical values are lower than usual (−2.86 at 5% with constant). Remedy: differences or logarithmic returns.
5 :: Spurious regression: two independent walks give $R^2$ of 0.5 and more. Tests can hardly distinguish 0.98 from 1.
6 :: Cointegration: two series wander, but their *distance* returns, like dog and owner on a lead. Test of the residuals (Engle–Granger) or system (Johansen).
7 :: Pairs trading, purchasing power parity, spot and futures, dividends and prices. The error correction coefficient says how quickly the gap closes.
8 :: Order: draw → test for unit root → cointegrated? yes: error correction model; no: differences.
@@ lead
Who moves first, and who follows? Granger's idea: $X$ causes $Y$ in the sense of forecasting if the past of $X$ helps to predict $Y$ beyond $Y$'s own past.
1 :: This is prediction, not mechanism: the cock crows before sunrise but doesn't cause it.
2 :: Vector autoregression (each on all), Granger test (F-test on lagged $X$), impulse response, variance decomposition, connectedness (Diebold–Yilmaz), networks from principal components.
3 :: Connectedness: share of the forecast error variance of $i$ caused by shocks in $j$; table with "from", "to" and "net". Sum of the off-diagonal ÷ total = overall index.
5 :: Third causes, different trading hours (Asia "follows" America), non-stationary data, many pairs tested.
8 :: Uses: price discovery between future and spot, spread of crises between banks (rises clearly before and in crises), early warning.
@@ sim
If there's no formula, let the computer live through the future ten thousand times and count. Monte Carlo is experimental mathematics: simple, universal, and only as good as its assumptions.
1 :: Average of many random results → expected value (law of large numbers). Accuracy grows with $\sqrt n$: ten times as accurate = a hundred times as many runs.
3 :: Uniform random number → inverse distribution function → desired distribution. Share price: $S_T=S_0\,e^{(\mu-\sigma^2/2)T+\sigma\sqrt T\,z}$. Correlated: $z_2=\rho z_1+\sqrt{1-\rho^2}\,\varepsilon$.
4 :: Give the standard error too: $\frac{s}{\sqrt n}$. Option price 10.40 with $s=15$ and 10,000 runs: ± 0.29 at 95%.
5 :: Wrong model exactly calculated; tails too thin; relationships missing; seed not recorded; too few runs for the 99.9% quantile.
6 :: Variance reduction: antithetic, control variates, stratified, quasi-random numbers. See [[numer]].
8 :: Uses: [[varcalc|VaR]], [[wplan|retirement]], [[mbs|mortgage bonds]], project risk. First test with a case that has a known formula.
@@ stoch
Behind Black–Scholes stands a mathematics of paths that wobble at every moment. Two ideas carry it: the martingale (a fair game) and Itô's formula (the chain rule with a correction).
1 :: Brownian motion: independent normal increments, variance = time, continuous but nowhere smooth. Martingale: best forecast for tomorrow is today's value.
2 :: Filtration (what's known), conditional expectation, quadratic variation, Itô integral, stochastic differential equation, change of measure (Girsanov), Feynman–Kac.
3 :: $(dW)^2=dt$. Itô: $df=\left(f_t+\mu f_x+\frac12\sigma^2f_{xx}\right)dt+\sigma f_x\,dW$. For $\ln S$: drift $\mu-\frac{\sigma^2}{2}$: hence growth is lower than average return.
5 :: Ordinary calculus gives wrong results; $E[e^X]\ne e^{E[X]}$; a strategy with unlimited doubling isn't permitted.
8 :: Pricing in one sentence: discounted prices are martingales under $Q$, so price = $E^Q[\text{discounted payoff}]$. Everything else is calculation. See [[bino]] for the same thing with two branches.
@@ numer
Most real contracts have no closed price formula. Three machines help: trees, grids (finite differences) and simulation. Which one fits depends on dimension and on early exercise.
1 :: Price as an expected value (simulate) or as a solution of a differential equation (grid). Feynman–Kac says both are the same.
3 :: Explicit scheme: simple, only stable with small time steps ($\Delta t\le\frac{(\Delta x)^2}{\sigma^2}$); implicit: always stable; Crank–Nicolson: more accurate. Discretise paths: Euler, Milstein.
5 :: Dimension: grids fail from about 4 factors, simulation doesn't. American rights: easy on the grid, in simulation by regression (Longstaff–Schwartz). Barriers need fine steps.
8 :: Sensitivities: bump and recalculate with the *same* random numbers, or pathwise derivative. Always converge test: half the step, compare result.
@@ ml
Machine learning turns the order round: instead of writing rules, you show examples and let the computer find the rule. The aim isn't to explain the past but to be right about new cases.
1 :: Supervised (with answers), unsupervised (without), reinforcement (reward). Compared with classical statistics: fewer assumptions, more data, prediction instead of explanation.
2 :: Features, target, loss function, hyperparameters. Three data sets: training, validation, test (used *once*).
4 :: Classification: precision, recall, F1, ROC/AUC; regression: RMSE. With 1% fraud a model that always says "no" is 99% right and worthless. Precision $=\frac{40}{40+60}=40\%$, recall $=\frac{40}{50}=80\%$.
5 :: Overfitting, leakage (information from the future), changed world, bias in the data, black box.
6 :: Cross-validation, regularisation, simpler model, more data; for time series: always forwards, with a gap.
8 :: Steps of a project: question → data (80% of the work) → exploration → features → model → test → use → monitor. Finance: little signal, much noise, so begin with a linear model.
@@ super
Supervised learning means learning from solved examples: loans with known outcome, shares with known return. The methods differ in how flexible the boundary is that they draw.
1 :: Classification (which group?) and regression (how much?). Flexibility helps with much data and little noise, otherwise harms.
2 :: Penalised regression, k nearest neighbours, support vector machine (widest street between groups), decision tree, bagging and random forest (many trees vote), boosting (each tree corrects the previous).
3 :: Tree: choose the split that makes groups purest: Gini $1-\sum p_i^2$: 50/50 gives 0.5, 90/10 gives 0.18. Neighbours: average of the $k$ most similar cases after standardising.
8 :: Order of trial: logistic regression as yardstick → random forest → boosting. If gain is small, stay with the simple one. Importance of variables and Shapley values help to explain.
@@ unsup
Without a given answer the computer looks for order itself: which things belong together, and which few forces are behind many series?
1 :: Two tasks: reducing dimensions and forming groups. There's no "correct", only useful or not.
2 :: Principal components, factor analysis; k-means, hierarchical clustering (dendrogram), autoencoder.
3 :: PCA: directions of greatest variance = eigenvectors of the covariance matrix; share explained = eigenvalue ÷ sum. k-means: assign to nearest centre, recalculate centre, repeat.
7 :: [[nonpar|Yield curve]]: level, slope, curvature. Shares: the first component is almost the market. Clusters as better sectors, peers for valuation, [[optim|hierarchical risk parity]].
8 :: Standardise first; number of components by elbow in the scree plot; name components only with caution, and test stability on a second period.
@@ neural
A neural network is many simple calculations in layers: weighted sum, bend, pass on. With enough of them it can imitate almost any relationship, which is why it learns noise just as gladly as signal.
1 :: A neuron: $\text{output}=f\left(\sum w_ix_i+b\right)$. Without the bend $f$ the whole network would be only a linear regression.
2 :: Feed-forward, convolutional (images), recurrent and LSTM (sequences), transformer (language). Reinforcement learning: state, action, reward, policy.
3 :: Learning: forward calculation → error → backpropagation (chain rule) → gradient descent. One weight: $w\leftarrow w-\eta\frac{\partial L}{\partial w}$. Q-learning: $Q\leftarrow Q+\alpha[r+\gamma\max Q'-Q]$.
8 :: Brakes against overfitting: dropout, early stopping, regularisation, more data. In finance most valuable for text, images, and as fast approximation of expensive pricing models ("deep hedging").
@@ text
Most information about companies isn't in tables but in sentences, pictures and traces. Language models made it readable for computers, faster than people learned to check it.
1 :: Big data: volume, velocity, variety, and the fourth V: veracity. Sources: people (posts), processes (payments), machines (sensors, satellites).
2 :: Cleaning → tokens → stemming → bag of words or embeddings → model. Large language models: predict the next word, trained on huge texts, adapted with examples.
3 :: Term weight: $tf\cdot\ln\frac{N}{df}$: frequent here, rare elsewhere. Sentiment: (positive − negative) ÷ all. Compare changes with the previous report: new wording is often more telling than tone.
5 :: Invented facts, training data containing the future (backtests look too good), copyright, protection of data, dictionary for everyday language misjudges "liability".
7 :: Uses: reports summarised, earnings calls, news signals, credit files, contracts, code. Fintech: robo-advice, payment, scoring from alternative data.
8 :: Rule for work with language models: let them quote sources, check numbers yourself, never enter confidential things in public tools.
@@ btest
A backtest asks how a strategy *would have* done. It can refute an idea but never prove it, and it's the easiest way in finance to deceive oneself.
1 :: It must imitate the reality of that time: only data known then, only shares that existed then, prices at which one could trade.
2 :: Rolling window, walk-forward, cross-validation with gap, historical scenarios, simulation. Specify: universe, signal, weighting, rebalancing, costs.
3 :: Chain: signal → positions with a day's delay → return − costs → statistics. 100% monthly turnover × 0.2% costs = 2.4% a year.
5 :: Survivorship, look-ahead (annual figures are published only in March), data snooping, costs forgotten, one lucky period.
6 :: Repeat with changed parameters: a sensible strategy gives similar results nearby. Sharpe ratio deflated for the number of attempts; scenario and stress analyses.
7 :: Realistic expectation: live half of the backtest. Compare with a simple factor portfolio: is there anything left?
8 :: Protocol: record *every* version tried. Last test data remain locked until the end.
@@ rmt
Estimate the correlations of 500 shares from 500 days, and most of it is noise. Random matrix theory says exactly what pure noise would look like. Everything that sticks out is information.
1 :: The ratio $q=\frac{N}{T}$ (series ÷ observations) decides. For $q$ close to 1 the matrix is nearly useless for optimisation.
2 :: Eigenvalues, Marchenko–Pastur distribution, shrinkage (Ledoit–Wolf), clipping, detoning.
3 :: Noise lies between $\lambda_\pm=(1\pm\sqrt q)^2$. $N=100$, $T=400$: 0.25 to 2.25. Eigenvalues above 2.25 are real factors; those below are replaced by their mean.
5 :: Fat tails and changing correlations blur the limit. The largest eigenvalue (market) rises in crises.
6 :: Shrinkage: $\Sigma=\delta F+(1-\delta)S$, mixture of a simple target and the sample. Test: realised risk of the minimum variance portfolio.
8 :: Effect: cleaned matrices give portfolios with less extreme weights and lower realised risk; related to [[optim|robust optimisation]].
@@ quantum
Quantum computers calculate with states that are several things at once. For certain tasks this could be much faster; for most, not at all. For investors today it's above all a subject of preparation.
1 :: Qubit: superposition of 0 and 1; entanglement; measurement gives only *one* result. The art is to let wrong answers cancel each other out.
2 :: Gate-based machines, quantum annealers; hybrid methods. Error correction: hundreds to thousands of physical qubits for one reliable one.
3 :: Speed-ups: search and Monte Carlo quadratic ($\frac1\varepsilon$ instead of $\frac{1}{\varepsilon^2}$ steps), factorisation exponential (Shor). Portfolio choice as a QUBO problem.
5 :: Loading data costs the advantage, noise, good classical algorithms. No proven economic advantage in finance so far.
7 :: Pricing, portfolio optimisation, machine learning, as experiments. The surest consequence concerns [[cyber|encryption]]: change to quantum-safe procedures.
8 :: As an investor: separate the technology's promise from the company's business model; long horizon, small stakes, many failures.
`);
