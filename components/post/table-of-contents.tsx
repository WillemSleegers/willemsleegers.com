"use client"

import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { TocItem } from "@/lib/markdown/transforms"

interface TableOfContentsProps {
  items: TocItem[]
  collapsible?: boolean
}

export function TableOfContents({
  items,
  collapsible = false,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("")
  const [open, setOpen] = useState(false)

  // The active section is the last heading that has scrolled past a line near
  // the top of the viewport. At the very bottom of the page the last heading
  // wins, since short final sections may never reach that line.
  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (headings.length === 0) return

    let frame = 0
    const update = () => {
      frame = 0
      const offset = window.innerHeight * 0.25
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2

      let current = ""
      if (atBottom) {
        current = headings[headings.length - 1].id
      } else {
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top <= offset) {
            current = heading.id
          } else {
            break
          }
        }
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items])

  if (items.length === 0) {
    return null
  }

  const list = (
    <ul className="space-y-2 text-sm">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(item.level === 3 && "ml-4")}
          >
            <a
              href={`#${item.id}`}
              className={cn(
                "block transition-colors hover:text-primary",
                activeId === item.id
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              )}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(item.id)?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }}
            >
              {item.text}
            </a>
          </li>
        ))}
    </ul>
  )

  if (collapsible) {
    return (
      <nav className="border rounded-lg bg-muted/50">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="toc-list"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between p-4 font-semibold text-sm"
        >
          On this page
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              open && "rotate-180"
            )}
          />
        </button>
        <div
          id="toc-list"
          inert={!open}
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="overflow-hidden">
            <div className="px-4 pb-4">{list}</div>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav className="xl:sticky xl:top-6 xl:max-h-[calc(100vh-3rem)] xl:overflow-auto p-4 border rounded-lg bg-muted/50">
      <div className="font-semibold text-sm mb-4">On this page</div>
      {list}
    </nav>
  )
}
