import { useMemo } from "react";
import * as T from "three";
import type { SpatialEntity, Vec3 } from "../spatial-core/types";

const mix = T.AdditiveBlending;
const tau = Math.PI * 2;

// Keep the field still across re-renders and deterministic in exported scenes.
function randomStream(seed: number) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
}
function samples(count: number, point: (i: number) => number[]) {
  return new T.Float32BufferAttribute(Array.from({ length: count }, (_, i) => point(i)).flat(), 3);
}

let texture: T.CanvasTexture | undefined;
function glowMap() {
  if (texture) return texture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  [1, 0.74, 0.41, 0.22, 0.105, 0.04, 0].forEach((a, i) =>
    gradient.addColorStop(i / 6, "rgba(255,255,255," + a + ")"),
  );
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  texture = new T.CanvasTexture(canvas);
  return texture;
}

export function Glow({
  color,
  size,
  alpha = 0.7,
  position,
}: {
  color: string;
  size: number;
  alpha?: number;
  position?: Vec3;
}) {
  return (
    <sprite raycast={() => {}} position={position} scale={[size, size, 1]}>
      <spriteMaterial
        map={glowMap()}
        blending={mix}
        transparent
        color={color}
        opacity={alpha}
        depthWrite={false}
      />
    </sprite>
  );
}

export function Dots({
  data,
  color,
  size,
  alpha = 1,
}: {
  data: T.BufferAttribute;
  color: string;
  size: number;
  alpha?: number;
}) {
  return (
    <points raycast={() => {}}>
      <bufferGeometry>
        <primitive attach="attributes-position" object={data} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={alpha}
        blending={mix}
        depthWrite={false}
      />
    </points>
  );
}

export function Field({ lite, grid }: { lite: boolean; grid: boolean }) {
  const [stars, dust, nodes] = useMemo(() => {
    const rand = randomStream(1997);
    const star = () => [(rand() - 0.5) * 36, rand() * 16 - 5, (rand() - 0.8) * 25];
    return [
      samples(lite ? 350 : 1600, star),
      samples(lite ? 800 : 5500, star),
      samples(61 * 61, (i) => [((i % 61) - 30) * 0.5, -1.87, (Math.floor(i / 61) - 30) * 0.5]),
    ];
  }, [lite]);
  return (
    <>
      <Dots data={stars} color="#98d6ff" size={0.027} alpha={0.8} />
      <Dots data={dust} color="#458fc9" size={0.012} alpha={0.6} />
      {grid && (
        <group>
          <gridHelper
            position={[0, -1.88, 0]}
            args={[42, 84, "#34739e", "#35719d"]}
            material-transparent
            material-opacity={0.2}
          />
          <Dots data={nodes} color="#3884b9" size={0.018} alpha={0.6} />
        </group>
      )}
    </>
  );
}

function Orbit({
  radius,
  tilt,
  color,
  opacity = 0.85,
  dot = 0,
  width = 0.005,
  part = tau,
}: {
  radius: number;
  tilt: Vec3;
  color: string;
  opacity?: number;
  dot?: number;
  width?: number;
  part?: number;
}) {
  return (
    <group rotation={[...tilt]}>
      <mesh>
        <torusGeometry args={[radius, width, 5, 112, part]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          blending={mix}
          depthWrite={false}
        />
      </mesh>
      {!!dot && (
        <group position={[radius * Math.cos(dot), radius * Math.sin(dot), 0]}>
          <mesh>
            <sphereGeometry args={[0.038, 10, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <Glow color={color} size={0.38} />
        </group>
      )}
    </group>
  );
}
export function Halo({ color, radius, selected }: { color: string; radius: number; selected: boolean }) {
  return (
    <group scale={radius}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 1.02, 96]} />
        <meshBasicMaterial
          color={color}
          side={T.DoubleSide}
          transparent
          depthWrite={false}
          opacity={selected ? 0.09 : 0.035}
          blending={mix}
        />
      </mesh>
      <Orbit
        radius={1.03}
        tilt={[-Math.PI / 2, 0, 0]}
        color={color}
        opacity={selected ? 0.95 : 0.42}
        width={0.008}
      />
      <Orbit radius={0.82} tilt={[-Math.PI / 2, 0, 0]} color={color} opacity={0.33} />
      {selected && (
        <>
          <Orbit
            radius={1.11}
            tilt={[-Math.PI / 2, 0, 0.4]}
            color={color}
            opacity={0.7}
            width={0.012}
            part={1.6}
          />
          <Orbit
            radius={1.11}
            tilt={[-Math.PI / 2, 0, 3.54]}
            color={color}
            opacity={0.7}
            width={0.012}
            part={1.6}
          />
        </>
      )}
    </group>
  );
}

function Plasma({ color, lite }: { color: string; lite: boolean }) {
  const [shell, nucleus] = useMemo(() => {
    const rand = randomStream(48);
    function ball(radius: number) {
      const a = rand() * tau,
        y = 2 * rand() - 1,
        r = Math.sqrt(1 - y * y);
      return [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius];
    }
    return [
      samples(lite ? 800 : 3600, () => ball(0.92 + rand() * 0.07)),
      samples(lite ? 350 : 1400, () => ball(rand() ** 0.52 * 0.69)),
    ];
  }, [lite]);
  return (
    <>
      <Glow color={color} size={5.3} alpha={0.34} />
      <Glow color={color} size={2.45} alpha={0.65} />
      <Glow color="#eaffff" size={0.84} alpha={0.98} />
      <Dots data={shell} color={color} size={0.019} alpha={0.6} />
      <Dots data={nucleus} color="#bbfaff" size={0.022} />
      <mesh rotation={[0.33, 0.48, 0.17]}>
        <icosahedronGeometry args={[1.045, 2]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.37}
          blending={mix}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[0.5, 0.23, 0.03]}>
        <icosahedronGeometry args={[0.67, 1]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.48}
          blending={mix}
          depthWrite={false}
        />
      </mesh>
      <Orbit color={color} radius={1.54} tilt={[1.36, 0.32, 0.1]} dot={0.4} width={0.008} />
      <Orbit color={color} radius={1.63} tilt={[1.36, 0.32, 0.1]} dot={3.74} opacity={0.45} />
      <Orbit color={color} radius={1.3} tilt={[0.94, -0.8, 1.3]} dot={2.29} opacity={0.73} />
      <Orbit color={color} radius={1.2} tilt={[0.28, 1.2, 0.2]} dot={5.3} opacity={0.65} />
    </>
  );
}

function DataCube({ color }: { color: string }) {
  const edges = useMemo(() => [1.49, 0.69].map((size) => new T.BoxGeometry(size, size, size)), []);
  const points = useMemo(
    () =>
      samples(9 ** 3, (i) => [
        ((i % 9) - 4) * 0.16,
        ((Math.floor(i / 9) % 9) - 4) * 0.16,
        (Math.floor(i / 81) - 4) * 0.16,
      ]),
    [],
  );
  return (
    <group rotation={[0.13, 0.63, -0.045]}>
      <Glow color={color} size={3.7} alpha={0.5} />
      <Dots data={points} color={color} size={0.024} alpha={0.58} />
      {[1.48, 1.26, 0.68].map((size, i) => (
        <mesh key={size}>
          <boxGeometry args={[size, size, size, i === 1 ? 6 : 1, i === 1 ? 6 : 1, i === 1 ? 6 : 1]} />
          <meshBasicMaterial
            color={color}
            wireframe={i === 1}
            transparent
            opacity={[0.09, 0.105, 0.24][i]}
            side={T.DoubleSide}
            blending={mix}
            depthWrite={false}
          />
        </mesh>
      ))}
      {edges.map((box) => (
        <lineSegments key={box.uuid}>
          <edgesGeometry args={[box]} />
          <lineBasicMaterial color="#e2d9ff" transparent opacity={0.95} blending={mix} />
        </lineSegments>
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Glow
          key={i}
          size={0.38}
          color={color}
          position={[(i & 1 ? 1 : -1) * 0.746, (i & 2 ? 1 : -1) * 0.746, (i & 4 ? 1 : -1) * 0.746]}
        />
      ))}
    </group>
  );
}

function Atom({ color }: { color: string }) {
  const cloud = useMemo(() => {
    const rand = randomStream(34);
    return samples(880, () => {
      const angle = rand() * tau,
        h = rand() * 2 - 1,
        r = Math.sqrt(1 - h * h);
      return [r * Math.cos(angle) * 0.65, h * 0.65, r * Math.sin(angle) * 0.65];
    });
  }, []);
  return (
    <>
      <Glow color={color} size={3.5} alpha={0.42} />
      <Glow color={color} size={1.6} />
      <Glow color="#fff4b8" size={0.55} alpha={1} />
      <Dots color={color} size={0.02} alpha={0.6} data={cloud} />
      <mesh>
        <sphereGeometry args={[0.58, 18, 14]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.23}
          blending={mix}
          depthWrite={false}
        />
      </mesh>
      {[0.24, 1.288, 2.335].map((angle, i) => (
        <group key={angle} rotation={[0, 0, angle]}>
          <Orbit radius={1.15} tilt={[1.18, 0, 0]} color={color} dot={i * 1.75 + 0.41} width={0.011} />
        </group>
      ))}
    </>
  );
}

export function Hologram({ entity, lite }: { entity: SpatialEntity; lite: boolean }) {
  if (entity.kind === "icosahedron") return <Plasma color={entity.color} lite={lite} />;
  if (entity.kind === "sphere") return <Atom color={entity.color} />;
  return <DataCube color={entity.color} />;
}
