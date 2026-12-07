# willemsleegers.com

Personal website and blog.

## Content Pipeline

`.qmd` (Quarto) → `.md` → Velite (copies figures to `/public/figures/[slug]/`, rewrites image paths) → Next.js (static generation).

Source `.qmd` files (and their data) live in `content/posts/`. Quarto writes the rendered `.md` and `_files/` figures to the mirrored path under `_rendered/` (`project: output-dir` in `_quarto.yml`), and Velite reads from `_rendered/content/`.

Quarto runs locally only — Vercel can't render `.qmd` files. Always commit the generated `.md` files in `_rendered/` so the production build has post content.

**Revising a published post**: set `updated:` in the frontmatter (shown as "(updated …)" in the header), link to the next part in a series, re-render with Quarto, run `pnpm exec velite build` to copy figures, and commit the `_rendered/**/*.md` and `public/figures/` changes.

## Rules for Claude Code

**Debugging**: Ask clarifying questions before diving into code inspection. A quick "what exactly do you see?" saves time.

**Writing style**: Follow `/Users/willem/Documents/Vault/10 - Personal/Preferences/Writing Style.md`. It is the single source of truth for writing rules; read it before drafting or reviewing a post.
