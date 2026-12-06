import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CITY_LOCATIONS, DECORATIVE_BUILDINGS, ATTRACTIONS_LAYOUT } from '../data/portfolioData';
import { BuildingWrapper } from './BuildingWrapper';
import { BuildingMesh, DecorativeBuilding, SportsCourt } from './buildings';
import {
  AmusementPark,
  WaterfrontDining,
  ShoppingStreet,
  BotanicalGreenhouse,
  ObservationTower,
} from './attractions';
import { updateBuildingNightLighting } from './buildings/sharedAssets';
import CityEnvironment from './CityEnvironment';
import AmbientMotion from './AmbientMotion';
import CameraRig from './CameraRig';
import FootballMatch from './FootballMatch';
import BeachFurnitureAndActivities from './CoastlineBeaches';

const CONSTRUCTION_DURATION = 10.2;

const DAY_SKY = new THREE.Color('#0e3b47');
const NIGHT_SKY = new THREE.Color('#050e1c');
const DAY_SUN = new THREE.Color('#fff8e7');
const NIGHT_MOON = new THREE.Color('#8eb5ff');
const DAY_HEMI_SKY = new THREE.Color('#e8f6ff');
const NIGHT_HEMI_SKY = new THREE.Color('#2b4a78');
const DAY_HEMI_GND = new THREE.Color('#236641');
const NIGHT_HEMI_GND = new THREE.Color('#0c1e1a');

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function checkWebGLSupport() {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WebGLFallback({ locations, selectedLocation, onSelectLocation }) {
  return (
    <div className="h-full w-full overflow-y-auto bg-[#071d17] px-4 pb-24 pt-20 text-[#f7faf8]">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-2xl border border-[#cfe3da]/20 bg-[#0d261c]/85 p-5 backdrop-blur-md">
          <h2 className="text-lg font-semibold text-[#f7faf8]">
            Interactive City Directory (2D Fallback)
          </h2>
          <p className="mt-1 text-sm text-[#b5cfc3]">
            WebGL 3D rendering is unavailable on this device. Select any landmark below to inspect its details.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => {
            const isSelected = selectedLocation?.id === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation?.(loc)}
                className={`group rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[#00d2ff] bg-[#145239]/70 shadow-lg'
                    : 'border-[#cfe3da]/20 bg-[#0d261c]/80 hover:border-[#cfe3da]/50 hover:bg-[#145239]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: loc.accentColor || '#00d2ff' }}
                  />
                  <span className="rounded-full border border-[#cfe3da]/15 bg-[#041810] px-2 py-0.5 text-[11px] uppercase tracking-wider text-[#b5cfc3]">
                    {loc.type}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-[#f7faf8]">
                  {loc.title}
                </h3>
                {loc.domain && (
                  <p className="mt-0.5 truncate text-xs text-[#8be0c0]">
                    {loc.domain}
                  </p>
                )}
                <p className="mt-2 line-clamp-2 text-xs text-[#cfe3da]/80">
                  {loc.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Starfield({ animRefs }) {
  const pointsRef = useRef(null);
  const matRef = useRef(null);

  const positions = useMemo(() => {
    const count = 260;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 115 + Math.random() * 25;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) + 12;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  useFrame(() => {
    const nm = animRefs?.current?.nightMix ?? 0;
    if (pointsRef.current) {
      pointsRef.current.visible = nm > 0.05;
    }
    if (matRef.current) {
      matRef.current.opacity = Math.max(0, (nm - 0.05) / 0.95) * 0.85;
    }
  });

  return (
    <points ref={pointsRef} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={260}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        color="#dbeafe"
        size={0.85}
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function PerformanceMonitor({ graphicsQuality, isMobile }) {
  const { gl } = useThree();
  const framesRef = useRef(0);
  const lastSampleRef = useRef(performance.now());
  const lowStreakRef = useRef(0);
  const highStreakRef = useRef(0);

  const baseDpr =
    graphicsQuality === 'low'
      ? 1.0
      : graphicsQuality === 'medium'
      ? Math.min(1.25, window.devicePixelRatio || 1)
      : isMobile
      ? Math.min(1.25, window.devicePixelRatio || 1)
      : Math.min(1.5, window.devicePixelRatio || 1);

  const activeDprRef = useRef(baseDpr);

  useEffect(() => {
    activeDprRef.current = baseDpr;
    gl.setPixelRatio(baseDpr);
    lowStreakRef.current = 0;
    highStreakRef.current = 0;
  }, [baseDpr, gl]);

  useFrame(() => {
    framesRef.current += 1;
    const now = performance.now();
    const dtMs = now - lastSampleRef.current;

    if (dtMs >= 1000) {
      const fps = Math.round((framesRef.current * 1000) / dtMs);
      framesRef.current = 0;
      lastSampleRef.current = now;

      // Hysteresis DPR scaling on sustained drops
      if (fps < 32) {
        lowStreakRef.current += 1;
        highStreakRef.current = 0;
        if (lowStreakRef.current >= 2 && activeDprRef.current > 0.85) {
          activeDprRef.current = activeDprRef.current > 1.0 ? 1.0 : 0.85;
          gl.setPixelRatio(activeDprRef.current);
          lowStreakRef.current = 0;
        }
      } else if (fps > 54) {
        highStreakRef.current += 1;
        lowStreakRef.current = 0;
        if (highStreakRef.current >= 4 && activeDprRef.current < baseDpr) {
          activeDprRef.current = baseDpr;
          gl.setPixelRatio(activeDprRef.current);
          highStreakRef.current = 0;
        }
      } else {
        lowStreakRef.current = 0;
        highStreakRef.current = 0;
      }

      if (typeof window !== 'undefined') {
        window.__CITY_PERF__ = {
          fps,
          calls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          quality: graphicsQuality,
          dpr: Number(activeDprRef.current.toFixed(2)),
        };
      }
    }
  });

  return null;
}

function NightTransitionDirector({
  environmentMode,
  animRefs,
  nightMixRef,
  ambientLightRef,
  hemiLightRef,
  keyLightRef,
  fillLightRef,
}) {
  const { scene } = useThree();
  const workColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    updateBuildingNightLighting(animRefs.current.nightMix);
    if (nightMixRef) nightMixRef.current = animRefs.current.nightMix;
  }, [animRefs, nightMixRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = environmentMode === 'night' ? 1 : 0;
    const prev = animRefs.current.nightMix;
    const next = Math.abs(target - prev) < 0.002 ? target : THREE.MathUtils.damp(prev, target, 2.4, dt);

    if (next !== prev) {
      animRefs.current.nightMix = next;
      if (nightMixRef) nightMixRef.current = next;
      updateBuildingNightLighting(next);

      // Sky & Fog
      workColor.copy(DAY_SKY).lerp(NIGHT_SKY, next);
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(workColor);
      }
      if (scene.fog) {
        scene.fog.color.copy(workColor);
      }

      // Boosted Night Mode global illumination (balanced deep-blue night visibility)
      if (ambientLightRef.current) {
        ambientLightRef.current.intensity = THREE.MathUtils.lerp(0.55, 0.34, next);
      }
      if (hemiLightRef.current) {
        hemiLightRef.current.color.copy(DAY_HEMI_SKY).lerp(NIGHT_HEMI_SKY, next);
        hemiLightRef.current.groundColor.copy(DAY_HEMI_GND).lerp(NIGHT_HEMI_GND, next);
        hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.62, 0.42, next);
      }
      if (keyLightRef.current) {
        keyLightRef.current.color.copy(DAY_SUN).lerp(NIGHT_MOON, next);
        keyLightRef.current.intensity = THREE.MathUtils.lerp(1.75, 0.72, next);
      }
      if (fillLightRef.current) {
        fillLightRef.current.intensity = THREE.MathUtils.lerp(0.32, 0.22, next);
      }
    }
  });

  return null;
}

function ConstructionDirector({
  cityPhase,
  replaySignal,
  skipSignal,
  animRefs,
  onBuildingTick,
  onProgressTick,
  onComplete,
}) {
  const isWelcome = cityPhase === 'welcome';
  const isConstructing = cityPhase === 'entering' || cityPhase === 'constructing';

  const elapsedRef = useRef(isWelcome ? 0 : isConstructing ? 0 : CONSTRUCTION_DURATION);
  const lastBuildingEmitRef = useRef(0);
  const lastHudEmitRef = useRef(0);
  const completedRef = useRef(!isConstructing);

  const syncRefs = (t) => {
    if (isWelcome) {
      animRefs.current.ground = 0;
      animRefs.current.landscaping = 0;
      animRefs.current.ambient = 0;
      return;
    }
    animRefs.current.ground = t >= CONSTRUCTION_DURATION ? 1 : clamp01(t / 2.0);
    animRefs.current.landscaping = t >= CONSTRUCTION_DURATION ? 1 : clamp01((t - 6.8) / 1.8);
    animRefs.current.ambient = t >= CONSTRUCTION_DURATION ? 1 : clamp01((t - 9.4) / 0.8);
  };

  useEffect(() => {
    if (isWelcome) {
      elapsedRef.current = 0;
      lastBuildingEmitRef.current = 0;
      lastHudEmitRef.current = 0;
      completedRef.current = true;
      syncRefs(0);
      onBuildingTick(0);
      onProgressTick?.(0);
    } else if (isConstructing) {
      elapsedRef.current = 0;
      lastBuildingEmitRef.current = 0;
      lastHudEmitRef.current = 0;
      completedRef.current = false;
      syncRefs(0);
      onBuildingTick(0);
      onProgressTick?.(0);
    } else {
      elapsedRef.current = CONSTRUCTION_DURATION;
      completedRef.current = true;
      syncRefs(CONSTRUCTION_DURATION);
      onBuildingTick(CONSTRUCTION_DURATION);
      onProgressTick?.(1);
    }
  }, [isWelcome, isConstructing, replaySignal]);

  useEffect(() => {
    if (skipSignal > 0 && isConstructing && !completedRef.current) {
      elapsedRef.current = CONSTRUCTION_DURATION;
      completedRef.current = true;
      syncRefs(CONSTRUCTION_DURATION);
      onBuildingTick(CONSTRUCTION_DURATION);
      onProgressTick?.(1);
      onComplete?.();
    }
  }, [skipSignal, isConstructing]);

  useFrame((_, delta) => {
    if (!isConstructing || completedRef.current) return;
    const next = Math.min(CONSTRUCTION_DURATION, elapsedRef.current + Math.min(delta, 0.05));
    elapsedRef.current = next;
    syncRefs(next);

    const now = performance.now();
    if (
      (next >= 1.9 && next <= 7.8 && now - lastBuildingEmitRef.current >= 45) ||
      next >= CONSTRUCTION_DURATION
    ) {
      lastBuildingEmitRef.current = now;
      onBuildingTick(next);
    }

    if (now - lastHudEmitRef.current >= 80 || next >= CONSTRUCTION_DURATION) {
      lastHudEmitRef.current = now;
      onProgressTick?.(clamp01(next / CONSTRUCTION_DURATION));
    }

    if (next >= CONSTRUCTION_DURATION && !completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  });

  return null;
}

export function PortfolioCityCanvas({
  locations = CITY_LOCATIONS,
  decorativeBuildings = DECORATIVE_BUILDINGS,
  selectedLocation = null,
  activeDistrict = null,
  onSelectLocation,
  onHoverLocation,
  autoTour = false,
  environmentMode = 'day',
  graphicsQuality = 'high',
  cityPhase = 'exploring',
  revealedLabelCount = CITY_LOCATIONS.length,
  visibleLabelIds = null,
  replaySignal = 0,
  skipSignal = 0,
  onConstructionComplete,
  onConstructionProgress,
  onBallKick,
  onTrafficEvent,
  cameraCommand = null,
  cameraRef = null,
}) {
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const ambientLightRef = useRef(null);
  const hemiLightRef = useRef(null);
  const keyLightRef = useRef(null);
  const fillLightRef = useRef(null);
  const nightMixRef = useRef(environmentMode === 'night' ? 1 : 0);

  const isWelcome = cityPhase === 'welcome';
  const isConstructing = cityPhase === 'entering' || cityPhase === 'constructing';
  const interactionsEnabled = cityPhase === 'revealing' || cityPhase === 'exploring';

  const [buildingElapsed, setBuildingElapsed] = useState(
    isWelcome || isConstructing ? 0 : CONSTRUCTION_DURATION
  );

  // Mutable animation refs updated at 60fps in useFrame without triggering React re-renders
  const animRefs = useRef({
    ground: isWelcome || isConstructing ? 0 : 1,
    landscaping: isWelcome || isConstructing ? 0 : 1,
    ambient: isWelcome || isConstructing ? 0 : 1,
    nightMix: environmentMode === 'night' ? 1 : 0,
  });

  useEffect(() => {
    setWebglOk(checkWebGLSupport());
    const updateViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const getBuildingProgress = (delay = 0.5) => {
    if (isWelcome) return 0;
    if (!isConstructing) return 1;
    const start = 2.0 + delay * 1.4;
    return clamp01((buildingElapsed - start) / 1.6);
  };

  const checkLabelVisible = (loc) => {
    if (!interactionsEnabled) return false;
    if (visibleLabelIds) {
      return visibleLabelIds instanceof Set
        ? visibleLabelIds.has(loc.id)
        : Array.isArray(visibleLabelIds) && visibleLabelIds.includes(loc.id);
    }
    return (loc.character?.labelOrder ?? 0) < revealedLabelCount;
  };

  const fallbackUI = (
    <WebGLFallback
      locations={locations}
      selectedLocation={selectedLocation}
      onSelectLocation={onSelectLocation}
    />
  );

  if (!webglOk) {
    return fallbackUI;
  }

  const shadowMapSize =
    graphicsQuality === 'low' || graphicsQuality === 'medium' || isMobile ? 1024 : 1536;
  const maxDpr =
    graphicsQuality === 'low' ? 1 : graphicsQuality === 'medium' || isMobile ? 1.25 : 1.5;

  return (
    <CanvasErrorBoundary fallback={fallbackUI}>
      <Canvas
        shadows={graphicsQuality !== 'low'}
        dpr={[1, maxDpr]}
        camera={{ position: [54, 46, 54], fov: 35, near: 0.5, far: 280 }}
        gl={{ antialias: graphicsQuality !== 'low', powerPreference: 'high-performance' }}
        onPointerMissed={() => {
          if (selectedLocation && interactionsEnabled) {
            onSelectLocation?.(null);
          }
        }}
        className="h-full w-full"
      >
        <color attach="background" args={['#0e3b47']} />
        <fogExp2 attach="fog" args={['#0e3b47', 0.0042]} />

        <ambientLight ref={ambientLightRef} color="#e4f2eb" intensity={0.55} />
        <hemisphereLight ref={hemiLightRef} args={['#e8f6ff', '#236641', 0.62]} />
        <directionalLight
          ref={keyLightRef}
          position={[-38, 52, 14]}
          intensity={1.75}
          color="#fff8e7"
          castShadow={graphicsQuality !== 'low'}
          shadow-mapSize={[shadowMapSize, shadowMapSize]}
          shadow-camera-near={5}
          shadow-camera-far={155}
          shadow-camera-left={-52}
          shadow-camera-right={52}
          shadow-camera-top={52}
          shadow-camera-bottom={-52}
          shadow-bias={-0.0004}
        />
        <directionalLight
          ref={fillLightRef}
          position={[28, 24, 34]}
          intensity={0.32}
          color="#a7f3d0"
        />

        <PerformanceMonitor graphicsQuality={graphicsQuality} isMobile={isMobile} />

        <NightTransitionDirector
          environmentMode={environmentMode}
          animRefs={animRefs}
          nightMixRef={nightMixRef}
          ambientLightRef={ambientLightRef}
          hemiLightRef={hemiLightRef}
          keyLightRef={keyLightRef}
          fillLightRef={fillLightRef}
        />

        <ConstructionDirector
          cityPhase={cityPhase}
          replaySignal={replaySignal}
          skipSignal={skipSignal}
          animRefs={animRefs}
          onBuildingTick={setBuildingElapsed}
          onProgressTick={onConstructionProgress}
          onComplete={onConstructionComplete}
        />

        <Suspense fallback={null}>
          <Starfield animRefs={animRefs} />
          <CityEnvironment animRefs={animRefs} />
          <BeachFurnitureAndActivities
            constructionProgress={getBuildingProgress(1.5)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <SportsCourt
            position={[-6, 0.13, 18]}
            constructionProgress={getBuildingProgress(1.8)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <FootballMatch
            position={[-6, 0.2, 18]}
            active={interactionsEnabled}
            onBallKick={onBallKick}
          />
          <AmbientMotion animRefs={animRefs} onTrafficEvent={onTrafficEvent} />

          {/* City Attractions & New Landmarks */}
          <AmusementPark
            position={ATTRACTIONS_LAYOUT.amusementPark.position}
            rotation={ATTRACTIONS_LAYOUT.amusementPark.rotation ?? 0}
            constructionProgress={getBuildingProgress(ATTRACTIONS_LAYOUT.amusementPark.constructionDelay)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <WaterfrontDining
            items={ATTRACTIONS_LAYOUT.waterfrontCafes}
            constructionProgress={getBuildingProgress(1.6)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <ShoppingStreet
            items={ATTRACTIONS_LAYOUT.shoppingStreet.stores}
            constructionProgress={getBuildingProgress(1.75)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <BotanicalGreenhouse
            position={ATTRACTIONS_LAYOUT.botanicalGreenhouse.position}
            rotation={ATTRACTIONS_LAYOUT.botanicalGreenhouse.rotation ?? 0}
            constructionProgress={getBuildingProgress(ATTRACTIONS_LAYOUT.botanicalGreenhouse.constructionDelay)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />
          <ObservationTower
            position={ATTRACTIONS_LAYOUT.observationTower.position}
            rotation={ATTRACTIONS_LAYOUT.observationTower.rotation ?? 0}
            constructionProgress={getBuildingProgress(ATTRACTIONS_LAYOUT.observationTower.constructionDelay)}
            nightMixRef={nightMixRef}
            isNight={environmentMode === 'night'}
          />

          {decorativeBuildings.map((b) => (
            <DecorativeBuilding
              key={b.id}
              archetype={b.archetype}
              variant={b.variant}
              position={b.position}
              rotation={b.rotation}
              scale={b.scale}
              constructionProgress={getBuildingProgress(b.constructionDelay)}
            />
          ))}

          {locations.map((loc) => {
            const p = getBuildingProgress(loc.constructionDelay);
            return (
              <BuildingWrapper
                key={loc.id}
                location={loc}
                isSelected={selectedLocation?.id === loc.id}
                onSelect={onSelectLocation}
                onHover={onHoverLocation}
                interactionsEnabled={interactionsEnabled}
                isLabelVisible={checkLabelVisible(loc)}
                constructionProgress={p}
              >
                <BuildingMesh
                  archetype={loc.archetype}
                  accentColor={loc.accentColor}
                  isSelected={selectedLocation?.id === loc.id}
                  constructionProgress={p}
                />
              </BuildingWrapper>
            );
          })}

          <CameraRig
            ref={cameraRef}
            selectedLocation={selectedLocation}
            activeDistrict={activeDistrict}
            cameraCommand={cameraCommand}
            cityPhase={cityPhase}
            autoTour={autoTour}
          />
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  );
}

export default PortfolioCityCanvas;
