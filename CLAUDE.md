# willemsleegers.com

Personal website and blog.

## Content Pipeline

`.qmd` (Quarto) → `.md` → Astro content loader (`src/lib/quarto-loader.ts`: copies figures to `/public/figures/[slug]/`, rewrites image paths, renders the HTML once with `lib/markdown/render.ts`) → static site in `dist/`.

Source `.qmd` files (and their data) live in `content/posts/`. Quarto writes the rendered `.md` and `_files/` figures to the mirrored path under `_rendered/` (`project: output-dir` in `_quarto.yml`), and the Astro loader reads from `_rendered/content/posts/`.

Quarto runs locally only — Vercel can't render `.qmd` files. Always commit the generated `.md` files in `_rendered/` so the production build has post content.

**Revising a published post**: set `updated:` in the frontmatter (shown as "(updated …)" in the header), link to the next part in a series, re-render with Quarto, run `pnpm build` (or keep `pnpm dev` running) to copy figures, and commit the `_rendered/**/*.md` and `public/figures/` changes.

## Rules for Claude Code

**Debugging**: Ask clarifying questions before diving into code inspection. A quick "what exactly do you see?" saves time.

**Design**: follow the rules in `DESIGN.md` when changing how the site looks.

**Focus outlines and panels**: Focus styles live only in `src/styles/globals.css`; components never set their own outline or focus classes. Standalone text links use `linkVariants`, buttons and links in a row of buttons use `buttonVariants`, tags under a post's title use `badgeClass`, and bordered boxes (cards, the tag box, the table of contents) use `panelClass` (all in `src/lib/variants.ts`). Every page's `<main>` uses `pageClass` and starts with `PageHeader`, dates use `formatDate`, and contact links use `ContactLinks`, and dialogs use `dialogClass` and `src/scripts/modal.ts`. After UI changes, run `pnpm build` and then `pnpm audit:ui`; it fails on anything that breaks the rules listed at the top of `scripts/audit-ui.mjs`.

**Pushing**: `.githooks/pre-push` builds the pushed commit in a temporary copy and runs the audit, linter and type check on it, which takes about a minute. If it stops a push, fix the problem; use `--no-verify` only when the user asks for it.

**Table of contents**: a post with at least five sections and 1,000 words gets `toc: true`, and so do all other parts of its series. Render the post with Quarto afterwards. The site builds the list from the post's headings (`lib/markdown/render.ts`), not from Quarto's own list.

**Writing style**: Follow `/Users/willem/Documents/Vault/10 - Personal/Preferences/Writing Style.md`. It is the single source of truth for writing rules; read it before drafting or reviewing a post. For the Understanding Regression series, also follow the "Writing procedure" in `NOTES.md` for new posts, new sections and rewritten sections. For a sentence-level edit, read the surrounding paragraphs and make sure the new text fits them: it follows from what comes before, what comes after still follows from it, and it doesn't repeat what's already said. Leave the rest for the full check. A full check covers the whole post, how it fits with the surrounding posts in its series, and the subagent checks. It is usually done when the writing is finished, or in a new session for a fresh look, not after individual edits.
