import { describe, expect, it } from "vitest";
import { start, edit, FORMAT, parseScene, initialScene, MAX_OBJECTS } from "../src/editor/model";

describe("Studio history", () => {
  it("keeps selection and transforms consistent across undo, redo and new edits", () => {
    const first = start();
    const moved = edit(first, { type: "change", key: "position", axis: 1, value: -0.25 });
    expect(moved.current.items[0].transform.position).toEqual([0, -0.25, 0]);
    const second = edit(moved, { type: "change", key: "rotation", axis: 2, value: Math.PI / 2 });
    const third = edit(second, { type: "change", key: "scale", axis: 0, value: 0.15 });
    expect(third.current.items[0].transform.scale).toEqual([0.15, 1, 1]);
    const undo = edit(third, { type: "undo" });
    expect(undo.current).toEqual(second.current);
    expect(edit(undo, { type: "redo" }).current).toEqual(third.current);
    expect(edit(undo, { type: "duplicate" }).future).toEqual([]);
    expect(first.current.items).toEqual(initialScene());
  });
  it("limits objects and history and never drops the last entity", () => {
    let state = start();
    for (let i = 0; i < 60; i++) state = edit(state, { type: "duplicate" });
    expect(new Set(state.current.items.map((x) => x.id)).size).toBe(MAX_OBJECTS);
    for (let i = 0; i < 60; i++) state = edit(state, { type: "remove" });
    expect(state.current.items).toHaveLength(1);
    for (let i = 0; i < 60; i++) state = edit(state, { type: "restore" });
    expect(state.past).toHaveLength(50);
  });
  it("reopens exported geometry without interpreting arbitrary data", () => {
    const entities = initialScene();
    const parsed = parseScene(JSON.stringify({ format: FORMAT, entities, ignored: true }));
    expect(parsed).toEqual(entities);
    expect(edit(start(), { type: "load", items: parsed }).current.items).toEqual(entities);
  });
  it("rejects unsafe or invalid files", () => {
    const e = initialScene()[0];
    for (const data of [
      [e, e],
      [],
      [{ ...e, kind: "external" }],
      [{ ...e, color: "url()" }],
      [{ ...e, transform: { ...e.transform, position: [1, 2] } }],
      [{ ...e, transform: { ...e.transform, scale: [1, 1, 0] } }],
    ]) {
      expect(() => parseScene(JSON.stringify({ format: FORMAT, entities: data }))).toThrow();
    }
    expect(() => parseScene(" ".repeat(65537))).toThrow("64 KiB");
    expect(() => parseScene('{"format":"sun-projection/0.1"}')).toThrow();
  });
});
