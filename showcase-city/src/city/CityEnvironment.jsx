import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from './palette';
import { createWaterMaterial } from './WaterShader';

const ROAD_LINES = [-12, 0, 12];
const INNER_BLOCK_CENTERS = [-18, -6, 6, 18];

// All 12 outer road endings capped with rounded turnaround cul-de-sacs
const CUL_DE_SACS = [
  // West ends (x = -36)
  { pos: [-36, -12], axis: 'x', dir: -1 },
  { pos: [-36, 0], axis: 'x', dir: -1 },
  { pos: [-36, 12], axis: 'x', dir: -1 },
  // East ends
  { pos: [29, -12], axis: 'x', dir: 1 },
  { pos: [29, 0], axis: 'x', dir: 1 },
  { pos: [22, 12], axis: 'x', dir: 1 }, // Waterfront turnaround
  // North ends (z = -29)
  { pos: [-12, -29], axis: 'z', dir: -1 },
  { pos: [0, -29], axis: 'z', dir: -1 },
  { pos: [12, -29], axis: 'z', dir: -1 },
  // South ends
  { pos: [-12, 29], axis: 'z', dir: 1 },
  { pos: [0, 29], axis: 'z', dir: 1 },
  { pos: [12, 22], axis: 'z', dir: 1 }, // Waterfront turnaround
];

function createMainlandShape(expand = 0) {
  const s = new THREE.Shape();
  const minX = -43.5 - expand;
  const maxX = 32 + expand;
  const minZ = -39 - expand;
  const maxZ = 32 + expand;
  const r = 4.5 + expand * 0.4;

  // Start North-West rounded corner, go clockwise
  s.moveTo(minX + r, minZ);
  // North edge with gentle organic cove
  s.quadraticCurveTo(-5, minZ - expand * 0.25, maxX - r, minZ);
  s.quadraticCurveTo(maxX, minZ, maxX, minZ + r);
  // East edge down to East Bay
  s.lineTo(maxX, 9 + expand * 0.35);
  s.quadraticCurveTo(maxX, 11 + expand * 0.4, 23 + expand * 0.35, 11 + expand * 0.4);
  s.lineTo(22.5 + expand * 0.35, 15.5);
  // Lighthouse headland around [18, 18]
  s.quadraticCurveTo(23.5 + expand * 0.45, 19.5 + expand * 0.3, 20.5 + expand * 0.35, 22.5 + expand * 0.4);
  s.quadraticCurveTo(17.5, 23.5 + expand * 0.45, 14.5 - expand * 0.25, 22 + expand * 0.35);
  // South Bay shoreline curving to South-West beach
  s.lineTo(4.5 - expand * 0.3, 22 + expand * 0.35);
  s.quadraticCurveTo(2.5 - expand * 0.3, 22 + expand * 0.35, 2.5 + expand * 0.35, 26);
  s.lineTo(2.5 + expand * 0.35, maxZ - r * 0.5);
  s.quadraticCurveTo(2.5 + expand * 0.35, maxZ, 2.5 - r * 0.5, maxZ);
  // South-West wide beach curve
  s.quadraticCurveTo(-18, maxZ + expand * 0.3, minX + r, maxZ);
  s.quadraticCurveTo(minX, maxZ, minX, maxZ - r);
  // West edge back to NW
  s.lineTo(minX, minZ + r);
  s.quadraticCurveTo(minX, minZ, minX + r, minZ);
  s.closePath();
  return s;
}

function MainlandBase({ animRefs }) {
  const groupRef = useRef(null);
  const { grassGeo, drySandGeo, wetSandGeo, shallowGeo } = useMemo(() => {
    const grassShape = createMainlandShape(0);
    const grass = new THREE.ExtrudeGeometry(grassShape, {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.16,
      bevelSegments: 2,
    });
    grass.rotateX(Math.PI / 2);

    const dryShape = createMainlandShape(3.4);
    const drySand = new THREE.ExtrudeGeometry(dryShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.25,
      bevelSegments: 2,
    });
    drySand.rotateX(Math.PI / 2);

    const wetShape = createMainlandShape(4.8);
    const wetSand = new THREE.ExtrudeGeometry(wetShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.2,
      bevelSegments: 1,
    });
    wetSand.rotateX(Math.PI / 2);

    const shallowShape = createMainlandShape(6.8);
    const shallow = new THREE.ExtrudeGeometry(shallowShape, {
      depth: 0.08,
      bevelEnabled: false,
    });
    shallow.rotateX(Math.PI / 2);

    return { grassGeo: grass, drySandGeo: drySand, wetSandGeo: wetSand, shallowGeo: shallow };
  }, []);

  useFrame(() => {
    const gp = animRefs?.current?.ground ?? 1;
    if (groupRef.current) {
      groupRef.current.position.y = (1 - gp) * -2.6;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Lush green curved mainland (top sits at y = 0.0) */}
      <mesh geometry={grassGeo} position={[0, -0.16, 0]} receiveShadow>
        <meshStandardMaterial color={PALETTE.grassDark} roughness={0.9} flatShading />
      </mesh>
      {/* Dry multi-tone sandy beach sloping gently around all exposed sides */}
      <mesh geometry={drySandGeo} position={[0, -0.18, 0]} receiveShadow>
        <meshStandardMaterial color="#e5d6b2" roughness={0.94} flatShading />
      </mesh>
      {/* Darker wet-sand tidal rim */}
      <mesh geometry={wetSandGeo} position={[0, -0.28, 0]} receiveShadow>
        <meshStandardMaterial color="#bfa980" roughness={0.82} flatShading />
      </mesh>
      {/* Shallow turquoise shoreline shelf */}
      <mesh geometry={shallowGeo} position={[0, -0.32, 0]}>
        <meshStandardMaterial color="#38b2c4" transparent opacity={0.55} roughness={0.35} />
      </mesh>
    </group>
  );
}

function CoastalSea({ animRefs }) {
  const piersRef = useRef(null);
  const seaMat = useMemo(
    () =>
      createWaterMaterial({
        shallowColor: PALETTE.waterShallow,
        deepColor: PALETTE.waterDeep,
        foamColor: PALETTE.waterFoam,
        waveAmp: 0.065,
        waveFreq: 0.34,
        opacity: 1.0,
        foamThreshold: 0.56,
        isPond: false,
      }),
    []
  );

  useFrame((state) => {
    seaMat.uniforms.uTime.value = state.clock.elapsedTime;
    seaMat.uniforms.uNightMix.value = animRefs?.current?.nightMix ?? 0;
    const lp = animRefs?.current?.landscaping ?? 1;
    if (piersRef.current) {
      piersRef.current.scale.set(1, Math.max(0.001, lp), 1);
    }
  });

  useEffect(() => () => seaMat.dispose(), [seaMat]);

  const coastalRocks = [
    [22.8, -0.15, 11.2, 0.7],
    [23.5, -0.18, 12.1, 0.45],
    [21.6, -0.14, 21.8, 0.65],
    [14.2, -0.15, 22.6, 0.6],
    [4.2, -0.15, 22.8, 0.55],
    [3.0, -0.16, 26.5, 0.7],
  ];

  // Waterfront safety railings along South & East bay promenades (leaving openings at piers)
  const railingSegments = [
    { pos: [6.0, 0.14, 21.85], rotY: 0, len: 2.6 },
    { pos: [11.6, 0.14, 21.85], rotY: 0, len: 3.6 },
    { pos: [22.15, 0.14, 11.4], rotY: Math.PI / 2, len: 1.6 },
    { pos: [22.15, 0.14, 15.2], rotY: Math.PI / 2, len: 1.2 },
  ];

  return (
    <group>
      <mesh
        position={[0, -0.38, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={seaMat}
      >
        <planeGeometry args={[280, 280, 32, 32]} />
      </mesh>

      {coastalRocks.map(([rx, ry, rz, rs], idx) => (
        <mesh key={idx} position={[rx, ry, rz]} scale={rs} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.92} flatShading />
        </mesh>
      ))}

      <group ref={piersRef}>
        <WaterfrontPier position={[8.5, 0, 22]} rotation={[0, 0, 0]} />
        <WaterfrontPier position={[22, 0, 13.5]} rotation={[0, Math.PI / 2, 0]} />

        {/* Waterfront safety railings */}
        {railingSegments.map((r, idx) => (
          <group key={`rail-${idx}`} position={r.pos} rotation={[0, r.rotY, 0]}>
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[r.len, 0.04, 0.05]} />
              <meshStandardMaterial color="#cfd8d3" roughness={0.5} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[r.len, 0.03, 0.04]} />
              <meshStandardMaterial color="#b0c0b7" roughness={0.5} metalness={0.25} />
            </mesh>
            {[-r.len * 0.45, 0, r.len * 0.45].map((px, j) => (
              <mesh key={j} position={[px, 0.17, 0]}>
                <cylinderGeometry args={[0.03, 0.035, 0.34, 6]} />
                <meshStandardMaterial color="#475569" roughness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function WaterfrontPier({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.08, 1.8]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.14, 4.2]} />
        <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.82} />
      </mesh>
      {[
        [-0.9, 0.6],
        [0.9, 0.6],
        [-0.9, 2.2],
        [0.9, 2.2],
        [-0.9, 3.7],
        [0.9, 3.7],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, -0.12, pz]}>
          <cylinderGeometry args={[0.1, 0.11, 0.9, 6]} />
          <meshStandardMaterial color="#5c3d24" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function HarborviewPond({ position = [6, 0, 18], animRefs }) {
  const structuresRef = useRef(null);
  const pondMat = useMemo(
    () =>
      createWaterMaterial({
        shallowColor: '#48b8c8',
        deepColor: PALETTE.waterMid,
        foamColor: PALETTE.waterFoam,
        waveAmp: 0.015,
        waveFreq: 1.2,
        opacity: 1.0,
        foamThreshold: 0.62,
        isPond: true,
      }),
    []
  );

  useFrame((state) => {
    pondMat.uniforms.uTime.value = state.clock.elapsedTime;
    pondMat.uniforms.uNightMix.value = animRefs?.current?.nightMix ?? 0;
    const lp = animRefs?.current?.landscaping ?? 1;
    if (structuresRef.current) {
      structuresRef.current.scale.set(1, Math.max(0.001, lp), 1);
    }
  });

  useEffect(() => () => pondMat.dispose(), [pondMat]);

  return (
    <group position={position}>
      <mesh position={[0, 0.148, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.05, 28]} />
        <meshStandardMaterial color="#0b3a4a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.45, 3.6, 0.12, 28, 1, true]} />
        <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[2.92, 3.48, 28]} />
        <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.85} />
      </mesh>
      <mesh
        position={[0, 0.22, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={pondMat}
      >
        <circleGeometry args={[2.95, 28]} />
      </mesh>
      <group ref={structuresRef}>
        <group position={[0, 0.34, 0]} rotation={[0, 0.4, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.12, 1.05]} />
            <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.36, 0.48]} castShadow>
            <boxGeometry args={[4.4, 0.08, 0.08]} />
            <meshStandardMaterial color="#7c5230" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.36, -0.48]} castShadow>
            <boxGeometry args={[4.4, 0.08, 0.08]} />
            <meshStandardMaterial color="#7c5230" roughness={0.85} />
          </mesh>
        </group>
        <mesh position={[0, 0.24, 2.75]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.1, 1.4]} />
          <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}

function RoadNetwork({ animRefs }) {
  const groupRef = useRef(null);
  const markingsRef = useRef(null);
  const walkwayRef = useRef(null);
  const curbInstRef = useRef(null);
  const innerGrassInstRef = useRef(null);
  const parkLawnInstRef = useRef(null);
  const cdsCurbRef = useRef(null);
  const cdsAsphaltRef = useRef(null);
  const cdsPlanterRef = useRef(null);
  const cdsShrubRef = useRef(null);

  const markingTransforms = useMemo(() => {
    const items = [];
    const ranges = [
      [-34, -14.2],
      [-9.8, -2.2],
      [2.2, 9.8],
      [14.2, 21.5],
    ];
    for (const z of ROAD_LINES) {
      const xStart = -36;
      const xEnd = z === 12 ? 22 : 29;
      for (const [start, end] of ranges) {
        for (let x = start + 0.8; x <= end - 0.8; x += 1.9) {
          if (x > xStart + 1 && x < xEnd - 1) {
            items.push({ pos: [x, 0.066, z], scale: [0.95, 0.01, 0.12] });
          }
        }
      }
    }
    for (const x of ROAD_LINES) {
      const zStart = -29;
      const zEnd = x === 12 ? 22 : 29;
      for (const [start, end] of ranges) {
        for (let z = start + 0.8; z <= end - 0.8; z += 1.9) {
          if (z > zStart + 1 && z < zEnd - 1) {
            items.push({ pos: [x, 0.067, z], scale: [0.12, 0.01, 0.95] });
          }
        }
      }
    }
    const cwOffsets = [-0.9, -0.45, 0, 0.45, 0.9];
    for (const ix of ROAD_LINES) {
      for (const iz of ROAD_LINES) {
        for (const off of cwOffsets) {
          items.push({ pos: [ix + off, 0.068, iz - 1.75], scale: [0.2, 0.01, 0.65] });
          items.push({ pos: [ix + off, 0.068, iz + 1.75], scale: [0.2, 0.01, 0.65] });
          items.push({ pos: [ix - 1.75, 0.068, iz + off], scale: [0.65, 0.01, 0.2] });
          items.push({ pos: [ix + 1.75, 0.068, iz + off], scale: [0.65, 0.01, 0.2] });
        }
      }
    }
    return items;
  }, []);

  // Entrance walkways connecting interactive buildings to adjacent sidewalks
  const entranceWalkways = useMemo(
    () => [
      { pos: [-6, 0.138, -2.5], scale: [1.4, 0.02, 2.8] },
      { pos: [-14.5, 0.138, -6], scale: [2.8, 0.02, 1.4] },
      { pos: [-6, 0.138, -14.5], scale: [1.4, 0.02, 2.8] },
      { pos: [-14.5, 0.138, -18], scale: [2.8, 0.02, 1.4] },
      { pos: [-14.5, 0.138, 18], scale: [2.8, 0.02, 1.4] },
      { pos: [-14.5, 0.138, 6], scale: [2.8, 0.02, 1.4] },
      { pos: [-6, 0.138, 2.5], scale: [1.4, 0.02, 2.8] },
      { pos: [6, 0.138, -2.5], scale: [1.4, 0.02, 2.8] },
      { pos: [6, 0.138, -14.5], scale: [1.4, 0.02, 2.8] },
      { pos: [14.5, 0.138, 6], scale: [2.8, 0.02, 1.4] },
      { pos: [14.5, 0.138, 18], scale: [2.8, 0.02, 1.4] },
    ],
    []
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (markingsRef.current) {
      markingTransforms.forEach((m, i) => {
        dummy.position.set(m.pos[0], m.pos[1], m.pos[2]);
        dummy.scale.set(m.scale[0], m.scale[1], m.scale[2]);
        dummy.updateMatrix();
        markingsRef.current.setMatrixAt(i, dummy.matrix);
      });
      markingsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (walkwayRef.current) {
      entranceWalkways.forEach((w, i) => {
        dummy.position.set(w.pos[0], w.pos[1], w.pos[2]);
        dummy.scale.set(w.scale[0], w.scale[1], w.scale[2]);
        dummy.updateMatrix();
        walkwayRef.current.setMatrixAt(i, dummy.matrix);
      });
      walkwayRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [markingTransforms, entranceWalkways]);

  const { normalPads, parkPads } = useMemo(() => {
    const normal = [];
    const park = [];
    for (const bx of INNER_BLOCK_CENTERS) {
      for (const bz of INNER_BLOCK_CENTERS) {
        const isPark =
          (bx === 6 && bz === 6) ||
          (bx === 6 && bz === 18) ||
          (bx === -6 && bz === 18);
        (isPark ? park : normal).push({ x: bx, z: bz, size: 8.6 });
      }
    }
    const outer = [
      [-33, -33], [-26, -33], [-18, -33], [-6, -33], [6, -33], [18, -33], [26, -33],
      [-33, -26], [-26, -26], [-18, -26], [-6, -26], [6, -26], [18, -26], [26, -26],
      [-26, -18], [-26, -6], [-26, 6], [-26, 18], [-26, 26],
      [-33, -18], [-33, -6], [-33, 6], [-33, 18], [-33, 26],
      [-18, 26], [-6, 26],
      [26, -18], [26, -6], [26, 6],
    ];
    for (const [ox, oz] of outer) {
      normal.push({ x: ox, z: oz, size: 7.4 });
    }
    return { normalPads: normal, parkPads: park };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const allPads = [...normalPads, ...parkPads];

    allPads.forEach((b, i) => {
      dummy.position.set(b.x, 0.06, b.z);
      dummy.scale.set(b.size, 0.12, b.size);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      curbInstRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (curbInstRef.current) curbInstRef.current.instanceMatrix.needsUpdate = true;

    normalPads.forEach((b, i) => {
      dummy.position.set(b.x, 0.125, b.z);
      dummy.scale.set(b.size - 1.2, 0.02, b.size - 1.2);
      dummy.updateMatrix();
      innerGrassInstRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (innerGrassInstRef.current) innerGrassInstRef.current.instanceMatrix.needsUpdate = true;

    parkPads.forEach((b, i) => {
      dummy.position.set(b.x, 0.125, b.z);
      dummy.scale.set(b.size - 1.2, 0.02, b.size - 1.2);
      dummy.updateMatrix();
      parkLawnInstRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (parkLawnInstRef.current) parkLawnInstRef.current.instanceMatrix.needsUpdate = true;

    CUL_DE_SACS.forEach((cds, i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(cds.pos[0], 0.025, cds.pos[1]);
      dummy.updateMatrix();
      cdsCurbRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cds.pos[0], 0.036, cds.pos[1]);
      dummy.updateMatrix();
      cdsAsphaltRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cds.pos[0], 0.08, cds.pos[1]);
      dummy.updateMatrix();
      cdsPlanterRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cds.pos[0], 0.25, cds.pos[1]);
      dummy.updateMatrix();
      cdsShrubRef.current?.setMatrixAt(i, dummy.matrix);
    });
    [cdsCurbRef, cdsAsphaltRef, cdsPlanterRef, cdsShrubRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [normalPads, parkPads]);

  useFrame(() => {
    const gp = animRefs?.current?.ground ?? 1;
    if (groupRef.current) {
      groupRef.current.scale.set(1, Math.max(0.001, gp), 1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Batched Sidewalks & Block Lawns (3 draw calls instead of 90+) */}
      <instancedMesh ref={curbInstRef} args={[null, null, normalPads.length + parkPads.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={innerGrassInstRef} args={[null, null, normalPads.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.grassMid} roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={parkLawnInstRef} args={[null, null, parkPads.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.grassLight} roughness={0.88} />
      </instancedMesh>

      {ROAD_LINES.map((z) => {
        const xStart = -36;
        const xEnd = z === 12 ? 22 : 29;
        const len = xEnd - xStart;
        const centerX = (xStart + xEnd) / 2;
        return (
          <mesh key={`road-x-${z}`} position={[centerX, 0.03, z]} receiveShadow>
            <boxGeometry args={[len, 0.06, 2.8]} />
            <meshStandardMaterial color={PALETTE.roadAsphalt} roughness={0.88} />
          </mesh>
        );
      })}

      {ROAD_LINES.map((x) => {
        const zStart = -29;
        const zEnd = x === 12 ? 22 : 29;
        const len = zEnd - zStart;
        const centerZ = (zStart + zEnd) / 2;
        return (
          <mesh key={`road-z-${x}`} position={[x, 0.031, centerZ]} receiveShadow>
            <boxGeometry args={[2.8, 0.06, len]} />
            <meshStandardMaterial color={PALETTE.roadAsphalt} roughness={0.88} />
          </mesh>
        );
      })}

      {/* Batched Rounded Turnaround Cul-de-Sacs + End Planters (4 draw calls instead of 48) */}
      <instancedMesh ref={cdsCurbRef} args={[null, null, CUL_DE_SACS.length]} receiveShadow>
        <cylinderGeometry args={[2.85, 2.95, 0.06, 18]} />
        <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={cdsAsphaltRef} args={[null, null, CUL_DE_SACS.length]} receiveShadow>
        <cylinderGeometry args={[2.35, 2.35, 0.06, 18]} />
        <meshStandardMaterial color={PALETTE.roadAsphalt} roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={cdsPlanterRef} args={[null, null, CUL_DE_SACS.length]} receiveShadow>
        <cylinderGeometry args={[0.92, 0.98, 0.09, 12]} />
        <meshStandardMaterial color={PALETTE.grassMid} roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={cdsShrubRef} args={[null, null, CUL_DE_SACS.length]} castShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color={PALETTE.grassLight} roughness={0.8} flatShading />
      </instancedMesh>

      {/* Small Roadside Parking Bays (marked asphalt bays along inner blocks) */}
      {[
        { pos: [-6, 0.035, -10.1], rotY: 0 },
        { pos: [6, 0.035, -1.9], rotY: 0 },
        { pos: [-10.1, 0.035, 6], rotY: Math.PI / 2 },
      ].map((pb, idx) => (
        <group key={`pb-${idx}`} position={pb.pos} rotation={[0, pb.rotY, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[3.4, 0.04, 1.1]} />
            <meshStandardMaterial color={PALETTE.roadAsphalt} roughness={0.88} />
          </mesh>
          {[-1.1, 0, 1.1].map((sx, j) => (
            <mesh key={j} position={[sx, 0.025, 0]}>
              <boxGeometry args={[0.06, 0.01, 0.9]} />
              <meshStandardMaterial color={PALETTE.roadMarking} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Batched Road Markings & Entrance Walkways */}
      <instancedMesh ref={markingsRef} args={[null, null, markingTransforms.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.roadMarking} roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={walkwayRef} args={[null, null, entranceWalkways.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

function InstancedTreesAndFlowers({ animRefs }) {
  const flowersRef = useRef(null);
  const evergreenData = useMemo(
    () => [
      { pos: [-38, 0, -28], s: 1.15 },
      { pos: [-38, 0, -12], s: 1.0 },
      { pos: [-38, 0, 14], s: 1.1 },
      { pos: [-41, 0, 26], s: 1.2 },
      { pos: [-22, 0, -31], s: 1.05 },
      { pos: [-10, 0, -31], s: 1.15 },
      { pos: [10, 0, -31], s: 1.0 },
      { pos: [28, 0, -30], s: 1.2 },
      { pos: [29, 0, -12], s: 1.05 },
      { pos: [29, 0, 2], s: 1.1 },
      { pos: [-22, 0, 30], s: 1.0 },
      { pos: [-10, 0, 30], s: 1.15 },
      { pos: [2.8, 0.13, 2.8], s: 0.8 },
      { pos: [9.2, 0.13, 2.8], s: 0.85 },
      { pos: [2.8, 0.13, 14.8], s: 0.82 },
      { pos: [9.2, 0.13, 14.8], s: 0.88 },
      { pos: [-9.2, 0.13, 14.8], s: 0.85 },
      { pos: [-2.8, 0.13, 21.2], s: 0.9 },
    ],
    []
  );

  const deciduousData = useMemo(
    () => [
      { pos: [-38, 0, -20], s: 1.05 },
      { pos: [-38, 0, 0], s: 1.1 },
      { pos: [-41, 0, 20], s: 0.95 },
      { pos: [-30, 0, -31], s: 1.0 },
      { pos: [0, 0, -31], s: 1.1 },
      { pos: [20, 0, -31], s: 1.0 },
      { pos: [29, 0, -22], s: 1.05 },
      { pos: [29, 0, 8], s: 0.95 },
      { pos: [-30, 0, 30], s: 1.1 },
      { pos: [-2, 0, 30], s: 1.0 },
      { pos: [9.2, 0.13, 9.2], s: 0.85 },
      { pos: [2.8, 0.13, 9.2], s: 0.8 },
      { pos: [2.8, 0.13, 21.2], s: 0.85 },
      { pos: [9.2, 0.13, 21.2], s: 0.82 },
      { pos: [-2.8, 0.13, 14.8], s: 0.8 },
      { pos: [-9.2, 0.13, 21.2], s: 0.85 },
    ],
    []
  );

  const trunkRef = useRef(null);
  const cone1Ref = useRef(null);
  const cone2Ref = useRef(null);
  const decTrunkRef = useRef(null);
  const decCanopyRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const trunksSyncedRef = useRef(false);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const grow = Math.max(0.001, animRefs?.current?.landscaping ?? 1);
    const needTrunkUpdate = grow < 0.999 || !trunksSyncedRef.current;

    if (flowersRef.current) {
      flowersRef.current.scale.set(1, grow, 1);
    }

    evergreenData.forEach((tree, i) => {
      const s = tree.s * grow;
      const sway = Math.sin(t * 1.4 + i * 0.6) * 0.03;
      dummy.scale.setScalar(s);

      if (needTrunkUpdate) {
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.position.set(tree.pos[0], tree.pos[1] + 0.35 * s, tree.pos[2]);
        dummy.updateMatrix();
        trunkRef.current?.setMatrixAt(i, dummy.matrix);
      }

      dummy.rotation.set(sway, i * 0.7, sway * 0.5);
      dummy.position.set(tree.pos[0], tree.pos[1] + 1.15 * s, tree.pos[2]);
      dummy.updateMatrix();
      cone1Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tree.pos[0], tree.pos[1] + 1.85 * s, tree.pos[2]);
      dummy.updateMatrix();
      cone2Ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (needTrunkUpdate && trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (cone1Ref.current) cone1Ref.current.instanceMatrix.needsUpdate = true;
    if (cone2Ref.current) cone2Ref.current.instanceMatrix.needsUpdate = true;

    deciduousData.forEach((tree, i) => {
      const s = tree.s * grow;
      const sway = Math.cos(t * 1.2 + i * 0.9) * 0.035;
      dummy.scale.setScalar(s);

      if (needTrunkUpdate) {
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.position.set(tree.pos[0], tree.pos[1] + 0.45 * s, tree.pos[2]);
        dummy.updateMatrix();
        decTrunkRef.current?.setMatrixAt(i, dummy.matrix);
      }

      dummy.rotation.set(sway, i * 1.1, -sway * 0.5);
      dummy.position.set(tree.pos[0], tree.pos[1] + 1.35 * s, tree.pos[2]);
      dummy.updateMatrix();
      decCanopyRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (needTrunkUpdate && decTrunkRef.current) decTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (decCanopyRef.current) decCanopyRef.current.instanceMatrix.needsUpdate = true;

    if (grow >= 0.999) trunksSyncedRef.current = true;
    else trunksSyncedRef.current = false;
  });

  const flowerBeds = [
    { pos: [3.4, 0.16, 18], color: PALETTE.flowerPink },
    { pos: [8.6, 0.16, 18], color: PALETTE.flowerYellow },
    { pos: [6, 0.16, 14.4], color: PALETTE.flowerCoral },
    { pos: [3.2, 0.16, 6], color: PALETTE.flowerLavender },
    { pos: [8.8, 0.16, 6], color: PALETTE.flowerPink },
  ];

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[null, null, evergreenData.length]}>
        <cylinderGeometry args={[0.13, 0.17, 0.7, 6]} />
        <meshStandardMaterial color="#5c4033" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={cone1Ref} args={[null, null, evergreenData.length]} castShadow>
        <coneGeometry args={[0.76, 1.35, 7]} />
        <meshStandardMaterial color={PALETTE.grassDark} roughness={0.82} flatShading />
      </instancedMesh>
      <instancedMesh ref={cone2Ref} args={[null, null, evergreenData.length]} castShadow>
        <coneGeometry args={[0.56, 1.15, 7]} />
        <meshStandardMaterial color={PALETTE.grassMid} roughness={0.82} flatShading />
      </instancedMesh>

      <instancedMesh ref={decTrunkRef} args={[null, null, deciduousData.length]}>
        <cylinderGeometry args={[0.12, 0.16, 0.9, 6]} />
        <meshStandardMaterial color="#6b4c35" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={decCanopyRef} args={[null, null, deciduousData.length]} castShadow>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshStandardMaterial color={PALETTE.grassLight} roughness={0.78} flatShading />
      </instancedMesh>

      <group ref={flowersRef}>
        {flowerBeds.map((fb, idx) => (
          <group key={idx} position={fb.pos}>
            <mesh receiveShadow>
              <boxGeometry args={[1.3, 0.12, 0.6]} />
              <meshStandardMaterial color={PALETTE.grassDark} roughness={0.9} />
            </mesh>
            {[-0.4, 0, 0.4].map((fx, j) => (
              <mesh key={j} position={[fx, 0.12, 0]}>
                <dodecahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial color={fb.color} roughness={0.6} flatShading />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function RoadMaintenanceZone({ position = [-32.5, 0.06, -12] }) {
  // Localized orange-and-white striped barricades, traffic cones, barriers, and warning board
  const cones = [
    [-1.8, -1.2],
    [-0.6, -1.3],
    [0.6, -1.3],
    [1.8, -1.2],
    [-1.8, 1.2],
    [1.8, 1.2],
  ];

  const barricades = [
    { pos: [-1.4, 0, 0], rotY: Math.PI / 2 },
    { pos: [1.4, 0, 0], rotY: Math.PI / 2 },
  ];

  return (
    <group position={position}>
      {/* Striped Orange & White Sawhorse Barricades */}
      {barricades.map((b, idx) => (
        <group key={`bar-${idx}`} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh position={[-0.55, 0.28, 0]}>
            <boxGeometry args={[0.06, 0.56, 0.36]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0.55, 0.28, 0]}>
            <boxGeometry args={[0.06, 0.56, 0.36]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.35, 0.18, 0.08]} />
            <meshStandardMaterial color="#f97316" roughness={0.5} />
          </mesh>
          {[-0.38, 0, 0.38].map((sx, j) => (
            <mesh key={j} position={[sx, 0.45, 0]}>
              <boxGeometry args={[0.18, 0.19, 0.09]} />
              <meshStandardMaterial color="#ffffff" roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Traffic Cones with white reflective collars */}
      {cones.map(([cx, cz], idx) => (
        <group key={`cone-${idx}`} position={[cx, 0, cz]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.26, 0.04, 0.26]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.19, 0]} castShadow>
            <coneGeometry args={[0.11, 0.32, 8]} />
            <meshStandardMaterial color="#f97316" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.068, 0.082, 0.07, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Temporary Jersey Barrier */}
      <mesh position={[0, 0.18, -1.45]} castShadow>
        <boxGeometry args={[2.2, 0.36, 0.28]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>

      {/* Amber Warning Board on Tripod (no text) */}
      <group position={[0, 0, 1.35]}>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.76, 6]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.38, 0.38, 0.04]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

function StreetInfrastructure({ animRefs }) {
  const groupRef = useRef(null);
  const poleRef = useRef(null);
  const armRef = useRef(null);
  const housingRef = useRef(null);
  const diffuserRef = useRef(null);
  const diffuserMatRef = useRef(null);
  const poolRef = useRef(null);
  const poolMatRef = useRef(null);
  const bollardBodyRef = useRef(null);
  const bollardCapRef = useRef(null);
  const utilityRef = useRef(null);
  const grateRef = useRef(null);
  const binRef = useRef(null);

  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
    grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.35)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  // Cantilevered streetlights with exact rotation pointing arm toward road centerline
  const streetlights = useMemo(() => {
    const pts = [];
    const offsets = [-19, -6, 6, 19];
    for (const r of ROAD_LINES) {
      for (const o of offsets) {
        if (!(r === 12 && o > 18)) {
          // Located at z = r - 1.65 -> arm points +Z (rotY = 0)
          pts.push({ x: o, z: r - 1.65, rotY: 0 });
          // Located at x = r + 1.65 -> arm points -X (rotY = -Math.PI / 2)
          pts.push({ x: r + 1.65, z: o, rotY: -Math.PI / 2 });
        }
      }
    }
    // Waterfront promenade & park perimeter cantilevered lights
    pts.push({ x: 6.5, z: 21.6, rotY: 0 });
    pts.push({ x: 11.5, z: 21.6, rotY: 0 });
    pts.push({ x: 21.6, z: 11.5, rotY: Math.PI / 2 });
    return pts;
  }, []);

  // Pathway bollards along Botanical Fountain Plaza, Harborview Pond & Waterfront Piers
  const bollards = useMemo(
    () => [
      [3.5, 0.14, 3.5],
      [8.5, 0.14, 3.5],
      [3.5, 0.14, 8.5],
      [8.5, 0.14, 8.5],
      [3.4, 0.14, 15.0],
      [8.6, 0.14, 15.0],
      [3.4, 0.14, 21.0],
      [8.6, 0.14, 21.0],
      // Pier lights
      [7.6, 0.15, 25.5],
      [9.4, 0.15, 25.5],
      [25.5, 0.15, 12.6],
      [25.5, 0.15, 14.4],
    ],
    []
  );

  const utilityBoxes = useMemo(
    () => [
      [-14.3, -14.3],
      [14.3, -14.3],
      [-14.3, 14.3],
      [2.3, -14.3],
      [-2.3, 14.3],
    ],
    []
  );

  const drainageGrates = useMemo(
    () => [
      [-8, -10.75],
      [8, -10.75],
      [-8, 1.25],
      [8, 1.25],
      [-10.75, -8],
      [1.25, 8],
      [-10.75, 8],
      [10.75, -8],
    ],
    []
  );

  const wasteBins = useMemo(
    () => [
      [3.5, 14.2],
      [8.5, 21.6],
      [-3.5, 14.2],
      [-14.2, 3.5],
      [14.2, -3.5],
      [3.5, -14.2],
    ],
    []
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();
    streetlights.forEach(({ x, z, rotY }, i) => {
      const dirX = Math.sin(rotY);
      const dirZ = Math.cos(rotY);

      // Vertical dark-metal pole
      dummy.position.set(x, 0.96, z);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      poleRef.current?.setMatrixAt(i, dummy.matrix);

      // Angled cantilevered arm extending toward road
      dummy.position.set(x + dirX * 0.34, 1.82, z + dirZ * 0.34);
      dummy.rotation.set(0.22, rotY, 0);
      dummy.updateMatrix();
      armRef.current?.setMatrixAt(i, dummy.matrix);

      // Lamp housing
      dummy.position.set(x + dirX * 0.66, 1.88, z + dirZ * 0.66);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      housingRef.current?.setMatrixAt(i, dummy.matrix);

      // Warm-amber LED diffuser underneath housing
      dummy.position.set(x + dirX * 0.66, 1.845, z + dirZ * 0.66);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      diffuserRef.current?.setMatrixAt(i, dummy.matrix);

      // Soft elliptical road/sidewalk ground light pool
      dummy.position.set(x + dirX * 0.72, 0.085, z + dirZ * 0.72);
      dummy.rotation.set(-Math.PI / 2, 0, rotY);
      dummy.scale.set(1.5, 1.85, 1);
      dummy.updateMatrix();
      poolRef.current?.setMatrixAt(i, dummy.matrix);
    });

    // Pathway bollards & pier lights
    bollards.forEach(([bx, by, bz], j) => {
      dummy.position.set(bx, by + 0.2, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bollardBodyRef.current?.setMatrixAt(j, dummy.matrix);

      dummy.position.set(bx, by + 0.42, bz);
      dummy.updateMatrix();
      bollardCapRef.current?.setMatrixAt(j, dummy.matrix);

      dummy.position.set(bx, by + 0.02, bz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(0.85, 0.85, 1);
      dummy.updateMatrix();
      poolRef.current?.setMatrixAt(streetlights.length + j, dummy.matrix);
    });

    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (armRef.current) armRef.current.instanceMatrix.needsUpdate = true;
    if (housingRef.current) housingRef.current.instanceMatrix.needsUpdate = true;
    if (diffuserRef.current) diffuserRef.current.instanceMatrix.needsUpdate = true;
    if (poolRef.current) poolRef.current.instanceMatrix.needsUpdate = true;
    if (bollardBodyRef.current) bollardBodyRef.current.instanceMatrix.needsUpdate = true;
    if (bollardCapRef.current) bollardCapRef.current.instanceMatrix.needsUpdate = true;

    utilityBoxes.forEach(([x, z], i) => {
      dummy.position.set(x, 0.38, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      utilityRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (utilityRef.current) utilityRef.current.instanceMatrix.needsUpdate = true;

    drainageGrates.forEach(([x, z], i) => {
      dummy.position.set(x, 0.065, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      grateRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (grateRef.current) grateRef.current.instanceMatrix.needsUpdate = true;

    wasteBins.forEach(([x, z], i) => {
      dummy.position.set(x, 0.28, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      binRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (binRef.current) binRef.current.instanceMatrix.needsUpdate = true;
  }, [streetlights, bollards, utilityBoxes, drainageGrates, wasteBins]);

  const hubLight1Ref = useRef(null);
  const hubLight2Ref = useRef(null);
  const hubLight3Ref = useRef(null);

  useFrame(() => {
    const lp = animRefs?.current?.landscaping ?? 1;
    const nm = animRefs?.current?.nightMix ?? 0;
    if (groupRef.current) {
      groupRef.current.scale.set(1, Math.max(0.001, lp), 1);
    }
    if (diffuserMatRef.current) {
      diffuserMatRef.current.emissiveIntensity = nm * 3.0;
    }
    if (poolMatRef.current) {
      poolMatRef.current.opacity = nm * 0.68;
    }
    if (poolRef.current) {
      poolRef.current.visible = nm > 0.02;
    }
    const hubIntensity = nm * 2.4;
    if (hubLight1Ref.current) hubLight1Ref.current.intensity = hubIntensity;
    if (hubLight2Ref.current) hubLight2Ref.current.intensity = hubIntensity;
    if (hubLight3Ref.current) hubLight3Ref.current.intensity = hubIntensity;
  });

  const benches = [
    { pos: [6, 0.14, 14.1], rot: 0 },
    { pos: [2.4, 0.14, 18], rot: Math.PI / 2 },
    { pos: [10.5, 0.14, 21.3], rot: 0 },
    { pos: [21.3, 0.14, 11], rot: Math.PI / 2 },
  ];

  const trafficSignals = [
    [-1.7, -1.7],
    [1.7, 1.7],
    [-13.7, -1.7],
    [13.7, 1.7],
  ];

  const busStops = [
    { pos: [-5.5, 0.12, -10.2], rot: 0 },
    { pos: [10.2, 0.12, 5.5], rot: Math.PI / 2 },
  ];

  // Stop signs (red octagons) & pedestrian crossing signs (amber diamonds) — zero text
  const stopSigns = [
    { pos: [-10.2, 0.12, -1.8], rotY: 0 },
    { pos: [1.8, 0.12, -10.2], rotY: Math.PI / 2 },
    { pos: [10.2, 0.12, 1.8], rotY: Math.PI },
    { pos: [-1.8, 0.12, 10.2], rotY: -Math.PI / 2 },
  ];

  const crossingSigns = [
    { pos: [-2.1, 0.12, 2.1], rotY: 0 },
    { pos: [2.1, 0.12, -2.1], rotY: Math.PI },
    { pos: [10.1, 0.12, 10.1], rotY: 0 },
  ];

  return (
    <group ref={groupRef}>
      {/* Instanced Cantilevered Streetlights, Pathway Bollards & Soft Nighttime Light Pools */}
      <instancedMesh ref={poleRef} args={[null, null, streetlights.length]}>
        <cylinderGeometry args={[0.04, 0.06, 1.72, 6]} />
        <meshStandardMaterial color="#1f2f29" roughness={0.55} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[null, null, streetlights.length]}>
        <boxGeometry args={[0.055, 0.055, 0.72]} />
        <meshStandardMaterial color="#1f2f29" roughness={0.55} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={housingRef} args={[null, null, streetlights.length]}>
        <boxGeometry args={[0.18, 0.06, 0.34]} />
        <meshStandardMaterial color="#16221e" roughness={0.5} metalness={0.4} />
      </instancedMesh>
      <instancedMesh ref={diffuserRef} args={[null, null, streetlights.length]}>
        <boxGeometry args={[0.14, 0.025, 0.26]} />
        <meshStandardMaterial
          ref={diffuserMatRef}
          color="#fef9c3"
          emissive="#fbbf24"
          emissiveIntensity={0}
          roughness={0.25}
        />
      </instancedMesh>

      <instancedMesh ref={bollardBodyRef} args={[null, null, bollards.length]}>
        <cylinderGeometry args={[0.06, 0.075, 0.4, 8]} />
        <meshStandardMaterial color="#1f2f29" roughness={0.6} metalness={0.3} />
      </instancedMesh>
      <instancedMesh ref={bollardCapRef} args={[null, null, bollards.length]}>
        <cylinderGeometry args={[0.065, 0.065, 0.07, 8]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fbbf24"
          emissiveIntensity={1.4}
          roughness={0.3}
        />
      </instancedMesh>

      <instancedMesh
        ref={poolRef}
        args={[null, null, streetlights.length + bollards.length]}
        visible={false}
      >
        <planeGeometry args={[3.1, 3.1]} />
        <meshBasicMaterial
          ref={poolMatRef}
          map={glowTexture}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </instancedMesh>

      {/* 3 Strategic Warm Hub PointLights (Botanical Plaza, Central Intersection, Waterfront) */}
      <pointLight
        ref={hubLight1Ref}
        position={[6, 3.4, 6]}
        color="#fbbf24"
        intensity={0}
        distance={18}
        decay={1.6}
      />
      <pointLight
        ref={hubLight2Ref}
        position={[0, 3.4, 0]}
        color="#fde68a"
        intensity={0}
        distance={18}
        decay={1.6}
      />
      <pointLight
        ref={hubLight3Ref}
        position={[12, 3.4, 20]}
        color="#fbbf24"
        intensity={0}
        distance={18}
        decay={1.6}
      />

      {/* Instanced Utility Boxes, Drainage Grates & Waste Bins */}
      <instancedMesh ref={utilityRef} args={[null, null, utilityBoxes.length]}>
        <boxGeometry args={[0.48, 0.54, 0.36]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={grateRef} args={[null, null, drainageGrates.length]}>
        <boxGeometry args={[0.5, 0.02, 0.32]} />
        <meshStandardMaterial color="#1f2937" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={binRef} args={[null, null, wasteBins.length]}>
        <cylinderGeometry args={[0.14, 0.12, 0.34, 8]} />
        <meshStandardMaterial color="#1e3a2f" roughness={0.6} />
      </instancedMesh>

      {/* Stop Signs */}
      {stopSigns.map((s, idx) => (
        <group key={`stop-${idx}`} position={s.pos} rotation={[0, s.rotY, 0]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.028, 0.032, 1.1, 6]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
            <cylinderGeometry args={[0.18, 0.18, 0.03, 8]} />
            <meshStandardMaterial color="#dc2626" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Pedestrian Crossing Signs */}
      {crossingSigns.map((c, idx) => (
        <group key={`xw-${idx}`} position={c.pos} rotation={[0, c.rotY, 0]}>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 1.04, 6]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.02, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.24, 0.24, 0.03]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Localized Road Maintenance Zone */}
      <RoadMaintenanceZone position={[-32.5, 0.06, -12]} />

      {/* Park Benches */}
      {benches.map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rot, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[1.1, 0.08, 0.42]} />
            <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.42, -0.17]} castShadow>
            <boxGeometry args={[1.1, 0.28, 0.08]} />
            <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.8} />
          </mesh>
          <mesh position={[-0.42, 0.1, 0]}>
            <boxGeometry args={[0.08, 0.2, 0.38]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <mesh position={[0.42, 0.1, 0]}>
            <boxGeometry args={[0.08, 0.2, 0.38]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Traffic Signals */}
      {trafficSignals.map(([tx, tz], idx) => (
        <group key={`ts-${idx}`} position={[tx, 0.12, tz]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 1.7, 6]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <boxGeometry args={[0.18, 0.48, 0.18]} />
            <meshStandardMaterial color="#111827" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.79, 0.1]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0, 1.65, 0.1]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[0, 1.51, 0.1]}>
            <sphereGeometry args={[0.045, 6, 6]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>
      ))}

      {/* Bus Stops */}
      {busStops.map((bs, idx) => (
        <group key={`bs-${idx}`} position={bs.pos} rotation={[0, bs.rot, 0]}>
          <mesh position={[0, 0.55, -0.28]} castShadow>
            <boxGeometry args={[1.6, 1.05, 0.08]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.45} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[1.7, 0.08, 0.72]} />
            <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.22, -0.1]}>
            <boxGeometry args={[1.2, 0.08, 0.3]} />
            <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SolarPanelArray({ position = [17.5, 0.14, -17.5], animRefs }) {
  const groupRef = useRef(null);
  const postRef = useRef(null);
  const frameRef = useRef(null);
  const cellRef = useRef(null);
  const panels = useMemo(
    () => [
      [-1.6, -1.3],
      [0, -1.3],
      [1.6, -1.3],
      [-1.6, 1.1],
      [0, 1.1],
      [1.6, 1.1],
    ],
    []
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();
    panels.forEach(([px, pz], i) => {
      dummy.position.set(px, 0.3, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(px, 0.62, pz);
      dummy.rotation.set(0.42, -0.35, 0);
      dummy.updateMatrix();
      frameRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(px, 0.656, pz + 0.016);
      dummy.updateMatrix();
      cellRef.current?.setMatrixAt(i, dummy.matrix);
    });
    [postRef, frameRef, cellRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [panels]);

  useFrame(() => {
    const lp = animRefs?.current?.landscaping ?? 1;
    if (groupRef.current) {
      groupRef.current.scale.set(1, Math.max(0.001, lp), 1);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <instancedMesh ref={postRef} args={[null, null, panels.length]}>
        <cylinderGeometry args={[0.07, 0.09, 0.6, 6]} />
        <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={frameRef} args={[null, null, panels.length]} castShadow>
        <boxGeometry args={[1.25, 0.07, 0.9]} />
        <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={cellRef} args={[null, null, panels.length]}>
        <boxGeometry args={[1.12, 0.02, 0.78]} />
        <meshStandardMaterial color="#0d4f6c" metalness={0.35} roughness={0.25} />
      </instancedMesh>
    </group>
  );
}

export default function CityEnvironment({ animRefs }) {
  return (
    <group>
      <MainlandBase animRefs={animRefs} />
      <CoastalSea animRefs={animRefs} />
      <HarborviewPond position={[6, 0, 18]} animRefs={animRefs} />
      <RoadNetwork animRefs={animRefs} />
      <InstancedTreesAndFlowers animRefs={animRefs} />
      <StreetInfrastructure animRefs={animRefs} />
      <SolarPanelArray position={[17.5, 0.14, -17.5]} animRefs={animRefs} />
    </group>
  );
}
