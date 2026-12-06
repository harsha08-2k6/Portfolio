import React from 'react';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * Tall Glass / Modernist Skyscraper (6-9 stories, stepped setback)
 * Detailed with vertical corner pilasters, projecting floor cornice ledges,
 * recessed reflective ribbon windows with mullions, ground-floor lobby with
 * steps, canopy & warm wall sconces, and rooftop mechanical penthouse/HVAC.
 */
export function Skyscraper({
  variant = 'corporate',
  accentColor = PALETTE.accentCyan,
  isHovered = false,
  isSelected = false,
  isDecorative = false,
  constructionProgress = 1,
}) {
  const active = !isDecorative && (isHovered || isSelected);
  const glowIntensity = isSelected ? 1.15 : isHovered ? 0.85 : 0.25;
  const amberIntensity = active ? 1.2 : 0.55;
  const isSlim = variant === 'slim' || variant === 'office' || variant === 'commercial';

  const podiumFloors = isSlim ? 2 : 3;
  const mainFloors = isSlim ? 3 : 4;
  const upperFloors = isSlim ? 1 : 2;
  const floorH = 0.85;

  const totalFloors = podiumFloors + mainFloors + upperFloors;
  const plinthT = stageProgress(constructionProgress, 0.0, 0.14);
  const lobbyT = stageProgress(constructionProgress, 0.12, 0.3);
  const podiumLipT = stageProgress(constructionProgress, 0.32, 0.44);
  const mainLedgeT = stageProgress(constructionProgress, 0.62, 0.74);
  const roofT = stageProgress(constructionProgress, 0.78, 0.9);
  const penthouseT = stageProgress(constructionProgress, 0.88, 1.0);

  const floorScale = (idx) => {
    const start = 0.08 + (idx / totalFloors) * 0.68;
    const end = start + 0.16;
    return stageProgress(constructionProgress, start, Math.min(0.84, end));
  };

  const renderRibbonFloor = (y, w, d, floorIdx, hasAmber = false) => {
    const ft = floorScale(floorIdx);
    if (ft <= 0.005) return null;
    const slabH = 0.22;
    const glassH = floorH - slabH;
    const mullionCount = Math.max(2, Math.floor(w / 0.9));
    const mullionStep = w / (mullionCount + 1);
    const cornerOffsetW = w / 2 - 0.12;
    const cornerOffsetD = d / 2 - 0.12;

    return (
      <group key={`fl-${floorIdx}-${w}`} position={[0, y, 0]} scale={[1, ft, 1]}>
        {/* Recessed reflective glass core */}
        <mesh
          position={[0, glassH / 2, 0]}
          scale={[w - 0.18, glassH, d - 0.18]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.glassReflective}
          castShadow
          receiveShadow
        />

        {/* Warm/soft/cool lit window segments */}
        {hasAmber && (
          <>
            <mesh
              position={[-w * 0.18, glassH / 2, (d - 0.14) / 2]}
              scale={[w * 0.26, glassH * 0.72, 0.04]}
              geometry={SHARED_GEOMETRIES.box}
            >
              {active ? (
                <meshStandardMaterial
                  color={PALETTE.windowAmber}
                  emissive={PALETTE.windowAmber}
                  emissiveIntensity={amberIntensity}
                  roughness={0.3}
                />
              ) : (
                <primitive
                  object={floorIdx % 2 === 0 ? SHARED_MATERIALS.windowLitWarm : SHARED_MATERIALS.windowLitSoft}
                  attach="material"
                />
              )}
            </mesh>
            <mesh
              position={[(w - 0.14) / 2, glassH / 2, d * 0.15]}
              scale={[0.04, glassH * 0.72, d * 0.24]}
              geometry={SHARED_GEOMETRIES.box}
            >
              {active ? (
                <meshStandardMaterial
                  color={PALETTE.windowAmber}
                  emissive={PALETTE.windowAmber}
                  emissiveIntensity={amberIntensity}
                  roughness={0.3}
                />
              ) : (
                <primitive
                  object={floorIdx % 2 === 0 ? SHARED_MATERIALS.windowLitCool : SHARED_MATERIALS.windowLitWarm}
                  attach="material"
                />
              )}
            </mesh>
          </>
        )}

        {/* 4 Corner structural pilasters */}
        {[
          [-cornerOffsetW, -cornerOffsetD],
          [cornerOffsetW, -cornerOffsetD],
          [-cornerOffsetW, cornerOffsetD],
          [cornerOffsetW, cornerOffsetD],
        ].map(([cx, cz], cIdx) => (
          <mesh
            key={`pil-${cIdx}`}
            position={[cx, glassH / 2, cz]}
            scale={[0.24, glassH + 0.04, 0.24]}
            geometry={SHARED_GEOMETRIES.box}
            material={cx > 0 && cz < 0 ? SHARED_MATERIALS.wallShadedSE : SHARED_MATERIALS.wallLitSW}
          />
        ))}

        {/* Vertical mullions on all 4 faces */}
        {Array.from({ length: mullionCount }).map((_, mIdx) => {
          const offset = -w / 2 + mullionStep * (mIdx + 1);
          return (
            <React.Fragment key={`m-${mIdx}`}>
              <mesh
                position={[offset, glassH / 2, (d - 0.08) / 2]}
                scale={[0.08, glassH, 0.09]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallTrim}
              />
              <mesh
                position={[offset, glassH / 2, -(d - 0.08) / 2]}
                scale={[0.08, glassH, 0.09]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallShadedSE}
              />
              <mesh
                position={[(w - 0.08) / 2, glassH / 2, offset]}
                scale={[0.09, glassH, 0.08]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallShadedSE}
              />
              <mesh
                position={[-(w - 0.08) / 2, glassH / 2, offset]}
                scale={[0.09, glassH, 0.08]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.wallLitSW}
              />
            </React.Fragment>
          );
        })}

        {/* Crisp projecting floor cornice slab */}
        <mesh
          position={[0, glassH + slabH / 2, 0]}
          scale={[w + 0.08, slabH, d + 0.08]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* Subtle horizontal sunshade lip */}
        <mesh
          position={[0, glassH + 0.04, 0]}
          scale={[w + 0.14, 0.05, d + 0.14]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofSecondary}
        />
      </group>
    );
  };

  const podiumTop = 0.25 + podiumFloors * floorH;
  const mainTop = podiumTop + mainFloors * floorH;
  const upperTop = mainTop + upperFloors * floorH;

  return (
    <group>
      {/* Plinth / sidewalk base */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.125, 0]}
          scale={[5.2, 0.25, 5.2]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
      </group>

      {/* Podium (2-3 stories) */}
      {Array.from({ length: podiumFloors }).map((_, i) =>
        renderRibbonFloor(0.25 + i * floorH, 4.6, 4.6, i, i === 1)
      )}

      {/* Detailed Ground-Floor Lobby Entrance (+Z front) */}
      <group {...riseTransform(lobbyT, 0.25)}>
        {/* Exterior entry steps */}
        <mesh
          position={[0, 0.29, 2.48]}
          scale={[1.8, 0.08, 0.36]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
          receiveShadow
        />
        {/* Lobby glass vestibule & warm interior glow */}
        <mesh
          position={[0, 0.68, 2.26]}
          scale={[1.5, 0.72, 0.16]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        {/* Door frame mullions */}
        <mesh
          position={[0, 0.68, 2.35]}
          scale={[0.08, 0.74, 0.06]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
        {/* Cantilevered entrance canopy */}
        <mesh
          position={[0, 1.12, 2.52]}
          scale={[2.0, 0.09, 0.62]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
          castShadow
        />
        {/* Twin warm exterior wall sconces */}
        {[-0.95, 0.95].map((sx, idx) => (
          <mesh
            key={`sc-${idx}`}
            position={[sx, 0.88, 2.34]}
            scale={[0.1, 0.18, 0.08]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.entranceGlow}
          />
        ))}
      </group>

      {/* Podium roof parapet lip */}
      <group {...riseTransform(podiumLipT, podiumTop)}>
        <mesh
          position={[0, podiumTop + 0.08, 0]}
          scale={[4.74, 0.16, 4.74]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          receiveShadow
          castShadow
        />
      </group>

      {/* Main shaft (3-4 stories) */}
      {Array.from({ length: mainFloors }).map((_, i) =>
        renderRibbonFloor(podiumTop + i * floorH, 3.6, 3.6, podiumFloors + i, i === 1 || i === 3)
      )}

      {/* Main shaft setback ledge */}
      <group {...riseTransform(mainLedgeT, mainTop)}>
        <mesh
          position={[0, mainTop + 0.08, 0]}
          scale={[3.74, 0.16, 3.74]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          receiveShadow
          castShadow
        />
      </group>

      {/* Upper setback (1-2 stories) */}
      {Array.from({ length: upperFloors }).map((_, i) =>
        renderRibbonFloor(mainTop + i * floorH, 2.8, 2.8, podiumFloors + mainFloors + i, i === 0)
      )}

      {/* Top architectural trim (emissive accent only on interactive portfolio buildings) */}
      <group {...riseTransform(roofT, upperTop)}>
        {isDecorative ? (
          <mesh
            position={[0, upperTop + 0.14, 0]}
            scale={[2.88, 0.18, 2.88]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallShadedSE}
          />
        ) : (
          <mesh position={[0, upperTop + 0.14, 0]} scale={[2.88, 0.18, 2.88]} geometry={SHARED_GEOMETRIES.box}>
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={glowIntensity}
              roughness={0.3}
            />
          </mesh>
        )}

        <mesh
          position={[0, upperTop + 0.28, 0]}
          scale={[2.94, 0.12, 2.94]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
          receiveShadow
        />

        {/* Parapet walls (4 edges) */}
        <mesh
          position={[0, upperTop + 0.42, 1.4]}
          scale={[2.94, 0.16, 0.14]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
        />
        <mesh
          position={[0, upperTop + 0.42, -1.4]}
          scale={[2.94, 0.16, 0.14]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofSecondary}
        />
        <mesh
          position={[1.4, upperTop + 0.42, 0]}
          scale={[0.14, 0.16, 2.66]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallShadedSE}
        />
        <mesh
          position={[-1.4, upperTop + 0.42, 0]}
          scale={[0.14, 0.16, 2.66]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
        />
      </group>

      {/* Mechanical penthouse, louvers & HVAC boxes */}
      <group {...riseTransform(penthouseT, upperTop + 0.34)}>
        <mesh
          position={[-0.3, upperTop + 0.68, -0.25]}
          scale={[1.25, 0.7, 1.1]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        <mesh
          position={[-0.3, upperTop + 0.68, 0.31]}
          scale={[0.9, 0.35, 0.04]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
        <mesh
          position={[-0.3, upperTop + 1.06, -0.25]}
          scale={[1.34, 0.08, 1.2]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
        />
        <mesh
          position={[0.65, upperTop + 0.52, 0.5]}
          scale={[0.55, 0.36, 0.55]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallShadedSE}
        />
        <mesh
          position={[0.65, upperTop + 0.52, -0.35]}
          scale={[0.48, 0.32, 0.42]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallTrim}
        />
      </group>
    </group>
  );
}

export default Skyscraper;
