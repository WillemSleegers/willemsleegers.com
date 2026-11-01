---
title: 'Understanding Regression (Part 3): Estimating Parameters'
description: >-
  We've chosen the normal distribution to describe heights. Now we need to
  estimate its parameters μ and σ from our sample. This post shows how maximum
  likelihood picks the values that make our data most probable, and where those
  estimates appear in the lm() output: the intercept estimates μ and the
  residual standard error estimates σ.
date: 2026-04-26T00:00:00.000Z
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
---


- [Recap](#recap)
- [Estimating the parameters](#estimating-the-parameters)
- [Which distribution fits best?](#which-distribution-fits-best)
- [What lm() is doing](#what-lm-is-doing)
- [Visualizing the estimated
  distribution](#visualizing-the-estimated-distribution)
- [Summary](#summary)

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

# Theme settings
primary <- "#16a34a"

theme_set(theme_minimal(base_size = 14))
update_geom_defaults(
  "histogram",
  aes(fill = primary, color = "white")
)
```

</details>

## Recap

In Part 2, we argued that the normal distribution is often a sensible
choice for outcomes like heights, because adult heights are plausibly
shaped by many small additive effects, which tend to produce a normal
distribution. This distribution is also a parsimonious choice; it is
defined by just two parameters.

Now we need to estimate those two parameters from our data.

## Estimating the parameters

The normal distribution is defined by two parameters:

- **μ (mu)**: where the distribution is centered
- **σ (sigma)**: how spread out the distribution is

Within the model we’ve proposed, μ and σ are fixed values we’re trying
to pin down. We don’t know them, so we have to estimate them from our
data. Those estimates depend on which 352 people happened to be
measured, and a different sample would give slightly different numbers.
The Greek letters are a reminder that what we care about are the
parameters of our model, not the specific numbers from this particular
sample.

So how do we get from data to estimates? The obvious guess is to use the
sample mean for μ and the sample standard deviation for σ. That guess
turns out to be right, but it’s worth seeing why, because the reason
tells us what it means to fit a distribution to data.

## Which distribution fits best?

Every candidate value of μ gives a different normal distribution. For
each one, we can ask: if heights came from this distribution, how
probable would our 352 heights be? Here are three candidates, all with
the same σ:

<details class="code-fold">
<summary>Code</summary>

``` r
data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

candidates <- c(145, 155, 165)

curves <- map_dfr(candidates, function(mu) {
  tibble(
    x = seq(120, 190, length.out = 500),
    density = dnorm(x, mean = mu, sd = sd(data$height)),
    candidate = paste("μ =", mu)
  )
}) |>
  mutate(candidate = factor(candidate, levels = paste("μ =", candidates)))

ggplot(data, aes(x = height)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 5) +
  geom_line(
    data = curves,
    aes(x = x, y = density, linetype = candidate),
    linewidth = 0.75
  ) +
  labs(
    x = "Height (cm)",
    y = "Density",
    linetype = NULL
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-candidates">

![](3-understanding-regression-part-3_files/figure-commonmark/fig-candidates-1.svg)

Figure 1: Three candidate normal distributions for heights

</div>

The distribution centered at 145 cm puts most of its probability below
where most of our heights are, so many of our observations would be
improbable under it. The same goes for 165 cm, in the other direction.
The distribution centered at 155 cm lines up with the data much better,
so our data are far more probable under it.

This way of scoring a candidate value is called the **likelihood**: how
probable our data are if the parameters had that value. If we calculate
the likelihood for every candidate value of μ, we get a curve:

<details class="code-fold">
<summary>Code</summary>

``` r
mu_grid <- seq(152, 157, length.out = 500)

log_likelihood <- map_dbl(mu_grid, function(mu) {
  sum(dnorm(data$height, mean = mu, sd = sd(data$height), log = TRUE))
})

likelihood <- tibble(
  mu = mu_grid,
  relative = exp(log_likelihood - max(log_likelihood))
)

ggplot(likelihood, aes(x = mu, y = relative)) +
  geom_line(linewidth = 1, color = primary) +
  geom_vline(
    xintercept = mean(data$height),
    linetype = "dashed",
    linewidth = 0.75
  ) +
  labs(
    x = "Candidate value of μ (cm)",
    y = "Relative likelihood"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-likelihood">

![](3-understanding-regression-part-3_files/figure-commonmark/fig-likelihood-1.svg)

Figure 2: Likelihood of candidate values of μ, relative to the best one

</div>

The y-axis shows each candidate’s likelihood relative to the best one.
The raw values are tiny numbers, because they’re the product of 352
individual probabilities, so comparing them to the best candidate is
easier to read.

The curve peaks at the dashed line, which is the sample mean. That’s not
a coincidence: for a normal distribution, the value of μ that makes the
data most probable is always the sample mean.[^1] Picking the parameter
values that make the data most probable is called **maximum likelihood
estimation**.

The same logic works for σ. If σ is too small, heights far from the
center become very improbable. If σ is too large, the distribution
spreads its probability thinly over values we never observed. The value
in between that makes the data most probable is the sample standard
deviation.[^2]

This is what it means to fit a distribution to data: among all the
distributions of the kind we’ve proposed, find the one under which our
data are most probable. For the normal distribution, that happens to be
the one with the sample mean and sample standard deviation as its
parameters.

Let’s calculate them:

<details class="code-fold">
<summary>Code</summary>

``` r
sample_mean <- mean(data$height)
sample_sd <- sd(data$height)
```

</details>

- **Sample mean**: 154.6 cm
- **Sample SD**: 7.74 cm

These are our estimates of μ and σ.

## What lm() is doing

Now let’s run the same regression model from Part 1:

<details class="code-fold">
<summary>Code</summary>

``` r
model <- lm(height ~ 1, data = data)
summary(model)
```

</details>

    Call:
    lm(formula = height ~ 1, data = data)

    Residuals:
         Min       1Q   Median       3Q      Max 
    -18.0721  -6.0071  -0.2921   6.0579  24.4729 

    Coefficients:
                Estimate Std. Error t value Pr(>|t|)    
    (Intercept) 154.5971     0.4127   374.6   <2e-16 ***
    ---
    Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1

    Residual standard error: 7.742 on 351 degrees of freedom

Look at the output:

- The **intercept** is 154.6 cm
- The **residual standard error** is 7.74 cm

Compare these to what we calculated:

- Intercept (154.6) = Sample mean (154.6)
- Residual SE (7.74) = Sample SD (7.74)

They’re identical. When there are no predictors, the intercept equals
the sample mean and the residual standard error equals the sample
standard deviation.

`lm()` doesn’t call them the mean and standard deviation — it calls them
the *intercept* and the *residual standard error*. Those names will make
more sense when we add predictors, but for now the intercept is simply
our estimate of μ and the residual standard error is our estimate of σ.

The name *residual standard error* comes from how it’s computed. A
**residual** is the difference between an observed value and the model’s
prediction. For our intercept-only model, the model’s prediction is the
mean, so each residual is just a height minus the mean. The residual
standard error then squares those residuals, sums them, divides by n −
1, and takes the square root. That’s exactly how the sample standard
deviation is calculated: take each value, subtract the mean, square the
differences, sum them, divide by n − 1, and take the square root.
They’re the same computation.

So `lm()` isn’t doing anything exotic. The intercept is the sample mean
(our estimate of μ) and the residual standard error is the sample
standard deviation (our estimate of σ).

## Visualizing the estimated distribution

Let’s overlay the distribution with our estimated parameters on the
histogram:

<details class="code-fold">
<summary>Code</summary>

``` r
ggplot(data, aes(x = height)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 5) +
  stat_function(
    fun = dnorm,
    args = list(mean = sample_mean, sd = sample_sd),
    linewidth = 0.75,
    color = "black",
    linetype = "dashed"
  ) +
  labs(
    x = "Height (cm)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-estimated-distribution">

![](3-understanding-regression-part-3_files/figure-commonmark/fig-estimated-distribution-1.svg)

Figure 3: Heights with normal distribution using estimated parameters

</div>

This is what our regression model produces: a fully specified
distribution. We chose the normal distribution in Part 2, and now we’ve
pinned down its parameters using our data. We know where the
distribution is centered and how spread out it is. What we don’t yet
know is how much to trust those estimates.

## Summary

We started with a question: what distribution might have generated our
height data? We proposed the normal distribution, and now we’ve
estimated its parameters from our sample: μ = 154.6 cm and σ = 7.7 cm.

But these estimates are based on just one sample of 352 people. If we’d
measured a different group, we’d get different numbers. How much would
they vary? How certain can we be about our estimates? That’s what we’ll
tackle in Part 4.

[^1]: Why? Under a normal distribution, the probability of each
    observation drops off with its squared distance from μ. Making the
    data as probable as possible therefore means making the total
    squared distance to μ as small as possible, and the value that does
    that is the mean. This is also where the “least squares” you may
    have heard of comes from.

[^2]: Almost. Maximum likelihood gives the standard deviation computed
    by dividing by n. The `sd()` function and `lm()` divide by n − 1
    instead, which gives a slightly larger value. With 352 observations
    the difference is tiny. We’ll come back to why n − 1 is used in a
    later post.
