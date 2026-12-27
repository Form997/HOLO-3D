import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DEFAULT_TARGET = [0, 0, 0] as const;

export function CameraControls({ target = DEFAULT_TARGET }: { target?: readonly [number, number, number] }) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.target.set(...target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    let frame = 0;
    const update = () => {
      controls.update();
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frame);
      controls.dispose();
    };
  }, [camera, gl, target]);

  return null;
}
