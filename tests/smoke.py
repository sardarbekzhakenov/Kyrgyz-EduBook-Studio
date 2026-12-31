"""Run from the repository root with Python 3.10+, Playwright and Chromium."""
import io
import shutil
import wave
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto((root / "index.html").as_uri())
    assert page.locator(".sheet").count() == 3
    assert page.locator(".resource svg").count() == 1
    assert page.locator(".resource audio").count() == 1
    page.locator("#tabs button").nth(2).click()
    page.fill("#field-keys", "HIDDEN KEY")
    page.select_option("#edition", index=2)
    assert "HIDDEN KEY" in page.inner_text("#paper")
    page.select_option("#edition", index=0)
    with page.expect_download() as event:
        page.click("#html")
    html = event.value.path().read_text()
    assert "HIDDEN KEY" not in html and "data:audio/mpeg" in html
    with page.expect_download() as event:
        page.click("#course")
    course = event.value.path()
    page.goto((root / "umk/index.html").as_uri())
    page.set_input_files("#file", course)
    page.wait_for_selector("#paper >> text=HIDDEN KEY")
    page.goto((root / "songs.html").as_uri())
    page.wait_for_selector("#lines .active")
    assert page.locator("#lines button").count() == 5
    page.click("#play")
    page.wait_for_function("document.querySelector('#seek').value > .1")
    page.click("#play")
    page.locator("#lines button").nth(2).click()
    page.wait_for_function("document.querySelector('#now').textContent === '00:08'")
    page.fill("#editor", "[00:03]A\n[00:02]B")
    page.click("#apply")
    assert "Строка 2" in page.inner_text("#notice")
    page.click("#demo")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setparams((1, 2, 8000, 0, "NONE", ""))
        w.writeframes(bytes(32000))
    page.set_input_files("#audioFile", {"name": "test.wav", "mimeType": "audio/wav", "buffer": buf.getvalue()})
    page.wait_for_function("document.querySelector('#end').textContent === '00:02'")
    page.fill("#editor", "One | Один\nTwo | Два")
    page.click("#apply")
    page.click("#loop")
    page.click("#play")
    page.wait_for_timeout(1250)
    assert page.locator("#lines .active").inner_text().endswith("One")
    page.click("#play")
    with page.expect_download() as event:
        page.click("#save")
    assert "[00:01.00]Two | Два" in event.value.path().read_text()
    page.set_input_files("#lrc", event.value.path())
    page.wait_for_function("document.querySelector('#editor').value.startsWith('[00:00')")
    page.click("nav a[href*=umk]")
    assert page.locator("tr").count() == 3
    page.click("#add")
    page.fill("#topic", "Тема <b>пример</b>")
    page.fill("#hours", "3")
    page.fill("#keys", "SECRET")
    page.click("#up")
    page.reload()
    assert "Часов: 5" in page.inner_text("#paper")
    assert "SECRET" in page.inner_text("#paper")
    assert page.locator("#paper b").count() == 0
    with page.expect_download() as event:
        page.click("#save")
    backup = event.value.path()
    page.click("#fresh")
    assert page.locator("tr").count() == 2
    page.set_input_files("#file", backup)
    page.wait_for_selector("#paper >> text=SECRET")
    page.select_option("#view", index=1)
    assert "SECRET" not in page.inner_text("#paper")
    assert len(page.pdf(prefer_css_page_size=True)) > 1000
    with page.expect_download() as event:
        page.click("#export")
    assert "SECRET" not in event.value.path().read_text()
    for app in ["index.html", "songs.html", "umk/index.html"]:
        page.set_viewport_size({"width": 375, "height": 812})
        page.goto((root / app).as_uri())
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), app
    assert not errors, errors
    browser.close()
    print("Studio and UMK smoke checks passed")
