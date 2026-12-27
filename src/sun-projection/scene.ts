import { SceneRegistry } from "../spatial-core/scene-registry";
import { IDENTITY_TRANSFORM, type SpatialEntity, type Vec3 } from "../spatial-core/types";
import type { SunProjection } from "./contract";

export const SUN_SHAPE_ID = "sun-display-shape";
export const SUN_SCENE_ID = "sun-projection-scene";
export const projectionState = (snapshot: SunProjection): string =>
  snapshot.stopped ? "Đã dừng" : snapshot.resting ? "Đang nghỉ" : "Đang hoạt động";

function shape(
  id: string, name: string, kind: SpatialEntity["kind"], color: string,
  position: Vec3, scale: Vec3,
): SpatialEntity {
  return { id, name, kind, color, transform: { ...IDENTITY_TRANSFORM, position, scale } };
}

// An invented landscape: no coordinates, sensor readings, biological or climate inference.
// All geometry has fixed, local IDs and bounds; only the symbolic marker's color
// responds to the explicitly labelled state in the imported snapshot.
export function createSunScene(snapshot: SunProjection | null): SceneRegistry {
  const registry = new SceneRegistry();
  const entities: SpatialEntity[] = [
    shape("bank-west", "Bờ cỏ phía tây", "box", "#497c4c", [-3.3, -0.25, 0], [5.7, 0.5, 12]),
    shape("bank-east", "Bờ cỏ phía đông", "box", "#497c4c", [3.3, -0.25, 0], [5.7, 0.5, 12]),
    shape("river", "Dòng sông mô phỏng", "box", "#3c96b6", [0, -0.35, 0], [1.5, 0.4, 12]),
    shape("walkway", "Lối qua sông", "box", "#b9a481", [0, 0.14, 1.7], [2.7, 0.22, 1.0]),
    shape("platform", "Bệ trưng bày", "box", "#c8cbbe", [3.1, 0.15, 0.7], [2.7, 0.3, 2.7]),
  ];
  for (const [i, x, z] of [[0,-4,-3],[1,-2,-4],[2,4,-4],[3,5,-2],[4,-4,3],[5,4,4]]) {
    entities.push(shape(`tree-trunk-${i}`, `Thân cây mô hình ${i}`, "box", "#795a40", [x, 0.5, z], [0.22, 1, 0.22]));
    entities.push(shape(`tree-canopy-${i}`, `Tán cây mô hình ${i}`, "sphere", "#285e49", [x, 1.5, z], [0.7, 0.85, 0.7]));
  }
  if (snapshot) {
    const color = snapshot.stopped ? "#aab2b7" : snapshot.resting ? "#88bdc6" : "#f7bf53";
    entities.push(shape(SUN_SHAPE_ID, "Sun — biểu trưng hiển thị, không sống", "icosahedron",
      color, [3.1, 1.6, 0.7], [0.9, 0.9, 0.9]));
    entities.push(shape("sun-marker-core", "Lõi biểu trưng", "sphere",
      color, [3.1, 1.6, 0.7], [0.40, 0.40, 0.40]));
  }
  for (const entity of entities) registry.addEntity(entity);
  registry.addScene({ id: SUN_SCENE_ID, name: "Phong cảnh tổng hợp · bản chiếu Sun", entityIds: entities.map(e => e.id) });
  return registry;
}
