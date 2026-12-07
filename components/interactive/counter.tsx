"use client"

import { useEffect, useState } from "react"

// Counts up from 0 at a fixed rate per second, starting when the page loads.
// The count is computed from elapsed time rather than added per tick, so it
// stays correct when the browser slows timers down (background tabs).
export function Counter({ perSecond }: { perSecond: string }) {
  const rate = Number(perSecond)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const id = setInterval(() => {
      setCount(Math.floor((rate * (performance.now() - start)) / 1000))
    }, 50)
    return () => clearInterval(id)
  }, [rate])

  return (
    <p className="not-prose my-6 text-center text-5xl font-bold tabular-nums">
      {count.toLocaleString("en-US")}
    </p>
  )
}
