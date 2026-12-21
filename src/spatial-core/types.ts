export type Vec3 = readonly [number, number, number];

export interface SpatialTransform {
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
}

export interface SpatialEntity {
  id: string;
  name: string;
  kind: "box" | "sphere" | "icosahedron";
  transform: SpatialTransform;
  parentId?: string;
  color: string;
}

export interface SceneDefinition {
  id: string;
  name: string;
  entityIds: string[];
}

export const IDENTITY_TRANSFORM: SpatialTransform = {
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};
