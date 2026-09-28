# Notes: Understanding Regression series

## Philosophy

- **No long-run frequency framing for p-values and intervals.** Do not justify p-values, tests, or confidence intervals as long-run error rates ("if we ran this study many times, we'd be wrong 5% of the time"). A p-value is framed as where our estimate falls within the null model's distribution.
  - Sampling distributions themselves are fine to describe as "how the estimate varies from sample to sample". That is what they are, and Parts 4–5 rely on it.

- **No "true" values.** Avoid language like "the true mean" or "the true parameter." We are working with models and estimates, not asserting the existence of a ground truth.

## Hypothesis testing framing (settled; new Parts 5–6 after merging old 5 into old 6)

Hypothesis testing is **elimination**, not identification. The logic in order:

1. We have an estimate but not the parameter — estimates are noisy draws from a sampling distribution
2. We can't read the parameter off a single estimate; many parameter values are consistent with any given estimate
3. So we go the other way: assume a specific value (the null hypothesis), derive what estimates would look like under that assumption, and ask whether ours fits
4. Each value we can rule out narrows the range of plausible values — not as satisfying as knowing what the parameter is, but still useful

The null hypothesis proposes a model. The t-value locates our estimate within that model's sampling distribution. The p-value is the probability of landing that far out. Do not frame the t-value as a "distance score" from a reference value.

## Conceptual foundation for the p-value post (resolved)

The p-value is grounded in two competing distributions of means:

- Our model: the mean follows a distribution centered at our estimate, with spread SE
- The null model: the mean follows a distribution centered at 0 (or the reference value), with the same spread SE

Key points agreed on:
- We are talking about distributions of means, not of individual data points — SE is the right spread, not SD
- Dividing by SE is not a "standardization" step for its own sake; it falls naturally from asking where our mean sits on the null distribution's scale
- The null distribution is the t-distribution — it is not separately derived, it is the same t-distribution from the t-post applied to the null model
- No long-run frequency framing for p-values; no "true values"

Resolution of the normal vs. t question: the mean itself (in cm) is exactly normal under the model, with spread σ/√n. We don't know that spread, so we measure the estimate's position in units of an *estimated* SE. The t-distribution describes that ratio (estimate − null value) / estimated SE. The heavy tails come from the estimated SE in the denominator, not from the mean. So: "the mean is normal; where it falls, measured in estimated SEs, follows t."
