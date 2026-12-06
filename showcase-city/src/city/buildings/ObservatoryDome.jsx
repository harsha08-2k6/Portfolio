import React from 'react';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * Observatory Dome
 * Detailed with corner pilasters, horizontal cornice, exterior steps,
 * recessed glass entrance with canopy & warm sconces, 3D framed side windows,
 * segmented hemispherical dome, and telescope shutter track.
 */
export function ObservatoryDome({
  accentColor = PALETTE.accentPurple,
  isHovered = false,
  isSelected = false,
  constructionProgress = 1,
}) {
  const active = isHovered || isSelected;
  const plinthT = stageProgress(constructionProgress, 0.0, 0.16);
  const baseT = stageProgress(constructionProgress, 0.14, 0.5);
  const roofT = stageProgress(constructionProgress, 0.46, 0.62);
  const collarT = stageProgress(constructionProgress, 0.58, 0.76);
  const domeT = stageProgress(constructionProgress, 0.72, 0.9);
  const scopeT = stageProgress(constructionProgress, 0.86, 1.0);

  return (
    <group>
      {/* Plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.1, 0]}
          scale={[5.2, 0.2, 4.8]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
      </group>

      {/* Rectangular lower base, pilasters, entrance lobby & 3D framed windows */}
      <group {...riseTransform(baseT, 0.2)}>
        <mesh
          position={[0, 0.95, 0]}
          scale={[4.4, 1.5, 4.0]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* 4 Corner pilasters */}
        {[
          [-2.2, -2.0],
          [2.2, -2.0],
          [-2.2, 2.0],
          [2.2, 2.0],
        ].map(([px, pz], idx) => (
          <mesh
            key={`obsp-${idx}`}
            position={[px, 0.95, pz]}
            scale={[0.2, 1.52, 0.2]}
            geometry={SHARED_GEOMETRIES.box}
            material={px > 0 ? SHARED_MATERIALS.wallShadedSE : SHARED_MATERIALS.roofSecondary}
          />
        ))}

        {/* Front entrance steps, glass lobby portal, canopy & twin sconces */}
        <mesh
          position={[0, 0.25, 2.26]}
          scale={[1.5, 0.12, 0.52]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
          receiveShadow
        />
        <mesh
          position={[0, 0.72, 2.02]}
          scale={[1.0, 0.88, 0.08]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[0, 0.72, 2.07]}
          scale={[0.06, 0.9, 0.04]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
        <mesh
          position={[0, 1.24, 2.24]}
          scale={[1.5, 0.09, 0.52]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
          castShadow
        />
        {[-0.72, 0.72].map((sx, idx) => (
          <mesh
            key={`obsc-${idx}`}
            position={[sx, 0.92, 2.05]}
            scale={[0.08, 0.16, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.entranceGlow}
          />
        ))}

        {/* 3D Framed side windows */}
        {[-1.1, 0, 1.1].map((zOff, idx) => (
          <React.Fragment key={`obs-w-${idx}`}>
            <mesh
              position={[2.2, 0.95, zOff]}
              scale={[0.08, 0.6, 0.54]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.metalDark}
            />
            <mesh
              position={[2.23, 0.95, zOff]}
              scale={[0.04, 0.48, 0.44]}
              geometry={SHARED_GEOMETRIES.box}
              material={idx === 1 ? SHARED_MATERIALS.windowLitWarm : SHARED_MATERIALS.windowDark}
            />
            <mesh
              position={[-2.2, 0.95, zOff]}
              scale={[0.08, 0.6, 0.54]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.metalDark}
            />
            <mesh
              position={[-2.23, 0.95, zOff]}
              scale={[0.04, 0.48, 0.44]}
              geometry={SHARED_GEOMETRIES.box}
              material={idx === 1 ? SHARED_MATERIALS.windowLitCool : SHARED_MATERIALS.windowDark}
            />
          </React.Fragment>
        ))}
      </group>

      {/* Dark-green flat roof slab & cornice over base */}
      <group {...riseTransform(roofT, 1.7)}>
        <mesh
          position={[0, 1.78, 0]}
          scale={[4.62, 0.18, 4.22]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.windowFrame}
          castShadow
          receiveShadow
        />
      </group>

      {/* Cylindrical dome collar */}
      <group {...riseTransform(collarT, 1.87)}>
        <mesh
          position={[0, 2.15, -0.1]}
          scale={[1.58, 0.58, 1.58]}
          geometry={SHARED_GEOMETRIES.cyl20}
          material={SHARED_MATERIALS.wallShadedSE}
          castShadow
          receiveShadow
        />

        {/* Accent collar ring */}
        <mesh position={[0, 2.46, -0.1]}>
          <cylinderGeometry args={[1.6, 1.6, 0.08, 20]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={active ? 1.0 : 0.25}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Segmented hemispherical dome */}
      <group {...riseTransform(domeT, 2.5)}>
        <mesh position={[0, 2.5, -0.1]} castShadow receiveShadow>
          <sphereGeometry args={[1.52, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.65} flatShading />
        </mesh>
      </group>

      {/* Shutter track & telescope barrel */}
      <group {...riseTransform(scopeT, 2.5)}>
        <mesh
          position={[0, 3.25, 0.58]}
          rotation={[-0.55, 0, 0]}
          scale={[0.42, 1.55, 0.3]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
          castShadow
        />
        <mesh
          position={[0, 3.35, 1.05]}
          rotation={[0.95, 0, 0]}
          scale={[0.16, 0.9, 0.16]}
          geometry={SHARED_GEOMETRIES.cyl12}
          material={SHARED_MATERIALS.wallShadedSE}
          castShadow
        />
      </group>
    </group>
  );
}

export default ObservatoryDome;
