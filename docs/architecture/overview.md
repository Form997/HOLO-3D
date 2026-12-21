# Architecture Overview — G1

## System shape

HOLO 3D uses a **Modular Monolith** for the first product increments. One deployable browser application hosts modules behind explicit boundaries; splitting services is deferred until measurable scaling or ownership needs justify it.

```mermaid
flowchart TD
  UI[Application Shell] --> PS[HOLO Project Space]
  UI --> KS[HOLO Knowledge Space]
  PS --> SC[Shared Spatial Core]
  KS --> SC
  SC --> R[Renderer Adapter: R3F / Three.js]
  SC --> IE[Interaction Engine]
  SC --> AS[Asset & Provenance Registry]
  PS --> GH[GitHub Integration Adapter]
  KS --> DS[Domain Data Adapters]
  GH --> GAPI[GitHub API]
  DS --> DATA[Structured / Licensed Data Sources]
```

## First-class pillars

### HOLO Project Space
Spatial representations for repositories, modules, folders, files, branches, commits, issues, pull requests, releases, dependencies, and status. Integration must use explicit scopes and least-privilege credentials; no secrets in browser bundles or repository files.

### HOLO Knowledge Space
Domain-aware spatial scenes for mathematics, physics, chemistry, biology, language, audio, medicine, agriculture, engineering, environment, history/culture, and other future domains. Content records must carry source and license/provenance metadata. Scientific claims should be linked to verifiable sources.

## Shared Spatial Core responsibilities
- Scene lifecycle and scene registry
- Camera and viewport controls
- Spatial object identity, hierarchy, and transforms
- Interaction routing (pointer, keyboard; gesture support later)
- Rendering abstraction and quality settings
- Asset registry and provenance metadata
- Labels, annotations, search/navigation hooks
- Performance budgets and telemetry interfaces

## Boundary rules
- Domain modules must not reach into another module's internals.
- Shared contracts belong in `packages/contracts` (future extraction; currently documented).
- External systems are accessed through adapters.
- UI presentation must not own persistence or domain rules.
- Scene entities require stable IDs; display labels are not identifiers.

## Rendering strategy
WebGL 2 is the baseline for broad browser support. WebGPU is optional and must be capability-gated. Three.js / React Three Fiber is the initial renderer implementation; an adapter boundary prevents renderer details from leaking into domain modules.

## Device/performance strategy
Use scalable scene complexity, lazy-loaded assets, instancing where suitable, texture limits, and quality tiers. G1 only provides a starter scene; device benchmarks and scene budgets are scheduled for later gates.

## Security, data and accessibility
- Never commit API tokens, credentials, or user data.
- GitHub access should be mediated by a backend/proxy for privileged scopes; public-read features can start without secrets.
- Assets require source URL/identifier, author/provider, license, acquisition date, and modification notes when applicable.
- Keyboard and non-spatial alternatives must accompany gesture-first features.
- Do not label screen-rendered 3D as true optical holography.
