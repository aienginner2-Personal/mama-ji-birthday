/**
 * ============================================================================
 *  MAIN APP CONTROLLER — WELCOME, REVEAL, TYPEWRITER, GALLERY & ENDING FLOW
 * ============================================================================
 */

(function () {
  "use strict";

  // SVG fallback data URI in case a user hasn't added a photo yet or enters a wrong path
  function createFallbackSvg(label) {
    const safeLabel = String(label || "Mama Ji Photo").replace(/[<>&"]/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6e132b"/>
          <stop offset="100%" stop-color="#390715"/>
        </linearGradient>
      </defs>
      <rect width="600" height="750" fill="url(#g)"/>
      <rect x="28" y="28" width="544" height="694" rx="28" fill="none" stroke="#f4d483" stroke-opacity="0.55" stroke-width="3"/>
      <text x="300" y="340" text-anchor="middle" font-size="76">📸</text>
      <text x="300" y="420" text-anchor="middle" fill="#fff4df" font-family="Georgia, serif" font-size="28" font-weight="700">${safeLabel}</text>
      <text x="300" y="465" text-anchor="middle" fill="#f4d483" font-family="sans-serif" font-size="18">Add photo in /photos folder</text>
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function attachImageFallback(img, label) {
    img.addEventListener("error", function handleErr() {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "1";
      img.src = createFallbackSvg(label);
    });
  }

  /**
   * Automatically repeats photos if fewer than `minItems` are configured,
   * so the gallery grid always stays balanced and full.
   */
  function buildLoopedPhotos(photos, minItems) {
    const valid = Array.isArray(photos) && photos.length > 0
      ? photos
      : [
          { src: createFallbackSvg("Memory 1"), caption: "Khubsurat Yaad 1 ✨", alt: "Birthday memory placeholder 1" },
          { src: createFallbackSvg("Memory 2"), caption: "Khubsurat Yaad 2 💛", alt: "Birthday memory placeholder 2" },
          { src: createFallbackSvg("Memory 3"), caption: "Khubsurat Yaad 3 🎉", alt: "Birthday memory placeholder 3" },
        ];

    const targetCount = Math.max(valid.length, Number(minItems) || 0);
    const result = [];
    for (let i = 0; i < targetCount; i++) {
      const sourceIndex = i % valid.length;
      result.push({
        ...valid[sourceIndex],
        sourceIndex,
      });
    }
    return { basePhotos: valid, gridPhotos: result };
  }

  const App = {
    config: window.BIRTHDAY_CONFIG,
    isRevealing: false,
    basePhotos: [],
    gridPhotos: [],
    slideIndex: 0,
    slideTimer: null,
    isSlideshowPlaying: true,
    bgSlots: [],
    bgCycleTimer: null,
    bgTurn: 0,
    lightboxIndex: 0,
    typewriterTimer: null,
    isTypingDone: false,

    init() {
      if (!this.config) return;
      this.applyTheme();
      this.cacheElements();
      this.hydrateContent();

      if (window.BirthdayAudio) {
        window.BirthdayAudio.init(this.config, this.els.bgAudio);
      }

      if (window.BirthdayEffects) {
        window.BirthdayEffects.AmbientScene.init(this.els.ambientCanvas);
        window.BirthdayEffects.AmbientScene.start();
        window.BirthdayEffects.Confetti.init(this.els.confettiCanvas);
      }

      if (window.BirthdayCake) {
        window.BirthdayCake.init(this.config);
      }

      this.initGallery();
      this.initBackgroundFrames();
      this.bindEvents();
    },

    cacheElements() {
      this.els = {
        welcomeScreen: document.getElementById("welcome-screen"),
        ambientCanvas: document.getElementById("ambient-canvas"),
        confettiCanvas: document.getElementById("confetti-canvas"),
        giftTrigger: document.getElementById("gift-trigger"),
        giftBox: document.getElementById("gift-box"),
        welcomeEyebrow: document.getElementById("welcome-eyebrow"),
        welcomeSubtitle: document.getElementById("welcome-subtitle"),
        welcomeTapText: document.getElementById("welcome-tap-text"),

        mainContent: document.getElementById("main-content"),
        bgPhotoStage: document.getElementById("bg-photo-stage"),
        bgAudio: document.getElementById("bg-audio"),
        musicToggle: document.getElementById("music-toggle"),
        musicStatusLabel: document.getElementById("music-status-label"),

        personalizedWish: document.getElementById("personalized-visitor-wish"),
        heroBadgeText: document.getElementById("hero-badge-text"),
        heroAgePill: document.getElementById("hero-age-pill"),
        heroHeadingPrefix: document.getElementById("hero-heading-prefix"),
        heroMamaName: document.getElementById("hero-mama-name"),
        heroPhoto: document.getElementById("hero-photo"),
        heroPhotoRibbon: document.getElementById("hero-photo-ribbon"),

        letterTitle: document.getElementById("letter-title"),
        typewriterText: document.getElementById("typewriter-text"),
        typewriterCursor: document.getElementById("typewriter-cursor"),
        skipTypewriterBtn: document.getElementById("skip-typewriter-btn"),
        letterSignoff: document.getElementById("letter-signoff"),

        galleryTitle: document.getElementById("gallery-title"),
        gallerySubtitle: document.getElementById("gallery-subtitle"),
        slideshowViewport: document.getElementById("slideshow-viewport"),
        slidePrev: document.getElementById("slide-prev"),
        slideNext: document.getElementById("slide-next"),
        slideDots: document.getElementById("slide-dots"),
        slidePlayToggle: document.getElementById("slide-play-toggle"),
        slideEnlargeBtn: document.getElementById("slide-enlarge-btn"),
        galleryGrid: document.getElementById("gallery-grid"),

        cakeTitle: document.getElementById("cake-title"),
        cakeSubtitle: document.getElementById("cake-subtitle"),

        endingBlessing: document.getElementById("ending-blessing"),
        endingSubtext: document.getElementById("ending-subtext"),
        endingVisitorSign: document.getElementById("ending-visitor-sign"),
        replayBtn: document.getElementById("replay-btn"),
        footerMamaName: document.getElementById("footer-mama-name"),

        lightboxModal: document.getElementById("lightbox-modal"),
        lightboxClose: document.getElementById("lightbox-close"),
        lightboxPrev: document.getElementById("lightbox-prev"),
        lightboxNext: document.getElementById("lightbox-next"),
        lightboxImg: document.getElementById("lightbox-img"),
        lightboxCaption: document.getElementById("lightbox-caption"),
        lightboxCounter: document.getElementById("lightbox-counter"),
      };
    },

    applyTheme() {
      const t = this.config.theme || {};
      const root = document.documentElement;
      const respectDark = t.respectSystemDarkMode !== false;

      if (respectDark) {
        root.classList.add("respect-dark-mode");
      }

      if (t.primaryMaroon) root.style.setProperty("--maroon", t.primaryMaroon);
      if (t.deepMaroon) root.style.setProperty("--deep-maroon", t.deepMaroon);
      if (t.gold) root.style.setProperty("--gold", t.gold);
      if (t.goldLight) root.style.setProperty("--gold-light", t.goldLight);

      const syncSurfaceVars = () => {
        const isDark =
          respectDark &&
          window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;

        if (!isDark) {
          if (t.cream) root.style.setProperty("--bg-page", t.cream);
          if (t.creamCard) root.style.setProperty("--bg-card", t.creamCard);
          if (t.darkText) root.style.setProperty("--text-main", t.darkText);
        } else {
          root.style.removeProperty("--bg-page");
          root.style.removeProperty("--bg-card");
          root.style.removeProperty("--text-main");
        }
      };

      syncSurfaceVars();
      if (window.matchMedia) {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        if (mq.addEventListener) mq.addEventListener("change", syncSurfaceVars);
      }
    },

    hydrateContent() {
      const { mamaJi, welcome, wish, gallery, cake, ending, music } = this.config;

      document.title = `${wish.headingPrefix} ${mamaJi.name}! 🎂🎁`;

      // Welcome screen text
      this.els.welcomeEyebrow.textContent = welcome.eyebrow;
      this.els.welcomeSubtitle.textContent = welcome.subtitle;
      this.els.welcomeTapText.textContent = welcome.tapText;

      // Hero & Letter
      this.els.heroBadgeText.textContent = mamaJi.badgeText;
      if (mamaJi.age) {
        this.els.heroAgePill.textContent = `🎂 ${mamaJi.age} Years Young`;
        this.els.heroAgePill.classList.remove("hidden");
      }
      this.els.heroHeadingPrefix.textContent = wish.headingPrefix;
      this.els.heroMamaName.textContent = `${mamaJi.name}!`;
      this.els.heroPhoto.src = mamaJi.heroPhoto;
      this.els.heroPhoto.alt = mamaJi.heroPhotoAlt || mamaJi.name;
      attachImageFallback(this.els.heroPhoto, mamaJi.name);
      this.els.heroPhotoRibbon.textContent = mamaJi.heroPhotoRibbon;

      this.els.letterTitle.textContent = wish.letterTitle;
      this.els.letterSignoff.textContent = wish.letterSignOff;
      this.els.skipTypewriterBtn.textContent = wish.skipTypewriterLabel;

      // Gallery
      this.els.galleryTitle.textContent = gallery.title;
      this.els.gallerySubtitle.textContent = gallery.subtitle;

      // Cake headers
      this.els.cakeTitle.textContent = cake.title;
      this.els.cakeSubtitle.textContent = cake.subtitle;

      // Ending
      this.els.endingBlessing.textContent = ending.blessing;
      this.els.endingSubtext.textContent = ending.subtext;
      this.els.replayBtn.textContent = ending.replayButtonText;
      this.els.footerMamaName.textContent = mamaJi.name;

      // Hide music toggle if music disabled in config
      if (music && music.enabled === false) {
        this.els.musicToggle.classList.add("hidden");
      }
    },

    bindEvents() {
      // Step 1: Gift tap -> Open directly into celebration (no name prompt)
      this.els.giftTrigger.addEventListener("click", () => {
        this.handleReveal();
      });

      // Music mute/unmute toggle
      this.els.musicToggle.addEventListener("click", () => {
        if (!window.BirthdayAudio) return;
        const muted = window.BirthdayAudio.toggleMute();
        this.syncMusicButton(!muted);
      });

      // Skip typewriter button
      this.els.skipTypewriterBtn.addEventListener("click", () => {
        this.finishTypewriterImmediately();
      });

      // Slideshow controls
      this.els.slidePrev.addEventListener("click", () => {
        this.goToSlide(this.slideIndex - 1);
        this.restartSlideshowTimer();
      });
      this.els.slideNext.addEventListener("click", () => {
        this.goToSlide(this.slideIndex + 1);
        this.restartSlideshowTimer();
      });
      this.els.slidePlayToggle.addEventListener("click", () => this.toggleSlideshowPlay());
      this.els.slideEnlargeBtn.addEventListener("click", () => {
        this.openLightbox(this.slideIndex);
      });

      // Lightbox controls + keyboard + swipe
      this.els.lightboxClose.addEventListener("click", () => this.closeLightbox());
      this.els.lightboxPrev.addEventListener("click", () => this.stepLightbox(-1));
      this.els.lightboxNext.addEventListener("click", () => this.stepLightbox(1));
      this.els.lightboxModal.addEventListener("click", (e) => {
        if (e.target === this.els.lightboxModal) this.closeLightbox();
      });

      document.addEventListener("keydown", (e) => {
        if (this.els.lightboxModal.classList.contains("hidden")) return;
        if (e.key === "Escape") this.closeLightbox();
        if (e.key === "ArrowLeft") this.stepLightbox(-1);
        if (e.key === "ArrowRight") this.stepLightbox(1);
      });

      let touchStartX = 0;
      this.els.lightboxModal.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      this.els.lightboxModal.addEventListener(
        "touchend",
        (e) => {
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            this.stepLightbox(deltaX > 0 ? -1 : 1);
          }
        },
        { passive: true }
      );

      // Ending Replay
      this.els.replayBtn.addEventListener("click", () => this.replayExperience());
    },

    handleReveal() {
      if (this.isRevealing) return;
      this.isRevealing = true;

      const { wish, music } = this.config;
      this.els.personalizedWish.textContent = wish.defaultGreeting;
      this.els.endingVisitorSign.textContent = "With endless love & respect — Aapke Apne 💛";

      // Start music synchronously inside tap gesture (required for mobile autoplay)
      if (window.BirthdayAudio && music.enabled !== false) {
        window.BirthdayAudio.startMusic(true);
        window.BirthdayAudio.playTapChime();
        this.syncMusicButton(!window.BirthdayAudio.isMuted);
      }

      // Wiggle then pop open gift lid + burst confetti
      this.els.giftBox.classList.add("is-opening");
      setTimeout(() => {
        this.els.giftBox.classList.remove("is-opening");
        this.els.giftBox.classList.add("is-opened");
        if (window.BirthdayEffects) {
          window.BirthdayEffects.Confetti.burst({ count: 130, originX: 0.5, originY: 0.5, spread: 1.2 });
        }
      }, 240);

      setTimeout(() => {
        this.els.welcomeScreen.classList.add("is-leaving");
      }, 540);

      setTimeout(() => {
        this.els.welcomeScreen.classList.add("hidden");
        this.els.welcomeScreen.classList.remove("is-leaving");
        if (window.BirthdayEffects) {
          window.BirthdayEffects.AmbientScene.stop();
        }

        this.els.mainContent.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "instant" });

        if (window.BirthdayEffects) {
          window.BirthdayEffects.initScrollReveal();
        }
        this.startTypewriter();
        this.startSlideshowTimer();
        this.startBackgroundFrameCycle();
      }, 1050);
    },

    syncMusicButton(isPlaying) {
      if (isPlaying) {
        this.els.musicToggle.classList.add("is-playing");
        this.els.musicToggle.setAttribute("aria-pressed", "true");
        this.els.musicStatusLabel.textContent = "Music On";
      } else {
        this.els.musicToggle.classList.remove("is-playing");
        this.els.musicToggle.setAttribute("aria-pressed", "false");
        this.els.musicStatusLabel.textContent = "Muted";
      }
    },

    /* ------------------------------------------------------------------------
       STEP 3: TYPEWRITER MESSAGE
       ------------------------------------------------------------------------ */
    startTypewriter() {
      this.stopTypewriter();
      const paragraphs = this.config.wish.messageParagraphs || [];
      this.els.typewriterText.innerHTML = "";
      this.els.typewriterCursor.classList.remove("is-done");
      this.els.skipTypewriterBtn.classList.remove("hidden");
      this.els.letterSignoff.classList.add("hidden");
      this.isTypingDone = false;

      if (
        (window.BirthdayEffects && window.BirthdayEffects.prefersReducedMotion()) ||
        paragraphs.length === 0
      ) {
        this.finishTypewriterImmediately();
        return;
      }

      let pIdx = 0;
      let charIdx = 0;
      let currentP = document.createElement("p");
      this.els.typewriterText.appendChild(currentP);

      const typeNext = () => {
        if (pIdx >= paragraphs.length) {
          this.onTypewriterComplete();
          return;
        }

        const text = paragraphs[pIdx];
        if (charIdx < text.length) {
          const ch = text.charAt(charIdx);
          currentP.textContent += ch;
          charIdx++;

          let delay = 24;
          if (ch === "," || ch === "—") delay = 110;
          else if (ch === "." || ch === "!" || ch === "?") delay = 200;

          this.typewriterTimer = window.setTimeout(typeNext, delay);
        } else {
          pIdx++;
          charIdx = 0;
          if (pIdx < paragraphs.length) {
            currentP = document.createElement("p");
            this.els.typewriterText.appendChild(currentP);
            this.typewriterTimer = window.setTimeout(typeNext, 340);
          } else {
            this.onTypewriterComplete();
          }
        }
      };

      this.typewriterTimer = window.setTimeout(typeNext, 320);
    },

    stopTypewriter() {
      if (this.typewriterTimer) {
        clearTimeout(this.typewriterTimer);
        this.typewriterTimer = null;
      }
    },

    finishTypewriterImmediately() {
      this.stopTypewriter();
      const paragraphs = this.config.wish.messageParagraphs || [];
      this.els.typewriterText.innerHTML = "";
      paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        this.els.typewriterText.appendChild(p);
      });
      this.onTypewriterComplete();
    },

    onTypewriterComplete() {
      this.isTypingDone = true;
      this.els.typewriterCursor.classList.add("is-done");
      this.els.skipTypewriterBtn.classList.add("hidden");
      this.els.letterSignoff.classList.remove("hidden");
    },

    /* ------------------------------------------------------------------------
       STEP 4: SLIDESHOW, AUTO-LOOPING GRID & LIGHTBOX
       ------------------------------------------------------------------------ */
    initGallery() {
      const { gallery } = this.config;
      const { basePhotos, gridPhotos } = buildLoopedPhotos(gallery.photos, gallery.minGridItems);
      this.basePhotos = basePhotos;
      this.gridPhotos = gridPhotos;

      // Render Slideshow Slides & Dots
      this.els.slideshowViewport.innerHTML = "";
      this.els.slideDots.innerHTML = "";

      this.basePhotos.forEach((photo, idx) => {
        const slide = document.createElement("div");
        slide.className = `slide-item${idx === 0 ? " is-active" : ""}`;
        slide.addEventListener("click", () => this.openLightbox(idx));

        const img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.alt || `Memory ${idx + 1}`;
        img.decoding = "async";
        if (idx > 1) img.loading = "lazy";
        attachImageFallback(img, `Memory ${idx + 1}`);

        const cap = document.createElement("div");
        cap.className = "slide-caption-bar";
        cap.textContent = photo.caption || "";

        slide.appendChild(img);
        slide.appendChild(cap);
        this.els.slideshowViewport.appendChild(slide);

        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `slide-dot${idx === 0 ? " is-active" : ""}`;
        dot.setAttribute("aria-label", `Go to photo ${idx + 1}`);
        dot.addEventListener("click", () => {
          this.goToSlide(idx);
          this.restartSlideshowTimer();
        });
        this.els.slideDots.appendChild(dot);
      });

      // Render Responsive Grid (automatically loops photos if few provided)
      this.els.galleryGrid.innerHTML = "";
      this.gridPhotos.forEach((photo, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "gallery-card reveal-item";
        card.setAttribute("aria-label", `Enlarge photo: ${photo.caption || idx + 1}`);
        card.addEventListener("click", () => this.openLightbox(photo.sourceIndex));

        const thumb = document.createElement("div");
        thumb.className = "gallery-thumb";

        const img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.alt || photo.caption || `Mama Ji memory ${idx + 1}`;
        img.loading = "lazy";
        img.decoding = "async";
        attachImageFallback(img, `Photo ${idx + 1}`);
        thumb.appendChild(img);

        const zoomBadge = document.createElement("span");
        zoomBadge.className = "gallery-zoom-pill";
        zoomBadge.setAttribute("aria-hidden", "true");
        zoomBadge.textContent = "⤢";

        const caption = document.createElement("div");
        caption.className = "gallery-card-caption";
        caption.textContent = photo.caption || "";

        card.appendChild(thumb);
        card.appendChild(zoomBadge);
        card.appendChild(caption);
        this.els.galleryGrid.appendChild(card);
      });
    },

    goToSlide(nextIdx) {
      const total = this.basePhotos.length;
      if (total === 0) return;
      this.slideIndex = ((nextIdx % total) + total) % total;

      const slides = this.els.slideshowViewport.querySelectorAll(".slide-item");
      const dots = this.els.slideDots.querySelectorAll(".slide-dot");

      slides.forEach((el, i) => el.classList.toggle("is-active", i === this.slideIndex));
      dots.forEach((el, i) => el.classList.toggle("is-active", i === this.slideIndex));
    },

    startSlideshowTimer() {
      this.stopSlideshowTimer();
      if (!this.isSlideshowPlaying || this.basePhotos.length <= 1) return;
      const interval = this.config.gallery.slideshowIntervalMs || 4200;
      this.slideTimer = window.setInterval(() => {
        this.goToSlide(this.slideIndex + 1);
      }, interval);
    },

    stopSlideshowTimer() {
      if (this.slideTimer) {
        clearInterval(this.slideTimer);
        this.slideTimer = null;
      }
    },

    restartSlideshowTimer() {
      if (this.isSlideshowPlaying) {
        this.startSlideshowTimer();
      }
    },

    toggleSlideshowPlay() {
      this.isSlideshowPlaying = !this.isSlideshowPlaying;
      if (this.isSlideshowPlaying) {
        this.els.slidePlayToggle.textContent = "⏸";
        this.els.slidePlayToggle.setAttribute("aria-label", "Pause slideshow");
        this.startSlideshowTimer();
      } else {
        this.els.slidePlayToggle.textContent = "▶";
        this.els.slidePlayToggle.setAttribute("aria-label", "Play slideshow");
        this.stopSlideshowTimer();
      }
    },

    openLightbox(index) {
      const total = this.basePhotos.length;
      if (total === 0) return;
      this.lightboxIndex = ((index % total) + total) % total;
      this.renderLightboxPhoto();
      this.els.lightboxModal.classList.remove("hidden");
      this.stopSlideshowTimer();
      document.body.style.overflow = "hidden";
    },

    stepLightbox(delta) {
      const total = this.basePhotos.length;
      if (total === 0) return;
      this.lightboxIndex = ((this.lightboxIndex + delta) % total + total) % total;
      this.renderLightboxPhoto();
    },

    renderLightboxPhoto() {
      const photo = this.basePhotos[this.lightboxIndex];
      this.els.lightboxImg.dataset.fallbackApplied = "";
      this.els.lightboxImg.src = photo.src;
      this.els.lightboxImg.alt = photo.alt || photo.caption || "Birthday photo";
      attachImageFallback(this.els.lightboxImg, `Memory ${this.lightboxIndex + 1}`);
      this.els.lightboxCaption.textContent = photo.caption || "";
      this.els.lightboxCounter.textContent = `${this.lightboxIndex + 1} / ${this.basePhotos.length}`;
    },

    closeLightbox() {
      this.els.lightboxModal.classList.add("hidden");
      document.body.style.overflow = "";
      this.restartSlideshowTimer();
    },

    /* ------------------------------------------------------------------------
       SCATTERED 1:1 BACKGROUND PHOTO FRAMES ACROSS THE WEBSITE
       ------------------------------------------------------------------------ */
    initBackgroundFrames() {
      const bgCfg = this.config.backgroundGallery || {};
      if (!this.els.bgPhotoStage || bgCfg.enabled === false || this.basePhotos.length === 0) {
        if (this.els.bgPhotoStage) this.els.bgPhotoStage.classList.add("hidden");
        return;
      }

      const spotCount = 10;
      const total = this.basePhotos.length;
      this.els.bgPhotoStage.innerHTML = "";
      this.bgSlots = [];

      for (let i = 0; i < spotCount; i++) {
        const photoIdx = i % total;
        const photo = this.basePhotos[photoIdx];

        const frame = document.createElement("div");
        frame.className = `bg-frame bg-spot-${i + 1}`;

        const inner = document.createElement("div");
        inner.className = "bg-frame-inner";

        const imgA = document.createElement("img");
        imgA.className = "bg-img bg-img-a is-visible";
        imgA.alt = "";
        imgA.loading = "lazy";
        imgA.decoding = "async";
        imgA.src = photo.src;

        const imgB = document.createElement("img");
        imgB.className = "bg-img bg-img-b";
        imgB.alt = "";
        imgB.loading = "lazy";
        imgB.decoding = "async";

        attachImageFallback(imgA, `Memory ${photoIdx + 1}`);
        attachImageFallback(imgB, `Memory ${photoIdx + 1}`);

        inner.appendChild(imgA);
        inner.appendChild(imgB);
        frame.appendChild(inner);
        this.els.bgPhotoStage.appendChild(frame);

        this.bgSlots.push({
          imgA,
          imgB,
          activeLayer: "a",
          photoIdx,
        });
      }
    },

    advanceBackgroundSlot(slotIndex) {
      if (!this.bgSlots.length || this.basePhotos.length <= 1) return;
      const slot = this.bgSlots[slotIndex];
      if (!slot) return;

      const total = this.basePhotos.length;
      const step = total <= 3 || total % 3 === 0 ? 1 : 3;
      slot.photoIdx = (slot.photoIdx + step) % total;
      const nextPhoto = this.basePhotos[slot.photoIdx];

      const incoming = slot.activeLayer === "a" ? slot.imgB : slot.imgA;
      const outgoing = slot.activeLayer === "a" ? slot.imgA : slot.imgB;

      incoming.dataset.fallbackApplied = "";
      incoming.src = nextPhoto.src;

      const swap = () => {
        incoming.classList.add("is-visible");
        outgoing.classList.remove("is-visible");
        slot.activeLayer = slot.activeLayer === "a" ? "b" : "a";
      };

      if (incoming.complete) {
        requestAnimationFrame(swap);
      } else {
        incoming.onload = swap;
        incoming.onerror = swap;
      }
    },

    startBackgroundFrameCycle() {
      this.stopBackgroundFrameCycle();
      const bgCfg = this.config.backgroundGallery || {};
      if (bgCfg.enabled === false || this.basePhotos.length <= 1) return;
      if (window.BirthdayEffects && window.BirthdayEffects.prefersReducedMotion()) return;

      // Cycle different scattered frames one at a time in a varied order across the site
      const order = [0, 5, 2, 8, 1, 6, 3, 9, 4, 7];
      const intervalMs = Math.max(1200, Math.round((bgCfg.cycleIntervalMs || 3800) / 2.2));
      this.bgCycleTimer = window.setInterval(() => {
        const slotIndex = order[this.bgTurn % order.length];
        this.advanceBackgroundSlot(slotIndex);
        this.bgTurn++;
      }, intervalMs);
    },

    stopBackgroundFrameCycle() {
      if (this.bgCycleTimer) {
        clearInterval(this.bgCycleTimer);
        this.bgCycleTimer = null;
      }
    },

    /* ------------------------------------------------------------------------
       ENDING & REPLAY
       ------------------------------------------------------------------------ */
    replayExperience() {
      this.isRevealing = false;
      this.stopTypewriter();
      this.stopSlideshowTimer();
      this.stopBackgroundFrameCycle();
      this.goToSlide(0);

      if (window.BirthdayCake) {
        window.BirthdayCake.reset();
      }
      if (window.BirthdayAudio) {
        window.BirthdayAudio.reset();
      }

      this.els.giftBox.classList.remove("is-opened", "is-opening");
      this.els.mainContent.classList.add("hidden");
      this.els.welcomeScreen.classList.remove("hidden", "is-leaving");

      if (window.BirthdayEffects) {
        window.BirthdayEffects.AmbientScene.start();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  };

  document.addEventListener("DOMContentLoaded", () => App.init());
})();
