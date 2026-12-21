# ADR-0001: Modular Monolith

- **Status:** Accepted for initial development
- **Date:** 2026-12-21

## Context
HOLO 3D has two broad first-class spaces (Project Space and Knowledge Space) with shared scene/rendering/interaction needs. Starting with distributed services would add operational and integration complexity before boundaries or scale are evidenced.

## Decision
Build the first increments as a Modular Monolith: one web application, modular source boundaries, shared typed contracts, and adapters for external systems. Use TypeScript, React, Vite, Three.js and React Three Fiber as the initial browser stack. WebGL 2 is the baseline; WebGPU and WebXR are optional, capability-gated extensions.

## Consequences
- Simpler local development, deployment, and early integration.
- Boundaries must be enforced through folder ownership, imports, and tests.
- Modules can be extracted later if real scaling/team constraints arise.
- Renderer and provider adapters reduce coupling.
- Technology choice is an initial baseline, subject to benchmark and compatibility review during G2.
