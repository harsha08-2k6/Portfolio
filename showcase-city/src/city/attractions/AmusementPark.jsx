import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from '../buildings/assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from '../buildings/sharedAssets';

const CABIN_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#a855f7'];

/**
 * Amusement Park (`[-34.5, 0, 22.5]`, 12x14 bounds)
 * Giant Ferris Wheel (12 counter-rotating upright cabins + night rim lights),
 * Colourful Carousel (rotating canopy + 6 bobbing horses),
 * Drop Tower (smooth up/pause/drop gondola), ticket booth, snack stall,
 * entrance gate, benches, gardens, and visitors.
 */
export function AmusementPark({
  position = [-34.5, 0, 22.5],
  rotation = 0,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const wheelRef = useRef(null);
  const cabinRefs = useRef([]);
  const carouselRef = useRef(null);
  const horseRefs = useRef([]);
  const dropCarRef = useRef(null);
  const parkLightRef = useRef(null);
  const rimMatRef = useRef(null);

  const baseT = stageProgress(constructionProgress, 0.0, 0.25);
  const ridesT = stageProgress(constructionProgress, 0.22, 0.72);
  const stallsT = stageProgress(constructionProgress, 0.6, 0.9);
  const detailT = stageProgress(constructionProgress, 0.78, 1.0);

  const horseMats = useMemo(
    () =>
      CABIN_COLORS.map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, flatShading: true })
      ),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;

    if (parkLightRef.current) {
      parkLightRef.current.intensity = mix * 5.2;
    }
    if (rimMatRef.current) {
      rimMatRef.current.emissiveIntensity = 0.2 + mix * 1.65;
    }

    if (constructionProgress < 0.95) return;

    // 1. Ferris wheel rotation + strictly upright counter-rotation on all 12 cabins
    if (wheelRef.current) {
      const wheelAngle = t * 0.35;
      wheelRef.current.rotation.z = wheelAngle;
      for (let i = 0; i < 12; i += 1) {
        const cab = cabinRefs.current[i];
        if (cab) cab.rotation.z = -wheelAngle;
      }
    }

    // 2. Carousel rotation + bobbing horses
    if (carouselRef.current) {
      carouselRef.current.rotation.y = t * 0.85;
      for (let i = 0; i < 6; i += 1) {
        const h = horseRefs.current[i];
        if (h) h.position.y = 0.62 + Math.sin(t * 3.2 + i * 1.05) * 0.14;
      }
    }

    // 3. Drop Tower smooth up -> pause -> drop -> pause cycle (8s period)
    if (dropCarRef.current) {
      const cycle = (t % 8.0) / 8.0;
      let hNorm = 0;
      if (cycle < 0.45) {
        hNorm = cycle / 0.45; // smooth climb
      } else if (cycle < 0.62) {
        hNorm = 1; // top suspense pause
      } else if (cycle < 0.74) {
        const dropP = (cycle - 0.62) / 0.12;
        hNorm = 1 - dropP * dropP; // fast drop
      } else {
        hNorm = 0; // bottom boarding pause
      }
      dropCarRef.current.position.y = 0.85 + hNorm * 4.35;
    }
  });

  const posX = Array.isArray(position) ? position[0] : -34.5;
  const posZ = Array.isArray(position) ? (position.length === 3 ? position[2] : position[1]) : 22.5;
  const wheelRadius = 2.9;

  return (
    <group position={[posX, 0, posZ]} rotation={[0, rotation, 0]}>
      {/* Landscaped Park Plaza Base */}
      <group {...riseTransform(baseT, 0)}>
        <mesh
          position={[0, 0.06, 0]}
          scale={[11.2, 0.12, 13.2]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
        />
        <mesh
          position={[0, 0.13, 0]}
          scale={[9.8, 0.04, 11.8]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
          receiveShadow
        />
        {/* Decorative entrance gate on East side (+X) */}
        <group position={[5.1, 0.14, 0]}>
          <mesh position={[0, 1.1, -1.2]} scale={[0.28, 2.2, 0.28]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
          <mesh position={[0, 1.1, 1.2]} scale={[0.28, 2.2, 0.28]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
          <mesh position={[0, 2.25, 0]} scale={[0.36, 0.28, 2.9]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} castShadow />
        </group>
      </group>

      {/* Main Rides */}
      <group {...riseTransform(ridesT, 0.14)}>
        {/* 1. Giant Ferris Wheel (North-West quadrant of park) */}
        <group position={[-1.4, 0.15, -2.5]}>
          {/* A-frame support legs */}
          {[-0.65, 0.65].map((zOff, idx) => (
            <React.Fragment key={`fwl-${idx}`}>
              <mesh
                position={[-0.95, 1.85, zOff]}
                rotation={[0, 0, -0.32]}
                scale={[0.18, 3.9, 0.18]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.roofLit}
                castShadow
              />
              <mesh
                position={[0.95, 1.85, zOff]}
                rotation={[0, 0, 0.32]}
                scale={[0.18, 3.9, 0.18]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.roofLit}
                castShadow
              />
            </React.Fragment>
          ))}

          {/* Rotating Wheel + 12 Upright Cabins */}
          <group ref={wheelRef} position={[0, 3.55, 0]}>
            {/* Outer rim + night glow ring */}
            <mesh>
              <torusGeometry args={[wheelRadius, 0.09, 8, 24]} />
              <meshStandardMaterial
                ref={rimMatRef}
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={isNight ? 1.8 : 0.2}
                roughness={0.35}
              />
            </mesh>
            {/* Inner hub */}
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.42, 1.5, 0.42]} geometry={SHARED_GEOMETRIES.cyl12} material={SHARED_MATERIALS.accentCoral} />

            {/* 12 Spokes & Counter-rotating Cabins */}
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              const cx = Math.cos(ang) * wheelRadius;
              const cy = Math.sin(ang) * wheelRadius;
              return (
                <React.Fragment key={`cab-${i}`}>
                  <mesh
                    position={[cx * 0.5, cy * 0.5, 0]}
                    rotation={[0, 0, ang]}
                    scale={[wheelRadius, 0.06, 0.06]}
                    geometry={SHARED_GEOMETRIES.box}
                    material={SHARED_MATERIALS.roofSecondary}
                  />
                  <group
                    ref={(el) => {
                      cabinRefs.current[i] = el;
                    }}
                    position={[cx, cy, 0]}
                  >
                    <mesh
                      position={[0, -0.22, 0]}
                      scale={[0.42, 0.38, 0.44]}
                      geometry={SHARED_GEOMETRIES.box}
                      material={horseMats[i % horseMats.length]}
                      castShadow
                    />
                    <mesh
                      position={[0, -0.02, 0]}
                      scale={[0.46, 0.06, 0.48]}
                      geometry={SHARED_GEOMETRIES.box}
                      material={SHARED_MATERIALS.roofLit}
                    />
                  </group>
                </React.Fragment>
              );
            })}
          </group>
        </group>

        {/* 2. Colourful Carousel (South-East quadrant of park) */}
        <group position={[1.8, 0.15, 2.2]}>
          <mesh position={[0, 0.1, 0]} scale={[2.25, 0.2, 2.25]} geometry={SHARED_GEOMETRIES.cyl20} material={SHARED_MATERIALS.roofLit} receiveShadow />
          <group ref={carouselRef}>
            <mesh position={[0, 1.0, 0]} scale={[0.25, 1.8, 0.25]} geometry={SHARED_GEOMETRIES.cyl12} material={SHARED_MATERIALS.flowerYellow} />
            <mesh position={[0, 2.15, 0]} scale={[2.35, 0.95, 2.35]} geometry={SHARED_GEOMETRIES.cone12} material={SHARED_MATERIALS.accentCoral} castShadow />
            <mesh position={[0, 1.7, 0]} scale={[2.38, 0.16, 2.38]} geometry={SHARED_GEOMETRIES.cyl16} material={SHARED_MATERIALS.roofLit} />
            {Array.from({ length: 6 }).map((_, i) => {
              const ang = (i / 6) * Math.PI * 2;
              const hx = Math.cos(ang) * 1.45;
              const hz = Math.sin(ang) * 1.45;
              return (
                <group key={`horse-${i}`} position={[hx, 0, hz]}>
                  <mesh position={[0, 0.95, 0]} scale={[0.04, 1.5, 0.04]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.roofLit} />
                  <mesh
                    ref={(el) => {
                      horseRefs.current[i] = el;
                    }}
                    position={[0, 0.62, 0]}
                    rotation={[0, -ang, 0]}
                    scale={[0.24, 0.26, 0.44]}
                    geometry={SHARED_GEOMETRIES.box}
                    material={horseMats[i]}
                  />
                </group>
              );
            })}
          </group>
        </group>

        {/* 3. Drop Tower (South-West quadrant of park) */}
        <group position={[-2.6, 0.15, 3.2]}>
          <mesh position={[0, 0.12, 0]} scale={[1.2, 0.24, 1.2]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.wallShadedSE} />
          <mesh position={[0, 3.0, 0]} scale={[0.45, 5.8, 0.45]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.metalDark} castShadow />
          <mesh position={[0, 6.05, 0]} scale={[0.55, 0.35, 0.55]} geometry={SHARED_GEOMETRIES.cone8} material={SHARED_MATERIALS.entranceGlow} />
          <group ref={dropCarRef} position={[0, 0.85, 0]}>
            <mesh scale={[1.15, 0.36, 1.15]} geometry={SHARED_GEOMETRIES.cyl12} material={SHARED_MATERIALS.accentCoral} castShadow />
          </group>
        </group>
      </group>

      {/* Ticket Booth & Snack Stalls */}
      <group {...riseTransform(stallsT, 0.14)}>
        {/* Ticket Booth */}
        <group position={[3.2, 0.14, -1.6]}>
          <mesh position={[0, 0.6, 0]} scale={[1.2, 1.2, 1.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.wallLitSW} castShadow />
          <mesh position={[0, 1.32, 0]} scale={[1.4, 0.28, 1.3]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} />
          <mesh position={[0, 0.7, 0.57]} scale={[0.7, 0.5, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.entranceGlow} />
        </group>
        {/* Snack Stall */}
        <group position={[2.8, 0.14, -4.0]}>
          <mesh position={[0, 0.55, 0]} scale={[1.5, 1.1, 1.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
          <mesh position={[0, 1.05, 0.68]} rotation={[0.3, 0, 0]} scale={[1.5, 0.08, 0.5]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.waterShallow} />
          <mesh position={[0, 0.65, 0.57]} scale={[1.0, 0.45, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.entranceGlow} />
        </group>
      </group>

      {/* Gardens, Benches & Visitors */}
      <group {...riseTransform(detailT, 0.14)}>
        {[
          [-4.2, -5.0],
          [4.2, -5.0],
          [-4.2, 5.2],
          [4.2, 5.2],
        ].map(([gx, gz], idx) => (
          <group key={`apg-${idx}`} position={[gx, 0.14, gz]}>
            <mesh position={[0, 0.1, 0]} scale={[1.2, 0.2, 1.2]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.grassDark} />
            <mesh position={[0, 0.45, 0]} scale={[0.45, 0.45, 0.45]} geometry={SHARED_GEOMETRIES.dodec} material={SHARED_MATERIALS.grassLight} />
          </group>
        ))}

        {/* Visitors */}
        {[
          [1.2, -0.4, '#ef4444'],
          [1.6, 0.3, '#3b82f6'],
          [-0.6, 0.8, '#f59e0b'],
          [3.2, 0.2, '#10b981'],
          [-1.1, 4.4, '#ec4899'],
        ].map(([vx, vz, col], idx) => (
          <group key={`apv-${idx}`} position={[vx, 0.15, vz]} scale={0.68}>
            <mesh position={[0, 0.36, 0]} scale={[0.24, 0.42, 0.15]} geometry={SHARED_GEOMETRIES.box}>
              <meshStandardMaterial color={col} roughness={0.75} flatShading />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
              <sphereGeometry args={[0.12, 8, 8]} />
              <meshStandardMaterial color="#f1c29b" roughness={0.75} flatShading />
            </mesh>
          </group>
        ))}
      </group>

      {/* Warm Park Night PointLight */}
      <pointLight
        ref={parkLightRef}
        position={[0, 4.5, 0]}
        color="#ffcf87"
        intensity={isNight ? 5.2 : 0}
        distance={22}
        decay={1.7}
      />
    </group>
  );
}

export default AmusementPark;
