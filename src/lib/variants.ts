import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

// The classes of the shadcn/ui components the Next site used,
// for the parts of them this site uses.

// The width and side padding of every page and the header, so they all share
// one left and one right edge
export const pageWidthClass = "mx-auto w-full max-w-5xl px-4 sm:px-8"

// The <main> of every page except the landing page, which has more room above
// and below
export const pageClass = cn(pageWidthClass, "pt-6 pb-16 lg:pt-10 lg:pb-24")

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 px-4 has-[>svg]:px-3",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

// A standalone text link ("All posts", "Source code", a list of tags); links in
// post text are styled by globals.css instead. inline-block makes the focus
// outline as tall as the line whatever the parent's layout (an inline link's
// outline is shorter), and focus-pad gives the outline room at the sides.
// Font size and weight are left to the caller.
export const linkVariants = cva("focus-pad inline-block underline-offset-4 hover:underline", {
  variants: {
    tone: {
      primary: "text-primary",
      muted: "text-muted-foreground hover:text-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
})

// A tag under a post's title. The background shows that it's a tag, since
// nothing beside it says so; the tag box has a heading and counts instead.
export const badgeClass =
  "inline-flex items-center rounded-md border border-transparent bg-secondary px-2 py-0.5 text-xs font-medium whitespace-nowrap text-secondary-foreground transition-colors hover:border-foreground/30"

// A bordered panel: the landing page's cards, the blog's tag box, a post's
// table of contents. No background or shadow, so in light and dark mode it
// has the page's own background, like every other panel.
export const panelClass = "rounded-2xl border p-6"

// A dialog over the page (search, an enlarged figure); size and position are
// left to the caller. It has the focus when it opens, which needs no outline.
export const dialogClass =
  "outline-none rounded-lg border bg-popover p-0 text-popover-foreground shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"

// A panel that is one link: a project, an app or a post
export const cardClass = cn(panelClass, "transition-colors hover:border-foreground/30 hover:bg-accent/50")

// A dropdown menu item (theme toggle)
export const menuItemClass =
  "focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none"

// A main navigation link: NavigationMenuLink + navigationMenuTriggerStyle + nav.tsx.
// h-9, like the logo and the header buttons, so every focus outline in the header
// is the same height
export const navLinkClass = cn(
  "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex flex-col gap-1 rounded-sm p-2 text-sm transition-all",
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-1 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground transition-colors",
  "text-foreground/60"
)
