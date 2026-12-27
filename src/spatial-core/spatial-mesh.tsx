import { useMemo } from "react";
import type { SpatialEntity } from "./types";

export function SpatialMesh({ entity, selected, onSelect }: {
  entity: SpatialEntity;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  const geometry = useMemo(() => {
    if (entity.kind === "box") return <boxGeometry args={[1, 1, 1]} />;
    if (entity.kind === "sphere") return <sphereGeometry args={[1, 32, 24]} />;
    return <icosahedronGeometry args={[1, 1]} />;
  }, [entity.kind]);

  return (
    <mesh
      position={entity.transform.position}
      rotation={[...entity.transform.rotation] as [number, number, number]}
      scale={entity.transform.scale}
      onClick={onSelect ? (event) => { event.stopPropagation(); onSelect(entity.id); } : undefined}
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

