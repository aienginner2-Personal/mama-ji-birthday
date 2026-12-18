/**
 * ============================================================================
 *  AUDIO ENGINE — BACKGROUND MUSIC + GENTLE CELEBRATION SOUND EFFECTS
 * ============================================================================
 *  - Plays custom audio file if config.music.src is set.
 *  - Otherwise plays a warm, soft Web Audio "Happy Birthday" instrumental!
 *  - Strictly starts ONLY after the user's tap (mobile browser friendly).
 * ============================================================================
 */

(function () {
  "use strict";

  const BirthdayAudio = {
    ctx: null,
    masterGain: null,
    bgEl: null,
    isMuted: false,
    isStarted: false,
    usingCustomFile: false,
    melodyTimer: null,
    noteIndex: 0,
    volume: 0.45,

    // Warm "Happy Birthday" melody in F major [frequencyHz, durationBeats]
    // 0 Hz = gentle breath rest
    melody: [
      [261.63, 0.75], // C4 Hap-
      [261.63, 0.25], // C4 -py
      [293.66, 1.0],  // D4 Birth-
      [261.63, 1.0],  // C4 -day
      [349.23, 1.0],  // F4 to
      [329.63, 2.0],  // E4 you
      [261.63, 0.75], // C4 Hap-
      [261.63, 0.25], // C4 -py
      [293.66, 1.0],  // D4 Birth-
      [261.63, 1.0],  // C4 -day
      [392.0, 1.0],   // G4 to
      [349.23, 2.0],  // F4 you
      [261.63, 0.75], // C4 Hap-
      [261.63, 0.25], // C4 -py
      [523.25, 1.0],  // C5 Birth-
      [440.0, 1.0],   // A4 -day
      [349.23, 1.0],  // F4 dear
      [329.63, 1.0],  // E4 Ma-
      [293.66, 1.8],  // D4 -ma Ji
      [0, 0.4],       // breath
      [466.16, 0.75], // Bb4 Hap-
      [466.16, 0.25], // Bb4 -py
      [440.0, 1.0],   // A4 Birth-
      [349.23, 1.0],  // F4 -day
      [392.0, 1.0],   // G4 to
      [349.23, 2.4],  // F4 you
      [0, 1.0],       // gentle pause before looping
    ],

    init(config, audioElement) {
      this.bgEl = audioElement || null;
      this.volume =
        config && config.music && typeof config.music.volume === "number"
          ? config.music.volume
          : 0.45;

      const src = config && config.music && config.music.src ? config.music.src.trim() : "";
      if (src && this.bgEl) {
        this.usingCustomFile = true;
        this.bgEl.src = encodeURI(src);
        this.bgEl.volume = this.volume;

        // If the custom file is missing or fails to load, fall back to built-in melody
        this.bgEl.addEventListener("error", () => {
          this.usingCustomFile = false;
          if (this.isStarted && !this.isMuted) {
            this.startSynthLoop();
          }
        });
      }

      // Pause/resume nicely when app moves to background on mobile
      document.addEventListener("visibilitychange", () => {
        if (!this.isStarted) return;
        if (document.hidden) {
          this.pauseInternal();
        } else if (!this.isMuted) {
          this.resumeInternal();
        }
      });
    },

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    startMusic(enabled = true) {
      if (!enabled) return;
      this.isStarted = true;
      this.ensureContext();

      if (this.isMuted) return;

      if (this.usingCustomFile && this.bgEl) {
        this.bgEl.volume = this.volume;
        this.bgEl.play().catch(() => {
          // Fallback to synth melody if custom file playback failed
          this.usingCustomFile = false;
          this.startSynthLoop();
        });
      } else {
        this.startSynthLoop();
      }
    },

    startSynthLoop() {
      this.stopSynthLoop();
      if (this.isMuted || !this.isStarted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const tempoMsPerBeat = 470;
      const step = () => {
        if (!this.isStarted || this.isMuted || document.hidden) return;
        const [freq, beats] = this.melody[this.noteIndex];
        if (freq > 0) {
          this.playSoftBellNote(freq, (beats * tempoMsPerBeat) / 1000);
        }
        this.noteIndex = (this.noteIndex + 1) % this.melody.length;
        this.melodyTimer = window.setTimeout(step, beats * tempoMsPerBeat);
      };

      step();
    },

    stopSynthLoop() {
      if (this.melodyTimer) {
        clearTimeout(this.melodyTimer);
        this.melodyTimer = null;
      }
    },

    playSoftBellNote(freq, durationSec) {
      if (!this.ctx || !this.masterGain || this.isMuted) return;
      const now = this.ctx.currentTime;

      const oscMain = this.ctx.createOscillator();
      const oscHarmonic = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      oscMain.type = "sine";
      oscMain.frequency.setValueAtTime(freq, now);

      oscHarmonic.type = "triangle";
      oscHarmonic.frequency.setValueAtTime(freq * 2, now);

      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.14, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.25, durationSec * 0.95));

      oscMain.connect(noteGain);
      oscHarmonic.connect(harmGain);
      harmGain.connect(noteGain);
      noteGain.connect(this.masterGain);

      oscMain.start(now);
      oscHarmonic.start(now);
      oscMain.stop(now + durationSec + 0.05);
      oscHarmonic.stop(now + durationSec + 0.05);
    },

    playTapChime() {
      if (this.isMuted || this.usingCustomFile) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        setTimeout(() => this.playSoftBellNote(freq, 0.45), i * 75);
      });
    },

    playWishSparkle() {
      if (this.isMuted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      [587.33, 698.46, 880, 1046.5].forEach((freq, i) => {
        setTimeout(() => this.playSoftBellNote(freq, 0.55), i * 95);
      });
    },

    playBlowPuff() {
      if (this.isMuted) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;

      const bufferSize = ctx.sampleRate * 0.18;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 620;
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    },

    playCelebrationChord() {
      if (this.isMuted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      [349.23, 440.0, 523.25, 698.46, 880.0].forEach((freq, i) => {
        setTimeout(() => this.playSoftBellNote(freq, 0.9), i * 80);
      });
    },

    pauseInternal() {
      this.stopSynthLoop();
      if (this.bgEl && !this.bgEl.paused) {
        this.bgEl.pause();
      }
    },

    resumeInternal() {
      if (this.usingCustomFile && this.bgEl) {
        this.bgEl.play().catch(() => {});
      } else {
        this.startSynthLoop();
      }
    },

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.bgEl) {
        this.bgEl.muted = this.isMuted;
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.isMuted ? 0 : this.volume,
          this.ctx.currentTime,
          0.05
        );
      }

      if (this.isMuted) {
        this.pauseInternal();
      } else if (this.isStarted) {
        this.ensureContext();
        this.resumeInternal();
      }

      return this.isMuted;
    },

    reset() {
      this.pauseInternal();
      this.noteIndex = 0;
      this.isStarted = false;
      if (this.bgEl) {
        this.bgEl.currentTime = 0;
      }
    },
  };

  window.BirthdayAudio = BirthdayAudio;
})();
