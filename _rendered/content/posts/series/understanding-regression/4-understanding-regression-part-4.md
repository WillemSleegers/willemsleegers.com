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
- [One sample, many possibilities](#one-sample-many-possibilities)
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

But these estimates are based on a sample, which raises the next
question: how certain can we be about them?

## One sample, many possibilities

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
measured different people, both numbers would come out slightly
different. Both are estimates, and both come with uncertainty.

In this post we’ll focus on μ because `lm()` reports uncertainty for its
parameter estimates in the “Std. Error” column, and that’s μ’s
uncertainty. σ’s uncertainty is a different story, one that `lm()`
doesn’t report. We’ll get to that in Part 5.

To get a sense of how much our estimate of μ would vary, we can simulate
it. In our model, heights come from a normal distribution with
parameters μ and σ. We don’t know those, so for the simulation we use
our estimates in their place: a normal distribution with mean 154.6 cm
and standard deviation 7.7 cm. We draw many samples from it, each the
same size as ours, and calculate the mean of each one.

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
cm.

The center of this histogram is set by our choice: it’s wherever we put
μ. What the simulation tells us is the spread, and the spread doesn’t
depend on that choice. Plugging in a different value for μ would shift
the whole histogram left or right without changing its width. The value
we plug in for σ is a different matter, because it does affect the
spread. We’ll come back to that in Part 5.

This distribution of sample means has a name: the **sampling
distribution of the mean**. More generally, any statistic you could
calculate from a sample (the mean, the standard deviation, a
correlation) has its own sampling distribution.

The dashed line is a normal distribution, and it matches the histogram
closely. Why? In our model, each height comes from a normal
distribution, and adding up values drawn from normal distributions gives
a value that is itself exactly normal. The sample mean is such a sum,
divided by n, so its sampling distribution is exactly normal too.[^1]

## What affects uncertainty?

The sampling distribution we just saw was for samples of n = 352, the
same size as our actual data. But what happens with smaller or larger
samples?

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

range_10 <- sampling_distributions_n |>
  filter(n == "n = 10") |>
  pull(sample_mean_sim) |>
  quantile(c(0.025, 0.975))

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

With n = 10, there’s quite a bit of spread: the middle 95% of sample
means runs from about 150 to 159 cm. With n = 50, the spread narrows.
And with n = 352 (our actual sample), the estimates are tightly packed.

So more data means more precision. We’ll see shortly by how much, and
why.

But sample size isn’t the only thing that matters. The variability of
the data itself also plays a role. If individual heights barely varied
from person to person, you wouldn’t need a large sample to pin down the
mean. But if heights were wildly variable, even a large sample would
leave you uncertain.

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

When individual heights vary less (σ = 4), the sample means are tightly
clustered. When they vary more (σ = 16), even with the same sample size,
our estimates of the mean are much more spread out. More variability in
the data means more uncertainty about the mean.

## The standard error

The spread of a sampling distribution has a name: the **standard error**
(SE). In this case, it tells us how much our estimate of μ would vary
from sample to sample.

We’ve seen that the SE depends on both σ and n. But how exactly? We can
measure the SE directly from our simulations by calculating the standard
deviation of the sample means at each sample size:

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

The dots are the standard errors measured from our simulations. The
dashed line is a formula:

SE = σ / √n

The two agree closely. (In the formula we use our estimate of σ, just as
we did in the simulations.)

The formula also explains what we saw earlier when we varied σ. The SE
is proportional to σ, so doubling σ doubles the SE, which is what
happened in the σ = 4, 8 and 16 panels: each step doubled the spread of
the sample means.

For n, the formula shows diminishing returns. Doubling the sample size
doesn’t halve the SE; to halve it, you need four times as many
observations.

Why diminishing returns? Everyone in the sample contributes to the mean,
but the more people there are, the smaller each person’s contribution.
With 10 people, each one makes up a tenth of the mean, so one unusually
tall person can pull it up noticeably. With 100 people, that same person
makes up a hundredth of the mean, and the other 99 hold it in place.
Each person you add has less influence than the ones before, so each one
shrinks the uncertainty a little less.[^2]

For our heights: SE = 7.7 / √352 = 0.41 cm.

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

Look at the “Std. Error” column: 0.41. That’s the same number we got
from the formula. Now we know what it means: it’s the standard deviation
of the sampling distribution of the intercept, our estimate of μ,
telling us how much that estimate would vary from sample to sample. The
remaining columns, t value and Pr(\>\|t\|), build on this standard
error. They’re the subject of Part 6.

## Summary

Our estimates of μ and σ are based on one sample, and a different sample
would give different estimates. By simulating many samples from our
model, with our estimates standing in for μ and σ, we saw how much the
estimate of μ would vary. That variation is described by the **sampling
distribution of the mean**, and its standard deviation is the **standard
error**.

The standard error depends on two things: how variable the data are (σ)
and how many observations we have (n). It equals σ/√n, so it shrinks
with more data, but with diminishing returns, because each additional
person contributes less to the mean. For our heights data, the SE of μ
is 0.41 cm, which is what `lm()` reports in the “Std. Error” column of
the intercept.

That leaves a loose end: both the simulation and the formula used our
estimate of σ in place of σ itself. That’s where [Part
5](../../../../blog/5-understanding-regression-part-5) picks up.

[^1]: This also holds approximately when the data don’t come from a
    normal distribution. You may recognize the idea from Part 2, where
    adding up many small uniform effects produced a bell shape. The same
    thing happens when we add up observations to compute a mean: for
    most distributions you’ll encounter, the sampling distribution of
    the mean gets closer to normal as the sample size grows. This is
    known as the **central limit theorem**.

[^2]: Why a square root specifically? Each person’s deviation from μ is
    random in direction, so when we add them up, some push the total up
    and others pull it down. They partly cancel. Independent random
    quantities add up on the squared scale: the variance of the total is
    n × σ², so its spread is √n × σ, not n × σ. Dividing the total by n
    to get the mean gives √n × σ / n = σ / √n.
