import { useRef } from "react";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Mesh } from "three";
import { GRID_SIZE, NODE_META, type NodeKind, type Placement } from "./engine";

/** Pointer travel (px) above which a press is a camera drag, not a click. */
const CLICK_SLOP = 5;

/** One placed infrastructure block in the 3D town. */
function NodeMesh({ placement, onRemove }: { placement: Placement; onRemove: (id: string) => void }) {
  const ref = useRef<Mesh>(null);
  const meta = NODE_META[placement.kind];
  const x = (placement.col - (GRID_SIZE - 1) / 2) * 2.2;
  const z = (placement.row - (GRID_SIZE - 1) / 2) * 2.2;
  return (
    <mesh
      ref={ref}
      position={[x, 0.7, z]}
      castShadow
      onClick={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (e.delta <= CLICK_SLOP) onRemove(placement.id); }}
    >
      <boxGeometry args={[1.6, 1.4, 1.6]} />
      <meshStandardMaterial color={meta.color} roughness={0.45} />
    </mesh>
  );
}

export interface GameSceneProps {
  placements: Placement[];
  selected: NodeKind | null;
  onPlace: (col: number, row: number) => void;
  onRemove: (id: string) => void;
}

/** The 3D town: a 5x5 zoned grid; click an empty tile to place the selected block. */
export function GameScene({ placements, selected, onPlace, onRemove }: GameSceneProps) {
  const occupied = new Set(placements.map((p) => `${p.col}:${p.row}`));
  const tiles: Array<{ col: number; row: number; free: boolean }> = [];
  for (let col = 0; col < GRID_SIZE; col++) {
    for (let row = 0; row < GRID_SIZE; row++) tiles.push({ col, row, free: !occupied.has(`${col}:${row}`) });
  }

  return (
    <Canvas shadows camera={{ position: [9, 9, 9], fov: 45 }} aria-label="StackTown 3D grid">
      <color attach="background" args={["#efe9dc"]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, 12, 6]} intensity={1.1} castShadow />
      <OrbitControls maxPolarAngle={Math.PI / 2.1} enablePan={false} />
      {tiles.map((t) => (
        <mesh
          key={`${t.col}:${t.row}`}
          position={[(t.col - (GRID_SIZE - 1) / 2) * 2.2, 0.05, (t.row - (GRID_SIZE - 1) / 2) * 2.2]}
          receiveShadow
          onClick={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (e.delta <= CLICK_SLOP && t.free && selected) onPlace(t.col, t.row); }}
        >
          <boxGeometry args={[2, 0.1, 2]} />
          <meshStandardMaterial color={t.free ? "#f7f3ea" : "#dfe6e2"} roughness={0.9} />
        </mesh>
      ))}
      {placements.map((p) => (
        <NodeMesh key={p.id} placement={p} onRemove={onRemove} />
      ))}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[GRID_SIZE * 2.2 + 1, 0.1, GRID_SIZE * 2.2 + 1]} />
        <meshStandardMaterial color="#e3dcc9" roughness={1} />
      </mesh>
    </Canvas>
  );
}
