# HAI ĐẤT HOLO 3D

A modular 3D spatial environment for GitHub project visualization and multidomain scientific knowledge exploration.

> **Status:** G2 — Spatial Core implementation authored; CI validation pending.

## Vision

HOLO 3D combines two first-class spatial environments:

- **HOLO Project Space:** explore repositories, modules, directories, files, branches, commits, issues, pull requests, releases, dependencies, and project state in a spatial scene.
- **HOLO Knowledge Space:** explore structured and provenance-aware knowledge across mathematics, physics, chemistry, biology, language, audio, medicine, agriculture, engineering, environment, history, and other domains.

The initial product is a 3D interface rendered on a conventional flat display. It is not an optical hologram; optical projection and AR/VR require compatible hardware and are future extensions.

## Current milestone

### G2 — Spatial Core

- Stable spatial entity and transform contracts.
- Scene registry with duplicate-ID, parent-reference, and safe-removal checks.
- Immutable translation, rotation, and scale operations.
- Shared React Three Fiber scene renderer.
- Selectable 3D entities and basic axis translation controls.
- Orbit camera: rotate, pan, and zoom.
- Unit tests for core transform and registry behavior.

See [G2 plan](docs/roadmap/G2-spatial-core.md) and [Architecture](docs/architecture/overview.md).

## Bản chiếu Sun · tùy chọn

Phong cảnh tổng hợp trên màn hình và một biểu trưng hình học chỉ đọc từ tệp cục bộ Sun (tối đa 8 KiB). Không điều khiển Sun, không dùng cảm biến, không mô tả sự sống thật hay hologram quang học. [Hợp đồng và hướng dẫn](docs/architecture/sun-projection.md).

## Proposed baseline

- TypeScript, React, Vite
- Three.js with React Three Fiber for scene composition
- WebGL 2 baseline; WebGPU as an optional future renderer
- glTF/GLB as the preferred interoperable 3D asset format
- Modular Monolith architecture with explicit module boundaries

## Development

Prerequisites: Node.js 20+ and npm.

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm test
```

## Project principles

1. Evidence before claims: no fabricated repository state, scientific facts, API behavior, or test results.
2. Traceability: assets and knowledge records must preserve source, license, and provenance metadata.
3. Modular boundaries: Project Space and Knowledge Space share a Spatial Core; domain logic remains separated.
4. Progressive performance: support low-end devices through quality tiers, lazy loading, and scene budgets.
5. Accessibility: provide non-gesture controls and readable alternatives to spatial-only content.
6. Security: integrations use least privilege; secrets never enter source control.

## License

Apache-2.0. See [LICENSE](LICENSE).

## Changelog

- **2026-12-21 — G1:** repository bootstrap, architecture outline, module map, Git workflow, roadmap, starter application, and CI workflow.
- **2026-12-21 — G2:** spatial contracts, scene registry, immutable transform operations, camera controls, selectable scene entities, axis translation UI, and core tests authored. CI execution remains to be verified.
