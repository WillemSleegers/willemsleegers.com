# Set aside from Part 5 for the Part 6 revision (2026-11-04)

Cut from Part 5 because the reader has no reason to care about measuring in estimated SEs until Part 6 proposes a value of μ to test. Rework the framing around the null model (see NOTES.md) when moving this in. The degrees-of-freedom section stayed in Part 5.

Because the sample means are normally distributed, with the SE as their standard deviation, about 95% of them land within 2 SEs of μ. If each sample uses its own estimated SE instead, does that still hold?

## Measuring in estimated SEs

To see the effect clearly, we'll use samples of 5, where the SD varies most. For each simulated sample, we take the difference between its mean and μ (the value we used in the simulation) and express it in SEs in two ways: once with the SE from σ, and once with the sample's estimated SE, computed from its own SD.

```{r}
#| label: fig-known-vs-estimated
#| fig-cap: "How far the means of 10,000 simulated samples of 5 land from μ, in SEs. Top: SE from σ. Bottom: each sample's estimated SE. The shaded band runs from −2 to 2 SEs."
set.seed(42)

n_small <- 5

simulate_ses <- function() {
  sim <- rnorm(n_small, mean = sample_mean, sd = sample_sd)
  se_from_sigma <- sample_sd / sqrt(n_small)
  se_estimated <- sd(sim) / sqrt(n_small)
  tibble(
    from_sigma = (mean(sim) - sample_mean) / se_from_sigma,
    estimated = (mean(sim) - sample_mean) / se_estimated
  )
}

in_ses <- map_dfr(1:n_simulations, \(i) simulate_ses())

within_2_sigma <- mean(abs(in_ses$from_sigma) < 2)
within_2_estimated <- mean(abs(in_ses$estimated) < 2)

panel_levels <- c("SE from σ", "Estimated SE")

in_ses_long <- in_ses |>
  pivot_longer(everything(), names_to = "se", values_to = "ses") |>
  mutate(
    se = factor(
      se,
      levels = c("from_sigma", "estimated"),
      labels = panel_levels
    )
  )

x_range <- seq(-6, 6, length.out = 500)

curves <- bind_rows(
  tibble(x = x_range, density = dnorm(x_range), se = "SE from σ"),
  tibble(
    x = x_range,
    density = dt(x_range, df = n_small - 1),
    se = "Estimated SE"
  )
) |>
  mutate(se = factor(se, levels = panel_levels))

ggplot(in_ses_long, aes(x = ses)) +
  annotate(
    "rect",
    xmin = -2,
    xmax = 2,
    ymin = -Inf,
    ymax = Inf,
    fill = "#EBEBEB"
  ) +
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
    x = "Sample mean − μ (SEs)",
    y = "Density"
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

Both panels use the same simulated samples, so the sample means are identical; the only difference is the SE we divide by. In the top panel, the results follow a normal distribution (the dashed curve), as Part 4 leads us to expect: sample means are normally distributed, and dividing them all by the same number doesn't change that. `r round(100 * within_2_sigma, 1)`% of them land within 2 SEs of μ.

In the bottom panel, the middle is lower and the tails reach further out. Only `r round(100 * within_2_estimated, 1)`% of sample means land within 2 estimated SEs of μ, and `r round(100 * mean(abs(in_ses$estimated) > 3), 1)`% end up more than 3 SEs away, compared to `r round(100 * mean(abs(in_ses$from_sigma) > 3), 1)`% in the top panel.

Some samples get an SD that's too small and others one that's too large, but the two kinds of mistakes don't cancel out. A sample whose SD comes out at half of σ gets an SE at half the SE from σ, so its result doubles. A sample whose SD comes out at one and a half times σ gets a result two thirds the size, so it shrinks by only a third. Samples with SDs that are too small get pushed far out, while samples with SDs that are too large only get pulled in a little. A sample with an SD near zero produces an enormous result. The heavier tails come from the estimated SE, not from the means, which are the same in both panels.

## The t-distribution

The dashed curve in the bottom panel is the **t-distribution**. It describes what we simulated: how many estimated SEs sample means land from μ, when the data come from a normal distribution.^[It was first published in 1908 by William Gosset, who wrote under the pseudonym "Student", which is why it's often called Student's t-distribution.]

Unlike the normal distribution, the t-distribution doesn't need a center and a spread. We measure from μ, so it's centered at 0, and we measure in SEs, so the scale is fixed too. It has one parameter, which sets how heavy the tails are: the **degrees of freedom**.

## Degrees of freedom

The heavy tails come from imprecision in our estimate of σ, so the parameter that sets them should reflect how much information our sample has about σ. That's what the degrees of freedom count.

With a single observation, we'd have an estimate of μ but no information about σ at all: the one value is the sample mean, so there's no spread to measure. With more observations, we measure spread through each observation's difference from the sample mean. But because the sample mean is the sum of the observations divided by n, those differences always add up to zero. Once we know n − 1 of them, the last one is fixed, so only n − 1 of them carry information about σ. That's where the name comes from: n − 1 of the differences are free to vary.^[The same n − 1 shows up in the SD itself, where we divide the sum of squared differences by n − 1 rather than n. Ideally we'd measure each observation's difference from μ, but we don't know μ, so we use the sample mean instead. As we saw in Part 3, the sample mean is the value that makes the total squared difference to our observations as small as possible, so it comes out a little smaller, on average, than the total squared difference to μ would. Dividing by n − 1 instead of n makes up for that. Strictly speaking, it makes the variance (the squared SD) come out equal to σ² on average; the SD itself still comes out slightly too small. I go into this in more detail in [a separate post on why we divide by n − 1](/blog/4-why-divide-by-n-1).] For our samples of 5, that gives 4 degrees of freedom, the t-distribution in the bottom panel.

With more data, the tails thin out quickly:

```{r}
#| label: fig-t-convergence
#| fig-cap: "The t-distribution gets closer to the normal distribution as the sample size grows"
convergence <- bind_rows(
  tibble(x = x_range, density = dt(x_range, df = 4), label = "n = 5"),
  tibble(x = x_range, density = dt(x_range, df = 49), label = "n = 50"),
  tibble(
    x = x_range,
    density = dt(x_range, df = n - 1),
    label = paste("n =", n)
  ),
  tibble(x = x_range, density = dnorm(x_range), label = "Normal")
) |>
  mutate(
    label = factor(
      label,
      levels = c("n = 5", "n = 50", paste("n =", n), "Normal")
    )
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
    x = "Sample mean − μ (SEs)",
    y = "Density",
    color = NULL,
    linetype = NULL
  ) +
  scale_y_continuous(expand = expansion(mult = c(0, 0.05)))
```

At n = 5, the tails are clearly heavier than the normal's. At n = 50, the t-distribution is already close to the normal, and at n = `r n` the two are indistinguishable. It's the same pattern as in the SD figure: with more data, our estimate of σ is precise, so the estimated SE barely varies from sample to sample and is almost the same as the SE from σ.

So for our heights, the loose end from Part 4 turns out to be a small one. With `r n - 1` degrees of freedom, `r round(100 * (2 * pt(2, df = n - 1) - 1), 2)`% of sample means land within 2 estimated SEs of μ, against `r round(100 * (2 * pnorm(2) - 1), 2)`% with the SE from σ. At n = 5, the simulation gave `r round(100 * within_2_estimated, 1)`% against `r round(100 * within_2_sigma, 1)`%. The t-distribution describes both cases, so we can use it at any sample size.
