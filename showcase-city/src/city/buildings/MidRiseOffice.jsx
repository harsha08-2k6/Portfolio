import React from 'react';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * Mid-Rise Office / Apartment / Commercial Block (3-4 stories)
 * Detailed with vertical corner pilasters, projecting floor cornice bands,
 * 3D recessed window frames, ground-floor lobby with steps & warm sconces,
 * protruding balconies with glass railings, and rooftop HVAC.
 */
export function MidRiseOffice({
  variant = 'office',
  accentColor = PALETTE.accentCoral,
  isHovered = false,
  isSelected = false,
  isDecorative = false,
  constructionProgress = 1,
}) {
  const active = !isDecorative && (isHovered || isSelected);
  const amberIntensity = active ? 1.2 : 0.6;
  const isApartment = variant === 'apartment' || variant === 'residential';
  const isCommercial = variant === 'commercial' || variant === 'retail';

  const mainW = 4.6;
  const mainD = 3.2;
  const mainH = 3.8;
  const wingW = 2.2;
  const wingD = 2.0;
  const wingH = 2.9;

  const litSet = new Set(['0-2', '1-4', '2-1', '2-3', '3-0']);

  const renderWindowGrid = (cols, rows, faceW, faceH, pos, rotY) => {
    const stepX = (faceW - 0.85) / Math.max(1, cols - 1);
    const stepY = (faceH - 1.1) / Math.max(1, rows - 1);
    const startX = -(faceW - 0.85) / 2;
    const startY = 0.75;

    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const isWarm = litSet.has(`${r}-${c}`) || (active && (r + c) % 4 === 0);
            const isSoft = !isWarm && (r * 3 + c) % 7 === 0;
            const isCool = !isWarm && !isSoft && (r + c * 2) % 9 === 0;
            const mat = isWarm
              ? active
                ? undefined
                : SHARED_MATERIALS.windowLitWarm
              : isSoft
                ? SHARED_MATERIALS.windowLitSoft
                : isCool
                  ? SHARED_MATERIALS.windowLitCool
                  : SHARED_MATERIALS.windowDark;

            const wx = startX + c * stepX;
            const wy = startY + r * stepY;

            if (isDecorative) {
              return (
                <mesh
                  key={`win-${r}-${c}`}
                  position={[wx, wy, 0.01]}
                  scale={[0.42, 0.5, 0.06]}
                  geometry={SHARED_GEOMETRIES.box}
                  material={mat}
                />
              );
            }

            return (
              <group key={`win-${r}-${c}`} position={[wx, wy, 0]}>
                {/* 3D recessed window frame surround */}
                <mesh
                  position={[0, 0, -0.015]}
                  scale={[0.48, 0.56, 0.06]}
                  geometry={SHARED_GEOMETRIES.box}
                  material={SHARED_MATERIALS.metalDark}
                />
                {/* Recessed glass pane */}
                <mesh
                  position={[0, 0, 0.01]}
                  scale={[0.38, 0.46, 0.05]}
                  geometry={SHARED_GEOMETRIES.box}
                  material={mat}
                >
                  {isWarm && active && (
                    <meshStandardMaterial
                      color={PALETTE.windowAmber}
                      emissive={PALETTE.windowAmber}
                      emissiveIntensity={amberIntensity}
                      roughness={0.35}
                    />
                  )}
                </mesh>
                {/* Projecting window sill */}
                <mesh
                  position={[0, -0.28, 0.04]}
                  scale={[0.5, 0.05, 0.09]}
                  geometry={SHARED_GEOMETRIES.box}
                  material={SHARED_MATERIALS.wallTrim}
                />
              </group>
            );
          })
        )}
      </group>
    );
  };

  const plinthT = stageProgress(constructionProgress, 0.0, 0.15);
  const mainBodyT = stageProgress(constructionProgress, 0.12, 0.56);
  const wingBodyT = stageProgress(constructionProgress, 0.24, 0.64);
  const facadeT = stageProgress(constructionProgress, 0.52, 0.78);
  const roofT = stageProgress(constructionProgress, 0.72, 0.88);
  const hvacT = stageProgress(constructionProgress, 0.85, 1.0);

  return (
    <group>
      {/* Base plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.1, 0]}
          scale={[5.4, 0.2, 5.4]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
      </group>

      {/* Main 4-story block + horizontal cornice ledges + corner pilasters */}
      <group {...riseTransform(mainBodyT, 0.2)}>
        <mesh
          position={[0, 0.2 + mainH / 2, -0.5]}
          scale={[mainW, mainH, mainD]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {/* Horizontal floor cornice bands */}
        {[1.15, 2.05, 2.95].map((cy, idx) => (
          <mesh
            key={`mc-${idx}`}
            position={[0, cy, -0.5]}
            scale={[mainW + 0.1, 0.08, mainD + 0.1]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallTrim}
          />
        ))}
        {/* 4 Corner pilasters */}
        {[
          [-mainW / 2, -0.5 - mainD / 2],
          [mainW / 2, -0.5 - mainD / 2],
          [-mainW / 2, -0.5 + mainD / 2],
          [mainW / 2, -0.5 + mainD / 2],
        ].map(([px, pz], idx) => (
          <mesh
            key={`mp-${idx}`}
            position={[px, 0.2 + mainH / 2, pz]}
            scale={[0.22, mainH, 0.22]}
            geometry={SHARED_GEOMETRIES.box}
            material={px > 0 ? SHARED_MATERIALS.wallShadedSE : SHARED_MATERIALS.roofSecondary}
          />
        ))}
      </group>

      {/* Main block roof & parapet */}
      <group {...riseTransform(roofT, 0.2 + mainH)}>
        <mesh
          position={[0, 0.2 + mainH + 0.08, -0.5]}
          scale={[mainW + 0.16, 0.16, mainD + 0.16]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
          receiveShadow
        />
        {isDecorative ? (
          <mesh
            position={[0, 0.2 + mainH - 0.02, -0.5]}
            scale={[mainW + 0.08, 0.08, mainD + 0.08]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallShadedSE}
          />
        ) : (
          <mesh
            position={[0, 0.2 + mainH - 0.02, -0.5]}
            scale={[mainW + 0.08, 0.08, mainD + 0.08]}
            geometry={SHARED_GEOMETRIES.box}
          >
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={active ? 0.9 : 0.2}
              roughness={0.4}
            />
          </mesh>
        )}
      </group>

      {/* Main block window grids (Front, Back, Left, Right) */}
      <group {...riseTransform(facadeT, 0.2)}>
        {renderWindowGrid(6, 4, mainW, mainH, [0, 0.2, -0.5 + mainD / 2 + 0.02], 0)}
        {renderWindowGrid(6, 4, mainW, mainH, [0, 0.2, -0.5 - mainD / 2 - 0.02], Math.PI)}
        {renderWindowGrid(4, 4, mainD, mainH, [mainW / 2 + 0.02, 0.2, -0.5], Math.PI / 2)}
        {renderWindowGrid(4, 4, mainD, mainH, [-mainW / 2 - 0.02, 0.2, -0.5], -Math.PI / 2)}
      </group>

      {/* L-shaped front wing (3 stories) */}
      <group {...riseTransform(wingBodyT, 0.2)}>
        <mesh
          position={[-1.2, 0.2 + wingH / 2, 1.8]}
          scale={[wingW, wingH, wingD]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        {[1.15, 2.05].map((cy, idx) => (
          <mesh
            key={`wc-${idx}`}
            position={[-1.2, cy, 1.8]}
            scale={[wingW + 0.08, 0.07, wingD + 0.08]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.wallTrim}
          />
        ))}
      </group>
      <group {...riseTransform(roofT, 0.2 + wingH)}>
        <mesh
          position={[-1.2, 0.2 + wingH + 0.07, 1.8]}
          scale={[wingW + 0.14, 0.14, wingD + 0.14]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.roofLit}
          castShadow
          receiveShadow
        />
      </group>

      <group {...riseTransform(facadeT, 0.2)}>
        {renderWindowGrid(3, 3, wingW, wingH, [-1.2, 0.2, 1.8 + wingD / 2 + 0.02], 0)}
        {renderWindowGrid(2, 3, wingD, wingH, [-1.2 + wingW / 2 + 0.02, 0.2, 1.8], Math.PI / 2)}
        {renderWindowGrid(2, 3, wingD, wingH, [-1.2 - wingW / 2 - 0.02, 0.2, 1.8], -Math.PI / 2)}

        {/* Detailed Ground-Floor Lobby Entrance (steps + glass doors + warm sconces + canopy) */}
        <mesh
          position={[1.1, 0.24, 1.38]}
          scale={[1.45, 0.08, 0.42]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
        />
        <mesh
          position={[1.1, 0.58, 1.13]}
          scale={[1.12, 0.68, 0.08]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[1.1, 0.58, 1.18]}
          scale={[0.06, 0.7, 0.04]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
        <mesh
          position={[1.1, 1.0, 1.32]}
          scale={[isCommercial ? 2.1 : 1.5, 0.1, 0.68]}
          geometry={SHARED_GEOMETRIES.box}
          material={isCommercial ? SHARED_MATERIALS.accentCoral : SHARED_MATERIALS.metalDark}
          castShadow
        />
        {[0.44, 1.76].map((sx, idx) => (
          <mesh
            key={`ms-${idx}`}
            position={[sx, 0.76, 1.15]}
            scale={[0.08, 0.16, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.entranceGlow}
          />
        ))}

        {/* Protruding balconies with glass railings */}
        {(isApartment ? [1.55, 2.5] : [2.45]).map((by, idx) => (
          <group key={`apt-bal-${idx}`} position={[1.15, by, 1.28]}>
            <mesh scale={[1.65, 0.1, 0.48]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh
              position={[0, 0.16, 0.2]}
              scale={[1.65, 0.22, 0.04]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.glassRail}
            />
            <mesh
              position={[0, 0.28, 0.2]}
              scale={[1.68, 0.04, 0.06]}
              geometry={SHARED_GEOMETRIES.box}
              material={SHARED_MATERIALS.metalDark}
            />
            {isApartment && (
              <mesh
                position={[0, 0.12, 0.04]}
                scale={[1.0, 0.12, 0.14]}
                geometry={SHARED_GEOMETRIES.box}
                material={SHARED_MATERIALS.grassMid}
              />
            )}
          </group>
        ))}
      </group>

      {/* Rooftop HVAC, louver frame & vent units */}
      <group {...riseTransform(hvacT, 0.2 + mainH + 0.16)}>
        <mesh
          position={[-1.1, 0.2 + mainH + 0.36, -0.7]}
          scale={[0.9, 0.4, 0.75]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallShadedSE}
        />
        <mesh
          position={[-1.1, 0.2 + mainH + 0.36, -0.31]}
          scale={[0.65, 0.24, 0.04]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
        <mesh
          position={[0.9, 0.2 + mainH + 0.3, -0.3]}
          scale={[0.6, 0.28, 0.6]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.wallTrim}
        />
      </group>
    </group>
  );
}

export default MidRiseOffice;
