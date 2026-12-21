"""
Compares every post's <article> between the Next build (.next/) and the Astro
build (dist/). Migration tool: delete at cutover.

Usage: pnpm build && pnpm astro:build && python3 scripts/compare-posts.py [slug]

Per post it compares the visible text and counts of the parts that matter
(headings and their ids, figures, inline SVG plots, math, highlighted code,
tables, code folds). Known, intended differences are left out of the text:

- Closed code fold contents: Radix leaves a closed fold empty in Next's HTML;
  Astro's native <details> has the code in the HTML. Folds are compared by
  count; open folds (code-fold: show) are compared in full.
- The copy button's labels and tooltip.
"""

import difflib
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEXT_DIR = ROOT / ".next/server/app/blog"
ASTRO_DIR = ROOT / "dist/blog"

# Text from neighbouring inline elements joins as the HTML has it, so a missing
# or extra space next to a link shows up. Block elements are separated by a
# space, since the builds differ in whitespace between blocks.
BLOCK = {"address", "article", "aside", "blockquote", "br", "dd", "details", "div", "dl", "dt",
         "figcaption", "figure", "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr",
         "li", "main", "nav", "ol", "p", "pre", "section", "summary", "table", "tbody", "td",
         "tfoot", "th", "thead", "tr", "ul"}

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Article(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []  # (tag, skip)
        self.text = []
        self.counts = {}
        self.heading_ids = []
        self.figure_ids = []
        self.in_article = False
        self.open_folds = []

    def count(self, key):
        self.counts[key] = self.counts.get(key, 0) + 1

    def skipping(self):
        return any(skip for _, skip in self.stack)

    def handle_starttag(self, tag, attrs):
        if tag in BLOCK:
            self.text.append(" ")
        a = dict(attrs)
        cls = a.get("class") or ""
        if tag == "article":
            self.in_article = True
        if not self.in_article:
            return

        skip = False
        # Copy button, language label and tooltip
        if tag == "div" and "absolute right-2 top-2" in cls:
            skip = True
        # Closed code fold contents (Astro); Next leaves a closed fold empty
        if tag == "details":
            self.open_folds.append("open" in a)
        if tag == "div" and self.stack and self.stack[-1][0] == "details" and not self.open_folds[-1]:
            skip = True

        if self.skipping() or skip:
            if tag not in VOID:
                self.stack.append((tag, skip))
            return

        if tag in ("h2", "h3"):
            self.heading_ids.append(f"{tag}#{a.get('id')}")
        if tag == "figure":
            self.figure_ids.append(a.get("id"))
        if tag == "svg" and a.get("role") == "img":
            self.count("svg plots")
        if tag == "img":
            self.count("img")
        if "katex-display" in cls.split():
            self.count("display math")
        if "katex" in cls.split():
            self.count("math (all)")
        if tag == "pre":
            self.count("pre (highlighted)" if "shiki" in cls else "pre (plain)")
        if tag == "table":
            self.count("tables")
        if tag == "details" or a.get("data-slot") == "collapsible":
            self.count("code folds")
        if "text-5xl" in cls:
            self.count("post components")

        if tag not in VOID:
            self.stack.append((tag, skip))

    def handle_endtag(self, tag):
        if tag in BLOCK:
            self.text.append(" ")
        if not self.in_article:
            return
        if tag == "article":
            self.in_article = False
            return
        if tag in VOID:
            return
        # Pop to the matching tag (tolerates SVG self-closed elements)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.in_article and self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_data(self, data):
        if self.in_article and not self.skipping():
            self.text.append(data)


def parse(path: Path) -> Article:
    html = path.read_text()
    html = re.sub(r"<script\b.*?</script>", "", html, flags=re.S)
    article = Article()
    article.feed(html)
    return article


def words(article: Article) -> list[str]:
    text = "".join(article.text)
    # Counter starts at 0 in both, but Next renders it client-side
    return text.split()


def compare(slug: str) -> list[str]:
    nxt, ast = parse(NEXT_DIR / f"{slug}.html"), parse(ASTRO_DIR / f"{slug}.html")
    problems = []

    for key in sorted(set(nxt.counts) | set(ast.counts)):
        n, a = nxt.counts.get(key, 0), ast.counts.get(key, 0)
        if n != a:
            problems.append(f"{key}: Next {n}, Astro {a}")
    if nxt.heading_ids != ast.heading_ids:
        problems.append(f"heading ids differ:\n    Next  {nxt.heading_ids}\n    Astro {ast.heading_ids}")
    if nxt.figure_ids != ast.figure_ids:
        problems.append(f"figure ids differ:\n    Next  {nxt.figure_ids}\n    Astro {ast.figure_ids}")

    nw, aw = words(nxt), words(ast)
    if nw != aw:
        matcher = difflib.SequenceMatcher(a=nw, b=aw, autojunk=False)
        for op, i1, i2, j1, j2 in matcher.get_opcodes():
            if op == "equal":
                continue
            context = " ".join(nw[max(0, i1 - 6):i1])
            problems.append(
                f"text {op} after “…{context}”:\n    Next  {' '.join(nw[i1:i2])[:200]!r}\n    Astro {' '.join(aw[j1:j2])[:200]!r}"
            )
    return problems


def main():
    slugs = sys.argv[1:] or sorted(p.stem for p in ASTRO_DIR.glob("*.html"))
    next_slugs = {p.stem for p in NEXT_DIR.glob("*.html")}
    missing = next_slugs - {p.stem for p in ASTRO_DIR.glob("*.html")}
    for slug in sorted(missing):
        print(f"✗ {slug}: in Next, missing from Astro")

    failed = 0
    for slug in slugs:
        problems = compare(slug)
        if problems:
            failed += 1
            print(f"✗ {slug}")
            for problem in problems:
                print(f"  - {problem}")
        else:
            print(f"✓ {slug}")
    print(f"\n{len(slugs) - failed}/{len(slugs)} posts match; {len(missing)} missing")
    sys.exit(1 if failed or missing else 0)


if __name__ == "__main__":
    main()
