import type { RefObject } from "react";
import type { SpatialEntity } from "../spatial-core/types";
import type { Object3D } from "three";

export type CameraCommand =
  "home" | "focus" | "left" | "right" | "near" | "far" | "top" | "front" | "vr";
export interface SceneSpec {
  type: "studio" | "tree" | "units" | "planets" | "model";
  nodes: SpatialEntity[];
  edges?: [string, string][];
  selected: string;
  onSelect: (id: string) => void;
  object?: Object3D;
}
export interface WorldProps extends SceneSpec {
  lite: boolean;
  grid: boolean;
  spin: boolean;
  overlay: RefObject<HTMLDivElement>;
  controls: React.MutableRefObject<((command: CameraCommand) => void) | null>;
  report: (message: string) => void;
  onLost: () => void;
}
