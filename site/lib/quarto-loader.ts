import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import type { Loader, LoaderContext } from "astro/loaders"

import { processQuartoMarkdown } from "../../lib/markdown/quarto"
import { renderPostMarkdown } from "../../lib/markdown/render"

/**
 * Loads the markdown Quarto rendered into _rendered/content/posts/. For each
 * post it copies the figures to public/figures/[slug]/, rewrites their paths,
 * cleans up Quarto's output (quarto.ts) and renders the HTML once
 * (render.ts). Replaces Velite's loader in velite.config.ts.
 */
export function quartoPosts(options: { root: string }): Loader {
  return {
    name: "quarto-posts",
    load: async (context) => {
      const root = path.resolve(options.root)
      await syncAll(context, root)

      // In dev, re-sync when Quarto re-renders a post or its figures
      context.watcher?.on("all", async (_event, changed) => {
        if (!changed.startsWith(root)) return
        if (!/\.(md|svg|png|jpe?g)$/.test(changed)) return
        await syncAll(context, root)
      })
    },
  }
}

async function syncAll(context: LoaderContext, root: string) {
  const { store, logger } = context
  const files = fs
    .readdirSync(root, { recursive: true, encoding: "utf-8" })
    .filter((file) => file.endsWith(".md"))
    .map((file) => path.join(root, file))

  const seen = new Set<string>()
  for (const file of files) {
    try {
      const id = await syncPost(context, file)
      seen.add(id)
    } catch (error) {
      logger.error(`Failed to load ${path.relative(root, file)}`)
      throw error
    }
  }

  for (const id of store.keys()) {
    if (!seen.has(id)) store.delete(id)
  }
}

async function syncPost(context: LoaderContext, file: string) {
  const { store, parseData, generateDigest } = context
  const slug = path.basename(file, ".md")
  let markdown = fs.readFileSync(file, "utf-8")

  // Copy figures (originals stay put for Quarto preview)
  const figureDir = path.join(path.dirname(file), `${slug}_files`, "figure-commonmark")
  const figures: string[] = []
  if (fs.existsSync(figureDir)) {
    const target = path.join(process.cwd(), "public", "figures", slug)
    fs.mkdirSync(target, { recursive: true })
    for (const name of fs.readdirSync(figureDir)) {
      const contents = fs.readFileSync(path.join(figureDir, name))
      fs.writeFileSync(path.join(target, name), contents)
      figures.push(name + generateDigest(contents.toString("base64")))
    }
  }
  markdown = markdown.replaceAll(`${slug}_files/figure-commonmark/`, `/figures/${slug}/`)

  // Figures are inlined into the HTML, so they are part of the digest
  const digest = generateDigest(markdown + figures.join())
  if (store.get(slug)?.digest === digest) return slug

  const { data: frontmatter, content } = matter(markdown)
  for (const key of ["date", "updated"]) {
    if (frontmatter[key] instanceof Date) frontmatter[key] = frontmatter[key].toISOString()
  }

  const processed = processQuartoMarkdown(content)
  const data = await parseData({
    id: slug,
    data: {
      ...frontmatter,
      tags: frontmatter.tags ?? frontmatter.categories,
      tocItems: processed.toc,
    },
  })

  store.set({
    id: slug,
    data,
    body: processed.content,
    filePath: path.relative(process.cwd(), file),
    digest,
    rendered: { html: await renderPostMarkdown(processed.content) },
  })
  return slug
}
