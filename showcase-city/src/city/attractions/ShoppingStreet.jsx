import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { stageProgress, riseTransform } from '../buildings/assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from '../buildings/sharedAssets';

const DEFAULT_STORES = [
  { id: 'shop-boutique', position: [-20.6, 26.0], rotation: Math.PI, kind: 'boutique' },
  { id: 'shop-bakery', position: [-18.0, 26.0], rotation: Math.PI, kind: 'bakery' },
  { id: 'shop-market', position: [-15.4, 26.0], rotation: Math.PI, kind: 'market' },
];

function Storefront({ store, constructionProgress }) {
  const storeKind = store.kind || store.type || 'boutique';
  const isBoutique = storeKind === 'boutique';
  const isBakery = storeKind === 'bakery';

  const plinthT = stageProgress(constructionProgress, 0.0, 0.2);
  const bodyT = stageProgress(constructionProgress, 0.16, 0.65);
  const roofT = stageProgress(constructionProgress, 0.58, 0.88);
  const detailT = stageProgress(constructionProgress, 0.78, 1.0);

  const awningMat = isBoutique
    ? SHARED_MATERIALS.flowerPink
    : isBakery
      ? SHARED_MATERIALS.accentCoral
      : SHARED_MATERIALS.waterShallow;

  const posX = store.position[0];
  const posZ = store.position[1];

  return (
    <group position={[posX, 0, posZ]} rotation={[0, store.rotation || 0, 0]}>
      {/* Sidewalk plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.08, 0]}
          scale={[2.5, 0.16, 3.2]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
        />
      </group>

      {/* Main 2-story storefront */}
      <group {...riseTransform(bodyT, 0.16)}>
        <mesh
          position={[0, 1.15, -0.15]}
          scale={[2.25, 1.98, 2.2]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* Ground-floor recessed glass shopfront (zero fictional logos) */}
        <mesh
          position={[-0.25, 0.68, 0.96]}
          scale={[1.15, 0.84, 0.06]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        {/* Recessed entrance door */}
        <mesh
          position={[0.62, 0.66, 0.96]}
          scale={[0.48, 0.88, 0.06]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.windowLitSoft}
        />
        {/* Upper floor windows with 3D frames */}
        {[-0.55, 0.55].map((wx, idx) => (
          <React.Fragment key={`sfw-${idx}`}>
            <mesh
              position={[wx, 1.62, 0.96]}
              scale={[0.52, 0.52, 0.06]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.metalDark}
            />
            <mesh
              position={[wx, 1.62, 0.98]}
              scale={[0.42, 0.42, 0.04]}
              geometry={SHARED_GEOMETRIES.box}
              material={idx === 0 ? SHARED_MATERIALS.windowLitWarm : SHARED_MATERIALS.windowLitCool}
            />
          </React.Fragment>
        ))}
      </group>

      {/* Roof cornice & parapet */}
      <group {...riseTransform(roofT, 2.14)}>
        <mesh
          position={[0, 2.22, -0.15]}
          scale={[2.38, 0.16, 2.34]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
        />
      </group>

      {/* Blank awning, flower planter & shopper */}
      <group {...riseTransform(detailT, 0.16)}>
        <mesh
          position={[0, 1.18, 1.2]}
          rotation={[0.35, 0, 0]}
          scale={[2.1, 0.08, 0.58]}
          geometry={SHARED_GEOMETRIES.box}
          material={awningMat}
          castShadow
        />
        <mesh
          position={[-0.78, 0.28, 1.24]}
          scale={[0.55, 0.2, 0.26]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.grassMid}
        />
        {/* Shopper */}
        <group position={[0.45, 0.16, 1.38]} scale={0.62}>
          <mesh
            position={[0, 0.36, 0]}
            scale={[0.24, 0.42, 0.15]}
            geometry={SHARED_GEOMETRIES.box}
            material={isBakery ? SHARED_MATERIALS.accentCoral : SHARED_MATERIALS.grassDark}
          />
          <mesh position={[0, 0.7, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#f1c29b" flatShading />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Compact Shopping Street (3 modern boutique/bakery/market storefronts, zero fictional logos)
 */
export function ShoppingStreet({
  items = DEFAULT_STORES,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const streetLightRef = useRef(null);

  useFrame(() => {
    if (streetLightRef.current) {
      const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;
      streetLightRef.current.intensity = mix * 3.4;
    }
  });

  return (
    <group>
      {items.map((store) => (
        <Storefront
          key={store.id}
          store={store}
          constructionProgress={constructionProgress}
        />
      ))}
      <pointLight
        ref={streetLightRef}
        position={[-18.0, 2.4, 24.4]}
        color="#ffcf87"
        intensity={isNight ? 3.4 : 0}
        distance={11}
        decay={1.8}
      />
    </group>
  );
}

export default ShoppingStreet;
