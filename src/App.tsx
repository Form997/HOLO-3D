import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

function FoundationScene() {
  return (
    <>
      <color attach="background" args={["#080d18"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 3]} intensity={1.4} />
      <mesh rotation={[0.35, 0.45, 0]}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshStandardMaterial color="#45c9e8" wireframe />
      </mesh>
      <gridHelper args={[10, 20, "#1b7890", "#142b3b"]} />
    </>
  );
}

export default function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">FOUNDATION · G1</p>
          <h1>HAI ĐẤT <span>HOLO 3D</span></h1>
        </div>
        <span className="status">Spatial scaffold</span>
      </header>
      <section className="workspace" aria-label="HOLO 3D foundation scene">
        <Canvas camera={{ position: [4, 3, 5], fov: 50 }}>
          <Suspense fallback={null}>
            <FoundationScene />
          </Suspense>
        </Canvas>
        <div className="scene-caption">
          <strong>Spatial Core · preview</strong>
          <p>G1 scene shell. Project Space and Knowledge Space adapters are planned for later gates.</p>
        </div>
      </section>
      <footer>
        <span>Modular Monolith</span>
        <span>WebGL baseline · React Three Fiber</span>
      </footer>
    </main>
  );
}
