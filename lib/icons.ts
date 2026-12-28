import {
  AppWindow,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  FileText,
  FolderOpen,
  LoaderCircle,
  Mail,
  Maximize2,
  Moon,
  Search,
  Sun,
  Triangle,
  Undo2,
  X,
} from "lucide-static"

const icons = {
  appWindow: AppWindow,
  arrowUpRight: ArrowUpRight,
  check: Check,
  chevronDown: ChevronDown,
  copy: Copy,
  fileText: FileText,
  folderOpen: FolderOpen,
  loaderCircle: LoaderCircle,
  mail: Mail,
  maximize: Maximize2,
  moon: Moon,
  search: Search,
  sun: Sun,
  triangle: Triangle,
  undo: Undo2,
  x: X,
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
