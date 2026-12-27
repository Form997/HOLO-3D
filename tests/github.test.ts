import { afterEach, describe, expect, it, vi } from "vitest";
import { parseRepository, fetchProject } from "../src/project-space/github";

const sha = "b".repeat(40);
function mockApi(status = 200, partial = false) {
  const call = vi.fn(async (url: string, options: RequestInit) => {
    expect(options.credentials).toBe("omit");
    expect(url.startsWith("https://api.github.com/repos/Example/project")).toBe(true);
    if (status !== 200) return new Response("", { status });
    const path = url.split("Example/project")[1].split("?")[0];
    if (partial && path === "/releases") return new Response("", { status: 503 });
    const data: Record<string, unknown> = {
      "": { private: false, default_branch: "main", license: { spdx_id: "MIT" } },
      "/commits": [{ sha, commit: { message: "test\nbody", author: { date: "2026-07-01" } } }],
      ["/git/trees/" + sha]: {
        truncated: partial,
        tree: [
          { type: "tree", path: "src" },
          { type: "blob", path: "src/a #.ts", size: 0 },
          { type: "blob", path: "package.json" },
        ],
      },
      "/branches": [{ name: "main" }, { name: "feature/new" }],
      "/issues": [
        { number: 1, title: "issue" },
        { number: 2, title: "pr", pull_request: {} },
      ],
      "/pulls": [{ number: 2, title: "pr" }],
      "/releases": [{ tag_name: "v1.0.0" }],
      "/contents/package.json": {
        encoding: "base64",
        content: btoa(JSON.stringify({ dependencies: { react: "^18" } })),
      },
    };
    return Response.json(data[path]);
  });
  vi.stubGlobal("fetch", call);
  return call;
}
afterEach(() => vi.unstubAllGlobals());

describe("Public GitHub adapter", () => {
  it("accepts .git but never arbitrary URL destinations, credentials, or traversal", () => {
    expect(parseRepository("https://github.com/Form997/HOLO-3D.git")).toBe("Form997/HOLO-3D");
    for (const input of [
      "",
      "https://example.org/a/b",
      "https://name@github.com/o/r",
      "x/..",
      "x/y?q=1",
      "/owner/repo",
      "o/r/issues",
    ]) {
      expect(() => parseRepository(input)).toThrow();
    }
  });
  it("pins tree and manifest, separates issues from pulls and encodes paths", async () => {
    const api = mockApi();
    const data = await fetchProject("Example/project", new AbortController().signal, "feature/new");
    expect(data.ref).toBe("feature/new");
    expect(api.mock.calls[1][0]).toContain("sha=feature%2Fnew");
    expect(api.mock.calls[2][0]).toContain(sha);
    expect(data.tree.find((t) => t.label === "a #.ts")?.url).toContain(
      "/blob/" + sha + "/src/a%20%23.ts",
    );
    expect(data.issues.map((x) => x.id)).toEqual(["1"]);
    expect(data.pulls.map((x) => x.id)).toEqual(["2"]);
    expect(data.dependencies[0].label).toBe("react");
    expect(data.releases[0].label).toBe("v1.0.0");
    expect(data.warnings).toHaveLength(0);
  });
  it("keeps a useful partial tree and reports truncation and optional failures", async () => {
    mockApi(200, true);
    const data = await fetchProject("Example/project", new AbortController().signal);
    expect(data.tree).toHaveLength(3);
    expect(data.warnings).toHaveLength(2);
  });
  it.each([403, 404, 409, 429, 503])("handles HTTP %i without inventing a project", async (status) => {
    mockApi(status);
    await expect(fetchProject("Example/project", new AbortController().signal)).rejects.toThrow();
  });
});
