# Revision plan: Understanding Regression (from critical review, 2026-09-27)

Decisions made:

- Estimation gap → add a maximum likelihood section to Part 3
- Part 5 → merge into Part 6; renumber (old 6 → new 5, old 7 → new 6). **Superseded 2026-11-02:** new Part 5 covers σ and the t-distribution only; all testing (old 6's testing logic, old 7's p-value, CIs) moves to new Part 6. See sections 5 and 6.
- **2026-11-04:** Part 5 → uncertainty in σ only (no t-distribution); Part 6 → testing incl. the t-distribution; Part 7 → confidence intervals; Part 8 → prediction; predictor posts shift by one. See §5–8 and NOTES.md.
- Long-run frequency rule → scope it to p-value interpretation only
- Bimodal example in Part 2 → keep it and point out that it previews adding sex as a predictor

Order of work: do the housekeeping first, then the published posts (1–4, small and self-contained), then new Part 5 (uncertainty in σ), then Part 6 (testing), Part 7 (CIs) and Part 8 (prediction).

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
- [x] Link Part 4's last line to Part 5 once Part 5 is published. (2026-12-25)

## 5. New Part 5: uncertainty in σ (rewritten 2026-11-04)

Decision (2026-11-04, supersedes 2026-11-02): the t-distribution moves to Part 6. Two attempts to motivate it in Part 5 ("judge a distance", "95% of means within 2 SEs") failed for the same reason: its use (checking a proposed value of μ) only arrives with testing. Cut material is in `understanding-regression-part6-t-material.md`. See NOTES.md, "Series structure and goals".

Structure (rewritten 2026-12-25 around the ideas instead of the formula): recap + Part 4's loose end → our estimate of σ varies too (n = 5 / 50 / 352) → a sample looks less spread out around its own mean than around μ, so we divide by n − 1; degrees of freedom get their name there (new figure `fig-two-centers`) → how uncertain is our estimate of σ (SE(σ) figure and formula, relies on normality) → what this means for the standard error of μ → back to lm() → summary.

- [x] **5.1 Restored SE(σ)** (from the pre-2026-11-02 Part 5): simulated dots vs formula, 0.29 cm / 4% for our data, 35% at n = 5.
- [x] **5.2 Skew.** Zero floor (unchanged).
- [x] **5.3 Degrees of freedom via bias**, following the n − 1 post. "Free to vary" only in a footnote as the name's origin, flagged as not an explanation. μ's SE has n because the sample mean needs no stand-in.
- [x] **5.4 Writing review** (2026-11-04): parameter vs estimate ("σ varies" → "our estimate of σ varies"), one name per quantity, no rhetorical setups, description in the series pattern. Checks added to the post-review checklist.
- [x] **5.5 Stale figures.** Removed `fig-known-vs-estimated` and `fig-t-convergence` from `public/figures/`.
- [x] **5.6 Closing bridge.** (2026-12-24) One or two sentences at the end: we know how much the estimates vary, not yet which values of μ are plausible; Part 6 turns the question around.
- [x] **5.7 Part 3 cross-reference** (2026-12-24): now reads "We'll see what degrees of freedom are in Part 5", since their use in the t-distribution is Part 6.
- [x] **5.8 Files.** Part 6 is rewritten. The old `7-…` stub is removed (2026-12-26); Part 7 starts from a new file.
- [x] **5.9 Set a real date on publish** (2026-12-25), and link Part 4 → Part 5.
- [x] **5.10 Part 4 figure colour** (2026-12-24): dropped the hardcoded `#15803D`; the dashed line is now black, as in Part 5.

## 6. New Part 6: testing and the p-value

Built from old Part 6's testing sections (`6-understanding-regression-part-6.qmd`), old Part 7's p-value draft (`git show efd5be4:content/posts/series/understanding-regression/7-understanding-regression-part-7.qmd`), and `understanding-regression-part6-t-material.md`. CIs split off into Part 7 (2026-11-04) because Part 6 now also carries the t-distribution.

**What Part 5 leaves the reader with** (as published 2026-12-25): σ's estimate varies; dividing by n − 1 corrects for measuring from the sample mean, and that number is the degrees of freedom; the SE of μ is itself an estimate (table: σ known vs σ estimated at n = 5 / 50 / 352, from a third to over one and a half times the known-σ value at n = 5). Part 5 doesn't mention the t-distribution, so Part 6 introduces it from scratch. That table is its natural starting point. Its last sentence promises that Part 6 proposes a value for μ and checks whether our estimate fits with it.

**Structure (rewritten 2026-12-26 after Willem's comments).** Order: recap → could μ be 155 cm? → measuring in standard errors → the t-distribution → do we need to know σ? → degrees of freedom → the p-value → back to lm() → what the p-value doesn't tell us → summary. Replaces the 2026-12-25 draft, which put the p-value before the t-distribution. That order needed a simulation before the reader knew what it was for, and left "why don't we propose a σ too?" open for a whole section.

- **Two separate reasons.** Why the SE: it tells us how far estimates typically land from μ (no "why not the SD?" paragraph; Willem cut it, since readers aren't likely to make that mistake). What if the SE is itself an estimate: the t-distribution. Don't explain the first through σ canceling out; that has its own section after the t-distribution, with its own figure. Together with the heavy tails it went too fast.
- **Why we don't propose a σ:** a poor fit could then be due to either value. In the body, not in a footnote.
- **No "couldn't we use Part 4's simulation?" aside.** Assume the null value from the start.
- **The cutoff comes before any value is ruled out**, then a table tests 154 (p = .15), 155 (p = .33) and 156 cm (p < .001) together. They show elimination and set up Part 7.
- **Testing 155 cm with `lm()`**: `lm(I(height - 155) ~ 1)`, which Part 1 promised.
- Published 2026-12-26, with a link from the end of Part 5.

- [x] **6.0 Bridge from uncertainty to testing** (NOTES.md steps 1–3). Opens the post: the SE says how much estimates vary around μ, but we don't know μ and many values are consistent with our estimate, so we propose a value and check whether our estimate fits.
- [x] **6.1 Testing logic** (from old 6, elimination framing per NOTES.md).
  - Null value, null hypothesis, null model.
  - "0 is the most common null" said three times; keep once.
  - "Why not test σ" paragraph → footnote.
  - Cut "asking whether there is anything worth explaining at all" (wrong for an intercept-only height model).
- [x] **6.2 Backwards argument.**
  - Fix the slip: old 6 says using our sampling distribution assumes "the very claim we're trying to evaluate", but the claim under test is μ = null value, not μ = estimate.
  - Use Part 4's point: the center is wherever we put μ, so to ask about 155 cm, put it at 155.
  - Acknowledge the number comes out the same here (symmetric, same SE); what differs is what the probability is conditioned on.
- [x] **6.3 Running example: 155 cm.** Mention 0 once as lm()'s default and flag it as trivial for heights (review checklist item 4).
- [x] **6.4 The t-distribution** (from the set-aside file), reworked around the null model. Keep: SE from σ vs estimated SE simulation at n = 5, heavy tails from the asymmetry of dividing (verified by simulation: mirroring the SD distribution so most SDs are too large still gives ~10× the normal's tail beyond 3 SEs), convergence figure. Use Part 5's degrees of freedom; don't re-explain them. Drop "distance" wording (NOTES.md).
- [x] **6.5 t-value**: where our estimate falls in the null model, in estimated SEs. Printed-tables rationale as a side note. No "distance score" framing.
- [x] **6.6 Replace "world" language**: "if μ really were 0" → "if μ were 0"; "a world where the null hypothesis is true" → "the null model".
- [x] **6.7 The p-value.**
  - 155 cm example: simulate t-values under μ = 155 and shade the tails. The p-value is the tail area.
  - "At least as extreme" and "both tails" explanations (reuse from the old Part 7 draft).
  - What the p-value is not (briefly).
  - Back to lm(): `Pr(>|t|)`, stars, the trivial test against 0.
- [x] **6.8 Apply the scoped frequency rule.** No "if we repeated the study, 5% of the time…" justification.
- [x] **6.9 Em dashes.** Old Part 6 has 17.

## 7. New Part 7: confidence intervals

Starts from a new file. Part 6 ends with: 154 and 155 cm can't be ruled out, 156 cm can, and Part 7 works out all the values that can't be ruled out. Part 6 also says that trying values until one is rejected is not informative, so present this as reporting every value that remains.

- [ ] **7.1 Elimination framing**: test every candidate μ, keep the ones not rejected at p ≥ .05. That range is the 95% CI.
- [ ] **7.2 Visual**: p-value as a function of candidate μ, with the CI marked.
- [ ] **7.3 Show `confint(model)`.**
- [ ] **7.4 Where we are**: say explicitly that goals 1 and 2 from Part 1 are covered for the intercept-only model; prediction is next.
- [ ] **7.5 Scoped frequency rule** for the CI.

## 8. Part 8: prediction (moved from Part 7)

- [ ] **8.1 Lead with the CI vs prediction interval contrast** (~1 cm vs ~30 cm).
- [ ] **8.2 σ as the answer**: pays off Parts 2 and 5.
- [ ] **8.3 Keep it short**; the predictor posts extend prediction.
- [ ] **8.4 Where we are**: all three goals covered for the intercept-only model.

## 9. Final pass

- [ ] Re-render all changed posts in Quarto; commit `.md` files and figures.
- [ ] Grep all posts for: natural, process, true, really, world, and em dash counts.
- [ ] Check every "Part N" reference and description after renumbering.
