import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PALETTE } from '../palette';
import { stageProgress, riseTransform } from './assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './sharedAssets';

/**
 * SW Rocket Launchpad (NexDeploy / DevOps Launchpad)
 * Multi-ringed circular concrete pad with dark crosshairs, perimeter bollards,
 * launch gantry, and central white/mint rocket with nose cone and dark fins.
 */
export function RocketLaunchpad({
  accentColor = PALETTE.accentCyan,
  isHovered = false,
  isSelected = false,
  constructionProgress = 1,
}) {
  const active = isHovered || isSelected;
  const padT = stageProgress(constructionProgress, 0.0, 0.24);
  const gantryT = stageProgress(constructionProgress, 0.2, 0.56);
  const rocketT = stageProgress(constructionProgress, 0.48, 0.84);
  const noseT = stageProgress(constructionProgress, 0.78, 1.0);

  return (
    <group>
      {/* Outer circular concrete pad */}
      <group {...riseTransform(padT, 0)}>
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.8, 2.95, 0.2, 24]} />
          <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.22, 0]} receiveShadow>
          <cylinderGeometry args={[1.95, 2.05, 0.08, 24]} />
          <meshStandardMaterial color={PALETTE.wallShadedSE} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 0.27, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.03, 0.16]} />
          <meshStandardMaterial color={PALETTE.windowDark} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.27, 0]} receiveShadow>
          <boxGeometry args={[0.16, 0.03, 4.4]} />
          <meshStandardMaterial color={PALETTE.windowDark} roughness={0.7} />
        </mesh>
      </group>

      {/* Perimeter bollards & launch gantry tower */}
      <group {...riseTransform(gantryT, 0.2)}>
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const bx = Math.cos(angle) * 2.5;
          const bz = Math.sin(angle) * 2.5;
          return (
            <mesh key={`bollard-${i}`} position={[bx, 0.34, bz]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 0.3, 8]} />
              <meshStandardMaterial
                color={active ? accentColor : PALETTE.wallShadedSE}
                emissive={active ? accentColor : '#000000'}
                emissiveIntensity={active ? 0.6 : 0}
                flatShading
              />
            </mesh>
          );
        })}
        <mesh position={[-1.15, 1.85, -0.45]} castShadow>
          <boxGeometry args={[0.38, 3.2, 0.38]} />
          <meshStandardMaterial color={PALETTE.wallShadedSE} roughness={0.75} flatShading />
        </mesh>
        <mesh position={[-0.65, 2.75, -0.25]} castShadow>
          <boxGeometry args={[0.9, 0.16, 0.2]} />
          <meshStandardMaterial color={PALETTE.wallTrim} roughness={0.75} flatShading />
        </mesh>
      </group>

      {/* Central rocket body & fins */}
      <group {...riseTransform(rocketT, 0.45)}>
        <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.48, 2.5, 12]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 2.7, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.25, 12]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={active ? 1.0 : 0.35}
          />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
          <mesh
            key={`fin-${i}`}
            position={[Math.cos(ang) * 0.52, 0.85, Math.sin(ang) * 0.52]}
            rotation={[0, -ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.4, 0.75, 0.08]} />
            <meshStandardMaterial color={PALETTE.windowDark} roughness={0.6} flatShading />
          </mesh>
        ))}
      </group>

      {/* Rocket nose cone */}
      <group {...riseTransform(noseT, 3.25)}>
        <mesh position={[0, 3.7, 0]} castShadow>
          <coneGeometry args={[0.42, 0.95, 12]} />
          <meshStandardMaterial color={PALETTE.accentCoral} roughness={0.55} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/**
 * SE Coastal Lighthouse
 * Tapered white/mint-and-dark-green striped cylinder, gallery walkway,
 * glowing glass lantern room, and conical cap.
 */
export function Lighthouse({
  accentColor = PALETTE.windowAmber,
  isHovered = false,
  isSelected = false,
  constructionProgress = 1,
}) {
  const active = isHovered || isSelected;
  const plinthT = stageProgress(constructionProgress, 0.0, 0.18);
  const b1T = stageProgress(constructionProgress, 0.14, 0.34);
  const b2T = stageProgress(constructionProgress, 0.28, 0.48);
  const b3T = stageProgress(constructionProgress, 0.42, 0.62);
  const b4T = stageProgress(constructionProgress, 0.56, 0.76);
  const galleryT = stageProgress(constructionProgress, 0.72, 0.86);
  const lanternT = stageProgress(constructionProgress, 0.82, 1.0);

  return (
    <group>
      {/* Coastal rocky/stone plinth */}
      <group {...riseTransform(plinthT, 0)}>
        <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.1, 2.4, 0.36, 12]} />
          <meshStandardMaterial color={PALETTE.wallShadedSE} roughness={0.85} flatShading />
        </mesh>
      </group>

      {/* Striped tapered tower (4 alternating bands) + base doorway */}
      <group {...riseTransform(b1T, 0.36)}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.25, 1.1, 14]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
        <mesh
          position={[0, 0.75, 1.12]}
          scale={[0.48, 0.72, 0.16]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.entranceGlow}
        />
        <mesh
          position={[0, 1.16, 1.2]}
          scale={[0.66, 0.08, 0.28]}
          geometry={SHARED_GEOMETRIES.box}
          material={SHARED_MATERIALS.metalDark}
        />
      </group>
      <group {...riseTransform(b2T, 1.45)}>
        <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 1.05, 1.1, 14]} />
          <meshStandardMaterial color={PALETTE.grassDark} roughness={0.75} flatShading />
        </mesh>
      </group>
      <group {...riseTransform(b3T, 2.55)}>
        <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.92, 1.1, 14]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
      </group>
      <group {...riseTransform(b4T, 3.65)}>
        <mesh position={[0, 4.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.78, 1.0, 14]} />
          <meshStandardMaterial color={PALETTE.grassDark} roughness={0.75} flatShading />
        </mesh>
      </group>

      {/* Gallery walkway & railing */}
      <group {...riseTransform(galleryT, 4.65)}>
        <mesh position={[0, 4.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 0.88, 0.16, 14]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
      </group>

      {/* Glowing glass lantern room + Conical cap & finial */}
      <group {...riseTransform(lanternT, 4.8)}>
        <mesh position={[0, 5.18, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.75, 12]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={active ? 1.5 : 0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 5.82, 0]} castShadow>
          <coneGeometry args={[0.72, 0.65, 14]} />
          <meshStandardMaterial color={PALETTE.wallShadedSE} roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 6.24, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial
            color={PALETTE.starGold}
            emissive={PALETTE.starGold}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Botanical Fountain Plaza
 * Tiered stone/mint fountain with turquoise water basin, lush green
 * deciduous & cypress trees, colorful flower beds, and park benches.
 */
export function CentralParkTree({
  accentColor = PALETTE.accentCyan,
  isHovered = false,
  isSelected = false,
  constructionProgress = 1,
}) {
  const active = isHovered || isSelected;
  const plazaT = stageProgress(constructionProgress, 0.0, 0.25);
  const rimT = stageProgress(constructionProgress, 0.22, 0.56);
  const spoutT = stageProgress(constructionProgress, 0.52, 0.82);
  const foliageT = stageProgress(constructionProgress, 0.68, 1.0);
  const flowerColors = [
    PALETTE.flowerPink,
    PALETTE.flowerYellow,
    PALETTE.flowerCoral,
    PALETTE.flowerLavender,
  ];

  return (
    <group>
      {/* Stone & grass circular plaza base */}
      <group {...riseTransform(plazaT, 0)}>
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.4, 3.55, 0.16, 24]} />
          <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.17, 0]} receiveShadow>
          <cylinderGeometry args={[2.75, 2.75, 0.04, 24]} />
          <meshStandardMaterial color={PALETTE.grassMid} roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[1.65, 1.7, 0.06, 20]} />
          <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.8} flatShading />
        </mesh>
      </group>

      {/* Fountain outer stone rim & Turquoise water basin */}
      <group {...riseTransform(rimT, 0.2)}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.32, 0.34, 20]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 0.48, 0]} receiveShadow>
          <cylinderGeometry args={[1.08, 1.08, 0.18, 20]} />
          <meshStandardMaterial
            color={PALETTE.waterShallow}
            emissive={active ? accentColor : PALETTE.waterMid}
            emissiveIntensity={active ? 0.35 : 0.15}
            roughness={0.25}
            metalness={0.15}
          />
        </mesh>
      </group>

      {/* Fountain tiered pedestal, upper basin & water jet */}
      <group {...riseTransform(spoutT, 0.48)}>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.34, 0.62, 12]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.38, 0.2, 16]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.7} flatShading />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.08, 16]} />
          <meshStandardMaterial color={PALETTE.waterFoam} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.52, 0]}>
          <coneGeometry args={[0.14, 0.65, 10]} />
          <meshStandardMaterial
            color={PALETTE.waterFoam}
            emissive={PALETTE.waterShallow}
            emissiveIntensity={0.4}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* Trees, flower beds, benches & warm night bollards */}
      <group {...riseTransform(foliageT, 0.18)}>
        {[
          [-1.55, -1.55],
          [1.55, -1.55],
          [-1.55, 1.55],
          [1.55, 1.55],
        ].map(([bx, bz], idx) => (
          <group key={`pbol-${idx}`} position={[bx, 0.22, bz]}>
            <mesh
              position={[0, 0.18, 0]}
              scale={[0.07, 0.34, 0.07]}
              geometry={SHARED_GEOMETRIES.cyl8}
              material={SHARED_MATERIALS.metalDark}
            />
            <mesh
              position={[0, 0.36, 0]}
              scale={[0.08, 0.08, 0.08]}
              geometry={SHARED_GEOMETRIES.cyl8}
              material={SHARED_MATERIALS.entranceGlow}
            />
          </group>
        ))}
        {[
          [-2.05, -1.45, 'deciduous'],
          [2.05, -1.45, 'cypress'],
          [-2.05, 1.45, 'cypress'],
          [2.05, 1.45, 'deciduous'],
        ].map(([tx, tz, type], idx) => (
          <group key={`ptree-${idx}`} position={[tx, 0.18, tz]}>
            <mesh position={[0, 0.4, 0]} scale={[0.12, 0.8, 0.12]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.woodWarm} />
            {type === 'deciduous' ? (
              <mesh position={[0, 1.15, 0]} scale={[0.68, 0.68, 0.68]} geometry={SHARED_GEOMETRIES.dodec} material={SHARED_MATERIALS.grassLight} castShadow />
            ) : (
              <mesh position={[0, 1.35, 0]} scale={[0.46, 1.7, 0.46]} geometry={SHARED_GEOMETRIES.cone8} material={SHARED_MATERIALS.grassDark} castShadow />
            )}
          </group>
        ))}

        {[
          [0, -2.1],
          [0, 2.1],
          [-2.25, 0],
          [2.25, 0],
        ].map(([fx, fz], idx) => (
          <group key={`fbed-${idx}`} position={[fx, 0.22, fz]}>
            <mesh scale={[0.85, 0.1, 0.5]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.grassDark} receiveShadow />
            {[-0.24, 0, 0.24].map((ox, bIdx) => {
              const flowerMats = [
                SHARED_MATERIALS.flowerPink,
                SHARED_MATERIALS.flowerYellow,
                SHARED_MATERIALS.flowerCoral,
                SHARED_MATERIALS.flowerLavender,
              ];
              return (
                <mesh
                  key={`fl-${bIdx}`}
                  position={[ox, 0.12, 0]}
                  scale={[0.13, 0.13, 0.13]}
                  geometry={SHARED_GEOMETRIES.dodec}
                  material={flowerMats[(idx + bIdx) % flowerMats.length]}
                />
              );
            })}
          </group>
        ))}

        {[
          { pos: [-1.45, 0.26, 0], rot: Math.PI / 2 },
          { pos: [1.45, 0.26, 0], rot: -Math.PI / 2 },
        ].map((b, idx) => (
          <group key={`bench-${idx}`} position={b.pos} rotation={[0, b.rot, 0]}>
            <mesh position={[0, 0.1, 0]} scale={[0.8, 0.08, 0.28]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
            <mesh position={[0, 0.26, -0.11]} scale={[0.8, 0.22, 0.06]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Detailed Football Pitch / Sports Court
 * Striped grass turf, crisp pitch markings (halfway line, center circle,
 * penalty & goal boxes, corner flags), 2 3D goals with nets, and
 * 4 corner floodlight poles + 2 neutral-white pointLights for Night Mode.
 */
export function SportsCourt({
  position = [0, 0, 0],
  rotation = 0,
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const lightLeftRef = useRef(null);
  const lightRightRef = useRef(null);
  const floodMatRef = useRef(null);

  const surfaceT = stageProgress(constructionProgress, 0.0, 0.45);
  const wallsT = stageProgress(constructionProgress, 0.4, 1.0);

  useFrame(() => {
    const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;
    const intensity = mix * 6.5;
    if (lightLeftRef.current) lightLeftRef.current.intensity = intensity;
    if (lightRightRef.current) lightRightRef.current.intensity = intensity;
    if (floodMatRef.current) {
      floodMatRef.current.emissiveIntensity = 0.15 + mix * 2.1;
    }
  });

  // 8 alternating mowed grass strips across X ∈ [-3.2, 3.2]
  const stripeCount = 8;
  const stripeW = 6.4 / stripeCount;

  const renderGoal = (xPos, dir) => (
    <group position={[xPos, 0.14, 0]}>
      {/* Left & Right goalposts */}
      <mesh position={[0, 0.24, -0.58]} scale={[0.05, 0.48, 0.05]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.roofLit} castShadow />
      <mesh position={[0, 0.24, 0.58]} scale={[0.05, 0.48, 0.05]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.roofLit} castShadow />
      {/* Crossbar */}
      <mesh position={[0, 0.48, 0]} scale={[0.05, 0.05, 1.22]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
      {/* Rear stanchions */}
      <mesh position={[dir * 0.28, 0.22, -0.58]} scale={[0.56, 0.04, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.wallTrim} />
      <mesh position={[dir * 0.28, 0.22, 0.58]} scale={[0.56, 0.04, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.wallTrim} />
      {/* Translucent goal net */}
      <mesh position={[dir * 0.16, 0.24, 0]}>
        <boxGeometry args={[0.3, 0.45, 1.14]} />
        <meshStandardMaterial color="#eef6f2" transparent opacity={0.28} roughness={0.9} />
      </mesh>
    </group>
  );

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Outer court apron & striped grass turf */}
      <group {...riseTransform(surfaceT, 0)}>
        <mesh position={[0, 0.05, 0]} scale={[7.2, 0.1, 5.2]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.sidewalk} receiveShadow />
        {Array.from({ length: stripeCount }).map((_, idx) => {
          const sx = -3.2 + stripeW * (idx + 0.5);
          return (
            <mesh
              key={`gs-${idx}`}
              position={[sx, 0.11, 0]}
              scale={[stripeW, 0.04, 4.6]}
              geometry={SHARED_GEOMETRIES.box}
              material={idx % 2 === 0 ? SHARED_MATERIALS.grassMid : SHARED_MATERIALS.grassLight}
              receiveShadow
            />
          );
        })}
      </group>

      {/* Pitch markings, goals, corner flags & 4 corner floodlights */}
      <group {...riseTransform(wallsT, 0.13)}>
        {/* Outer touchlines & goal lines */}
        <mesh position={[0, 0.135, 2.24]} scale={[6.32, 0.015, 0.06]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
        <mesh position={[0, 0.135, -2.24]} scale={[6.32, 0.015, 0.06]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
        <mesh position={[3.14, 0.135, 0]} scale={[0.06, 0.015, 4.54]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
        <mesh position={[-3.14, 0.135, 0]} scale={[0.06, 0.015, 4.54]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />

        {/* Halfway line, center circle & spot */}
        <mesh position={[0, 0.135, 0]} scale={[0.06, 0.015, 4.5]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.65, 28]} />
          <meshBasicMaterial color={PALETTE.roadMarking} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 12]} />
          <meshBasicMaterial color={PALETTE.roadMarking} />
        </mesh>

        {/* Left & Right penalty areas + goal boxes */}
        {[-1, 1].map((side) => (
          <group key={`pa-${side}`}>
            <mesh position={[side * 2.65, 0.135, 1.05]} scale={[0.98, 0.015, 0.05]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[side * 2.65, 0.135, -1.05]} scale={[0.98, 0.015, 0.05]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[side * 2.18, 0.135, 0]} scale={[0.05, 0.015, 2.15]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[side * 2.92, 0.135, 0.58]} scale={[0.45, 0.015, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[side * 2.92, 0.135, -0.58]} scale={[0.45, 0.015, 0.04]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[side * 2.71, 0.135, 0]} scale={[0.04, 0.015, 1.2]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
          </group>
        ))}

        {/* 4 Corner flags */}
        {[
          [-3.14, -2.24],
          [3.14, -2.24],
          [-3.14, 2.24],
          [3.14, 2.24],
        ].map(([fx, fz], idx) => (
          <group key={`cf-${idx}`} position={[fx, 0.14, fz]}>
            <mesh position={[0, 0.18, 0]} scale={[0.025, 0.36, 0.025]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.roofLit} />
            <mesh position={[0.07, 0.32, 0]} scale={[0.14, 0.09, 0.02]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} />
          </group>
        ))}

        {/* 2 Detailed 3D Goals */}
        {renderGoal(-3.16, -1)}
        {renderGoal(3.16, 1)}

        {/* Low perimeter pitch border */}
        <mesh position={[0, 0.2, 2.42]} scale={[7.0, 0.18, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
        <mesh position={[0, 0.2, -2.42]} scale={[7.0, 0.18, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />

        {/* 4 Corner Floodlight Poles */}
        {[
          [-3.4, -2.35],
          [3.4, -2.35],
          [-3.4, 2.35],
          [3.4, 2.35],
        ].map(([px, pz], idx) => {
          const yaw = Math.atan2(-px, -pz);
          return (
            <group key={`flp-${idx}`} position={[px, 0.1, pz]} rotation={[0, yaw, 0]}>
              <mesh position={[0, 1.55, 0]} scale={[0.08, 3.1, 0.08]} geometry={SHARED_GEOMETRIES.cyl8} material={SHARED_MATERIALS.metalDark} castShadow />
              <mesh position={[0, 3.1, 0.12]} rotation={[0.45, 0, 0]} scale={[0.56, 0.22, 0.18]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.metalDark} />
              <mesh position={[0, 3.04, 0.18]} rotation={[0.45, 0, 0]} scale={[0.48, 0.14, 0.06]} geometry={SHARED_GEOMETRIES.box}>
                <meshStandardMaterial
                  ref={idx === 0 ? floodMatRef : undefined}
                  color="#f8fafc"
                  emissive="#e0f2fe"
                  emissiveIntensity={isNight ? 2.2 : 0.15}
                  roughness={0.2}
                />
              </mesh>
            </group>
          );
        })}

        {/* 2 Neutral-White Pitch Floodlight PointLights */}
        <pointLight ref={lightLeftRef} position={[-1.8, 3.3, 0]} color="#f4f8ff" intensity={isNight ? 6.5 : 0} distance={15} decay={1.8} />
        <pointLight ref={lightRightRef} position={[1.8, 3.3, 0]} color="#f4f8ff" intensity={isNight ? 6.5 : 0} distance={15} decay={1.8} />
      </group>
    </group>
  );
}

export default {
  RocketLaunchpad,
  Lighthouse,
  CentralParkTree,
  SportsCourt,
};
