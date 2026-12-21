import type { SpatialTransform, Vec3 } from "./types";

function assertFiniteVector(vector: Vec3, label: string): void {
  if (vector.some((value) => !Number.isFinite(value))) {
    throw new Error(`${label} must contain only finite numbers`);
  }
}

export function translateTransform(
  transform: SpatialTransform,
  delta: Vec3,
): SpatialTransform {
  assertFiniteVector(delta, "Translation");
  return {
    ...transform,
    position: [
      transform.position[0] + delta[0],
      transform.position[1] + delta[1],
      transform.position[2] + delta[2],
    ],
  };
}

export function rotateTransform(
  transform: SpatialTransform,
  deltaRadians: Vec3,
): SpatialTransform {
  assertFiniteVector(deltaRadians, "Rotation");
  return {
    ...transform,
    rotation: [
      transform.rotation[0] + deltaRadians[0],
      transform.rotation[1] + deltaRadians[1],
      transform.rotation[2] + deltaRadians[2],
    ],
  };
}

export function scaleTransform(
  transform: SpatialTransform,
  factors: Vec3,
): SpatialTransform {
  assertFiniteVector(factors, "Scale");
  if (factors.some((factor) => factor <= 0)) {
    throw new Error("Scale factors must be greater than zero");
  }
  return {
    ...transform,
    scale: [
      transform.scale[0] * factors[0],
      transform.scale[1] * factors[1],
      transform.scale[2] * factors[2],
    ],
  };
}
