import { useCallback, useEffect, useRef, useState, lazy, Suspense, type ReactNode } from "react";
import {
  Axis3D,
  Box,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  Glasses,
  Grid3X3,
  Maximize2,
  Minimize2,
  Minus,
  Orbit,
  Plus,
  RotateCcw,
  Tags,
} from "lucide-react";
import { RenderBoundary } from "../spatial-core/render-boundary";
import type { SceneSpec, CameraCommand } from "./types";

let supported: boolean | undefined;
const World = lazy(() => import("./world"));
function hasWebGL() {
  if (supported !== undefined) return supported;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return (supported = Boolean(gl));
  } catch {
    return false;
  }
}
export function IconButton({
  title,
  children,
  onClick,
  active,
  disabled,
}: {
  title: string;
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className="icon"
      type="button"
      aria-label={title}
      title={title}
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Stage({
  title,
  caption,
  lite,
  children,
  ...spec
}: SceneSpec & {
  title: string;
  caption: string;
  lite: boolean;
  children?: ReactNode;
}) {
  const overlay = useRef<HTMLDivElement>(null);
  const controls = useRef<((cmd: CameraCommand) => void) | null>(null);
  const [canRender, setReady] = useState(hasWebGL);
  const [spin, setSpin] = useState(false);
  const [grid, setGrid] = useState(true);
  const [labels, setLabels] = useState(true);
  const [full, setFull] = useState(false);
  const [note, report] = useState("");
  const onLost = useCallback(() => setReady(false), []);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  useEffect(() => {
    if (!note) return;
    const timer = window.setTimeout(() => report(""), 5200);
    return () => clearTimeout(timer);
  }, [note]);
  const run = (cmd: CameraCommand) => {
    setSpin(false);
    controls.current?.(cmd);
  };
  const { nodes, selected, onSelect } = spec;
  const fallback = (
    <div className="fallback">
      <Box size={36} />
      <strong>Chế độ danh sách</strong>
      <p>Không mở được WebGL 2. Bạn vẫn có thể chọn và xem chi tiết bên dưới.</p>
      <div>
        {nodes.map((e) => (
          <button key={e.id} aria-pressed={selected === e.id} onClick={() => onSelect(e.id)}>
            {e.name}
          </button>
        ))}
      </div>
      {!nodes.length && <p>Không có mục để hiển thị.</p>}
    </div>
  );
  return (
    <section className={"workspace" + (full ? " expanded" : "")} aria-label={title}>
      <div className="stage-area">
        <div className="stage-head">
          <div className="stage-title">
            <h2>{title}</h2>
            <span>{caption}</span>
          </div>
          <div className="stage-options">
            {canRender && (
              <>
                <IconButton title="Hiện lưới" onClick={() => setGrid(!grid)} active={grid}>
                  <Grid3X3 />
                </IconButton>
                <IconButton title="Hiện nhãn" onClick={() => setLabels(!labels)} active={labels}>
                  <Tags />
                </IconButton>
                {navigator.xr && (
                  <IconButton title="Xem với kính VR" onClick={() => run("vr")}>
                    <Glasses />
                  </IconButton>
                )}
              </>
            )}
            <IconButton title={full ? "Thu nhỏ" : "Toàn màn hình"} onClick={() => setFull(!full)}>
              {full ? <Minimize2 /> : <Maximize2 />}
            </IconButton>
          </div>
        </div>
        {canRender ? (
          <RenderBoundary fallback={fallback} key={String(lite)}>
            <Suspense fallback={<p className="loading">Đang dựng cảnh…</p>}>
              <World
                {...spec}
                controls={controls}
                grid={grid}
                spin={spin}
                lite={lite}
                overlay={overlay}
                onLost={onLost}
                report={report}
              />
              <div ref={overlay} className="labels" hidden={!labels} aria-hidden="true">
                {nodes.map((e) => (
                  <button
                    key={e.id}
                    tabIndex={-1}
                    style={{ color: e.color }}
                    data-active={e.id === selected}
                    onClick={() => onSelect(e.id)}
                    title={e.name}
                  >
                    <i />
                    {e.name}
                  </button>
                ))}
              </div>
              {nodes.length === 0 && <p className="loading">Không có mục nào trong chế độ xem này.</p>}
            </Suspense>
          </RenderBoundary>
        ) : (
          fallback
        )}
        {canRender && (
          <>
            <div className="camera-tools" role="group" aria-label="Điều khiển góc nhìn">
              <IconButton title="Xoay trái" onClick={() => run("left")}>
                <ChevronLeft />
              </IconButton>
              <IconButton title="Tự xoay" active={spin} onClick={() => setSpin(!spin)}>
                <Orbit />
              </IconButton>
              <IconButton title="Xoay phải" onClick={() => run("right")}>
                <ChevronRight />
              </IconButton>
              <span />
              <IconButton title="Thu xa" onClick={() => run("far")}>
                <Minus />
              </IconButton>
              <IconButton title="Phóng gần" onClick={() => run("near")}>
                <Plus />
              </IconButton>
              <span />
              <IconButton title="Nhìn từ trên" onClick={() => run("top")}>
                <Axis3D />
              </IconButton>
              <IconButton title="Nhìn chính diện" onClick={() => run("front")}>
                <Eye />
              </IconButton>
              <IconButton
                title="Tập trung vào lựa chọn"
                disabled={!selected}
                onClick={() => run("focus")}
              >
                <Crosshair />
              </IconButton>
              <IconButton title="Đặt lại góc nhìn" onClick={() => run("home")}>
                <RotateCcw />
              </IconButton>
            </div>
            {note && (
              <p className="stage-note" role="status">
                {note}
              </p>
            )}
          </>
        )}
      </div>
      {children}
    </section>
  );
}
