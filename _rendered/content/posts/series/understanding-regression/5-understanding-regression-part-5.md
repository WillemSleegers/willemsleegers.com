---
title: 'Understanding Regression (Part 5): Uncertainty in σ'
description: >-
  In Part 4, we computed the standard error from our estimate of σ. In this
  post, we look at how much that estimate varies from sample to sample, which
  leads to degrees of freedom.
date: 2026-04-28T00:00:00.000Z
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
draft: true
---


- [Recap](#recap)
- [Our estimate of σ varies too](#our-estimate-of-σ-varies-too)
- [How uncertain is our estimate of
  σ?](#how-uncertain-is-our-estimate-of-σ)
- [Degrees of freedom](#degrees-of-freedom)
- [What this does to the standard
  error](#what-this-does-to-the-standard-error)
- [Back to lm()](#back-to-lm)
- [Summary](#summary)

## Recap

In Part 4, we simulated how much our estimate of μ would vary from
sample to sample. The spread of those estimates is the standard error,
SE = σ/√n, and it’s what `lm()` reports in the “Std. Error” column.

Part 4 also left a loose end. We don’t know σ, so both the simulation
and the formula used our estimate of σ in its place. That estimate comes
from the same sample as our estimate of μ, so it varies from sample to
sample too. In this post, we look at how much it varies and what that
means for the standard error.

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

sample_mean <- mean(data$height)
sample_sd <- sd(data$height)
n <- nrow(data)
```

</details>

## Our estimate of σ varies too

We can see how much our estimate of σ varies the same way we did for μ:
draw many samples from a normal distribution, with our estimates
standing in for μ and σ, and calculate the standard deviation of each
sample. How much an estimate varies depends on the sample size, so we’ll
do this for three sample sizes: 5, 50, and our 352.

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

sample_sizes <- c(5, 50, n)
n_simulations <- 10000

sd_distributions <- map_dfr(sample_sizes, function(size) {
  tibble(
    n = size,
    n_label = paste("n =", size),
    sample_sd_sim = replicate(n_simulations, {
      sd(rnorm(size, mean = sample_mean, sd = sample_sd))
    })
  )
}) |>
  mutate(n_label = factor(n_label, levels = paste("n =", sample_sizes)))

range_5 <- filter(sd_distributions, n == 5)$sample_sd_sim |>
  quantile(c(0.025, 0.975))
range_n <- filter(sd_distributions, n == !!n)$sample_sd_sim |>
  quantile(c(0.025, 0.975))

ggplot(sd_distributions, aes(x = sample_sd_sim)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.2) +
  facet_wrap(~n_label, ncol = 1, scales = "free_y") +
  geom_vline(
    xintercept = sample_sd,
    linetype = "dashed",
    linewidth = 0.75
  ) +
  labs(
    x = "Sample SD (cm)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-sd-sample-sizes">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-sd-sample-sizes-1.svg)

Figure 1: Sample standard deviations from 10,000 simulated samples at
three sample sizes

</div>

The dashed line marks the σ we used in the simulation (7.7 cm). At n =
352, the sample SDs stay close to it: the middle 95% runs from 7.2 to
8.3 cm. At n = 5, they spread much wider: the middle 95% runs from 2.7
to 13 cm, a range that includes SDs below half of σ and above one and a
half times it.

The n = 5 panel is also lopsided, with a long tail to the right. That’s
because an SD can’t go below zero. A sample’s SD can come out at most
7.7 cm too small, but there’s no limit to how much too large it can come
out. At n = 5, the SDs vary enough to run into that floor, so they bunch
up on the left and stretch out on the right. At n = 352, they stay
within about 0.6 cm of σ, far from zero, so the floor doesn’t come into
play and the distribution is symmetric.

## How uncertain is our estimate of σ?

In Part 4, we put a number on how much our estimate of μ varies: the
standard error, the standard deviation of the sample means. We can do
the same for σ by taking the standard deviation of the simulated sample
SDs. Here it is at a range of sample sizes:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

many_sample_sizes <- c(5, 10, 25, 50, 100, 200, n, 500, 1000)

se_sigma_by_n <- map_dfr(many_sample_sizes, function(size) {
  sds <- replicate(n_simulations, {
    sd(rnorm(size, mean = sample_mean, sd = sample_sd))
  })
  tibble(n = size, simulated_se = sd(sds))
})

se_sigma_formula <- tibble(n = 5:1000) |>
  mutate(formula_se = sample_sd / sqrt(2 * (n - 1)))

ggplot(se_sigma_by_n, aes(x = n)) +
  geom_line(
    data = se_sigma_formula,
    aes(y = formula_se),
    linetype = "dashed",
    linewidth = 1
  ) +
  geom_point(aes(y = simulated_se), size = 3, color = primary) +
  labs(
    x = "Sample size (n)",
    y = "Standard error of σ (cm)"
  )
```

</details>

<div id="fig-se-sigma-vs-n">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-se-sigma-vs-n-1.svg)

Figure 2: The standard error of our estimate of σ decreases with sample
size

</div>

The dots are the standard errors measured from the simulations. The
dashed line is a formula:

SE(σ) ≈ σ / √(2(n − 1))

It looks a lot like the formula for μ’s standard error, σ / √n, and it
behaves the same way: it’s proportional to σ, and it shrinks with
diminishing returns as n grows. The differences are the 2 and the n − 1
in place of n.[^1]

For our heights, the standard error of our estimate of σ is 0.29 cm,
about 4% of σ. (As in Part 4, we plug in our estimate of σ for σ.) For a
sample of 5, it would be about 35% of σ.

## Degrees of freedom

The formula has n − 1 where the formula for μ’s standard error has
n. That n − 1 comes from how we estimate σ.

To estimate σ, we’d want each observation’s difference from μ. We don’t
know μ, so we use the sample mean instead. As we saw in Part 3, the
sample mean is the value that makes the total squared difference to our
observations as small as possible, so the differences to the sample mean
come out smaller than the differences to μ would. They miss the amount
the sample mean itself varies around μ, its squared SE of σ²/n, for each
observation. Summed over all n observations, the squared differences
from the sample mean add up, on average, to nσ² − σ² = (n − 1)σ², which
is what n − 1 squared differences from μ would add up to. That’s why the
SD divides by n − 1 rather than n.[^2]

The squared differences from the sample mean don’t just add up to what n
− 1 differences from μ would on average; they also vary as much as n − 1
differences from μ would. That’s why the standard error of σ has n − 1.
If we knew μ, we could use all n differences from μ, and the formula
would be σ / √(2n). This n − 1 is called the **degrees of freedom**.[^3]

The standard error of μ has no such correction, because estimating μ
doesn’t involve a stand-in: the sample mean averages the observations,
and on average it lands on μ.

A sample of 5 has 4 degrees of freedom, and our heights have 351. That
difference is what we saw in the SD figure: with 4, the sample SDs
spread widely, and with 351, they cluster tightly around σ.

## What this does to the standard error

In Part 4, we saw that the SE is proportional to σ: doubling σ doubled
the spread of the sample means. So whatever happens to our estimate of σ
happens to the SE computed from it. A sample whose SD comes out 20% too
small gives an SE that’s 20% too small, and its mean looks more precise
than it is.

That means the SE computed from our estimate of σ is uncertain by the
same proportion as that estimate: about 4% for our heights, and about
35% for a sample of 5. So the “Std. Error” that `lm()` reports is itself
an estimate. At our sample size it’s a precise one; with small samples
it can be far off.

## Back to lm()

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

The residual standard error, 7.74 cm, is our estimate of σ, and the 351
degrees of freedom on the same line are the n − 1 it was computed with.
`lm()` doesn’t report the standard error of this estimate, which we now
know is about 0.29 cm. The Std. Error of 0.41 cm is computed from the
estimate of σ, so it’s uncertain by the same 4%.

That becomes important in Part 6, where we use the SE to check whether a
specific value of μ fits with our estimate. Because the SE is itself an
estimate, that check uses the t-distribution, whose shape depends on the
degrees of freedom. The t value and Pr(\>\|t\|) columns above come from
such a check, one that tests whether μ could be 0.

## Summary

Our estimate of σ comes from the same sample as our estimate of μ, so it
varies from sample to sample too. Its standard error is approximately σ
/ √(2(n − 1)): about 4% of σ for our heights, and much more for small
samples. The SE of μ is computed from that estimate, so it’s uncertain
by the same proportion. The Std. Error that `lm()` reports is itself an
estimate: a precise one at our sample size, but potentially far off with
small samples.

The n − 1 in that formula, the **degrees of freedom**, comes from using
the sample mean as a stand-in for μ: squared differences from the sample
mean add up, on average, to what n − 1 differences from μ would. The
standard error of μ has n, because the sample mean needs no such
stand-in. The degrees of freedom come back in Part 6, where we use the
SE to test values of μ.

[^1]: Two notes on this formula. First, it’s an approximation; the exact
    formula is
    $$SE(\sigma) = \sigma \sqrt{1 - \frac{2}{n-1} \left[\frac{\Gamma(n/2)}{\Gamma((n-1)/2)}\right]^2}$$
    where Γ is the gamma function. The approximation is close even for
    small samples: at n = 5 it’s about 4% too large. Second, the 2 comes
    from working with the variance. The sample variance has a standard
    error of σ² × √(2/(n − 1)), which follows from its sampling
    distribution (a scaled chi-squared distribution). Taking the square
    root to get the SD halves the relative uncertainty, because a
    variance that’s 10% too large gives an SD that’s only about 5% too
    large. Halving √(2/(n − 1)) gives 1/√(2(n − 1)).

[^2]: Strictly speaking, this makes the variance (the squared SD) come
    out equal to σ² on average; the SD itself still comes out slightly
    too small. I go into the bias in more detail in [a separate post on
    why we divide by n − 1](../../../../blog/4-why-divide-by-n-1).

[^3]: You’ll often see n − 1 explained as the number of differences that
    are “free to vary”, because the differences from the sample mean
    always add up to zero. That’s where the name comes from, but it
    doesn’t explain why the correction is needed. The bias does.
