---
title: 'Understanding Regression (Part 5): σ and the t-Distribution'
description: >-
  In Part 4, we used our estimate of σ in place of σ. In this post, we look at
  how much that estimate varies, what that does to the standard error, and how
  the t-distribution accounts for it.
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
- [σ varies too](#σ-varies-too)
- [What this does to the standard
  error](#what-this-does-to-the-standard-error)
- [Distance in estimated SEs](#distance-in-estimated-ses)
- [The t-distribution](#the-t-distribution)
- [Degrees of freedom](#degrees-of-freedom)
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

## σ varies too

We can see how much our estimate of σ varies the same way we did for μ:
draw many samples from a normal distribution, with our estimates
standing in for μ and σ, and calculate the standard deviation of each
sample. How much an estimate varies depends on the sample size, so we’ll
do this for three sample sizes: 5, 50, and our 352.

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

sample_sizes <- c(5, 50, 352)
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

sds_5 <- filter(sd_distributions, n == 5)$sample_sd_sim
range_5 <- quantile(sds_5, c(0.025, 0.975))
range_352 <- filter(sd_distributions, n == 352)$sample_sd_sim |>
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
8.3 cm. At n = 5, they’re all over the place: the middle 95% runs from
2.7 to 13 cm, even though every sample came from the same distribution.

The n = 5 panel is also lopsided, with a long tail to the right. That’s
because an SD can’t go below zero. The σ we used is 7.7 cm, so a
sample’s SD can come out at most 7.7 cm too small, but there’s no limit
to how much too large it can come out. At n = 5, the SDs vary enough to
run up against that floor, so the distribution gets squeezed on the left
and stretches out on the right. At n = 352, the SDs stay within about
0.6 cm of 7.7 cm, far from zero, so the floor doesn’t matter and the
distribution is symmetric.

One more thing to notice, because it matters later: at n = 5, most
samples (59%) give an SD below the σ they were drawn from.

## What this does to the standard error

In Part 4, we saw that the SE is proportional to σ: doubling σ doubled
the spread of the sample means. So whatever happens to our estimate of σ
happens to the SE computed from it. A sample whose SD comes out 20% too
small gives an SE that’s 20% too small, and its mean looks more precise
than it is.

Does that matter? It depends on what we use the SE for. Most of the time
we use it to judge a distance: is the estimate close to some value of μ
or far from it? A distance of 2 cm means something different when the SE
is 0.4 cm than when it’s 4 cm, so what we want is the distance in SEs.
That question sits behind all three goals from Part 1. A confidence
interval asks which values of μ lie within a few SEs of our estimate, a
test asks how many SEs our estimate is from one specific value, and a
prediction interval asks a similar question about a new observation.

If we knew σ, we could measure distances in the exact SE. We don’t, so
we have to measure in the SE computed from our sample, the one `lm()`
reports. Let’s see what that does.

## Distance in estimated SEs

To see the effect clearly, we’ll use samples of 5, where the SD varies
most. For each simulated sample, we take the distance between its mean
and μ (the value we used in the simulation) and divide it by the SE in
two ways: once with the SE computed from σ, and once with the SE
computed from that sample’s own SD.

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

n_small <- 5

simulate_distances <- function() {
  sim <- rnorm(n_small, mean = sample_mean, sd = sample_sd)
  se_known <- sample_sd / sqrt(n_small)
  se_estimated <- sd(sim) / sqrt(n_small)
  tibble(
    known = (mean(sim) - sample_mean) / se_known,
    estimated = (mean(sim) - sample_mean) / se_estimated
  )
}

distances <- map_dfr(1:n_simulations, \(i) simulate_distances())

distances_long <- distances |>
  pivot_longer(everything(), names_to = "se", values_to = "distance") |>
  mutate(
    se = factor(
      se,
      levels = c("known", "estimated"),
      labels = c("σ known", "σ estimated")
    )
  )

x_range <- seq(-6, 6, length.out = 500)

curves <- bind_rows(
  tibble(x = x_range, density = dnorm(x_range), se = "σ known"),
  tibble(
    x = x_range,
    density = dt(x_range, df = n_small - 1),
    se = "σ estimated"
  )
) |>
  mutate(se = factor(se, levels = c("σ known", "σ estimated")))

ggplot(distances_long, aes(x = distance)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.25) +
  geom_line(
    data = curves,
    aes(x = x, y = density),
    linetype = "dashed",
    linewidth = 1
  ) +
  facet_wrap(~se, ncol = 1) +
  coord_cartesian(xlim = c(-6, 6)) +
  labs(
    x = "Distance from μ (SEs)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-known-vs-estimated">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-known-vs-estimated-1.svg)

Figure 2: Distance between the sample mean and μ in 10,000 simulated
samples of 5, in SEs. Top: SE computed from σ. Bottom: SE computed from
each sample’s own SD.

</div>

Both panels use the same simulated samples; the only difference is the
SE we divide by. In the top panel, the distances follow a normal
distribution (the dashed curve). That’s what Part 4 would lead us to
expect: sample means are normally distributed, and dividing them all by
the same number doesn’t change that.

In the bottom panel, the center looks similar, but more distances land
far out: 3.8% of samples end up more than 3 SEs from μ, compared to 0.2%
in the top panel.

The reason is the samples that underestimate σ, and at n = 5 that’s most
of them. A sample whose SD comes out too small gets an SE that’s too
small, and dividing by a small number gives a large distance. A sample
with an SD near zero produces an enormous one. Samples whose SD comes
out too large get a distance that’s too small, which pulls them toward
the center rather than out into the tails.

Notice what didn’t change: the sample means are the same in both panels,
and just as normally distributed. What changed is the ruler we measure
them with. The heavier tails come from measuring with an estimated SE,
not from the means.

## The t-distribution

The dashed curve in the bottom panel is the **t-distribution**. It
describes exactly what we simulated: the distance between a sample mean
and μ, measured in estimated SEs, when the data come from a normal
distribution.[^1]

Unlike the normal distribution, the t-distribution doesn’t need a center
and a spread. Distances are measured from μ, so it’s centered at 0, and
they’re measured in SEs, so the scale is fixed too. It has one
parameter, which sets how heavy the tails are: the **degrees of
freedom**.

## Degrees of freedom

The heavy tails come from imprecision in our estimate of σ, so the
parameter that sets them should reflect how much information our sample
has about σ. That’s what the degrees of freedom count.

With a single observation, we’d have an estimate of μ but no information
about σ at all: the one value is the sample mean, so there’s no distance
to measure. A second observation gives us one distance’s worth of
information about the spread, a third gives us two, and so on.
Estimating the mean uses up the first observation, so n observations
carry n − 1 pieces of information about σ.[^2] For our samples of 5,
that’s 4 degrees of freedom, and that’s the t-distribution in the bottom
panel.

The same n − 1 shows up in the SD itself, where we divide the sum of
squared distances by n − 1 rather than n. To compute the SD, we’d want
each observation’s distance from μ, which we don’t know, so we use the
distance from the sample mean instead. The sample mean sits in the
middle of our observations by construction, so these distances are a
little smaller, on average, than the distances to μ would be. Dividing
by n − 1 instead of n makes up for that. Strictly speaking, it makes the
variance (the squared SD) come out equal to σ² on average; the SD itself
still comes out slightly too small. I go into this in more detail in [a
separate post on why we divide by n −
1](../../../../blog/4-why-divide-by-n-1).

With more data, the tails thin out quickly:

<details class="code-fold">
<summary>Code</summary>

``` r
convergence <- bind_rows(
  tibble(x = x_range, density = dt(x_range, df = 4), label = "n = 5"),
  tibble(x = x_range, density = dt(x_range, df = 49), label = "n = 50"),
  tibble(x = x_range, density = dt(x_range, df = 351), label = "n = 352"),
  tibble(x = x_range, density = dnorm(x_range), label = "Normal")
) |>
  mutate(
    label = factor(label, levels = c("n = 5", "n = 50", "n = 352", "Normal"))
  )

ggplot(convergence, aes(x = x, y = density, color = label, linetype = label)) +
  geom_line(linewidth = 1) +
  scale_color_manual(
    values = c(
      scales::alpha("black", 0.35),
      scales::alpha("black", 0.6),
      "black",
      primary
    )
  ) +
  scale_linetype_manual(values = c("solid", "solid", "solid", "dashed")) +
  labs(
    x = "Distance from μ (SEs)",
    y = "Density",
    color = NULL,
    linetype = NULL
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-t-convergence">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-t-convergence-1.svg)

Figure 3: The t-distribution gets closer to the normal distribution as
the sample size grows

</div>

At n = 5, the tails are clearly heavier than the normal’s. At n = 50,
the t-distribution is already close to the normal, and at n = 352 the
two are indistinguishable. It’s the same pattern as in the SD figure:
with more data, σ is estimated precisely, the SE barely varies from
sample to sample, and measuring in estimated SEs is almost the same as
measuring in the exact SE.

So for our heights, the loose end from Part 4 turns out to be a small
one. With 351 degrees of freedom, the probability of a distance beyond 3
SEs is 0.29% under the t-distribution, against 0.27% under the normal.
With small samples the difference is much larger, and the t-distribution
accounts for it at any sample size.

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

The residual standard error, 7.74 cm, is our estimate of σ, and we’ve
now seen that it has its own uncertainty. `lm()` doesn’t report that
uncertainty as a number. Instead, wherever a standard error is used, R
uses the t-distribution, which accounts for the SE being computed from
an estimate of σ. The 351 degrees of freedom on the same line are the
degrees of freedom of that t-distribution.

You’ll find it in the t value and Pr(\>\|t\|) columns, which test
whether μ could be 0, and in the confidence and prediction intervals
we’ll get from `confint()` and `predict()` later in the series. The
tests come first, in Part 6.

## Summary

σ is estimated from the same sample as μ, so it varies from sample to
sample too: a lot at small sample sizes, very little at ours. Because
the SE is computed from that estimate, the SE varies along with it.

The sample mean itself stays normally distributed. But its distance from
μ, measured in estimated SEs, follows the **t-distribution**, which has
heavier tails than the normal because samples that underestimate σ
produce distances that are too large. How heavy the tails are depends on
the **degrees of freedom**, n − 1: how much information the sample has
about σ. With our 351 degrees of freedom, the t-distribution is almost
identical to the normal.

`lm()` doesn’t report σ’s uncertainty directly, but R uses the
t-distribution wherever a standard error is used: in tests, confidence
intervals, and prediction intervals. We start with tests in Part 6.

[^1]: It was first published in 1908 by William Gosset, who wrote under
    the pseudonym “Student”, which is why it’s often called Student’s
    t-distribution.

[^2]: This is also where the name comes from. Of the n distances from
    the sample mean, only n − 1 are free to vary, because together they
    always add up to zero: once you know n − 1 of them, the last one is
    fixed.
