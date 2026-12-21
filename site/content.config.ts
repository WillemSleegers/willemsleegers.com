import { defineCollection } from "astro:content"
import { z } from "astro/zod"

import { quartoPosts } from "./lib/quarto-loader"

// Velite's s.isodate(): any date, stored as an ISO string
const isoDate = z.coerce.date().transform((date) => date.toISOString())

const posts = defineCollection({
  // Quarto renders content/**/*.qmd into _rendered/content/ (see _quarto.yml)
  loader: quartoPosts({ root: "_rendered/content/posts" }),
  schema: z.object({
    title: z.string().max(99),
    description: z.string().max(999).optional(),
    date: isoDate,
    updated: isoDate.optional(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().optional(),
    toc: z.boolean().optional().default(false),
    // Headings from Quarto's generated TOC (set by the loader)
    tocItems: z.array(z.object({ id: z.string(), text: z.string(), level: z.number() })),
  }),
})

export const collections = { posts }
