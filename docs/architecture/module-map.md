# Module Map

This is the intended logical map. G1 creates the initial app shell and documents future module boundaries; listed future modules are not represented as completed implementations.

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
