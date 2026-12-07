// Centralised AudioManager: Real MP3 background music (HTMLAudioElement) + Web Audio API City SFX

const AUDIO_BASE = `${import.meta.env.BASE_URL}audio`;

export const MUSIC_TRACKS = [
  { id: 'chill-wave', title: 'Chill Wave', src: `${AUDIO_BASE}/chill-wave.mp3` },
  { id: 'chill', title: 'Chill', src: `${AUDIO_BASE}/chill.mp3` },
];

const MUTE_STORAGE_KEY = 'city_audio_muted';

function readStoredMuted() {
  try {
    return window.sessionStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredMuted(muted) {
  try {
    window.sessionStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage access errors
  }
}

export default class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;
    this.noiseSource = null;
    this.birdTimer = null;

    this.tracks = MUSIC_TRACKS;
    this.currentTrackIndex = 0;
    this.failedTrackIndices = new Set();
    this.activeDeck = null;
    this.fadingDeck = null;
    this.fadeTimer = null;

    this.musicVolume = 0.38;
    this.sfxVolume = 0.45;
    this.muted = readStoredMuted();
    this.isPlaying = false;
    this.started = false;
    this.disposed = false;
    this.pendingAutoplayUnlock = false;
    this._unlockHandler = null;
    this.lastTickAt = 0;
    this.listeners = new Set();
  }

  _canPlaySfx() {
    return (
      !this.disposed &&
      this.isPlaying &&
      !this.muted &&
      this.sfxVolume > 0.01 &&
      Boolean(this.ctx) &&
      Boolean(this.sfxGain)
    );
  }

  _stopBirdScheduler() {
    if (this.birdTimer) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
  }

  _syncSfxState() {
    if (this.disposed) return;

    const shouldBeActive = this.isPlaying && !this.muted;

    if (!shouldBeActive) {
      this._stopBirdScheduler();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0, now);
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
      return;
    }

    if (!this.ctx) {
      this._initSfxContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(1, now, 0.03);
    }
    if (!this.birdTimer) {
      this._scheduleBird();
    }
  }

  _detachUnlockListeners() {
    if (!this._unlockHandler || typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this._unlockHandler, true);
    window.removeEventListener('keydown', this._unlockHandler, true);
    window.removeEventListener('touchstart', this._unlockHandler, true);
    this._unlockHandler = null;
  }

  _attachUnlockListeners() {
    if (this.disposed || this._unlockHandler || typeof window === 'undefined') return;
    this._unlockHandler = () => {
      this._detachUnlockListeners();
      if (this.disposed) return;
      if (this.pendingAutoplayUnlock && this.activeDeck && !this.isPlaying) {
        this.pendingAutoplayUnlock = false;
        this.activeDeck.muted = this.muted;
        this.activeDeck.volume = this.muted ? 0 : this.musicVolume;
        this.activeDeck
          .play()
          .then(() => {
            if (!this.disposed) {
              this.isPlaying = true;
              this._syncSfxState();
              this._emit();
            }
          })
          .catch(() => {
            if (!this.disposed) {
              this.isPlaying = false;
              this._syncSfxState();
              this._emit();
            }
          });
      }
    };
    window.addEventListener('pointerdown', this._unlockHandler, { capture: true, passive: true });
    window.addEventListener('keydown', this._unlockHandler, { capture: true, passive: true });
    window.addEventListener('touchstart', this._unlockHandler, { capture: true, passive: true });
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      currentTrack: this.tracks[this.currentTrackIndex] || this.tracks[0],
      trackIndex: this.currentTrackIndex,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      muted: this.muted,
    };
  }

  _emit() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(state));
  }

  start() {
    if (this.disposed) return;
    if (this.started) {
      if (!this.isPlaying && !this.activeDeck) {
        this._playTrack(this.currentTrackIndex, false);
      } else {
        this._syncSfxState();
      }
      return;
    }

    this.started = true;
    this._playTrack(this.currentTrackIndex, false);
  }

  _initSfxContext() {
    if (this.ctx || this.disposed) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isPlaying && !this.muted ? 1 : 0;
    this.masterGain.connect(this.ctx.destination);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.sfxVolume * 0.28;
    this.ambienceGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume * 0.75;
    this.sfxGain.connect(this.masterGain);

    this._startAmbienceBed();

    if (!this.isPlaying || this.muted) {
      this.ctx.suspend().catch(() => {});
    } else {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._scheduleBird();
    }
  }

  _createDeck(track, index) {
    const audio = new Audio(track.src);
    audio.preload = 'auto';
    audio.loop = false;
    audio.muted = this.muted;
    audio.volume = 0;

    const onEnded = () => {
      if (this.disposed || this.activeDeck !== audio) return;
      this.nextTrack();
    };

    const onError = () => {
      if (this.disposed || this.activeDeck !== audio) return;
      this.failedTrackIndices.add(index);

      // Avoid infinite retry loops if all tracks fail to load
      if (this.failedTrackIndices.size >= this.tracks.length) {
        this.isPlaying = false;
        this.pendingAutoplayUnlock = false;
        this._detachUnlockListeners();
        this._syncSfxState();
        this._emit();
        return;
      }

      const nextIdx = (index + 1) % this.tracks.length;
      if (nextIdx !== index && !this.failedTrackIndices.has(nextIdx)) {
        this.currentTrackIndex = nextIdx;
        this._playTrack(nextIdx, false);
      } else {
        this.isPlaying = false;
        this._syncSfxState();
        this._emit();
      }
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    audio._cleanup = () => {
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };

    return audio;
  }

  _clearFade() {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.fadingDeck) {
      try {
        this.fadingDeck.pause();
        this.fadingDeck._cleanup?.();
        this.fadingDeck.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.fadingDeck = null;
    }
  }

  _playTrack(index, crossfade = true) {
    if (this.disposed) return;
    this._clearFade();

    const safeIndex = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.currentTrackIndex = safeIndex;
    const track = this.tracks[safeIndex];

    const outgoing = this.activeDeck;
    const incoming = this._createDeck(track, safeIndex);
    this.activeDeck = incoming;
    this.isPlaying = true;
    this._syncSfxState();
    this._emit();

    const targetVol = this.muted ? 0 : this.musicVolume;

    const handlePlayPromise = (promise) => {
      if (!promise || typeof promise.then !== 'function') return;
      promise
        .then(() => {
          if (this.disposed || this.activeDeck !== incoming) return;
          this.pendingAutoplayUnlock = false;
          this._detachUnlockListeners();
          if (!this.isPlaying) {
            this.isPlaying = true;
          }
          this._syncSfxState();
          this._emit();
        })
        .catch(() => {
          if (this.disposed || this.activeDeck !== incoming) return;
          this.isPlaying = false;
          this.pendingAutoplayUnlock = true;
          this._syncSfxState();
          this._attachUnlockListeners();
          this._emit();
        });
    };

    if (crossfade && outgoing) {
      this.fadingDeck = outgoing;
      const startOutVol = outgoing.volume;
      const steps = 20;
      let step = 0;

      handlePlayPromise(incoming.play());

      this.fadeTimer = setInterval(() => {
        if (this.disposed || !this.isPlaying) {
          this._clearFade();
          return;
        }
        step += 1;
        const t = Math.min(1, step / steps);
        const liveTargetVol = this.muted ? 0 : this.musicVolume;
        if (!this.muted) {
          incoming.volume = liveTargetVol * t;
          outgoing.volume = Math.max(0, startOutVol * (1 - t));
        } else {
          incoming.volume = 0;
          outgoing.volume = 0;
        }
        if (t >= 1) {
          this._clearFade();
        }
      }, 50);
    } else {
      if (outgoing) {
        try {
          outgoing.pause();
          outgoing._cleanup?.();
          outgoing.src = '';
        } catch {
          // Ignore cleanup errors
        }
      }
      incoming.volume = targetVol;
      handlePlayPromise(incoming.play());
    }
  }

  togglePlay() {
    if (this.disposed) return;
    if (!this.started) {
      this.start();
      return;
    }
    if (!this.activeDeck) {
      this._playTrack(this.currentTrackIndex, false);
      return;
    }

    if (this.isPlaying) {
      this._clearFade();
      this.activeDeck.pause();
      this.isPlaying = false;
      this.pendingAutoplayUnlock = false;
      this._detachUnlockListeners();
      this._syncSfxState();
      this._emit();
    } else {
      this.pendingAutoplayUnlock = false;
      this._detachUnlockListeners();
      this.activeDeck.muted = this.muted;
      this.activeDeck.volume = this.muted ? 0 : this.musicVolume;
      this.isPlaying = true;
      this._syncSfxState();
      this._emit();
      this.activeDeck.play().catch(() => {
        if (!this.disposed) {
          this.isPlaying = false;
          this._syncSfxState();
          this._emit();
        }
      });
    }
  }

  nextTrack() {
    if (this.disposed) return;
    if (!this.started) {
      this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
      this._emit();
      return;
    }
    this.failedTrackIndices.clear();
    this._playTrack(this.currentTrackIndex + 1, true);
  }

  prevTrack() {
    if (this.disposed) return;
    if (!this.started) {
      this.currentTrackIndex =
        (this.currentTrackIndex - 1 + this.tracks.length) % this.tracks.length;
      this._emit();
      return;
    }
    this.failedTrackIndices.clear();
    this._playTrack(this.currentTrackIndex - 1, true);
  }

  setMusicVolume(volume) {
    const clamped = Math.min(1, Math.max(0, Number(volume) || 0));
    this.musicVolume = clamped;
    if (this.activeDeck && !this.muted) {
      this.activeDeck.volume = clamped;
    }
    this._emit();
  }

  setSfxVolume(volume) {
    const clamped = Math.min(1, Math.max(0, Number(volume) || 0));
    this.sfxVolume = clamped;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(clamped * 0.75, now, 0.04);
      }
      if (this.ambienceGain) {
        this.ambienceGain.gain.setTargetAtTime(clamped * 0.28, now, 0.04);
      }
    }
    this._emit();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    writeStoredMuted(this.muted);

    if (this.activeDeck) {
      this.activeDeck.muted = this.muted;
      this.activeDeck.volume = this.muted ? 0 : this.musicVolume;
    }
    if (this.fadingDeck) {
      this.fadingDeck.muted = this.muted;
      this.fadingDeck.volume = 0;
    }
    this._syncSfxState();
    this._emit();
  }

  _startAmbienceBed() {
    if (!this.ctx || !this.ambienceGain || this.noiseSource) return;
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.0;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;

    source.connect(filter);
    filter.connect(this.ambienceGain);
    source.start();
    this.noiseSource = source;
  }

  _scheduleBird() {
    if (this.disposed || !this.isPlaying || this.muted) return;
    this._stopBirdScheduler();
    const delay = 6000 + Math.random() * 6000;
    this.birdTimer = setTimeout(() => {
      this.birdTimer = null;
      if (this.disposed || !this.isPlaying || this.muted) return;

      if (this.ctx && this.ctx.state === 'running' && this.ambienceGain && this.sfxVolume > 0.01) {
        const now = this.ctx.currentTime;
        const base = 1900 + Math.random() * 600;
        [0, 0.14].forEach((offset, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base + idx * 180, now + offset);
          osc.frequency.exponentialRampToValueAtTime(base + 420, now + offset + 0.08);
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.linearRampToValueAtTime(0.032, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + offset + 0.11);
          osc.connect(gain);
          gain.connect(this.ambienceGain);
          osc.start(now + offset);
          osc.stop(now + offset + 0.12);
        });
      }
      this._scheduleBird();
    }, delay);
  }

  playConstructionTick() {
    if (!this._canPlaySfx() || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 180) return;
    this.lastTickAt = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playFootballKick() {
    if (!this._canPlaySfx() || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playCollision() {
    if (!this._canPlaySfx() || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playHorn() {
    if (!this._canPlaySfx() || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [415, 523].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  }

  playDoor() {
    if (!this._canPlaySfx() || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.06);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  dispose() {
    this.disposed = true;
    this.isPlaying = false;
    this.pendingAutoplayUnlock = false;
    this._detachUnlockListeners();
    this._clearFade();
    this._stopBirdScheduler();
    if (this.activeDeck) {
      try {
        this.activeDeck.pause();
        this.activeDeck._cleanup?.();
        this.activeDeck.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.activeDeck = null;
    }
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.noiseSource = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;
    this.listeners.clear();
  }
}
