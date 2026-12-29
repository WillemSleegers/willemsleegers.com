# Notes: Understanding Regression series

## Philosophy

- **No long-run frequency framing for p-values and intervals.** Do not justify p-values, tests, or confidence intervals as long-run error rates ("if we ran this study many times, we'd be wrong 5% of the time"). A p-value is framed as where our estimate falls within the null model's distribution.
  - Sampling distributions themselves are fine to describe as "how the estimate varies from sample to sample". That is what they are, and Parts 4–5 rely on it.

- **No "true" values.** Avoid language like "the true mean" or "the true parameter." We are working with models and estimates, not asserting the existence of a ground truth.

- **n − 1 is a bias correction, not "information".** Explain degrees of freedom as in the n − 1 post (`content/posts/individual/4-why-divide-by-n-1`): we measure spread from the sample mean as a stand-in for μ; the sample mean sits where squared differences are smallest (Part 3), so they miss its own variance around μ (σ²/n per observation) and sum, on average, to (n − 1)σ². μ's SE has n because the sample mean needs no stand-in. Keep the correction and the degrees of freedom apart: the degrees of freedom are a count (observations minus parameters estimated first) that equals the number we divide by. "Free to vary" appears only as the origin of the name, flagged as not an explanation. σ's SE has n − 1 because the correction scales up every estimate, and with it the spread between estimates from different samples.

## Writing procedure (follow for new posts, new sections and rewritten sections; for sentence-level edits, see CLAUDE.md)

**The goal is to explain, and to write well.** After a post, a reader who has run regressions for years should understand something they had only been taking on trust, well enough to explain it to a colleague without the formula. The writing should carry them there: each paragraph raises or answers a question they actually have, and the whole reads as one person thinking something through with them.

Everything below serves that goal and can't replace it. A text can pass every check and still explain nothing.

- **Before writing,** say the idea in two or three plain sentences, as if to a colleague. If that isn't possible, the problem is the understanding, not the prose. Build the post around those sentences, not around a formula or the lm() output.
- **After writing,** read it from start to finish as that reader. Do they now understand the idea? Would they want to keep reading? If not, rewrite; don't patch.

The rules are in the vault's Writing Style note. These steps apply them. Do steps 1–5 before Willem sees the text. Steps 6 and 7 belong to the full check of a post, together with checking how it fits with the surrounding posts in the series. That is usually done when the writing is finished, or in a new session.

1. **Requirements.** Collect them from the Writing Style note, this file, the post's items in `understanding-regression-revisions.md`, and the previous part (how it phrased and measured the same kind of thing). Readers are behavioral scientists who run regressions: explain without math, but don't simplify or spell out arithmetic.
2. **Paragraph plan.** One line per paragraph: what it adds that no earlier paragraph has said. Two paragraphs that add the same thing become one. For a new post or section, Willem approves this plan before any prose.
3. **Reasoning.** Per paragraph: what we calculate, where the problem enters, in which direction it goes wrong, what the fix does, what follows. Consequences come last. Keep a calculation and the argument that relies on it in one paragraph. Simulate any causal claim that isn't certain.
4. **Draft** the section as a whole.
5. **Cut.** Check every paragraph against its line in the plan, every number for what the reader does with it, and every "because", "so" and "that's why" for a reason that isn't the claim in other words. Derivations go in footnotes, but the body always gives the reason in words. Never tell the reader that something "takes some math": that asks them to take it on trust. Delete what fails.
6. **Fresh reader** on the final text, as in the Writing Style note.
7. **Phrasing check** on the final text, by a second fresh subagent. The reader check only finds what can't be understood; this one finds sentences that are clear but badly put. Give it only the post and these questions, and have it quote every hit:
   - Does the sentence say something the previous one didn't? ("Both are estimates, and both come with uncertainty.")
   - Does it get to its point directly? No wind-ups ("X has a name: Y") and no questions the text answers itself in the next sentence ("Why?").
   - Does it state a fact, or tell a story? No suspense, metaphors or set phrases ("is a different story", "leaves a loose end").
   - Can its subject do what the verb says? Posts don't pick things up, and distributions don't claim or commit.
   - Does the paragraph have a point in words, not only a number or a formula?
   - Has the reader been shown what the sentence relies on ("as we saw")?
   - Is each point in the summary important enough to be there?

   It reports far more than is worth changing. Filter the list, fix what's left, and show Willem the result, not the list.

When Willem flags a sentence, find out which step above failed and redo the paragraph from there. Don't add a sentence next to it, and leave passages that aren't affected alone. After any edit, reread the whole section in order.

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

Elimination describes what a test result can tell us (it can rule a value out, not confirm one). Don't present it as a strategy of testing values until one is rejected: some value can always be ruled out, so a test is only informative for a value we have a reason to test. Testing all values (Part 7) is different, because there we report every value that remains.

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
