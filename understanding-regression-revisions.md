# Revision plan: Understanding Regression (from critical review, 2026-09-27)

Decisions made:

- Estimation gap → add a maximum likelihood section to Part 3
- Part 5 → merge into Part 6; renumber (old 6 → new 5, old 7 → new 6)
- Long-run frequency rule → scope it to p-value interpretation only
- Bimodal example in Part 2 → keep it and point out that it previews adding sex as a predictor

Order of work: do the housekeeping first, then the published posts (1–4, small and self-contained), then the merged t-post, then Part 7 (it depends on how the t-post ends up).

---

## 0. Housekeeping

- [x] **0.1 Update NOTES.md.** Scope the frequency rule: "sample to sample" language is fine for sampling distributions. The rule only forbids justifying p-values or tests as long-run error rates ("if we repeated this study many times, we'd be wrong 5% of the time").
- [x] **0.2 Update understanding-regression-plan.md.**
  - Replace the t-value-as-distance framing.
  - Move hypothesis-testing intro out of Part 7.
  - Record the Part 5/6 merge and renumbering.
  - Part 8 → stays prediction (now Part 7 after renumbering); "what the p-value is not" is a short section in the p-value post.
- [x] **0.3 Fix frontmatter.**
  - Date on the old Part 6 (currently 2025-01-21, before Part 1).
  - Parts 4 and 5 share a date: moot, old Part 5 is deleted in the merge. Drafts now dated 04-28 / 04-29 as placeholders; set real dates on publish.
  - Use the house theme from Part 1 (`base_size = 16`, see the site-figures skill) in all posts. Applied to Parts 2–7 on 2026-11-01.
- [x] **0.4 Update Part 7's description.** It still says the post "introduces hypothesis testing and the null hypothesis".

## 1. Part 1 (published)

- [x] **1.1 Replace "process" framing.** Rephrased: knowledge of how the data came about can point to a distribution; the distribution is still a model judged by how well it describes the data.
- [x] **1.2 Fix the intercept-only intro.**
  - Add the missing period after "…posts that follow".
  - Move the sentence after the intercept-only model is introduced.
- [x] **1.3 Fix awkward summary line.** "…core perspective to hopefully have regression make sense".

## 2. Part 2 (published)

- [x] **2.1 Remove "natural phenomena".**
- [x] **2.2 Light touch on claims about reality.** Keep the additive-effects mechanism argument; it's a legitimate reason to expect a normal. Only rein in wording that implies the model is exactly right:
  - "often genuinely the right distribution" → e.g. "often describes the data well"
  - "an accurate description of the data" (summary) → approximate
  - Add, where it fits: the mechanism argument applies within groups; pooled adult heights mix women and men (ties to 2.4)
- [x] **2.3 Stop overstating parsimony.**
  - The body says the normal "doesn't add any of that". Acknowledge that it still commits to symmetry and a single peak.
  - Explain why that's still the minimal commitment given only a mean and SD. Point to the max-entropy footnote as the precise version.
- [x] **2.4 Bimodal example.** Add a note after the three-distribution figure or in "Applying this to our heights":
  - The bimodal curve resembles what you'd get from mixing women's and men's heights.
  - The data includes both.
  - Adding sex as a predictor later handles exactly this. Include rough group means from the data via inline R.
- [x] **2.5 Small fixes.**
  - "hardcapped"
  - "look at the data" twice in adjacent sentences
  - Opening of "When the normal distribution doesn't apply" ("where this question comes up": name the question)
  - "5-7 values" wording for Likert

## 3. Part 3 (published)

- [x] **3.1 Add a maximum likelihood section** ("Why the sample mean?"), placed between "Estimating the parameters" and "What lm() is doing".
  - Idea: for each candidate μ, how probable is our data under N(μ, σ)? The best-supported μ is the one that makes the data most probable.
  - Visual: a likelihood curve over a grid of μ values (σ fixed at the sample SD), peaking at the sample mean. Optionally, 2–3 candidate normal curves over the histogram.
  - Keep it formula-free. Mention that the peak is exactly the sample mean.
  - σ caveat: ML gives the n-divisor SD; `lm()` uses n − 1. Mention in a footnote and point forward to the degrees-of-freedom section.
  - Tie back to Part 1: this is what it means to "fit a distribution".
- [x] **3.2 Replace "By definition… so we estimate them with…".** 3.1 now supplies the why.
- [x] **3.3 Recap wording.** "adult heights are the result of many small additive effects" is fine in spirit; only make it read as the reason for the choice ("heights are plausibly shaped by…") rather than a settled fact.
- [x] **3.4 Fix grammar.** "what we really care about is the parameters".
- [x] **3.5 Update the description.** Mention likelihood.

## 4. Part 4 (published)

- [ ] **4.1 Say what the simulation plugs in.** The simulation draws from N(estimate, sample SD), i.e. it treats our estimates as the model's parameters.
  - Say this explicitly.
  - Fix "clustered around μ" / "within about 1 cm of μ" (the dashed line is the estimate).
  - This also sets up the "backwards" point in the t-post.
- [ ] **4.2 Fix "Most sample means fall within about 1 cm".** With SE ≈ 0.41, nearly all do. Use a figure computed inline.
- [ ] **4.3 Fix the "why normal" paragraph.**
  - Main reason: sums of normal values are normal (exact).
  - CLT: the reason it's approximately normal for non-normal data.
  - The body and footnote are currently swapped in emphasis.
  - Keep the parallel to Part 2's additive-effects argument, but as an analogy, not the reason the sampling distribution is normal here.
- [ ] **4.4 Rewrite the diminishing-returns intuition.** The leverage argument predicts 1/n. Replace it with a cancellation argument: deviations are random in sign, so they partly offset when summed. The sum's spread grows like √n rather than n, and dividing by n leaves σ/√n. Keep the variance footnote.
- [ ] **4.5 Fix the formula sentence.** "…captures the relationship between sigma and sample size": the plot only varies n.

## 5. Merge Parts 5 + 6 → new Part 5 ("σ, the t-distribution, and the t-value")

Structure (target ≤ ~2,600 words, so cut hard):

1. **Recap.** Estimate + SE from Part 4.
2. **Hypothesis testing logic** (from old 6).
   - Trim repetition: "0 is the most common null" is said three times; keep once.
   - Move the "why not test σ" paragraph to a footnote.
3. **The backwards argument.** Keep, but address fix 5.3.
4. **σ is estimated too** (from old 5, condensed).
   - One simulation figure of sample SDs at n = 5 / 50 / 352.
   - Short explanation of the skew.
   - Drop the SE(σ) section and gamma formula entirely (moved to the Supplementary σ post in the plan).
5. **Why that matters: the t-distribution.** Rewritten per 5.1.
6. **The t-value.** Keep the printed-tables rationale and the 155 cm example.
7. **Degrees of freedom.** Fix per 5.4.
8. **Convergence.**
9. **Back to lm().**
10. **Summary.**

Fixes:

- [ ] **5.1 Fix the heavy-tails error (key fix).**
  - The null distribution of the estimate (cm) is exactly normal, centered at 0 with spread σ/√n. We just don't know that spread.
  - The t-distribution describes where the estimate falls when measured in units of an *estimated* SE.
  - The heavy tails come from the ratio, not from the estimate.
  - Rewrite: "So you might expect the null distribution to be normal too. It almost is…" and "This extra variability in the SE gives the null distribution heavier tails…".
  - The simulation (dividing by own SE) is already correct; align the text and axis label with it.
  - The resolution is now written up in NOTES.md.
- [ ] **5.2 Fix the skew explanation from old Part 5.**
  - Replace "bounded below by zero, therefore right-skewed".
  - With squared deviations, one large observation adds a lot and small ones can only subtract a little. The SD can drift far upward but only a bounded distance down.
- [ ] **5.3 Backwards argument.**
  - Acknowledge that for this case (symmetric, same SE) the number comes out the same either way.
  - The direction matters for what the probability *means*: it's computed assuming the null value, not our estimate.
  - Keep it short.
- [ ] **5.4 Degrees of freedom.**
  - "bias-corrected sample SD" → the n − 1 makes the *variance* unbiased (the SD is still slightly biased).
  - Or just say "the sample SD with n − 1".
- [ ] **5.5 Replace "world" language.**
  - "if μ really were 0" → "if μ were 0".
  - "a world where the null hypothesis is true" → "the null model".
- [ ] **5.6 Cut em dashes.** Currently ~25 in old Part 6 and ~6 in old Part 5.
- [ ] **5.7 Link.** Replace the `.qmd` link to the n − 1 post with its site URL.
- [ ] **5.8 Fix typo.** "because the σ is an input" (if the sentence survives).
- [ ] **5.9 File moves.**
  - Delete the old Part 5 files.
  - Rename old 6 → 5 and 7 → 6 (qmd, md, `_files`, `public/figures/*`).
  - Update "Part N" cross-references in all posts, including Part 4's "we'll get to that in Part 5".

## 6. Part 7 → new Part 6 (the p-value)

- [ ] **6.1 Rebuild from the old draft in git HEAD**, adapted to the settled framing.
  - Recap in one or two sentences; don't redo the null hypothesis.
  - 155 cm example: simulate t-values under μ = 155 and shade the tails. The p-value is the tail area.
  - "At least as extreme" and "both tails" explanations (reuse from the old draft).
  - What the p-value is not (briefly), unless 0.2 assigns it to Part 7.
  - Back to lm(): `Pr(>|t|)`, stars, the trivial test against 0.
- [ ] **6.2 Add confidence intervals as the ending.**
  - Elimination framing: test every candidate μ, keep the ones not rejected at p ≥ .05. That range is the 95% CI.
  - Visual: p-value as a function of candidate μ, with the CI marked.
  - Show `confint(model)`.
  - This closes the estimation gap left in Part 5 ("estimation goal is complete") and sets up the prediction-interval post.
- [ ] **6.3 Apply the scoped frequency rule.** No "if we repeated the study, 5% of the time…" justification for p or the CI.

## 7. Final pass

- [ ] Re-render all changed posts in Quarto; commit `.md` files and figures.
- [ ] Grep all posts for: natural, process, true, really, world, and em dash counts.
- [ ] Check every "Part N" reference and description after renumbering.
