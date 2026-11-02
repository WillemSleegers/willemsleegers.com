# Revision plan: Understanding Regression (from critical review, 2026-09-27)

Decisions made:

- Estimation gap → add a maximum likelihood section to Part 3
- Part 5 → merge into Part 6; renumber (old 6 → new 5, old 7 → new 6). **Superseded 2026-11-02:** new Part 5 covers σ and the t-distribution only; all testing (old 6's testing logic, old 7's p-value, CIs) moves to new Part 6. See sections 5 and 6.
- Long-run frequency rule → scope it to p-value interpretation only
- Bimodal example in Part 2 → keep it and point out that it previews adding sex as a predictor

Order of work: do the housekeeping first, then the published posts (1–4, small and self-contained), then new Part 5 (σ and the t-distribution), then new Part 6 (testing).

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
- [x] **Also changed (2026-11-01/02, not planned above):**
  - Shorter description.
  - Footnote on density vs probability; inline likelihood ratio (155 vs 145); note that σ is held fixed for the likelihood curve.
  - "Same curve as Part 2" paragraph under the estimated-distribution figure.
  - Maps the Residuals block and the residual df line; forward pointers: SE → Part 4, df → Part 5 ("what they're for"), t value and p-value → Part 6.
  - `updated: 2026-11-02`.

## 4. Part 4 (published)

- [x] **4.1 Say what the simulation plugs in.** The simulation draws from N(estimate, sample SD), i.e. it treats our estimates as the model's parameters.
  - Say this explicitly.
  - Fix "clustered around μ" / "within about 1 cm of μ" (the dashed line is the estimate).
  - This also sets up the "backwards" point in the t-post.
- [x] **4.2 Fix "Most sample means fall within about 1 cm".** With SE ≈ 0.41, nearly all do. Use a figure computed inline.
- [x] **4.3 Fix the "why normal" paragraph.**
  - Main reason: sums of normal values are normal (exact).
  - CLT: the reason it's approximately normal for non-normal data.
  - The body and footnote are currently swapped in emphasis.
  - Keep the parallel to Part 2's additive-effects argument, but as an analogy, not the reason the sampling distribution is normal here.
- [x] **4.4 Rewrite the diminishing-returns intuition.** The leverage argument predicts 1/n. Replace it with a cancellation argument: deviations are random in sign, so they partly offset when summed. The sum's spread grows like √n rather than n, and dividing by n leaves σ/√n. Keep the variance footnote. (Done as: body explains each person's shrinking share of the mean; the cancellation argument is in the footnote. Flagged 2026-11-02: the share argument in the body is close to the leverage argument this item wanted replaced, since on its own it suggests 1/n. Decide whether to move the cancellation into the body.)
- [x] **4.5 Fix the formula sentence.** "…captures the relationship between sigma and sample size": the plot only varies n.
- [x] **Also changed (2026-11-01/02, not planned above):**
  - Shorter description.
  - Normal overlay on the sampling-distribution figure.
  - "The center is set by our choice" paragraph: the center is wherever we put μ, the spread doesn't depend on it, but σ does affect it (→ Part 5). Sets up the backwards argument in Part 6.
  - Paragraph linking SE ∝ σ to the σ = 4/8/16 figure.
  - Inline 95% range at n = 10.
  - Removed the "What about σ?" section; the summary now ends on the loose end (we used our estimate of σ) that Part 5 picks up.
  - Cross-ref: t value and Pr(>|t|) → Part 6.
  - `updated: 2026-11-02`.
- [ ] Link Part 4's last line to Part 5 once Part 5 is published.

## 5. New Part 5: σ and the t-distribution (restructured 2026-11-02)

Decision: the t-distribution isn't a testing concept. It describes the distance between an estimate and μ in *estimated* SEs, and all three goals from Part 1 use it (CIs, tests, prediction intervals). So Part 5 covers σ's uncertainty and the t-distribution only; all testing moves to Part 6. This also follows on directly from Part 4's ending (we used our estimate of σ).

Written into `5-understanding-regression-part-5.qmd` (replaces old Part 5; still a draft). ~1,500 words.

Structure: recap + Part 4's loose end → σ varies too (sample SDs at n = 5 / 50 / 352) → what this does to the SE (SE ∝ σ; why the distance in SEs is what all three goals need) → distance in estimated SEs (same samples of 5, divided by SE from σ vs from own SD) → the t-distribution → degrees of freedom + convergence (n = 5 / 50 / 352) → back to lm() (residual SE and df; t value and Pr(>|t|) → Part 6) → summary.

- [x] **5.1 Heavy tails.** The sample mean stays normal; its distance from μ in estimated SEs follows t. Tails come from samples that underestimate σ (59% at n = 5).
- [x] **5.2 Skew.** Zero floor: the SD can be at most σ too small but unboundedly too large, and at n = 5 the spread is wide enough to hit the floor; at n = 352 it isn't. (The squared-deviations argument holds for the variance, not the SD, so it was dropped.)
- [x] **5.4 Degrees of freedom.** n − 1 as the number of pieces of information about σ (the mean uses up the first observation); name origin in a footnote; n − 1 makes the variance unbiased, the SD stays slightly too small.
- [x] **5.6 Em dashes.** None.
- [x] **5.7 Link.** `/blog/4-why-divide-by-n-1`.
- [x] **5.8 Typo.** Sentence no longer exists.
- [x] **5.9a Cross-references.** Part 3: df → "what they're for in Part 5"; t value and p-value → Part 6. Part 4: t value and Pr(>|t|) → Part 6.
- [x] **5.9b Stale figures.** Removed old Part 5's `fig-convergence`, `fig-sampling-sd`, `fig-se-sigma`, `fig-z-vs-t` from `_files` and `public/figures/`.
- [ ] **5.9c Files.** Old Part 5's file now holds new Part 5 (no rename). Old Part 6's file is the base for new Part 6. Old Part 7's p-value content merges into new Part 6; delete or repurpose the `7-…` files once that's done.
- [ ] **5.10 Set a real date on publish**, and link Part 4 → Part 5.
- [ ] **5.11 Check "distance" wording against NOTES.md**, which says not to frame the t-value as a "distance score". Part 5 uses "distance from μ (SEs)" for the pivot; decide whether that's compatible or should become "where the sample mean falls, in SEs".

## 6. New Part 6: testing, the p-value, and confidence intervals

Built from old Part 6's testing sections (`6-understanding-regression-part-6.qmd`) and old Part 7's p-value draft (git HEAD).

Open question: this may run past ~3,000 words. If so, split CIs into their own part (shifts later parts by one).

- [ ] **6.1 Testing logic** (from old 6, elimination framing per NOTES.md).
  - Null value, null hypothesis, null model.
  - "0 is the most common null" said three times; keep once.
  - "Why not test σ" paragraph → footnote.
  - Cut "asking whether there is anything worth explaining at all" (wrong for an intercept-only height model).
- [ ] **6.2 Backwards argument** (was 5.3).
  - Fix the slip: old 6 says using our sampling distribution assumes "the very claim we're trying to evaluate", but the claim under test is μ = null value, not μ = estimate.
  - Use Part 4's point: the center is wherever we put μ, so to ask about 155 cm, put it at 155.
  - Acknowledge the number comes out the same here (symmetric, same SE); what differs is what the probability is conditioned on.
- [ ] **6.3 Running example: 155 cm.** Mention 0 once as lm()'s default and flag it as trivial for heights (review checklist item 4).
- [ ] **6.4 t-value** = Part 5's distance with μ set to the null value. Printed-tables rationale as a side note. No "distance score" framing (NOTES.md).
- [ ] **6.5 Replace "world" language** (was 5.5): "if μ really were 0" → "if μ were 0"; "a world where the null hypothesis is true" → "the null model".
- [ ] **6.6 The p-value.**
  - 155 cm example: simulate t-values under μ = 155 and shade the tails. The p-value is the tail area.
  - "At least as extreme" and "both tails" explanations (reuse from the old Part 7 draft).
  - What the p-value is not (briefly).
  - Back to lm(): `Pr(>|t|)`, stars, the trivial test against 0.
- [ ] **6.7 Confidence intervals as the ending.**
  - Elimination framing: test every candidate μ, keep the ones not rejected at p ≥ .05. That range is the 95% CI.
  - Visual: p-value as a function of candidate μ, with the CI marked.
  - Show `confint(model)`.
  - Closes the estimation goal and sets up the prediction-interval post.
- [ ] **6.8 Apply the scoped frequency rule.** No "if we repeated the study, 5% of the time…" justification for p or the CI.
- [ ] **6.9 Em dashes.** Old Part 6 has 17.

## 7. Final pass

- [ ] Re-render all changed posts in Quarto; commit `.md` files and figures.
- [ ] Grep all posts for: natural, process, true, really, world, and em dash counts.
- [ ] Check every "Part N" reference and description after renumbering.
