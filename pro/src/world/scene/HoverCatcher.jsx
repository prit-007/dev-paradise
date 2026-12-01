import { useMemo } from 'react';
import { zones } from '../data/zones';
import { CAMPFIRE_DECK } from '../data/campus';
import { publishHover } from '../ui/labelStore';

const zoneAt = (x, z) => {
  for (const zone of zones) {
    const { minX, maxX, minZ, maxZ } = zone.bounds;

    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return zone.id;
    }
  }

  return null;
};

export default function HoverCatcher() {
  const building = useMemo(
    () => ({
      width: 24,
      depth: 16,
    }),
    []
  );

  const deck = useMemo(
    () => ({
      width: CAMPFIRE_DECK.bounds.maxX - CAMPFIRE_DECK.bounds.minX,
      depth: CAMPFIRE_DECK.bounds.maxZ - CAMPFIRE_DECK.bounds.minZ,
      centerX: (CAMPFIRE_DECK.bounds.minX + CAMPFIRE_DECK.bounds.maxX) / 2,
      centerZ: (CAMPFIRE_DECK.bounds.minZ + CAMPFIRE_DECK.bounds.maxZ) / 2,
    }),
    []
  );

  const handleMove = (event) => {
    publishHover(zoneAt(event.point.x, event.point.z));
  };

  const handleOut = () => {
    publishHover(null);
  };

  return (
    <group name="hover_catcher">
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        onPointerMove={handleMove}
        onPointerOut={handleOut}
        name="hover_building"
      >
        <planeGeometry args={[building.width, building.depth]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[deck.centerX, 0.02, deck.centerZ]}
        onPointerMove={handleMove}
        onPointerOut={handleOut}
        name="hover_deck"
      >
        <planeGeometry args={[deck.width, deck.depth]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
