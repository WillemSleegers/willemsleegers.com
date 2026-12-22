// Projects and apps as cards (see CardGrid.astro), for the landing page and
// the projects and apps pages
import { apps, projects } from "../../config/site"

export const projectCards = projects.map(({ title, description, url }) => ({
  title,
  description,
  href: `/${url}`,
}))

// A card is one link, so it goes to the app; its source code is on GitHub
export const appCards = apps.map(({ title, description, url }) => ({
  title,
  description,
  href: url,
  external: true,
}))
