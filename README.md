# HAI ĐẤT HOLO 3D

A modular 3D holographic spatial environment for GitHub project visualization and multidomain scientific knowledge exploration.

> **Status:** G1 — Foundation (initial scaffold)

## Vision

HOLO 3D combines two first-class spatial environments:

- **HOLO Project Space:** explore repositories, modules, directories, files, branches, commits, issues, pull requests, releases, dependencies, and project state in a spatial scene.
- **HOLO Knowledge Space:** explore structured and provenance-aware knowledge across mathematics, physics, chemistry, biology, language, audio, medicine, agriculture, engineering, environment, history, and other domains.

The initial product is a 3D interface rendered on a conventional flat display. It is not an optical hologram; optical projection and AR/VR require compatible hardware and are future extensions.

## G1 Foundation

G1 establishes the project structure, engineering decisions, quality gates, and a minimal browser application scaffold. The first runnable scene is intentionally small; domain integrations and advanced spatial interaction are later milestones.

## Proposed baseline

- TypeScript, React, Vite
- Three.js with React Three Fiber for scene composition
- WebGL 2 baseline; WebGPU as an optional future renderer
- glTF/GLB as the preferred interoperable 3D asset format
- Modular Monolith architecture with explicit module boundaries

See [Architecture](docs/architecture/overview.md), [G1 plan](docs/roadmap/G1-foundation.md), and [Git workflow](docs/engineering/git-workflow.md).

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

- **2026-12-21 — G1 initial foundation:** repository bootstrap, architecture outline, module map, Git workflow, roadmap, and starter application/tooling configuration.
