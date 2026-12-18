/**
 * ============================================================================
 *  VISUAL EFFECTS — AMBIENT WELCOME PARTICLES, CONFETTI, BALLOONS & REVEAL
 * ============================================================================
 */

(function () {
  "use strict";

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. WELCOME SCREEN AMBIENT BACKGROUND (Floating Balloons + Sparkles/Stars)
     -------------------------------------------------------------------------- */
  const AmbientScene = {
    canvas: null,
    ctx: null,
    rafId: null,
    running: false,
    particles: [],
    balloons: [],

    init(canvas) {
      if (!canvas) return;
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.resize();
      this.seed();

      window.addEventListener("resize", () => {
        if (this.running) this.resize();
      });
    },

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = w;
      this.height = h;
    },

    seed() {
      const w = this.width || window.innerWidth;
      const h = this.height || window.innerHeight;
      const starCount = w < 600 ? 34 : 52;
      const balloonCount = w < 600 ? 7 : 11;
      const colors = [
        "rgba(244, 212, 131, 0.25)",
        "rgba(218, 92, 122, 0.26)",
        "rgba(255, 244, 218, 0.2)",
        "rgba(212, 160, 56, 0.24)",
      ];

      this.particles = Array.from({ length: starCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.2,
        vy: 0.16 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
      }));

      this.balloons = Array.from({ length: balloonCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        rx: 14 + Math.random() * 14,
        ry: 18 + Math.random() * 16,
        vy: 0.24 + Math.random() * 0.32,
        swayOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    },

    start() {
      if (!this.canvas || this.running) return;
      this.running = true;
      this.resize();
      if (prefersReducedMotion()) {
        this.drawFrame(true);
        return;
      }
      const loop = () => {
        if (!this.running) return;
        this.drawFrame(false);
        this.rafId = requestAnimationFrame(loop);
      };
      loop();
    },

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    },

    drawFrame(isStatic) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      // Soft floating balloons
      for (const b of this.balloons) {
        if (!isStatic) {
          b.y -= b.vy;
          b.swayOffset += 0.012;
          if (b.y < -b.ry * 2 - 40) {
            b.y = h + b.ry * 2 + 20;
            b.x = Math.random() * w;
          }
        }
        const bx = b.x + Math.sin(b.swayOffset) * 10;

        // Balloon string
        ctx.beginPath();
        ctx.moveTo(bx, b.y + b.ry);
        ctx.quadraticCurveTo(bx + 5, b.y + b.ry + 18, bx - 2, b.y + b.ry + 36);
        ctx.strokeStyle = "rgba(255, 236, 195, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Balloon body
        ctx.beginPath();
        ctx.ellipse(bx, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();

        // Soft highlight
        ctx.beginPath();
        ctx.ellipse(bx - b.rx * 0.3, b.y - b.ry * 0.3, b.rx * 0.22, b.ry * 0.32, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.fill();
      }

      // Twinkling golden sparkles & stars
      for (const p of this.particles) {
        if (!isStatic) {
          p.y -= p.vy;
          p.phase += p.twinkleSpeed;
          if (p.y < -10) {
            p.y = h + 10;
            p.x = Math.random() * w;
          }
        }
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 220, 145, ${alpha.toFixed(2)})`;
        ctx.fill();
      }
    },
  };

  /* --------------------------------------------------------------------------
     2. CONFETTI CELEBRATION BURST ENGINE
     -------------------------------------------------------------------------- */
  const Confetti = {
    canvas: null,
    ctx: null,
    pieces: [],
    rafId: null,

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    burst({ count = 110, originX = 0.5, originY = 0.45, spread = 1 } = {}) {
      if (!this.canvas || !this.ctx || prefersReducedMotion()) return;
      this.resize();

      const palette = [
        "#f4d483",
        "#d4a038",
        "#9d1b3d",
        "#fff5e1",
        "#ff7a98",
        "#ffd166",
      ];

      const ox = this.width * originX;
      const oy = this.height * originY;

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45 * spread;
        const speed = 5 + Math.random() * 11;
        this.pieces.push({
          x: ox + (Math.random() - 0.5) * 40,
          y: oy + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 6 + Math.random() * 6,
          h: 9 + Math.random() * 7,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          color: palette[Math.floor(Math.random() * palette.length)],
          isCircle: Math.random() < 0.28,
          life: 0,
          maxLife: 150 + Math.random() * 90,
        });
      }

      if (!this.rafId) {
        this.animate();
      }
    },

    animate() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.pieces.length - 1; i >= 0; i--) {
        const p = this.pieces[i];
        p.life++;
        p.vy += 0.22; // gentle gravity
        p.vx *= 0.99; // air drag
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        const fade = p.life > p.maxLife - 35 ? Math.max(0, (p.maxLife - p.life) / 35) : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;

        if (p.isCircle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();

        if (p.life >= p.maxLife || p.y > this.height + 60) {
          this.pieces.splice(i, 1);
        }
      }

      if (this.pieces.length > 0) {
        this.rafId = requestAnimationFrame(() => this.animate());
      } else {
        ctx.clearRect(0, 0, this.width, this.height);
        this.rafId = null;
      }
    },
  };

  /* --------------------------------------------------------------------------
     3. FLOATING CELEBRATION BALLOONS (AFTER BLOWING CANDLES)
     -------------------------------------------------------------------------- */
  function launchBalloons(container, count = 16) {
    if (!container || prefersReducedMotion()) return;
    container.innerHTML = "";

    const colors = [
      "linear-gradient(145deg, #f9dc8b, #c78b1e)",
      "linear-gradient(145deg, #b8244b, #6a0f28)",
      "linear-gradient(145deg, #ff8ba7, #c93d64)",
      "linear-gradient(145deg, #fff5df, #dfbe7e)",
      "linear-gradient(145deg, #e56b6f, #9e2a2b)",
    ];

    for (let i = 0; i < count; i++) {
      const b = document.createElement("div");
      b.className = "floating-balloon";
      const left = 4 + Math.random() * 90;
      const delay = Math.random() * 1.6;
      const dur = 5.4 + Math.random() * 2.6;
      const sway = (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 26);

      b.style.left = `${left}%`;
      b.style.background = colors[i % colors.length];
      b.style.animationDelay = `${delay}s`;
      b.style.setProperty("--dur", `${dur}s`);
      b.style.setProperty("--sway", `${sway}px`);

      container.appendChild(b);
      setTimeout(() => b.remove(), (delay + dur + 0.4) * 1000);
    }
  }

  /* --------------------------------------------------------------------------
     4. INTERSECTION OBSERVER FOR SCROLL REVEALS
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal-item");
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  window.BirthdayEffects = {
    AmbientScene,
    Confetti,
    launchBalloons,
    initScrollReveal,
    prefersReducedMotion,
  };
})();
