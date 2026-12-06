import React from 'react';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * Small Office / Studio / Pavilion / Cafe / Townhouse / Research / Waterfront (1-2 stories)
 * Uses shared GPU geometries/materials; suppresses emissive signage when isDecorative=true.
 */
export function SmallStudio({
  variant = 'gabled',
  accentColor = PALETTE.accentCyan,
  isHovered = false,
  isSelected = false,
  isDecorative = false,
  constructionProgress = 1,
}) {
  const active = !isDecorative && (isHovered || isSelected);
  const amberIntensity = active ? 1.2 : 0.65;

  const plinthT = stageProgress(constructionProgress, 0.0, 0.18);
  const bodyT = stageProgress(constructionProgress, 0.14, 0.62);
  const upperT = stageProgress(constructionProgress, 0.45, 0.78);
  const roofT = stageProgress(constructionProgress, 0.64, 0.88);
  const detailT = stageProgress(constructionProgress, 0.82, 1.0);

  if (variant === 'cafe' || variant === 'retail') {
    const isRetail = variant === 'retail';
    return (
      <group>
        {/* Plinth */}
        <group {...riseTransform(plinthT, 0)}>
          <mesh
            position={[0, 0.1, 0]}
            scale={[4.4, 0.2, 4.2]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.sidewalk}
            receiveShadow
            castShadow
          />
        </group>
        {/* Main cafe/retail box & warm shopfront */}
        <group {...riseTransform(bodyT, 0.2)}>
          <mesh
            position={[0, 1.05, -0.25]}
            scale={[3.5, 1.7, 2.7]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallLitSW}
            castShadow
            receiveShadow
          />
          <mesh
            position={[0, 0.9, 1.12]}
            scale={[2.5, 0.95, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.windowAmberSoft}
          />
        </group>
        {/* Flat roof with parapet */}
        <group {...riseTransform(roofT, 1.9)}>
          <mesh
            position={[0, 1.98, -0.25]}
            scale={[3.7, 0.18, 2.9]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.roofLit}
            castShadow
            receiveShadow
          />
        </group>
        {/* Blank awning & outdoor patio tables / planters */}
        <group {...riseTransform(detailT, 0.2)}>
          <mesh
            position={[0, 1.48, 1.42]}
            rotation={[0.35, 0, 0]}
            scale={[3.2, 0.1, 0.75]}
            geometry={SHARED_GEOMETRIES.box}
            material={isRetail ? SHARED_MATERIALS.waterShallow : SHARED_MATERIALS.accentCoral}
            castShadow
          />
          {[-0.95, 0.95].map((tx, idx) => (
            <group key={`patio-${idx}`} position={[tx, 0.2, 1.65]}>
              <mesh
                position={[0, 0.22, 0]}
                scale={[0.26, 0.06, 0.26]}
                geometry={SHARED_GEOMETRIES.cyl12}
                material={SHARED_MATERIALS.roofLit}
              />
              <mesh
                position={[0, 0.11, 0]}
                scale={[0.04, 0.22, 0.04]}
                geometry={SHARED_GEOMETRIES.cyl8}
                material={SHARED_MATERIALS.wallShadedSE}
              />
              <mesh
                position={[0, 0.65, 0]}
                scale={[0.42, 0.22, 0.42]}
                geometry={SHARED_GEOMETRIES.cone8}
                material={idx === 0 ? SHARED_MATERIALS.waterShallow : SHARED_MATERIALS.flowerYellow}
              />
            </group>
          ))}
        </group>
      </group>
    );
  }

  if (variant === 'townhouse') {
    return (
      <group>
        {/* Plinth */}
        <group {...riseTransform(plinthT, 0)}>
          <mesh
            position={[0, 0.1, 0]}
            scale={[4.2, 0.2, 4.0]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.sidewalk}
            receiveShadow
            castShadow
          />
        </group>
        {/* 2-story body & windows */}
        <group {...riseTransform(bodyT, 0.2)}>
          <mesh
            position={[0, 1.45, 0]}
            scale={[3.2, 2.5, 2.8]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallLitSW}
            castShadow
            receiveShadow
          />
          {[-0.75, 0.75].map((wx, idx) => (
            <React.Fragment key={`thw-${idx}`}>
              <mesh
                position={[wx, 2.1, 1.42]}
                scale={[0.55, 0.6, 0.06]}
                geometry={SHARED_GEOMETRIES.box}
                material={idx === 1 ? SHARED_MATERIALS.windowLitSoft : SHARED_MATERIALS.windowDark}
              />
              <mesh
                position={[wx, 0.9, 1.42]}
                scale={[0.55, 0.6, 0.06]}
                geometry={SHARED_GEOMETRIES.box}
                material={idx === 0 ? SHARED_MATERIALS.windowLitWarm : SHARED_MATERIALS.windowLitCool}
              />
            </React.Fragment>
          ))}
        </group>
        {/* Roof & parapet */}
        <group {...riseTransform(roofT, 2.7)}>
          <mesh
            position={[0, 2.78, 0]}
            scale={[3.38, 0.18, 2.98]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.roofLit}
            castShadow
            receiveShadow
          />
        </group>
        {/* Front balcony with glass railing & planter */}
        <group {...riseTransform(detailT, 1.5)}>
          <mesh
            position={[0, 1.55, 1.58]}
            scale={[1.9, 0.1, 0.48]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.roofLit}
          />
          <mesh
            position={[0, 1.72, 1.79]}
            scale={[1.9, 0.24, 0.04]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.glassRail}
          />
          <mesh
            position={[0, 1.85, 1.79]}
            scale={[1.92, 0.04, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.metalDark}
          />
          <mesh
            position={[0, 1.66, 1.6]}
            scale={[1.1, 0.14, 0.16]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.grassMid}
          />
          {/* Entrance door + warm sconce */}
          <mesh
            position={[0, 0.62, 1.42]}
            scale={[0.56, 0.84, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.entranceGlow}
          />
        </group>
      </group>
    );
  }

  if (variant === 'pavilion' || variant === 'research' || variant === 'waterfront') {
    const isResearch = variant === 'research';
    const isWaterfront = variant === 'waterfront';

    return (
      <group>
        {/* Plinth (warm wood deck for waterfront, stone sidewalk otherwise) */}
        <group {...riseTransform(plinthT, 0)}>
          <mesh
            position={[0, 0.1, 0]}
            scale={[4.8, 0.2, 4.4]}
            geometry={SHARED_GEOMETRIES.box}
            material={isWaterfront ? SHARED_MATERIALS.woodWarm : SHARED_MATERIALS.sidewalk}
            receiveShadow
            castShadow
          />
        </group>

        {/* Ground floor glass pavilion core + columns */}
        <group {...riseTransform(bodyT, 0.2)}>
          <mesh
            position={[0, 0.95, 0]}
            scale={[3.9, 1.5, 3.3]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.windowDark}
            castShadow
            receiveShadow
          />
          <mesh
            position={[-0.7, 0.9, 1.66]}
            scale={[1.1, 0.9, 0.04]}
            geometry={SHARED_GEOMETRIES.box}
          >
            {active ? (
              <meshStandardMaterial
                color={PALETTE.windowAmber}
                emissive={PALETTE.windowAmber}
                emissiveIntensity={amberIntensity}
              />
            ) : (
              <primitive object={SHARED_MATERIALS.windowAmberSoft} attach="material" />
            )}
          </mesh>
          {[-1.9, -0.65, 0.65, 1.9].map((x, idx) => (
            <React.Fragment key={`col-${idx}`}>
              <mesh
                position={[x, 0.95, 1.66]}
                scale={[0.16, 1.52, 0.16]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallLitSW}
              />
              <mesh
                position={[x, 0.95, -1.66]}
                scale={[0.16, 1.52, 0.16]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallShadedSE}
              />
            </React.Fragment>
          ))}
        </group>

        {/* Overhanging flat roof slab */}
        <group {...riseTransform(upperT, 1.7)}>
          <mesh
            position={[0, 1.82, 0]}
            scale={[4.4, 0.22, 3.8]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.roofLit}
            castShadow
            receiveShadow
          />
        </group>

        {/* Upper 2nd-story offset studio box */}
        <group {...riseTransform(roofT, 1.92)}>
          <mesh
            position={[-0.45, 2.48, -0.2]}
            scale={[2.6, 1.1, 2.3]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallLitSW}
            castShadow
            receiveShadow
          />
          <mesh
            position={[-0.45, 2.48, 0.96]}
            scale={[1.7, 0.55, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.windowDark}
          />
          <mesh
            position={[-0.45, 3.1, -0.2]}
            scale={[2.72, 0.16, 2.42]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.roofLit}
            castShadow
            receiveShadow
          />
        </group>

        {/* Architectural roof detail: skylight for research, canopy for waterfront, signage only on interactive */}
        <group {...riseTransform(detailT, 1.92)}>
          {isResearch ? (
            <mesh
              position={[-0.45, 3.3, -0.2]}
              scale={[1.4, 0.24, 1.1]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.waterShallow}
            />
          ) : isWaterfront ? (
            <mesh
              position={[1.3, 2.05, 1.25]}
              scale={[1.2, 0.12, 0.9]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.waterShallow}
            />
          ) : !isDecorative ? (
            <mesh position={[1.3, 2.15, 1.25]} scale={[1.1, 0.35, 0.16]} geometry={SHARED_GEOMETRIES.box}>
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={active ? 1.1 : 0.45}
                roughness={0.3}
              />
            </mesh>
          ) : (
            <mesh
              position={[1.3, 2.08, 1.25]}
              scale={[0.85, 0.28, 0.55]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.wallShadedSE}
            />
          )}
        </group>
      </group>
    );
  }

  // Gabled-roof studio cottage
  return (
    <group>
      {/* Plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.1, 0]}
          scale={[4.4, 0.2, 4.0]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
      </group>

      {/* Main cottage body, entry & windows */}
      <group {...riseTransform(bodyT, 0.2)}>
        <mesh
          position={[0, 1.05, 0]}
          scale={[3.4, 1.7, 2.9]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 0.25, 1.62]}
          scale={[1.1, 0.12, 0.44]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
        />
        <mesh
          position={[0, 0.72, 1.47]}
          scale={[0.62, 0.92, 0.06]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[0, 1.24, 1.62]}
          scale={[1.05, 0.08, 0.44]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
          castShadow
        />
        <mesh
          position={[0.48, 1.05, 1.52]}
          scale={[0.1, 0.16, 0.08]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        {[-1.05, 1.05].map((x, idx) => (
          <mesh
            key={`fg-${idx}`}
            position={[x, 1.05, 1.47]}
            scale={[0.52, 0.56, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={idx === 0 ? SHARED_MATERIALS.windowAmberSoft : SHARED_MATERIALS.windowDark}
          />
        ))}
        {[-0.65, 0.65].map((z, idx) => (
          <React.Fragment key={`sg-${idx}`}>
            <mesh
              position={[1.72, 1.05, z]}
              scale={[0.06, 0.52, 0.52]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.windowDark}
            />
            <mesh
              position={[-1.72, 1.05, z]}
              scale={[0.06, 0.52, 0.52]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.windowDark}
            />
          </React.Fragment>
        ))}
      </group>

      {/* Pitched gabled roof */}
      <group {...riseTransform(roofT, 1.9)}>
        <mesh
          position={[0, 2.32, 0.8]}
          rotation={[0.56, 0, 0]}
          scale={[3.8, 0.16, 1.9]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 2.32, -0.8]}
          rotation={[-0.56, 0, 0]}
          scale={[3.8, 0.16, 1.9]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofSecondary}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 2.82, 0]}
          scale={[3.84, 0.14, 0.22]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallShadedSE}
        />
        <mesh
          position={[0, 2.22, 0]}
          rotation={[Math.PI / 4, 0, 0]}
          scale={[3.36, 1.0, 1.0]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallTrim}
        />
      </group>

      {/* Chimney */}
      <group {...riseTransform(detailT, 2.2)}>
        <mesh
          position={[1.05, 2.65, -0.55]}
          scale={[0.42, 0.9, 0.42]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallShadedSE}
        />
      </group>
    </group>
  );
}

export default SmallStudio;
