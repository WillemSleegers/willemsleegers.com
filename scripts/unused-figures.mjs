// Lists figures in public/figures/ that nothing on the site uses. They are left
// over from earlier versions of a post, since the content loader copies new
// figures but never deletes old ones. Other files in public/, such as data, are
// left out: other sites can link to them.
//
//   pnpm unused:figures                   list them
//   pnpm unused:figures --delete          delete them
//   pnpm unused:figures 4-why --delete    only paths that contain "4-why"
//
// A file is used if its path is in a rendered post (_rendered/, drafts
// included) or in the site's code. Figures of a draft without a rendered
// version count as unused; rendering the draft creates them again.
// Only files that git has a copy of are deleted, so everything can be restored
// with `git restore`; the others are listed and kept.

import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, rmdirSync, rmSync } from "node:fs"
import { dirname, join } from "node:path"

const args = process.argv.slice(2)
const unknown = args.filter((arg) => arg.startsWith("-") && arg !== "--delete")
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(", ")}`)
  process.exit(1)
}
const remove = args.includes("--delete")
const filters = args.filter((arg) => arg !== "--delete")

const filesIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
        .map((entry) => join(entry.parentPath, entry.name))
    : []

const posts = filesIn("_rendered/content").filter((file) => file.endsWith(".md"))
if (posts.length === 0) {
  // Every figure would look unused
  console.error("No rendered posts in _rendered/content. Run this from the root of the project.")
  process.exit(1)
}
const code = ["src", "lib", "config"].flatMap(filesIn)
// Quarto's figure paths, rewritten like the content loader does
// (src/lib/quarto-loader.ts)
const text = [...posts, ...code]
  .map((file) => readFileSync(file, "utf-8"))
  .join("\n")
  .replace(/([^/\s"'(]+)_files\/figure-commonmark\//g, "/figures/$1/")

const used = (file) => {
  const url = file.replace(/^public/, "")
  return text.includes(url) || text.includes(encodeURI(url))
}
const unused = filesIn("public/figures").filter(
  (file) => !used(file) && (filters.length === 0 || filters.some((filter) => file.includes(filter)))
)
if (unused.length === 0) {
  console.log("No unused figures.")
  process.exit()
}

const git = (...options) => execFileSync("git", options, { encoding: "utf-8" }).split("\0").filter(Boolean)
const tracked = new Set(git("ls-files", "-z", "public/figures"))
const changed = new Set(git("diff", "--name-only", "-z", "HEAD", "--", "public/figures"))
const inGit = (file) => tracked.has(file) && !changed.has(file)

for (const [dir, files] of Map.groupBy(unused, dirname)) {
  console.log(`${dir}/`)
  for (const file of files) console.log(`  ${file.slice(dir.length + 1)}${inGit(file) ? "" : "  (not in git, or changed: kept)"}`)
}

const deletable = unused.filter(inGit)
if (remove) {
  for (const file of deletable) {
    rmSync(file)
    if (readdirSync(dirname(file)).length === 0) rmdirSync(dirname(file))
  }
  console.log(`\nDeleted ${deletable.length} of ${unused.length} unused figures.`)
} else {
  console.log(`\n${unused.length} unused figures. Delete them with: pnpm unused:figures${filters.map((f) => ` ${f}`).join("")} --delete`)
}
