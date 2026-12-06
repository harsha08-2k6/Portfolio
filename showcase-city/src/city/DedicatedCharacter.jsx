import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from './palette';
import { SHARED_GEOMETRIES, SHARED_MATERIALS } from './buildings/sharedAssets';

/**
 * DedicatedCharacter
 * Articulated miniature human standing on the sidewalk/plaza edge near a portfolio building.
 * Displays a persistent, non-looping dark forest-green label above its head once revealed,
 * and shares unified hover/click state with its parent BuildingWrapper.
 */
export function DedicatedCharacter({
  character,
  accentColor = PALETTE.accentCyan,
  isHovered = false,
  isSelected = false,
  isLabelVisible = false,
  interactionsEnabled = true,
  constructionProgress = 1,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const ringMatRef = useRef(null);

  const offset = character?.localOffset || character?.offset || [2.4, 2.4];
  const facing = character?.localFacing ?? character?.facing ?? 0;
  const outfitColor = character?.outfitColor || accentColor;
  const hairColor = character?.hairColor || '#1e1b18';
  const label = character?.label || '';

  const isConstructed = constructionProgress >= 0.96;
  const active = interactionsEnabled && (isHovered || isSelected);

  // Subtle appear scale at the end of construction (0.88..1.0)
  const appearT =
    constructionProgress >= 1
      ? 1
      : constructionProgress <= 0.88
        ? 0
        : (constructionProgress - 0.88) / 0.12;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const phase = (offset[0] * 0.7 + offset[1] * 1.1) % (Math.PI * 2);

    // Subtle idle animation once constructed
    if (bodyRef.current) {
      if (isConstructed) {
        bodyRef.current.position.y = Math.sin(t * 2.1 + phase) * 0.014;
        bodyRef.current.rotation.z = Math.sin(t * 1.1 + phase) * 0.025;
      }
      const targetScale = active ? 1.08 : 1.0;
      const nextS = THREE.MathUtils.lerp(
        bodyRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 10)
      );
      bodyRef.current.scale.set(nextS, nextS, nextS);
    }

    if (headRef.current && isConstructed) {
      headRef.current.rotation.y = Math.sin(t * 0.85 + phase) * 0.18;
      headRef.current.rotation.x = Math.sin(t * 1.6 + phase) * 0.04;
    }

    if (leftArmRef.current && isConstructed) {
      leftArmRef.current.rotation.x = Math.sin(t * 1.4 + phase) * 0.08;
    }

    if (rightArmRef.current && isConstructed) {
      rightArmRef.current.rotation.x = active
        ? -0.45 + Math.sin(t * 4.0) * 0.12
        : -Math.sin(t * 1.4 + phase) * 0.08;
    }

    if (ringMatRef.current) {
      const targetOpacity = active ? 0.85 : 0.0;
      ringMatRef.current.opacity = THREE.MathUtils.lerp(
        ringMatRef.current.opacity,
        targetOpacity,
        Math.min(1, delta * 10)
      );
    }
  });

  if (appearT <= 0.01) return null;

  return (
    <group
      position={[offset[0], 0.14, offset[1]]}
      scale={[1, appearT, 1]}
      onPointerOver={(e) => {
        if (!interactionsEnabled) return;
        e.stopPropagation();
        onHoverStart?.();
      }}
      onPointerOut={(e) => {
        if (!interactionsEnabled) return;
        e.stopPropagation();
        onHoverEnd?.();
      }}
      onClick={(e) => {
        if (!interactionsEnabled) return;
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Subtle highlight ring under character */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} geometry={SHARED_GEOMETRIES.ringFoot}>
        <meshBasicMaterial
          ref={ringMatRef}
          color={accentColor}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Articulated miniature human */}
      <group ref={bodyRef} rotation={[0, facing, 0]}>
        {/* Left & Right Legs */}
        <mesh position={[-0.08, 0.22, 0]} scale={[0.1, 0.44, 0.11]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.pantsDark} />
        <mesh position={[0.08, 0.22, 0]} scale={[0.1, 0.44, 0.11]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.pantsDark} />

        {/* Pelvis */}
        <mesh position={[0, 0.46, 0]} scale={[0.28, 0.12, 0.16]} geometry={SHARED_GEOMETRIES.box} material={SHARED_MATERIALS.pantsDark} />

        {/* Torso */}
        <mesh position={[0, 0.7, 0]} scale={[0.32, 0.38, 0.18]} geometry={SHARED_GEOMETRIES.box} castShadow>
          <meshStandardMaterial color={outfitColor} roughness={0.75} flatShading />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.22, 0.84, 0]}>
          <mesh position={[0, -0.15, 0]} scale={[0.09, 0.32, 0.1]} geometry={SHARED_GEOMETRIES.box}>
            <meshStandardMaterial color={outfitColor} roughness={0.75} flatShading />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.22, 0.84, 0]}>
          <mesh position={[0, -0.15, 0]} scale={[0.09, 0.32, 0.1]} geometry={SHARED_GEOMETRIES.box}>
            <meshStandardMaterial color={outfitColor} roughness={0.75} flatShading />
          </mesh>
        </group>

        {/* Head & Hair */}
        <group ref={headRef} position={[0, 1.04, 0]}>
          <mesh geometry={SHARED_GEOMETRIES.sphereHead} material={SHARED_MATERIALS.skin} />
          <mesh position={[0, 0.06, -0.02]} geometry={SHARED_GEOMETRIES.sphereHair}>
            <meshStandardMaterial color={hairColor} roughness={0.85} flatShading />
          </mesh>
        </group>
      </group>

      {/* Persistent, non-looping white pill-shaped name tag above character's head */}
      {label && (
        <Html
          position={[0, 1.55, 0]}
          center
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              if (!interactionsEnabled) return;
              e.stopPropagation();
              onSelect?.();
            }}
            onMouseEnter={() => {
              if (!interactionsEnabled) return;
              onHoverStart?.();
            }}
            onMouseLeave={() => {
              if (!interactionsEnabled) return;
              onHoverEnd?.();
            }}
            style={{
              backgroundColor: '#f8faf9',
              color: '#0b291e',
              border: active
                ? `1.5px solid ${accentColor}`
                : '1px solid rgba(11, 41, 30, 0.14)',
              boxShadow: active
                ? `0 6px 18px rgba(3, 18, 12, 0.35), 0 0 10px ${accentColor}44`
                : '0 4px 14px rgba(3, 18, 12, 0.25)',
              opacity: isLabelVisible ? 1 : 0,
              transform: isLabelVisible
                ? `translateY(0px) scale(${active ? 1.04 : 1})`
                : 'translateY(8px) scale(0.92)',
              transition:
                'opacity 450ms ease-out, transform 450ms ease-out, border-color 180ms ease, box-shadow 180ms ease',
              pointerEvents: isLabelVisible && interactionsEnabled ? 'auto' : 'none',
            }}
            className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-tight whitespace-nowrap cursor-pointer select-none"
          >
            {label}
          </button>
        </Html>
      )}
    </group>
  );
}

export default DedicatedCharacter;
