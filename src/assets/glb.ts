import { Box3, Group, LoadingManager, Mesh, Vector3, type Object3D } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const GLB_LIMIT = 12 * 1024 * 1024;
const invalid = "Tệp GLB không hợp lệ hoặc vượt giới hạn hình học.";
function check(ok: unknown): asserts ok {
  if (!ok) throw new Error(invalid);
}
const count = (x: unknown, max: number) => Number.isSafeInteger(x) && Number(x) >= 0 && Number(x) <= max;

// The viewer accepts static, self-contained geometry only. Reject unsupported features before GLTFLoader allocates buffers.
export function inspectGLB(data: ArrayBuffer) {
  check(data.byteLength >= 32 && data.byteLength <= GLB_LIMIT);
  const view = new DataView(data);
  const at = (i: number) => view.getUint32(i, true);
  const end = 20 + at(12);
  check(at(0) === 0x46546c67 && at(4) === 2 && at(8) === data.byteLength && at(16) === 0x4e4f534a);
  check(
    end % 4 === 0 &&
      end <= 1024 * 1024 &&
      end + 8 <= data.byteLength &&
      at(end + 4) === 0x004e4942 &&
      end + 8 + at(end) === data.byteLength,
  );
  const json = JSON.parse(
    new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(data, 20, end - 20)),
    (key, value) => {
      if (
        ["uri", "extensions", "__proto__", "constructor", "prototype", "sparse", "targets"].includes(key)
      )
        throw new Error("Chỉ nhận GLB tĩnh, tự chứa, không có liên kết hoặc phần mở rộng.");
      return value;
    },
  );
  check(
    json?.asset?.version === "2.0" &&
      Array.isArray(json.buffers) &&
      json.buffers.length === 1 &&
      count(json.buffers[0].byteLength, at(end)),
  );
  for (const field of ["textures", "images", "animations", "skins", "cameras", "extensionsRequired"]) {
    if (json[field]?.length)
      throw new Error("Hãy xuất GLB tĩnh chỉ có hình học và vật liệu màu, không kèm ảnh hoặc hoạt ảnh.");
  }
  for (const name of ["nodes", "scenes", "meshes", "accessors", "bufferViews"]) {
    check(Array.isArray(json[name]) && json[name].length > 0 && json[name].length <= 512);
  }
  check(json.nodes.length <= 128 && json.scenes.length === 1 && (json.scene ?? 0) === 0);
  const visited = new Set<number>();
  let vertices = 0,
    draws = 0;
  function visit(i: number, depth: number) {
    check(depth <= 32 && count(i, json.nodes.length - 1) && !visited.has(i));
    visited.add(i);
    const node = json.nodes[i];
    if (node.mesh !== undefined) {
      check(count(node.mesh, json.meshes.length - 1));
      const primitives = json.meshes[node.mesh].primitives;
      check(Array.isArray(primitives) && primitives.length > 0);
      for (const primitive of primitives) {
        check(++draws <= 128 && (primitive.mode ?? 4) === 4);
        const index = primitive.attributes?.POSITION;
        check(count(index, json.accessors.length - 1) && json.accessors[index].type === "VEC3");
        vertices += json.accessors[index].count;
        check(count(vertices, 300000));
      }
    }
    for (const child of node.children ?? []) visit(child, depth + 1);
  }
  for (const root of json.scenes[0].nodes) visit(root, 0);
  check(draws > 0);
  let total = 0;
  for (const b of json.bufferViews) {
    check(
      b.buffer === 0 &&
        count(b.byteOffset ?? 0, data.byteLength) &&
        count(b.byteLength, data.byteLength) &&
        (b.byteOffset ?? 0) + b.byteLength <= json.buffers[0].byteLength &&
        count(b.byteStride ?? 0, 252),
    );
    total += b.byteLength;
    check(total <= GLB_LIMIT * 2);
  }
  let elements = 0;
  for (const a of json.accessors) {
    check(
      count(a.bufferView, json.bufferViews.length - 1) &&
        count(a.count, 900000) &&
        count(a.byteOffset ?? 0, data.byteLength),
    );
    check(
      ["SCALAR", "VEC2", "VEC3", "VEC4"].includes(a.type) &&
        [5120, 5121, 5122, 5123, 5125, 5126].includes(a.componentType),
    );
    elements += a.count;
    check(elements <= 3000000);
  }
  return {
    vertices,
    draws,
    copyright: typeof json.asset.copyright === "string" ? json.asset.copyright.slice(0, 240) : "",
  };
}
export function disposeModel(object: Object3D) {
  object.traverse((mesh) => {
    if (mesh instanceof Mesh) {
      mesh.geometry.dispose();
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
        material.dispose();
    }
  });
}
export async function loadGLB(data: ArrayBuffer) {
  const info = inspectGLB(data);
  const manager = new LoadingManager();
  manager.setURLModifier(() => {
    throw new Error("Tài nguyên ngoài bị chặn.");
  });
  const { scene } = await new GLTFLoader(manager).parseAsync(data, "");
  try {
    const bounds = new Box3().setFromObject(scene, true);
    const length = bounds.getSize(new Vector3()).length();
    check(length > 0 && Number.isFinite(length));
    const root = new Group();
    scene.position.sub(bounds.getCenter(new Vector3()));
    root.add(scene);
    root.scale.setScalar(4 / length);
    return { object: root, info };
  } catch (error) {
    disposeModel(scene);
    throw error;
  }
}
