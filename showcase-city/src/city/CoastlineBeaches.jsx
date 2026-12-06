import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { stageProgress, riseTransform } from './buildings/assembly';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './buildings/sharedAssets';

const LOUNGER_SPOTS = [
  // SW wide beach (z in 32.8..35.5, x in -38..-2)
  { x: -36, z: 33.6, rot: 0.1 },
  { x: -34.6, z: 33.7, rot: -0.05 },
  { x: -29, z: 33.8, rot: 0.08 },
  { x: -27.6, z: 33.9, rot: -0.08 },
  { x: -17, z: 33.8, rot: 0.05 },
  { x: -15.6, z: 33.9, rot: -0.06 },
  { x: -5, z: 33.7, rot: 0.1 },
  { x: -3.6, z: 33.8, rot: -0.05 },
  // SE cove beach
  { x: 14.5, z: 23.4, rot: 0.25 },
  { x: 16.0, z: 23.3, rot: 0.15 },
  // East beach (x in 32.8..35.0, z in -34..4)
  { x: 33.6, z: -28, rot: -Math.PI / 2 },
  { x: 33.7, z: -26.5, rot: -Math.PI / 2 },
  { x: 33.6, z: -12, rot: -Math.PI / 2 },
  { x: 33.7, z: -10.5, rot: -Math.PI / 2 },
];

const UMBRELLA_SPOTS = [
  { x: -35.3, z: 33.3, colorIdx: 0 },
  { x: -28.3, z: 33.5, colorIdx: 1 },
  { x: -16.3, z: 33.5, colorIdx: 2 },
  { x: -4.3, z: 33.4, colorIdx: 0 },
  { x: -1.2, z: 33.9, colorIdx: 1 },
  { x: 15.2, z: 23.0, colorIdx: 2 },
  { x: 33.3, z: -27.2, colorIdx: 0 },
  { x: 33.3, z: -11.2, colorIdx: 1 },
  { x: 33.5, z: -2.5, colorIdx: 2 },
  { x: 33.5, z: 3.0, colorIdx: 0 },
];

const TOWEL_SPOTS = [
  { x: -32.2, z: 34.4, rot: 0.15, colorIdx: 1 },
  { x: -25.0, z: 34.5, rot: -0.1, colorIdx: 2 },
  { x: -13.2, z: 34.3, rot: 0.08, colorIdx: 0 },
  { x: -7.0, z: 34.6, rot: -0.15, colorIdx: 1 },
  { x: -1.5, z: 34.4, rot: 0.2, colorIdx: 2 },
  { x: 17.8, z: 23.5, rot: -0.2, colorIdx: 0 },
  { x: 34.1, z: -21.0, rot: Math.PI / 2, colorIdx: 1 },
  { x: 34.0, z: -4.0, rot: Math.PI / 2, colorIdx: 2 },
];

const BOARDWALKS = [
  { x: -31, z: 32.3, rot: 0 },
  { x: -12, z: 32.3, rot: 0 },
  { x: 32.3, z: -16, rot: Math.PI / 2 },
  { x: 32.3, z: 0, rot: Math.PI / 2 },
];

const BEACHGOERS = [
  { x: -35.8, z: 34.9, col: '#fb7185' },
  { x: -31.5, z: 35.1, col: '#38bdf8' },
  { x: -23.5, z: 34.8, col: '#fbbf24' },
  { x: -18.5, z: 35.2, col: '#34d399' },
  { x: -11.2, z: 34.9, col: '#f472b6' },
  { x: -6.2, z: 35.0, col: '#60a5fa' },
  { x: 16.5, z: 24.0, col: '#fb7185' },
  { x: 34.4, z: -24.0, col: '#38bdf8' },
  { x: 34.3, z: -8.0, col: '#fbbf24' },
  { x: 34.5, z: 1.5, col: '#34d399' },
];

/**
 * Instanced Beach Furniture, Boardwalks, Lifeguard Station, Refreshment Kiosk & Beachgoers.
 */
export function BeachFurnitureAndActivities({
  constructionProgress = 1,
  nightMixRef,
  isNight = false,
}) {
  const loungerSeatRef = useRef(null);
  const loungerBackRef = useRef(null);
  const poleRef = useRef(null);
  const canopyRef = useRef(null);
  const towelRef = useRef(null);
  const tableRef = useRef(null);
  const boardwalkRef = useRef(null);
  const kioskLightRef = useRef(null);

  const canopyGeo = useMemo(() => new THREE.ConeGeometry(0.68, 0.34, 8), []);

  const appearT = stageProgress(constructionProgress, 0.58, 1.0);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#fb7185', '#2dd4bf', '#fbbf24'];

    // 1. Loungers
    if (loungerSeatRef.current && loungerBackRef.current) {
      LOUNGER_SPOTS.forEach((l, i) => {
        dummy.position.set(l.x, 0.08, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.set(0.46, 0.08, 0.96);
        dummy.updateMatrix();
        loungerSeatRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          l.x - Math.sin(l.rot) * 0.34,
          0.22,
          l.z - Math.cos(l.rot) * 0.34
        );
        dummy.rotation.set(0.52, l.rot, 0);
        dummy.scale.set(0.46, 0.08, 0.44);
        dummy.updateMatrix();
        loungerBackRef.current.setMatrixAt(i, dummy.matrix);
      });
      loungerSeatRef.current.instanceMatrix.needsUpdate = true;
      loungerBackRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Umbrellas
    if (poleRef.current && canopyRef.current) {
      UMBRELLA_SPOTS.forEach((u, i) => {
        dummy.position.set(u.x, 0.55, u.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.035, 1.1, 0.035);
        dummy.updateMatrix();
        poleRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(u.x, 1.12, u.z);
        dummy.rotation.set(0, i * 0.6, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        canopyRef.current.setMatrixAt(i, dummy.matrix);
        color.set(palette[u.colorIdx % palette.length]);
        canopyRef.current.setColorAt(i, color);
      });
      poleRef.current.instanceMatrix.needsUpdate = true;
      canopyRef.current.instanceMatrix.needsUpdate = true;
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
    }

    // 3. Towels & Side Tables
    if (towelRef.current && tableRef.current) {
      TOWEL_SPOTS.forEach((t, i) => {
        dummy.position.set(t.x, 0.025, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(0.55, 0.03, 0.95);
        dummy.updateMatrix();
        towelRef.current.setMatrixAt(i, dummy.matrix);
        color.set(palette[t.colorIdx % palette.length]);
        towelRef.current.setColorAt(i, color);

        dummy.position.set(t.x + 0.5, 0.14, t.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.24, 0.18, 0.24);
        dummy.updateMatrix();
        tableRef.current.setMatrixAt(i, dummy.matrix);
      });
      towelRef.current.instanceMatrix.needsUpdate = true;
      if (towelRef.current.instanceColor) towelRef.current.instanceColor.needsUpdate = true;
      tableRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Boardwalks
    if (boardwalkRef.current) {
      BOARDWALKS.forEach((b, i) => {
        dummy.position.set(b.x, 0.06, b.z);
        dummy.rotation.set(0, b.rot, 0);
        dummy.scale.set(1.6, 0.08, 2.6);
        dummy.updateMatrix();
        boardwalkRef.current.setMatrixAt(i, dummy.matrix);
      });
      boardwalkRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame(() => {
    if (kioskLightRef.current) {
      const mix = nightMixRef ? nightMixRef.current : isNight ? 1 : 0;
      kioskLightRef.current.intensity = mix * 3.0;
    }
  });

  if (appearT <= 0.005) return null;

  return (
    <group {...riseTransform(appearT, 0)}>
      {/* Instanced Beach Loungers */}
      <instancedMesh
        ref={loungerSeatRef}
        args={[SHARED_GEOMETRIES.box, SHARED_MATERIALS.roofLit, LOUNGER_SPOTS.length]}
      />
      <instancedMesh
        ref={loungerBackRef}
        args={[SHARED_GEOMETRIES.box, SHARED_MATERIALS.woodWarm, LOUNGER_SPOTS.length]}
      />

      {/* Instanced Beach Umbrellas */}
      <instancedMesh
        ref={poleRef}
        args={[SHARED_GEOMETRIES.cyl8, SHARED_MATERIALS.metalDark, UMBRELLA_SPOTS.length]}
      />
      <instancedMesh ref={canopyRef} args={[canopyGeo, undefined, UMBRELLA_SPOTS.length]}>
        <meshStandardMaterial roughness={0.7} flatShading />
      </instancedMesh>

      {/* Instanced Towels & Side Tables */}
      <instancedMesh ref={towelRef} args={[SHARED_GEOMETRIES.box, undefined, TOWEL_SPOTS.length]}>
        <meshStandardMaterial roughness={0.85} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={tableRef}
        args={[SHARED_GEOMETRIES.cyl8, SHARED_MATERIALS.woodWarm, TOWEL_SPOTS.length]}
      />

      {/* Instanced Wooden Boardwalks */}
      <instancedMesh
        ref={boardwalkRef}
        args={[SHARED_GEOMETRIES.box, SHARED_MATERIALS.woodWarm, BOARDWALKS.length]}
      />

      {/* Compact Lifeguard Station (SW Beach) */}
      <group position={[-22, 0.04, 34.0]}>
        <mesh position={[-0.45, 0.45, -0.45]} scale={[0.1, 0.9, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[0.45, 0.45, -0.45]} scale={[0.1, 0.9, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[-0.45, 0.45, 0.45]} scale={[0.1, 0.9, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[0.45, 0.45, 0.45]} scale={[0.1, 0.9, 0.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[0, 0.92, 0]} scale={[1.2, 0.1, 1.2]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[0, 1.38, -0.08]} scale={[0.95, 0.82, 0.85]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} castShadow />
        <mesh position={[0, 1.88, -0.08]} scale={[1.15, 0.2, 1.05]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} />
        {/* Rescue buoy */}
        <mesh position={[0.56, 1.25, 0.25]} scale={[0.12, 0.28, 0.08]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.accentCoral} />
      </group>

      {/* Beach Refreshment Kiosk (SW Beach, zero fictional logos) */}
      <group position={[-9.5, 0.04, 33.6]}>
        <mesh position={[0, 0.08, 0]} scale={[2.2, 0.16, 1.8]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.woodWarm} />
        <mesh position={[0, 0.68, -0.15]} scale={[1.6, 1.04, 1.1]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.wallLitSW} castShadow />
        <mesh position={[0, 0.65, 0.42]} scale={[1.2, 0.5, 0.06]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.entranceGlow} />
        <mesh position={[0, 1.15, 0.56]} rotation={[0.32, 0, 0]} scale={[1.8, 0.08, 0.55]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.beachTeal} />
        <mesh position={[0, 1.28, -0.15]} scale={[1.75, 0.14, 1.25]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.roofLit} />
        <pointLight ref={kioskLightRef} position={[0, 1.6, 0.7]} color="#ffcf87" intensity={isNight ? 3.0 : 0} distance={9} decay={1.8} />
      </group>

      {/* Miniature Beachgoers */}
      {BEACHGOERS.map((b, idx) => (
        <group key={`bg-${idx}`} position={[b.x, 0.04, b.z]} scale={0.62}>
          <mesh position={[0, 0.36, 0]} scale={[0.24, 0.42, 0.15]} geometry={SHARED_GEOMETRIES.box}>
            <meshStandardMaterial color={b.col} roughness={0.75} flatShading />
          </mesh>
          <mesh position={[0, 0.7, 0]} geometry={SHARED_GEOMETRIES.sphereHead} material={SHARED_MATERIALS.skin} />
        </group>
      ))}
    </group>
  );
}

export default BeachFurnitureAndActivities;
