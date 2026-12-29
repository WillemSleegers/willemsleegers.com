---
title: 'Understanding Regression (Part 5): Uncertainty in σ'
description: >-
  In Part 4, we looked at how much our estimate of μ would vary from sample to
  sample. In this post, we do the same for our estimate of σ and see what that
  means for the standard error of μ.
date: 2026-12-25T00:00:00.000Z
updated: 2026-12-29T00:00:00.000Z
series:
  name: Understanding Regression
  part: 5
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
---


- [Recap](#recap)
- [Our estimate of σ varies too](#our-estimate-of-σ-varies-too)
- [A sample looks less spread out around its own
  mean](#a-sample-looks-less-spread-out-around-its-own-mean)
- [How uncertain is our estimate of
  σ?](#how-uncertain-is-our-estimate-of-σ)
- [What this means for the standard error of
  μ](#what-this-means-for-the-standard-error-of-μ)
- [Back to lm()](#back-to-lm)
- [Summary](#summary)

## Recap

In Part 4, we simulated how much our estimate of μ would vary from
sample to sample. The spread of those estimates is the standard error,
and it’s what `lm()` reports in the “Std. Error” column.

The standard error of μ depends on σ. We don’t know σ, so we used our
estimate of it. That estimate comes from the same sample of 352 people.
With different people it would have been different, and so would the
standard error. In this post, we look at how far off our estimate of σ
can be, and what that means for the standard error of μ.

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
sample. We’ll do this for samples of 5, 50, and 352 people.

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

The dashed line marks the σ we used in the simulation (7.7 cm). With 352
people, the sample SDs stay close to it: the middle 95% runs from 7.2 to
8.3 cm. With 5 people, it runs from 2.7 to 13 cm. One sample of 5 could
suggest that heights hardly vary, and another that they vary much more
than they do.

The distribution for 5 people is also lopsided, with a longer tail on
the right than on the left. An SD can’t go below zero, but there’s no
limit to how large it can get, so our estimate can end up further above
σ than below it. In larger samples, the SDs stay far enough from zero
for this not to matter.

## A sample looks less spread out around its own mean

Varying from sample to sample isn’t the only problem with estimating σ.
σ describes how far heights tend to be from μ, so to estimate it, we’d
want to know how far each person in our sample is from μ. We don’t know
μ, so we measure from the sample mean instead.

In a simulation we can do both, because we choose μ ourselves. As
before, we set it to 154.6 cm, our estimate from the 352 people. Here is
one simulated sample of 5 people, measured from that μ and from the mean
of the 5 people themselves:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(4)

heights_5 <- sort(rnorm(5, mean = sample_mean, sd = sample_sd))
total_mu <- sum((heights_5 - sample_mean)^2)
total_mean <- sum((heights_5 - mean(heights_5))^2)

center_labels <- c(
  sprintf("Measured from μ (%.1f cm)", sample_mean),
  sprintf("Measured from the mean of these 5 people (%.1f cm)", mean(heights_5))
)

two_centers <- tibble(
  center = c(sample_mean, mean(heights_5)),
  label = factor(center_labels, levels = center_labels)
) |>
  crossing(tibble(person = 1:5, height = heights_5))

ggplot(two_centers, aes(x = height, y = person)) +
  geom_segment(
    aes(xend = center, yend = person),
    linewidth = 1,
    color = primary
  ) +
  geom_vline(aes(xintercept = center), linetype = "dashed", linewidth = 0.75) +
  geom_point(size = 3, color = primary) +
  facet_wrap(~label, ncol = 1) +
  labs(x = "Height (cm)", y = NULL) +
  scale_y_continuous(breaks = NULL, expand = expansion(mult = 0.15))
```

</details>

<div id="fig-two-centers">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-two-centers-1.svg)

Figure 2: The same 5 simulated heights, measured from μ and from their
own mean

</div>

On average, the people in this sample are taller than μ, so the sample
mean lies above it. If we square the differences and add them up, as we
do to calculate the SD, we get 250 when we measure from μ and only 156
when we measure from the sample mean.

The total is always smaller when we measure from the sample mean,
although the difference is usually not as large as in this sample. The
sample mean is calculated from the same people whose differences we’re
measuring, which puts it at their center, and no other point gives a
smaller total of squared differences. If we simply averaged the squared
differences, we’d therefore systematically underestimate how much
heights vary. What we miss by measuring from the sample mean is the
distance between it and μ.

Fortunately, we know how large that distance tends to be. In Part 4 we
saw how much the sample mean varies around μ: its standard error is σ /
√n, which squared is one nth of σ². So on average, the squared
differences fall short by one nth. With 5 people that’s a fifth, and
dividing the total by 4 instead of 5 makes up for it. With our 352
people, the shortfall is only one 352nd, so dividing by 351 instead of
352 hardly changes anything.[^1]

That’s why `sd()` and `lm()` divide by n − 1. The number they divide by
is called the **degrees of freedom**: the number of observations minus
the number of parameters we had to estimate before we could measure the
differences.[^2] Here we only had to estimate μ, so we subtract one.

## How uncertain is our estimate of σ?

Dividing by n − 1 instead of n raises our estimate of σ, but the
estimate still varies from sample to sample. We can put a number on that
variation the same way we did for μ, by taking the standard deviation of
the estimates from all the simulated samples. That’s the standard error
of our estimate of σ. Here it is at a range of sample sizes:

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
    y = "Standard error of σ (cm)"
  )
```

</details>

<div id="fig-se-sigma-vs-n">

![](5-understanding-regression-part-5_files/figure-commonmark/fig-se-sigma-vs-n-1.svg)

Figure 3: The standard error of our estimate of σ decreases with sample
size

</div>

The dots are the standard errors measured from the simulations. The
dashed line is a formula that gives a close approximation:[^3]

SE(σ) ≈ σ / √(2(n − 1))

This resembles the formula for the standard error of μ, σ / √n. The more
heights vary, the more uncertain the estimate, and larger samples help,
but with diminishing returns. The n − 1 is there because dividing by it,
instead of by n, scales up the estimate, and with it how much the
estimate varies.

The 2 makes the standard error of σ smaller than that of μ. Our estimate
of μ is an average of heights, while our estimate of σ is based on how
far those heights are from the center. These distances vary less than
the heights themselves: someone 8 cm above the center and someone 8 cm
below it differ by 16 cm in height, but they are equally far from the
center. An estimate based on something that varies less also varies less
itself. For a normal distribution, that makes the standard error of σ
smaller by a factor of about √2, which is the 2 in the formula.[^4]

The 2 is only correct if the heights are normally distributed. If
extreme heights were more common than in a normal distribution, the
distances from the center would vary more, and so would our estimate of
σ. The formula for the standard error of μ doesn’t have this limitation:
it works whatever the shape of the distribution.

For our heights, the standard error of our estimate of σ is 0.29 cm,
compared with 0.41 cm for μ. (As in Part 4, we plug in our estimate of σ
for σ.)

## What this means for the standard error of μ

The standard error of μ is our estimate of σ divided by √n, so when our
estimate of σ is off, the standard error is off with it. If the people
in our sample happen to be similar in height, the SD comes out too
small, and the sample mean looks more precise than it is.

To see how much this matters, we can go back to the simulated samples
and use the SD of each sample to calculate the standard error of μ. In a
simulation we also know σ, because we chose it, so we can compare these
standard errors to the one we’d get with σ itself:

<details class="code-fold">
<summary>Code</summary>

``` r
sd_distributions |>
  mutate(se = sample_sd_sim / sqrt(n)) |>
  group_by(n) |>
  summarize(
    lower = quantile(se, 0.025),
    upper = quantile(se, 0.975)
  ) |>
  mutate(
    known = sprintf("%.2f cm", sample_sd / sqrt(n)),
    estimated = sprintf("%.2f to %.2f cm", lower, upper)
  ) |>
  select(n, known, estimated) |>
  knitr::kable(
    col.names = c("Sample size", "σ known", "σ estimated (middle 95%)"),
    align = "rrr"
  )
```

</details>

<div id="tbl-se-ranges">

Table 1: The standard error of μ when we know σ and when we estimate it

<div class="cell-output-display">

| Sample size | σ known | σ estimated (middle 95%) |
|------------:|--------:|-------------------------:|
|           5 | 3.46 cm |          1.21 to 5.81 cm |
|          50 | 1.09 cm |          0.88 to 1.31 cm |
|         352 | 0.41 cm |          0.38 to 0.44 cm |

</div>

</div>

With 352 people, estimating σ makes only a small difference to the
standard error: it’s usually within about 7% of the 0.41 cm we’d get if
we knew σ. With 50 people, it’s usually within about 20%. With 5 people,
it usually ranges from a third of what it would be with σ known to more
than one and a half times as large.

For our heights, then, our estimate of σ is a reasonable stand-in for σ
when we calculate the standard error. But the smaller the sample, the
less we can rely on it.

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

We can now read the whole last line of this output. The residual
standard error, 7.74 cm, is our estimate of σ. The 351 degrees of
freedom are our 352 observations minus the one parameter, μ, that we had
to estimate first, and they’re what the squared differences were divided
by. `lm()` doesn’t report how uncertain the estimate of σ is, but we now
know that its standard error is about 0.29 cm.

That leaves the t value and Pr(\>\|t\|), which are the subject of Part
6.

## Summary

Our estimate of σ comes from one sample, so it would have been different
with different people. How different is described by its standard error,
approximately σ / √(2(n − 1)).

A sample is also less spread out around its own mean than around μ, so
averaging the squared differences from the sample mean would
underestimate σ. Dividing by the **degrees of freedom**, here n − 1,
corrects for that.

When our estimate of σ is off, the standard error of μ is off with it.
With our 352 people this makes little difference, but with only 5 people
the standard error can come out far too small or far too large.

We now know how much our estimates of μ and σ would vary from sample to
sample, but not which values of μ are plausible given the one estimate
we have. In [Part
6](../../../../blog/6-understanding-regression-part-6), we propose a
value for μ and check whether our estimate fits with it.

[^1]: Strictly speaking, this makes the variance (the squared SD) come
    out right on average. The SD itself is still slightly too small,
    mostly in very small samples. I go into the correction in more
    detail in [a separate post on why we divide by n −
    1](../../../../blog/4-why-divide-by-n-1).

[^2]: You’ll often see n − 1 explained as the number of differences that
    are “free to vary”, because the differences from the sample mean
    always add up to zero. That’s where the name comes from, but it
    doesn’t explain why dividing by n would give an estimate that’s too
    low. Measuring from the sample mean instead of μ does.

[^3]: The exact formula is
    $$SE(\sigma) = \sigma \sqrt{1 - \frac{2}{n-1} \left[\frac{\Gamma(n/2)}{\Gamma((n-1)/2)}\right]^2}$$
    where Γ is the gamma function. The approximation is close even for
    small samples: at n = 5 it’s about 4% too large.

[^4]: Why √2 exactly? To estimate σ, we first calculate the variance,
    the square of the SD. The sample variance has a standard error of σ²
    × √(2/(n − 1)), which follows from its sampling distribution (a
    scaled chi-squared distribution). As a proportion of σ², that’s
    √(2/(n − 1)). The variance is the SD multiplied by itself, so an
    error in the SD counts twice: an SD that’s 5% too large gives a
    variance that’s 1.05 × 1.05 = 1.1025 times σ², or about 10% too
    large. The proportional error in the SD is therefore about half the
    proportional error in the variance, and half of √(2/(n − 1)) is
    1/√(2(n − 1)). The halving is less accurate for larger errors, which
    is why the formula is an approximation that gets better as n grows.
