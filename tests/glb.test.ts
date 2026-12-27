import { describe, expect, it } from "vitest";
import { inspectGLB, loadGLB, disposeModel } from "../src/assets/glb";

function triangle(override: Record<string, unknown> = {}) {
  const json = JSON.stringify({
    asset: { version: "2.0", copyright: "Fixture" },
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [1, 1, 0] },
    ],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    buffers: [{ byteLength: 36 }],
    ...override,
  });
  const text = new TextEncoder().encode(json.padEnd(Math.ceil(json.length / 4) * 4, " "));
  const bytes = new ArrayBuffer(text.length + 28 + 36);
  new Uint32Array(bytes, 0, 5).set([0x46546c67, 2, bytes.byteLength, text.length, 0x4e4f534a]);
  new Uint8Array(bytes, 20).set(text);
  new Uint32Array(bytes, 20 + text.length, 2).set([36, 0x004e4942]);
  new Float32Array(bytes, 28 + text.length).set([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  return bytes;
}
describe("Local GLB intake", () => {
  it("loads, centers and releases a real triangle", async () => {
    const model = await loadGLB(triangle());
    expect(model.info).toEqual({ draws: 1, vertices: 3, copyright: "Fixture" });
    expect(model.object.children[0].position.x).toBeCloseTo(-0.5);
    disposeModel(model.object);
  });
  it("rejects broken sizes, cycles, nonlocal content and over-budget counts", () => {
    expect(() => inspectGLB(new ArrayBuffer(16))).toThrow();
    for (const invalid of [
      { nodes: [{ children: [0] }] },
      { buffers: [{ byteLength: 36, uri: "https://example.org/data" }] },
      { accessors: [{ count: 100000000, type: "VEC3" }] },
      { textures: [{}] },
      { bufferViews: [{ buffer: 0, byteLength: 50000 }] },
    ]) {
      expect(() => inspectGLB(triangle(invalid))).toThrow();
    }
  });
});
