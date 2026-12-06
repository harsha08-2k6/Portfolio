import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from '../buildings/assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from '../buildings/sharedAssets';

/**
 * Glass-Domed Botanical Greenhouse (`[-6, 0, 26]`)
 * Stone/mint plinth, structural conservatory ribs, translucent glass dome,
 * lush interior botanical trees/flowers, and warm Night Mode glow.
 */
export function BotanicalGreenhouse({
  position = [-6, 0, 26],
  rotation = 0,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const glowLightRef = useRef(null);
  const plinthT = stageProgress(constructionProgress, 0.0, 0.22);
  const floraT = stageProgress(constructionProgress, 0.2, 0.65);
  const domeT = stageProgress(constructionProgress, 0.55, 1.0);

  useFrame(() => {
    if (glowLightRef.current) {
      const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;
      glowLightRef.current.intensity = mix * 3.8;
    }
  });

  const posX = Array.isArray(position) ? position[0] : -6;
  const posZ = Array.isArray(position) ? (position.length === 3 ? position[2] : position[1]) : 26;

  return (
    <group position={[posX, 0, posZ]} rotation={[0, rotation, 0]}>
      {/* Conservatory base & entrance */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.1, 0]}
          scale={[3.1, 0.2, 3.1]}
          geometry={SHARED_GEOMETRIES.cyl24}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
        <mesh
          position={[0, 0.42, 0]}
          scale={[2.65, 0.48, 2.65]}
          geometry={SHARED_GEOMETRIES.cyl20}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* Entrance archway (+Z) */}
        <mesh
          position={[0, 0.52, 2.68]}
          scale={[1.0, 0.72, 0.28]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[0, 0.94, 2.74]}
          scale={[1.25, 0.1, 0.44]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
      </group>

      {/* Lush interior botanical plants & flowers */}
      <group {...riseTransform(floraT, 0.25)}>
        <mesh
          position={[0, 0.68, 0]}
          scale={[2.35, 0.12, 2.35]}
          geometry={SHARED_GEOMETRIES.cyl16}
          material={SHARED_MATERIALS.grassDark}
        />
        {[
          { x: 0, z: 0, s: 0.78, mat: SHARED_MATERIALS.grassLight },
          { x: -0.9, z: -0.6, s: 0.5, mat: SHARED_MATERIALS.grassMid },
          { x: 0.9, z: -0.6, s: 0.52, mat: SHARED_MATERIALS.grassLight },
          { x: -0.7, z: 0.85, s: 0.42, mat: SHARED_MATERIALS.flowerPink },
          { x: 0.75, z: 0.8, s: 0.42, mat: SHARED_MATERIALS.flowerYellow },
        ].map((p, idx) => (
          <mesh
            key={`ghp-${idx}`}
            position={[p.x, 0.75 + p.s * 0.65, p.z]}
            scale={[p.s, p.s * 1.1, p.s]}
            geometry={SHARED_GEOMETRIES.dodec}
            material={p.mat}
          />
        ))}
      </group>

      {/* Translucent glass dome + structural ribs */}
      <group {...riseTransform(domeT, 0.66)}>
        <mesh position={[0, 0.66, 0]}>
          <sphereGeometry args={[2.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#a7f3d0"
            roughness={0.12}
            metalness={0.2}
            transparent
            opacity={0.42}
          />
        </mesh>
        {/* Structural meridian ribs */}
        {[0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((ang, idx) => (
          <mesh key={`ghr-${idx}`} position={[0, 0.66, 0]} rotation={[0, ang, 0]}>
            <torusGeometry args={[2.54, 0.045, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#243830" roughness={0.5} />
          </mesh>
        ))}
        {/* Top cupola */}
        <mesh
          position={[0, 3.22, 0]}
          scale={[0.45, 0.25, 0.45]}
          geometry={SHARED_GEOMETRIES.cyl12}
          material={SHARED_MATERIALS.roofLit}
        />
      </group>

      <pointLight
        ref={glowLightRef}
        position={[0, 1.8, 0]}
        color="#fde68a"
        intensity={isNight ? 3.8 : 0}
        distance={11}
        decay={1.8}
      />
    </group>
  );
}

/**
 * Modern Observation Tower (`[18, 0, -6]`)
 * Plaza base, tapered modernist spire, rotating glass observation pod,
 * warm interior glow, and pulsing night beacon.
 */
export function ObservationTower({
  position = [18, 0, -6],
  rotation = 0,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const podRef = useRef(null);
  const beaconMatRef = useRef(null);
  const towerLightRef = useRef(null);

  const plinthT = stageProgress(constructionProgress, 0.0, 0.2);
  const shaftT = stageProgress(constructionProgress, 0.16, 0.68);
  const podT = stageProgress(constructionProgress, 0.62, 0.9);
  const spireT = stageProgress(constructionProgress, 0.85, 1.0);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;

    if (podRef.current && constructionProgress >= 0.95) {
      podRef.current.rotation.y = t * 0.28;
    }
    if (beaconMatRef.current) {
      const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
      beaconMatRef.current.emissiveIntensity = 0.25 + mix * 2.2 * pulse;
    }
    if (towerLightRef.current) {
      towerLightRef.current.intensity = mix * 3.5;
    }
  });

  const posX = Array.isArray(position) ? position[0] : 18;
  const posZ = Array.isArray(position) ? (position.length === 3 ? position[2] : position[1]) : -6;

  return (
    <group position={[posX, 0, posZ]} rotation={[0, rotation, 0]}>
      {/* Plaza base & lobby */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.12, 0]}
          scale={[2.6, 0.24, 2.6]}
          geometry={SHARED_GEOMETRIES.cyl20}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
        <mesh
          position={[0, 0.56, 0]}
          scale={[1.4, 0.68, 1.4]}
          geometry={SHARED_GEOMETRIES.cyl16}
          material={SHARED_MATERIALS.entranceGlow}
        />
      </group>

      {/* Tapered structural tower shaft */}
      <group {...riseTransform(shaftT, 0.24)}>
        <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.78, 5.4, 16]} />
          <meshStandardMaterial color={PALETTE.wallLitSW} roughness={0.75} flatShading />
        </mesh>
        {/* 3 Vertical structural fins */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
          <mesh
            key={`otf-${idx}`}
            position={[Math.cos(ang) * 0.62, 3.0, Math.sin(ang) * 0.62]}
            rotation={[0, -ang, 0]}
            scale={[0.25, 5.0, 0.12]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallShadedSE}
          />
        ))}
      </group>

      {/* Rotating Glass Observation Pod */}
      <group {...riseTransform(podT, 5.6)}>
        <group ref={podRef} position={[0, 6.2, 0]}>
          {/* Lower saucer */}
          <mesh
            position={[0, -0.26, 0]}
            scale={[1.65, 0.22, 1.65]}
            geometry={SHARED_GEOMETRIES.cyl20}
            material={SHARED_MATERIALS.roofLit}
            castShadow
          />
          {/* Glowing glass deck */}
          <mesh
            position={[0, 0.06, 0]}
            scale={[1.52, 0.44, 1.52]}
            geometry={SHARED_GEOMETRIES.cyl20}
            material={SHARED_MATERIALS.entranceGlow}
          />
          {/* Vertical mullions on pod */}
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={`opm-${i}`}
                position={[Math.cos(ang) * 1.52, 0.06, Math.sin(ang) * 1.52]}
                rotation={[0, -ang, 0]}
                scale={[0.06, 0.46, 0.08]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.metalDark}
              />
            );
          })}
          {/* Upper saucer roof */}
          <mesh
            position={[0, 0.36, 0]}
            scale={[1.7, 0.18, 1.7]}
            geometry={SHARED_GEOMETRIES.cyl20}
            material={SHARED_MATERIALS.roofLit}
            castShadow
          />
        </group>
      </group>

      {/* Spire & Night Beacon */}
      <group {...riseTransform(spireT, 6.6)}>
        <mesh
          position={[0, 7.35, 0]}
          scale={[0.07, 1.5, 0.07]}
          geometry={SHARED_GEOMETRIES.cyl8}
          material={SHARED_MATERIALS.roofLit}
        />
        <mesh position={[0, 8.15, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial
            ref={beaconMatRef}
            color="#38bdf8"
            emissive="#00d2ff"
            emissiveIntensity={isNight ? 2.2 : 0.25}
          />
        </mesh>
      </group>

      <pointLight
        ref={towerLightRef}
        position={[0, 6.2, 0]}
        color="#fde68a"
        intensity={isNight ? 3.5 : 0}
        distance={13}
        decay={1.8}
      />
    </group>
  );
}

export default {
  BotanicalGreenhouse,
  ObservationTower,
};
