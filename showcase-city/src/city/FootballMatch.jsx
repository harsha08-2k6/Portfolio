import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SHARED_GEOMETRIES } from './buildings/sharedAssets';

const KIT_COLORS = {
  red: '#e63946',
  redGk: '#f59e0b',
  blue: '#3b82f6',
  blueGk: '#10b981',
};

const PITCH_HALF_X = 3.05;
const PITCH_HALF_Z = 2.15;

// 12 players: 2 goalkeepers + 5v5 outfield
const INITIAL_PLAYERS = [
  // Red team (attacks +X)
  { id: 'r-gk', team: 'red', role: 'gk', home: [-2.88, 0] },
  { id: 'r-d1', team: 'red', role: 'out', home: [-1.85, -0.95] },
  { id: 'r-d2', team: 'red', role: 'out', home: [-1.85, 0.95] },
  { id: 'r-m1', team: 'red', role: 'out', home: [-0.75, -1.15] },
  { id: 'r-m2', team: 'red', role: 'out', home: [-0.65, 0.95] },
  { id: 'r-st', team: 'red', role: 'out', home: [0.45, 0.05] },
  // Blue team (attacks -X)
  { id: 'b-gk', team: 'blue', role: 'gk', home: [2.88, 0] },
  { id: 'b-d1', team: 'blue', role: 'out', home: [1.85, -0.95] },
  { id: 'b-d2', team: 'blue', role: 'out', home: [1.85, 0.95] },
  { id: 'b-m1', team: 'blue', role: 'out', home: [0.75, -0.95] },
  { id: 'b-m2', team: 'blue', role: 'out', home: [0.65, 1.15] },
  { id: 'b-st', team: 'blue', role: 'out', home: [-0.45, -0.05] },
];

/**
 * Autonomous 12-player (2 GK + 5v5) miniature football match.
 * Runs in a single useFrame with zero per-frame allocations.
 */
export function FootballMatch({
  position = [-6, 0.2, 18],
  rotation = 0,
  active = true,
  onBallKick,
}) {
  const playerRefs = useRef([]);
  const leftLegRefs = useRef([]);
  const rightLegRefs = useRef([]);
  const leftArmRefs = useRef([]);
  const rightArmRefs = useRef([]);
  const ballRef = useRef(null);

  const materials = useMemo(
    () => ({
      red: new THREE.MeshStandardMaterial({ color: KIT_COLORS.red, roughness: 0.75, flatShading: true }),
      redGk: new THREE.MeshStandardMaterial({ color: KIT_COLORS.redGk, roughness: 0.75, flatShading: true }),
      blue: new THREE.MeshStandardMaterial({ color: KIT_COLORS.blue, roughness: 0.75, flatShading: true }),
      blueGk: new THREE.MeshStandardMaterial({ color: KIT_COLORS.blueGk, roughness: 0.75, flatShading: true }),
      shorts: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8, flatShading: true }),
      skin: new THREE.MeshStandardMaterial({ color: '#f1c29b', roughness: 0.75, flatShading: true }),
      hairDark: new THREE.MeshStandardMaterial({ color: '#1e1b18', roughness: 0.85, flatShading: true }),
      ball: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, flatShading: true }),
    }),
    []
  );

  // Mutable simulation state (zero GC allocations per frame)
  const simRef = useRef({
    ball: { x: 0, y: 0.08, z: 0, vx: 1.6, vy: 0, vz: 0.55 },
    kickCooldown: 0,
    goalResetTimer: 0,
    players: INITIAL_PLAYERS.map((p, idx) => ({
      x: p.home[0],
      z: p.home[1],
      facing: p.team === 'red' ? Math.PI / 2 : -Math.PI / 2,
      stride: idx * 0.7,
    })),
  });

  useFrame((_, rawDelta) => {
    if (!active) return;
    const dt = Math.min(rawDelta, 0.05);
    const sim = simRef.current;
    const ball = sim.ball;

    if (sim.kickCooldown > 0) sim.kickCooldown -= dt;

    // Goal celebration reset pause
    if (sim.goalResetTimer > 0) {
      sim.goalResetTimer -= dt;
      if (sim.goalResetTimer <= 0) {
        ball.x = 0;
        ball.z = 0;
        ball.y = 0.08;
        ball.vx = (Math.random() > 0.5 ? 1 : -1) * 1.4;
        ball.vz = (Math.random() - 0.5) * 1.2;
        ball.vy = 0;
      }
    } else {
      // Ball physics
      ball.x += ball.vx * dt;
      ball.z += ball.vz * dt;
      ball.vy -= 9.5 * dt;
      ball.y += ball.vy * dt;
      if (ball.y < 0.08) {
        ball.y = 0.08;
        ball.vy = Math.abs(ball.vy) > 0.6 ? -ball.vy * 0.4 : 0;
      }
      const friction = Math.pow(0.32, dt);
      ball.vx *= friction;
      ball.vz *= friction;

      // Touchline bounce
      if (ball.z > PITCH_HALF_Z) {
        ball.z = PITCH_HALF_Z;
        ball.vz = -Math.abs(ball.vz) * 0.8;
      } else if (ball.z < -PITCH_HALF_Z) {
        ball.z = -PITCH_HALF_Z;
        ball.vz = Math.abs(ball.vz) * 0.8;
      }

      // Goal detection vs endline bounce
      if (Math.abs(ball.x) > PITCH_HALF_X) {
        if (Math.abs(ball.z) < 0.56) {
          // Goal scored!
          sim.goalResetTimer = 1.1;
          ball.vx *= 0.2;
          ball.vz *= 0.2;
        } else {
          ball.x = Math.sign(ball.x) * PITCH_HALF_X;
          ball.vx = -ball.vx * 0.78;
        }
      }
    }

    if (ballRef.current) {
      ballRef.current.position.set(ball.x, ball.y, ball.z);
      ballRef.current.rotation.x += ball.vz * dt * 6;
      ballRef.current.rotation.z -= ball.vx * dt * 6;
    }

    // Find closest outfield player on each team to chase the ball
    let closestRed = -1;
    let closestRedDist = Infinity;
    let closestBlue = -1;
    let closestBlueDist = Infinity;

    for (let i = 0; i < INITIAL_PLAYERS.length; i += 1) {
      const meta = INITIAL_PLAYERS[i];
      if (meta.role === 'gk') continue;
      const p = sim.players[i];
      const dx = ball.x - p.x;
      const dz = ball.z - p.z;
      const d = dx * dx + dz * dz;
      if (meta.team === 'red' && d < closestRedDist) {
        closestRedDist = d;
        closestRed = i;
      } else if (meta.team === 'blue' && d < closestBlueDist) {
        closestBlueDist = d;
        closestBlue = i;
      }
    }

    // Update all 12 players
    for (let i = 0; i < INITIAL_PLAYERS.length; i += 1) {
      const meta = INITIAL_PLAYERS[i];
      const p = sim.players[i];
      let targetX = meta.home[0] + ball.x * 0.26;
      let targetZ = meta.home[1] + ball.z * 0.18;
      let maxSpeed = 1.45;

      if (meta.role === 'gk') {
        targetX = meta.home[0];
        targetZ = THREE.MathUtils.clamp(ball.z * 0.55, -0.52, 0.52);
        maxSpeed = 1.85;
      } else if (i === closestRed || i === closestBlue) {
        targetX = ball.x;
        targetZ = ball.z;
        maxSpeed = 2.15;
      }

      targetX = THREE.MathUtils.clamp(targetX, -PITCH_HALF_X + 0.1, PITCH_HALF_X - 0.1);
      targetZ = THREE.MathUtils.clamp(targetZ, -PITCH_HALF_Z + 0.1, PITCH_HALF_Z - 0.1);

      const dx = targetX - p.x;
      const dz = targetZ - p.z;
      const dist = Math.hypot(dx, dz);
      let speed = 0;

      if (dist > 0.04) {
        speed = Math.min(maxSpeed, dist * 4.5);
        p.x += (dx / dist) * speed * dt;
        p.z += (dz / dist) * speed * dt;
        const desiredFacing = Math.atan2(dx, dz);
        let diff = desiredFacing - p.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.facing += diff * Math.min(1, dt * 9);
      }

      // Check kick
      const ballDist = Math.hypot(ball.x - p.x, ball.z - p.z);
      if (ballDist < 0.24 && sim.kickCooldown <= 0 && sim.goalResetTimer <= 0) {
        const attackDir = meta.team === 'red' ? 1 : -1;
        const aimZ = (Math.random() - 0.5) * 1.1;
        const kickPower = meta.role === 'gk' ? 3.4 : 2.6 + Math.random() * 1.3;
        const dirX = attackDir * 2.8 - ball.x * 0.15;
        const dirZ = aimZ - ball.z * 0.35;
        const norm = Math.hypot(dirX, dirZ) || 1;
        ball.vx = (dirX / norm) * kickPower;
        ball.vz = (dirZ / norm) * kickPower;
        ball.vy = 1.1 + Math.random() * 0.9;
        sim.kickCooldown = 0.32;
        onBallKick?.();
      }

      // Apply transform & limb stride animation
      const group = playerRefs.current[i];
      if (group) {
        const isMoving = speed > 0.15;
        if (isMoving) {
          p.stride += dt * (4.5 + speed * 3.5);
        }
        const bob = isMoving ? Math.abs(Math.sin(p.stride)) * 0.028 : 0;
        group.position.set(p.x, bob, p.z);
        group.rotation.y = p.facing;

        const swing = isMoving ? Math.sin(p.stride) * 0.65 : 0;
        if (leftLegRefs.current[i]) leftLegRefs.current[i].rotation.x = swing;
        if (rightLegRefs.current[i]) rightLegRefs.current[i].rotation.x = -swing;
        if (leftArmRefs.current[i]) leftArmRefs.current[i].rotation.x = -swing * 0.7;
        if (rightArmRefs.current[i]) rightArmRefs.current[i].rotation.x = swing * 0.7;
      }
    }
  });

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Football */}
      <mesh ref={ballRef} position={[0, 0.08, 0]} material={materials.ball} castShadow>
        <icosahedronGeometry args={[0.075, 1]} />
      </mesh>

      {/* 12 Articulated Players */}
      {INITIAL_PLAYERS.map((p, idx) => {
        const kitMat =
          p.team === 'red'
            ? p.role === 'gk'
              ? materials.redGk
              : materials.red
            : p.role === 'gk'
              ? materials.blueGk
              : materials.blue;

        return (
          <group
            key={p.id}
            ref={(el) => {
              playerRefs.current[idx] = el;
            }}
            position={[p.home[0], 0, p.home[1]]}
            scale={0.62}
          >
            {/* Left & Right Legs */}
            <group
              ref={(el) => {
                leftLegRefs.current[idx] = el;
              }}
              position={[-0.07, 0.34, 0]}
            >
              <mesh position={[0, -0.17, 0]} scale={[0.09, 0.34, 0.1]} geometry={SHARED_GEOMETRIES.box} material={materials.shorts} />
            </group>
            <group
              ref={(el) => {
                rightLegRefs.current[idx] = el;
              }}
              position={[0.07, 0.34, 0]}
            >
              <mesh position={[0, -0.17, 0]} scale={[0.09, 0.34, 0.1]} geometry={SHARED_GEOMETRIES.box} material={materials.shorts} />
            </group>

            {/* Torso */}
            <mesh position={[0, 0.56, 0]} scale={[0.28, 0.38, 0.16]} geometry={SHARED_GEOMETRIES.box} material={kitMat} castShadow />

            {/* Left & Right Arms */}
            <group
              ref={(el) => {
                leftArmRefs.current[idx] = el;
              }}
              position={[-0.2, 0.7, 0]}
            >
              <mesh position={[0, -0.14, 0]} scale={[0.08, 0.28, 0.08]} geometry={SHARED_GEOMETRIES.box} material={kitMat} />
            </group>
            <group
              ref={(el) => {
                rightArmRefs.current[idx] = el;
              }}
              position={[0.2, 0.7, 0]}
            >
              <mesh position={[0, -0.14, 0]} scale={[0.08, 0.28, 0.08]} geometry={SHARED_GEOMETRIES.box} material={kitMat} />
            </group>

            {/* Head & Hair */}
            <mesh position={[0, 0.88, 0]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.13, 8, 8]} />
            </mesh>
            <mesh position={[0, 0.94, -0.02]} material={materials.hairDark}>
              <sphereGeometry args={[0.135, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default FootballMatch;
