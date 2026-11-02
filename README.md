# README

This is the personal website of Willem Sleegers.

## Development Workflow

This site uses Next.js with Quarto for blog posts containing R code.

### Development
```bash
pnpm dev
```

Starts Velite (content processor) and Next.js dev server (typically at http://localhost:3000)

### Writing Posts

1. Create `.qmd` file in `content/posts/your-post-name/`
2. Add minimal frontmatter (title, description, date, tags)
3. Write content with R code chunks
4. Render `.qmd` → `.md` (IDE Preview or `quarto render`); output goes to `_rendered/content/posts/...`
5. Velite reads `_rendered/`, copies figures to `public/figures/`, and updates paths
6. Commit the `.qmd`, the rendered `.md`, and `public/figures/`
7. View in browser at `/blog/your-post-name`
