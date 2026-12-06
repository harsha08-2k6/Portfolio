import React from 'react';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * Cylindrical Tower / Drum
 * Detailed with recessed reflective glass rings, vertical mullion pilasters,
 * projecting cornice slabs, ground-floor glass lobby vestibule with sconces,
 * and circular rooftop mechanical hub.
 */
export function CylindricalTower({
  variant = 'tall',
  accentColor = PALETTE.accentLime,
  isHovered = false,
  isSelected = false,
  isDecorative = false,
  constructionProgress = 1,
}) {
  const isWide = variant === 'wide';
  const active = !isDecorative && (isHovered || isSelected);

  const tiers = isWide ? 5 : 8;
  const radius = isWide ? 2.15 : 1.55;
  const floorH = isWide ? 0.78 : 0.84;
  const slabH = 0.24;
  const glassH = floorH - slabH;
  const mullionCount = isWide ? 14 : 10;

  const topY = 0.2 + tiers * floorH;
  const plinthT = stageProgress(constructionProgress, 0.0, 0.14);
  const lobbyT = stageProgress(constructionProgress, 0.12, 0.3);
  const roofT = stageProgress(constructionProgress, 0.78, 0.92);
  const hubT = stageProgress(constructionProgress, 0.88, 1.0);

  return (
    <group>
      {/* Circular stepped plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh
          position={[0, 0.1, 0]}
          scale={[radius + 0.5, 0.2, radius + 0.5]}
          geometry={SHARED_GEOMETRIES.cyl24}
          material={SHARED_MATERIALS.sidewalk}
          receiveShadow
          castShadow
        />
      </group>

      {/* Projecting Ground-Floor Glass Lobby Vestibule (+Z) */}
      <group {...riseTransform(lobbyT, 0.2)}>
        <mesh
          position={[0, 0.24, radius + 0.2]}
          scale={[1.4, 0.08, 0.35]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.stoneLight}
        />
        <mesh
          position={[0, 0.56, radius - 0.02]}
          scale={[1.1, 0.6, 0.24]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[0, 0.9, radius + 0.12]}
          scale={[1.4, 0.09, 0.45]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
          castShadow
        />
        {[-0.65, 0.65].map((sx, idx) => (
          <mesh
            key={`csc-${idx}`}
            position={[sx, 0.7, radius + 0.08]}
            scale={[0.08, 0.16, 0.06]}
            geometry={SHARED_GEOMETRIES.box}
            material={SHARED_MATERIALS.entranceGlow}
          />
        ))}
      </group>

      {/* Alternating window rings and mint floor slabs */}
      {Array.from({ length: tiers }).map((_, i) => {
        const start = 0.08 + (i / tiers) * 0.68;
        const ft = stageProgress(constructionProgress, start, Math.min(0.84, start + 0.18));
        if (ft <= 0.005) return null;
        const y = 0.2 + i * floorH;
        const isAmberBand = i === Math.floor(tiers / 2) || (active && i === tiers - 2);

        return (
          <group key={`tier-${i}`} position={[0, y, 0]} scale={[1, ft, 1]}>
            {/* Recessed reflective glass cylinder */}
            <mesh
              position={[0, glassH / 2, 0]}
              scale={[radius - 0.1, glassH, radius - 0.1]}
              geometry={SHARED_GEOMETRIES.cyl24}
              material={SHARED_MATERIALS.glassReflective}
              castShadow
              receiveShadow
            />

            {/* Lit window arc */}
            {isAmberBand && (
              <mesh position={[0, glassH / 2, 0]} rotation={[0, 0.6, 0]}>
                <cylinderGeometry
                  args={[radius - 0.08, radius - 0.08, glassH * 0.7, 8, 1, true, 0, Math.PI * 0.45]}
                />
                {active ? (
                  <meshStandardMaterial
                    color={PALETTE.windowAmber}
                    emissive={PALETTE.windowAmber}
                    emissiveIntensity={1.1}
                    roughness={0.3}
                  />
                ) : (
                  <primitive
                    object={i % 2 === 0 ? SHARED_MATERIALS.windowLitWarm : SHARED_MATERIALS.windowLitSoft}
                    attach="material"
                  />
                )}
              </mesh>
            )}

            {/* Vertical mullion pilasters */}
            {Array.from({ length: mullionCount }).map((__, m) => {
              const angle = (m / mullionCount) * Math.PI * 2;
              const mx = Math.cos(angle) * (radius - 0.05);
              const mz = Math.sin(angle) * (radius - 0.05);
              return (
                <mesh
                  key={`cm-${m}`}
                  position={[mx, glassH / 2, mz]}
                  rotation={[0, -angle, 0]}
                  scale={[0.08, glassH, 0.1]}
                  geometry={SHARED_GEOMETRIES.box}
                  material={SHARED_MATERIALS.wallTrim}
                />
              );
            })}

            {/* Pale-mint projecting cornice floor slab */}
            <mesh
              position={[0, glassH + slabH / 2, 0]}
              scale={[radius + 0.04, slabH, radius + 0.04]}
              geometry={SHARED_GEOMETRIES.cyl24}
              material={SHARED_MATERIALS.wallLitSW}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}

      {/* Accent illumination ring near roof + Circular roof & parapet rim */}
      <group {...riseTransform(roofT, topY)}>
        {isDecorative ? (
          <mesh
            position={[0, topY + 0.06, 0]}
            scale={[radius + 0.05, 0.1, radius + 0.05]}
            geometry={SHARED_GEOMETRIES.cyl24}
            material={SHARED_MATERIALS.wallShadedSE}
          />
        ) : (
          <mesh
            position={[0, topY + 0.06, 0]}
            scale={[radius + 0.05, 0.1, radius + 0.05]}
            geometry={SHARED_GEOMETRIES.cyl24}
          >
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={active ? 1.0 : 0.22}
              roughness={0.35}
            />
          </mesh>
        )}

        <mesh
          position={[0, topY + 0.16, 0]}
          scale={[radius + 0.06, 0.12, radius + 0.06]}
          geometry={SHARED_GEOMETRIES.cyl24}
          material={SHARED_MATERIALS.roofLit}
          castShadow
          receiveShadow
        />

        <mesh
          position={[0, topY + 0.24, 0]}
          scale={[radius * 0.72, 0.06, radius * 0.72]}
          geometry={SHARED_GEOMETRIES.cyl24}
          material={SHARED_MATERIALS.wallShadedSE}
          receiveShadow
        />
      </group>

      {/* Central mechanical hub & louver cap */}
      <group {...riseTransform(hubT, topY + 0.24)}>
        <mesh
          position={[0, topY + 0.45, 0]}
          scale={[radius * 0.38, 0.38, radius * 0.38]}
          geometry={SHARED_GEOMETRIES.cyl16}
          material={SHARED_MATERIALS.wallLitSW}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, topY + 0.68, 0]}
          scale={[radius * 0.28, 0.12, radius * 0.28]}
          geometry={SHARED_GEOMETRIES.cyl16}
          material={SHARED_MATERIALS.roofLit}
          castShadow
        />
      </group>
    </group>
  );
}

export default CylindricalTower;
