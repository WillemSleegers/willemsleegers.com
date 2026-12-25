import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** The site's one date format: "Jan 5, 2026" */
export function formatDate(input: string | number): string {
  return new Date(input).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    // Dates without a time are midnight UTC, the day before in the Americas
    timeZone: "UTC",
  })
}