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

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      {
        rootMargin: "-80px 0px -80% 0px",
      }
    )

    const headings = document.querySelectorAll("article h2, article h3")
    headings.forEach((heading) => observer.observe(heading))

    return () => {
      headings.forEach((heading) => observer.unobserve(heading))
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
    <nav className="xl:sticky xl:top-20 xl:max-h-[calc(100vh-8rem)] xl:overflow-auto p-4 border rounded-lg bg-muted/50">
      <div className="font-semibold text-sm mb-4">On this page</div>
      {list}
    </nav>
  )
}
