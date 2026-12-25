---
title: 'Understanding Regression (Part 6): The t-Value'
description: >-
  Parts 4 and 5 completed the estimation goal. Here we turn to the second goal
  from Part 1 — hypothesis testing. We introduce the t-value as a measure of how
  compatible an estimate is with a specific null value, and explain why it
  follows the t-distribution.
date: 2025-01-21T00:00:00.000Z
series:
  name: Understanding Regression
  part: 6
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
draft: true
---


- [Recap](#recap)
- [Hypothesis testing](#hypothesis-testing)
- [The t-value](#the-t-value)
- [t-values have a distribution, too](#t-values-have-a-distribution-too)
- [Degrees of freedom](#degrees-of-freedom)
- [Back to lm()](#back-to-lm)
- [Summary](#summary)

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

primary <- "#16a34a"

theme_set(theme_minimal(base_size = 16))
update_geom_defaults(
  "histogram",
  aes(fill = primary, color = "white")
)
```

</details>

## Recap

Parts 4 and 5 worked through the first two columns of the `lm()` output:
the estimate of μ and its standard error. Those posts addressed the
estimation goal from Part 1, including quantifying uncertainty. The SE
tells us how much our estimate would vary from sample to sample. Part 5
established that σ is uncertain too. \[maybe repeat here that we have
captured the normal distribution now with the two parameters and
established their uncertainty\].

Now we move to the second goal: hypothesis testing.

<details class="code-fold">
<summary>Code</summary>

``` r
data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

sample_mean <- mean(data$height)
sample_sd <- sd(data$height)
n <- nrow(data)
se <- sample_sd / sqrt(n)

t_vs_0 <- sample_mean / se
t_vs_155 <- (sample_mean - 155) / se
```

</details>

## Hypothesis testing

Before we can ask what hypothesis testing does, it helps to notice what
we actually have. We have an estimate of μ, a number computed from our
sample. What we don’t have is μ itself. As we saw in Part 4, different
samples produce different estimates. Our estimate is one draw from a
sampling distribution centered at μ. We can’t simply read μ off a single
draw.

Our estimate is 154.6 cm. But because estimates vary from sample to
sample, we can’t conclude that μ = 154.6. A μ of 158, 162, or 155 would
all produce estimates near 154.6 some of the time. Any single estimate
is consistent with a range of possible parameter values.

We can’t go directly from estimate to parameter. But we can go the other
way: pick a specific parameter value, derive what estimates would look
like under that assumption, and ask whether ours fits. That is what
hypothesis testing asks: if the parameter were some specific value,
would our estimate be a plausible outcome?

It’s not as satisfying as directly knowing what μ is. But being able to
say “our data are inconsistent with μ = X” is still useful — it rules
that value out. Each value we can rule out narrows the range of what μ
plausibly is, even if it never pins it down exactly.

This is what the **null hypothesis** does. It proposes a specific value
for the parameter, which gives us a fully specified sampling
distribution for our estimate. Then we ask whether our observed estimate
is a plausible draw from that distribution.

The value the null hypothesis assigns to the parameter is called the
**null value**. A common choice is 0. In many situations, 0 serves as a
natural baseline: it represents the absence of an effect, or nothing
going on. Asking whether our estimate is consistent with μ = 0 is a way
of asking whether there is anything worth explaining. `lm()` uses 0 as
the null value for every coefficient it reports.

## The t-value

If the null hypothesis is true — say, that μ = 155 cm — then we know
what our sampling distribution of estimates looks like: it’s centered at
155 cm, with a spread of one SE. Our observed estimate of 154.6 cm is
one draw from that distribution, if the null is true. The question is
where it falls.

To locate our estimate within the null distribution, we need to put it
on the same scale: subtract the center (155 cm) and divide by the spread
(the SE, 0.41 cm). That gives us a standardized position:

$$t = \frac{\text{Estimate} - \text{null value}}{\text{SE}} = \frac{154.6 - 155}{0.41} \approx -0.98$$

Our estimate falls about 1 standard errors below the center of the null
distribution.

<details class="code-fold">
<summary>Code</summary>

``` r
standardizing <- bind_rows(
  tibble(
    x = seq(155 - 4 * se, 155 + 4 * se, length.out = 500),
    density = dnorm(x, mean = 155, sd = se),
    panel = "Raw (cm)"
  ),
  tibble(
    x = seq(-4, 4, length.out = 500),
    density = dnorm(x),
    panel = "Standardized (SE units)"
  )
) |>
  mutate(
    panel = factor(panel, levels = c("Raw (cm)", "Standardized (SE units)"))
  )

markers <- tibble(
  x = c(sample_mean, t_vs_155),
  panel = factor(
    c("Raw (cm)", "Standardized (SE units)"),
    levels = c("Raw (cm)", "Standardized (SE units)")
  )
)

ggplot(standardizing, aes(x = x, y = density)) +
  geom_line() +
  geom_vline(
    data = markers,
    aes(xintercept = x),
    color = primary,
    linewidth = 1
  ) +
  facet_wrap(~panel, scales = "free", ncol = 1) +
  labs(x = NULL, y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-standardizing">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-standardizing-1.svg)

Figure 1: The null distribution before and after standardizing. Top: if
μ = 155, the sampling distribution of estimates is centered there with
spread SE. Bottom: subtracting 155 and dividing by the SE re-expresses
the same distribution in SE units, centered at 0. The green line marks
our observed estimate in each — its position relative to the
distribution is identical in both panels.

</div>

As mentioned before, `lm()` defaults to a null value of 0: \[should we
move this to the section below, where we discuss the lm output? The
reminder about subtracting the null value seems more useful when more
time has passed\]

$$t = \frac{154.6 - 0}{0.41} \approx 375$$

Writing the subtraction of 0 explicitly might seem redundant as it
doesn’t change the arithmetic (154.6 - 0 is just 154.6), but it’s worth
keeping as a reminder that there’s always a null hypothesis behind the
formula, even when the null value is 0. Our estimate falls about 375
standard errors from the center of that null distribution — which is
quite far out, as we’ll see later.

## t-values have a distribution, too

Like μ and σ before it, the t-value is a statistic computed from a
sample, so it has a sampling distribution. In Parts 4 and 5 we explored
sampling distributions by simulating many samples and watching how each
statistic varied. The same approach works here — and understanding what
distribution t-values follow is what will allow us to compute a p-value
in Part 7.

You might expect the sampling distribution of the t-value to be normal,
just as the mean’s was. But it isn’t. The SE uses an estimated σ, and
that estimate varies from sample to sample (as we saw in Part 5). If a
sample happens to produce an unusually small SD, the SE is too small and
the t-value ends up further from zero than the gap warrants. If the SD
comes out large, the SE is too large and the t-value is pulled toward
zero. To make this concrete: say the null is μ = 0 and a sample mean
comes out at 5 cm, with n = 5. If that sample happened to produce a
small SD of 4 cm, the SE is only 1.8 cm and t = 2.8 — larger than the
data warrant. If instead the SD came out large at 12 cm, the SE inflates
to 5.4 cm and t shrinks to 0.9. This extra variability in the SE
produces a distribution with heavier tails than the normal.

We can see this directly by comparing t-values computed with a fixed σ
versus an estimated one:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

n_simulations <- 1000
n_small <- 5

compare_t <- bind_rows(
  tibble(
    t = replicate(n_simulations, {
      sim <- rnorm(n_small, mean = 0, sd = sample_sd)
      mean(sim) / (sample_sd / sqrt(n_small))
    }),
    sigma = "Fixed σ"
  ),
  tibble(
    t = replicate(n_simulations, {
      sim <- rnorm(n_small, mean = 0, sd = sample_sd)
      mean(sim) / (sd(sim) / sqrt(n_small))
    }),
    sigma = "Estimated σ"
  )
) |>
  mutate(sigma = factor(sigma, levels = c("Fixed σ", "Estimated σ")))

overlay <- bind_rows(
  tibble(
    x = seq(-8, 8, length.out = 500),
    density = dnorm(x),
    sigma = "Fixed σ"
  ),
  tibble(
    x = seq(-8, 8, length.out = 500),
    density = dt(x, df = n_small - 1),
    sigma = "Estimated σ"
  )
) |>
  mutate(sigma = factor(sigma, levels = c("Fixed σ", "Estimated σ")))

ggplot(compare_t, aes(x = t)) +
  geom_histogram(aes(y = after_stat(density)), binwidth = 0.5) +
  geom_line(
    data = overlay,
    aes(x = x, y = density),
    linetype = "dashed",
    linewidth = 0.8
  ) +
  facet_wrap(~sigma, ncol = 1) +
  coord_cartesian(xlim = c(-8, 8)) +
  labs(x = "t value", y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-known-vs-estimated">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-known-vs-estimated-1.svg)

Figure 2: T-values computed with a fixed σ follow the standard normal;
with estimated σ, the tails are heavier. Small samples (n = 5) make the
difference visible.

</div>

With a fixed σ, the simulated t-values match the standard normal (dashed
curve, top panel). With estimated σ, the tails are noticeably heavier
(bottom panel). The dashed curve there is the **t-distribution**, and it
fits the simulated values well.

The t-distribution was derived for exactly this purpose: to describe the
distribution of t-values when σ is estimated rather than known.[^1]

Like any distribution, the t-distribution has parameters. In its general
form it has three: a location parameter (μ), a scale parameter (σ), and
degrees of freedom (ν). Computing the t-value has already fixed two of
them: subtracting the null value centers the distribution at zero (μ =
0), and dividing by the SE puts it on a scale of one (σ = 1). This
leaves a single free parameter: degrees of freedom.

## Degrees of freedom

You’ve likely seen the term **degrees of freedom** before — it appears
at the bottom of every `lm()` summary as “residual degrees of freedom.”
If you’re like me, this is one of those terms where you might have an
inkling of what it means, but that’s as close as it gets. So let’s try
and get a better understanding of it now.

In this context, degrees of freedom is just a name for the n − 1 that
comes out of estimating σ. To estimate σ, we compute deviations of each
observation from μ — which we don’t know. So we use the sample mean
instead. That substitution introduces a bias: the sample mean always
sits at the center of the observed data, so deviations from it are
systematically smaller than deviations from μ would be. Dividing by n −
1 rather than n corrects for that bias — I go into this in detail in [a
separate post on why we divide by n − 1 to calculate the variance of a
sample](../../individual/4-why-divide-by-n-1/4-why-divide-by-n-1.qmd).
The n − 1 that comes out of that correction is the degrees of
freedom.[^2]

For our data, df = n − 1 = 351. The t-distribution was derived
specifically for the t-value as we’ve defined it — (estimate − null
value) / SE — where the SE uses the bias-corrected sample SD.

Though the t-distribution is not normally distributed, it does become
more like the normal distribution. With a small sample size, the sample
SD is imprecise (as we saw in Part 5), making the SE variable and the
t-distribution’s tails heavier. With more observations, σ is estimated
more reliably, the SE stabilizes, and the t-distribution converges
toward the standard normal:

<details class="code-fold">
<summary>Code</summary>

``` r
x_range <- seq(-5, 5, length.out = 500)

convergence <- bind_rows(
  tibble(x = x_range, density = dt(x_range, df = 9), label = "n = 10"),
  tibble(x = x_range, density = dt(x_range, df = 29), label = "n = 30"),
  tibble(x = x_range, density = dt(x_range, df = 351), label = "n = 352"),
  tibble(x = x_range, density = dnorm(x_range), label = "Normal")
) |>
  mutate(
    label = factor(label, levels = c("n = 10", "n = 30", "n = 352", "Normal"))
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
    x = "Value",
    y = "Density",
    color = NULL,
    linetype = NULL
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-t-convergence">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-t-convergence-1.svg)

Figure 3: The t-distribution converges to the standard normal as degrees
of freedom increase

</div>

At n = 10 (df = 9), the tails are clearly heavier than the normal. By n
= 352 (df = 351), the two are nearly indistinguishable.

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

The t value column shows 374.6. That’s the estimate minus the null value
of 0, divided by the SE:

$$t = \frac{154.6 - 0}{0.41} \approx 375$$

Every t-value in the output is a distance from zero, measured in units
of the SE. The residual degrees of freedom in the last line of the
output — 351 — is the df = n − 1 we just discussed: the same n − 1 from
the sample SD.

## Summary

Hypothesis testing asks whether an estimate could have come from a world
where the null hypothesis is true. The null hypothesis proposes a
specific value for the parameter — the null value — which gives us a
fully specified sampling distribution for our estimate. The t-value is
where our estimate falls in that distribution: it’s the estimate
standardized relative to the null, expressed in units of the SE.

The t-distribution, rather than the normal, is used because σ is
estimated. Estimating σ introduces variability into the SE, producing
heavier tails. Degrees of freedom (df = n − 1) reflect how precisely σ
was estimated; with more data, the t-distribution converges to the
normal.

In Part 7, we’ll use the t-distribution to answer one final question:
given a t-value this large, how often would we expect one this extreme
if the null value were the parameter?

[^1]: It was first published in 1908 by William Gosset, who wrote under
    the pseudonym “Student” — which is why it’s often called Student’s
    t-distribution.

[^2]: There is a more general explanation of the name: ‘degrees of
    freedom’ describes how many values in a set are free to vary.
    Because we compute deviations from the sample mean, those deviations
    must sum to exactly zero — if you know n − 1 of them, the last one
    is fully determined. So only n − 1 deviations are free to take any
    value; the final one is fixed. That’s where the name comes from, and
    it’s a general concept that appears throughout statistics wherever
    estimation introduces a dependency like this. I personally think
    this description of degrees of freedom is rarely useful, which is
    why I’ve relegated it to a footnote.
