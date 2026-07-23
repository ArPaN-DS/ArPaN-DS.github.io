/* ============================================================
   ARPAN MAJUMDAR — portfolio
   AI System Engineer | AI & Software Engineer | GenAI & ML Architect
   Topic-Specific Visualizers: Agentic RAG, System Eng, Data Science, Multimodal.
   ============================================================ */
(() => {
  "use strict";

  const reducedMotion = false; // ensure 60fps animation loops run in all browsers

  /* ---------- magma color ramp ---------- */
  const RAMP = [
    [0.0,  26, 16, 48],
    [0.35, 108, 63, 168],
    [0.60, 194, 65, 124],
    [0.80, 255, 122, 77],
    [1.0,  255, 196, 107],
  ];
  function magma(t) {
    t = Math.min(1, Math.max(0, t));
    for (let i = 1; i < RAMP.length; i++) {
      if (t <= RAMP[i][0]) {
        const [t0, r0, g0, b0] = RAMP[i - 1];
        const [t1, r1, g1, b1] = RAMP[i];
        const k = (t - t0) / (t1 - t0);
        return `rgb(${(r0 + (r1 - r0) * k) | 0},${(g0 + (g1 - g0) * k) | 0},${(b0 + (b1 - b0) * k) | 0})`;
      }
    }
    return "rgb(255,196,107)";
  }

  function makeNoise(seed) {
    const rand = (n) => {
      const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    return (x) => {
      const i = Math.floor(x), f = x - i;
      const u = f * f * (3 - 2 * f);
      return rand(i) * (1 - u) + rand(i + 1) * u;
    };
  }

  /* ---------- 1. GENAI & AGENTIC RAG VISUALIZER ---------- */
  function createRagVisualizer(canvas, opts) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    const nodes = [];
    const seed = opts.seed || 1;

    for (let i = 0; i < 12; i++) {
      nodes.push({
        x: (0.1 + (i / 12) * 0.8) + (Math.sin(i * 1.5 + seed) * 0.05),
        y: 0.2 + (Math.cos(i * 2.3 + seed) * 0.3 + 0.3),
        r: 3 + (i % 3),
        phase: Math.random() * Math.PI * 2
      });
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.max(1, W * dpr);
      canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);
      
      const queryX = ((t * 0.0003) % 1.2) - 0.1;

      // Draw connection lines
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * W;
          const dy = (nodes[i].y - nodes[j].y) * H;
          const dist = Math.hypot(dx, dy);
          if (dist < W * 0.3) {
            const alpha = (1 - dist / (W * 0.3)) * 0.35;
            ctx.strokeStyle = `rgba(194, 65, 124, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * W, nodes[i].y * H);
            ctx.lineTo(nodes[j].x * W, nodes[j].y * H);
            ctx.stroke();
          }
        }
      }

      // Draw vector nodes
      nodes.forEach((n, idx) => {
        const nx = n.x * W;
        const ny = (n.y + Math.sin(t * 0.0015 + n.phase) * 0.05) * H;
        const prox = Math.max(0, 1 - Math.abs((n.x - queryX) * 4));

        ctx.fillStyle = prox > 0.3 ? "rgb(255, 196, 107)" : "rgb(108, 63, 168)";
        ctx.shadowColor = prox > 0.3 ? "rgba(255, 122, 77, 0.8)" : "transparent";
        ctx.shadowBlur = prox > 0.3 ? 12 : 0;
        ctx.beginPath();
        ctx.arc(nx, ny, n.r + prox * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw query wave beam
      const qPx = queryX * W;
      const grad = ctx.createLinearGradient(qPx - 30, 0, qPx + 30, 0);
      grad.addColorStop(0, "rgba(255, 122, 77, 0)");
      grad.addColorStop(0.5, "rgba(255, 122, 77, 0.4)");
      grad.addColorStop(1, "rgba(255, 122, 77, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(qPx - 30, 0, 60, H);
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- 2. AI SYSTEM ENGINEERING & SOFTWARE VISUALIZER ---------- */
  function createSystemEngVisualizer(canvas, opts) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.max(1, W * dpr);
      canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);

      const labels = ["API", "QUEUE", "WORKER", "VRAM"];
      const count = labels.length;
      const gap = W / count;

      // Pipeline wire
      ctx.strokeStyle = "rgba(243, 238, 228, 0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gap / 2, H / 2);
      ctx.lineTo(W - gap / 2, H / 2);
      ctx.stroke();

      // Animated packet streams
      const packetPos = (t * 0.0008) % 1;
      for (let k = 0; k < 3; k++) {
        const pX = gap / 2 + ((packetPos + k * 0.33) % 1) * (W - gap);
        ctx.fillStyle = "rgb(255, 122, 77)";
        ctx.shadowColor = "rgba(255, 196, 107, 0.9)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pX, H / 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Architecture nodes
      labels.forEach((label, i) => {
        const x = gap / 2 + i * gap;
        const y = H / 2;

        ctx.fillStyle = "rgba(18, 16, 26, 0.85)";
        ctx.strokeStyle = i === 1 || i === 3 ? "rgb(255, 122, 77)" : "rgba(243, 238, 228, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - 24, y - 14, 48, 28, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgb(243, 238, 228)";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, x, y);
      });
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- 3. DATA SCIENCE & ANALYTICS VISUALIZER ---------- */
  function createDataScienceVisualizer(canvas, opts) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    const points = [];
    const seed = opts.seed || 2;

    for (let i = 0; i < 20; i++) {
      const cls = i < 10 ? 0 : 1;
      points.push({
        x: cls === 0 ? 0.15 + Math.random() * 0.35 : 0.5 + Math.random() * 0.35,
        y: cls === 0 ? 0.2 + Math.random() * 0.4 : 0.4 + Math.random() * 0.4,
        cls
      });
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.max(1, W * dpr);
      canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);

      // Decision boundary curve
      ctx.strokeStyle = "rgba(255, 196, 107, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let x = 0; x < W; x += 5) {
        const nX = x / W;
        const nY = 0.7 - Math.sin(nX * Math.PI * 1.5 + t * 0.001) * 0.25;
        if (x === 0) ctx.moveTo(x, nY * H);
        else ctx.lineTo(x, nY * H);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Scatter points
      points.forEach((p) => {
        ctx.fillStyle = p.cls === 0 ? "rgb(255, 122, 77)" : "rgb(108, 63, 168)";
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- 4. MULTIMODAL REAL-TIME VISUALIZER ---------- */
  function createMultimodalVisualizer(canvas, opts) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.max(1, W * dpr);
      canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);

      const midY = H / 2;
      const angle = (t * 0.0015) % (Math.PI * 2);

      // Facial landmark circle
      const cx = W * 0.3;
      ctx.strokeStyle = "rgba(194, 65, 124, 0.4)";
      ctx.beginPath();
      ctx.arc(cx, midY, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Audio waveform strip
      ctx.strokeStyle = "rgb(255, 196, 107)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = W * 0.55; x < W * 0.9; x += 3) {
        const y = midY + Math.sin(x * 0.15 + t * 0.004) * 12 * Math.cos(x * 0.05);
        if (x === W * 0.55) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- 5. WAVEFORM FALLBACK ---------- */
  function createWave(canvas, opts) {
    const { seed = 1, barW = 3, gap = 3, minAmp = 0.06 } = opts || {};
    const ctx = canvas.getContext("2d");
    const n1 = makeNoise(seed), n2 = makeNoise(seed * 7.31 + 5);
    let W = 0, H = 0, dpr = 1;
    let pointerX = -1, boost = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.max(1, W * dpr);
      canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);
      const step = barW + gap;
      const bars = Math.ceil(W / step);
      const mid = H / 2;
      for (let i = 0; i < bars; i++) {
        const x = i * step;
        const env = n1(i * 0.12 + t * 0.00028);
        const det = n2(i * 0.55 - t * 0.0012);
        let a = minAmp + Math.pow(env, 1.35) * 0.62 + det * 0.3 * (0.25 + env);

        if (pointerX >= 0 && boost > 0.005) {
          const d = (x - pointerX) / (W * 0.055);
          a += Math.exp(-d * d) * boost;
        }
        a = Math.min(1, a);
        const h = Math.max(1.5, a * (H * 0.92));
        ctx.fillStyle = magma(Math.min(1, a * 1.12));
        ctx.globalAlpha = 0.45 + a * 0.55;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, mid - h / 2, barW, h, Math.min(barW / 2, h / 2));
          ctx.fill();
        } else {
          ctx.fillRect(x, mid - h / 2, barW, h);
        }
      }
      ctx.globalAlpha = 1;
      boost *= 0.94;
    }

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      boost = Math.min(0.9, boost + 0.22);
    });
    canvas.addEventListener("pointerleave", () => { pointerX = -1; });

    resize();
    return { draw, resize, get active() { return boost > 0.005; } };
  }

  /* ---------- hero wave & card topic visualizers ---------- */
  const heroCanvas = document.getElementById("heroWave");
  const vizEntries = [];

  if (heroCanvas) {
    const heroWave = createWave(heroCanvas, { seed: 3, barW: 3, gap: 3 });
    vizEntries.push({ canvas: heroCanvas, viz: heroWave, always: true, visible: true });
  }

  document.querySelectorAll(".card__viz").forEach((canvas) => {
    const type = canvas.dataset.viz || "rag";
    const seed = parseFloat(canvas.closest(".card")?.dataset.seed || "1");
    let viz = null;

    if (type === "rag") viz = createRagVisualizer(canvas, { seed });
    else if (type === "system") viz = createSystemEngVisualizer(canvas, { seed });
    else if (type === "datascience") viz = createDataScienceVisualizer(canvas, { seed });
    else if (type === "multimodal") viz = createMultimodalVisualizer(canvas, { seed });
    else viz = createWave(canvas, { seed });

    const card = canvas.closest(".card");
    const entry = { canvas, viz, always: false, hovered: false, visible: true };
    if (card) {
      card.addEventListener("pointerenter", () => { entry.hovered = true; });
      card.addEventListener("pointerleave", () => { entry.hovered = false; });
    }
    viz.draw(seed * 1000);
    vizEntries.push(entry);
  });

  const vis = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const w = vizEntries.find((w) => w.canvas === e.target);
      if (w) w.visible = e.isIntersecting;
    });
  }, { rootMargin: "80px" });
  vizEntries.forEach((w) => vis.observe(w.canvas));

  let last = 0;
  function loop(t) {
    if (t - last > 24) {
      last = t;
      const has3d = document.body.classList.contains("has-3d");
      vizEntries.forEach((w) => {
        if (!w.visible) return;
        if (has3d && w.canvas === heroCanvas) return;
        w.viz.draw(t);
      });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.addEventListener("resize", () => {
    vizEntries.forEach((w) => { w.viz.resize(); w.viz.draw(performance.now()); });
  }, { passive: true });

  /* ---------- ambient cursor spotlight ---------- */
  const spotlight = document.getElementById("spotlight");
  if (spotlight) {
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let spotX = mouseX, spotY = mouseY;
    window.addEventListener("pointermove", (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
    }, { passive: true });

    function updateSpotlight() {
      spotX += (mouseX - spotX) * 0.12;
      spotY += (mouseY - spotY) * 0.12;
      spotlight.style.transform = `translate3d(${spotX}px, ${spotY}px, 0)`;
      requestAnimationFrame(updateSpotlight);
    }
    requestAnimationFrame(updateSpotlight);
  }

  /* ---------- 3D perspective card tilt ---------- */
  document.querySelectorAll(".card, .service, .pub").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -6;
      const rotateY = ((x - cx) / cx) * 6;
      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    });
  });

  /* ---------- toast notification ---------- */
  const toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2800);
  }

  const emailLink = document.getElementById("contactEmailLink");
  if (emailLink) {
    emailLink.addEventListener("click", (e) => {
      if (navigator.clipboard) {
        e.preventDefault();
        navigator.clipboard.writeText("arpanmajumdar952@gmail.com").then(() => {
          showToast("Copied arpanmajumdar952@gmail.com to clipboard! 📋");
        });
      }
    });
  }

  const resumeLink = document.getElementById("resumeLink");
  if (resumeLink) {
    resumeLink.addEventListener("click", () => {
      showToast("Downloading Arpan's Résumé PDF... 📄");
    });
  }

  /* ---------- animated stat counter ---------- */
  const statElements = document.querySelectorAll(".stat__n");
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.textContent.trim();
        const num = parseFloat(text.replace(/[^0-9.]/g, ""));
        if (!isNaN(num) && num > 0) {
          let current = 0;
          const step = num / 30;
          const timer = setInterval(() => {
            current += step;
            if (current >= num) {
              current = num;
              clearInterval(timer);
            }
            if (text.includes("%")) el.innerHTML = Math.round(current) + "%";
            else if (text.includes("+")) el.innerHTML = Math.round(current) + "+";
            else el.innerHTML = Math.round(current);
          }, 30);
        }
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statElements.forEach((el) => statObserver.observe(el));

  /* ---------- live AI systems lab tabs ---------- */
  const labTabs = document.querySelectorAll(".lab__tab");
  const labRagDisplay = document.getElementById("labRagDisplay");
  const labVoiceDisplay = document.getElementById("labVoiceDisplay");
  const labRadarDisplay = document.getElementById("labRadarDisplay");

  labTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      labTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      const mode = tab.dataset.lab;
      if (labRagDisplay) labRagDisplay.style.display = mode === "rag" ? "flex" : "none";
      if (labVoiceDisplay) labVoiceDisplay.style.display = mode === "system" ? "block" : "none";
      if (labRadarDisplay) labRadarDisplay.style.display = mode === "ml" ? "flex" : "none";
    });
  });

  /* ---------- project category filter bar ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".work .card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      const category = btn.dataset.filter;
      projectCards.forEach((card) => {
        const cardCat = card.dataset.category || "";
        if (category === "all" || cardCat.includes(category)) {
          card.style.display = "block";
          setTimeout(() => { card.style.opacity = "1"; card.style.transform = "none"; }, 50);
        } else {
          card.style.opacity = "0";
          card.style.transform = "scale(0.95)";
          setTimeout(() => { card.style.display = "none"; }, 250);
        }
      });
    });
  });

  /* ---------- project deep dive modal ---------- */
  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalContent = document.getElementById("modalContent");

  const PROJECT_DETAILS = {
    "Neuro-Symbolic Agentic RAG": {
      category: "GenAI & AI System Architecture",
      tagline: "Autonomous dual-LLM research framework executing ReAct reasoning loops over thousands of enterprise records with verified source attribution.",
      architecture: [
        "Dual-LLM Reasoning Loop: Qwen-32B AWQ reasoning agent paired with DeepSeek-R1-7B critic model on GPU/CPU for self-correcting logic.",
        "3-Stage Hybrid Retrieval: BGE-M3 dense + sparse vector embeddings indexed on Milvus with HNSW metric and BGE-Reranker-v2-M3.",
        "Production System Infrastructure: Django streaming NDJSON endpoints, CUDA memory cache clearing, and ReAct tool abstractions.",
        "Query Cognition Layer: Intent classification (Comparison, Timeline, Fact-Lookup) with auto-expanding contextual chunk boundaries."
      ],
      metrics: ["1000s Records Searched <1s", "0% Hallucinations via Critic Logic", "Sub-Second Hybrid Search Latency"]
    },
    "AI Interview System": {
      category: "AI & Software Engineering",
      tagline: "Real-time multimodal conversational system with sub-200ms perceptual latency, adaptive follow-ups, and automated candidate evaluations.",
      architecture: [
        "Async TaskGroup Orchestrator: Concurrent execution of STT, speculative vector RAG pre-fetching, and vision proctoring via FastAPI WebSockets.",
        "Consolidated Reasoning Engine: Fuses audio forensics, text linguistic cues, and Gemini Vision gaze/gesture analysis into evaluation rubrics.",
        "Vector Memory Database: Milvus COSINE HNSW index over resumes, job descriptions, and candidate QA history.",
        "Production Database & Telephony: PostgreSQL 9-table schema, psycopg2 connection pooling, and ReportLab PDF compilation."
      ],
      metrics: ["<200ms Voice-to-Voice Latency", "100% Automated Candidate Rubrics", "94% Recruiter Satisfaction Score"]
    },
    "Swar Chihnayan": {
      category: "AI System Engineering & Forensics",
      tagline: "Offline-first forensic speaker recognition pipeline processing multi-hour noisy audio files with zero false-match tolerance.",
      architecture: [
        "Dual-Pass Scanning: Sparse 600s chunking first pass + dense 1.5s sliding window second pass reducing processing time from 8 hours to 30 mins.",
        "Strict Validator Algorithm: Enforces dynamic noise floor thresholds mathematically guaranteeing 0 false positive matches in court.",
        "Async Microservice Backend: Django REST + Celery background workers + Redis queue handling concurrent multi-target batch processing.",
        "Evidentiary Report Compiler: Automated ReportLab PDF generator compiling isolated audio WAV clips and precise JSON timestamp logs."
      ],
      metrics: ["93% Faster Investigation Time", "0 False Positive Matches in Court", "Multi-Hour Wiretap Scalability"]
    },
    "Enterprise Credit Risk Engine": {
      category: "Data Science & ML Engineering",
      tagline: "Production machine learning system scoring 200,000+ commercial invoices for default risk with 93% accuracy live on AWS.",
      architecture: [
        "Data Engineering Pipeline: Automated ingestion, cleaning, and ratio telemetry extraction across 200,000+ commercial invoices.",
        "Supervised ML Modeling: Scikit-learn gradient boosting & random forest models trained with cost-sensitive loss functions.",
        "Cloud Infrastructure: Containerized scoring microservices deployed on AWS with automated model health monitoring.",
        "Interpretable Risk Output: Granular default risk probability scores and feature attribution breakdown for financial underwriters."
      ],
      metrics: ["200,000+ Invoices Scored Live", "93% Default Classification Accuracy", "Deployed Live on AWS Cloud"]
    },
    "Face_Meet": {
      category: "Real-Time Multimodal Systems",
      tagline: "Real-time multimodal meeting intelligence platform fusing audio emotion, face authenticity, and synthetic threat detection over WebSockets.",
      architecture: [
        "Streaming Media Pipeline: Django Channels + LiveKit audio/video track subscription streaming 48kHz frames into analysis tensors.",
        "Multimodal Anti-Spoofing: WavLM speech deepfake model paired with Vision Transformer (ViT) face texture inspection.",
        "Temporal Score Fusion: 5-step sliding window smoothing window reducing false-positive spikes during network packet loss.",
        "Live Risk Alerting: Real-time LOW / MEDIUM / CRITICAL risk broadcasted directly to meeting host web interface."
      ],
      metrics: ["3 Live AI Checks per Speaker", "<2s Speech-to-Verdict Stream Latency", "98.7% Synthetic Detection"]
    },
    "LLM Sustainability Pipeline": {
      category: "GenAI & Data Engineering",
      tagline: "Automated GPT-4o data extraction pipeline processing 40,000+ web documents per run into structured sustainability data.",
      architecture: [
        "Multi-Format Ingestion Engine: Python pipeline ingesting HTML, PDF, and DOCX web filings across global enterprise domains.",
        "LLM Extraction & Validation: Structured Pydantic JSON schema parsing with automated retries and hallucination verification.",
        "Database Persistence: Clean ESG metrics normalized and written directly to PostgreSQL databases for compliance auditing.",
        "Resilient System Design: Dockerized execution with rate-limit throttling and comprehensive logging telemetry."
      ],
      metrics: ["40,000+ Web Documents / Run", "100% Structured Schema Compliance", "Automated ESG Auditing"]
    }
  };

  function openModal(title) {
    if (!modal || !modalContent) return;
    const details = PROJECT_DETAILS[title] || {
      category: "AI & System Engineering",
      tagline: "Deep technical architecture and performance benchmark information.",
      architecture: ["End-to-end design from model training to backend microservices."],
      metrics: ["High Reliability", "Production Grade"]
    };

    modalContent.innerHTML = `
      <p class="section__label mono" style="color:var(--gold); margin-bottom:0.6rem;">${details.category}</p>
      <h2 style="font-size: clamp(1.8rem, 3.5vw, 2.4rem); font-weight:700; margin-bottom:1rem;">${title}</h2>
      <p style="color:var(--muted); font-size:1.05rem; margin-bottom:1.8rem; line-height:1.6;">${details.tagline}</p>
      
      <div style="border-top:1px solid var(--line); padding-top:1.5rem; margin-bottom:1.5rem;">
        <h4 class="mono" style="color:var(--ember); margin-bottom:1rem;">SYSTEM ARCHITECTURE & PIPELINE</h4>
        <ul style="list-style:none; display:flex; flex-direction:column; gap:0.8rem; color:var(--text); font-size:0.95rem;">
          ${details.architecture.map((item) => `<li style="position:relative; padding-left:1.4rem;"><span style="position:absolute; left:0; color:var(--gold);">▸</span>${item}</li>`).join("")}
        </ul>
      </div>

      <div style="border-top:1px solid var(--line); padding-top:1.5rem;">
        <h4 class="mono" style="color:var(--ember); margin-bottom:1rem;">KEY BENCHMARKS & METRICS</h4>
        <div style="display:flex; flex-wrap:wrap; gap:0.8rem;">
          ${details.metrics.map((m) => `<span class="mono" style="background:rgba(255,122,77,0.12); border:1px solid var(--ember); color:var(--gold); padding:0.4rem 0.9rem; border-radius:6px;">${m}</span>`).join("")}
        </div>
      </div>
    `;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.dataset.title || card.querySelector(".card__title")?.textContent.trim();
      if (title) openModal(title);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("is-open")) closeModal();
  });

  /* ---------- floating back to top button ---------- */
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 400) backToTop.classList.add("is-visible");
      else backToTop.classList.remove("is-visible");
    }, { passive: true });

    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- scroll & nav link active spy ---------- */
  const nav = document.getElementById("nav");
  const bar = document.getElementById("progressBar");
  const veil = document.getElementById("veil");
  const hero = document.querySelector(".hero");
  const contact = document.getElementById("contact");
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (nav) nav.classList.toggle("is-scrolled", y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

      if (veil && hero && contact) {
        const heroEnd = hero.offsetTop + hero.offsetHeight;
        const fadeIn = Math.min(1, Math.max(0, (y - heroEnd * 0.35) / (heroEnd * 0.45)));
        const contactNear = Math.min(1, Math.max(0, (y + vh - contact.offsetTop) / (vh * 0.8)));
        veil.style.opacity = (0.88 * fadeIn * (1 - 0.85 * contactNear)).toFixed(3);
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        revealer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

  const links = [...document.querySelectorAll(".nav__links a")];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* ---------- IST clock ---------- */
  const clock = document.getElementById("clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "Asia/Kolkata",
    });
    const tick = () => { clock.textContent = "LOCAL " + fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- THEME MANAGER (LIGHT/DARK + SYSTEM AUTO-DETECT) ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)");

  function updateThemeUI(isLight) {
    if (isLight) {
      document.body.classList.add("theme-light");
      if (themeIcon) themeIcon.textContent = "🌙";
      if (themeLabel) themeLabel.textContent = "Dark";
    } else {
      document.body.classList.remove("theme-light");
      if (themeIcon) themeIcon.textContent = "☀️";
      if (themeLabel) themeLabel.textContent = "Light";
    }
  }

  function initTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      updateThemeUI(true);
    } else if (savedTheme === "dark") {
      updateThemeUI(false);
    } else {
      // Respect system OS preference if no manual override
      updateThemeUI(systemPrefersLight.matches);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isCurrentlyLight = document.body.classList.contains("theme-light");
      const nextLight = !isCurrentlyLight;
      updateThemeUI(nextLight);
      localStorage.setItem("theme", nextLight ? "light" : "dark");
      showToast(nextLight ? "Switched to Light Mode ☀️" : "Switched to Dark Mode 🌙");
    });
  }

  systemPrefersLight.addEventListener("change", (e) => {
    if (!localStorage.getItem("theme")) {
      updateThemeUI(e.matches);
    }
  });

  initTheme();
})();
