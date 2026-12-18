/**
 * ============================================================================
 *  INTERACTIVE BIRTHDAY CAKE — MAKE A WISH, PHOONK MARO & MIC BLOW DETECTION
 * ============================================================================
 */

(function () {
  "use strict";

  const BirthdayCake = {
    config: null,
    candles: [],
    isBlowing: false,
    isBlownOut: false,
    wishMade: false,

    // Microphone state
    micStream: null,
    micAudioCtx: null,
    micAnalyser: null,
    micRafId: null,
    micListening: false,
    blowProgress: 0,

    els: {},

    init(config) {
      this.config = config;
      this.els = {
        stage: document.getElementById("cake-stage"),
        glow: document.getElementById("cake-ambient-glow"),
        candlesLayer: document.getElementById("candles-layer"),
        wishBanner: document.getElementById("wish-banner"),
        wishPrompt: document.getElementById("wish-prompt-text"),
        makeWishBtn: document.getElementById("make-wish-btn"),
        blowBtn: document.getElementById("blow-btn"),
        micBtn: document.getElementById("mic-blow-btn"),
        micMeterWrap: document.getElementById("mic-meter-wrap"),
        micMeterFill: document.getElementById("mic-meter-fill"),
        micMeterTrack: document.querySelector(".mic-meter-track"),
        micStatusText: document.getElementById("mic-status-text"),
        micStopBtn: document.getElementById("mic-stop-btn"),
        micFeedback: document.getElementById("mic-feedback"),
        celebration: document.getElementById("cake-celebration"),
        celebrationHeading: document.getElementById("cake-celebration-heading"),
        celebrationSubtext: document.getElementById("cake-celebration-subtext"),
        controls: document.getElementById("cake-controls"),
        relightWrap: document.getElementById("relight-wrap"),
        relightBtn: document.getElementById("relight-btn"),
        balloonsContainer: document.getElementById("celebration-balloons"),
      };

      this.applyConfigText();
      this.renderCandles();
      this.bindEvents();
    },

    applyConfigText() {
      const cakeCfg = this.config.cake;
      const mamaName = this.config.mamaJi.name || "Mama Ji";

      if (this.els.wishPrompt) this.els.wishPrompt.textContent = cakeCfg.wishPrompt;
      if (this.els.makeWishBtn) this.els.makeWishBtn.textContent = cakeCfg.wishButtonText;
      if (this.els.blowBtn) this.els.blowBtn.textContent = cakeCfg.blowButtonText;
      if (this.els.micBtn) this.els.micBtn.textContent = cakeCfg.micButtonText;
      if (this.els.relightBtn) this.els.relightBtn.textContent = cakeCfg.relightButtonText;
      if (this.els.celebrationHeading) {
        this.els.celebrationHeading.textContent = `${cakeCfg.celebrationHeading}, ${mamaName}!`;
      }
      if (this.els.celebrationSubtext) {
        this.els.celebrationSubtext.textContent = cakeCfg.celebrationSubtext;
      }
    },

    renderCandles() {
      const count = Math.min(7, Math.max(3, Number(this.config.cake.candleCount) || 5));
      this.els.candlesLayer.innerHTML = "";
      this.candles = [];

      for (let i = 0; i < count; i++) {
        const candle = document.createElement("div");
        candle.className = "candle";
        candle.innerHTML = `
          <div class="smoke-stack" aria-hidden="true">
            <span class="smoke-wisp smoke-wisp-1"></span>
            <span class="smoke-wisp smoke-wisp-2"></span>
            <span class="smoke-wisp smoke-wisp-3"></span>
          </div>
          <div class="candle-flame-wrap" aria-hidden="true">
            <span class="flame-outer"></span>
            <span class="flame-inner"></span>
          </div>
          <div class="candle-wick"></div>
          <div class="candle-body"></div>
        `;
        this.els.candlesLayer.appendChild(candle);
        this.candles.push(candle);
      }
    },

    bindEvents() {
      this.els.makeWishBtn.addEventListener("click", () => this.triggerMakeWish());
      this.els.blowBtn.addEventListener("click", () => this.startBlowSequence());
      this.els.micBtn.addEventListener("click", () => this.toggleMicrophone());
      this.els.micStopBtn.addEventListener("click", () => this.stopMicrophone());
      this.els.relightBtn.addEventListener("click", () => this.reset());
    },

    triggerMakeWish() {
      if (this.isBlowing || this.isBlownOut) return;
      this.wishMade = true;
      this.els.makeWishBtn.classList.add("is-active");
      this.els.wishBanner.classList.add("is-wishing");
      this.els.stage.classList.add("is-wishing");
      this.els.wishPrompt.textContent = this.config.cake.wishReadyText;

      if (window.BirthdayAudio) {
        window.BirthdayAudio.playWishSparkle();
      }
    },

    startBlowSequence() {
      if (this.isBlowing || this.isBlownOut) return;
      this.stopMicrophone();
      this.hideMicFeedback();
      this.isBlowing = true;

      // Ensure a short "Make a wish 🌟" moment happens even if the user taps Phoonk Maro directly
      if (!this.wishMade) {
        this.triggerMakeWish();
        this.els.wishPrompt.textContent = "Ek second... pehle pyari si wish maang lo 🌟";
        setTimeout(() => {
          this.els.wishPrompt.textContent = "Phooooonk! 💨";
          this.extinguishSequentially();
        }, 1150);
      } else {
        this.els.wishPrompt.textContent = "Phooooonk! 💨";
        this.extinguishSequentially();
      }
    },

    extinguishSequentially() {
      const total = this.candles.length;
      const stepDelay = 270;

      this.candles.forEach((candle, idx) => {
        setTimeout(() => {
          candle.classList.add("is-out", "is-smoking");
          if (window.BirthdayAudio) {
            window.BirthdayAudio.playBlowPuff();
          }

          // Smoothly dim the candle glow as each candle blows out
          const remainingRatio = Math.max(0, (total - 1 - idx) / total);
          if (this.els.glow) {
            this.els.glow.style.opacity = String(0.15 + remainingRatio * 0.85);
          }

          if (idx === total - 1) {
            setTimeout(() => this.completeCelebration(), 360);
          }
        }, idx * stepDelay);
      });
    },

    completeCelebration() {
      this.isBlowing = false;
      this.isBlownOut = true;

      this.els.wishBanner.classList.add("hidden");
      this.els.controls.classList.add("hidden");
      this.els.celebration.classList.remove("hidden");
      this.els.relightWrap.classList.remove("hidden");

      if (window.BirthdayAudio) {
        window.BirthdayAudio.playCelebrationChord();
      }

      if (window.BirthdayEffects) {
        window.BirthdayEffects.Confetti.burst({ count: 140, originX: 0.5, originY: 0.52, spread: 1.25 });
        setTimeout(() => {
          window.BirthdayEffects.Confetti.burst({ count: 80, originX: 0.25, originY: 0.65 });
          window.BirthdayEffects.Confetti.burst({ count: 80, originX: 0.75, originY: 0.65 });
        }, 280);
        window.BirthdayEffects.launchBalloons(this.els.balloonsContainer, 18);
      }
    },

    /* ------------------------------------------------------------------------
       BONUS: PHONE MICROPHONE BLOW DETECTION (WITH CLEAN FALLBACK)
       ------------------------------------------------------------------------ */
    async toggleMicrophone() {
      if (this.isBlowing || this.isBlownOut) return;

      if (this.micListening) {
        this.stopMicrophone();
        return;
      }

      this.hideMicFeedback();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.showMicFeedback(
          "Is browser mein mic blow support nahi hai — koi baat nahi, 'Phoonk Maro 💨' button dabaiye!"
        );
        return;
      }

      try {
        // Disable noise suppression when supported so wind/breath energy is detected cleanly
        try {
          this.micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            },
          });
        } catch (_constraintErr) {
          this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.micAudioCtx = new AudioCtx();
        const source = this.micAudioCtx.createMediaStreamSource(this.micStream);
        this.micAnalyser = this.micAudioCtx.createAnalyser();
        this.micAnalyser.fftSize = 512;
        source.connect(this.micAnalyser);

        this.micListening = true;
        this.blowProgress = 0;
        this.els.micMeterWrap.classList.remove("hidden");
        this.els.micBtn.textContent = "Listening... 🎤";
        this.els.micStatusText.textContent = "Phone ke mic par tez phoonk maarein... 💨";

        if (!this.wishMade) {
          this.triggerMakeWish();
        }

        this.monitorMicBlow();
      } catch (err) {
        const msg =
          err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")
            ? "Mic permission nahi mili — koi baat nahi, 'Phoonk Maro 💨' button se candles bujhayein!"
            : "Mic start nahi ho paaya — 'Phoonk Maro 💨' button se candles bujhayein!";
        this.showMicFeedback(msg);
        this.stopMicrophone();
      }
    },

    monitorMicBlow() {
      if (!this.micListening || !this.micAnalyser) return;

      const buffer = new Uint8Array(this.micAnalyser.fftSize);
      const tick = () => {
        if (!this.micListening) return;

        this.micAnalyser.getByteTimeDomainData(buffer);

        // Compute normalized RMS amplitude of incoming breath/sound
        let sumSquares = 0;
        for (let i = 0; i < buffer.length; i++) {
          const normalized = (buffer[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / buffer.length);

        // Threshold calibrated so quiet room noise decays, while blowing fills quickly
        if (rms > 0.085) {
          this.blowProgress = Math.min(100, this.blowProgress + (rms > 0.16 ? 7.5 : 4.2));
          this.els.candlesLayer.classList.add("is-turbulent");
        } else {
          this.blowProgress = Math.max(0, this.blowProgress - 2.2);
          this.els.candlesLayer.classList.remove("is-turbulent");
        }

        this.els.micMeterFill.style.width = `${Math.round(this.blowProgress)}%`;
        if (this.els.micMeterTrack) {
          this.els.micMeterTrack.setAttribute("aria-valuenow", String(Math.round(this.blowProgress)));
        }

        if (this.blowProgress >= 100) {
          this.stopMicrophone();
          this.startBlowSequence();
          return;
        }

        this.micRafId = requestAnimationFrame(tick);
      };

      this.micRafId = requestAnimationFrame(tick);
    },

    stopMicrophone() {
      this.micListening = false;
      this.blowProgress = 0;

      if (this.micRafId) {
        cancelAnimationFrame(this.micRafId);
        this.micRafId = null;
      }

      if (this.micStream) {
        this.micStream.getTracks().forEach((track) => track.stop());
        this.micStream = null;
      }

      if (this.micAudioCtx) {
        this.micAudioCtx.close().catch(() => {});
        this.micAudioCtx = null;
      }

      this.micAnalyser = null;

      if (this.els.candlesLayer) {
        this.els.candlesLayer.classList.remove("is-turbulent");
      }
      if (this.els.micMeterWrap) {
        this.els.micMeterWrap.classList.add("hidden");
      }
      if (this.els.micMeterFill) {
        this.els.micMeterFill.style.width = "0%";
      }
      if (this.els.micBtn && this.config) {
        this.els.micBtn.textContent = this.config.cake.micButtonText;
      }
    },

    showMicFeedback(message) {
      if (!this.els.micFeedback) return;
      this.els.micFeedback.textContent = message;
      this.els.micFeedback.classList.remove("hidden");
    },

    hideMicFeedback() {
      if (!this.els.micFeedback) return;
      this.els.micFeedback.classList.add("hidden");
    },

    reset() {
      this.stopMicrophone();
      this.hideMicFeedback();
      this.isBlowing = false;
      this.isBlownOut = false;
      this.wishMade = false;

      if (this.els.glow) this.els.glow.style.opacity = "1";
      this.els.wishBanner.classList.remove("hidden", "is-wishing");
      this.els.stage.classList.remove("is-wishing");
      this.els.makeWishBtn.classList.remove("is-active");
      this.els.controls.classList.remove("hidden");
      this.els.celebration.classList.add("hidden");
      this.els.relightWrap.classList.add("hidden");
      this.els.wishPrompt.textContent = this.config.cake.wishPrompt;

      this.renderCandles();
    },
  };

  window.BirthdayCake = BirthdayCake;
})();
