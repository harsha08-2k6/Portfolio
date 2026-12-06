import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from './palette';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Exact lane loops using LineCurve3 straightaways + QuadraticBezierCurve3 intersection arcs
const CAR_LOOPS = [
  {
    color: '#f7faf8',
    type: 'sedan',
    speed: 2.5,
    offset: 0.0,
    corners: [
      [-12.65, -12.65],
      [12.65, -12.65],
      [12.65, 12.65],
      [-12.65, 12.65],
    ],
  },
  {
    color: '#38bdf8',
    type: 'suv',
    speed: 2.3,
    offset: 0.08,
    corners: [
      [-12.65, -12.65],
      [12.65, -12.65],
      [12.65, 12.65],
      [-12.65, 12.65],
    ],
  },
  {
    color: '#ff6b4a',
    type: 'hatchback',
    speed: 2.55,
    offset: 0.68,
    corners: [
      [-12.65, -12.65],
      [12.65, -12.65],
      [12.65, 12.65],
      [-12.65, 12.65],
    ],
  },
  {
    color: '#8be0c0',
    type: 'sedan',
    speed: 2.15,
    offset: 0.15,
    corners: [
      [-0.65, -11.35],
      [-11.35, -11.35],
      [-11.35, 0.65],
      [-0.65, 0.65],
    ],
  },
  {
    color: '#fbbf24',
    type: 'van',
    speed: 2.05,
    offset: 0.62,
    corners: [
      [-0.65, -11.35],
      [-11.35, -11.35],
      [-11.35, 0.65],
      [-0.65, 0.65],
    ],
  },
  {
    color: '#f7faf8',
    type: 'hatchback',
    speed: 2.25,
    offset: 0.2,
    corners: [
      [0.65, -11.35],
      [11.35, -11.35],
      [11.35, 11.35],
      [0.65, 11.35],
    ],
  },
  {
    color: '#64748b',
    type: 'suv',
    speed: 2.1,
    offset: 0.72,
    corners: [
      [0.65, -11.35],
      [11.35, -11.35],
      [11.35, 11.35],
      [0.65, 11.35],
    ],
  },
  {
    color: '#8be0c0',
    type: 'van',
    speed: 2.2,
    offset: 0.4,
    corners: [
      [-11.35, 0.65],
      [-0.65, 0.65],
      [-0.65, 12.65],
      [-11.35, 12.65],
    ],
  },
];

// Non-colliding coastal sea boat paths (SE bay clear of docks/shore)
const BOAT_ROUTES = [
  {
    hull: '#f7faf8',
    accent: '#ff6b4a',
    speed: 1.25,
    offset: 0.0,
    type: 'sailboat',
    points: [
      [6, 27.5],
      [18, 29.5],
      [28.5, 25.5],
      [29.5, 14],
      [34, 18],
      [33, 32],
      [14, 34],
    ],
  },
  {
    hull: '#38bdf8',
    accent: '#f7faf8',
    speed: 1.05,
    offset: 0.48,
    type: 'cruiser',
    points: [
      [6, 27.5],
      [18, 29.5],
      [28.5, 25.5],
      [29.5, 14],
      [34, 18],
      [33, 32],
      [14, 34],
    ],
  },
  {
    hull: '#fbbf24',
    accent: '#f7faf8',
    speed: 1.15,
    offset: 0.18,
    type: 'sailboat',
    points: [
      [12, 36],
      [36, 36],
      [38, 16],
      [27, 29],
    ],
  },
  {
    hull: '#f7faf8',
    accent: '#187795',
    speed: 0.95,
    offset: 0.72,
    type: 'ferry',
    points: [
      [12, 36],
      [36, 36],
      [38, 16],
      [27, 29],
    ],
  },
];

function buildExactRoadCurvePath(corners, cornerRadius = 1.25) {
  const path = new THREE.CurvePath();
  const n = corners.length;

  for (let i = 0; i < n; i++) {
    const prev = corners[(i - 1 + n) % n];
    const curr = corners[i];
    const next = corners[(i + 1) % n];

    const vIn = new THREE.Vector3(curr[0] - prev[0], 0, curr[1] - prev[1]).normalize();
    const vOut = new THREE.Vector3(next[0] - curr[0], 0, next[1] - curr[1]).normalize();

    const pCorner = new THREE.Vector3(curr[0], 0, curr[1]);
    const pEntry = pCorner.clone().addScaledVector(vIn, -cornerRadius);
    const pExit = pCorner.clone().addScaledVector(vOut, cornerRadius);

    // Corner arc inside intersection
    path.add(new THREE.QuadraticBezierCurve3(pEntry, pCorner, pExit));

    // Straight lane segment to next corner's entry
    const nextNext = corners[(i + 2) % n];
    const vNextIn = new THREE.Vector3(next[0] - curr[0], 0, next[1] - curr[1]).normalize();
    const pNextCorner = new THREE.Vector3(next[0], 0, next[1]);
    const pNextEntry = pNextCorner.clone().addScaledVector(vNextIn, -cornerRadius);
    path.add(new THREE.LineCurve3(pExit, pNextEntry));
    void nextNext;
  }

  return path;
}

function buildLoopCurve(points) {
  const vecs = points.map(([x, z]) => new THREE.Vector3(x, 0, z));
  return new THREE.CatmullRomCurve3(vecs, true, 'catmullrom', 0.22);
}

const TABLE_SAMPLES = 256;
const _sampleOut = { x: 0, z: 0, yaw: 0, isCorner: false };

function bakeCurveTable(curve, samples = TABLE_SAMPLES) {
  const length = curve.getLength();
  const data = new Float32Array(samples * 4);
  for (let s = 0; s < samples; s++) {
    const u = s / samples;
    const pos = curve.getPointAt(u);
    const tanNow = curve.getTangentAt(u);
    const tanAhead = curve.getTangentAt((u + 0.018) % 1);
    const base = s * 4;
    data[base] = pos.x;
    data[base + 1] = pos.z;
    data[base + 2] = Math.atan2(tanNow.x, tanNow.z);
    data[base + 3] = tanNow.dot(tanAhead) < 0.992 ? 1 : 0;
  }
  return { length, data, samples };
}

function sampleBakedTable(baked, u, out) {
  const { data, samples } = baked;
  const f = ((u % 1) + 1) % 1 * samples;
  const i0 = Math.floor(f) % samples;
  const i1 = (i0 + 1) % samples;
  const t = f - Math.floor(f);
  const b0 = i0 * 4;
  const b1 = i1 * 4;

  out.x = data[b0] + (data[b1] - data[b0]) * t;
  out.z = data[b0 + 1] + (data[b1 + 1] - data[b0 + 1]) * t;

  let dy = data[b1 + 2] - data[b0 + 2];
  if (dy > Math.PI) dy -= Math.PI * 2;
  else if (dy < -Math.PI) dy += Math.PI * 2;
  out.yaw = data[b0 + 2] + dy * t;
  out.isCorner = data[b0 + 3] > 0.5;
}

function MovingCars({ animRefs, onTrafficEvent }) {
  const groupRef = useRef(null);
  const carRefs = useRef([]);
  const wheelRefs = useRef([]);
  const tailLeftRefs = useRef([]);
  const tailRightRefs = useRef([]);
  const beamRefs = useRef([]);
  const bodyRefs = useRef([]);
  const driverARef = useRef(null);
  const driverBRef = useRef(null);
  const driverAArmRef = useRef(null);
  const driverBArmRef = useRef(null);

  const uProgress = useRef(CAR_LOOPS.map((r) => r.offset));
  const bakedRoutes = useMemo(
    () => CAR_LOOPS.map((r) => bakeCurveTable(buildExactRoadCurvePath(r.corners, 1.25))),
    []
  );

  const incidentRef = useRef({
    state: 'DRIVING', // DRIVING -> COLLISION -> STOPPED -> DRIVERS_EXIT -> DISAGREEMENT -> DAMAGE_INSPECTION -> RESOLUTION -> DRIVERS_RETURN -> TRAFFIC_RESUMES
    timer: 0,
    cooldown: 22,
    hornPlayed: false,
    returnDoorPlayed: false,
  });

  const headlightConeTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(32, 128, 32, 0);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
    grad.addColorStop(0.5, 'rgba(254, 240, 138, 0.22)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(20, 128);
    ctx.lineTo(44, 128);
    ctx.lineTo(62, 0);
    ctx.lineTo(2, 0);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((state, delta) => {
    const prog = animRefs?.current?.ambient ?? 1;
    const nightMix = animRefs?.current?.nightMix ?? 0;
    if (groupRef.current) {
      groupRef.current.visible = prog > 0.02;
      groupRef.current.scale.setScalar(Math.max(0.001, prog));
    }
    if (prog <= 0.02) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const inc = incidentRef.current;

    // Advance rare traffic incident state machine (~42s cooldown)
    if (inc.state === 'DRIVING') {
      inc.cooldown -= dt;
      if (inc.cooldown <= 0) {
        const u0 = uProgress.current[0];
        const u1 = uProgress.current[1];
        const gap = (u0 - u1 + 1) % 1;
        sampleBakedTable(bakedRoutes[0], u0, _sampleOut);
        // Trigger cleanly on a straightaway when Car 1 is close behind Car 0
        if (gap > 0.015 && gap < 0.032 && !_sampleOut.isCorner) {
          inc.state = 'COLLISION';
          inc.timer = 0;
          inc.hornPlayed = false;
          inc.returnDoorPlayed = false;
          onTrafficEvent?.('collision');
        }
      }
    } else {
      inc.timer += dt;
      if (inc.state === 'COLLISION' && inc.timer >= 0.6) {
        inc.state = 'STOPPED';
      } else if (inc.state === 'STOPPED') {
        if (!inc.hornPlayed && inc.timer >= 0.9) {
          inc.hornPlayed = true;
          onTrafficEvent?.('horn');
        }
        if (inc.timer >= 1.6) {
          inc.state = 'DRIVERS_EXIT';
          onTrafficEvent?.('door');
        }
      } else if (inc.state === 'DRIVERS_EXIT' && inc.timer >= 2.8) {
        inc.state = 'DISAGREEMENT';
      } else if (inc.state === 'DISAGREEMENT' && inc.timer >= 5.4) {
        inc.state = 'DAMAGE_INSPECTION';
      } else if (inc.state === 'DAMAGE_INSPECTION' && inc.timer >= 7.8) {
        inc.state = 'RESOLUTION';
      } else if (inc.state === 'RESOLUTION' && inc.timer >= 9.4) {
        inc.state = 'DRIVERS_RETURN';
      } else if (inc.state === 'DRIVERS_RETURN') {
        if (!inc.returnDoorPlayed && inc.timer >= 10.4) {
          inc.returnDoorPlayed = true;
          onTrafficEvent?.('door');
        }
        if (inc.timer >= 10.6) {
          inc.state = 'TRAFFIC_RESUMES';
        }
      } else if (inc.state === 'TRAFFIC_RESUMES' && inc.timer >= 11.4) {
        inc.state = 'DRIVING';
        inc.cooldown = 42;
      }
    }

    const incidentActive = inc.state !== 'DRIVING';

    CAR_LOOPS.forEach((route, i) => {
      const car = carRefs.current[i];
      const baked = bakedRoutes[i];
      if (!car || !baked) return;

      const u = uProgress.current[i];
      sampleBakedTable(baked, u, _sampleOut);
      let isBraking = _sampleOut.isCorner;

      let speedMult = isBraking ? 0.62 : 1.0;

      // Incident control for Car 0 & Car 1, plus Car 2 waiting behind
      if (i === 1 && inc.state === 'DRIVING' && inc.cooldown <= 6) {
        const gap = (uProgress.current[0] - u + 1) % 1;
        if (gap > 0.026 && gap < 0.25) speedMult = 1.45;
      } else if ((i === 0 || i === 1) && incidentActive) {
        if (inc.state === 'TRAFFIC_RESUMES' && i === 0) {
          speedMult = 1.1;
        } else {
          speedMult = 0;
          isBraking = true;
        }
      } else if (i === 2 && incidentActive) {
        const gapBehind1 = (uProgress.current[1] - u + 1) % 1;
        if (gapBehind1 < 0.06) {
          speedMult = 0;
          isBraking = true;
        } else if (gapBehind1 < 0.12) {
          speedMult = 0.45;
          isBraking = true;
        }
      }

      const effectiveSpeed = route.speed * speedMult;
      const nextU = (u + (effectiveSpeed * dt) / baked.length) % 1;
      uProgress.current[i] = nextU;

      sampleBakedTable(baked, nextU, _sampleOut);
      car.position.set(_sampleOut.x, 0.06, _sampleOut.z);
      car.rotation.y = _sampleOut.yaw;

      if (bodyRefs.current[i]) {
        let bounceY = effectiveSpeed > 0.05 ? Math.sin(t * 14 + i * 1.7) * 0.008 : 0;
        let tiltX = 0;
        if ((i === 0 || i === 1) && inc.state === 'COLLISION') {
          const impact = Math.sin((inc.timer / 0.6) * Math.PI);
          bounceY += impact * 0.04;
          tiltX = i === 0 ? -impact * 0.12 : impact * 0.14;
        }
        bodyRefs.current[i].position.y = bounceY;
        bodyRefs.current[i].rotation.x = tiltX;
      }

      const tailColor = isBraking ? '#ff2a2a' : nightMix > 0.05 ? '#dc2626' : '#7f1d1d';
      if (tailLeftRefs.current[i]) tailLeftRefs.current[i].color.set(tailColor);
      if (tailRightRefs.current[i]) tailRightRefs.current[i].color.set(tailColor);

      if (beamRefs.current[i]) {
        beamRefs.current[i].visible = nightMix > 0.05;
        if (beamRefs.current[i].material) {
          beamRefs.current[i].material.opacity = nightMix * 0.65;
        }
      }

      const wheelSpin = (effectiveSpeed * dt) / 0.11;
      for (let w = 0; w < 4; w++) {
        const wMesh = wheelRefs.current[i * 4 + w];
        if (wMesh) wMesh.rotation.x += wheelSpin;
      }
    });

    // Position & animate the 2 articulated drivers during the incident
    const showDrivers =
      inc.state === 'DRIVERS_EXIT' ||
      inc.state === 'DISAGREEMENT' ||
      inc.state === 'DAMAGE_INSPECTION' ||
      inc.state === 'RESOLUTION' ||
      inc.state === 'DRIVERS_RETURN';

    if (driverARef.current && driverBRef.current) {
      driverARef.current.visible = showDrivers;
      driverBRef.current.visible = showDrivers;

      if (showDrivers && carRefs.current[0] && carRefs.current[1]) {
        const p0 = carRefs.current[0].position;
        const p1 = carRefs.current[1].position;
        const yaw0 = carRefs.current[0].rotation.y;
        const sideX = Math.cos(yaw0) * 0.68;
        const sideZ = -Math.sin(yaw0) * 0.68;
        const fwdX = Math.sin(yaw0);
        const fwdZ = Math.cos(yaw0);

        const midX = (p0.x + p1.x) * 0.5 + sideX;
        const midZ = (p0.z + p1.z) * 0.5 + sideZ;

        if (inc.state === 'DRIVERS_EXIT') {
          const k = clamp01((inc.timer - 1.6) / 1.2);
          driverARef.current.position.set(p0.x + sideX * k, 0.08, p0.z + sideZ * k);
          driverBRef.current.position.set(p1.x + sideX * k, 0.08, p1.z + sideZ * k);
          driverARef.current.rotation.y = yaw0 + Math.PI;
          driverBRef.current.rotation.y = yaw0;
        } else if (inc.state === 'DISAGREEMENT') {
          driverARef.current.position.set(midX + fwdX * 0.42, 0.08, midZ + fwdZ * 0.42);
          driverBRef.current.position.set(midX - fwdX * 0.42, 0.08, midZ - fwdZ * 0.42);
          driverARef.current.rotation.y = yaw0 + Math.PI;
          driverBRef.current.rotation.y = yaw0;
          if (driverAArmRef.current) driverAArmRef.current.rotation.x = -0.8 + Math.sin(t * 9) * 0.45;
          if (driverBArmRef.current) driverBArmRef.current.rotation.x = -0.8 + Math.cos(t * 8.5) * 0.45;
        } else if (inc.state === 'DAMAGE_INSPECTION') {
          driverARef.current.position.set(midX - fwdX * 0.15, 0.08, midZ - fwdZ * 0.15);
          driverBRef.current.position.set(midX - fwdX * 0.55, 0.08, midZ - fwdZ * 0.55);
          driverARef.current.rotation.y = yaw0 - Math.PI / 2;
          driverBRef.current.rotation.y = yaw0 - Math.PI / 2;
          if (driverAArmRef.current) driverAArmRef.current.rotation.x = -0.45;
          if (driverBArmRef.current) driverBArmRef.current.rotation.x = -0.35;
        } else if (inc.state === 'RESOLUTION') {
          driverARef.current.position.set(midX + fwdX * 0.35, 0.08, midZ + fwdZ * 0.35);
          driverBRef.current.position.set(midX - fwdX * 0.35, 0.08, midZ - fwdZ * 0.35);
          driverARef.current.rotation.y = yaw0 + Math.PI;
          driverBRef.current.rotation.y = yaw0;
          if (driverAArmRef.current) driverAArmRef.current.rotation.x = -0.2;
          if (driverBArmRef.current) driverBArmRef.current.rotation.x = -0.2;
        } else if (inc.state === 'DRIVERS_RETURN') {
          const k = 1 - clamp01((inc.timer - 9.4) / 1.2);
          driverARef.current.position.set(p0.x + sideX * k, 0.08, p0.z + sideZ * k);
          driverBRef.current.position.set(p1.x + sideX * k, 0.08, p1.z + sideZ * k);
        }
      }
    }
  });

  return (
    <group ref={groupRef}>
      {CAR_LOOPS.map((route, idx) => {
        const isVan = route.type === 'van';
        const isSuv = route.type === 'suv';
        const isHatch = route.type === 'hatchback';
        const bodyLen = isVan ? 1.48 : isSuv ? 1.38 : isHatch ? 1.15 : 1.28;
        const cabinLen = isVan ? 1.02 : isSuv ? 0.85 : isHatch ? 0.72 : 0.66;
        const cabinH = isVan ? 0.28 : isSuv ? 0.25 : 0.21;
        const wheelZ = bodyLen * 0.34;

        return (
          <group
            key={idx}
            ref={(el) => {
              carRefs.current[idx] = el;
            }}
          >
            {/* 4 Wheels (no castShadow on tiny wheels for performance) */}
            {[
              [-0.33, 0.11, wheelZ],
              [0.33, 0.11, wheelZ],
              [-0.33, 0.11, -wheelZ],
              [0.33, 0.11, -wheelZ],
            ].map(([wx, wy, wz], wIdx) => (
              <mesh
                key={wIdx}
                ref={(el) => {
                  wheelRefs.current[idx * 4 + wIdx] = el;
                }}
                position={[wx, wy, wz]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.11, 0.11, 0.09, 10]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
            ))}

            <group
              ref={(el) => {
                bodyRefs.current[idx] = el;
              }}
            >
              <mesh castShadow position={[0, 0.22, 0]}>
                <boxGeometry args={[0.68, 0.24, bodyLen]} />
                <meshStandardMaterial color={route.color} roughness={0.4} />
              </mesh>
              <mesh castShadow position={[0, 0.34 + cabinH * 0.5, isVan ? -0.02 : -0.08]}>
                <boxGeometry args={[0.56, cabinH, cabinLen]} />
                <meshStandardMaterial color="#122e24" roughness={0.28} metalness={0.15} />
              </mesh>
              {/* Flush rectangular front headlight lenses */}
              <mesh position={[0.21, 0.2, bodyLen * 0.5 + 0.01]}>
                <boxGeometry args={[0.14, 0.06, 0.03]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
              <mesh position={[-0.21, 0.2, bodyLen * 0.5 + 0.01]}>
                <boxGeometry args={[0.14, 0.06, 0.03]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
              {/* Soft forward-projected road-illumination light cone hugging road surface (y = 0.08) */}
              <mesh
                ref={(el) => {
                  beamRefs.current[idx] = el;
                }}
                position={[0, 0.02, bodyLen * 0.5 + 1.35]}
                rotation={[-Math.PI / 2, 0, 0]}
                visible={false}
              >
                <planeGeometry args={[1.25, 2.6]} />
                <meshBasicMaterial
                  map={headlightConeTexture}
                  transparent
                  opacity={0}
                  depthWrite={false}
                />
              </mesh>
              {/* Flush rectangular rear red tail lights */}
              <mesh position={[0.21, 0.2, -bodyLen * 0.5 - 0.01]}>
                <boxGeometry args={[0.16, 0.06, 0.03]} />
                <meshBasicMaterial
                  ref={(el) => {
                    tailLeftRefs.current[idx] = el;
                  }}
                  color="#7f1d1d"
                />
              </mesh>
              <mesh position={[-0.21, 0.2, -bodyLen * 0.5 - 0.01]}>
                <boxGeometry args={[0.16, 0.06, 0.03]} />
                <meshBasicMaterial
                  ref={(el) => {
                    tailRightRefs.current[idx] = el;
                  }}
                  color="#7f1d1d"
                />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Articulated drivers for occasional traffic incidents */}
      <group ref={driverARef} visible={false}>
        <ArticulatedPerson
          shirt="#f7faf8"
          pants="#1e293b"
          armRRef={(el) => (driverAArmRef.current = el)}
        />
      </group>
      <group ref={driverBRef} visible={false}>
        <ArticulatedPerson
          shirt="#38bdf8"
          pants="#0f172a"
          armRRef={(el) => (driverBArmRef.current = el)}
        />
      </group>
    </group>
  );
}

function CoastalBoats({ animRefs }) {
  const groupRef = useRef(null);
  const boatRefs = useRef([]);
  const wakeRefs = useRef([]);
  const navLightRefs = useRef([]);
  const bakedBoats = useMemo(() => BOAT_ROUTES.map((r) => bakeCurveTable(buildLoopCurve(r.points))), []);

  useFrame((state) => {
    const prog = animRefs?.current?.ambient ?? 1;
    const nightMix = animRefs?.current?.nightMix ?? 0;
    if (groupRef.current) {
      groupRef.current.visible = prog > 0.02;
      groupRef.current.scale.setScalar(Math.max(0.001, prog));
    }
    if (prog <= 0.02) return;

    const t = state.clock.elapsedTime;
    BOAT_ROUTES.forEach((route, i) => {
      const boat = boatRefs.current[i];
      const baked = bakedBoats[i];
      if (!boat || !baked) return;
      const u = ((t * route.speed) / baked.length + route.offset) % 1;
      sampleBakedTable(baked, u, _sampleOut);
      boat.position.set(_sampleOut.x, -0.25 + Math.sin(t * 2.1 + i) * 0.04, _sampleOut.z);
      boat.rotation.y = _sampleOut.yaw;
      boat.rotation.z = Math.sin(t * 1.8 + i * 1.4) * 0.05;
      boat.rotation.x = Math.cos(t * 1.5 + i) * 0.03;

      const wake = wakeRefs.current[i];
      if (wake) {
        const pulse = 0.85 + Math.sin(t * 4 + i) * 0.15;
        wake.scale.set(pulse, 1, 0.9 + Math.cos(t * 3 + i) * 0.15);
      }

      const navGroup = navLightRefs.current[i];
      if (navGroup) {
        navGroup.visible = nightMix > 0.05;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {BOAT_ROUTES.map((route, idx) => {
        const isFerry = route.type === 'ferry';
        const isSail = route.type === 'sailboat';
        return (
          <group
            key={idx}
            ref={(el) => {
              boatRefs.current[idx] = el;
            }}
          >
            <mesh castShadow position={[0, 0.15, 0]}>
              <boxGeometry args={[isFerry ? 1.05 : 0.82, 0.34, isFerry ? 2.4 : 1.95]} />
              <meshStandardMaterial color={route.hull} roughness={0.45} />
            </mesh>
            <mesh castShadow position={[0, 0.16, isFerry ? 1.35 : 1.12]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[isFerry ? 0.54 : 0.43, 0.55, 4]} />
              <meshStandardMaterial color={route.hull} roughness={0.45} />
            </mesh>
            <mesh castShadow position={[0, 0.42, -0.2]}>
              <boxGeometry args={[isFerry ? 0.8 : 0.58, isFerry ? 0.36 : 0.28, isFerry ? 1.2 : 0.72]} />
              <meshStandardMaterial color={route.accent} roughness={0.45} />
            </mesh>
            {isSail && (
              <group position={[0, 0.45, 0.2]}>
                <mesh position={[0, 0.65, 0]}>
                  <cylinderGeometry args={[0.03, 0.04, 1.35, 6]} />
                  <meshStandardMaterial color={PALETTE.woodWarm} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.75, -0.26]} castShadow>
                  <boxGeometry args={[0.04, 0.9, 0.68]} />
                  <meshStandardMaterial color="#f7faf8" roughness={0.5} />
                </mesh>
              </group>
            )}
            {/* Navigation lights (port red, starboard green, white stern/mast) */}
            <group
              ref={(el) => {
                navLightRefs.current[idx] = el;
              }}
              visible={false}
            >
              <mesh position={[-0.42, 0.36, 0.35]}>
                <sphereGeometry args={[0.055, 6, 6]} />
                <meshBasicMaterial color="#ef4444" />
              </mesh>
              <mesh position={[0.42, 0.36, 0.35]}>
                <sphereGeometry args={[0.055, 6, 6]} />
                <meshBasicMaterial color="#22c55e" />
              </mesh>
              <mesh position={[0, 0.62, -0.2]}>
                <sphereGeometry args={[0.06, 6, 6]} />
                <meshBasicMaterial color="#f8fafc" />
              </mesh>
            </group>
            <group
              ref={(el) => {
                wakeRefs.current[idx] = el;
              }}
              position={[0, 0.02, -1.55]}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0.28]} position={[0.28, 0, 0]}>
                <planeGeometry args={[0.14, 1.5]} />
                <meshBasicMaterial color={PALETTE.waterFoam} transparent opacity={0.45} depthWrite={false} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, -0.28]} position={[-0.28, 0, 0]}>
                <planeGeometry args={[0.14, 1.5]} />
                <meshBasicMaterial color={PALETTE.waterFoam} transparent opacity={0.45} depthWrite={false} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

const WALKERS = [
  { shirt: '#ff6b4a', pants: '#1e293b', speed: 0.72, offset: 0.0, corners: [[-10, -2.2], [-2.2, -2.2], [-2.2, -10], [-10, -10]] },
  { shirt: '#38bdf8', pants: '#334155', speed: 0.68, offset: 0.5, corners: [[-10, -2.2], [-2.2, -2.2], [-2.2, -10], [-10, -10]] },
  { shirt: '#fbbf24', pants: '#1e293b', speed: 0.66, offset: 0.15, corners: [[2.2, 2.2], [9.8, 2.2], [9.8, 9.8], [2.2, 9.8]] },
  { shirt: '#ec4899', pants: '#0f172a', speed: 0.7, offset: 0.65, corners: [[2.2, 2.2], [9.8, 2.2], [9.8, 9.8], [2.2, 9.8]] },
  { shirt: '#10b981', pants: '#1e293b', speed: 0.64, offset: 0.1, corners: [[2.2, 14.2], [9.8, 14.2], [9.8, 21.8], [2.2, 21.8]] },
  { shirt: '#a855f7', pants: '#334155', speed: 0.6, offset: 0.55, corners: [[2.2, 14.2], [9.8, 14.2], [9.8, 21.8], [2.2, 21.8]] },
  { shirt: '#f7faf8', pants: '#1e293b', speed: 0.72, offset: 0.25, corners: [[-2.2, 14.2], [2.2, 14.2], [2.2, 21.8], [-2.2, 21.8]] },
  { shirt: '#ff6b4a', pants: '#0f172a', speed: 0.65, offset: 0.35, corners: [[14.2, 2.2], [21.8, 2.2], [21.8, 9.8], [14.2, 9.8]] },
  { shirt: '#38bdf8', pants: '#1e293b', speed: 0.69, offset: 0.8, corners: [[-21.8, -2.2], [-14.2, -2.2], [-14.2, -9.8], [-21.8, -9.8]] },
  { shirt: '#fbbf24', pants: '#334155', speed: 0.67, offset: 0.4, corners: [[2.2, -14.2], [9.8, -14.2], [9.8, -21.8], [2.2, -21.8]] },
];

const SITTING_PEOPLE = [
  { pos: [6, 0.28, 14.1], rot: 0, shirt: '#38bdf8' },
  { pos: [2.4, 0.28, 18], rot: Math.PI / 2, shirt: '#fbbf24' },
  { pos: [10.5, 0.28, 21.3], rot: 0, shirt: '#ec4899' },
  { pos: [21.3, 0.28, 11], rot: Math.PI / 2, shirt: '#10b981' },
];

const TALKING_AND_VIEWING_PEOPLE = [
  { pos: [8.3, 0.16, 24.8], rot: Math.PI, shirt: '#ff6b4a', gesture: true },
  { pos: [24.8, 0.16, 13.5], rot: -Math.PI / 2, shirt: '#a855f7', gesture: true },
  { pos: [5.4, 0.13, 8.9], rot: 0.6, shirt: '#f7faf8', gesture: true },
  { pos: [6.1, 0.13, 8.6], rot: -2.4, shirt: '#10b981', gesture: true },
  { pos: [-14.6, 0.13, 6], rot: Math.PI / 2, shirt: '#38bdf8', gesture: false },
  { pos: [14.6, 0.13, 6], rot: -Math.PI / 2, shirt: '#fbbf24', gesture: false },
];

function ArticulatedPerson({
  shirt = '#38bdf8',
  pants = '#1e293b',
  sitting = false,
  legLRef,
  legRRef,
  armLRef,
  armRRef,
}) {
  return (
    <group>
      <mesh position={[0, sitting ? 0.08 : 0.24, 0]}>
        <boxGeometry args={[0.14, 0.08, 0.1]} />
        <meshStandardMaterial color={pants} roughness={0.8} />
      </mesh>
      <group
        ref={legLRef}
        position={[-0.045, sitting ? 0.06 : 0.22, 0]}
        rotation={[sitting ? -Math.PI / 2.2 : 0, 0, 0]}
      >
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.055, 0.21, 0.06]} />
          <meshStandardMaterial color={pants} roughness={0.82} />
        </mesh>
      </group>
      <group
        ref={legRRef}
        position={[0.045, sitting ? 0.06 : 0.22, 0]}
        rotation={[sitting ? -Math.PI / 2.2 : 0, 0, 0]}
      >
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.055, 0.21, 0.06]} />
          <meshStandardMaterial color={pants} roughness={0.82} />
        </mesh>
      </group>
      <mesh position={[0, sitting ? 0.21 : 0.37, 0]} castShadow>
        <boxGeometry args={[0.16, 0.2, 0.1]} />
        <meshStandardMaterial color={shirt} roughness={0.6} />
      </mesh>
      <group ref={armLRef} position={[-0.105, sitting ? 0.29 : 0.45, 0]}>
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.05]} />
          <meshStandardMaterial color={shirt} roughness={0.65} />
        </mesh>
      </group>
      <group ref={armRRef} position={[0.105, sitting ? 0.29 : 0.45, 0]}>
        <mesh position={[0, -0.09, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.05]} />
          <meshStandardMaterial color={shirt} roughness={0.65} />
        </mesh>
      </group>
      <mesh position={[0, sitting ? 0.38 : 0.54, 0]}>
        <sphereGeometry args={[0.075, 8, 8]} />
        <meshStandardMaterial color="#f5d0b5" roughness={0.6} />
      </mesh>
    </group>
  );
}

function MiniaturePeople({ animRefs }) {
  const groupRef = useRef(null);
  const walkerRefs = useRef([]);
  const legLRefs = useRef([]);
  const legRRefs = useRef([]);
  const armLRefs = useRef([]);
  const armRRefs = useRef([]);
  const talkArmRefs = useRef([]);
  const uProgress = useRef(WALKERS.map((w) => w.offset));
  const bakedWalkers = useMemo(
    () => WALKERS.map((w) => bakeCurveTable(buildExactRoadCurvePath(w.corners, 0.55), 128)),
    []
  );

  useFrame((state, delta) => {
    const prog = animRefs?.current?.ambient ?? 1;
    if (groupRef.current) {
      groupRef.current.visible = prog > 0.02;
      groupRef.current.scale.setScalar(Math.max(0.001, prog));
    }
    if (prog <= 0.02) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    WALKERS.forEach((w, i) => {
      const person = walkerRefs.current[i];
      const baked = bakedWalkers[i];
      if (!person || !baked) return;

      const u = uProgress.current[i];
      sampleBakedTable(baked, u, _sampleOut);
      const speed = w.speed * (_sampleOut.isCorner ? 0.72 : 1.0);

      const nextU = (u + (speed * dt) / baked.length) % 1;
      uProgress.current[i] = nextU;
      sampleBakedTable(baked, nextU, _sampleOut);

      const swing = Math.sin(t * 7.5 + i * 1.4) * 0.55;
      person.position.set(_sampleOut.x, 0.13 + Math.abs(Math.sin(t * 7.5 + i * 1.4)) * 0.025, _sampleOut.z);
      person.rotation.y = _sampleOut.yaw;

      if (legLRefs.current[i]) legLRefs.current[i].rotation.x = swing;
      if (legRRefs.current[i]) legRRefs.current[i].rotation.x = -swing;
      if (armLRefs.current[i]) armLRefs.current[i].rotation.x = -swing * 0.75;
      if (armRRefs.current[i]) armRRefs.current[i].rotation.x = swing * 0.75;
    });

    TALKING_AND_VIEWING_PEOPLE.forEach((p, i) => {
      const arm = talkArmRefs.current[i];
      if (arm && p.gesture) {
        arm.rotation.x = -0.35 + Math.sin(t * 3.2 + i * 1.9) * 0.25;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {WALKERS.map((w, idx) => (
        <group
          key={`w-${idx}`}
          ref={(el) => {
            walkerRefs.current[idx] = el;
          }}
        >
          <ArticulatedPerson
            shirt={w.shirt}
            pants={w.pants}
            legLRef={(el) => (legLRefs.current[idx] = el)}
            legRRef={(el) => (legRRefs.current[idx] = el)}
            armLRef={(el) => (armLRefs.current[idx] = el)}
            armRRef={(el) => (armRRefs.current[idx] = el)}
          />
        </group>
      ))}

      {SITTING_PEOPLE.map((p, idx) => (
        <group key={`s-${idx}`} position={p.pos} rotation={[0, p.rot, 0]}>
          <ArticulatedPerson shirt={p.shirt} sitting />
        </group>
      ))}

      {TALKING_AND_VIEWING_PEOPLE.map((p, idx) => (
        <group key={`st-${idx}`} position={p.pos} rotation={[0, p.rot, 0]}>
          <ArticulatedPerson
            shirt={p.shirt}
            armRRef={(el) => (talkArmRefs.current[idx] = el)}
          />
        </group>
      ))}
    </group>
  );
}

function CruisingBlimp({ animRefs }) {
  const groupRef = useRef(null);

  const badgeTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 256, 72);
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 56, 28);
    ctx.fill();

    ctx.strokeStyle = '#f7faf8';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HEY HEY HEY', 128, 37);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const prog = animRefs?.current?.ambient ?? 1;
    g.visible = prog > 0.02;
    g.scale.setScalar(Math.max(0.001, prog));
    if (prog <= 0.02) return;

    const t = state.clock.elapsedTime * 0.12;
    const rx = 25;
    const rz = 19;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * rz;
    const dx = -Math.sin(t) * rx;
    const dz = Math.cos(t) * rz;

    g.position.set(x, 19.5 + Math.sin(t * 3) * 0.45, z);
    g.rotation.y = Math.atan2(dx, dz);
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow scale={[0.9, 0.9, 2.2]}>
        <sphereGeometry args={[1.15, 16, 12]} />
        <meshStandardMaterial color="#f7faf8" roughness={0.5} flatShading />
      </mesh>
      <mesh castShadow position={[0, 0, 1.35]} scale={[0.72, 0.72, 0.9]}>
        <sphereGeometry args={[1.0, 14, 10]} />
        <meshStandardMaterial color="#ff5a3c" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.55, 14]} />
        <meshStandardMaterial color="#ff5a3c" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.75, -1.95]}>
        <boxGeometry args={[0.1, 0.95, 0.95]} />
        <meshStandardMaterial color="#ff5a3c" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, -1.95]}>
        <boxGeometry args={[1.7, 0.1, 0.85]} />
        <meshStandardMaterial color="#ff5a3c" roughness={0.55} />
      </mesh>
      <mesh position={[0, -1.05, 0.1]}>
        <boxGeometry args={[0.55, 0.42, 1.4]} />
        <meshStandardMaterial color="#0d261c" roughness={0.6} />
      </mesh>
      <sprite position={[0, 2.0, 0]} scale={[4.2, 1.18, 1]}>
        <spriteMaterial map={badgeTexture} transparent depthTest={false} />
      </sprite>
    </group>
  );
}

export function WindTurbine({ position = [21, 0, -21], animRefs }) {
  const groupRef = useRef(null);
  const rotorRef = useRef(null);

  useFrame((_, delta) => {
    const prog = animRefs?.current?.landscaping ?? 1;
    if (groupRef.current) {
      groupRef.current.scale.set(1, Math.max(0.001, prog), 1);
    }
    if (rotorRef.current) {
      rotorRef.current.rotation.z -= Math.min(delta, 0.05) * 1.4;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, -Math.PI / 4, 0]}>
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.9, 1.1, 0.3, 12]} />
        <meshStandardMaterial color={PALETTE.stoneLight} roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.2, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.32, 8.0, 10]} />
        <meshStandardMaterial color={PALETTE.roofLit} roughness={0.45} />
      </mesh>
      <mesh position={[0, 8.2, 0.2]} castShadow>
        <boxGeometry args={[0.55, 0.55, 1.25]} />
        <meshStandardMaterial color={PALETTE.wallLitSW} roughness={0.45} />
      </mesh>
      <group ref={rotorRef} position={[0, 8.2, 0.9]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.24, 0.5, 10]} />
          <meshStandardMaterial color={PALETTE.roofLit} roughness={0.4} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
          <group key={i} rotation={[0, 0, angle]}>
            <mesh position={[0, 1.55, 0]} castShadow>
              <boxGeometry args={[0.16, 2.9, 0.05]} />
              <meshStandardMaterial color={PALETTE.roofLit} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function AmbientMotion({
  turbinePosition = [21, 0, -21],
  animRefs,
  onTrafficEvent,
}) {
  return (
    <group>
      <CruisingBlimp animRefs={animRefs} />
      <MovingCars animRefs={animRefs} onTrafficEvent={onTrafficEvent} />
      <CoastalBoats animRefs={animRefs} />
      <MiniaturePeople animRefs={animRefs} />
      <WindTurbine position={turbinePosition} animRefs={animRefs} />
    </group>
  );
}
