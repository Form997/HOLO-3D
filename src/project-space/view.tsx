import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  File,
  Folder,
  GitBranch,
  Github,
  RefreshCw,
  Search,
} from "lucide-react";
import { shape } from "../editor/model";
import { Stage } from "../scene/stage";
import { radial } from "../scene/layout";
import { bundled, fetchProject, listItems, sections, type Project, type Section } from "./github";

const PER_PAGE = 10;
const root = ":root:";
const keys = Object.keys(sections) as Section[];
export function ProjectView({ lite }: { lite: boolean }) {
  const [project, setProject] = useState<Project>(bundled);
  const [input, setInput] = useState(bundled.name);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [section, setSection] = useState<Section>("tree");
  const [path, setPath] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [selected, select] = useState(root);
  const pending = useRef<AbortController>();
  useEffect(() => () => pending.current?.abort(), []);

  function reset(next: Section, folder = "", search = "") {
    setSection(next);
    setPath(folder);
    setQuery(search);
    setPage(0);
    select(root);
  }
  async function load(name: string, branch?: string) {
    pending.current?.abort();
    const task = new AbortController();
    pending.current = task;
    const timer = setTimeout(() => task.abort(), 25000);
    setError("");
    setLoading(true);
    try {
      const data = await fetchProject(name, task.signal, branch);
      if (pending.current !== task) return;
      setProject(data);
      setInput(data.name);
      reset("tree");
    } catch (err) {
      if (pending.current !== task) return;
      setError(
        task.signal.aborted
          ? "Quá thời gian tải. Vui lòng thử lại."
          : err instanceof TypeError
            ? "Không kết nối được với GitHub. Bạn vẫn có thể duyệt dữ liệu hiện tại."
            : err instanceof Error
              ? err.message
              : "Không tải được kho.",
      );
    } finally {
      clearTimeout(timer);
      if (pending.current === task) setLoading(false);
    }
  }
  const rows = useMemo(() => listItems(project, section, path, query), [project, section, path, query]);
  const visible = useMemo(() => rows.slice(page * PER_PAGE, (page + 1) * PER_PAGE), [page, rows]);
  const centerName =
    path.split("/").at(-1) || (section === "tree" ? project.name.split("/")[1] : sections[section]);
  const nodes = useMemo(
    () => [
      shape(root, centerName, "icosahedron", "#56ddff", [0, 0, 0], 0.66),
      ...visible.map((r, i) =>
        shape(
          "row-" + i,
          r.label,
          r.folder ? "box" : "sphere",
          r.folder ? "#aa99ff" : "#58e6cc",
          radial(i, visible.length),
          r.folder ? 0.36 : 0.25,
        ),
      ),
    ],
    [centerName, visible],
  );
  const item = visible.find((_, i) => "row-" + i === selected);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const jump = (p: number) => {
    setPage(p);
    select(root);
  };
  return (
    <Stage
      type="tree"
      lite={lite}
      title={project.name}
      caption={project.ref + " · " + project.sha.slice(0, 7)}
      nodes={nodes}
      edges={nodes.slice(1).map((e) => [root, e.id])}
      selected={selected}
      onSelect={select}
    >
      <aside className="inspector" aria-label="Duyệt dự án">
        <div className="section">
          <div className="row section-title">
            <Github />
            <h3>Kho công khai</h3>
          </div>
          <form
            className="row inline"
            onSubmit={(event) => {
              event.preventDefault();
              void load(input);
            }}
          >
            <input
              aria-label="Kho GitHub"
              value={input}
              placeholder="Tên chủ kho/tên kho"
              maxLength={200}
              onChange={(e) => setInput(e.target.value)}
              required
            />
            <button className="primary" disabled={loading}>
              {loading ? "Đang tải…" : "Tải kho"}
            </button>
          </form>
          <a
            target="_blank"
            rel="noreferrer"
            className="ref"
            href={"https://github.com/" + project.name + "/tree/" + project.sha}
          >
            <GitBranch />
            {project.ref} · {project.sha.slice(0, 7)}
            <ExternalLink />
          </a>
          <p className="hint">
            {project.offline
              ? "Bản ngoại tuyến · 27/12/2026. Tải kho để xem dữ liệu mới và chuyển nhánh."
              : "Đọc từ GitHub lúc " +
                new Date(project.timestamp!).toLocaleString("vi") +
                " · " +
                project.license}
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {project.warnings.map((w) => (
            <p key={w} className="error">
              {w}
            </p>
          ))}
          {!project.offline && (
            <button
              disabled={loading}
              className="subtle"
              onClick={() => {
                setProject(bundled);
                setInput(bundled.name);
                reset("tree");
                setError("");
              }}
            >
              <RefreshCw />
              Về bản ngoại tuyến
            </button>
          )}
        </div>
        <div className="section">
          <select
            aria-label="Mục dự án"
            value={section}
            onChange={(e) => reset(e.target.value as Section)}
          >
            {keys
              .filter((key) => !project.offline || ["tree", "commits", "dependencies"].includes(key))
              .map((key) => (
                <option key={key} value={key}>
                  {sections[key]} ({project[key].length})
                </option>
              ))}
          </select>
          {!project.offline && section !== "tree" && (
            <p className="hint">
              {section === "dependencies"
                ? "package.json ở thư mục gốc · tối đa 1.000 gói."
                : section === "issues"
                  ? "Vấn đề đang mở trong 100 mục đầu, đã lọc pull request."
                  : section === "pulls"
                    ? "Tối đa 100 pull request đang mở."
                    : section === "branches"
                      ? "Tối đa 100 nhánh."
                      : "Tối đa 30 mục gần nhất."}
            </p>
          )}
          {path && (
            <button
              className="subtle path"
              onClick={() => reset("tree", path.split("/").slice(0, -1).join("/"))}
            >
              <ArrowUpLeft />
              Lên một cấp · /{path}
            </button>
          )}
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label="Tìm trong dự án"
              placeholder={section === "tree" ? "Tìm cả thư mục con…" : "Tìm trong danh sách…"}
              value={query}
              onChange={(e) => reset(section, path, e.target.value)}
            />
          </label>
          {item && (
            <div className="item-detail detail">
              <h3>{section === "tree" ? item.id : item.label}</h3>
              <p>{item?.detail ?? project.ref + " · " + project.license}</p>
              {item?.folder && (
                <button className="primary" onClick={() => reset("tree", item.id)}>
                  Vào thư mục
                  <ChevronRight />
                </button>
              )}
              {item?.branch && (
                <button
                  className="primary"
                  disabled={loading}
                  onClick={() => load(project.name, item.id)}
                >
                  Chuyển nhánh
                  <GitBranch />
                </button>
              )}
              <a target="_blank" rel="noreferrer" href={item.url}>
                Xem trên {item && section === "dependencies" ? "npm" : "GitHub"}
                <ExternalLink />
              </a>
            </div>
          )}
          <div className="rows">
            {visible.map((r, i) => (
              <button
                key={r.id}
                title={r.id}
                aria-pressed={selected === "row-" + i}
                onClick={() => select("row-" + i)}
              >
                {r.folder ? <Folder /> : r.branch ? <GitBranch /> : <File />}
                <span>{query && section === "tree" ? r.id : r.label}</span>
              </button>
            ))}
            {!visible.length && <p className="hint">Không có mục phù hợp.</p>}
          </div>
          {pages > 1 && (
            <div className="row pager">
              <button disabled={!page} aria-label="Trang trước" onClick={() => jump(page - 1)}>
                <ChevronLeft />
              </button>
              {page + 1} / {pages} · {rows.length} mục
              <button disabled={page + 1 >= pages} aria-label="Trang sau" onClick={() => jump(page + 1)}>
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </aside>
    </Stage>
  );
}
