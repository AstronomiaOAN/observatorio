"""Smoke tests for the static site with Playwright.

Run (needs `pip install playwright` and `playwright install chromium`):
  python3 tests/site_test.py
It serves the project itself on a free local port, so no separate server is needed.
"""
import functools
import re
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
BASE = ""  # set in main once the server has a port
PAGES = sorted(p.relative_to(ROOT).as_posix() for p in [*ROOT.glob("*.html"), *ROOT.glob("en/*.html")] if p.name != "footer.html")
failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)


def test_pages(browser):
    """Every page: no JS errors, no missing local files, images sized, internal links resolve."""
    for name in PAGES:
        page = browser.new_page()
        errors, missing = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: missing.append(r.url) if r.status >= 400 and r.url.startswith(BASE) else None)
        page.goto(BASE + name, wait_until="networkidle")
        check(not errors, f"{name}: JS errors {errors}")
        check(not missing, f"{name}: missing files {missing}")
        bad = page.eval_on_selector_all("img", "els => els.filter(i => !i.hasAttribute('alt') || !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.getAttribute('src'))")
        check(not bad, f"{name}: images without alt/width/height {bad}")
        find_broken = "els => els.filter(i => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map(i => i.getAttribute('src'))"
        broken = page.eval_on_selector_all("img", find_broken)
        if broken:  # the local test server occasionally resets a connection; confirm with one reload
            page.reload(wait_until="networkidle")
            broken = page.eval_on_selector_all("img", find_broken)
        check(not broken, f"{name}: broken images {broken}")
        check(page.locator("h1").count() == 1, f"{name}: expected one <h1>, found {page.locator('h1').count()}")
        for href in set(page.eval_on_selector_all("a[href]", "els => els.map(a => a.href)")):
            u = urlparse(href)
            if href.startswith(BASE) and u.path.endswith(".html"):
                check((ROOT / u.path.lstrip("/")).exists(), f"{name}: broken link {u.path}")
        page.close()


def test_menu(browser):
    # Narrow: the menu is a native popover with light dismiss and Escape.
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.goto(BASE + "academia.html", wait_until="networkidle")
    toggle, nav = page.locator(".menu-toggle"), page.locator("#navigation")
    expect(toggle).to_be_visible()
    expect(nav).to_be_hidden()
    toggle.click()
    expect(nav).to_be_visible()
    expect(nav.locator('a[aria-current="page"]')).to_have_text(re.compile("Academia"))
    page.keyboard.press("Escape")
    expect(nav).to_be_hidden()
    check(page.evaluate("document.activeElement.classList.contains('menu-toggle')"), "menu: Escape did not return focus to the button")
    toggle.click()
    page.mouse.click(200, 700)
    expect(nav).to_be_hidden()
    page.close()
    # Wide: links inline, no button.
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(BASE + "academia.html", wait_until="networkidle")
    expect(page.locator(".menu-toggle")).to_be_hidden()
    expect(page.locator("#navigation")).to_be_visible()
    check(page.locator("header.is-wide").count() == 1, "menu: header not wide at 1440px")
    page.close()


def test_media_filters(browser):
    page = browser.new_page()
    page.goto(BASE + "medios.html", wait_until="networkidle")
    items = page.locator("[data-media]")
    total = items.count()
    page.click('[data-filter="video"]')
    visible = page.locator("[data-media]:visible").count()
    check(0 < visible < total, f"medios: video filter shows {visible}/{total}")
    expect(page.locator('[data-filter="video"]')).to_have_attribute("aria-pressed", "true")
    page.click('[data-filter="todos"]')
    page.fill("#media-search", "zzzz-no-existe")
    expect(page.locator("#media-count")).to_have_text("0 recursos")
    page.close()


def test_talk_search(browser):
    page = browser.new_page()
    page.goto(BASE + "jueves.html", wait_until="networkidle")
    total = page.locator("[data-talk]").count()
    check(total > 0, "jueves: no talks found")
    page.fill("#talk-search", "zzzz-no-existe")
    expect(page.locator("#talk-empty")).to_be_visible()
    page.fill("#talk-search", "")
    check(page.locator("[data-talk]:visible").count() == total, "jueves: clearing search did not restore talks")
    page.close()


def test_publications(browser):
    page = browser.new_page()
    page.goto(BASE + "publicaciones.html", wait_until="networkidle")
    total = page.locator(".pub").count()
    check(total > 100, f"publicaciones: only {total} records")
    page.click('.pub-filters [data-set-area="solar"]')
    solar = page.locator(".pub:visible").count()
    check(0 < solar < total, f"publicaciones: solar filter shows {solar}/{total}")
    check("area=solar" in page.url, "publicaciones: filter not kept in the URL")
    page.click('.pub-filters [data-set-faculty="portilla"]')
    both = page.locator(".pub:visible").count()
    check(both <= solar, "publicaciones: combined filters did not narrow results")
    page.click(".pub-chip >> nth=0")
    page.click(".pub-chip >> nth=0")
    page.fill("#pub-q", "zzzz-no-existe")
    expect(page.locator("#pub-empty")).to_be_visible()
    page.goto(BASE + "publicaciones.html?faculty=vargas", wait_until="networkidle")
    check(page.locator(".pub:visible").count() == page.locator('.pub[data-faculty~="vargas"]').count(), "publicaciones: URL filter not applied on load")
    page.close()


def test_efemerides(browser):
    page = browser.new_page(accept_downloads=True)
    page.goto(BASE + "efemerides.html?mes=2026-12", wait_until="networkidle")
    expect(page.locator(".eph-title")).to_have_text(re.compile("diciembre de 2026"))
    check(page.locator(".eph-cell").count() == 31, "efemerides: December should have 31 days")
    check(page.locator(".eph-events li").count() > 5, "efemerides: too few events")
    check(page.locator(".eph-planets tbody tr").count() == 5, "efemerides: expected 5 planets")
    page.click(".eph-next")
    expect(page.locator(".eph-title")).to_have_text(re.compile("enero de 2027"))
    check("mes=2027-01" in page.url, "efemerides: month not kept in the URL")
    with page.expect_download() as d:
        page.click(".eph-ics")
    check(d.value.suggested_filename.endswith("2027-01.ics"), f"efemerides: unexpected file {d.value.suggested_filename}")
    page.close()


def test_hero_motion(browser):
    page = browser.new_page()
    page.goto(BASE + "index.html", wait_until="networkidle")
    btn = page.locator(".motion-toggle")
    expect(btn).to_have_attribute("aria-pressed", "false")
    btn.click()
    expect(btn).to_have_attribute("aria-pressed", "true")
    check(page.evaluate("document.body.classList.contains('motion-paused')"), "hero: pause did not add motion-paused")
    page.close()
    ctx = browser.new_context(reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(BASE + "index.html", wait_until="networkidle")
    expect(page.locator(".motion-toggle")).to_have_attribute("aria-pressed", "true")
    ctx.close()


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


if __name__ == "__main__":
    # An explicit directory avoids os.getcwd(), which macOS can refuse inside Documents.
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = f"http://127.0.0.1:{server.server_address[1]}/"
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        for test in [test_pages, test_menu, test_media_filters, test_talk_search, test_publications, test_efemerides, test_hero_motion]:
            try:
                test(browser)
                print(f"ran  {test.__name__}")
            except Exception as e:  # an assertion from expect() stops only that test
                failures.append(f"{test.__name__}: {str(e).splitlines()[0]}")
                print(f"FAIL {test.__name__}")
        browser.close()
    server.shutdown()
    print(f"\n{len(PAGES)} pages checked, {len(failures)} failure(s)")
    for f in failures:
        print(" -", f)
    sys.exit(1 if failures else 0)
