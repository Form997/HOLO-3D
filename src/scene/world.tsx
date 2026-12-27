import { pointerEvents } from "../spatial-core/pointer-events";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Dots, Field, Glow, Halo, Hologram } from "./holograms";
import type { SceneSpec, WorldProps } from "./types";
import type { SpatialEntity } from "../spatial-core/types";

const center = new T.Vector3(0, -0.22, 0);
function Rig({ nodes, selected, overlay, controls, type, spin, report, onLost }: WorldProps) {
  const { camera, gl, invalidate, size } = useThree();
  const orbit = useRef<OrbitControls>();
  const vector = useMemo(() => new T.Vector3(), []);
  const up = useMemo(() => new T.Vector3(), []);
  const distance = Math.max(
    type === "studio" ? 8.7 : 10.4,
    (14.1 * size.height) / Math.max(1, size.width),
  );
  const initial = useMemo(
    () => new T.Vector3(0, 0.27, 1).normalize().multiplyScalar(distance),
    [distance],
  );

  useLayoutEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    orbit.current = c;
    c.minDistance = 0.8;
    c.maxDistance = Math.max(75, distance * 3);
    c.maxPolarAngle = Math.PI * 0.96;
    c.zoomToCursor = true;
    c.target.copy(center);
    camera.position.copy(initial).add(center);
    const refresh = () => invalidate();
    c.addEventListener("change", refresh);
    c.update();
    const lost = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    invalidate();
    return () => {
      c.removeEventListener("change", refresh);
      gl.domElement.removeEventListener("webglcontextlost", lost);
      c.dispose();
    };
  }, [camera, initial, invalidate, gl, onLost, distance, type]);

  useEffect(() => {
    const c = orbit.current!;
    controls.current = (cmd) => {
      const delta = camera.position.clone().sub(c.target);
      if (cmd === "home" || cmd === "front" || cmd === "top") {
        c.target.copy(center);
        delta.copy(
          cmd === "home"
            ? initial
            : cmd === "top"
              ? new T.Vector3(0, distance, 0.001)
              : new T.Vector3(0, 0, distance),
        );
      } else if (cmd === "focus") {
        const e = nodes.find((item) => item.id === selected);
        if (!e) return;
        c.target.set(...e.transform.position);
        delta.setLength(Math.max(2.5, Math.max(...e.transform.scale) * 5.2));
      } else if (cmd === "near" || cmd === "far") {
        delta.multiplyScalar(cmd === "near" ? 0.8 : 1.25);
      } else if (cmd === "vr") {
        const enter = async () => {
          if (!navigator.xr || !(await navigator.xr.isSessionSupported("immersive-vr"))) {
            report("Trình duyệt hoặc thiết bị chưa hỗ trợ VR.");
            return;
          }
          const session = await navigator.xr.requestSession("immersive-vr");
          gl.xr.setReferenceSpaceType("local");
          try {
            await gl.xr.setSession(session);
          } catch (error) {
            await session.end();
            throw error;
          }
        };
        void enter().catch(() => report("Không mở được VR. Hãy kiểm tra kính và quyền truy cập."));
        return;
      } else delta.applyAxisAngle(new T.Vector3(0, 1, 0), cmd === "left" ? -Math.PI / 8 : Math.PI / 8);
      camera.position.copy(c.target).add(delta);
      c.update();
      invalidate();
    };
    return () => {
      controls.current = null;
    };
  }, [controls, camera, nodes, selected, distance, initial, gl, invalidate, report]);

  // Project into the DOM only when Three draws a frame. Hide colliding captions, keeping selection first.
  useFrame((_, dt) => {
    if (gl.xr.isPresenting) return;
    const c = orbit.current;
    if (c && spin) {
      c.autoRotate = true;
      c.autoRotateSpeed = 1.6;
      c.update(Math.min(0.06, dt));
      c.autoRotate = false;
      invalidate();
    }
    const labels = overlay.current?.children;
    if (!labels) return;
    camera.updateMatrixWorld();
    const taken: Array<[number, number, number]> = [];
    const order = nodes
      .map((_, i) => i)
      .sort((a, b) => Number(nodes[b].id === selected) - Number(nodes[a].id === selected));
    for (const i of order) {
      const el = labels[i] as HTMLElement | undefined;
      if (!el) continue;
      const e = nodes[i];
      vector.set(...e.transform.position);
      const s = Math.max(...e.transform.scale);
      const pad = type === "studio" ? 1.38 : type === "model" ? 1.6 : 1.12;
      vector.addScaledVector(up.setFromMatrixColumn(camera.matrixWorld, 1), s * pad);
      vector.project(camera);
      const x = ((vector.x + 1) * size.width) / 2,
        y = ((1 - vector.y) * size.height) / 2 - 13;
      const half = el.offsetWidth / 2;
      const hide =
        vector.z > 1 ||
        vector.z < -1 ||
        x < 0 ||
        x > size.width ||
        y < 22 ||
        y > size.height ||
        taken.some(([a, b, w]) => Math.abs(x - a) < half + w + 4 && Math.abs(y - b) < 31);
      el.style.visibility = hide ? "hidden" : "visible";
      if (!hide) {
        el.style.transform =
          "translate(" +
          Math.max(3, Math.min(x - half, size.width - 2 * half - 3)) +
          "px," +
          (y - 22) +
          "px)";
        taken.push([x, y, half]);
      }
    }
  });
  return null;
}

function Links({ nodes, edges, selected, type }: SceneSpec) {
  const positions = useMemo(() => {
    const points = new Map(nodes.map((n) => [n.id, new T.Vector3(...n.transform.position)]));
    const base: number[] = [],
      active: number[] = [];
    for (const [a, b] of edges ?? []) {
      const p = points.get(a),
        q = points.get(b);
      if (!p || !q) continue;
      const mid = p.clone().lerp(q, 0.5);
      mid.y += type === "studio" ? -0.82 : 0.22;
      const path = new T.QuadraticBezierCurve3(p, mid, q).getPoints(32);
      const output = selected === a || selected === b ? active : base;
      for (let i = 1; i < path.length; i++) output.push(...path[i - 1].toArray(), ...path[i].toArray());
    }
    return [base, active].map((p) => ({
      key: T.MathUtils.generateUUID(),
      data: new T.Float32BufferAttribute(p, 3),
    }));
  }, [nodes, edges, selected, type]);
  return (
    <>
      {positions.map(
        ({ data, key }, i) =>
          data.count > 0 && (
            <group key={key}>
              <lineSegments>
                <bufferGeometry>
                  <primitive attach="attributes-position" object={data} />
                </bufferGeometry>
                <lineBasicMaterial
                  transparent
                  opacity={i ? 0.68 : 0.44}
                  color={i ? "#72e9ff" : "#6596bf"}
                />
              </lineSegments>
              <Dots data={data} size={0.032} color={i ? "#89edff" : "#759cc0"} />
            </group>
          ),
      )}
    </>
  );
}

function GraphNode({
  entity,
  active,
  type,
}: {
  entity: SpatialEntity;
  active: boolean;
  type: SceneSpec["type"];
}) {
  const { color, kind, id } = entity;
  return (
    <>
      <Glow size={active ? 4.8 : 3.6} color={color} alpha={active ? 0.72 : 0.36} />
      <mesh rotation={kind === "box" ? [0.2, 0.5, 0.03] : [0, 0, 0]}>
        {kind === "box" ? (
          <boxGeometry args={[1.44, 1.44, 1.44]} />
        ) : kind === "sphere" ? (
          <sphereGeometry args={[1, 32, 24]} />
        ) : (
          <icosahedronGeometry args={[1, 1]} />
        )}
        <meshStandardMaterial
          roughness={0.52}
          metalness={0.18}
          color={color}
          emissive={color}
          emissiveIntensity={id === "sun" ? 1 : 0.23}
          flatShading={kind !== "sphere"}
        />
      </mesh>
      {type === "planets" && id === "saturn" && (
        <mesh rotation={[1.23, -0.5, 0]}>
          <ringGeometry args={[1.22, 1.8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.67} side={T.DoubleSide} />
        </mesh>
      )}
      {active && (
        <mesh rotation={[1.24, 0, 0]}>
          <torusGeometry args={[1.39, 0.03, 6, 64]} />
          <meshBasicMaterial color="#adfaff" />
        </mesh>
      )}
    </>
  );
}

function Contents(props: WorldProps) {
  const { type, nodes, selected, lite, grid, onSelect, object } = props;
  const gl = useThree((s) => s.gl);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const [xr, setXr] = useState(false);
  useEffect(() => {
    const start = () => setXr(true),
      end = () => setXr(false);
    gl.xr.addEventListener("sessionstart", start);
    gl.xr.addEventListener("sessionend", end);
    return () => {
      gl.xr.removeEventListener("sessionstart", start);
      gl.xr.removeEventListener("sessionend", end);
    };
  }, [gl]);
  return (
    <>
      <Rig {...props} />
      <fogExp2 attach="fog" args={["#081120", Math.min(0.044, 0.026 * aspect)]} />
      <ambientLight intensity={0.86} />
      <directionalLight position={[-4, 7, 4]} intensity={2.1} />
      <directionalLight color="#86cfff" position={[3, 2, -4]} intensity={2.6} />
      <group position={xr ? [0, -0.18, -3.6] : [0, 0, 0]} scale={xr ? 0.46 : 1}>
        <Field lite={lite} grid={grid} />
        <Links {...props} />
        {nodes.map((e) => {
          const { position, rotation, scale } = e.transform;
          const active = selected === e.id;
          return (
            <group key={e.id}>
              {type === "studio" && (
                <group position={[position[0], -1.84, position[2]]}>
                  <Halo color={e.color} radius={Math.max(...scale) * 1.21} selected={active} />
                </group>
              )}
              <group
                position={position}
                rotation={[...rotation]}
                scale={scale}
                onClick={(event) => {
                  event.stopPropagation();
                  if (event.delta < 5) onSelect(e.id);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  gl.domElement.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  gl.domElement.style.cursor = "";
                }}
              >
                {type === "studio" ? (
                  <Hologram entity={e} lite={lite} />
                ) : type === "model" && object ? (
                  <primitive object={object} />
                ) : (
                  <GraphNode entity={e} active={active} type={type} />
                )}
              </group>
            </group>
          );
        })}
      </group>
    </>
  );
}

export default function World(props: WorldProps) {
  return (
    <Canvas
      events={pointerEvents}
      frameloop="demand"
      dpr={props.lite ? 1 : [1, 1.65]}
      camera={{ position: [0, 2, 10], fov: 42, near: 0.05, far: 500 }}
      gl={{ antialias: !props.lite, alpha: true, powerPreference: props.lite ? "low-power" : "default" }}
    >
      <Contents {...props} />
    </Canvas>
  );
}
