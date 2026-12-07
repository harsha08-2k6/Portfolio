import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import IntroOverlay from './components/IntroOverlay';
import CityHUD from './components/CityHUD';
import AudioManager from './audio/AudioManager';
import { CITY_LOCATIONS, DISTRICTS } from './data/portfolioData';

const PortfolioCityCanvas = lazy(() => import('./city/PortfolioCityCanvas'));
const InfoPanel = lazy(() => import('./components/InfoPanel'));
const CodingDashboard = lazy(() => import('./components/coding/CodingDashboard'));

const LABEL_ROTATION_MS = 2000;

function buildFairLabelSlots(locations) {
  return [...locations]
    .sort((a, b) => (a.character?.labelOrder ?? 0) - (b.character?.labelOrder ?? 0))
    .map((loc) => [loc.id]);
}

function CanvasLoadingShell() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0e3b47] text-[#cfe3da]">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#cfe3da]/15 bg-[#0d261c]/80 px-6 py-4 backdrop-blur-md">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#7ee8c7]/30 border-t-[#7ee8c7]" />
        <span className="text-xs font-medium tracking-wide text-[#cfe3da]/85">
          Loading 3D City…
        </span>
      </div>
    </div>
  );
}

export default function App() {
  const [cityPhase, setCityPhase] = useState('constructing');
  const [environmentMode, setEnvironmentMode] = useState('day');
  const [graphicsQuality, setGraphicsQuality] = useState('high');
  const [labelSlotIndex, setLabelSlotIndex] = useState(0);
  const [replaySignal, setReplaySignal] = useState(0);

  const [autoTour, setAutoTour] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [activeDistrict, setActiveDistrict] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [cameraCommand, setCameraCommand] = useState(null);

  const progressListenerRef = useRef(null);
  const audioRef = useRef(null);

  if (!audioRef.current) {
    audioRef.current = new AudioManager();
  }

  const [audioState, setAudioState] = useState(() => audioRef.current.getState());

  useEffect(() => {
    if (!audioRef.current || audioRef.current.disposed) {
      audioRef.current = new AudioManager();
    }
    const audio = audioRef.current;
    const unsubscribe = audio.subscribe(setAudioState);
    audio.start();
    return () => {
      unsubscribe();
      audio.dispose();
    };
  }, []);

  const registerProgressListener = useCallback((fn) => {
    progressListenerRef.current = fn;
  }, []);

  const handleConstructionProgress = useCallback((p) => {
    progressListenerRef.current?.(p);
    if (p > 0.05 && p < 0.88) {
      audioRef.current?.playConstructionTick();
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    audioRef.current?.togglePlay();
  }, []);

  const handlePrevTrack = useCallback(() => {
    audioRef.current?.prevTrack();
  }, []);

  const handleNextTrack = useCallback(() => {
    audioRef.current?.nextTrack();
  }, []);

  const handleToggleMute = useCallback(() => {
    const currentMuted = audioRef.current?.muted ?? false;
    audioRef.current?.setMuted(!currentMuted);
  }, []);

  const handleChangeMusicVolume = useCallback((vol) => {
    audioRef.current?.setMusicVolume(vol);
  }, []);

  const handleChangeSfxVolume = useCallback((vol) => {
    audioRef.current?.setSfxVolume(vol);
  }, []);

  const handleBallKick = useCallback(() => {
    audioRef.current?.playFootballKick();
  }, []);

  const handleTrafficEvent = useCallback((type) => {
    if (type === 'collision') audioRef.current?.playCollision();
    else if (type === 'horn') audioRef.current?.playHorn();
    else if (type === 'door') audioRef.current?.playDoor();
  }, []);

  const projectLocations = useMemo(
    () => CITY_LOCATIONS.filter((loc) => loc.type === 'project'),
    []
  );

  const labelSlots = useMemo(() => buildFairLabelSlots(CITY_LOCATIONS), []);

  const normalizedDistrict = useMemo(() => {
    if (!activeDistrict) return null;
    if (activeDistrict.center) return activeDistrict;
    if (Array.isArray(activeDistrict.focusPosition)) {
      const [x, , z] = activeDistrict.focusPosition;
      return { ...activeDistrict, center: [x, z] };
    }
    return activeDistrict;
  }, [activeDistrict]);

  const sendCameraCommand = useCallback((type) => {
    setCameraCommand({ type, nonce: Date.now() + Math.random() });
  }, []);

  const handleConstructionComplete = useCallback(() => {
    progressListenerRef.current?.(1);
    setLabelSlotIndex(0);
    setCityPhase((prev) =>
      prev === 'constructing' || prev === 'entering' ? 'exploring' : prev
    );
  }, []);

  const handleReplayConstruction = useCallback(() => {
    setSelectedLocation(null);
    setActiveDistrict(null);
    setActiveModal(null);
    setAutoTour(false);
    setLabelSlotIndex(0);
    progressListenerRef.current?.(0);
    setCityPhase('constructing');
    setReplaySignal((prev) => prev + 1);
    sendCameraCommand('reset');
  }, [sendCameraCommand]);

  const isInteractive = cityPhase === 'revealing' || cityPhase === 'exploring';

  // Centralised 2.8s smart label scheduler (1-2 well-separated labels at a time)
  useEffect(() => {
    if (!isInteractive || selectedLocation || labelSlots.length === 0) return;
    const interval = setInterval(() => {
      setLabelSlotIndex((prev) => (prev + 1) % labelSlots.length);
    }, LABEL_ROTATION_MS);
    return () => clearInterval(interval);
  }, [isInteractive, selectedLocation, labelSlots]);

  const visibleLabelIds = useMemo(() => {
    if (!isInteractive) return new Set();
    if (selectedLocation) return new Set([selectedLocation.id]);
    const slot = labelSlots[labelSlotIndex % labelSlots.length] || [];
    return new Set(slot);
  }, [isInteractive, selectedLocation, labelSlots, labelSlotIndex]);

  const handleResetCamera = useCallback(() => {
    setSelectedLocation(null);
    setActiveDistrict(null);
    setActiveModal(null);
    sendCameraCommand('reset');
  }, [sendCameraCommand]);

  const handleSelectLocation = useCallback((location) => {
    if (location?.id === 'coding-arena') {
      setSelectedLocation(null);
      setActiveModal('coding');
      const skillsDistrict = DISTRICTS.find((d) => d.id === 'skills') || null;
      setActiveDistrict(skillsDistrict);
      return;
    }
    setActiveModal(null);
    setSelectedLocation(location);
    if (location?.districtId) {
      const district = DISTRICTS.find((d) => d.id === location.districtId) || null;
      setActiveDistrict(district);
    }
  }, []);

  const handleOpenSection = useCallback((sectionId) => {
    if (sectionId === 'coding') {
      setSelectedLocation(null);
      setActiveModal('coding');
      const skillsDistrict = DISTRICTS.find((d) => d.id === 'skills') || null;
      setActiveDistrict(skillsDistrict);
      return;
    }
    if (sectionId === 'skills') {
      const skillsBuilding = CITY_LOCATIONS.find((loc) => loc.id === 'skills-tower');
      if (skillsBuilding) {
        setActiveModal(null);
        setSelectedLocation(skillsBuilding);
        const district = DISTRICTS.find((d) => d.id === 'skills') || null;
        setActiveDistrict(district);
        return;
      }
    }

    if (sectionId === 'projects') {
      const projectsDistrict = DISTRICTS.find((d) => d.id === 'projects') || null;
      setSelectedLocation(null);
      setActiveDistrict(projectsDistrict);
      setActiveModal('projects');
      return;
    }

    if (sectionId === 'about') {
      const coreDistrict = DISTRICTS.find((d) => d.id === 'core') || null;
      setSelectedLocation(null);
      setActiveDistrict(coreDistrict);
      setActiveModal('about');
      return;
    }

    if (sectionId === 'contact') {
      setSelectedLocation(null);
      setActiveModal('contact');
    }
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedLocation(null);
    setActiveModal(null);
    setActiveDistrict(null);
    sendCameraCommand('reset');
  }, [sendCameraCommand]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedLocation || activeModal || activeDistrict) {
          handleClosePanel();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLocation, activeModal, activeDistrict, handleClosePanel]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0e3b47] text-[#eef6f2]">
      <Suspense fallback={<CanvasLoadingShell />}>
        <PortfolioCityCanvas
          locations={CITY_LOCATIONS}
          selectedLocation={selectedLocation}
          activeDistrict={normalizedDistrict}
          onSelectLocation={handleSelectLocation}
          autoTour={autoTour}
          environmentMode={environmentMode}
          graphicsQuality={graphicsQuality}
          cityPhase={cityPhase}
          visibleLabelIds={visibleLabelIds}
          replaySignal={replaySignal}
          onConstructionProgress={handleConstructionProgress}
          onConstructionComplete={handleConstructionComplete}
          onBallKick={handleBallKick}
          onTrafficEvent={handleTrafficEvent}
          cameraCommand={cameraCommand}
        />
      </Suspense>

      {isInteractive && (
        <CityHUD
          environmentMode={environmentMode}
          onChangeEnvironmentMode={setEnvironmentMode}
          graphicsQuality={graphicsQuality}
          onChangeGraphicsQuality={setGraphicsQuality}
          audioState={audioState}
          onTogglePlay={handleTogglePlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onToggleMute={handleToggleMute}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeSfxVolume={handleChangeSfxVolume}
          autoTour={autoTour}
          onToggleAutoTour={() => setAutoTour((prev) => !prev)}
          onReplayConstruction={handleReplayConstruction}
          onOpenSection={handleOpenSection}
          onZoomIn={() => sendCameraCommand('zoomIn')}
          onZoomOut={() => sendCameraCommand('zoomOut')}
          onResetCamera={handleResetCamera}
        />
      )}

      {isInteractive && (selectedLocation || (activeModal && activeModal !== 'coding')) && (
        <Suspense fallback={null}>
          <InfoPanel
            selectedLocation={selectedLocation}
            activeModal={activeModal}
            onSelectLocation={handleSelectLocation}
            onClose={handleClosePanel}
            projects={projectLocations}
          />
        </Suspense>
      )}

      {isInteractive && activeModal === 'coding' && (
        <Suspense fallback={null}>
          <CodingDashboard isOpen={true} onClose={handleClosePanel} />
        </Suspense>
      )}

      <IntroOverlay
        cityPhase={cityPhase}
        registerProgressListener={registerProgressListener}
      />
    </main>
  );
}
