import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileBox, Headphones, Trash2 } from "lucide-react";
import { shape } from "../editor/model";
import { Stage } from "../scene/stage";
import { disposeModel, GLB_LIMIT, loadGLB } from "./glb";

type Model = Awaited<ReturnType<typeof loadGLB>> & { name: string; fingerprint: string; date: string };
async function digest(bytes: ArrayBuffer) {
  if (!crypto.subtle) return "Không có Web Crypto trong môi trường này";
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

function AudioPanel() {
  const [file, setFile] = useState<File>();
  const [revision, bump] = useState(0);
  const [x, move] = useState(0);
  const [error, setError] = useState("");
  const player = useRef<HTMLAudioElement>(null);
  const spatial = useRef<{ context: AudioContext; pan: PannerNode }>();
  useEffect(() => {
    if (!file || !player.current) return;
    const url = URL.createObjectURL(file);
    const audio = player.current;
    audio.src = url;
    return () => {
      audio.pause();
      URL.revokeObjectURL(url);
      void spatial.current?.context.close();
      spatial.current = undefined;
    };
  }, [file]);
  function enable() {
    try {
      if (!spatial.current) {
        const context = new AudioContext();
        const pan = new PannerNode(context, {
          panningModel: "HRTF",
          positionZ: -1,
          positionX: x,
          rolloffFactor: 0.4,
        });
        context.createMediaElementSource(player.current!).connect(pan).connect(context.destination);
        spatial.current = { context, pan };
      }
      void spatial.current.context
        .resume()
        .catch(() => setError("Trình duyệt chưa cho phép phát âm thanh."));
    } catch {
      setError("Không bật được âm thanh không gian trên thiết bị này.");
    }
  }
  return (
    <div className="section detail">
      <div className="row section-title">
        <Headphones />
        <h3>Âm thanh không gian</h3>
      </div>
      <input
        type="file"
        accept="audio/*"
        aria-label="Chọn âm thanh"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (!f.type.startsWith("audio/") || f.size > 32 * 1024 * 1024) {
            setError("Chọn tệp âm thanh tối đa 32 MiB.");
            return;
          }
          setError("");
          bump((n) => n + 1);
          setFile(f);
        }}
      />
      {file && (
        <>
          <p>{file.name}</p>
          <audio
            key={revision}
            aria-label="Phát âm thanh"
            ref={player}
            controls
            onPlay={enable}
            onError={() => setError("Trình duyệt không đọc được tệp âm thanh.")}
          />
          <label>
            Vị trí nguồn âm · {x === 0 ? "Giữa" : x < 0 ? "Trái" : "Phải"}
            <input
              type="range"
              min="-3"
              max="3"
              step=".1"
              value={x}
              onChange={(e) => {
                const next = +e.target.value;
                move(next);
                if (spatial.current) spatial.current.pan.positionX.value = next;
              }}
            />
          </label>
          <button
            className="subtle"
            onClick={() => {
              setFile(undefined);
              setError("");
            }}
          >
            Bỏ âm thanh
          </button>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <p className="hint">Thử với tai nghe. Tệp do bạn chọn chỉ phát tại đây, tối đa 32 MiB.</p>
    </div>
  );
}
export function AssetView({ lite, back }: { lite: boolean; back: () => void }) {
  const [asset, setAsset] = useState<Model>();
  const [message, setMessage] = useState("");
  const epoch = useRef(0);
  useEffect(
    () => () => {
      ++epoch.current;
    },
    [],
  );
  useEffect(
    () => () => {
      if (asset) disposeModel(asset.object);
    },
    [asset],
  );
  async function upload(file: File) {
    const ticket = ++epoch.current;
    setMessage("Đang đọc mô hình…");
    try {
      if (file.size > GLB_LIMIT) throw new Error("Mô hình vượt quá 12 MiB.");
      const bytes = await file.arrayBuffer();
      const fingerprint = await digest(bytes);
      const model = await loadGLB(bytes);
      if (ticket !== epoch.current) {
        disposeModel(model.object);
        return;
      }
      setAsset({ ...model, fingerprint, name: file.name, date: new Date().toLocaleString("vi") });
      setMessage("Đã nhập mô hình.");
    } catch (e) {
      if (ticket === epoch.current)
        setMessage(
          "Không nhập được. " + (e instanceof Error ? e.message.slice(0, 180) : "Kiểm tra tệp GLB."),
        );
    }
  }
  return (
    <Stage
      lite={lite}
      title="Tư liệu 3D"
      caption={asset?.name ?? "Mô hình minh họa"}
      type="model"
      object={asset?.object}
      selected="asset"
      onSelect={() => {}}
      nodes={[shape("asset", asset?.name ?? "Mẫu hình học", "icosahedron", "#47dff1", [0, 0, 0], 1.1)]}
    >
      <aside className="inspector" aria-label="Tư liệu cục bộ">
        <div className="section detail">
          <button className="subtle" onClick={back}>
            <ArrowLeft />
            Về xưởng 3D
          </button>
          <div className="row section-title">
            <FileBox />
            <h3>Mô hình GLB</h3>
          </div>
          <input
            type="file"
            accept=".glb,model/gltf-binary"
            aria-label="Chọn mô hình GLB"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void upload(f);
            }}
          />
          <p className="hint">
            GLB 2.0 tĩnh, một cảnh, vật liệu màu, không kèm ảnh hoặc liên kết. Tối đa 12 MiB. Tệp chỉ ở
            trong phiên xem này.
          </p>
          {message && <p role="status">{message}</p>}
          {asset && (
            <>
              <h3>{asset.name}</h3>
              <p>
                {asset.info.vertices} đỉnh · {asset.info.draws} nhóm tam giác
              </p>
              <p className="hint">
                Tệp cục bộ · {asset.date}
                <br />
                Bản quyền khai báo · {asset.info.copyright || "Chưa rõ"}
                <br />
                SHA-256 · {asset.fingerprint}
              </p>
              <button
                className="subtle"
                onClick={() => {
                  ++epoch.current;
                  setAsset(undefined);
                  setMessage("");
                }}
              >
                <Trash2 />
                Bỏ mô hình
              </button>
            </>
          )}
        </div>
        <AudioPanel />
      </aside>
    </Stage>
  );
}
