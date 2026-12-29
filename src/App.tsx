import { lazy, Suspense, useEffect, useReducer, useRef, useState } from "react";
import {
  Atom,
  Box,
  ChevronDown,
  CircleHelp,
  Download,
  FileBox,
  Save,
  History,
  FolderOpen,
  GitFork,
  Hand,
  Leaf,
  Mouse,
  RotateCcw,
  Sun,
  X,
} from "lucide-react";
import { Inspector } from "./editor/inspector";
import { edit, FORMAT, MAX_BYTES, parseScene, start } from "./editor/model";
import { Stage, IconButton } from "./scene/stage";
import { ProjectView } from "./project-space/view";
import { KnowledgeView } from "./knowledge-space/view";

const Assets = lazy(() => import("./assets/view").then((module) => ({ default: module.AssetView })));
const SunView = lazy(() =>
  import("./sun-projection/view").then((module) => ({ default: module.SunProjectionView })),
);
const modes = [
  { id: "studio", title: "Không gian", icon: Box },
  { id: "project", title: "Dự án", icon: GitFork },
  { id: "knowledge", title: "Tri thức", icon: Atom },
  { id: "sun", title: "Sun", icon: Sun },
] as const;
const DRAFT_KEY = "haidat.holo.draft.v1";
type Mode = (typeof modes)[number]["id"] | "assets";
function Logo() {
  return (
    <div className="brand">
      <svg
        viewBox="0 0 40 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 2 37 11.5V30.5L20 40 3 30.5V11.5Z M3 11.5 20 21 37 11.5M20 21V40" />
        <path d="m20 10 10 5.7v10.6L20 32l-10-5.7V15.7Z" fill="currentColor" fillOpacity=".23" />
      </svg>
      <h1>
        HOLO <span>3D</span>
        <small>HAI ĐẤT</small>
      </h1>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>("studio");
  const [history, dispatch] = useReducer(edit, undefined, start);
  const [lite, setLite] = useState(() => matchMedia("(max-width: 760px)").matches);
  const [notice, notify] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const ticket = useRef(0);
  const { items, id } = history.current;
  function close() {
    if (menu.current) menu.current.open = false;
  }
  useEffect(() => {
    const outside = (event: Event) => {
      if (!menu.current?.contains(event.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (
        mode !== "studio" ||
        help.current?.open ||
        (e.target as HTMLElement)?.matches("input, select, textarea")
      )
        return;
      if (e.ctrlKey || e.metaKey) {
        if (["z", "y"].includes(e.key.toLowerCase())) {
          e.preventDefault();
          dispatch({ type: e.shiftKey || e.key.toLowerCase() === "y" ? "redo" : "undo" });
        }
      }
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", key);
    };
  }, [mode]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => notify(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function readScene(f: File) {
    const current = ++ticket.current;
    try {
      if (f.size > MAX_BYTES) throw new Error("Tệp vượt quá 64 KiB.");
      const parsed = parseScene(new TextDecoder("utf-8", { fatal: true }).decode(await f.arrayBuffer()));
      if (current === ticket.current) {
        dispatch({ type: "load", items: parsed });
        notify("Đã mở cảnh · " + parsed.length + " vật thể.");
      }
    } catch (err) {
      if (current === ticket.current)
        notify(
          err instanceof SyntaxError || err instanceof TypeError
            ? "Tệp JSON không hợp lệ. Cảnh hiện tại được giữ nguyên."
            : (err as Error).message,
        );
    }
  }
  function draft(action: "save" | "open") {
    close();
    ++ticket.current;
    try {
      if (action === "save") {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ format: FORMAT, entities: items }));
        notify("Đã lưu bản nháp trên trình duyệt này.");
        return;
      }
      const json = localStorage.getItem(DRAFT_KEY);
      if (!json) {
        notify("Chưa có bản nháp trên trình duyệt này.");
        return;
      }
      const saved = parseScene(json);
      dispatch({ type: "load", items: saved });
      notify("Đã mở bản nháp · " + saved.length + " vật thể.");
    } catch {
      notify(action === "save"
        ? "Không thể lưu trên trình duyệt. Hãy tải cảnh JSON."
        : "Không thể mở bản nháp. Cảnh hiện tại được giữ nguyên.");
    }
  }

  function save() {
    close();
    const blob = new Blob([JSON.stringify({ format: FORMAT, entities: items }, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "HOLO-3D.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  return (
    <main className="app-shell">
      <header className="topbar">
        <Logo />
        <nav className="mode-switch" aria-label="Không gian hiển thị">
          {modes.map(({ id: key, title, icon: Glyph }) => (
            <button
              key={key}
              aria-pressed={mode === key}
              aria-label={
                key === "studio"
                  ? "Không gian · Spatial Core"
                  : key === "sun"
                    ? "Sun · Phong cảnh"
                    : title
              }
              onClick={() => {
                ++ticket.current;
                setMode(key);
                notify("");
              }}
            >
              <Glyph />
              {title}
            </button>
          ))}
        </nav>
        <div className="actions row">
          {mode === "studio" && (
            <>
              <details ref={menu} className="menu">
                <summary>
                  <FileBox />
                  Tệp
                  <ChevronDown />
                </summary>
                <div>
                  <button
                    onClick={() => {
                      close();
                      file.current?.click();
                    }}
                  >
                    <FolderOpen />
                    Mở cảnh JSON
                  </button>
                  <button
                    onClick={() => {
                      close();
                      setMode("assets");
                    }}
                  >
                    <FileBox />
                    Mô hình và âm thanh
                  </button>
                  <button onClick={() => draft("save")}>
                    <Save />
                    Lưu bản nháp
                  </button>
                  <button onClick={() => draft("open")}>
                    <History />
                    Mở bản nháp
                  </button>
                  <button onClick={save}>
                    <Download />
                    Tải cảnh JSON
                  </button>
                  <button
                    onClick={() => {
                      close();
                      ++ticket.current;
                      dispatch({ type: "restore" });
                    }}
                  >
                    <RotateCcw />
                    Khôi phục cảnh mẫu
                  </button>
                </div>
              </details>
              <input
                hidden
                type="file"
                ref={file}
                accept=".json,application/json"
                aria-label="Tệp cảnh HOLO"
                onChange={(e) => {
                  const f = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (f) void readScene(f);
                }}
              />
            </>
          )}
          <IconButton
            title="Tiết kiệm đồ họa"
            active={lite}
            onClick={() => {
              setLite(!lite);
              notify(lite ? "Đồ họa tiêu chuẩn" : "Đồ họa tiết kiệm");
            }}
          >
            <Leaf />
          </IconButton>
          <IconButton title="Hướng dẫn" onClick={() => help.current?.showModal()}>
            <CircleHelp />
          </IconButton>
        </div>
      </header>
      <Suspense fallback={<p>Đang mở không gian…</p>}>
        {mode === "studio" && (
          <Stage
            type="studio"
            title="Xưởng 3D"
            caption={items.length + " vật thể"}
            nodes={items}
            edges={[
              ["core", "project"],
              ["core", "knowledge"],
            ]}
            selected={id}
            onSelect={(id) => dispatch({ type: "select", id })}
            lite={lite}
          >
            <Inspector history={history} dispatch={dispatch} open={setMode} />
          </Stage>
        )}
        {mode === "assets" && <Assets lite={lite} back={() => setMode("studio")} />}
        {mode === "project" && <ProjectView lite={lite} />}
        {mode === "knowledge" && <KnowledgeView lite={lite} />}
        {mode === "sun" && <SunView />}
      </Suspense>
      {notice && (
        <p className="toast" role="status">
          {notice}
        </p>
      )}
      <footer>
        <span>
          <Mouse />
          Kéo để xoay
        </span>
        <span>Cuộn để thu phóng</span>
        <span>Chuột phải để di chuyển</span>
        <span className="mobile">
          <Hand />
          Kéo để xoay · Chụm hai ngón để thu phóng
        </span>
        <span className="version">{mode === "sun" ? "Bản chiếu chỉ đọc" : "HOLO 3D  ·  v0.2"}</span>
      </footer>
      <dialog ref={help} aria-label="Hướng dẫn sử dụng">
        <div className="row">
          <h2>Hướng dẫn</h2>
          <span className="grow" />
          <IconButton title="Đóng" onClick={() => help.current?.close()}>
            <X />
          </IconButton>
        </div>
        <p>
          <b>Khám phá.</b> Chạm vật thể hoặc chọn tên trong danh sách. Kéo để xoay, cuộn hoặc chụm hai
          ngón để thu phóng. Kéo bằng hai ngón để dịch góc nhìn.
        </p>
        <p>
          <b>Xưởng 3D.</b> Nhập tọa độ, góc theo độ hoặc tỉ lệ theo từng trục. Dùng Ctrl/⌘ + Z để hoàn
          tác và Ctrl/⌘ + Shift + Z để làm lại. Dùng Tệp để lưu cảnh trước khi đóng trang hoặc xem riêng
          mô hình GLB và thử âm thanh.
        </p>
        <p>
          <b>Dự án.</b> Chọn thư mục rồi nhấn Vào thư mục. Tải kho liên hệ trực tiếp với GitHub để đọc
          kho công khai. Chế độ Tri thức có thể tra ký hiệu SI và so sánh hành tinh ngoại tuyến.
        </p>
        <p>
          <b>Hiệu năng.</b> Nút lá giảm độ phân giải và số hạt. Dùng phím Tab để tới các nút điều khiển.
          Esc đóng bảng hoặc thu nhỏ cảnh.
        </p>
      </dialog>
    </main>
  );
}
