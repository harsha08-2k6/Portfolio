import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { stageProgress, riseTransform } from '../buildings/assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from '../buildings/sharedAssets';

const DEFAULT_CAFES = [
  { id: 'wf-cafe-headland', position: [20.8, 17.5], rotation: Math.PI / 2, type: 'cafe' },
  { id: 'wf-cafe-eastbay', position: [26.5, 9.2], rotation: 0, type: 'cafe' },
  { id: 'wf-rooftop-rest', position: [3.8, 20.6], rotation: 0, type: 'restaurant' },
];

function CafeOrRestaurant({ item, constructionProgress, nightMixRef, isNight }) {
  const lightRef = useRef(null);
  const isRestaurant = item.type === 'restaurant' || item.type === 'rooftop-restaurant';

  const deckT = stageProgress(constructionProgress, 0.0, 0.25);
  const bodyT = stageProgress(constructionProgress, 0.22, 0.68);
  const patioT = stageProgress(constructionProgress, 0.62, 1.0);

  useFrame(() => {
    if (lightRef.current) {
      const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;
      lightRef.current.intensity = mix * (isRestaurant ? 3.2 : 2.4);
    }
  });

  const posX = item.position[0];
  const posZ = item.position[1];

  return (
    <group position={[posX, 0, posZ]} rotation={[0, item.rotation || 0, 0]}>
      {/* Warm wooden waterfront deck */}
      <group {...riseTransform(deckT, 0)}>
        <mesh
          position={[0, 0.08, 0]}
          scale={[isRestaurant ? 3.8 : 3.0, 0.16, isRestaurant ? 3.2 : 2.8]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.woodWarm}
          receiveShadow
          castShadow
        />
      </group>

      {/* Glass-fronted cafe / 2-level rooftop restaurant */}
      <group {...riseTransform(bodyT, 0.16)}>
        <mesh
          position={[0, 0.72, -0.35]}
          scale={[isRestaurant ? 2.8 : 2.2, 1.12, 1.55]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* Warm glowing glass front */}
        <mesh
          position={[0, 0.68, 0.44]}
          scale={[isRestaurant ? 2.3 : 1.8, 0.85, 0.06]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        {/* Roof / upper rooftop terrace */}
        <mesh
          position={[0, 1.34, -0.35]}
          scale={[isRestaurant ? 3.0 : 2.4, 0.14, 1.75]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
        />
        {isRestaurant && (
          <>
            <mesh
              position={[0, 1.54, 0.5]}
              scale={[2.9, 0.24, 0.04]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.glassRail}
            />
            <mesh
              position={[0, 1.54, -1.2]}
              scale={[2.9, 0.24, 0.04]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.glassRail}
            />
          </>
        )}
        {/* Blank striped awning */}
        <mesh
          position={[0, 1.12, 0.72]}
          rotation={[0.32, 0, 0]}
          scale={[isRestaurant ? 2.6 : 2.0, 0.08, 0.62]}
          geometry={SHARED_GEOMETRIES.box}
          material={isRestaurant ? SHARED_MATERIALS.waterShallow : SHARED_MATERIALS.accentCoral}
        />
      </group>

      {/* Outdoor tables, umbrellas, planters & diners */}
      <group {...riseTransform(patioT, 0.16)}>
        {[-0.7, 0.7].map((tx, idx) => (
          <group key={`wft-${idx}`} position={[tx, 0.16, 0.92]}>
            <mesh position={[0, 0.2, 0]} scale={[0.24, 0.05, 0.24]} geometry={SHARED_GEOMETRIES.cyl12} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[0, 0.1, 0]} scale={[0.04, 0.2, 0.04]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.metalDark} />
            <mesh
              position={[0, 0.62, 0]}
              scale={[0.38, 0.2, 0.38]}
              geometry={SHARED_GEOMETRIES.cone8}
              material={idx === 0 ? SHARED_MATERIALS.flowerYellow : SHARED_MATERIALS.waterShallow}
            />
            {/* Seated diner */}
            <mesh position={[0.26, 0.22, 0]} scale={[0.16, 0.26, 0.14]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.grassDark} />
            <mesh position={[0.26, 0.42, 0]}>
              <sphereGeometry args={[0.08, 6, 6]} />
              <meshStandardMaterial color="#f1c29b" flatShading />
            </mesh>
          </group>
        ))}

        {/* Rooftop diners on restaurant */}
        {isRestaurant &&
          [-0.6, 0.6].map((rx, idx) => (
            <group key={`rtd-${idx}`} position={[rx, 1.42, -0.35]}>
              <mesh position={[0, 0.16, 0]} scale={[0.22, 0.05, 0.22]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.roofLit} />
              <mesh position={[0.24, 0.2, 0]} scale={[0.15, 0.26, 0.14]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} />
            </group>
          ))}
      </group>

      <pointLight
        ref={lightRef}
        position={[0, 1.8, 0.7]}
        color="#ffca7a"
        intensity={isNight ? (isRestaurant ? 3.2 : 2.4) : 0}
        distance={8.5}
        decay={1.9}
      />
    </group>
  );
}

/**
 * Waterfront Cafes & Rooftop Restaurant
 */
export function WaterfrontDining({
  items = DEFAULT_CAFES,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  return (
    <group>
      {items.map((item) => (
        <CafeOrRestaurant
          key={item.id}
          item={item}
          constructionProgress={constructionProgress}
          nightMixRef={nightMixRef}
          isNight={isNight}
        />
      ))}
    </group>
  );
}

export default WaterfrontDining;
