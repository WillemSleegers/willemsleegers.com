import {
  AppWindow,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  FolderOpen,
  LoaderCircle,
  Mail,
  Moon,
  Search,
  Sun,
  Triangle,
} from "lucide-static"

const icons = {
  appWindow: AppWindow,
  arrowUpRight: ArrowUpRight,
  check: Check,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  copy: Copy,
  fileText: FileText,
  folderOpen: FolderOpen,
  loaderCircle: LoaderCircle,
  mail: Mail,
  moon: Moon,
  search: Search,
  sun: Sun,
  triangle: Triangle,
}

export type IconName = keyof typeof icons

/**
 * A Lucide icon as an SVG string, for pages that render HTML without React.
 */
export function icon(name: IconName, options: { class?: string; size?: number } = {}) {
  const size = options.size ?? 24
  return icons[name]
    .trim()
    .replace(/class="([^"]*)"/, (_, base) => `class="${base} ${options.class ?? ""}"`.replace(/ "$/, '"'))
    .replace(/width="24"/, `width="${size}"`)
    .replace(/height="24"/, `height="${size}"`)
    .replace("<svg", '<svg aria-hidden="true"')
    .replace(/\n\s*/g, " ")
}
