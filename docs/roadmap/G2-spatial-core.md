# G2 — Spatial Core

## Objective
Introduce a renderer-independent spatial domain core and connect it to the browser scene. The core owns entity identity, hierarchy, transforms, and scene registration; React Three Fiber remains the rendering adapter.

## Deliverables
- [x] Stable spatial entity and transform contracts
- [x] Scene/entity registry with duplicate-ID and parent validation
- [x] Immutable translate, rotate, and scale operations
- [x] Hierarchical removal with explicit recursive behavior
- [x] Orbit camera controls (rotate, pan, zoom)
- [x] Selectable scene entities and basic transform controls in the preview
- [x] Unit tests for transform and registry invariants
- [x] Execute typecheck, tests, and production build in CI and inspect a passing run
- [ ] Benchmark the scene on the low-end target device

## Architecture rules
- Spatial Core has no React or Three.js dependency in its domain contracts, registry, or transform math.
- Renderer components translate core entities into Three.js meshes.
- Entity IDs are stable identifiers; names are display labels only.
- Transform operations return new values and never mutate their input.
- Parent references must resolve before an entity is registered.
- Removing an entity with children requires explicit recursive removal.

## Acceptance criteria
- Core unit tests pass.
- The application renders multiple registered entities.
- Users can select an entity, move it along an axis, and orbit/pan/zoom the camera.
- Project Space and Knowledge Space can consume the same core contracts without importing each other's internals.

## Out of scope
Physics simulation, constraints/IK, collaborative synchronization, persistent scene storage, asset ingestion, scientific domain models, gesture recognition, and AR/VR.

## Gate status
The [G2 validation run](https://github.com/Form997/HOLO-3D/actions/runs/50732419815) passed. Hardware benchmarking remains open. See [workspace scope](workspaces.md) for the next implementation.
