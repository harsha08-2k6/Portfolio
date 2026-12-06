import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE, getPinHeight } from './palette';
import { DedicatedCharacter } from './DedicatedCharacter';

export function BuildingWrapper({
  location,
  isSelected = false,
  onSelect,
  onHover,
  pinHeight,
  footprintRadius = 2.6,
  constructionProgress = 1,
  interactionsEnabled = true,
  isLabelVisible = false,
  children,
}) {
  const [hovered, setHovered] = useState(false);

  const scaleGroupRef = useRef(null);
  const ringMatRef = useRef(null);

  const accentColor = location?.accentColor || PALETTE.accentCyan;
  const resolvedPinHeight = pinHeight ?? getPinHeight(location?.archetype);

  const posX = Array.isArray(location?.position) ? location.position[0] : 0;
  const posZ = Array.isArray(location?.position)
    ? location.position.length === 3
      ? location.position[2]
      : location.position[1]
    : 0;
  const rotY = location?.rotation ?? 0;

  // Reset hover & cursor if interactions are disabled or component unmounts
  useEffect(() => {
    if (!interactionsEnabled && hovered) {
      setHovered(false);
      document.body.style.cursor = 'auto';
    }
  }, [interactionsEnabled, hovered]);

  useEffect(() => {
    return () => {
      if (hovered) {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered]);

  useFrame((_, delta) => {
    const active = interactionsEnabled && (hovered || isSelected);

    // Smooth micro-scale on hover/select
    if (scaleGroupRef.current) {
      const targetScale = active ? 1.025 : 1.0;
      const nextScale = THREE.MathUtils.lerp(
        scaleGroupRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 10)
      );
      scaleGroupRef.current.scale.set(nextScale, nextScale, nextScale);
    }

    // Subtle accent perimeter illumination
    if (ringMatRef.current) {
      const targetOpacity = !interactionsEnabled ? 0 : isSelected ? 0.85 : hovered ? 0.65 : 0.0;
      ringMatRef.current.opacity = THREE.MathUtils.lerp(
        ringMatRef.current.opacity,
        targetOpacity,
        Math.min(1, delta * 10)
      );
    }
  });

  const handleHoverStart = useCallback(() => {
    if (!interactionsEnabled) return;
    setHovered(true);
    document.body.style.cursor = 'pointer';
    onHover?.(location);
  }, [interactionsEnabled, location, onHover]);

  const handleHoverEnd = useCallback(() => {
    if (!interactionsEnabled) return;
    setHovered(false);
    document.body.style.cursor = 'auto';
    onHover?.(null);
  }, [interactionsEnabled, onHover]);

  const handleSelect = useCallback(() => {
    if (!interactionsEnabled) return;
    onSelect?.(location);
  }, [interactionsEnabled, location, onSelect]);

  const enhancedChildren = React.isValidElement(children)
    ? React.cloneElement(children, {
        isHovered: interactionsEnabled && hovered,
        isSelected: interactionsEnabled && isSelected,
        accentColor,
        constructionProgress,
      })
    : children;

  return (
    <group position={[posX, 0, posZ]}>
      {/* Rotated building footprint & geometry + entrance-anchored character */}
      <group rotation={[0, rotY, 0]}>
        {/* Ground accent illumination ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
          <ringGeometry args={[footprintRadius * 0.88, footprintRadius, 32]} />
          <meshBasicMaterial
            ref={ringMatRef}
            color={accentColor}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Interactive building geometry */}
        <group
          ref={scaleGroupRef}
          onPointerOver={(e) => {
            if (!interactionsEnabled) return;
            e.stopPropagation();
            handleHoverStart();
          }}
          onPointerOut={(e) => {
            if (!interactionsEnabled) return;
            e.stopPropagation();
            handleHoverEnd();
          }}
          onClick={(e) => {
            if (!interactionsEnabled) return;
            e.stopPropagation();
            handleSelect();
          }}
        >
          {enhancedChildren}
        </group>

        {/* Dedicated miniature character anchored to building's local entrance */}
        {location?.character && (
          <DedicatedCharacter
            character={location.character}
            accentColor={accentColor}
            isHovered={hovered}
            isSelected={isSelected}
            isLabelVisible={isLabelVisible}
            interactionsEnabled={interactionsEnabled}
            constructionProgress={constructionProgress}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onSelect={handleSelect}
          />
        )}
      </group>

      {/* Dark-green #0d261c hover tooltip card (no persistent floating pins or speech bubbles) */}
      {interactionsEnabled && hovered && location && (
        <Html
          position={[0, resolvedPinHeight + 0.6, 0]}
          center
          distanceFactor={26}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="relative flex flex-col items-center select-none">
            <div
              style={{
                backgroundColor: PALETTE.hudBg,
                border: `1px solid ${accentColor}`,
                boxShadow: `0 10px 28px rgba(3, 18, 12, 0.75), 0 0 12px ${accentColor}33`,
              }}
              className="w-60 rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="flex items-center gap-2">
                <span
                  style={{
                    backgroundColor: `${accentColor}22`,
                    border: `1px solid ${accentColor}66`,
                  }}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-xs shrink-0"
                >
                  {location.icon || '◆'}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#eef6f2] truncate">
                    {location.title}
                  </div>
                  {location.domain && (
                    <div className="text-[10px] text-[#8fc7b0] truncate">
                      {location.domain}
                    </div>
                  )}
                </div>
              </div>
              {location.description && (
                <p className="mt-1.5 text-[11px] leading-snug text-[#cfe3da] line-clamp-2">
                  {location.description}
                </p>
              )}
            </div>
            {/* Downward pointer triangle */}
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '7px solid transparent',
                borderRight: '7px solid transparent',
                borderTop: `7px solid ${accentColor}`,
              }}
            />
            <div
              style={{
                width: 0,
                height: 0,
                marginTop: '-8px',
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: `6px solid ${PALETTE.hudBg}`,
              }}
            />
          </div>
        </Html>
      )}
    </group>
  );
}

export default BuildingWrapper;
