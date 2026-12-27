import { SceneRegistry } from "../spatial-core/scene-registry";
import { rotateTransform, scaleTransform, translateTransform } from "../spatial-core/transform";
import {
  IDENTITY_TRANSFORM,
  type SpatialEntity,
  type SpatialTransform,
  type Vec3,
} from "../spatial-core/types";

export const MAX_OBJECTS = 24;
export const MAX_BYTES = 65536;
export const FORMAT = "holo-scene/1";
export const tools = ["position", "rotation", "scale"] as const;
export type Tool = (typeof tools)[number];
export type Axis = 0 | 1 | 2;

export function shape(
  id: string,
  name: string,
  kind: SpatialEntity["kind"],
  color: string,
  position: Vec3,
  size = 1,
): SpatialEntity {
  return {
    id,
    name,
    kind,
    color,
    transform: {
      ...IDENTITY_TRANSFORM,
      position,
      scale: [size, size, size],
    },
  };
}

export function initialScene(): SpatialEntity[] {
  return [
    shape("core", "Lõi không gian", "icosahedron", "#47e8ff", [0, 0, 0]),
    shape("project", "Dự án", "box", "#a794ff", [-3.25, -0.52, 0.8], 0.78),
    shape("knowledge", "Tri thức", "sphere", "#ffb55c", [3.25, -0.52, 0.8], 0.78),
  ];
}

function validTransform(value: SpatialTransform) {
  return tools.every((key) => {
    const v = value?.[key];
    return (
      Array.isArray(v) &&
      v.length === 3 &&
      v.every(
        (n) =>
          typeof n === "number" &&
          Number.isFinite(n) &&
          (key === "scale" ? n >= 0.1 && n <= 5 : Math.abs(n) <= 100),
      )
    );
  });
}

// Only flat, bounded geometry belongs to the editable scene. Sun and files have separate readers.
export function parseScene(json: string): SpatialEntity[] {
  if (new TextEncoder().encode(json).length > MAX_BYTES) throw new Error("Tệp vượt quá 64 KiB.");
  const raw = JSON.parse(json);
  if (
    raw?.format !== FORMAT ||
    !Array.isArray(raw.entities) ||
    raw.entities.length < 1 ||
    raw.entities.length > MAX_OBJECTS
  ) {
    throw new Error("Cần tệp holo-scene/1 có từ 1 đến 24 vật thể.");
  }
  const registry = new SceneRegistry();
  for (const item of raw.entities) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^[a-z0-9_-]{1,48}$/i.test(item.id) ||
      typeof item.name !== "string" ||
      !item.name.trim() ||
      item.name.length > 60 ||
      !["box", "sphere", "icosahedron"].includes(item.kind) ||
      typeof item.color !== "string" ||
      !/^#[a-f0-9]{6}$/i.test(item.color) ||
      !validTransform(item.transform) ||
      "parentId" in item
    ) {
      throw new Error("Vật thể hoặc tọa độ không hợp lệ.");
    }
    const { id, name, kind, color, transform } = item;
    if (registry.getEntity(id)) throw new Error("Mã vật thể trùng nhau.");
    registry.addEntity({ id, name, kind, color, transform });
  }
  return registry.listEntities();
}

export interface Snapshot {
  items: SpatialEntity[];
  id: string;
}
export interface History {
  past: Snapshot[];
  current: Snapshot;
  future: Snapshot[];
}
export const start = (): History => ({
  past: [],
  current: { items: initialScene(), id: "core" },
  future: [],
});

export type Edit =
  | { type: "undo" | "redo" | "remove" | "reset" | "duplicate" | "restore" }
  | { type: "load"; items: SpatialEntity[] }
  | { type: "select"; id: string }
  | { type: "change"; key: Tool; axis: Axis; value: number }
  | { type: "style"; color?: string; name?: string };

function change(t: SpatialTransform, key: Tool, axis: Axis, value: number): SpatialTransform {
  const v: [number, number, number] = [0, 0, 0];
  if (key === "scale") {
    if (!(value >= 0.1 && value <= 5)) return t;
    v.fill(1);
    v[axis] = value / t.scale[axis];
    const scaled = scaleTransform(t, v);
    return { ...scaled, scale: scaled.scale.map((n) => +n.toFixed(4)) as [number, number, number] };
  }
  v[axis] = value - t[key][axis];
  if (!Number.isFinite(value) || Math.abs(value) > 100) return t;
  return key === "position" ? translateTransform(t, v) : rotateTransform(t, v);
}

export function edit(state: History, action: Edit): History {
  const { past, current, future } = state;
  const { items, id } = current;
  function commit(next: SpatialEntity[], selected = id): History {
    return { current: { items: next, id: selected }, past: [...past.slice(-49), current], future: [] };
  }
  const original = items.find((e) => e.id === id)!;
  switch (action.type) {
    case "select":
      return items.some((e) => e.id === action.id)
        ? { ...state, current: { items, id: action.id } }
        : state;
    case "undo":
      return past.length
        ? { past: past.slice(0, -1), current: past.at(-1)!, future: [current, ...future] }
        : state;
    case "redo":
      return future.length
        ? { past: [...past, current], current: future[0], future: future.slice(1) }
        : state;
    case "restore":
      return commit(initialScene(), "core");
    case "load":
      return commit(action.items, action.items[0].id);
    case "remove": {
      if (items.length === 1) return state;
      const rest = items.filter((e) => e.id !== id);
      return commit(rest, rest[0].id);
    }
    case "duplicate": {
      if (items.length >= MAX_OBJECTS) return state;
      let i = 1;
      while (items.some((e) => e.id === "obj-" + i)) i++;
      const copy = {
        ...original,
        id: "obj-" + i,
        name: original.name.slice(0, 51) + " · " + i,
        transform: translateTransform(original.transform, [
          original.transform.position[0] > 98 ? -1 : 1,
          0,
          0,
        ]),
      };
      return commit([...items, copy], copy.id);
    }
    case "reset": {
      const transform = initialScene().find((e) => e.id === id)?.transform ?? IDENTITY_TRANSFORM;
      return commit(items.map((e) => (e.id === id ? { ...e, transform } : e)));
    }
    case "style": {
      const name = action.name?.trim().slice(0, 60) || original.name;
      const color = action.color ?? original.color;
      if (name === original.name && color === original.color) return state;
      return commit(items.map((e) => (e.id === id ? { ...e, name, color } : e)));
    }
    case "change": {
      if (action.value === original.transform[action.key][action.axis]) return state;
      const transform = change(original.transform, action.key, action.axis, action.value);
      if (transform === original.transform) return state;
      return commit(items.map((e) => (e.id === id ? { ...e, transform } : e)));
    }
  }
}
