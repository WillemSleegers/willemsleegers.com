# Plan: Restructure Understanding Regression Series

## Overview

Complete redesign of the Understanding Regression blog post series to teach statistical modeling principles (not just OLS mechanics) using a granular, focused approach.

**Target Audience**: Behavioral scientists with experience running regression models who want deeper conceptual understanding.

**Primary Dataset**: !Kung San heights from McElreath's Statistical Rethinking (adults 18+).

## Design Philosophy

**Core Principle**: The question isn't "mean vs median?" but rather "what distribution describes this data?"

**Decision Sequence**:

1. What question are we trying to answer? (Understanding distributions, not summarizing data)
2. What distribution best represents the data?
3. Given that distribution, what parameters define it? (The computer estimates these for us)
4. How certain are we about those estimates?
5. How well does the model fit?
6. Can we add predictors to explain variation?

**Pedagogical Approach**:

- **Heavily rely on simulations and visualizations** to build intuition (not formulas/equations)
- One focused concept per post (6+ granular posts)
- Primary dataset: !Kung San heights (real data, same as McElreath's book)
- Build from intercept-only → simple regression → multiple regression
- Mention theorems by name but don't prove them (keep current style)
- **Distributions first** - start with the distribution concept, not error functions
- **Distinguish from bootstrapping** - our framework is about modeling the data-generating distribution (parametric), not estimating sampling distributions of statistics (bootstrapping). Bootstrapping is a tool that can appear within the framework but doesn't replace it.
- Target audience: behavioral scientists who've used regression but want conceptual understanding

**Critical Terminology Guidelines**:

- **Mechanisms can motivate a distribution** (e.g., many small additive effects → normal), but the distribution is still a model we propose and judge by how well it describes the data, not a claim that it is exactly right. Prefer "distribution" over "process" when referring to the model itself
- Use "**parsimonious choice**" or "**reasonable choice**" not "assumption" (we're making pragmatic modeling decisions based on what we know)
- Emphasize distributions as **models** we propose: they can be motivated by what we know about the data, but they are approximations, not literal descriptions of reality
- Focus on "**fewest additional claims**" rather than "fewest assumptions"
- Avoid implying there is a "**true distribution**" or "**true parameters**" out there — use "**the model's parameters**" or "**the parameters of the model we've proposed**" instead. μ and σ are fixed within our model, not fixed features of the world.
- Avoid "**true mean**", "**true value**", "**true σ**" in any context — in simulations, use "the value we used to generate the data" or "μ in our simulation"; in inference, use "if μ were 0" rather than "if the true mean were 0".
- **Potential meta-post**: The philosophical stance (distributions as pragmatic tools, no objective truth claim) could be explored explicitly in a reflective/meta post about the series' perspective.

**Tone and Style Guidelines**:

- **Personal and conversational**: Use "I" statements, be honest about learning journey
- **Direct but not negative**: Don't criticize researchers or be condescending about common practices
- **Simple intro**: Start with straightforward statement like "This is the first blog post on..."
- **Avoid marketing language**: No superlatives, no overselling
- **Don't assume readers are doing it wrong**: Don't assume people "just summarize data" or misuse tools
- **Neutral about different goals**: Estimation and prediction are both valid, don't favor one

## Proposed Series Structure

Pending revisions to published and drafted posts: see `understanding-regression-revisions.md`. Goal structure and the reasoning behind it: see `NOTES.md` ("Series structure and goals").

Restructured 2026-11-04 (supersedes the 2026-11-02 structure):

- Part 5: uncertainty in σ (SE(σ), degrees of freedom). No t-distribution.
- Part 6: testing (bridge from uncertainty, null model, t-distribution, t-value, p-value)
- Part 7: confidence intervals (completes goal 1)
- Part 8: prediction (intercept-only)
- Part 9 onward: predictors. Everything from "Adding a Predictor" on shifts down by one compared to the 2026-11-02 numbering.

### Part 1: Getting Started (COMPLETED)

**Goal**: Reframe statistical modeling as understanding distributions, not summarizing data

**Content** (ACTUAL):

- **Introduction**: Simple and personal
  - Personal confession: "I'm a behavioral scientist... I don't feel like I *really* understand regression"
  - Problem: regression taught as black box, focus on mechanics not concepts
  - Goal: build conceptual understanding
- **Example with real data**: !Kung San heights (adults 18+) from McElreath's Statistical Rethinking
  - Histogram of heights
  - Run `lm(height ~ 1)` (explains what intercept-only model is first)
  - Pause to ask: What do these numbers mean? Why do we want them?
- **Why use regression?**: Three goals
  1. **Estimation**: What are the parameters and how uncertain are we?
  2. **Testing**: Is a parameter compatible with some reference value (like zero)?
  3. **Prediction**: What would we expect in new data?
  - Notes testing is most common in behavioral science; prediction least common
- **The core question**: "What distribution might have generated this data?"
  - Distributions as formal description of shape (more/less likely values)
  - Proposes normal distribution for heights (μ and σ)
  - Maps parameters to goals: μ for estimation, (estimate + uncertainty) for testing, (μ + σ) for prediction
- **Preview**: Histogram with normal distribution overlay
  - Connection: `lm()` estimates μ (intercept) and σ (residual SE)
- **Roadmap**: 6 steps listed
  1. Choose a distribution
  2. Estimate parameters
  3. Quantify uncertainty
  4. Test hypotheses
  5. Make predictions
  6. Add predictors
- **Summary**: Regression is about choosing and fitting distributions; parameters support estimation, uncertainty, testing, and prediction

**Dataset**: !Kung San heights from Howell1.csv (n=352 adults)
**Status**: Completed (published)
**File**: `content/posts/series/understanding-regression/1-understanding-regression-part-1.qmd`

---

### Part 2: Why the Normal Distribution? (PUBLISHED)

**Goal**: Introduce the normal distribution as a pragmatic, parsimonious choice for modeling heights

**Content** (ACTUAL):

- **Recap**: Core question from Part 1, why normal?
- **The ubiquity of the normal distribution**: General, data-independent section
  - Normal shows up everywhere: heights, blood pressure, test scores
  - Simulation: sum of 20 small uniform effects → bell-shaped (demonstrates CLT)
  - First argument: sensible default when many small additive factors at play
- **A parsimonious distribution**: Parsimony argument (the bulk of the post)
  - Defined by just two parameters: μ (center) and σ (spread)
  - No claims about skew, multiple groups, or hard boundaries
  - KEY VISUALIZATION: Three distributions all with mean = 155 and SD = 8 (normal, skewed/gamma, bimodal/mixture — no uniform)
    - Skewed claims asymmetry and a hard lower bound
    - Bimodal claims two distinct clusters
    - Normal adds nothing beyond mean and spread
  - Maximum entropy argument in footnote
  - The normal says: "I know the mean and the spread. I'm not going to pretend I know anything else."
  - Note on infinite tails: technically heights can't be negative, but normal assigns essentially zero probability there
- **Applying this to our heights**: Load data + overlay normal on histogram
  - Honest assessment: not perfect but captures general pattern
  - How you'd spot a problem: if clearly skewed or bimodal, you'd reconsider
  - Sometimes prior knowledge alone rules out normal before looking at data
- **When the normal distribution doesn't apply**:
  - Bounded/skewed outcomes (reaction times, proportions) → log-normal, beta
  - Count data → Poisson, negative binomial
  - Likert scales → ordinal models
  - Preview: will return to alternative distributions later
- **Summary**: Two reasons (ubiquity + parsimony); defined by two parameters; bridge to Part 3 (estimating μ and σ)

**Dataset**: !Kung San heights from Howell1.csv
**Status**: Draft (in progress)
**File**: `content/posts/series/understanding-regression/2-understanding-regression-part-2.qmd`
**Length**: ~182 lines

---

### Part 3: Estimating Parameters (PUBLISHED)

**Goal**: Show that lm() estimates the normal distribution's parameters μ and σ

**Content** (ACTUAL):

- **Recap**: Normal distribution is parsimonious choice; now need to estimate its parameters from data
- **Estimating the parameters**: μ = mean of distribution, σ = standard deviation
  - Sample mean and sample SD are our estimates
  - Distinction: Greek letters (μ, σ) are the model's parameters; sample statistics are estimates that depend on which people were measured
- **What lm() is doing**:
  - Calculate sample mean and SD
  - Run `lm(height ~ 1)` and show output
  - Compare: intercept = sample mean, residual SE = sample SD (they're identical)
  - Explains the name "residual standard error": residuals are heights minus mean; squaring, summing, dividing by n−1, and taking square root = the sample SD computation
  - lm() uses different names ("intercept", "residual standard error") that will make more sense when predictors are added
- **Why the sample mean? (PLANNED)**: Maximum likelihood without formulas. For each candidate μ, how probable is our data? Likelihood curve peaks at the sample mean. Footnote: ML gives the n-divisor SD; lm() uses n − 1 (see Part 5, degrees of freedom)
- **Visualizing the estimated distribution**: Histogram with normal distribution overlay using estimated parameters
- **Summary**: Proposed normal distribution, estimated μ ≈ 154.6 cm and σ ≈ 7.7 cm; bridge to Part 4 (uncertainty — estimates vary across samples)

**Dataset**: !Kung San heights from Howell1.csv
**Status**: Draft (completed)
**File**: `content/posts/series/understanding-regression/3-understanding-regression-part-3.qmd`
**Length**: ~118 lines

---

### Part 4: Uncertainty and the Standard Error (PUBLISHED)

**Goal**: Understanding parameter uncertainty through the sampling distribution

**Content** (ACTUAL):

- **Recap**: In Part 3 we estimated μ and σ. These are based on one sample — a different group would give different numbers. Focus on μ because lm() reports its SE; σ's uncertainty not reported at all (Part 5).
- **One sample, many possibilities**: Simulate mean across 1000 samples
  - Histogram of sample means, clustered around μ
  - Name it: the **sampling distribution of the mean**; any statistic has its own sampling distribution
  - Explain why it's normal: CLT in footnote (exact for normal model; approximate via CLT for non-normal)
- **What affects uncertainty?**: Two factors
  - Sample size: sampling distributions at n = 10, 50, 352 (faceted plot) — more data, tighter estimates
  - Data variability: sampling distributions at σ = 4, 8, 16 (faceted plot) — more variable data, less precise mean
- **The standard error**:
  - SE = spread of the sampling distribution; measures how much μ's estimate varies
  - Plot simulated SEs (SD of sample means) against σ/√n formula across many sample sizes — they match
  - Diminishing returns: each new observation has less leverage to move the mean
  - Variance derivation in footnote (variance adds linearly, SE is on square root scale)
  - Using sample SD as stand-in for σ here
  - For our heights: SE ≈ 0.41 cm, small relative to σ (7.7 cm)
- **Back to lm()**: The "Std. Error" column = SE of the sampling distribution of the intercept
- **What about σ?**: σ has uncertainty too — Part 5
- **Summary**: SE of μ ≈ 0.41 cm; lm() reports this in "Std. Error" column; σ is next

**Dataset**: !Kung San heights + simulations
**Status**: Draft (completed)
**File**: `content/posts/series/understanding-regression/4-understanding-regression-part-4.qmd`

---

### Part 5: Uncertainty in σ (DRAFT, rewritten 2026-11-04)

**Goal**: Show that our estimate of σ varies too, quantify it with SE(σ), explain the n − 1 (degrees of freedom) through bias, and show that this makes the Std. Error that `lm()` reports an estimate itself. No t-distribution (moved to Part 6, where testing gives it a use).

**Content** (ACTUAL):

- **Recap**: SE from Part 4; the loose end that we used our estimate of σ in place of σ
- **Our estimate of σ varies too**: sample SDs at n = 5 / 50 / 352; right skew at n = 5 explained by the zero floor
- **How uncertain is our estimate of σ?**: simulated SD of sample SDs vs n (dots) with SE(σ) ≈ σ/√(2(n − 1)) (dashed line), parallel to Part 4's SE figure. 0.29 cm (about 4% of σ) for our heights, about 35% at n = 5. Footnote: exact gamma-function formula; where the 2 comes from (variance SE, square root halves relative uncertainty)
- **Degrees of freedom**: the n − 1 in the formula, explained through bias (see NOTES.md); with μ known the formula would have n; μ's SE has n because the sample mean needs no stand-in. Footnote: "free to vary" is the name's origin, not an explanation. Footnote: link to the n − 1 post
- **What this does to the standard error**: SE ∝ σ, so the Std. Error is uncertain by the same proportion (4% for us, 35% at n = 5)
- **Back to lm()**: residual SE, its 351 df, SE(σ) not reported; forward pointer: Part 6 uses the SE to check values of μ, which needs the t-distribution
- **Summary**
- **To do**: one or two closing sentences pointing to Part 6: we know how much estimates vary, not yet which values of μ are plausible

**Status**: Draft
**File**: `5-understanding-regression-part-5.qmd`

---

### Part 6: Testing and the p-Value (STUB)

**Goal**: Introduce hypothesis testing as elimination, introduce the t-distribution through the null model, and explain the t-value and p-value

**Content** (planned; see `understanding-regression-revisions.md` §6):

- **Recap**: Parts 4–5: we know how much estimates of μ and σ vary
- **Bridge from uncertainty to testing** (NOTES.md steps 1–3): the SE tells us how much estimates vary around μ, but we have one estimate and don't know μ, so many values of μ are consistent with it. So we turn the question around: propose a value, work out what estimates would look like under it, and see whether ours fits. This motivates testing instead of declaring it
- **Hypothesis testing logic** (from old Part 6): elimination framing. Null value, null hypothesis, null model. 0 is lm()'s default (say it once, flag it as trivial for heights). Why σ isn't tested → footnote
- **The backwards argument**: Part 4 showed the center is wherever we put μ; to ask about 155 cm, put it at 155. Acknowledge the number comes out the same here (symmetric, same SE); the difference is in what the probability is conditioned on
- **The t-distribution**: from `understanding-regression-part6-t-material.md`, reworked around the null model: our estimate's position under the null model, in an SE we had to estimate. Simulation (SE from σ vs estimated SE), heavy tails from the asymmetry of dividing, degrees of freedom from Part 5 set the tails, convergence figure (n = 5 / 50 / 352)
- **The t-value**: where our estimate falls in the null model, in estimated SEs; printed-tables rationale as a side note; 155 cm as the running example. No "distance score" framing (NOTES.md)
- **The p-value**: simulate t-values under μ = 155, compare to the t-distribution, shade the tails. The p-value is the tail area
  - "At least as extreme" rather than "exactly this value"
  - Both tails count → `Pr(>|t|)`
- **Back to lm()**: `Pr(>|t|)`, significance stars, the trivial test against 0; tests become interesting with predictors
- **What the p-value is not** (short section): not the probability the null is true; not an effect size; not practical importance
- **No long-run error-rate justification** (NOTES.md)
- **Summary**: ends pointing to Part 7: testing every candidate value gives the range of plausible values

**Dataset**: !Kung San heights + simulations
**Status**: Not started. Sources: old Part 6's testing sections (`6-understanding-regression-part-6.qmd`), old Part 7's p-value draft (git HEAD), `understanding-regression-part6-t-material.md`
**File**: `6-understanding-regression-part-6.qmd`

---

### Part 7: Confidence Intervals (NOT STARTED)

**Goal**: The confidence interval as the set of values testing doesn't rule out. Completes goal 1 (estimation)

**Content**:

- **Recap**: Part 6 tested a single value (155 cm)
- **Elimination**: test every candidate μ; the ones with p ≥ .05 form the 95% CI
- **Figure**: p-value as a function of candidate μ, with the CI marked
- **Back to lm()**: `confint(model)`
- **No long-run coverage justification** (NOTES.md)
- **Where we are**: say explicitly that goals 1 (estimation) and 2 (testing) from Part 1 are now covered for the intercept-only model; goal 3 (prediction) is next
- **Summary**

**Dataset**: !Kung San heights
**File**: `7-understanding-regression-part-7.qmd` (repurpose; old Part 7's p-value content goes into Part 6)

---

### Part 8: Using the Model for Prediction

**Goal**: Use the estimated distribution to say what we'd expect in new individuals. Completes goal 3 for the intercept-only model. Keep it short; the predictor posts extend it

**Content**:

- **Recap**: Parts 3–7 were about μ; σ mostly mattered through the SE
- **Key lesson: CI vs prediction interval.** The 95% CI for μ is about 1 cm wide; the range where new individuals' heights fall is about 30 cm. Readers often mix these up, and the contrast is clearest right after Part 7
- **σ is the answer here**: first time σ itself, not the SE, determines the result. Pays off Parts 2 and 5
- **Three types of prediction**:
  1. **Expected values** (`predict()`): for intercept-only, every prediction is μ̂; becomes interesting with predictors
  2. **Prediction intervals** (`predict(interval = "prediction")`): include both individual variation (σ) and uncertainty in μ; use the t-distribution from Part 6. With n = 352, basically μ̂ ± 2σ̂
  3. **Simulating new observations** (`rnorm()` / `simulate()`): draw new values from N(μ̂, σ̂)
- **Figure**: point prediction, CI, prediction interval, and simulated values together
- **No long-run coverage justification** for the prediction interval (NOTES.md)
- **Where we are**: all three goals covered for the intercept-only model; next, the parameters depend on other variables
- **Summary**

**Dataset**: !Kung San heights
**Length estimate**: short (~1,500 words)

---

### Part 9: Adding a Predictor

**Goal**: Extend from intercept-only to simple regression (one predictor)

**Content**:

- So far: modeled heights as coming from one distribution (all people the same)
- But what if heights vary systematically with something? (e.g., weight, age, sex)
- Use heights with a predictor (weight or sex from the dataset)
- Visualize: scatter plot of predictor vs heights
- Pose the question: "Can we describe heights as a function of weight?"
- The model changes: instead of one μ for everyone, μ varies with weight
- Model: height = intercept + slope × weight + error
- The error still comes from N(0, σ²), but now the mean varies
- Show how OLS finds the line that minimizes squared residuals
- Visualize residuals from the fitted line
- Interpret coefficients: what does slope mean? what does intercept mean?
- **Key insight**: Simple regression is still about estimating means from a normal distribution, but now the mean varies with a predictor

**Dataset**: Heights + predictor (weight or sex)
**Length estimate**: ~300 lines

---

### Part 10: Understanding the Slope

**Goal**: Deep dive into what the slope represents and how it's estimated

**Content**:

- Continue with heights ~ weight (or other predictor)
- Show that slope = Cov(X,Y) / Var(X) (conceptually, not mathematically)
- Visualize different slopes (weak relationship, strong relationship)
- Decompose variation: total variance vs explained variance vs residual variance
- Introduce R²: proportion of variance explained
- Show how uncertainty in slope depends on:
  - Sample size
  - Variance in X (more spread in predictor = more precise slope)
  - Residual variance (noisier relationship = less precise slope)
- Calculate confidence intervals for slope
- **Key insight**: Slope precision depends on sample size, predictor variance, and relationship strength

**Dataset**: Heights + predictor, with simulations showing different scenarios
**Length estimate**: ~300 lines

---

### Part 11: Multiple Predictors

**Goal**: Extend to multiple regression (Y ~ X1 + X2)

**Content**:

- Use heights with multiple predictors (e.g., weight + age, or male/female + age)
- Visualize with multiple 2D plots or facets
- Model: height = intercept + β₁×weight + β₂×age + error
- Still assuming normal distribution for errors
- Show how OLS finds the best-fitting plane (not line)
- Interpret coefficients: "holding other variables constant"
- Compare:
  - Simple regression: height ~ weight (slope = ?)
  - Multiple regression: height ~ weight + age (slope for weight = ?)
  - Show how coefficients can change when you add/remove predictors
- **Key insight**: Multiple regression estimates the effect of each predictor while "controlling for" others; still estimating conditional means from normal distributions

**Dataset**: Heights + multiple predictors
**Length estimate**: ~300 lines

---

### Part 12: Model Selection and Comparison

**Goal**: How to choose which predictors to include

**Content**:

- Continue with heights data, consider multiple potential predictors
- The problem: which predictors should we include?
- Approaches to model comparison:
  1. Adjusted R² (penalizes complexity)
  2. AIC/BIC (information criteria)
  3. Cross-validation (holdout performance)
- Demonstrate each approach
- Show the bias-variance tradeoff:
  - Too simple: underfitting (high bias)
  - Too complex: overfitting (high variance)
- **Key insight**: More predictors ≠ better model; need to balance fit and complexity

**Dataset**: Heights + multiple predictors
**Length estimate**: ~350 lines

---

### Part 13: Diagnostics and Model Checking

**Goal**: How to assess whether your distributional choice and model structure are appropriate

**Content**:

- Use real or simulated data that violates different modeling choices:
  1. Non-normal residuals (skewed)
  2. Non-constant variance (heteroscedasticity)
  3. Non-linear relationship
- For each, show:
  - What the violation looks like in diagnostic plots
  - Why it's a problem
  - How to detect it (residual plots, Q-Q plots)
  - How to fix it (transformations, different model)
- Introduce diagnostic plots systematically:
  - Residuals vs fitted (detect non-linearity, heteroscedasticity)
  - Q-Q plot (assess normality)
  - Residuals vs leverage (detect influential points)
- **Key insight**: Distributional choices and model structure are checkable; diagnostics help you detect when you've chosen the wrong model

**Dataset**: Data with different violations
**Length estimate**: ~350 lines

---

### Supplementary: Under the Hood — How lm() Calculates Parameters

**Goal**: For curious readers, explain the mechanics of how parameter estimates are actually computed

**Framing**: "You don't need this to use regression, but if you want to understand what the computer is doing..."

**Content**:

- Three error definitions and what they estimate:
  1. Binary (correct/incorrect) → mode
  2. Sum of absolute residuals → median
  3. Sum of squared residuals → mean
- For each, visualize residuals and calculate error for range of μ values
- Why squared residuals pair well with the normal distribution:
  - Minimizing squared residuals = maximum likelihood estimation for normal data
  - The mean is the most efficient estimator (simulation comparing mean vs median)
  - Gauss-Markov theorem (mentioned, not proven)
- OLS as the name for minimizing squared residuals
- **Key insight**: The distribution choice drives the estimation method, not the other way around. For a normal distribution, the sample mean is the maximum likelihood estimate, and OLS is the method that finds it.

**Dataset**: !Kung San heights + efficiency simulation
**Length estimate**: ~400 lines

---

### Supplementary: Beyond Normal — Other Distribution Families

**Goal**: Brief introduction to generalized linear models

**Content**:

- Recap: we've focused on normal distributions because that's what OLS uses
- But what if your outcome is:
  - Binary (yes/no) → logistic regression (binomial family)
  - Count (0, 1, 2, ...) → Poisson regression
  - Continuous and positive → gamma regression
- Show one example in detail (e.g., binary outcome):
  - Generate binary test pass/fail based on study hours
  - Show why linear regression with normal distribution fails (predicts outside 0-1)
  - Introduce logistic regression as the appropriate distributional choice
  - Interpret coefficients on log-odds scale
- **Key insight**: The distribution family should match your outcome type; normal/OLS is just one option among many

**Dataset**: Binary or count outcome example
**Length estimate**: ~300 lines

---

### Supplementary: The Forgotten Parameter — Uncertainty in σ

**Note**: Since 2026-11-04, Part 5 covers σ's sampling distribution, SE(σ) ≈ σ/√(2(n − 1)) with the exact formula in a footnote, and degrees of freedom. This supplement would focus on why σ's uncertainty is usually ignored and how Bayesian approaches make it explicit; trim the first bullet group to a recap.

**Goal**: Explore why σ's uncertainty is typically ignored, why it matters, and how different frameworks handle it

**Content**:

- **σ has a sampling distribution too**:
  - Simulation: draw many samples, calculate SD each time
  - Show that σ's sampling distribution is skewed (not normal), unlike the mean's
  - It follows a chi-related distribution — bounded below by zero, with a right tail
  - SE of σ ≈ σ / √(2(n − 1)), so it shrinks with sample size at the same √n rate as the SE of the mean
- **Why isn't this commonly reported?**:
  - Convention: researchers focus on μ because it answers questions about typical values and predictor effects
  - The lm() output reports SE for coefficients but not for the residual standard error
  - This creates a blind spot, especially for prediction (where σ directly determines prediction interval width)
- **The t-distribution as the frequentist solution**:
  - When we estimate μ, we don't know the true σ — we use the sample SD instead
  - The t-distribution accounts for this: it's wider than the normal, with heavier tails
  - With large n, the t-distribution converges to the normal (because σ's uncertainty shrinks)
  - Mathematically, the t-distribution is the exact, complete solution for confidence and prediction intervals
  - But it handles σ's uncertainty implicitly — you never see σ's sampling distribution or its confidence interval
  - This makes it conceptually opaque: the uncertainty is baked in without being visible
- **Bayesian approaches make σ explicit**:
  - In a Bayesian framework, both μ and σ get posterior distributions
  - You can directly visualize and summarize uncertainty about σ
  - Prediction naturally incorporates uncertainty in both parameters
  - This is more transparent, even if the conclusions are similar
- **When does σ's uncertainty matter most?**:
  - Small samples: the t-distribution is noticeably wider than the normal
  - Prediction: prediction intervals depend directly on σ, so underestimating σ's uncertainty means overconfident predictions
  - Comparing groups: if you're comparing variability across groups, σ's uncertainty is the research question
- **Key insight**: σ is a full parameter of the model with its own uncertainty. The frequentist framework handles this implicitly through the t-distribution. Bayesian approaches make it explicit. Both get the math right, but they differ in transparency.

**Dataset**: !Kung San heights + simulations
**Length estimate**: ~300 lines

---

### Supplementary: Bootstrapping — Uncertainty Without Distributions

**Goal**: Show how bootstrapping provides an alternative route to uncertainty and testing that doesn't require committing to a specific distribution

**Content**:

- **Recap**: Throughout the series, we've built uncertainty from a distributional model. We proposed a normal distribution, estimated its parameters, and derived SEs, t-values, and p-values from that model. But what if we don't want to commit to a specific distribution?
- **The core idea**: Instead of simulating from a proposed distribution (as we did in Parts 4–6), resample from the actual data with replacement
  - Draw a bootstrap sample (same size as original, with replacement)
  - Calculate the statistic of interest (e.g., the mean)
  - Repeat many times to build up a distribution of the statistic
- **Bootstrap sampling distribution**: Simulation with the heights data
  - Draw 1000 bootstrap samples, calculate the mean each time
  - Histogram of bootstrap means
  - Compare to the parametric sampling distribution from Part 4 — they look very similar
- **Bootstrap SEs and confidence intervals**:
  - The SD of the bootstrap means is the bootstrap SE
  - Compare to the formula-based SE (σ / √n) — nearly identical for our data
  - Bootstrap confidence intervals (percentile method): just take the 2.5th and 97.5th percentiles
- **Bootstrap testing**:
  - Can also construct a null distribution by centering the bootstrap
  - Compare to the t-distribution approach from Part 6
- **When does bootstrapping shine?**:
  - When you're not sure the normal distribution is right
  - For statistics where the sampling distribution is hard to derive analytically (e.g., medians, ratios, correlations)
  - When data is skewed or has outliers
- **When does the parametric approach win?**:
  - When the distributional choice is well-justified, parametric methods are more efficient (tighter intervals with same data)
  - Parametric models give you a complete generative model (you can simulate new data, not just resample existing data)
  - With very small samples, bootstrapping can be unreliable because resampling from a small dataset doesn't capture the full population variability
- **They're not as different as they seem**:
  - Both are trying to estimate the same thing: the sampling distribution of a statistic
  - Parametric: derives it from a distributional model
  - Bootstrap: approximates it by resampling from the data
  - With large samples and well-behaved data, they converge to the same answer
- **Key insight**: Bootstrapping trades distributional commitments for computational effort. It's a powerful alternative when you're uncertain about the distribution, but the parametric approach gives you more when the distributional choice is justified.

**Dataset**: !Kung San heights + bootstrap simulations
**Length estimate**: ~300 lines

---

### Supplementary: Frequentist and Bayesian — More Alike Than You Think

**Goal**: Show that the frequentist approach already involves subjective modeling decisions, and that Bayesian statistics extends (rather than replaces) this framework

**Content**:

- Recap the series' core move: choosing a distribution is a subjective, knowledge-informed decision
  - We chose the normal distribution for heights based on what we know about heights (symmetric, continuous, clustered)
  - This isn't "letting the data speak" — it's bringing prior knowledge to the modeling process
  - Every `lm()` call embeds a subjective choice (normal errors)
- The frequentist/Bayesian divide is narrower than often presented:
  - **Both approaches** choose a distributional form (the likelihood) based on domain knowledge
  - **Frequentist**: Estimates parameters from data alone
  - **Bayesian**: Adds explicit prior distributions on the parameters, then combines with data to get posteriors
  - The distributional choice (likelihood) is shared — it's not unique to either tradition
- The distributional choice is technically the *likelihood*, not a prior in the Bayesian sense
  - But in the colloquial sense, it IS prior reasoning — you're making a decision before looking at the data
  - Bayesian statistics just extends this subjectivity explicitly to the parameters
- Implications:
  - The frequentist approach isn't as purely "objective" as sometimes presented
  - The Bayesian approach isn't as purely "subjective" as sometimes criticized — frequentists make subjective choices too, they just don't call them that
  - Both are making modeling decisions informed by knowledge
- Practical comparison: fit the same heights model using both approaches
  - Show that with weak/uninformative priors, Bayesian results ≈ frequentist results
  - Show how informative priors shift the estimates
  - This reinforces that the distributional choice matters in both traditions
- **Key insight**: Choosing a distribution is a subjective modeling decision that both frequentist and Bayesian approaches share. Bayesian statistics makes additional subjective decisions explicit (priors on parameters), but the core act of modeling — proposing a distribution for the data — is common to both.

**Dataset**: !Kung San heights (same data, frequentist vs Bayesian comparison)
**Length estimate**: ~300 lines
