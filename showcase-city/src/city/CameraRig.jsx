import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0);
// Elevated isometric 3/4 view (~32 deg pitch, ~45 deg yaw)
const OVERVIEW_OFFSET = new THREE.Vector3(38, 32, 38);
const INTRO_START_OFFSET = new THREE.Vector3(54, 46, 54);
const FOCUS_OFFSET = new THREE.Vector3(17, 14.5, 17);
const DISTRICT_OFFSET = new THREE.Vector3(26, 22, 26);

const MIN_DISTANCE = 15;
const MAX_DISTANCE = 82;
const PAN_LIMIT = 34;

// Reusable scratch vector to avoid per-frame allocations in useFrame
const _idleOffset = new THREE.Vector3();

const CameraRig = forwardRef(function CameraRig(
  {
    selectedLocation = null,
    activeDistrict = null,
    cameraCommand = null,
    cityPhase = 'exploring',
    autoTour = false,
    onUserInteract,
  },
  ref
) {
  const isWelcome = cityPhase === 'welcome';
  const isConstructing = cityPhase === 'entering' || cityPhase === 'constructing';
  const isInteractive = cityPhase === 'revealing' || cityPhase === 'exploring';
  const controlsRef = useRef(null);
  const { camera } = useThree();

  const desiredTarget = useRef(OVERVIEW_TARGET.clone());
  const desiredPos = useRef(OVERVIEW_OFFSET.clone());
  const isAnimating = useRef(true);
  const isUserDragging = useRef(false);
  const lastInteractTime = useRef(0);
  const hasStartedIntro = useRef(false);
  const idlePhase = useRef(0);

  const clampTarget = (vec) => {
    vec.x = THREE.MathUtils.clamp(vec.x, -PAN_LIMIT, PAN_LIMIT);
    vec.z = THREE.MathUtils.clamp(vec.z, -PAN_LIMIT, PAN_LIMIT);
    vec.y = THREE.MathUtils.clamp(vec.y, 0, 10);
    return vec;
  };

  const triggerZoom = (factor) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, MIN_DISTANCE, MAX_DISTANCE);
    offset.normalize().multiplyScalar(nextDist);
    desiredTarget.current.copy(controls.target);
    desiredPos.current.copy(controls.target).add(offset);
    isAnimating.current = true;
    lastInteractTime.current = performance.now();
  };

  const triggerReset = () => {
    desiredTarget.current.copy(OVERVIEW_TARGET);
    desiredPos.current.copy(OVERVIEW_OFFSET);
    isAnimating.current = true;
    lastInteractTime.current = performance.now();
  };

  useImperativeHandle(ref, () => ({
    zoomIn: () => triggerZoom(0.78),
    zoomOut: () => triggerZoom(1.28),
    reset: () => triggerReset(),
  }));

  // Respond to prop-based camera commands ({ type: 'zoomIn' | 'zoomOut' | 'reset', nonce })
  useEffect(() => {
    if (!cameraCommand) return;
    if (cameraCommand.type === 'zoomIn') triggerZoom(0.78);
    else if (cameraCommand.type === 'zoomOut') triggerZoom(1.28);
    else if (cameraCommand.type === 'reset') triggerReset();
  }, [cameraCommand]);

  // Initial camera placement & phase transitions
  useEffect(() => {
    if (!hasStartedIntro.current) {
      hasStartedIntro.current = true;
      camera.position.copy(isWelcome || isConstructing ? INTRO_START_OFFSET : OVERVIEW_OFFSET);
      if (controlsRef.current) {
        controlsRef.current.target.copy(OVERVIEW_TARGET);
        controlsRef.current.update();
      }
    }
    if (isWelcome) {
      desiredTarget.current.copy(OVERVIEW_TARGET);
      desiredPos.current.copy(INTRO_START_OFFSET);
      isAnimating.current = true;
    } else if (isConstructing) {
      desiredTarget.current.copy(OVERVIEW_TARGET);
      desiredPos.current.copy(OVERVIEW_OFFSET);
      isAnimating.current = true;
    } else if (!selectedLocation && !activeDistrict) {
      desiredTarget.current.copy(OVERVIEW_TARGET);
      desiredPos.current.copy(OVERVIEW_OFFSET);
      isAnimating.current = true;
    }
  }, [isWelcome, isConstructing, camera]);

  // Focus on selectedLocation or activeDistrict
  useEffect(() => {
    if (selectedLocation?.position) {
      const [x, z] = selectedLocation.position;
      desiredTarget.current.set(x, 1.5, z);
      desiredPos.current.set(
        x + FOCUS_OFFSET.x,
        FOCUS_OFFSET.y + 1.5,
        z + FOCUS_OFFSET.z
      );
      isAnimating.current = true;
      return;
    }

    if (activeDistrict?.center) {
      const [x, z] = activeDistrict.center;
      desiredTarget.current.set(x, 0.5, z);
      desiredPos.current.set(
        x + DISTRICT_OFFSET.x,
        DISTRICT_OFFSET.y,
        z + DISTRICT_OFFSET.z
      );
      isAnimating.current = true;
      return;
    }

    desiredTarget.current.copy(OVERVIEW_TARGET);
    desiredPos.current.copy(OVERVIEW_OFFSET);
    isAnimating.current = true;
  }, [selectedLocation, activeDistrict]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);

    if (isAnimating.current && !isUserDragging.current) {
      const alpha = 1 - Math.exp(-4.2 * dt);
      camera.position.lerp(desiredPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.08 &&
        controls.target.distanceTo(desiredTarget.current) < 0.08
      ) {
        camera.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        isAnimating.current = false;
      }
    } else if (
      !isUserDragging.current &&
      !selectedLocation &&
      isInteractive &&
      (autoTour || performance.now() - lastInteractTime.current > 3500)
    ) {
      // Gentle orbital tour or subtle idle sway when not interacting (zero allocations)
      idlePhase.current += dt * (autoTour ? 0.35 : 0.18);
      _idleOffset.copy(camera.position).sub(controls.target);
      const radius = Math.hypot(_idleOffset.x, _idleOffset.z);
      const baseAngle = Math.atan2(_idleOffset.x, _idleOffset.z);
      const sway = autoTour ? dt * 0.16 : Math.sin(idlePhase.current) * 0.00045;
      const nextAngle = baseAngle + sway;
      _idleOffset.x = Math.sin(nextAngle) * radius;
      _idleOffset.z = Math.cos(nextAngle) * radius;
      camera.position.copy(controls.target).add(_idleOffset);
    }

    clampTarget(controls.target);
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={isInteractive}
      enableDamping
      dampingFactor={0.07}
      enablePan
      screenSpacePanning={false}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.39}
      rotateSpeed={0.65}
      zoomSpeed={0.85}
      panSpeed={0.85}
      onStart={() => {
        isUserDragging.current = true;
        isAnimating.current = false;
        lastInteractTime.current = performance.now();
        onUserInteract?.();
      }}
      onEnd={() => {
        isUserDragging.current = false;
        lastInteractTime.current = performance.now();
      }}
    />
  );
});

export default CameraRig;
