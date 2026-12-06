import { useState } from 'react';
import {
  Home,
  Navigation,
  Settings,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Github,
  HelpCircle,
  Compass,
  Sparkles,
  Hammer,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Music2,
} from 'lucide-react';
import { DISTRICTS } from '../data/portfolioData';

export default function CityHUD({
  environmentMode = 'day',
  onChangeEnvironmentMode,
  graphicsQuality = 'high',
  onChangeGraphicsQuality,
  audioState,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onToggleMute,
  onChangeMusicVolume,
  onChangeSfxVolume,
  autoTour = false,
  onToggleAutoTour,
  onReplayConstruction,
  activeDistrict,
  onSelectDistrict,
  onOpenSection,
  onZoomIn,
  onZoomOut,
  onResetCamera,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAudioMixer, setShowAudioMixer] = useState(false);

  const isMuted = Boolean(audioState?.muted);
  const isPlaying = Boolean(audioState?.isPlaying);
  const trackTitle = audioState?.currentTrack?.title || 'Chill Wave';
  const musicVolPct = Math.round((audioState?.musicVolume ?? 0.38) * 100);
  const sfxVolPct = Math.round((audioState?.sfxVolume ?? 0.45) * 100);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-3 sm:p-5 select-none">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Top-left: GitHub, Help, and Compact Music Player */}
        <div className="pointer-events-auto relative flex flex-wrap items-center gap-2">
          <a
            href="https://github.com/harsha08-2k6"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 text-[#cfe3da] shadow-lg shadow-black/30 backdrop-blur-md transition-colors hover:border-[#7ee8c7]/50 hover:text-[#eef6f2]"
            title="GitHub Profile (harsha08-2k6)"
            aria-label="GitHub Profile"
          >
            <Github className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setShowHelp((prev) => !prev)}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md shadow-lg shadow-black/30 transition-colors ${
              showHelp
                ? 'border-[#7ee8c7]/60 bg-[#143a2b]/90 text-[#7ee8c7]'
                : 'border-[#cfe3da]/20 bg-[#0d261c]/85 text-[#cfe3da] hover:border-[#7ee8c7]/50 hover:text-[#eef6f2]'
            }`}
            title="Navigation & Controls Help"
            aria-label="Toggle controls help"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {/* Compact Music Player Pill */}
          {audioState && (
            <div className="relative">
              <div className="flex h-9 items-center gap-1 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/88 px-2 text-xs text-[#eef6f2] shadow-lg shadow-black/30 backdrop-blur-md">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#cfe3da]/80 transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
                  title="Previous track"
                  aria-label="Previous track"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7ee8c7]/15 text-[#7ee8c7] transition-colors hover:bg-[#7ee8c7]/25"
                  title={isPlaying ? 'Pause music' : 'Play music'}
                  aria-label={isPlaying ? 'Pause music' : 'Play music'}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={onNextTrack}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#cfe3da]/80 transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
                  title="Next track"
                  aria-label="Next track"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <div className="hidden sm:flex items-center gap-1.5 px-1.5 max-w-[130px]">
                  <Music2 className="h-3 w-3 shrink-0 text-[#7ee8c7]" />
                  <span className="truncate text-[11px] font-medium text-[#dcebe4]">
                    {trackTitle}
                  </span>
                </div>

                <div className="h-4 w-px bg-[#cfe3da]/15 mx-0.5" />

                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    isMuted
                      ? 'text-[#cfe3da]/55 hover:bg-[#163f2f] hover:text-[#eef6f2]'
                      : 'text-[#7ee8c7] hover:bg-[#163f2f]'
                  }`}
                  title={isMuted ? 'Muted — click to unmute' : 'Sound On — click to mute'}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => setShowAudioMixer((prev) => !prev)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    showAudioMixer
                      ? 'bg-[#7ee8c7]/20 text-[#7ee8c7]'
                      : 'text-[#cfe3da]/80 hover:bg-[#163f2f] hover:text-[#eef6f2]'
                  }`}
                  title="Music & SFX Volume"
                  aria-label="Toggle volume mixer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>

              {showAudioMixer && (
                <div className="absolute left-0 top-11 z-50 w-60 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/95 p-3.5 text-xs text-[#eef6f2] shadow-2xl backdrop-blur-xl">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#cfe3da]/70">
                      Audio Mixer
                    </span>
                    <span className="truncate max-w-[110px] text-[10px] text-[#7ee8c7]">
                      {trackTitle}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-[#dcebe4]">Music Volume</span>
                        <span className="font-mono text-[#7ee8c7]">{musicVolPct}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={musicVolPct}
                        onChange={(e) => onChangeMusicVolume?.(Number(e.target.value) / 100)}
                        className="h-1.5 w-full cursor-pointer accent-[#7ee8c7]"
                        aria-label="Music Volume"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-[#dcebe4]">City SFX Volume</span>
                        <span className="font-mono text-[#7ee8c7]">{sfxVolPct}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sfxVolPct}
                        onChange={(e) => onChangeSfxVolume?.(Number(e.target.value) / 100)}
                        className="h-1.5 w-full cursor-pointer accent-[#7ee8c7]"
                        aria-label="City SFX Volume"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-right: Day/Night toggle + Nav links + District indicator orbs */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {onChangeEnvironmentMode && (
            <div
              role="group"
              aria-label="Environment lighting mode"
              className="flex items-center rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 p-1 shadow-lg shadow-black/30 backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => onChangeEnvironmentMode('day')}
                aria-pressed={environmentMode === 'day'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  environmentMode === 'day'
                    ? 'bg-[#7ee8c7] text-[#041810] shadow-sm'
                    : 'text-[#cfe3da]/80 hover:bg-[#163f2f] hover:text-[#eef6f2]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Day</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeEnvironmentMode('night')}
                aria-pressed={environmentMode === 'night'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  environmentMode === 'night'
                    ? 'bg-[#7ee8c7] text-[#041810] shadow-sm'
                    : 'text-[#cfe3da]/80 hover:bg-[#163f2f] hover:text-[#eef6f2]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Night</span>
              </button>
            </div>
          )}

          <nav
            aria-label="Portfolio sections"
            className="flex items-center gap-1 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 p-1 shadow-lg shadow-black/30 backdrop-blur-md"
          >
            {[
              { id: 'about', label: 'About' },
              { id: 'projects', label: 'Projects' },
              { id: 'skills', label: 'Skills' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenSection(item.id)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#cfe3da]/90 transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Colorful district/category indicator orbs */}
          <div
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 px-2.5 py-2 shadow-lg shadow-black/30 backdrop-blur-md"
            role="group"
            aria-label="City districts"
          >
            {DISTRICTS.map((district) => {
              const isActive = activeDistrict?.id === district.id;
              return (
                <button
                  key={district.id}
                  type="button"
                  onClick={() => onSelectDistrict(district)}
                  title={`${district.name} — ${district.description}`}
                  aria-label={`Focus ${district.name}`}
                  className={`relative h-3.5 w-3.5 rounded-full transition-transform duration-200 hover:scale-125 ${
                    isActive ? 'scale-125 ring-2 ring-[#eef6f2]/80 ring-offset-2 ring-offset-[#0d261c]' : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: district.color,
                    boxShadow: `0 0 8px ${district.color}80`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Optional Help Popover */}
      {showHelp && (
        <div className="pointer-events-auto self-start mt-2 max-w-xs rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/95 p-3.5 text-xs text-[#dcebe4] shadow-xl backdrop-blur-xl">
          <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#7ee8c7]">
            <Compass className="h-3.5 w-3.5" />
            <span>City Controls</span>
          </div>
          <ul className="space-y-1 text-[11px] text-[#cfe3da]/85">
            <li>• Left-drag to orbit / pan around the island</li>
            <li>• Scroll or pinch to zoom in and out</li>
            <li>• Click any glowing building to inspect details</li>
            <li>• Press <kbd className="rounded bg-[#062B20] px-1 py-0.5 text-[10px] border border-[#cfe3da]/20">Esc</kbd> to close panels &amp; reset view</li>
          </ul>
        </div>
      )}

      {/* BOTTOM BAR */}
      <div className="relative flex items-end justify-between gap-3">
        {/* Bottom-left: Explore the city + concise hints */}
        <div className="pointer-events-auto hidden md:flex flex-col rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 px-3.5 py-2.5 text-[#eef6f2] shadow-lg shadow-black/30 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#eef6f2]">
            <Sparkles className="h-3.5 w-3.5 text-[#7ee8c7]" />
            <span>Explore the city</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#cfe3da]/75">
            Drag to rotate · Scroll to zoom · Click buildings
          </p>
        </div>

        {/* Bottom-center: Floating pill dock (Home, Auto-Tour, Settings/Overview) */}
        <div className="pointer-events-auto mx-auto md:mx-0 md:absolute md:left-1/2 md:-translate-x-1/2 md:bottom-0 flex flex-col items-center gap-2">
          {showSettings && (
            <div className="w-56 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/95 p-3 text-xs text-[#eef6f2] shadow-2xl backdrop-blur-xl">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#cfe3da]/70">
                City Preferences
              </div>
              <div className="space-y-2">
                {onToggleAutoTour && (
                  <button
                    type="button"
                    onClick={onToggleAutoTour}
                    className="flex w-full items-center justify-between rounded-lg border border-[#cfe3da]/15 bg-[#062B20]/70 px-2.5 py-1.5 text-left transition-colors hover:border-[#7ee8c7]/40"
                  >
                    <span>Auto-Tour Orbit</span>
                    <span className={autoTour ? 'text-[#7ee8c7] font-medium' : 'text-[#cfe3da]/50'}>
                      {autoTour ? 'On' : 'Off'}
                    </span>
                  </button>
                )}
                {onChangeGraphicsQuality && (
                  <div className="rounded-lg border border-[#cfe3da]/15 bg-[#062B20]/70 p-2">
                    <div className="mb-1.5 text-[11px] text-[#cfe3da]/80">
                      Graphics Quality
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'low', label: 'Low' },
                        { id: 'medium', label: 'Med' },
                        { id: 'high', label: 'High' },
                      ].map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => onChangeGraphicsQuality(q.id)}
                          aria-pressed={graphicsQuality === q.id}
                          className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                            graphicsQuality === q.id
                              ? 'bg-[#7ee8c7] text-[#041810]'
                              : 'bg-[#0d261c]/80 text-[#cfe3da]/80 hover:text-[#eef6f2]'
                          }`}
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {onReplayConstruction && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSettings(false);
                      onReplayConstruction();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-[#cfe3da]/15 bg-[#062B20]/70 px-2.5 py-1.5 text-left transition-colors hover:border-[#7ee8c7]/40"
                  >
                    <span>Replay Construction</span>
                    <Hammer className="h-3.5 w-3.5 text-[#7ee8c7]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onResetCamera();
                    setShowSettings(false);
                  }}
                  className="w-full rounded-lg bg-[#7ee8c7]/15 border border-[#7ee8c7]/30 px-2.5 py-1.5 text-center font-medium text-[#7ee8c7] transition-colors hover:bg-[#7ee8c7]/25"
                >
                  Reset to Overview
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-full border border-[#cfe3da]/20 bg-[#0d261c]/85 px-2 py-1.5 shadow-xl shadow-black/40 backdrop-blur-md">
            <button
              type="button"
              onClick={onResetCamera}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#cfe3da] transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
              title="Home / Reset View"
              aria-label="Home / Reset View"
            >
              <Home className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoTour}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                autoTour
                  ? 'bg-[#7ee8c7]/20 text-[#7ee8c7]'
                  : 'text-[#cfe3da]/70 hover:bg-[#163f2f] hover:text-[#eef6f2]'
              }`}
              title={autoTour ? 'Pause Auto-Tour' : 'Start Auto-Tour'}
              aria-label="Toggle Auto-Tour"
            >
              <Navigation className="h-4 w-4" />
            </button>

            {onReplayConstruction && (
              <button
                type="button"
                onClick={onReplayConstruction}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#cfe3da] transition-colors hover:bg-[#163f2f] hover:text-[#7ee8c7]"
                title="Replay City Construction"
                aria-label="Replay City Construction"
              >
                <Hammer className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                showSettings
                  ? 'bg-[#7ee8c7]/20 text-[#7ee8c7]'
                  : 'text-[#cfe3da] hover:bg-[#163f2f] hover:text-[#eef6f2]'
              }`}
              title="Settings & Overview"
              aria-label="Settings & Overview"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom-right: Zoom In, Zoom Out, Reset Camera */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#cfe3da]/20 bg-[#0d261c]/85 p-1 shadow-lg shadow-black/30 backdrop-blur-md">
          <button
            type="button"
            onClick={onZoomIn}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#cfe3da] transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#cfe3da] transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onResetCamera}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#cfe3da] transition-colors hover:bg-[#163f2f] hover:text-[#eef6f2]"
            title="Reset Camera"
            aria-label="Reset Camera"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
