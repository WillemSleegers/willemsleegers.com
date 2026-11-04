# Notes: Understanding Regression series

## Philosophy

- **No long-run frequency framing for p-values and intervals.** Do not justify p-values, tests, or confidence intervals as long-run error rates ("if we ran this study many times, we'd be wrong 5% of the time"). A p-value is framed as where our estimate falls within the null model's distribution.
  - Sampling distributions themselves are fine to describe as "how the estimate varies from sample to sample". That is what they are, and Parts 4–5 rely on it.

- **No "true" values.** Avoid language like "the true mean" or "the true parameter." We are working with models and estimates, not asserting the existence of a ground truth.

- **n − 1 is a bias correction, not "information".** Explain degrees of freedom as in the n − 1 post (`content/posts/individual/4-why-divide-by-n-1`): we measure spread from the sample mean as a stand-in for μ; the sample mean sits where squared differences are smallest (Part 3), so they miss its own variance around μ (σ²/n per observation) and sum, on average, to (n − 1)σ². μ's SE has n because the sample mean needs no stand-in. "Free to vary" appears only as the origin of the name, flagged as not an explanation. The bias argument covers the average; that the squared differences also *vary* like n − 1 of them (chi-squared) is stated, not derived.

## Series structure and goals (decided 2026-11-04)

Part 1's three goals: estimation, testing, prediction. Map:

- Goal 1 (estimation): Part 3 (estimates), Part 4 (SE of μ), Part 5 (uncertainty in σ). **Not complete after Part 5**: we know how much estimates vary, not which values of μ are plausible. The CI (Part 7) completes it, and it comes out of testing.
- Goal 2 (testing): Part 6. Opens with the bridge from uncertainty to testing (steps 1–3 below), so testing is motivated rather than declared.
- Goal 1 completed: Part 7, confidence intervals as the values testing doesn't rule out. Ends by saying goals 1 and 2 are covered.
- Goal 3 (prediction): Part 8, intercept-only, kept short. Key lesson: CI for μ (~1 cm wide) vs range for new individuals (~30 cm). First time σ is the answer rather than a nuisance. Prediction intervals use the t-distribution from Part 6.
- Part 9 onward: predictors, revisiting all three goals.

**Motivate tools from a use the reader already has.** Part 5 failed twice to motivate the t-distribution ("judge a distance", "95% within 2 SEs") because its use (testing a proposed value of μ) only arrives in Part 6. So the t-distribution lives in Part 6. Material cut from Part 5 is in `understanding-regression-part6-t-material.md`.

## Hypothesis testing framing (settled; Part 6)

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
- The null distribution is the t-distribution. It is introduced in Part 6 itself, through the null model: once we propose a value of μ, the question "where does our estimate fall, measured in an SE we had to estimate?" gives the t-distribution its reason to exist. Part 5 only covers why the SE is itself uncertain (SE(σ) ≈ σ/√(2(n − 1))) and the degrees of freedom
- No long-run frequency framing for p-values; no "true values"

Resolution of the normal vs. t question: the mean itself (in cm) is exactly normal under the model, with spread σ/√n. We don't know that spread, so we measure the estimate's position in units of an *estimated* SE. The t-distribution describes that ratio (estimate − null value) / estimated SE. The heavy tails come from the estimated SE in the denominator, not from the mean. So: "the mean is normal; where it falls, measured in estimated SEs, follows t."
