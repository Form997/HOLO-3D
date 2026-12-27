import { describe, expect, it } from "vitest";
import { bundled, listItems } from "../src/project-space/github";
import { planets, units, neighbors, sources, lookup } from "../src/knowledge-space/catalog";

describe("Offline workspaces", () => {
  it("ships a pinned real tree with deep search and dependencies", () => {
    expect(bundled.sha).toMatch(/^[a-f0-9]{40}$/);
    const root = listItems(bundled, "tree", "", "");
    expect(root.some((e) => e.folder && e.id === "src")).toBe(true);
    expect(root.every((e) => !e.id.includes("/"))).toBe(true);
    expect(listItems(bundled, "tree", "src", "REGISTRY")[0].id).toBe(
      "src/spatial-core/scene-registry.ts",
    );
    expect(listItems(bundled, "tree", "src", "registry")[0].url).toContain(bundled.sha);
    expect(bundled.dependencies.some((d) => d.id === "three")).toBe(true);
  });
  it("preserves provenance and references for all entries", () => {
    expect(planets).toHaveLength(8);
    expect(new Set(units.map((u) => u.id)).size).toBe(35);
    for (const source of Object.values(sources)) expect(source.url).toMatch(/^https:\/\//);
    for (const unit of units) {
      expect(neighbors(unit.id).length).toBeGreaterThan(0);
      for (const target of unit.links) expect(neighbors(target).map((u) => u.id)).toContain(unit.id);
    }
    for (const p of planets) expect(Math.min(p.radius, p.period, p.mass)).toBeGreaterThan(0);
  });
  it("answers supported Vietnamese lookups and declines unknown facts", () => {
    expect(lookup("Hành tinh nào lớn nhất?")?.id).toBe("jupiter");
    expect(lookup("Hanh tinh nao nhe nhat?")?.id).toBe("mercury");
    expect(lookup("Đơn vị đo lực là gì?")?.id).toBe("N");
    expect(lookup("S")?.id).toBe("S");
    expect(lookup("s")?.id).toBe("s");
    expect(lookup("Hành tinh nào có biển lớn nhất?")).toBeNull();
    expect(lookup("Sao Hỏa có sự sống không?")).toBeNull();
    expect(lookup("Có bao nhiêu ngôi sao?")).toBeNull();
  });
});
