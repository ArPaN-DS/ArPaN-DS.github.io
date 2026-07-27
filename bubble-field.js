/* ============================================================
   Seeing-Theory Exact Ring Physics Bubble Engine
   - Open Hollow Bubble Ring Formation around Central Text
   - Vibrant Seeing-Theory Color Palette
   - Direct Mouse Repulsion (Parts bubbles around cursor)
   - Clean Floating Text + "Start" Button Overlay
   - Explosive Burst Transition on "Start" Click
   ============================================================ */
(() => {
  "use strict";

  const introEl = document.getElementById("bubbleIntro");
  const canvas = document.getElementById("bubbleCanvas");
  const startBtn = document.getElementById("startIntroBtn");
  const bubbleToggle = document.getElementById("bubbleModeToggle");
  if (!introEl || !canvas || !startBtn) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationFrameId = null;
  let isDispersing = false;
  let isClosed = false;
  let disperseStartTime = 0;

  // Direct mouse tracking
  const mouse = {
    x: -9999,
    y: -9999,
    active: false
  };

  // Exact Seeing-Theory Muted/Vibrant Color Palette
  const PALETTE = [
    { r: 42,  g: 157, b: 143 }, // Teal
    { r: 231, g: 111, b: 81  }, // Coral / Terracotta
    { r: 244, g: 162, b: 97  }, // Sandy Gold
    { r: 233, g: 196, b: 106 }, // Warm Yellow
    { r: 198, g: 65,  b: 95  }, // Soft Magenta
    { r: 58,  g: 125, b: 180 }, // Soft Blue
    { r: 145, g: 85,  b: 165 }  // Muted Purple
  ];

  // Pre-render glass bubble sprites to offscreen canvases for GPU acceleration
  const SPRITES = PALETTE.map((color) => {
    const size = 128;
    const offCanvas = document.createElement("canvas");
    offCanvas.width = size;
    offCanvas.height = size;
    const offCtx = offCanvas.getContext("2d");

    const radius = size * 0.45;
    const cx = size / 2;
    const cy = size / 2;

    const gradX = cx - radius * 0.28;
    const gradY = cy - radius * 0.28;

    const grad = offCtx.createRadialGradient(
      gradX, gradY, radius * 0.08,
      cx, cy, radius
    );

    const { r, g, b } = color;
    grad.addColorStop(0, `rgba(255, 255, 255, 0.95)`);
    grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.92)`);
    grad.addColorStop(0.85, `rgba(${Math.max(0, r - 35)}, ${Math.max(0, g - 35)}, ${Math.max(0, b - 35)}, 0.85)`);
    grad.addColorStop(1, `rgba(${Math.max(0, r - 50)}, ${Math.max(0, g - 50)}, ${Math.max(0, b - 50)}, 0.65)`);

    offCtx.fillStyle = grad;
    offCtx.beginPath();
    offCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    offCtx.fill();

    offCtx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    offCtx.lineWidth = 1.8;
    offCtx.stroke();

    return offCanvas;
  });

  class Bubble {
    constructor(cx, cy, isMobile) {
      this.reset(cx, cy, isMobile);
    }

    reset(cx, cy, isMobile) {
      const radiusMin = isMobile ? 8 : 10;
      const radiusMax = isMobile ? 24 : 32;
      this.radius = radiusMin + Math.random() * (radiusMax - radiusMin);

      // Spawn in a surrounding ring pattern around center
      const angle = Math.random() * Math.PI * 2;
      const targetR = Math.min(width || 1200, height || 800) * 0.38;
      const ringDist = targetR + (Math.random() - 0.4) * 160;
      
      this.x = cx + Math.cos(angle) * ringDist;
      this.y = cy + Math.sin(angle) * ringDist;

      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;

      this.mass = this.radius * this.radius;
      this.spriteIdx = Math.floor(Math.random() * SPRITES.length);
      this.alpha = 0.85 + Math.random() * 0.15;

      this.phase = Math.random() * Math.PI * 2;
      this.floatSpeed = 0.0006 + Math.random() * 0.0012;
    }

    update(cx, cy, mouse, isDispersing) {
      if (isDispersing) {
        const dx = this.x - cx;
        const dy = this.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const force = 18 + Math.random() * 14;
        this.vx += (dx / dist) * force * 0.08;
        this.vy += (dy / dist) * force * 0.08;

        this.x += this.vx;
        this.y += this.vy;
        this.alpha = Math.max(0, this.alpha - 0.025);
        this.radius *= 1.01;
        return;
      }

      // 1. Seeing-Theory Ring Formation Force (Pulls/Pushes bubbles into hollow ring)
      const dxCenter = this.x - cx;
      const dyCenter = this.y - cy;
      const distCenter = Math.hypot(dxCenter, dyCenter) || 1;
      const targetRingR = Math.min(width, height) * 0.38;
      const ringDiff = distCenter - targetRingR;

      // Restoring force towards target ring radius
      const ringPull = -ringDiff * 0.00018;
      this.vx += (dxCenter / distCenter) * ringPull;
      this.vy += (dyCenter / distCenter) * ringPull;

      // 2. Direct Mouse Repulsion Force (Deflects away from cursor)
      if (mouse.active) {
        const dxMouse = this.x - mouse.x;
        const dyMouse = this.y - mouse.y;
        const distMouse = Math.hypot(dxMouse, dyMouse);
        const repelRadius = 180;

        if (distMouse < repelRadius && distMouse > 0) {
          const factor = (1 - distMouse / repelRadius);
          const force = factor * factor * 4.5;
          this.vx += (dxMouse / distMouse) * force;
          this.vy += (dyMouse / distMouse) * force;
        }
      }

      // 3. Ambient float
      this.phase += this.floatSpeed;
      this.vx += Math.cos(this.phase) * 0.04;
      this.vy += Math.sin(this.phase) * 0.04;

      // Friction / Damping
      this.vx *= 0.95;
      this.vy *= 0.95;

      // Position integration
      this.x += this.vx;
      this.y += this.vy;

      // Soft Wall Bounce
      const margin = this.radius;
      if (this.x < margin) { this.x = margin; this.vx *= -0.7; }
      if (this.x > width - margin) { this.x = width - margin; this.vx *= -0.7; }
      if (this.y < margin) { this.y = margin; this.vy *= -0.7; }
      if (this.y > height - margin) { this.y = height - margin; this.vy *= -0.7; }
    }

    draw(ctx) {
      if (this.alpha <= 0) return;
      ctx.save();
      if (this.alpha < 1) ctx.globalAlpha = this.alpha;

      const sprite = SPRITES[this.spriteIdx];
      const d = this.radius * 2;
      ctx.drawImage(sprite, this.x - this.radius, this.y - this.radius, d, d);

      ctx.restore();
    }
  }

  let bubbles = [];

  function resolveCollisions() {
    const len = bubbles.length;
    for (let i = 0; i < len; i++) {
      for (let j = i + 1; j < len; j++) {
        const b1 = bubbles[i];
        const b2 = bubbles[j];
        const dx = b2.x - b1.x;
        const dy = b2.y - b1.y;
        const dist = Math.hypot(dx, dy);
        const minDist = b1.radius + b2.radius + 2;

        if (dist < minDist && dist > 0) {
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;

          const totalMass = b1.mass + b2.mass;
          b1.x -= nx * overlap * (b2.mass / totalMass);
          b1.y -= ny * overlap * (b2.mass / totalMass);
          b2.x += nx * overlap * (b1.mass / totalMass);
          b2.y += ny * overlap * (b1.mass / totalMass);

          const kx = b1.vx - b2.vx;
          const ky = b1.vy - b2.vy;
          const p = 1.8 * (nx * kx + ny * ky) / totalMass;

          b1.vx -= p * b2.mass * nx * 0.5;
          b1.vy -= p * b2.mass * ny * 0.5;
          b2.vx += p * b1.mass * nx * 0.5;
          b2.vy += p * b1.mass * ny * 0.5;
        }
      }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, width * dpr);
    canvas.height = Math.max(1, height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = width <= 768;
    const count = isMobile ? 130 : 230;

    if (bubbles.length === 0) {
      for (let i = 0; i < count; i++) {
        bubbles.push(new Bubble(width / 2, height / 2, isMobile));
      }
    }
  }

  function animate(timestamp) {
    if (isClosed) return;

    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    if (!isDispersing) {
      resolveCollisions();
    }

    for (let i = 0; i < bubbles.length; i++) {
      bubbles[i].update(cx, cy, mouse, isDispersing);
      bubbles[i].draw(ctx);
    }

    if (isDispersing) {
      if (!disperseStartTime) disperseStartTime = timestamp;
      const elapsed = timestamp - disperseStartTime;
      if (elapsed > 750) {
        finishExit();
        return;
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  function startExperience() {
    if (isDispersing) return;
    isDispersing = true;
    disperseStartTime = 0;

    introEl.classList.add("bubble-intro--exit");
  }

  function finishExit() {
    isClosed = true;
    introEl.style.display = "none";
    introEl.setAttribute("aria-hidden", "true");
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
  }

  function reopenIntro() {
    isClosed = false;
    isDispersing = false;
    introEl.style.display = "flex";
    introEl.removeAttribute("aria-hidden");
    introEl.classList.remove("bubble-intro--exit");

    const isMobile = width <= 768;
    bubbles = [];
    const count = isMobile ? 130 : 230;
    for (let i = 0; i < count; i++) {
      bubbles.push(new Bubble(width / 2, height / 2, isMobile));
    }

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(animate);
  }

  // Pointer Events
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    mouse.active = false;
  });

  window.addEventListener("resize", resize, { passive: true });

  startBtn.addEventListener("click", startExperience);

  introEl.addEventListener("click", (e) => {
    if (e.target === introEl || e.target === canvas) {
      startExperience();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!isClosed && (e.key === "Enter" || e.key === " ")) {
      startExperience();
    }
  });

  if (bubbleToggle) {
    bubbleToggle.addEventListener("click", () => {
      reopenIntro();
    });
  }

  resize();
  animationFrameId = requestAnimationFrame(animate);

})();
