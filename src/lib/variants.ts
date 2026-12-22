import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

// The classes of the shadcn/ui components the Next site used,
// for the parts of them this site uses.

export const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        // Looks like a text link but has a button's box, for links in a row
        // of buttons, so all focus outlines in the row are the same size
        plain: "text-muted-foreground hover:text-foreground hover:underline underline-offset-4",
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

// A standalone text link ("All posts", "Source code", footer links); links in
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

// A bordered panel: the landing page's cards, the blog's tag box, a post's
// table of contents. No background or shadow, so in light and dark mode it
// has the page's own background, like every other panel.
export const panelClass = "rounded-2xl border p-6"

// A dropdown menu item (theme toggle)
export const menuItemClass =
  "focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none"

// A main navigation link: NavigationMenuLink + navigationMenuTriggerStyle + nav.tsx.
// h-9, like the logo and the header buttons, so every focus outline in the header
// is the same height
export const navLinkClass = cn(
  "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex flex-col gap-1 rounded-sm p-2 text-sm transition-all",
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-1 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground transition-colors",
  "hover:text-primary text-foreground/60"
)
