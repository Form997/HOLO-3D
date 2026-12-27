"""Browser check against the production HOLO bundle with synthetic snapshots."""
import json
from pathlib import Path
import socket
import shutil
import subprocess
import time
from urllib.error import URLError
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = dict(format="sun-projection/0.1", source="synthetic_environment", entity="Sun",
               tick=17, stopped=False, resting=False, reserve=44, hydration=67, warmth=50,
               task_phase="completed", trace_sha256="a" * 64)


def put_file(page, data):
    page.locator('input[type="file"]').set_input_files({
        "name": "projection.json", "mimeType": "application/json",
        "buffer": json.dumps(data).encode("utf-8"),
    })


def main():
    with socket.socket() as port:
        port.bind(("127.0.0.1", 0))
        number = port.getsockname()[1]
    base = f"http://127.0.0.1:{number}"
    server = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", "preview",
                               "--host", "127.0.0.1", "--port", str(number), "--strictPort"],
                              cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)
    try:
        for _ in range(60):
            try:
                with urlopen(base, timeout=1) as result:
                    if result.status == 200:
                        break
            except (URLError, TimeoutError):
                time.sleep(.15)
        else:
            raise TimeoutError("HOLO production preview unavailable")
        with sync_playwright() as pw:
            launch = {"headless": True}
            if chrome := shutil.which("google-chrome"):
                launch["executable_path"] = chrome
            browser = pw.chromium.launch(**launch,
                args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            page = browser.new_page(viewport={"width": 1280, "height": 900})
            errors, outbound = [], []
            page.on("pageerror", lambda e: errors.append(e.stack or str(e)))
            page.on("request", lambda r: outbound.append(r.url) if not r.url.startswith(base) else None)
            page.goto(base)
            expect(page.get_by_role("navigation", name="Không gian hiển thị").get_by_role("button", name="Spatial Core")).to_have_attribute("aria-pressed", "true")
            expect(page.locator(".workspace canvas")).to_be_visible()
            page.get_by_role("button", name="Sun · Phong cảnh").focus()
            page.keyboard.press("Enter")
            expect(page.locator(".projection-canvas canvas")).to_be_visible()
            expect(page.get_by_role("status")).to_contain_text("Chưa có bản chiếu")
            expect(page.locator(".projection-inspector button")).to_be_disabled()
            put_file(page, FIXTURE)
            expect(page.get_by_role("status")).to_contain_text("Đã nhập")
            expect(page.get_by_test_id("projection-status")).to_have_text("Đang hoạt động · Tick 17")
            expect(page.locator(".projection-facts")).to_contain_text("44 / 100")
            expect(page.locator(".projection-facts")).to_contain_text("Đã hoàn thành")
            expect(page.locator(".projection-hash")).to_contain_text("a" * 64)
            screen = page.locator(".projection-canvas canvas").element_handle()
            for name in ("Nhìn sông", "Toàn cảnh", "Nhìn bệ chiếu"):
                page.get_by_role("button", name=name).click()
            assert screen.evaluate("el => el.isConnected"), "Sun should reuse the same WebGL canvas"
            expect(page.locator(".projection-canvas canvas")).to_be_visible()
            expect(page.get_by_role("button", name="Nhìn bệ chiếu")).to_have_attribute("aria-pressed", "true")
            put_file(page, {**FIXTURE, "tick": 18, "resting": True, "warmth": None, "task_phase": "waiting"})
            expect(page.get_by_test_id("projection-status")).to_have_text("Đang nghỉ · Tick 18")
            expect(page.locator(".projection-facts")).to_contain_text("Chưa biết")
            expect(page.locator(".projection-facts")).to_contain_text("Chờ điều kiện hoặc quan sát")
            put_file(page, {**FIXTURE, "command": "stop"})
            expect(page.get_by_role("status")).to_contain_text("Không nhập được")
            expect(page.get_by_test_id("projection-status")).to_have_text("Đang nghỉ · Tick 18")
            put_file(page, {**FIXTURE, "tick": 19, "stopped": True, "task_phase": "stopped"})
            expect(page.get_by_test_id("projection-status")).to_have_text("Đã dừng · Tick 19")
            for width in (320, 375, 768, 1280):
                page.set_viewport_size({"width": width, "height": 900})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
                expect(page.get_by_test_id("projection-status")).to_be_visible()
            page.get_by_role("button", name="Bỏ bản chiếu khỏi giao diện").click()
            expect(page.get_by_test_id("projection-status")).to_have_count(0)
            expect(page.get_by_role("status")).to_contain_text("Không thay đổi Sun")
            page.get_by_role("navigation", name="Không gian hiển thị").get_by_role("button", name="Spatial Core").click()
            expect(page.locator(".workspace canvas")).to_be_visible()
            assert not outbound, outbound
            assert not errors, errors
            browser.close()
            # GPU-less environments should still expose the text data.
            browser = pw.chromium.launch(**launch, args=["--disable-webgl"])
            page = browser.new_page()
            page.goto(base)
            expect(page.locator(".fallback")).to_be_visible()
            page.get_by_role("button", name="Y−", exact=True).click()
            expect(page.get_by_label("Di chuyển Y")).to_have_value("-0.25")
            page.get_by_role("button", name="Sun · Phong cảnh").click()
            expect(page.locator(".projection-fallback")).to_be_visible()
            put_file(page, FIXTURE)
            expect(page.get_by_test_id("projection-status")).to_have_text("Đang hoạt động · Tick 17")
            browser.close()
        print("HOLO browser: import/clear, waiting/stop/invalid, keyboard, 320-1280px, offline requests and WebGL fallback passed.")
    finally:
        server.terminate()
        server.wait(timeout=10)


if __name__ == "__main__":
    main()
