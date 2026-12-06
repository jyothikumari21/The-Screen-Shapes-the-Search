"""Check whether GitHub Pages is serving the latest website files.

Run after deployment in the GitHub Actions runner. A failed check is reported
as a workflow warning rather than retroactively invalidating deployment.
"""
from os import getenv
from time import sleep
from urllib.request import Request, urlopen

BASE = "https://jyothikumari21.github.io/The-Screen-Shapes-the-Search/"
VERSION = "2026-12-06-maya-clicks"


def read(url):
    request = Request(url, headers={"User-Agent": "Portfolio-site-check/1.0", "Cache-Control": "no-cache"})
    with urlopen(request, timeout=15) as response:
        return response.read().decode("utf-8")


def main():
    sha = getenv("GITHUB_SHA", "current")
    html_url = BASE + "?verify=" + sha
    js_url = BASE + "site.js?v=" + VERSION + "&verify=" + sha
    for attempt in range(1, 7):
        try:
            html = read(html_url)
            javascript = read(js_url)
            html_ok = all(fragment in html for fragment in (
                'data-site-version="' + VERSION + '"',
                'Open interactive comparison',
                'id="maya-trail"',
            ))
            js_ok = "element('button','trail-item')" in javascript
            print(f"Attempt {attempt}: HTML latest={html_ok}, JS current={js_ok}.")
            if html_ok and js_ok:
                print("Success: public GitHub Pages is serving the updated page and clickable-card script.")
                print("Website:", BASE)
                return
        except Exception as error:
            print(f"Attempt {attempt}: failed to retrieve site: {error}")
        if attempt < 6:
            sleep(5)
    raise SystemExit("The public URL is not serving the expected current version; inspect cache or Pages settings.")


if __name__ == "__main__":
    main()
