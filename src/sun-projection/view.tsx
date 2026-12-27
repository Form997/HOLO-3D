import { pointerEvents } from "../spatial-core/pointer-events";
import "./style.css";
import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import { CameraControls } from "../spatial-core/camera-controls";
import { RenderBoundary } from "../spatial-core/render-boundary";
import { SpatialMesh } from "../spatial-core/spatial-mesh";
import { readSunProjection, type SunProjection, type TaskPhase } from "./contract";
import { createSunScene, projectionState } from "./scene";

const PHASE_LABEL: Record<TaskPhase, string> = {
  pending: "Chờ bắt đầu",
  working: "Đang làm",
  waiting: "Chờ điều kiện hoặc quan sát",
  paused: "Tạm nghỉ",
  completed: "Đã hoàn thành",
  stopped: "Đã dừng",
  timed_out: "Hết ngân sách thời gian",
  rejected: "Không đạt",
  failed: "Thất bại",
};
const VIEWS = {
  overview: { position: [10, 8, 12], target: [0, 0, 0] },
  river: { position: [0, 5, 11], target: [0, 0, 0] },
  marker: { position: [8, 4, 6], target: [3.1, 1.2, 0.7] },
} as const;
type CameraView = keyof typeof VIEWS;

function SnapshotDetails({ snapshot }: { snapshot: SunProjection }) {
  return (
    <>
      <p className="projection-status" data-testid="projection-status">
        {projectionState(snapshot)} · Tick {snapshot.tick}
      </p>
      <dl className="projection-facts">
        <dt>Nguồn khai báo</dt>
        <dd>Môi trường tổng hợp</dd>
        <dt>Vòng đời dừng</dt>
        <dd>{snapshot.stopped ? "Có" : "Không"}</dd>
        <dt>Nghỉ</dt>
        <dd>{snapshot.resting ? "Có" : "Không"}</dd>
        <dt>Dự trữ</dt>
        <dd>{snapshot.reserve} / 100</dd>
        <dt>Nước</dt>
        <dd>{snapshot.hydration} / 100</dd>
        <dt>Độ ấm</dt>
        <dd>{snapshot.warmth === null ? "Chưa biết" : `${snapshot.warmth} / 100`}</dd>
        <dt>Nhiệm vụ</dt>
        <dd>{PHASE_LABEL[snapshot.task_phase]}</dd>
      </dl>
      <p className="projection-hash">
        SHA-256 do tệp khai báo:
        <br />
        <code>{snapshot.trace_sha256}</code>
      </p>
      <p className="projection-note">
        Đọc hợp đồng và giới hạn giá trị, không xác minh được trace từ tệp chiếu. Các số liệu là đơn vị
        mô phỏng, không phải chỉ số sinh học hoặc nhiệt độ thực.
      </p>
    </>
  );
}

export function SunProjectionView() {
  const [snapshot, setSnapshot] = useState<SunProjection | null>(null);
  const [message, setMessage] = useState(
    "Chưa có bản chiếu Sun. Phong cảnh minh họa không chứa dữ liệu thực.",
  );
  const [view, setView] = useState<CameraView>("overview");
  const selection = useRef(0);
  const entities = useMemo(() => createSunScene(snapshot).listEntities(), [snapshot]);

  async function loadFile(file: File) {
    const epoch = ++selection.current;
    setMessage("Đang đọc tệp cục bộ…");
    try {
      const parsed = await readSunProjection(file);
      if (epoch !== selection.current) return;
      setSnapshot(parsed);
      setMessage("Đã nhập bản chiếu chỉ đọc. Không gửi dữ liệu hoặc điều khiển Sun.");
    } catch (error) {
      if (epoch !== selection.current) return;
      setMessage(
        `Không nhập được: ${error instanceof Error ? error.message : "Lỗi đọc tệp."} Bản đang xem được giữ nguyên.`,
      );
    }
  }

  function clear() {
    ++selection.current;
    setSnapshot(null);
    setMessage("Đã bỏ bản chiếu khỏi giao diện. Không thay đổi Sun.");
  }

  return (
    <section className="projection-workspace" aria-label="Không gian chiếu Sun">
      <div className="projection-intro">
        <p className="eyebrow">HOLO · BẢN CHIẾU SUN</p>
        <h2>Phong cảnh tổng hợp</h2>
        <p>
          Không gian hiển thị 3D trên màn hình, không phải hologram quang học. Biểu trưng hình học chỉ
          thể hiện một trạng thái Sun đã xuất, không phải nhân vật đang sống.
        </p>
      </div>
      <div className="projection-grid">
        <div className="projection-visual">
          <div className="projection-camera" aria-label="Góc nhìn cố định">
            <button type="button" aria-pressed={view === "overview"} onClick={() => setView("overview")}>
              Toàn cảnh
            </button>
            <button type="button" aria-pressed={view === "river"} onClick={() => setView("river")}>
              Nhìn sông
            </button>
            <button type="button" aria-pressed={view === "marker"} onClick={() => setView("marker")}>
              Nhìn bệ chiếu
            </button>
          </div>
          <div className="projection-canvas" aria-hidden="true">
            <RenderBoundary
              fallback={
                <p className="projection-fallback">
                  Không mở được WebGL. Bảng trạng thái dạng chữ vẫn sử dụng được.
                </p>
              }
            >
              <Canvas
                events={pointerEvents}
                frameloop="demand"
                camera={{ position: [...VIEWS[view].position], fov: 45 }}
                dpr={[1, 1.5]}
                fallback={
                  <p className="projection-fallback">WebGL không hỗ trợ; xem dữ liệu dạng chữ.</p>
                }
              >
                <Suspense fallback={null}>
                  <color attach="background" args={["#9fc9d9"]} />
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 9, 6]} intensity={1.5} />
                  {entities.map((entity) => (
                    <SpatialMesh key={entity.id} entity={entity} selected={false} />
                  ))}
                  <CameraControls target={VIEWS[view].target} position={VIEWS[view].position} />
                </Suspense>
              </Canvas>
            </RenderBoundary>
          </div>
          <p className="projection-note">
            Minh họa do dự án dựng từ hình khối: bờ cỏ, dòng sông, cây, lối qua và bệ chiếu. Không đại
            diện một địa điểm thực.
          </p>
        </div>
        <aside className="projection-inspector" aria-label="Bản chiếu cục bộ">
          <h3>Nhập trạng thái Sun</h3>
          <label className="projection-file">
            Tệp JSON đã xuất từ Sun (tối đa 8 KiB)
            <input
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void loadFile(file);
              }}
            />
          </label>
          <button type="button" disabled={!snapshot} onClick={clear}>
            Bỏ bản chiếu khỏi giao diện
          </button>
          <p role="status" aria-live="polite" className="projection-message">
            {message}
          </p>
          {snapshot && <SnapshotDetails snapshot={snapshot} />}
          <p className="projection-note">
            Chỉ đọc tệp đã chọn, không kết nối mạng, không truy cập cảm biến hoặc gửi lệnh về Sun. Không
            lưu tệp vào trình duyệt.
          </p>
        </aside>
      </div>
    </section>
  );
}
