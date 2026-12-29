"""Exercise the production workspace without any external service or user files."""
from pathlib import Path
import json
import struct
import sys
import io
import wave

from playwright.sync_api import expect, sync_playwright


def triangle():
    model = dict(asset=dict(version="2.0"), scenes=[dict(nodes=[0])],
                 nodes=[dict(mesh=0)], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0))])],
                 accessors=[dict(bufferView=0, componentType=5126, count=3, type="VEC3",
                                 min=[0, 0, 0], max=[1, 1, 0])],
                 bufferViews=[dict(buffer=0, byteLength=36)], buffers=[dict(byteLength=36)])
    text = json.dumps(model).encode()
    text += b" " * (-len(text) % 4)
    return (struct.pack("<4sIII4s", b"glTF", 2, 64 + len(text), len(text), b"JSON") +
            text + struct.pack("<I4s9f", 36, b"BIN\0", 0, 0, 0, 1, 0, 0, 0, 1, 0))


def check_workspaces(page):
    page.set_default_timeout(12000)
    nav = page.locator("nav")

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def upload(name, data, kind, filename):
        page.get_by_label(name, exact=True).set_input_files(
            dict(name=filename, mimeType=kind, buffer=data))

    def fit():
        page.evaluate("document.fonts.ready.then(() => true)")
        page.wait_for_function("document.documentElement.scrollWidth <= innerWidth", timeout=2000)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.viewport_size

    canvas = page.locator(".workspace canvas")
    expect(canvas).to_be_visible()
    expect(page.locator(".labels button").first).to_be_visible()
    # Actual 3D picking, independent of the sidebar buttons.
    box = canvas.bounding_box()
    canvas.click(position=dict(x=box["width"] * .18, y=box["height"] * .58))
    expect(page.locator(".object-row[aria-pressed=true]")).to_have_text("Dự án")
    page.locator(".object-row").first.click()
    click("Y−")
    expect(page.get_by_label("Di chuyển Y")).to_have_value("-0.25")
    click("Xoay")
    click("Z+")
    expect(page.get_by_label("Xoay Z")).to_have_value("15")
    click("Tỉ lệ")
    click("X+")
    expect(page.get_by_label("Tỉ lệ X")).to_have_value("1.1")
    click("Nhân bản")
    expect(page.locator(".object-row")).to_have_count(4)
    page.keyboard.press("Control+z")
    expect(page.locator(".object-row")).to_have_count(3)
    click("Làm lại")
    expect(page.locator(".object-row")).to_have_count(4)
    click("Xóa vật thể")
    click("Tự xoay")
    click("Đặt lại góc nhìn")
    click("Toàn màn hình")
    expect(page.locator(".expanded")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator(".expanded")).to_have_count(0)

    page.locator("summary").click()
    click("Lưu bản nháp")
    expect(page.locator(".toast")).to_contain_text("Đã lưu bản nháp")
    click("Nhân bản")
    page.locator("summary").click()
    click("Mở bản nháp")
    expect(page.locator(".object-row")).to_have_count(3)
    page.keyboard.press("Control+z")
    expect(page.locator(".object-row")).to_have_count(4)
    click("Làm lại")
    page.evaluate("""() => {
      localStorage.setItem('haidat.holo.draft.v1', '{}');
      window.previousSet = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw Error('quota'); };
    }""")
    page.locator("summary").click()
    click("Lưu bản nháp")
    expect(page.locator(".toast")).to_contain_text("Không thể lưu")
    page.evaluate("() => { Storage.prototype.setItem = window.previousSet; }")
    page.locator("summary").click()
    click("Mở bản nháp")
    expect(page.locator(".toast")).to_contain_text("Cảnh hiện tại được giữ nguyên")
    expect(page.locator(".object-row")).to_have_count(3)
    page.evaluate("localStorage.removeItem('haidat.holo.draft.v1')")
    page.locator("summary").click()
    with page.expect_download() as download:
        click("Tải cảnh JSON")
    data = Path(download.value.path()).read_bytes()
    assert json.loads(data)["entities"][0]["transform"]["position"][1] == -.25
    upload("Tệp cảnh HOLO", b"{}", "application/json", "bad.json")
    expect(page.locator(".toast")).to_contain_text("holo-scene")
    expect(page.locator(".object-row")).to_have_count(3)
    upload("Tệp cảnh HOLO", data, "application/json", "good.json")
    expect(page.locator(".toast")).to_contain_text("Đã mở cảnh")
    for width in (320, 390, 768, 1024, 1280):
        page.set_viewport_size(dict(width=width, height=900))
        fit()
    nav.get_by_text("Dự án").click()
    page.locator(".rows button").filter(has_text="src").first.click()
    click("Vào thư mục")
    page.get_by_label("Tìm trong dự án").fill("registry")
    expect(page.locator(".rows")).to_contain_text("scene-registry.ts")
    repo = page.get_by_label("Kho GitHub")
    width_before = repo.bounding_box()["width"]
    page.get_by_role("button", name="Tải kho", exact=True).hover()
    assert repo.bounding_box()["width"] == width_before
    repo.fill("https://example.org/repo")
    click("Tải kho")
    expect(page.get_by_role("alert")).to_be_visible()
    expect(page.locator(".rows")).to_contain_text("scene-registry.ts")
    page.set_viewport_size(dict(width=320, height=800))
    fit()
    nav.get_by_text("Tri thức").click()
    click("Hành tinh nào lớn nhất?")
    expect(page.locator(".detail h3")).to_have_text("Sao Mộc")
    assert page.locator(".bars i").nth(4).bounding_box()["width"] > 20
    click("Đơn vị SI")
    click("Đơn vị đo lực là gì?")
    expect(page.locator(".formula")).to_have_text("kg · m / s²")
    page.get_by_label("Chọn đại lượng").select_option("J")
    expect(page.locator(".formula")).to_have_text("N · m")
    fit()

    nav.get_by_text("Không gian").click()
    page.locator("summary").click()
    click("Mô hình và âm thanh")
    upload("Chọn mô hình GLB", triangle(), "model/gltf-binary", "shape.glb")
    expect(page.get_by_role("status")).to_contain_text("Đã nhập mô hình")
    upload("Chọn mô hình GLB", b"invalid", "model/gltf-binary", "bad.glb")
    expect(page.get_by_role("status")).to_contain_text("Không nhập được")
    expect(page.locator(".inspector")).to_contain_text("shape.glb")
    fit()
    sample = io.BytesIO()
    with wave.open(sample, "wb") as writer:
        writer.setparams((1, 2, 8000, 8000, "NONE", ""))
        writer.writeframes(bytes(16000))
    upload("Chọn âm thanh", sample.getvalue(), "audio/wav", "silence.wav")
    page.locator("audio").evaluate("(a)=>a.play()")
    page.get_by_role("slider").press("ArrowRight")
    expect(page.locator(".inspector")).to_contain_text("Phải")
    click("Bỏ âm thanh")
    click("Bỏ mô hình")
    click("Về xưởng 3D")
    click("Di chuyển")
    expect(page.get_by_label("Di chuyển Y")).to_have_value("-0.25")
    print("Browser checks passed for 3D selection, editor, JSON, GitHub tree, knowledge, GLB and audio.")


if __name__ == "__main__":
    import shutil
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=shutil.which("google-chrome"),
            args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport=dict(width=1280, height=900))
        errors, external = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: external.append(r.url) if r.url.startswith("http") else None)
        page.goto(Path(sys.argv[1]).resolve().as_uri())
        try:
            check_workspaces(page)
            page.locator("nav").get_by_text("Sun").click()
            expect(page.locator(".projection-canvas canvas")).to_be_visible()
            assert not errors, errors
            assert not external, external
        finally:
            print(errors, external)
            browser.close()
