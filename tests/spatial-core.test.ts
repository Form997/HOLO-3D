import { describe, expect, it } from "vitest";
import { SceneRegistry } from "../src/spatial-core/scene-registry";
import { rotateTransform, scaleTransform, translateTransform } from "../src/spatial-core/transform";
import { IDENTITY_TRANSFORM, type SpatialEntity } from "../src/spatial-core/types";

const entity = (id: string, parentId?: string): SpatialEntity => ({
  id,
  name: id,
  kind: "box",
  color: "#45c9e8",
  parentId,
  transform: IDENTITY_TRANSFORM,
});

describe("Spatial transforms", () => {
  it("translates, rotates, and scales without mutating the input", () => {
    const moved = translateTransform(IDENTITY_TRANSFORM, [1, 2, 3]);
    const rotated = rotateTransform(moved, [0, Math.PI / 2, 0]);
    const scaled = scaleTransform(rotated, [2, 2, 2]);

    expect(scaled.position).toEqual([1, 2, 3]);
    expect(scaled.rotation[1]).toBeCloseTo(Math.PI / 2);
    expect(scaled.scale).toEqual([2, 2, 2]);
    expect(IDENTITY_TRANSFORM.position).toEqual([0, 0, 0]);
  });

  it("rejects invalid scale and non-finite transforms", () => {
    expect(() => scaleTransform(IDENTITY_TRANSFORM, [1, 0, 1])).toThrow();
    expect(() => translateTransform(IDENTITY_TRANSFORM, [0, Number.NaN, 0])).toThrow();
  });
});

describe("SceneRegistry", () => {
  it("registers entities and returns defensive copies", () => {
    const registry = new SceneRegistry();
    registry.addEntity(entity("root"));
    const retrieved = registry.getEntity("root");
    retrieved?.transform.position.splice(0, 1, 99);

    expect(registry.getEntity("root")?.transform.position).toEqual([0, 0, 0]);
  });

  it("enforces parent existence and safe recursive removal", () => {
    const registry = new SceneRegistry();
    expect(() => registry.addEntity(entity("orphan", "missing"))).toThrow();
    registry.addEntity(entity("root"));
    registry.addEntity(entity("child", "root"));
    expect(() => registry.removeEntity("root")).toThrow();
    registry.removeEntity("root", true);
    expect(registry.listEntities()).toHaveLength(0);
  });

  it("rejects duplicate entity identifiers", () => {
    const registry = new SceneRegistry();
    registry.addEntity(entity("same"));
    expect(() => registry.addEntity(entity("same"))).toThrow();
  });
});
