"""
Compares the whole Next build (.next/) with the Astro build (dist/).
Migration tool: delete at cutover. Posts are compared in detail by
compare-posts.py; this script covers everything else.

Usage: pnpm build && pnpm astro:build && python3 scripts/compare-pages.py

1. Routes: every route Next prerendered exists in dist/, at the path it is
   expected to have (OG images move to .png paths, the 404 page to 404.html).
2. Text: every page except posts shows the same text outside the navbar.
3. Blog index: /blog and /blog/page/N list every post, newest first (the
   order of Next's feed), five per page. Next renders /blog on request, so
   there is no Next HTML to compare with.
4. Links: every internal href and src in dist/ points at a file in dist/.
5. Generated files: feed, sitemap and search index are byte-identical.
   (OG images were compared pixel by pixel once; satori's newer version
   spaces glyphs slightly differently, so they are not byte-identical.)
"""

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEXT = ROOT / ".next/server/app"
DIST = ROOT / "dist"
POSTS_PER_PAGE = 5

# Text from neighbouring inline elements joins as the HTML has it, so a missing
# or extra space next to a link shows up. Block elements are separated by a
# space, since the builds differ in whitespace between blocks.
BLOCK = {"address", "article", "aside", "blockquote", "br", "dd", "details", "div", "dl", "dt",
         "figcaption", "figure", "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr",
         "li", "main", "nav", "ol", "p", "pre", "section", "summary", "table", "tbody", "td",
         "tfoot", "th", "thead", "tr", "ul"}

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


def expected_path(route: str) -> str | None:
    """Where a route Next prerendered should be in dist/, or None to skip."""
    if route == "_global-error.html":
        return None
    if route == "_not-found.html":
        return "404.html"
    if route.endswith("opengraph-image.body"):
        return route.removesuffix(".body") + ".png"
    return route.removesuffix(".body")


def next_routes() -> list[str]:
    files = [*NEXT.rglob("*.html"), *NEXT.rglob("*.body")]
    return sorted(str(f.relative_to(NEXT)) for f in files)


class BodyText(HTMLParser):
    """Visible text of <body>, without the navbar (the first <header>)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, bool]] = []
        self.text: list[str] = []
        self.in_body = False
        self.seen_header = False

    def skipping(self):
        return any(skip for _, skip in self.stack)

    def handle_starttag(self, tag, attrs):
        if tag in BLOCK:
            self.text.append(" ")
        if tag == "body":
            self.in_body = True
            return
        if not self.in_body or tag in VOID:
            return
        skip = tag in ("script", "style", "template", "noscript")
        if tag == "header" and not self.seen_header:
            self.seen_header = True
            skip = True
        if dict(attrs).get("hidden") is not None:
            skip = True
        self.stack.append((tag, skip))

    def handle_endtag(self, tag):
        if tag in BLOCK:
            self.text.append(" ")
        if tag in VOID:
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_data(self, data):
        if self.in_body and not self.skipping():
            self.text.append(data)


def words(path: Path) -> list[str]:
    html = re.sub(r"<script\b.*?</script>", "", path.read_text(), flags=re.S)
    parser = BodyText()
    parser.feed(html)
    return "".join(parser.text).split()


def text_differences(route: str) -> list[str]:
    import difflib

    nw, aw = words(NEXT / route), words(DIST / route)
    if nw == aw:
        return []
    problems = []
    matcher = difflib.SequenceMatcher(a=nw, b=aw, autojunk=False)
    for op, i1, i2, j1, j2 in matcher.get_opcodes():
        if op != "equal":
            context = " ".join(nw[max(0, i1 - 6):i1])
            problems.append(
                f"text {op} after “…{context}”:\n"
                f"      Next  {' '.join(nw[i1:i2])[:160]!r}\n"
                f"      Astro {' '.join(aw[j1:j2])[:160]!r}"
            )
    return problems


def blog_index_problems() -> list[str]:
    feed = (NEXT / "feed.xml.body").read_text()
    expected = re.findall(r"<link>https://(?:www\.)?willemsleegers\.com(/blog/[^<]+)</link>", feed)

    pages = [DIST / "blog.html", *sorted((DIST / "blog/page").glob("*.html"), key=lambda p: int(p.stem))]
    listed, problems = [], []
    for number, page in enumerate(pages, start=1):
        links = re.findall(r'<h2 class="text-2xl font-bold">\s*<a href="(/blog/[^"]+)"', page.read_text())
        listed += links
        last = number == len(pages)
        if len(links) != POSTS_PER_PAGE and not (last and 0 < len(links) <= POSTS_PER_PAGE):
            problems.append(f"page {number} lists {len(links)} posts")
    if listed != expected:
        problems.append(f"order differs from the feed:\n      feed  {expected}\n      blog  {listed}")
    if len(pages) != -(-len(expected) // POSTS_PER_PAGE):
        problems.append(f"{len(pages)} pages for {len(expected)} posts")
    return problems


def broken_links() -> dict[str, set[str]]:
    broken: dict[str, set[str]] = {}
    for page in DIST.rglob("*.html"):
        for href in re.findall(r'(?:href|src)="(/[^"#?]*)', page.read_text()):
            path = href.strip("/") or "index"
            if not any((DIST / candidate).exists() for candidate in (path, f"{path}.html", f"{path}/index.html")):
                broken.setdefault(href, set()).add(str(page.relative_to(DIST)))
    return broken


def main():
    failed = False

    print("Routes")
    for route in next_routes():
        target = expected_path(route)
        if target is None or re.match(r"blog/[^/]+\.html$", route):
            continue  # posts: compare-posts.py
        exists = (DIST / target).exists()
        failed |= not exists
        print(f"  {'✓' if exists else '✗'} {route} → {target}")

    print("\nText")
    for route in next_routes():
        if not route.endswith(".html") or route.startswith(("_", "blog/")):
            continue
        if not (DIST / route).exists():
            continue
        problems = text_differences(route)
        failed |= bool(problems)
        print(f"  {'✗' if problems else '✓'} {route}")
        for problem in problems:
            print(f"    - {problem}")

    print("\nBlog index")
    problems = blog_index_problems()
    failed |= bool(problems)
    print(f"  {'✗' if problems else '✓'} /blog and /blog/page/N")
    for problem in problems:
        print(f"    - {problem}")

    print("\nLinks")
    broken = broken_links()
    failed |= bool(broken)
    print(f"  {'✗' if broken else '✓'} internal links")
    for href, pages in sorted(broken.items()):
        print(f"    - {href} (on {len(pages)} pages, e.g. {sorted(pages)[0]})")

    print("\nGenerated files")
    for name in ("feed.xml", "sitemap.xml", "search-index.json"):
        same = (DIST / name).exists() and (NEXT / f"{name}.body").read_bytes() == (DIST / name).read_bytes()
        failed |= not same
        print(f"  {'✓' if same else '✗'} {name}")

    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
