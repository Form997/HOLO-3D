import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Vec3 } from "./types";

const DEFAULT_TARGET = [0, 0, 0] as const;

export function CameraControls({
  target = DEFAULT_TARGET,
  position,
}: {
  target?: Vec3;
  position?: Vec3;
}) {
  const { camera, gl, invalidate } = useThree();

  useEffect(() => {
    if (position) camera.position.set(...position);
    const controls = new OrbitControls(camera, gl.domElement);
    controls.target.set(...target);
    controls.minDistance = 2;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener("change", invalidateScene);
    function invalidateScene() {
      invalidate();
    }
    controls.update();
    invalidate();
    return () => {
      controls.removeEventListener("change", invalidateScene);
      controls.dispose();
    };
  }, [camera, gl, invalidate, target, position]);

  return null;
}
