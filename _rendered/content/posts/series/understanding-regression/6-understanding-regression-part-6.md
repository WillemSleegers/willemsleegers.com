---
title: 'Understanding Regression (Part 6): Testing and the p-Value'
description: >-
  In Parts 4 and 5, we saw how much our estimates would vary from sample to
  sample, but not which values of μ are plausible. In this post, we test values
  of μ by checking whether our estimate fits with them, which leads to the
  t-value and the p-value.
date: 2026-12-26T00:00:00.000Z
updated: 2026-12-29T00:00:00.000Z
series:
  name: Understanding Regression
  part: 6
categories:
  - statistics
  - tutorial
  - regression
code-fold: true
toc: true
---


- [Recap](#recap)
- [Could μ be 155 cm?](#could-μ-be-155-cm)
- [Measuring in standard errors](#measuring-in-standard-errors)
- [The t-distribution](#the-t-distribution)
- [Do we need to know σ?](#do-we-need-to-know-σ)
- [Degrees of freedom](#degrees-of-freedom)
- [The p-value](#the-p-value)
- [Back to lm()](#back-to-lm)
- [What the p-value doesn’t tell us](#what-the-p-value-doesnt-tell-us)
- [Summary](#summary)

## Recap

<details class="code-fold">
<summary>Code</summary>

``` r
library(tidyverse)

data <- read_csv("Howell1.csv")
data <- filter(data, age >= 18)

sample_mean <- mean(data$height)
sample_sd <- sd(data$height)
n <- nrow(data)
se <- sample_sd / sqrt(n)
```

</details>

In Parts 4 and 5, we looked at how much our estimates of μ and σ for
adult heights would vary from sample to sample, and described that
variation with a standard error for each. The standard error of μ tells
us how far estimates tend to land from μ. For our heights it’s only 0.41
cm, so we wouldn’t expect μ to be many centimeters away from our
estimate of 154.6 cm. But our estimate could have come from a normal
distribution with a μ of 154 cm, or one with a μ of 155 cm, and a single
estimate can’t tell us which. In this post, we turn to the second goal
from Part 1, testing: we propose a value for μ and check whether our
estimate fits with it.

## Could μ be 155 cm?

Suppose we want to know whether μ could be 155 cm. Our estimate, 154.6
cm, is 0.4 cm lower. That alone doesn’t rule out 155 cm, because
estimates vary from sample to sample. What we need to know is whether
0.4 cm is more than we’d expect.

To find out, we assume that μ is 155 cm. The value we propose is called
the **null value**, and the claim that μ equals it is the **null
hypothesis**. Under this hypothesis, we know which estimates to expect:
they follow a normal distribution centered on 155 cm, and its standard
deviation is the standard error, which we estimated at 0.41 cm.

<details class="code-fold">
<summary>Code</summary>

``` r
tibble(
  estimate = seq(155 - 4 * se, 155 + 4 * se, length.out = 500),
  density = dnorm(estimate, mean = 155, sd = se)
) |>
  ggplot(aes(x = estimate, y = density)) +
  geom_line(linewidth = 1, color = primary) +
  geom_vline(xintercept = sample_mean, linetype = "dashed", linewidth = 0.75) +
  labs(x = "Estimate of μ (cm)", y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-null-value">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-null-value-1.svg)

Figure 1: The estimates to expect if μ were 155 cm. The dashed line
marks our estimate.

</div>

Our estimate is not in the center of this distribution, but it’s not far
out in the tails either. If μ were 155 cm, an estimate like ours would
be nothing unusual.

## Measuring in standard errors

Whether a difference of 0.4 cm is a lot depends on how much estimates
vary. With 10 people, the standard error would be 2.4 cm, and most
estimates would land more than 0.4 cm from μ. With 10,000 people, it
would be 0.08 cm, and hardly any estimates would land that far from μ.
The difference in cm is the same each time, but our estimate would be in
a very different place in the distribution of estimates. To get a number
for that place, we divide the difference by the standard error:

t = (estimate − null value) / SE

The result is called the **t-value**. For our heights, t = (154.60 −
155) / 0.41 = −0.98. Our estimate is about one standard error below 155
cm, so it’s off by about as much as estimates typically are. If we’d
proposed 156 cm, the t-value would be −3.40, which puts our estimate far
out in the tail:

<details class="code-fold">
<summary>Code</summary>

``` r
null_labels <- c("Null value: 155 cm", "Null value: 156 cm")

crossing(
  label = null_labels,
  ses = seq(-4, 4, length.out = 500)
) |>
  ggplot(aes(x = ses, y = dnorm(ses))) +
  geom_line(linewidth = 1, color = primary) +
  geom_vline(
    data = tibble(
      label = null_labels,
      t = (sample_mean - c(155, 156)) / se
    ),
    aes(xintercept = t),
    linetype = "dashed",
    linewidth = 0.75
  ) +
  facet_wrap(~label, ncol = 1) +
  labs(x = "Standard errors from the null value", y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-two-null-values">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-two-null-values-1.svg)

Figure 2: The estimates to expect under two null values, in standard
errors from the null value. The dashed lines mark our estimate.

</div>

## The t-distribution

The 0.41 cm we divided by is an estimate. The standard error is
calculated from σ, which we don’t know. We could propose a value for σ,
like we did for μ. But if our estimate then didn’t fit, we couldn’t tell
which of the two values was the problem, and μ is the one we want to
know about. So we only propose a value for μ, and we estimate σ from our
sample.

That means the t-value varies from sample to sample for two reasons: the
estimate of μ varies, and so does the standard error we divide by. To
see what the second one does, we can simulate samples of 5 people, whose
SDs vary a lot, with μ at 155 cm. In a simulation we choose σ ourselves,
so we can divide each sample’s difference from 155 cm by the standard
error based on σ, and also by the one estimated from the sample’s own
SD:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

n_simulations <- 10000
n_small <- 5

# Draw samples and keep the mean and SD of each one
simulate_samples <- function(sigma) {
  replicate(n_simulations, {
    heights <- rnorm(n_small, mean = 155, sd = sigma)
    c(mean = mean(heights), sd = sd(heights))
  }) |>
    t() |>
    as_tibble()
}

samples <- simulate_samples(sample_sd) |>
  mutate(
    known = (mean - 155) / (sample_sd / sqrt(n_small)),
    estimated = (mean - 155) / (sd / sqrt(n_small))
  )

beyond_3_known <- mean(abs(samples$known) > 3)
beyond_3_estimated <- mean(abs(samples$estimated) > 3)

samples |>
  pivot_longer(c(known, estimated), names_to = "se", values_to = "ses") |>
  mutate(
    se = factor(
      se,
      levels = c("known", "estimated"),
      labels = c(
        "Standard error based on σ",
        "Each sample's own standard error"
      )
    )
  ) |>
  ggplot(aes(x = ses)) +
  geom_histogram(
    aes(y = after_stat(density)),
    binwidth = 0.25,
    boundary = 0
  ) +
  stat_function(fun = dnorm, linetype = "dashed", linewidth = 1, n = 500) +
  facet_wrap(~se, ncol = 1) +
  coord_cartesian(xlim = c(-6, 6)) +
  labs(x = "Standard errors from 155 cm", y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-known-vs-estimated">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-known-vs-estimated-1.svg)

Figure 3: The same 10,000 simulated samples of 5, with the difference
from 155 cm divided by the standard error based on σ (top) and by each
sample’s own standard error (bottom). The dashed line is a normal
distribution.

</div>

In the top panel, we still have a normal distribution. The sample means
already follow one, and we divide each mean’s difference from 155 cm by
the same number. A mean that was twice as far from 155 cm as another is
still twice as far after dividing. Because all differences change by the
same factor, the distribution keeps its shape, and only the unit
changes, from cm to standard errors.

In the bottom panel, each difference is divided by a different number,
the standard error estimated from that sample. Two means that are
equally far from 155 cm can now end up at different distances, so the
shape of the distribution can change. It does: more samples end up far
from the center. 3.8% land more than 3 standard errors from 155 cm,
compared to 0.2% in the top panel. The samples are the same in both
panels, so these heavier tails come from the estimated standard errors.

To see why estimated standard errors do this, we can follow a single
sample of 5 people. Say its mean is 162 cm, which is 7 cm above 155 cm.
If we knew σ, the standard error would be 3.46 cm, and the mean would be
7 / 3.46 = 2.0 standard errors from 155 cm.

But we calculate the standard error from the sample’s SD, and that SD
can be too small or too large. Here is what happens to the same 7 cm
when the SD is too small by half of σ, and when it’s too large by half
of σ:

<details class="code-fold">
<summary>Code</summary>

``` r
tibble(
  sd = c("Too small (0.5 × σ)", "Equal to σ", "Too large (1.5 × σ)"),
  se = c(0.5, 1, 1.5) * sample_sd / sqrt(n_small),
  ses = 7 / se
) |>
  mutate(
    se = sprintf("%.2f cm", se),
    ses = sprintf("%.1f", ses)
  ) |>
  knitr::kable(
    col.names = c("Sample SD", "Standard error", "Standard errors from 155 cm"),
    align = "lrr"
  )
```

</details>

<div id="tbl-one-sample">

Table 1: The same difference of 7 cm, divided by three different
standard errors

<div class="cell-output-display">

| Sample SD           | Standard error | Standard errors from 155 cm |
|:--------------------|---------------:|----------------------------:|
| Too small (0.5 × σ) |        1.73 cm |                         4.0 |
| Equal to σ          |        3.46 cm |                         2.0 |
| Too large (1.5 × σ) |        5.19 cm |                         1.3 |

</div>

</div>

When the SD is too small, the standard error is too small as well, so
the same 7 cm counts for more: 4.0 standard errors instead of 2.0. When
the SD is too large, the 7 cm counts for less: 1.3 standard errors.

The SD is off by the same amount in both cases, but the result isn’t. It
goes up by 2.0 when the SD is too small, and down by only 0.7 when the
SD is too large. This is because dividing by half as much doubles the
result, but dividing by one and a half times as much only reduces it by
a third.

Now we can go back to all 10,000 samples. In some of them the SD is too
small, and in others it’s too large. An SD that’s too small moves the
mean out by more than one that’s too large moves it in, and the further
off the SDs are, the bigger that difference is. With only 5 people, many
SDs are far off, so on balance more means end up far from 155 cm. That’s
what we see in the heavier tails. Of the samples that ended up more than
3 standard errors from 155 cm, 99.7% have an SD that’s too small.

This happens equally on both sides, because a sample with a small SD is
just as likely to have a mean above 155 cm as below it. Both tails get
heavier, and the distribution stays symmetric.

The distribution we get when we divide by each sample’s own standard
error is the **t-distribution**.[^1] We simulated the samples with μ at
155 cm, our null value, so the distribution shows which t-values we’d
expect if μ were equal to the null value. That makes it the distribution
to compare a t-value to: the further out in the tails it lies, the worse
the estimate fits with the null value.

## Do we need to know σ?

To simulate the t-values above, we had to choose a value for σ, and we
used our estimate of 7.7 cm. But that’s only an estimate, and σ could be
somewhat smaller or larger.

That would be a problem if the t-distribution looked different for
different values of σ. We use the distribution to judge whether a
t-value is unusual, and the same t-value could then be unusual for one
value of σ but not for another. Since we don’t know σ, we couldn’t tell
which of the two applies to our t-value, and so we couldn’t tell how
well our estimate fits with the null value.

We can check whether the distribution depends on σ by repeating the
simulation with a σ of 4, 8, and 16 cm:

<details class="code-fold">
<summary>Code</summary>

``` r
set.seed(42)

tibble(sigma = c(4, 8, 16)) |>
  mutate(samples = map(sigma, simulate_samples)) |>
  unnest(samples) |>
  mutate(t = (mean - 155) / (sd / sqrt(n_small))) |>
  pivot_longer(c(mean, t), names_to = "measure") |>
  filter(measure == "mean" | abs(value) < 6) |>
  mutate(
    sigma = factor(paste("σ =", sigma), levels = paste("σ =", c(4, 8, 16))),
    measure = factor(
      measure,
      levels = c("mean", "t"),
      labels = c("Sample mean (cm)", "t-value")
    )
  ) |>
  ggplot(aes(x = value)) +
  geom_histogram(
    aes(y = after_stat(density)),
    binwidth = \(x) if (mean(x) > 100) 2 else 0.5,
    boundary = 0
  ) +
  facet_grid(sigma ~ measure, scales = "free_x", switch = "x") +
  labs(x = NULL, y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05))) +
  theme(
    strip.placement = "outside",
    strip.text.x.bottom = element_text(size = 16, margin = margin(t = 6)),
    strip.text.y = element_text(angle = 0),
    panel.spacing.x = unit(24, "pt"),
    panel.spacing.y = unit(16, "pt")
  )
```

</details>

<div id="fig-sigma-cancels">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-sigma-cancels-1.svg)

Figure 4: 10,000 simulated samples of 5 at three values of σ: the sample
means in cm (left) and the t-values of the same samples (right).
t-values beyond −6 and 6 are not shown.

</div>

The sample means on the left spread out further when heights vary more.
The t-values on the right have the same distribution each time. When
heights vary twice as much, the means land twice as far from 155 cm, but
the SDs of the samples are twice as large too, and so are the standard
errors we calculate from them. Dividing one by the other cancels out the
difference. The t-distribution is therefore the same whatever σ is, and
we can use it without knowing σ.

I think that’s really cool. We don’t know how much heights vary, only
what our one sample suggests, and we can still say how unlikely a
t-value would be if μ were equal to the null value. All it takes is that
heights follow a normal distribution, which is what we proposed in the
first place.

## Degrees of freedom

The shape of the t-distribution does depend on the sample size, because
the sample size determines how precisely we can estimate σ. In Part 5,
we saw that this precision depends on the degrees of freedom, here n −
1.

The degrees of freedom are the only parameter the t-distribution has.
Unlike the normal distribution, it doesn’t have a μ and a σ, because we
already took care of both when we calculated the t-value. We subtract
the null value, so if μ is equal to it, the t-values are centered on 0.
And we divide by the standard error, which cancels out σ, as we just
saw.

With more degrees of freedom, the standard error varies less from sample
to sample and the tails get lighter, until the t-distribution is
practically the same as the normal distribution:

<details class="code-fold">
<summary>Code</summary>

``` r
x_range <- seq(-5, 5, length.out = 500)
curve_labels <- c("n = 3", "n = 5", "n = 15", "Normal")

bind_rows(
  tibble(x = x_range, density = dt(x_range, df = 2), label = "n = 3"),
  tibble(x = x_range, density = dt(x_range, df = 4), label = "n = 5"),
  tibble(x = x_range, density = dt(x_range, df = 14), label = "n = 15"),
  tibble(x = x_range, density = dnorm(x_range), label = "Normal")
) |>
  mutate(label = factor(label, levels = curve_labels)) |>
  ggplot(aes(x = x, y = density, color = label, linetype = label)) +
  geom_line(linewidth = 1) +
  scale_color_manual(
    values = c(
      scales::alpha("black", 0.3),
      scales::alpha("black", 0.6),
      "black",
      primary
    )
  ) +
  scale_linetype_manual(values = c("solid", "solid", "solid", "dashed")) +
  labs(x = "t-value", y = "Density", color = NULL, linetype = NULL) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-t-convergence">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-t-convergence-1.svg)

Figure 5: The t-distribution at three sample sizes, compared to a normal
distribution

</div>

With 5 people, 12% of the t-distribution lies more than 2 standard
errors from the center, compared to 5% of the normal distribution. If we
used the normal distribution for such a small sample, we’d think
estimates that far out are rarer than they are. The difference is
already small with 15 people, and with our 352 people we wouldn’t be
able to tell the two curves apart. That’s why we could use a normal
distribution for our own estimate at the start of this post.

The funny thing is that if we only ever worked with samples as large as
ours, we could have skipped this whole explanation of why the
t-distribution is different. We could simply use the normal distribution
and reach the same conclusions. The t-distribution is there for small
samples, where our estimate of σ can be far off. `lm()` uses it for
every sample size, because it’s right for small samples and makes
practically no difference for large ones.

## The p-value

We now know which t-values to expect if μ were 155 cm, so we can put a
number on how well our estimate fits. For 352 people, the t-values
follow a t-distribution with 351 degrees of freedom. An estimate of
exactly 155 cm would have a t-value of 0, and ours has a t-value of
−0.98:

<details class="code-fold">
<summary>Code</summary>

``` r
t_155 <- (sample_mean - 155) / se

t_curve <- tibble(
  t = seq(-4, 4, length.out = 1000),
  density = dt(t, df = n - 1)
)

ggplot(t_curve, aes(x = t, y = density)) +
  geom_area(data = filter(t_curve, t <= -abs(t_155)), fill = primary) +
  geom_area(data = filter(t_curve, t >= abs(t_155)), fill = primary) +
  geom_line(linewidth = 1) +
  geom_vline(xintercept = t_155, linetype = "dashed", linewidth = 0.75) +
  labs(x = "t-value", y = "Density") +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

</details>

<div id="fig-p-value">

![](6-understanding-regression-part-6_files/figure-commonmark/fig-p-value-1.svg)

Figure 6: The t-values to expect if μ were 155 cm. The dashed line marks
our t-value. The shaded areas are the t-values at least as far from 0 as
ours.

</div>

The shaded areas contain the t-values that are at least as far from 0 as
ours. The proportion of the distribution they cover is the **p-value**:

<details class="code-fold">
<summary>Code</summary>

``` r
2 * pt(-abs(t_155), df = n - 1)
```

</details>

    [1] 0.3295643

If μ were 155 cm, about a third of samples of 352 people would have a
t-value at least this far from 0. We look at all of those, and not only
at samples with exactly our t-value, because any exact t-value is
extremely improbable, even one of exactly 0. We also count both sides,
because the null hypothesis is that μ equals 155 cm, and an estimate 0.4
cm above it would fit just as badly as one 0.4 cm below it. This is
called a **two-sided test**, and it’s the one `lm()` reports.[^2]

When the p-value is small, either the null value is wrong or we happened
to get an unusual sample. The smaller the p-value, the more unusual our
sample would have to be, and at some point we no longer accept that
explanation and rule the null value out. Where that point lies is up to
us. Most researchers use a cutoff of .05, and call a result with a
p-value below it **statistically significant**. That cutoff is a
convention, and .04 or .06 could work just as well. Whatever the cutoff,
we could be mistaken, because unusual samples do occur.

Here are the results if we test 154, 155, and 156 cm:

<details class="code-fold">
<summary>Code</summary>

``` r
tibble(null_value = c(154, 155, 156)) |>
  mutate(
    t = (sample_mean - null_value) / se,
    p = 2 * pt(-abs(t), df = n - 1)
  ) |>
  mutate(
    null_value = paste(null_value, "cm"),
    t = sub("-", "−", sprintf("%.2f", t)),
    p = if_else(p < .001, "< .001", sub("^0", "", sprintf("%.2f", p)))
  ) |>
  knitr::kable(col.names = c("Null value", "t-value", "p-value"), align = "rrr")
```

</details>

<div id="tbl-null-values">

Table 2: Tests of three null values for μ

<div class="cell-output-display">

| Null value | t-value | p-value |
|-----------:|--------:|--------:|
|     154 cm |    1.45 |     .15 |
|     155 cm |   −0.98 |     .33 |
|     156 cm |   −3.40 | \< .001 |

</div>

</div>

With a cutoff of .05, we can rule out 156 cm, but not 155 cm. That
doesn’t mean that μ is 155 cm, because we can’t rule out 154 cm either,
and μ can’t be both. A test can rule out a value, but it can’t confirm
one.

We tested three values here to show this, but normally we’d test one
value that we have a reason to be interested in. Trying values until we
can rule one out wouldn’t tell us much, because there’s always a value
far enough from our estimate to be ruled out.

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

The “t value” column contains the t-value, our estimate divided by its
standard error: 154.60 / 0.4127 = 374.6. The null value is missing from
that calculation because `lm()` uses 0, and subtracting 0 changes
nothing. Pr(\>\|t\|) is the p-value: the probability of a t-value at
least this far from 0 in either direction, if μ were 0. It’s too small
for R to show, so the output only says that it’s below 2e-16. The stars
summarize the p-value, with three stars for anything below .001.

Nobody would propose an average height of 0 cm, so ruling it out tells
us nothing new. `lm()` uses 0 by default because in models with
predictors it’s often the value we want. There, a parameter can describe
how much height differs between men and women, for example, and 0 means
that it doesn’t.

To test 155 cm with `lm()`, we can subtract 155 from every height. If
heights have a μ of 155 cm, these new values have a μ of 0, so the
default test becomes the one we want:

<details class="code-fold">
<summary>Code</summary>

``` r
model_155 <- lm(I(height - 155) ~ 1, data = data)
summary(model_155)$coefficients
```

</details>

                  Estimate Std. Error    t value  Pr(>|t|)
    (Intercept) -0.4029074  0.4126677 -0.9763483 0.3295643

The estimate is now the difference between our sample mean and 155 cm,
and the t-value and p-value are the ones we calculated ourselves.

## What the p-value doesn’t tell us

A p-value of .33 is easily read as a 33% probability that μ is 155 cm.
But we calculated it by assuming that μ is 155 cm. It describes the
estimates to expect under that assumption, so it can’t also tell us how
probable the assumption is.

The p-value also doesn’t tell us how large a difference is, because it
depends on the sample size as well. If we’d measured 1,500 people and
found the same mean and SD, the standard error would be smaller, the
p-value would be .04, and with a cutoff of .05 we’d rule out 155 cm. The
difference would still be 0.4 cm. Whether that’s large enough to matter
is something we have to judge in cm.

## Summary

To test a value of μ, the **null value**, we assume that μ equals it and
check whether our estimate is one we’d then expect. The **t-value** is
the difference between our estimate and the null value, divided by the
standard error.

The standard error is itself an estimate, and in some samples it comes
out much too small. That’s why t-values follow the **t-distribution**,
which has heavier tails than the normal distribution. It’s the same
whatever σ is, and its tails get lighter as the degrees of freedom
increase.

The **p-value** is the proportion of the t-distribution at least as far
from 0 as our t-value. If it’s small, usually below .05, we rule the
null value out. If it isn’t, the null value remains possible, along with
others.

For our heights, we could rule out 156 cm, but not 154 or 155 cm. In
Part 7, we work out all the values of μ that we can’t rule out. Together
they form a range, the confidence interval.

[^1]: It was published in 1908 by William Gosset, who wrote under the
    pseudonym “Student”, which is why it’s often called Student’s
    t-distribution.

[^2]: In a one-sided test, the hypothesis has a direction. If we only
    want to know whether μ is below 155 cm, the null hypothesis is that
    μ is 155 cm or more, and only estimates below 155 cm count against
    it. The p-value is then just the shaded area on the left, .16. We’d
    have to choose the direction before seeing the data. If we picked
    the side our estimate happens to be on, we’d halve the p-value no
    matter what the data show.
