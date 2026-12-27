# Module Map

This is the intended logical map. See [0.2 scope and remaining work](../roadmap/workspaces.md) for implemented features and limitations at each gate.

| Module | Responsibility | Gate |
|---|---|---|
| app-shell | Startup, routes, layout, error boundaries | G1 |
| spatial-core | Scene lifecycle, object registry, camera, interactions contracts | G2 |
| renderer-three | Three.js/R3F implementation adapter | G2 |
| interaction | Pointer/keyboard interactions, selection, transforms | G3 |
| visual-system | Materials, lighting presets, labels, visual tokens | G4 |
| project-space | Repository/project entities and GitHub adapter | G5 |
| knowledge-space | Domain catalog, knowledge graph and provenance | G6 |
| asset-pipeline | Media intake, validation, image-to-3D workflows | G7 |
| scientific-visualization | Data-driven visual encodings | G8 |
| spatial-audio | Audio scene and spatial playback | G9 |
| gesture-input | Camera/gesture input adapter, with fallback controls | G10 |
| assistant | Evidence-linked natural-language scene assistance | G11 |
| xr-adapter | WebXR device integration, capability gating | G12 |

## Shared contracts (planned)
- `SpatialEntity`: stable ID, entity type, transform, parent reference, metadata.
- `AssetRecord`: asset ID, source/provenance, license, media type, format, checksum.
- `KnowledgeRecord`: record ID, domain, statements/data, source references, confidence/evidence fields.
- `ProjectRecord`: provider ID, repository identity, synchronized timestamp, access scope.

Contracts are to be implemented with validation before external or user-supplied records are accepted.


## Source locations in 0.2

- `src/App.tsx` and `src/editor` host navigation, scene history and inspector state.
- `src/spatial-core` owns spatial contracts, registry and transform operations.
- `src/scene` projects entities, links and captions into a shared R3F viewport. The Sun viewer reuses the core mesh renderer with its own read-only controls.
- `src/project-space` holds the public GitHub adapter and pinned snapshot. `src/knowledge-space` contains the independent reference catalog and local query logic.
- `src/assets` processes user-selected models and audio. `src/sun-projection` accepts its own bounded JSON contract only.
