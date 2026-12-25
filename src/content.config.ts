import { defineCollection } from "astro:content"
import { z } from "astro/zod"

import { quartoPosts } from "./lib/quarto-loader"

// Any date, stored as an ISO string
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
    // Posts with the same series name link to the previous and next part
    series: z.object({ name: z.string(), part: z.number().int().positive() }).optional(),
    toc: z.boolean().optional().default(false),
    // Headings from Quarto's generated TOC (set by the loader)
    tocItems: z.array(z.object({ id: z.string(), text: z.string(), level: z.number() })),
  }),
})

export const collections = { posts }
