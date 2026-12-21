import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo, useState } from "react";
import { CameraControls } from "./spatial-core/camera-controls";
import { SceneRegistry } from "./spatial-core/scene-registry";
import { translateTransform } from "./spatial-core/transform";
import { IDENTITY_TRANSFORM, type SpatialEntity, type Vec3 } from "./spatial-core/types";

const registry = new SceneRegistry();
registry.addScene({ id: "holo-main", name: "HOLO Main Scene", entityIds: ["core", "node-a", "node-b"] });
registry.addEntity({
  id: "core", name: "Spatial Core", kind: "icosahedron", color: "#45c9e8",
  transform: { ...IDENTITY_TRANSFORM, position: [0, 1.25, 0], scale: [1.05, 1.05, 1.05] },
});
registry.addEntity({
  id: "node-a", name: "Project Space node", kind: "box", color: "#8b9cff",
  transform: { ...IDENTITY_TRANSFORM, position: [-2.2, 0.55, 0], scale: [0.9, 0.9, 0.9] },
});
registry.addEntity({
  id: "node-b", name: "Knowledge Space node", kind: "sphere", color: "#55d6a5",
  transform: { ...IDENTITY_TRANSFORM, position: [2.2, 0.55, 0], scale: [0.72, 0.72, 0.72] },
});

function SpatialMesh({ entity, selected, onSelect }: {
  entity: SpatialEntity;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const geometry = useMemo(() => {
    if (entity.kind === "box") return <boxGeometry args={[1, 1, 1]} />;
    if (entity.kind === "sphere") return <sphereGeometry args={[1, 32, 24]} />;
    return <icosahedronGeometry args={[1, 1]} />;
  }, [entity.kind]);

  return (
    <mesh
      position={entity.transform.position}
      rotation={entity.transform.rotation}
      scale={entity.transform.scale}
      onClick={(event) => { event.stopPropagation(); onSelect(entity.id); }}
    >
      {geometry}
      <meshStandardMaterial
        color={entity.color}
        emissive={selected ? entity.color : "#000000"}
        emissiveIntensity={selected ? 0.28 : 0}
        roughness={0.34}
        metalness={0.22}
        wireframe={entity.kind === "icosahedron"}
      />
    </mesh>
  );
}

function SpatialScene({ entities, selectedId, onSelect }: {
  entities: SpatialEntity[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <>
      <color attach="background" args={["#080d18"]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 3]} intensity={1.4} />
      <pointLight position={[-4, 2, -3]} intensity={0.7} color="#397caa" />
      <gridHelper args={[14, 28, "#1b7890", "#142b3b"]} />
      <axesHelper args={[2]} />
      {entities.map((entity) => (
        <SpatialMesh key={entity.id} entity={entity} selected={entity.id === selectedId} onSelect={onSelect} />
      ))}
      <CameraControls />
    </>
  );
}

export default function App() {
  const [entities, setEntities] = useState<SpatialEntity[]>(() => registry.listEntities());
  const [selectedId, setSelectedId] = useState("core");
  const selected = entities.find((entity) => entity.id === selectedId);

  const moveSelected = (delta: Vec3) => {
    if (!selected) return;
    setEntities((current) => current.map((entity) =>
      entity.id === selectedId
        ? { ...entity, transform: translateTransform(entity.transform, delta) }
        : entity,
    ));
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">SPATIAL CORE · G2</p>
          <h1>HAI ĐẤT <span>HOLO 3D</span></h1>
        </div>
        <span className="status">Core systems active</span>
      </header>
      <section className="workspace" aria-label="HOLO 3D spatial core scene">
        <Canvas camera={{ position: [5, 4, 7], fov: 48 }} onPointerMissed={() => setSelectedId("")}>
          <Suspense fallback={null}>
            <SpatialScene entities={entities} selectedId={selectedId} onSelect={setSelectedId} />
          </Suspense>
        </Canvas>
        <aside className="scene-panel" aria-label="Spatial object controls">
          <p className="panel-label">SCENE REGISTRY</p>
          <strong>{entities.length} entities</strong>
          <div className="entity-list">
            {entities.map((entity) => (
              <button
                className={entity.id === selectedId ? "entity-button active" : "entity-button"}
                key={entity.id}
                onClick={() => setSelectedId(entity.id)}
                type="button"
              >
                <span className="entity-dot" style={{ background: entity.color }} />
                {entity.name}
              </button>
            ))}
          </div>
          <div className="panel-divider" />
          <p className="panel-label">TRANSLATE SELECTED</p>
          <strong>{selected?.name ?? "No selection"}</strong>
          <div className="axis-controls">
            <button type="button" disabled={!selected} onClick={() => moveSelected([-0.25, 0, 0])}>X−</button>
            <button type="button" disabled={!selected} onClick={() => moveSelected([0.25, 0, 0])}>X+</button>
            <button type="button" disabled={!selected} onClick={() => moveSelected([0, 0.25, 0])}>Y+</button>
            <button type="button" disabled={!selected} onClick={() => moveSelected([0, 0, -0.25])}>Z−</button>
            <button type="button" disabled={!selected} onClick={() => moveSelected([0, 0, 0.25])}>Z+</button>
          </div>
          {selected && (
            <p className="coordinates">
              Position: {selected.transform.position.map((value) => value.toFixed(2)).join(" · ")}
            </p>
          )}
          <p className="control-hint">Drag to orbit · right-drag to pan · scroll to zoom</p>
        </aside>
        <div className="scene-caption">
          <strong>Shared Spatial Core</strong>
          <p>One scene registry and transform model for Project Space and Knowledge Space.</p>
        </div>
      </section>
      <footer>
        <span>Modular Monolith</span>
        <span>Three.js · React Three Fiber · WebGL</span>
      </footer>
    </main>
  );
}
