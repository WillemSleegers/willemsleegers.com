"""
Checks a deployment against the routes the Next build serves. Migration
tool: run against the preview before merging, and against production after.

Usage: python3 scripts/check-deploy.py https://<deployment-url>
       (needs a Next build in .next/ for the list of routes)

If the deployment is behind Vercel's deployment protection, set
VERCEL_BYPASS to a protection bypass secret.

1. Every page and file Next prerendered answers 200 with the right type.
2. Old URLs redirect: /blog?page=N, the OG image paths without .png,
   .html endings and trailing slashes.
3. Unknown URLs answer 404 with the site's 404 page.
"""

import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEXT = ROOT / ".next/server/app"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


opener = urllib.request.build_opener(NoRedirect)


def get(base: str, path: str):
    """Status, headers and body of one request, without following redirects."""
    request = urllib.request.Request(base + path, headers={"User-Agent": "check-deploy"})
    if os.environ.get("VERCEL_BYPASS"):
        request.add_header("x-vercel-protection-bypass", os.environ["VERCEL_BYPASS"])
    try:
        with opener.open(request, timeout=30) as response:
            return response.status, response.headers, response.read()
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read()


def routes() -> list[tuple[str, str]]:
    """(path, expected content type) for everything Next prerendered."""
    out = []
    for file in sorted(NEXT.rglob("*")):
        rel = str(file.relative_to(NEXT))
        if rel.startswith("_") or not file.is_file():
            continue
        if rel.endswith(".html"):
            path = "/" + rel.removesuffix(".html")
            out.append(("/" if path == "/index" else path, "text/html"))
        elif rel.endswith("opengraph-image.body"):
            out.append(("/" + rel.removesuffix(".body") + ".png", "image/png"))
        elif rel.endswith(".body"):
            path = "/" + rel.removesuffix(".body")
            kind = {"feed.xml": "application/rss+xml", "sitemap.xml": "xml", "search-index.json": "application/json"}
            out.append((path, kind[path.lstrip("/")]))
    # Rendered on request by Next, so not in .next/
    out.append(("/blog", "text/html"))
    return out


def main():
    base = sys.argv[1].rstrip("/")
    problems = []

    status, headers, body = get(base, "/")
    if status in (401, 403) or "/sso-api" in headers.get("location", ""):
        sys.exit(f"{base} is behind deployment protection ({status}). Set VERCEL_BYPASS.")

    checked = 0
    for path, kind in routes():
        status, headers, _ = get(base, path)
        checked += 1
        content_type = headers.get("content-type", "")
        if status != 200 or kind not in content_type:
            problems.append(f"{path}: {status} {content_type} (expected 200 {kind})")
    print(f"Routes: {checked} checked")

    first_post = next(p for p, k in routes() if p.startswith("/blog/") and k == "text/html")
    redirects = [
        ("/blog?page=2", "/blog/page/2"),
        ("/blog?page=5", "/blog/page/5"),
        ("/opengraph-image", "/opengraph-image.png"),
        (f"{first_post}/opengraph-image", f"{first_post}/opengraph-image.png"),
        ("/about.html", "/about"),
        ("/about/", "/about"),
        (f"{first_post}/", first_post),
    ]
    for source, target in redirects:
        status, headers, _ = get(base, source)
        location = re.sub(r"^https?://[^/]+", "", headers.get("location", ""))
        if status not in (301, 308) or location.split("?")[0] != target:
            problems.append(f"{source}: {status} → {location or '-'} (expected redirect to {target})")
        elif "?" in location:
            print(f"  note: {source} redirects to {location} (query string kept)")
    print(f"Redirects: {len(redirects)} checked")

    status, _, _ = get(base, "/blog?page=1")
    if status != 200:
        problems.append(f"/blog?page=1: {status} (expected 200, the first page)")

    for path in ("/blog/no-such-post", "/no-such-page", "/tags/no-such-tag"):
        status, _, body = get(base, path)
        if status != 404 or b"This page could not be found" not in body:
            problems.append(f"{path}: {status} (expected the 404 page)")
    print("Not found: 3 checked")

    for problem in problems:
        print(f"  ✗ {problem}")
    print("All good" if not problems else f"{len(problems)} problems")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
