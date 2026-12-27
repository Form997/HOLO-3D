import { describe, expect, it } from "vitest";
import { MAX_PROJECTION_BYTES, parseSunProjection, readSunProjection, TASK_PHASES } from "../src/sun-projection/contract";
import { createSunScene, SUN_SCENE_ID, SUN_SHAPE_ID, projectionState } from "../src/sun-projection/scene";

const base = {
  format: "sun-projection/0.1", source: "synthetic_environment", entity: "Sun",
  tick: 17, stopped: false, resting: false, reserve: 44, hydration: 67,
  warmth: 50, task_phase: "completed", trace_sha256: "a".repeat(64),
};
const parse = (changes: Record<string, unknown> = {}) => parseSunProjection(JSON.stringify({ ...base, ...changes }));

describe("Sun read-only projection contract", () => {
  it("accepts every task phase and zero/null sensory values", () => {
    for (const task_phase of TASK_PHASES) {
      expect(parse({ task_phase }).task_phase).toBe(task_phase);
    }
    expect(parse({ reserve: 0, hydration: 100, warmth: null, tick: 0 }).warmth).toBeNull();
    expect(parse({ warmth: 0 }).warmth).toBe(0);
    expect(Object.isFrozen(parse())).toBe(true);
  });

  it("rejects unknown formats, source and entity values", () => {
    for (const changes of [
      { format: "sun-projection/0.2" }, { source: "real_sensor" }, { entity: "Rub" },
      { entity: "<img src=x>" }, { task_phase: "active" }, { trace_sha256: "A".repeat(64) },
      { trace_sha256: "bad" }, { command: "stop" }, { url: "https://example.com" },
    ]) expect(() => parse(changes)).toThrow();
    const incomplete = { ...base };
    delete (incomplete as Partial<typeof base>).tick;
    expect(() => parseSunProjection(JSON.stringify(incomplete))).toThrow();
    expect(() => parseSunProjection("[]")).toThrow();
    expect(() => parseSunProjection("undefined")).toThrow();
  });

  it("rejects non-integer, out-of-range and coerced state values", () => {
    for (const changes of [
      { tick: -1 }, { tick: 0.1 }, { tick: 2 ** 53 }, { tick: "17" },
      { reserve: -1 }, { reserve: 101 }, { reserve: 2.5 },
      { hydration: "67" }, { hydration: null }, { hydration: 101 },
      { warmth: false }, { warmth: -1 }, { warmth: 101 }, { warmth: 1.5 },
      { stopped: 0 }, { resting: "false" },
    ]) expect(() => parse(changes)).toThrow();
  });

  it("rejects oversized input before reading and invalid UTF-8", async () => {
    const oversized = new Blob([" ".repeat(MAX_PROJECTION_BYTES + 1)]);
    await expect(readSunProjection(oversized)).rejects.toThrow("8 KiB");
    await expect(readSunProjection(new Blob([new Uint8Array([0xff, 0xfe])]))).rejects.toThrow("UTF-8");
    expect(() => parseSunProjection(" ".repeat(MAX_PROJECTION_BYTES) + "{}")).toThrow("8 KiB");
    expect(await readSunProjection(new Blob([JSON.stringify(base)]))).toEqual(parse());
  });
});

describe("read-only scenery mapping", () => {
  it("creates stable bounded geometry with no Sun marker before import", () => {
    const empty = createSunScene(null);
    const items = empty.listEntities();
    expect(items).toHaveLength(17);
    expect(empty.getEntity(SUN_SHAPE_ID)).toBeUndefined();
    expect(empty.getScene(SUN_SCENE_ID)?.entityIds).toEqual(items.map(e => e.id));
    expect(items.map(e => e.id)).toContain("river");
    expect(items.every(item => item.transform.position.every(Number.isFinite))).toBe(true);
    expect(createSunScene(null).listEntities()).toEqual(items);
  });

  it("renders one fixed marker from named status without changing geometry", () => {
    const normal = createSunScene(parse());
    const resting = createSunScene(parse({ resting: true, warmth: null, task_phase: "paused" }));
    const stopped = createSunScene(parse({ stopped: true, resting: true, task_phase: "stopped" }));
    const a = normal.getEntity(SUN_SHAPE_ID)!;
    const b = resting.getEntity(SUN_SHAPE_ID)!;
    const c = stopped.getEntity(SUN_SHAPE_ID)!;
    expect(normal.listEntities()).toHaveLength(19);
    expect(a.transform).toEqual(b.transform);
    expect(a.transform).toEqual(c.transform);
    expect(new Set([a.color, b.color, c.color]).size).toBe(3);
    expect(a.name).toContain("không sống");
    expect(projectionState(parse())).toBe("Đang hoạt động");
    expect(projectionState(parse({ resting: true }))).toBe("Đang nghỉ");
    expect(projectionState(parse({ stopped: true, resting: true }))).toBe("Đã dừng");
  });

  it("has no shared mutable registry or state transition side effect", () => {
    const snapshot = parse();
    const r1 = createSunScene(snapshot);
    r1.removeEntity(SUN_SHAPE_ID);
    expect(createSunScene(snapshot).getEntity(SUN_SHAPE_ID)).toBeDefined();
    expect(snapshot.tick).toBe(17);
    expect(snapshot.task_phase).toBe("completed");
  });
});
