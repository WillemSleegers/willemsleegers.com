---
title: 'Understanding Regression (Part 4): Uncertainty and the Standard Error'
description: >-
  In Part 3, we estimated μ and σ from one sample. In this post, we simulate how
  much the estimate of μ would vary from sample to sample, which leads to the
  standard error.
date: 2026-04-27T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
series:
  name: Understanding Regression
  part: 4
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
---


- [Recap](#recap)
- [How much does our estimate of μ
  vary?](#how-much-does-our-estimate-of-μ-vary)
- [What affects uncertainty?](#what-affects-uncertainty)
- [The standard error](#the-standard-error)
- [Back to lm()](#back-to-lm)
- [Summary](#summary)

## Recap

In Part 3, we estimated the parameters of a normal distribution for
heights, μ (the mean) and σ (the standard deviation), by finding the
values under which our data are most probable. `lm(height ~ 1)` gives
the same estimates: the intercept estimates μ and the residual standard
error estimates σ.

These estimates are based on a sample, though. How certain can we be
about them?

## How much does our estimate of μ vary?

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

sample_mean <- mean(data$height)
sample_sd <- sd(data$height)
```

</details>

Our estimate of μ is 154.6 cm and our estimate of σ is 7.7 cm. If we’d
measured different people, both estimates would have come out slightly
different.

In this post, we look at how much the estimate of μ varies, which is
what `lm()` reports in the “Std. Error” column. `lm()` doesn’t report
how much the estimate of σ varies. We cover that in Part 5.

We can simulate this. In our model, heights come from a normal
distribution with parameters μ and σ. We don’t know those, so for the
simulation we use our estimates in their place: a normal distribution
with mean 154.6 cm and standard deviation 7.7 cm. We draw many samples
from it, each the same size as ours, and calculate the mean of each one.

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

n <- nrow(data)
n_simulations <- 1000

simulate_mean <- function() {
  simulated_sample <- rnorm(n, mean = sample_mean, sd = sample_sd)
  mean(simulated_sample)
}

sample_means <- replicate(n_simulations, simulate_mean())

ggplot(tibble(means = sample_means), aes(x = means)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.1) +
  stat_function(
    fun = dnorm,
    args = list(mean = mean(sample_means), sd = sd(sample_means)),
    linewidth = 1,
    color = "black",
    linetype = "dashed"
  ) +
  labs(
    x = "Sample mean (cm)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-sampling-simulation">

![](4-understanding-regression-part-4_files/figure-commonmark/fig-sampling-simulation-1.svg)

Figure 1: Distribution of sample means from 1000 simulated samples, with
a normal distribution for comparison

</div>

Each bar shows how often a sample mean in that range came up across 1000
simulated samples. Nearly all of them (98%) fall within 1 cm of 154.6
cm, the value we used for μ. With a sample of this size, then, we
wouldn’t expect an estimate to be much more than 1 cm away from μ.

The simulation shows how much the estimates vary, not what μ is. The
histogram is centered on 154.6 cm only because we used that value for μ.
With another value, the whole histogram would shift left or right, but
its width would stay the same. The width does depend on the value we use
for σ.

This distribution of sample means is called the **sampling distribution
of the mean**. Any statistic we calculate from a sample, such as a
standard deviation or a correlation, has its own sampling distribution.

The dashed line is a normal distribution, and it matches the histogram
closely. In our model, each height comes from a normal distribution, and
a sum of values from a normal distribution is itself normally
distributed. The sample mean is such a sum, divided by n, so its
sampling distribution is normal too.[^1]

## What affects uncertainty?

Those were samples of 352 people, the same size as our actual sample.
The figure below compares them with samples of 10 and 50 people.

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

sample_sizes <- c(10, 50, 352)

sampling_distributions_n <- map_dfr(
  sample_sizes,
  function(size) {
    means <- replicate(n_simulations, {
      mean(rnorm(size, mean = sample_mean, sd = sample_sd))
    })
    tibble(
      sample_mean_sim = means,
      n = paste("n =", size)
    )
  }
) |>
  mutate(n = factor(n, levels = paste("n =", sample_sizes)))

middle_95 <- function(size) {
  sampling_distributions_n |>
    filter(n == paste("n =", size)) |>
    pull(sample_mean_sim) |>
    quantile(c(0.025, 0.975))
}

range_10 <- middle_95(10)
range_50 <- middle_95(50)
range_352 <- middle_95(352)

ggplot(sampling_distributions_n, aes(x = sample_mean_sim)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.2) +
  facet_wrap(~n, ncol = 1, scales = "free_y") +
  geom_vline(
    xintercept = sample_mean,
    linetype = "dashed",
    linewidth = 0.75
  ) +
  labs(
    x = "Sample mean (cm)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-sample-sizes">

![](4-understanding-regression-part-4_files/figure-commonmark/fig-sample-sizes-1.svg)

Figure 2: Sampling distributions at different sample sizes

</div>

With 10 people, the middle 95% of sample means runs from 149.6 to 159.2
cm. With 50 people, it runs from 152.6 to 156.8 cm, and with 352 people
from 153.8 to 155.4 cm. The more people we measure, the less our
estimate varies.

The variability of the heights matters too. If everyone were about the
same height, even a small sample would give a mean close to μ. If
heights differ a lot, the sample mean depends more on who we happen to
measure.

We can see this by running the same simulation with different values of
σ, keeping the sample size fixed at n = 352:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

sd_values <- c(4, 8, 16)

sampling_distributions_sd <- map_dfr(
  sd_values,
  function(sd_val) {
    means <- replicate(n_simulations, {
      mean(rnorm(n, mean = sample_mean, sd = sd_val))
    })
    tibble(
      sample_mean_sim = means,
      sd_label = paste("σ =", sd_val)
    )
  }
) |>
  mutate(sd_label = factor(sd_label, levels = paste("σ =", sd_values)))

sd_means <- sampling_distributions_sd |>
  summarize(sd = sd(sample_mean_sim), .by = sd_label) |>
  pull(sd)

ggplot(sampling_distributions_sd, aes(x = sample_mean_sim)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.2) +
  facet_wrap(~sd_label, ncol = 1, scales = "free_y") +
  geom_vline(
    xintercept = sample_mean,
    linetype = "dashed",
    linewidth = 0.75
  ) +
  labs(
    x = "Sample mean (cm)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-sd-values">

![](4-understanding-regression-part-4_files/figure-commonmark/fig-sd-values-1.svg)

Figure 3: Sampling distributions at different levels of variability

</div>

Each time σ doubles, the spread doubles too. The standard deviation of
the sample means is 0.21 cm with σ = 4, 0.42 cm with σ = 8, and 0.84 cm
with σ = 16.

## The standard error

The standard deviation of a sampling distribution is called the
**standard error** (SE). Here, it tells us how much our estimate of μ
would vary from sample to sample.

We’ve seen that the SE depends on both n and σ. To see how it changes
with n, we can run the simulation at more sample sizes and calculate the
standard deviation of the sample means at each one:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

many_sample_sizes <- c(10, 25, 50, 100, 200, 352, 500, 1000)

se_by_n <- map_dfr(
  many_sample_sizes,
  function(size) {
    means <- replicate(n_simulations, {
      mean(rnorm(size, mean = sample_mean, sd = sample_sd))
    })
    tibble(
      n = size,
      simulated_se = sd(means)
    )
  }
)

se_formula <- tibble(n = 10:1000) |>
  mutate(formula_se = sample_sd / sqrt(n))

ggplot(se_by_n, aes(x = n)) +
  geom_line(
    data = se_formula,
    aes(y = formula_se),
    color = "#4D4D4D",
    linetype = "dashed",
    linewidth = 1
  ) +
  geom_point(aes(y = simulated_se), size = 3, color = primary) +
  scale_y_continuous(
    limits = c(0, NA),
    breaks = seq(0, 2.5, 0.5),
    expand = expansion(mult = c(0, 0.05))
  ) +
  labs(
    x = "Sample size (n)",
    y = "Standard error (cm)"
  )
```

</details>

<div id="fig-se-vs-n">

![](4-understanding-regression-part-4_files/figure-commonmark/fig-se-vs-n-1.svg)

Figure 4: Standard error decreases with sample size, but not linearly

</div>

The dots are the standard errors from our simulations. They fall along
the dashed line, which shows the standard error according to this
formula (with our estimate of σ in place of σ):

SE = σ / √n

The SE is proportional to σ, which is why the spread doubled each time
we doubled σ. A larger sample lowers the SE, but with diminishing
returns: to halve the SE, we need four times as many people.

The returns diminish because each person contributes less to the mean as
the sample grows. With 10 people, each one makes up a tenth of the mean,
so one unusually tall person can raise it noticeably. With 100 people,
that same person makes up only a hundredth of it. Adding one more person
therefore does less to reduce the SE in a large sample than in a small
one.[^2]

## Back to lm()

Let’s return to the `lm()` output:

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

The “Std. Error” column shows 0.41 cm. The formula gives the same
number: 7.7 / √352 = 0.41 cm. It’s the standard deviation of the
sampling distribution of the intercept, our estimate of μ, so it tells
us how much that estimate would vary from sample to sample. The t value
and Pr(\>\|t\|) columns are based on this standard error. We cover them
in Part 6.

## Summary

Our estimates of μ and σ are based on one sample, and a different sample
would give different estimates. By simulating many samples from our
model, with our estimates standing in for μ and σ, we saw how much the
estimate of μ would vary. That variation is described by the **sampling
distribution of the mean**, and its standard deviation is the **standard
error**.

The standard error equals σ/√n, so it is larger when heights vary more
and smaller when we measure more people. For our heights, it is 0.41 cm,
which is what `lm()` reports in the “Std. Error” column for the
intercept.

Both the simulation and the formula used our estimate of σ in place of σ
itself. In [Part 5](../../../../blog/5-understanding-regression-part-5),
we look at how uncertain that estimate is and what that means for the
standard error of μ.

[^1]: This also holds approximately when the data don’t come from a
    normal distribution. Because the sample mean is a sum of
    observations divided by n, the central limit theorem from Part 2
    applies: for most distributions you’ll encounter, the sampling
    distribution of the mean gets closer to normal as the sample size
    grows.

[^2]: Why a square root specifically? Each person’s deviation from μ is
    random in direction, so when we add them up, some push the total up
    and others pull it down. They partly cancel. Independent random
    quantities add up on the squared scale: the variance of the total is
    n × σ², so its spread is √n × σ, not n × σ. Dividing the total by n
    to get the mean gives √n × σ / n = σ / √n.
