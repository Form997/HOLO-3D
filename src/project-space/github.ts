import snapshot from "./snapshot.json";

export const sections = {
  tree: "Thư mục và tệp",
  branches: "Nhánh",
  commits: "Commit",
  issues: "Vấn đề",
  pulls: "Pull request",
  releases: "Bản phát hành",
  dependencies: "Gói npm",
} as const;
export type Section = keyof typeof sections;
export interface RecordItem {
  id: string;
  label: string;
  detail: string;
  url: string;
  folder?: boolean;
  branch?: boolean;
}
export interface Project {
  name: string;
  ref: string;
  sha: string;
  license: string;
  tree: RecordItem[];
  commits: RecordItem[];
  dependencies: RecordItem[];
  branches: RecordItem[];
  issues: RecordItem[];
  pulls: RecordItem[];
  releases: RecordItem[];
  offline: boolean;
  warnings: string[];
  timestamp?: string;
}

export function parseRepository(input: string) {
  const name = input
    .trim()
    .replace(/^https:\/\/github\.com\//i, "")
    .replace(/\/$/, "")
    .replace(/\.git$/i, "");
  if (
    !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/[a-z\d._-]{1,100}$/i.test(name) ||
    /^\.+$/.test(name.split("/")[1])
  )
    throw new Error("Nhập chủ sở hữu/tên kho hoặc URL GitHub công khai.");
  return name;
}

const web = (repo: string) => "https://github.com/" + repo;
const codePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");
const isObject = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const string = (s: unknown) => (typeof s === "string" ? s : "");
const array = (list: unknown) => (Array.isArray(list) ? list.filter(isObject) : []);
const shaPattern = /^[a-f0-9]{40}$/;
function treeItems(repo: string, sha: string, rows: unknown): RecordItem[] {
  return array(rows)
    .flatMap((row) => {
      const path = string(row.path);
      if (!path || path.split("/").some((p) => !p || p === "." || p === "..")) return [];
      const folder = row.type === "tree";
      const detail = folder
        ? "Thư mục"
        : row.type === "commit"
          ? "Mô-đun con"
          : typeof row.size === "number"
            ? row.size.toLocaleString("vi") + " byte"
            : "Tệp";
      return [
        {
          id: path,
          label: path.split("/").at(-1)!,
          folder,
          detail,
          url: web(repo) + (folder ? "/tree/" : "/blob/") + sha + "/" + codePath(path),
        },
      ];
    })
    .sort((a, b) => Number(b.folder) - Number(a.folder) || a.id.localeCompare(b.id));
}
function commitItems(repo: string, rows: unknown) {
  return array(rows)
    .filter((c) => shaPattern.test(string(c.sha)))
    .map((c) => ({
      id: String(c.sha),
      label: string(c.title).split("\n")[0].slice(0, 160) || string(c.sha).slice(0, 7),
      detail: string(c.sha).slice(0, 7) + " · " + string(c.date).slice(0, 10),
      url: web(repo) + "/commit/" + c.sha,
    }));
}
function packages(rows: unknown) {
  return Object.entries(isObject(rows) ? rows : {})
    .filter(([key, value]) => /^(@[\w.-]+\/)?[\w.-]+$/.test(key) && typeof value === "string")
    .slice(0, 1000)
    .map(([key, value]) => ({
      id: key,
      label: key,
      detail: String(value).slice(0, 120),
      url: "https://www.npmjs.com/package/" + codePath(key),
    }));
}
export const bundled: Project = {
  ...snapshot,
  offline: true,
  warnings: [],
  branches: [],
  issues: [],
  pulls: [],
  releases: [],
  tree: treeItems(snapshot.name, snapshot.sha, snapshot.tree),
  commits: commitItems(snapshot.name, snapshot.commits),
  dependencies: packages(snapshot.dependencies),
};

export function match(value: string, query: string) {
  const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
  return fold(value).includes(fold(query.trim()));
}

export function listItems(project: Project, section: Section, path: string, query: string) {
  const prefix = path ? path + "/" : "";
  return project[section].filter((row) => {
    if (
      section === "tree" &&
      (!row.id.startsWith(prefix) || (!query.trim() && row.id.slice(prefix.length).includes("/")))
    )
      return false;
    return match(row.label + " " + row.id + " " + row.detail, query);
  });
}

async function request(path: string, signal: AbortSignal): Promise<unknown> {
  const result = await fetch("https://api.github.com/repos/" + path, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal,
    headers: { Accept: "application/vnd.github+json" },
  });
  if ([403, 429].includes(result.status))
    throw new Error("GitHub giới hạn lượt đọc hoặc từ chối truy cập. Hãy thử lại sau.");
  if (result.status === 404) throw new Error("Không tìm thấy kho công khai hoặc nhánh này.");
  if (result.status === 409) throw new Error("Kho này chưa có commit.");
  if (!result.ok) throw new Error("GitHub trả về lỗi " + result.status + ".");
  return result.json();
}

export async function fetchProject(
  input: string,
  signal: AbortSignal,
  branch?: string,
): Promise<Project> {
  const name = parseRepository(input);
  const read = (endpoint: string) => request(name + endpoint, signal);
  const meta = await read("");
  if (!isObject(meta) || meta.private !== false || !string(meta.default_branch))
    throw new Error("Kho không hợp lệ.");
  const ref = branch || string(meta.default_branch);
  const raw = array(await read("/commits?per_page=30&sha=" + encodeURIComponent(ref)));
  const sha = string(raw[0]?.sha);
  if (!shaPattern.test(sha)) throw new Error("Không có commit để hiển thị.");
  const commits = commitItems(
    name,
    raw.map((c) => {
      const data = isObject(c.commit) ? c.commit : {};
      return { sha: c.sha, title: data.message, date: isObject(data.author) ? data.author.date : "" };
    }),
  );
  const graph = await read("/git/trees/" + sha + "?recursive=1");
  if (!isObject(graph) || !Array.isArray(graph.tree)) throw new Error("Không đọc được cây thư mục.");
  const warnings: string[] = [];
  if (graph.truncated || graph.tree.length > 20000)
    warnings.push("Chỉ hiển thị phần cây GitHub trả về, tối đa 20.000 mục.");
  const tree = treeItems(name, sha, graph.tree.slice(0, 20000));
  const optional = async (endpoint: string, section: Section) => {
    try {
      return await read(endpoint);
    } catch (err) {
      if (signal.aborted) throw err;
      warnings.push("Không tải được mục " + sections[section] + ".");
      return [];
    }
  };
  const [branches, issues, pulls, releases, manifest] = await Promise.all([
    optional("/branches?per_page=100", "branches"),
    optional("/issues?state=open&per_page=100", "issues"),
    optional("/pulls?state=open&per_page=100", "pulls"),
    optional("/releases?per_page=30", "releases"),
    tree.some((t) => t.id === "package.json" && !t.folder)
      ? optional("/contents/package.json?ref=" + sha, "dependencies")
      : null,
  ]);
  const tickets = (rows: unknown, group: "pull" | "issues") =>
    array(rows)
      .filter((o) => Number.isSafeInteger(o.number) && (group === "pull" || !o.pull_request))
      .map((o) => ({
        id: String(o.number),
        label: string(o.title),
        detail: "#" + o.number + " · Đang mở",
        url: web(name) + "/" + group + "/" + o.number,
      }));
  let dependencies: RecordItem[] = [];
  if (isObject(manifest)) {
    try {
      if (manifest.encoding !== "base64" || string(manifest.content).length > 1400000) throw new Error();
      const bytes = Uint8Array.from(atob(string(manifest.content)), (c) => c.charCodeAt(0));
      const doc = JSON.parse(new TextDecoder().decode(bytes));
      dependencies = packages({ ...doc.devDependencies, ...doc.dependencies });
    } catch {
      warnings.push("Không phân tích được package.json.");
    }
  }
  const license = isObject(meta.license) ? string(meta.license.spdx_id) : "";
  return {
    name,
    ref,
    sha,
    license: !license || license === "NOASSERTION" ? "Chưa rõ giấy phép" : license,
    tree,
    commits,
    dependencies,
    warnings,
    offline: false,
    timestamp: new Date().toISOString(),
    branches: array(branches)
      .filter((b) => string(b.name))
      .map((b) => ({
        id: String(b.name),
        label: String(b.name),
        detail: b.name === meta.default_branch ? "Nhánh mặc định" : "Nhánh",
        branch: true,
        url: web(name) + "/tree/" + codePath(String(b.name)),
      })),
    issues: tickets(issues, "issues"),
    pulls: tickets(pulls, "pull"),
    releases: array(releases)
      .filter((r) => string(r.tag_name))
      .map((r) => ({
        id: String(r.tag_name),
        label: string(r.name) || String(r.tag_name),
        detail: String(r.tag_name),
        url: web(name) + "/releases/tag/" + encodeURIComponent(String(r.tag_name)),
      })),
  };
}
