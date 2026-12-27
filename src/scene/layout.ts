import type { Vec3 } from "../spatial-core/types";

// An ellipse facing the default camera, with a second depth layer for crowded pages.
export function radial(index: number, count: number): Vec3 {
  const angle = (2 * Math.PI * index) / count - Math.PI / 2;
  return [3.62 * Math.cos(angle), 2.15 * Math.sin(angle), Math.sin(2 * angle) * 0.75];
}
