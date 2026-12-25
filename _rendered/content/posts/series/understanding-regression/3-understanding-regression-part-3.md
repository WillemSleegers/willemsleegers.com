---
title: 'Understanding Regression (Part 3): Estimating Parameters'
description: >-
  In Part 2, we chose the normal distribution to describe heights. In this post,
  we estimate its parameters using maximum likelihood and find those estimates
  in the lm() output.
date: 2026-04-26T00:00:00.000Z
updated: 2026-12-24T00:00:00.000Z
series:
  name: Understanding Regression
  part: 3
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

## Recap

In Part 2, we argued that the normal distribution is often a sensible
choice for outcomes like heights, because adult heights are plausibly
shaped by many small additive effects, which tend to produce a normal
distribution. It’s also a parsimonious choice: defined by just two
parameters, it makes the fewest claims beyond a center and a spread.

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
holds up, but it’s worth seeing why, because the reason tells us what it
means to fit a distribution to data.

## Which distribution fits best?

Every candidate value of μ gives a different normal distribution. For
each one, we can ask: if heights came from this distribution, how
probable would our 352 heights be? Here are three candidates, all with
the same σ:

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

log_lik <- function(mu) {
  sum(dnorm(data$height, mean = mu, sd = sd(data$height), log = TRUE))
}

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
    linewidth = 1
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
where most of our heights are, so many of our observations sit where its
curve is low. The same goes for 165 cm, in the other direction. The
distribution centered at 155 cm lines up with the data much better: its
curve is high where most of our observations are.

This way of scoring a candidate value is called the **likelihood**: how
probable our data are if μ had that value.[^1] To get it, we take the
height of the curve at each of our 352 observations and multiply them
together. The differences between candidates are enormous. Our data are
more probable under μ = 155 than under μ = 145 by a factor of roughly 1
followed by 117 zeros. If we calculate the likelihood for every
candidate value of μ, we get a curve:

<details class="code-fold">
<summary>Code</summary>

``` r
mu_grid <- seq(152, 157, length.out = 500)

log_likelihood <- map_dbl(mu_grid, log_lik)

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

To draw this curve, we held σ fixed at the sample standard deviation.
The y-axis shows each candidate’s likelihood relative to the best one.
Notice how narrow the curve is: 2 cm either side of the peak it’s
already close to zero, so the candidates of 145 and 165 cm from the
previous figure wouldn’t even show up on it.

The curve peaks at the dashed line, which is the sample mean. That’s not
a coincidence: for a normal distribution, the value of μ that makes the
data most probable is always the sample mean, whatever value we fix σ
at.[^2] Picking the parameter values that make the data most probable is
called **maximum likelihood estimation**.

The same logic works for σ. If σ is too small, heights far from the
center become very improbable. If σ is too large, the distribution
spreads its probability thinly over values we never observed. The value
in between that makes the data most probable is the sample standard
deviation.[^3]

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
standard deviation. `lm()` uses different names for them because those
names will make more sense once we add predictors.

The name *residual standard error* comes from how it’s computed. A
**residual** is the difference between an observed value and the model’s
prediction. For our intercept-only model, the model’s prediction is the
mean, so each residual is just a height minus the mean. The residual
standard error then squares those residuals, sums them, divides by n −
1, and takes the square root. That’s exactly how the sample standard
deviation is calculated: take each value, subtract the mean, square the
differences, sum them, divide by n − 1, and take the square root.
They’re the same computation.

Two other parts of the output follow from this. The **Residuals** block
at the top summarizes these residuals: the smallest, the largest, and
the quartiles in between. And the “351 degrees of freedom” next to the
residual standard error is that n − 1: our 352 observations minus one.
We’ll see what degrees of freedom are in Part 5.

The remaining columns of the coefficient table (Std. Error, t value and
Pr(\>\|t\|)) are about how much to trust the intercept. We’ll cover the
standard error in Part 4, and the t value and p-value in Part 6.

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
    linewidth = 1,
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

This is the same curve we overlaid in Part 2. There we simply plugged in
the sample mean and standard deviation. Now we know why those are the
values to use: among all normal distributions, this is the one under
which our data are most probable. It’s what our regression model
produces: a fully specified distribution, with a center and a spread.
What we don’t yet know is how much to trust those estimates.

## Summary

We started with a question: what distribution might have generated our
height data? We proposed the normal distribution, and in this post we
estimated its parameters using maximum likelihood: we looked for the
values of μ and σ under which our data are most probable. For the normal
distribution, those are the sample mean and (almost exactly) the sample
standard deviation, which gives an estimate of 154.6 cm for μ and 7.7 cm
for σ. `lm()` reports the same two numbers as the intercept and the
residual standard error.

But these estimates are based on just one sample of 352 people. If we’d
measured a different group, we’d get different numbers. How much would
they vary? How certain can we be about our estimates? That’s what we’ll
tackle in [Part 4](../../../../blog/4-understanding-regression-part-4).

[^1]: Strictly speaking, the probability of observing any exact height,
    like 154.305 cm, is zero, because height is continuous. What the
    curve gives at each point is a density, not a probability. For
    comparing candidates this works the same way: the higher the curve
    at our observations, the more probable data like ours are under that
    distribution.

[^2]: Why? Under a normal distribution, the height of the curve drops
    off with the squared distance between an observation and μ. Because
    the likelihood multiplies these heights together, it ends up
    depending on the squared distances added up over all observations:
    the smaller that total, the higher the likelihood. The value of μ
    that makes the total squared distance smallest is the mean. This is
    also where the “least squares” you may have heard of comes from.

[^3]: Almost. Maximum likelihood gives the standard deviation computed
    by dividing by n. The `sd()` function and `lm()` divide by n − 1
    instead, which gives a slightly larger value. With 352 observations
    the difference is about 0.01 cm. We’ll come back to why n − 1 is
    used in Part 5.
