/* ============================================================
   ARPAN MAJUMDAR — portfolio & engineering platform
   Identity: "AI that listens, reasons, and scales in production"
   Topic-Specific Visualizers: Agentic RAG, System Eng, Speech AI, ML, Multimodal.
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

      nodes.forEach((n) => {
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

  /* ---------- 2. AI SYSTEM ENGINEERING VISUALIZER ---------- */
  function createSystemEngVisualizer(canvas) {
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

      const labels = ["INGRESS", "QUEUE", "WORKER", "VRAM"];
      const count = labels.length;
      const gap = W / count;

      ctx.strokeStyle = "rgba(243, 238, 228, 0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gap / 2, H / 2);
      ctx.lineTo(W - gap / 2, H / 2);
      ctx.stroke();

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

      labels.forEach((label, i) => {
        const x = gap / 2 + i * gap;
        const y = H / 2;

        ctx.fillStyle = "rgba(18, 16, 26, 0.85)";
        ctx.strokeStyle = i === 1 || i === 3 ? "rgb(255, 122, 77)" : "rgba(243, 238, 228, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - 26, y - 14, 52, 28, 6);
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

  /* ---------- 3. SPEECH & VOICE AI VISUALIZER ---------- */
  function createSpeechVisualizer(canvas) {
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

      const bars = 24;
      const bw = (W * 0.7) / bars;
      const startX = (W - bars * bw) / 2;

      for (let i = 0; i < bars; i++) {
        const h = Math.abs(Math.sin(t * 0.003 + i * 0.4) * Math.cos(i * 0.2)) * (H * 0.6) + 4;
        const x = startX + i * bw;
        const y = (H - h) / 2;

        ctx.fillStyle = magma(i / bars);
        ctx.beginPath();
        ctx.roundRect(x + 2, y, bw - 4, h, 3);
        ctx.fill();
      }
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- 4. ML & DATA SCIENCE VISUALIZER ---------- */
  function createMlVisualizer(canvas, opts) {
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    const points = [];
    const seed = opts.seed || 2;

    for (let i = 0; i < 20; i++) {
      const cls = i < 10 ? 0 : 1;
      points.push({
        x: cls === 0 ? 0.15 + Math.random() * 0.35 : 0.5 + Math.random() * 0.35,
        y: cls === 0 ? 0.5 + Math.random() * 0.35 : 0.15 + Math.random() * 0.35,
        cls: cls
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

    function draw() {
      if (!W || !H) resize();
      ctx.clearRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(255, 122, 77, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, H * 0.8);
      ctx.lineTo(W, H * 0.2);
      ctx.stroke();
      ctx.setLineDash([]);

      points.forEach((p) => {
        ctx.fillStyle = p.cls === 0 ? "rgb(108, 63, 168)" : "rgb(255, 196, 107)";
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    resize();
    return { draw, resize, active: true };
  }

  /* ---------- CARD VISUALIZERS DISPATCHER ---------- */
  const cardVisualizers = [];
  document.querySelectorAll(".card__viz").forEach((canvas, idx) => {
    const type = canvas.dataset.viz || "rag";
    const seed = idx + 1;
    let viz;

    if (type === "rag" || type === "genai") viz = createRagVisualizer(canvas, { seed });
    else if (type === "system") viz = createSystemEngVisualizer(canvas);
    else if (type === "speech") viz = createSpeechVisualizer(canvas);
    else if (type === "ml" || type === "datascience") viz = createMlVisualizer(canvas, { seed });
    else viz = createSpeechVisualizer(canvas);

    if (viz) cardVisualizers.push(viz);
  });

  /* ---------- GLOBAL ANIMATION LOOP ---------- */
  function renderLoop(t) {
    cardVisualizers.forEach((v) => {
      if (v.active && v.draw) v.draw(t);
    });
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  /* ---------- SPOTLIGHT MOUSE TRACKER ---------- */
  const spotlight = document.getElementById("spotlight");
  if (spotlight) {
    window.addEventListener("pointermove", (e) => {
      spotlight.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)`;
    }, { passive: true });
  }

  /* ---------- CARD 3D TILT & ILLUMINATION ---------- */
  const cards = document.querySelectorAll(".card, .service, .offering-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "none";
    });
  });

  /* ---------- LIVE AI SYSTEMS LAB TABS & TYPEWRITER ---------- */
  const labTabs = document.querySelectorAll(".lab__tab");
  const labRagDisplay = document.getElementById("labRagDisplay");
  const labVoiceDisplay = document.getElementById("labVoiceDisplay");
  const labVoiceSimDisplay = document.getElementById("labVoiceSimDisplay");
  const labRadarDisplay = document.getElementById("labRadarDisplay");
  const ragTypedQuery = document.getElementById("ragTypedQuery");

  let typeInterval = null;
  function typeWriterEffect(text) {
    if (!ragTypedQuery) return;
    clearInterval(typeInterval);
    ragTypedQuery.textContent = "";
    let i = 0;
    typeInterval = setInterval(() => {
      if (i < text.length) {
        ragTypedQuery.textContent += text.charAt(i);
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 28);
  }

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
      if (labVoiceSimDisplay) labVoiceSimDisplay.style.display = mode === "voice" ? "block" : "none";
      if (labRadarDisplay) labRadarDisplay.style.display = mode === "ml" ? "flex" : "none";

      if (mode === "rag") {
        typeWriterEffect("Qwen-32B (Reasoner) -> BGE-M3 (Hybrid Vector Search) -> DeepSeek-R1 (Critic Verification)");
      }
    });
  });

  /* ---------- PROJECT CATEGORY FILTER BAR ---------- */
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
          card.style.display = "flex";
          setTimeout(() => { card.style.opacity = "1"; card.style.transform = "none"; }, 50);
        } else {
          card.style.opacity = "0";
          card.style.transform = "scale(0.95)";
          setTimeout(() => { card.style.display = "none"; }, 250);
        }
      });
    });
  });

  /* ---------- PROJECT DEEP DIVE MODAL DATA (ALL 12 PROJECTS) ---------- */
  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalContent = document.getElementById("modalContent");

  const PROJECT_DETAILS = {
    "Neuro-Symbolic Agentic RAG": {
      category: "GenAI & Agentic RAG Architecture",
      tagline: "Autonomous dual-LLM research framework executing ReAct reasoning loops over thousands of enterprise records with verified source attribution.",
      architecture: [
        "Dual-LLM Reasoning Engine: Qwen-32B AWQ primary reasoning LLM (GPU, Flash Attention 2) paired with DeepSeek-R1-7B CPU critic model via llama.cpp for self-correcting logic verification.",
        "3-Stage Hybrid Retrieval: BGE-M3 dense + sparse vector embeddings indexed on Milvus with HNSW metric and BGE-Reranker-v2-M3 cross-encoder re-ranking.",
        "Query Cognition Layer: Semantic intent classification (Comparison, Timeline, Counting, Fact-Lookup) with automatic domain-jargon translation.",
        "Production Infrastructure: Django streaming NDJSON endpoints (Server-Sent Events), CUDA memory cache clearing, and self-healing tool abstractions."
      ],
      metrics: ["1000s Records Searched <1s", "0% Hallucinations via Critic Audits", "BGE-M3 Dense+Sparse Hybrid Retrieval", "Django SSE Streamed Output"]
    },
    "AI Interview System": {
      category: "Sub-200ms Voice AI & Real-Time WebSockets",
      tagline: "Real-time multimodal conversational system with sub-200ms perceptual latency, speculative RAG pre-fetching, and automated proctoring.",
      architecture: [
        "Async TaskGroup Orchestrator: Concurrent execution of STT, speculative vector RAG pre-fetching (every 25 chars of candidate audio), and vision proctoring via FastAPI WebSockets.",
        "TurboBrain Reasoning Engine: Fuses audio forensics (Wav2Vec2), text linguistic cues (Gemini LLM), and visual posture/gaze analysis (Gemini Vision) into structured evaluation rubrics.",
        "Organic Voice Layer: Gemini Live API bidirectional PCM streaming with dynamic mute/unmute gating and fire-and-forget filler phrases to mask network jitter.",
        "Production Admin Pipeline: PostgreSQL 9-table schema, psycopg2 connection pooling, automated resume screening, and ReportLab PDF compilation."
      ],
      metrics: ["<200ms Voice-to-Voice Latency", "100% Automated Candidate PDF Reports", "Speculative Pre-Fetching RAG", "Gemini Live Bidirectional PCM"]
    },
    "Swar Chihnayan": {
      category: "Forensic Speaker Recognition & Async Infrastructure",
      tagline: "Offline-first forensic speaker recognition pipeline processing multi-hour degraded wiretap audio files with zero false-match court tolerance.",
      architecture: [
        "Dual-Pass Heuristic Scanning: Sparse 600s chunking first pass + dense 1.5s sliding window second pass reducing processing time from 8 hours to 30-45 mins (93% speedup).",
        "Strict Validator Algorithm: Enforces dynamic noise floor thresholds and cosine similarity mixing (85% reference / 15% evidence), mathematically guaranteeing 0 false positives.",
        "Async Backend: Scalable Django REST + Celery background workers + Redis queue handling concurrent multi-target batch ingestion.",
        "Evidentiary Package Generator: Automated ReportLab PDF generator compiling isolated audio WAV clips, JSON metadata, and WaveSurfer.js waveform visualization."
      ],
      metrics: ["93% Investigation Speedup (8 hrs -> 30 min)", "0 False Positive Voice Matches", "Court-Admissible PDF Packages", "PyTorch + SpeechBrain ECAPA-TDNN"]
    },
    "Real-Time Call Screener": {
      category: "Telephony & Real-Time Voice AI Engine",
      tagline: "FastAPI & WebSockets telephony AI service ingesting live 8 kHz call streams to filter robocalls, detect audio deepfakes, and translate speech.",
      architecture: [
        "Twilio Media Streams Ingress: Ingests live 8 kHz μ-law audio via WebSockets, applies Silero VAD (256-sample frames), band-pass filtering, and upsampling to 16 kHz.",
        "Multilingual Translation & ASR: Gemini 2.0 Flash real-time translation across Hindi, Bengali, and English with Faster-Whisper CPU int8 fallback.",
        "Forensic Deepfake & Emotion Layer: WavLM-base-plus audio deepfake scoring on 2-second windows + speech emotion analysis and explainability API.",
        "Production Database Schema: PostgreSQL asyncpg connection handling temporal_logs, saved WAV evidence, and real-time dashboard updates."
      ],
      metrics: ["35s Auto-Drop Robocall Threshold", "3 Languages Translated Live to English", "FastAPI + Twilio WebSockets", "WavLM Synthetic Risk Scoring"]
    },
    "Face_Meet": {
      category: "Real-Time Multimodal Systems & WebSockets",
      tagline: "Real-time multimodal meeting intelligence platform fusing speech emotion, face authenticity, and synthetic threat detection live over WebSockets.",
      architecture: [
        "Streaming Media Pipeline: Django Channels + LiveKit media track subscription converting 48 kHz mic audio into analysis tensors and ARGB video into BGR arrays.",
        "Multimodal Anti-Spoofing: WavLM audio deepfake model paired with Vision Transformer (ViT-base) global embeddings and MediaPipe Face Mesh texture inspection.",
        "Temporal Score Fusion: 5-step sliding window smoothing window reducing false alarm spikes during network packet loss and jitter.",
        "Live Risk Alerting: Real-time LOW / MEDIUM / CRITICAL risk broadcasted directly to meeting host web interface + ReportLab PDF export."
      ],
      metrics: ["3 Live AI Checks per Speaker", "<2s Speech-to-Verdict Stream Latency", "WavLM Speech + ViT Face Spoof Fusion", "LiveKit + Django Channels"]
    },
    "Live Deepfake Audio Detector": {
      category: "Deep Learning Model Fine-Tuning & Forensics",
      tagline: "Multi-task WavLM deep learning model trained on 149,000 samples across simulated Opus, AMR, and noisy telephony channels.",
      architecture: [
        "Corpus Engineering: Unified ASVspoof 2019/2021, WaveFake, and Fake-or-Real, correcting 16.9k mislabeled samples (+43% real data, 149k balanced corpus).",
        "Telephony Noise Augmentation: FFmpeg Opus (16-64kbps) & AMR codec simulation, WebRTC AGC, MUSAN background noise, and packet-loss injection.",
        "Multi-Task Architecture: WavLM-base-plus with learnable 12-layer attention, custom 2-layer 8-head Transformer encoder, jointly predicting real/fake, codec, and attack family.",
        "Two-Stage Training: 5 frozen WavLM epochs + 15 full fine-tuning epochs using AdamW, cosine warmup, AMP mixed precision, and early stopping."
      ],
      metrics: ["149,000 Audio Sample Corpus", "98.4% Synthetic Speech Accuracy", "Multi-Task Codec & Attack Family Prediction", "PyTorch Raw-Waveform Pipeline"]
    },
    "Speech Emotion Recognition": {
      category: "Supervised Speech AI & Feature Engineering",
      tagline: "Production PyTorch speech emotion model trained across RAVDESS, CREMA-D, TESS, and SAVEE classifying 6 emotion states under telephony noise.",
      architecture: [
        "Dataset Consolidation: Consolidated 9,587 labeled utterances into 6 target emotions (happy, sad, angry, fearful, neutral, calm) with stratified 85/15 split.",
        "Acoustic Feature Extraction: Librosa mel-spectrograms, MFCCs, chroma, spectral contrast, tonnetz, pitch, jitter, shimmer, and HNR profiling.",
        "WavLM Fine-Tuning: WavLM-base-plus encoder with layer-wise attention, self-attention head, and 2-layer MLP classifier (768 -> 384 -> 6).",
        "Production Inference: Reusable batch and streaming inference pipeline exporting model_config.json and checkpoint metadata."
      ],
      metrics: ["0.7105 Weighted F1 Score (6 Classes)", "9,587 Curated Speech Utterances", "Strongest F1 on Angry (0.82) & Neutral (0.88)", "WavLM Layer-wise Attention"]
    },
    "Audio-Text AI Agent": {
      category: "Multimodal Chatbot & Speaker Diarization",
      tagline: "Session-aware Django AI chatbot using Gemini 1.5 and Whisper transcripts for multi-turn conversational case inquiry.",
      architecture: [
        "Multilingual Transcription: OpenAI Whisper medium with word-level timestamps and sentence extraction for downstream analysis.",
        "Dual Emotion Stack: Combines Hugging Face multilingual text sentiment with custom PyTorch wav2vec2-base-960h audio emotion model.",
        "Speaker Diarization: WebRTC VAD, SpeechBrain ECAPA-TDNN embeddings, and agglomerative clustering with silhouette-score selection.",
        "Human-in-the-Loop Feedback: Captures user chat corrections to CSV/JSON to trigger asynchronous Celery model fine-tuning workflows."
      ],
      metrics: ["100% Traceable Multi-Turn Interactions", "Gemini 1.5 + Whisper medium", "Dual Text & Audio Emotion Profiling", "Human-in-the-Loop Celery Workflows"]
    },
    "AI Audio Cutter Service": {
      category: "Audio Preprocessing & Flask Microservices",
      tagline: "Telephony-aware automated speaker audio slicing service using Pyannote 3.1, noisereduce, and Pydub export pipelines.",
      architecture: [
        "Telephony Standardization: Preprocesses MP3/WAV/FLAC via FFmpeg/Pydub to mono 16 kHz WAV, estimating SNR from 10th-percentile noise floor.",
        "Speaker Drift Prevention: Extracts longest-segment embeddings with pyannote/embedding and merges labels above 0.85 cosine similarity.",
        "Flask Processing Service: Secure file upload handling up to 5 GB with JSON status APIs and ZIP per-speaker exports.",
        "Quality Filtering: Filters segments shorter than 1.2 seconds and canonicalizes identities into Speaker_1..N timelines."
      ],
      metrics: ["5 GB Large Audio Request Limit", ">0.85 Speaker Cosine Similarity Threshold", "Pyannote 3.1 Diarization", "Stateless Flask Service"]
    },
    "Browser Audio Editing Suite": {
      category: "Full-Stack Web & Signal Processing",
      tagline: "Full-stack browser audio processing web app built with Flask, WaveSurfer.js, Pydub effects chain, and PostgreSQL telemetry.",
      architecture: [
        "Waveform Studio UI: WaveSurfer.js timeline with zoom, region preview, inline renaming, and non-destructive 20-action undo/redo stack.",
        "Effects Pipeline: Adaptive fade in/out, loudness normalization to -14 dBFS via gain adjustment, waveform reversal, and microphone capture.",
        "PostgreSQL Telemetry: Instrumented logging layer persisting upload telemetry, IP resolution via X-Forwarded-For, target format, and processing status.",
        "Dual Export Engine: Concatenates selected regions into a single file or packages clips into in-memory ZIP archives."
      ],
      metrics: ["500 MB Browser File Capacity", "20-Action Non-Destructive Undo Stack", "WaveSurfer.js + Pydub Transcoding", "PostgreSQL Telemetry Layer"]
    },
    "Enterprise Credit Risk Engine": {
      category: "Data Science & ML Engineering",
      tagline: "Production machine learning system scoring 200,000+ commercial invoices for credit default risk with 93.4% accuracy live on AWS.",
      architecture: [
        "Feature Engineering Pipeline: Extracted ratio telemetry, payment volatility indices, and historical merchant default risk scores across 200,000+ commercial invoices.",
        "Supervised ML Modeling: Scikit-Learn Gradient Boosting & Random Forest models trained with cost-sensitive loss functions and cross-validation.",
        "AWS Cloud Infrastructure: Automated ETL data validation, containerized low-latency scoring API microservices, and model health monitoring.",
        "Underwriter Dashboard: Interpretable risk probability scores and feature attribution breakdown for enterprise credit underwriters."
      ],
      metrics: ["200,000+ Invoices Scored Live", "93.4% Model Default Classification Accuracy", "Deployed Live on AWS Cloud", "Automated ETL Pipelines"]
    },
    "LLM Sustainability Pipeline": {
      category: "GenAI & Data Engineering",
      tagline: "Automated GPT-4o data extraction pipeline processing 40,000+ web documents per run into structured sustainability metrics.",
      architecture: [
        "Multi-Format Ingestion Engine: Python pipeline ingesting HTML, PDF, and DOCX web filings across global enterprise domains.",
        "Structured Schema Parsing: GPT-4o extraction with Pydantic schema validation, rate-limit throttling, and hallucination verification rules.",
        "Database Persistence: Clean ESG metrics normalized and written directly to PostgreSQL databases for compliance auditing.",
        "Resilient System Architecture: Dockerized execution with comprehensive logging telemetry and automated retries."
      ],
      metrics: ["40,000+ Web Documents / Run", "100% Structured Schema Compliance", "Automated ESG & Carbon Auditing", "GPT-4o + PostgreSQL Pipeline"]
    }
  };

  function openModal(title) {
    if (!modal || !modalContent) return;
    const details = PROJECT_DETAILS[title] || {
      category: "AI & System Engineering",
      tagline: "Deep technical architecture and performance benchmark information.",
      architecture: ["End-to-end design from model fine-tuning to production backend microservices."],
      metrics: ["High Reliability", "Production Grade"]
    };

    modalContent.innerHTML = `
      <p class="section__label mono" style="color:var(--gold); margin-bottom:0.6rem;">${details.category}</p>
      <h2 style="font-size: clamp(1.8rem, 3.5vw, 2.4rem); font-weight:700; margin-bottom:1rem;">${title}</h2>
      <p style="color:var(--muted); font-size:1.05rem; margin-bottom:1.8rem; line-height:1.6;">${details.tagline}</p>
      
      <div style="border-top:1px solid var(--line); padding-top:1.5rem; margin-bottom:1.5rem;">
        <h4 class="mono" style="color:var(--ember); margin-bottom:1rem;">SYSTEM ARCHITECTURE & PIPELINE</h4>
        <ul style="list-style:none; display:flex; flex-direction:column; gap:0.8rem; color:var(--text); font-size:0.95rem;">
          ${details.architecture.map((item) => `<li style="position:relative; padding-left:1.4rem;"><span style="position:absolute; left:0; color:var(--gold);">&rarr;</span>${item}</li>`).join("")}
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

  /* ---------- FREELANCE CONSULTATION MODAL LOGIC ---------- */
  const consultModal = document.getElementById("consultModal");
  const consultClose = document.getElementById("consultClose");
  const consultBackdrop = document.getElementById("consultBackdrop");
  const consultForm = document.getElementById("consultForm");
  const consultBrief = document.getElementById("consultBrief");
  const openConsultModalBtn = document.getElementById("openConsultModalBtn");
  const heroFreelanceBtn = document.getElementById("heroFreelanceBtn");

  function openConsultModal(initialBriefText) {
    if (!consultModal) return;
    if (initialBriefText && consultBrief) {
      consultBrief.value = initialBriefText;
    }
    consultModal.classList.add("is-open");
    consultModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeConsultModal() {
    if (!consultModal) return;
    consultModal.classList.remove("is-open");
    consultModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (openConsultModalBtn) openConsultModalBtn.addEventListener("click", () => openConsultModal());
  if (heroFreelanceBtn) heroFreelanceBtn.addEventListener("click", () => openConsultModal());
  if (consultClose) consultClose.addEventListener("click", closeConsultModal);
  if (consultBackdrop) consultBackdrop.addEventListener("click", closeConsultModal);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && modal.classList.contains("is-open")) closeModal();
      if (consultModal && consultModal.classList.contains("is-open")) closeConsultModal();
    }
  });

  if (consultForm) {
    consultForm.addEventListener("submit", (e) => {
      e.preventDefault();
      closeConsultModal();
      showToast("Inquiry brief sent successfully! Arpan will reply within 24 hours.");
      consultForm.reset();
    });
  }

  /* ---------- FREELANCE PROJECT SCOPE ESTIMATOR ---------- */
  const estDomain = document.getElementById("estDomain");
  const estScale = document.getElementById("estScale");
  const estDeploy = document.getElementById("estDeploy");
  const estSummaryText = document.getElementById("estSummaryText");
  const estBookBtn = document.getElementById("estBookBtn");

  function updateEstimator() {
    if (!estDomain || !estScale || !estDeploy || !estSummaryText) return;

    const domainText = estDomain.options[estDomain.selectedIndex].text;
    const scaleVal = estScale.value;
    
    let timelineStr = "~2-3 Weeks";
    if (scaleVal === "mvp") timelineStr = "~1-2 Weeks";
    else if (scaleVal === "production") timelineStr = "~3-4 Weeks";
    else if (scaleVal === "enterprise") timelineStr = "~4-8 Weeks";

    estSummaryText.textContent = `${domainText} · ${timelineStr} Timeline`;
  }

  if (estDomain && estScale && estDeploy) {
    estDomain.addEventListener("change", updateEstimator);
    estScale.addEventListener("change", updateEstimator);
    estDeploy.addEventListener("change", updateEstimator);
  }

  if (estBookBtn) {
    estBookBtn.addEventListener("click", () => {
      const domainText = estDomain.options[estDomain.selectedIndex].text;
      const scaleText = estScale.options[estScale.selectedIndex].text;
      const deployText = estDeploy.options[estDeploy.selectedIndex].text;

      const generatedBrief = `Hi Arpan, I'd like to consult on building a ${domainText}.\n- Scale & Scope: ${scaleText}\n- Target Deployment: ${deployText}`;
      openConsultModal(generatedBrief);
    });
  }

  /* ---------- COPY EMAIL TO CLIPBOARD ---------- */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      const email = "arpanmajumdar952@gmail.com";
      navigator.clipboard.writeText(email).then(() => {
        showToast("Email copied to clipboard: arpanmajumdar952@gmail.com");
      }).catch(() => {
        showToast("Email: arpanmajumdar952@gmail.com");
      });
    });
  }

  /* ---------- TOAST NOTIFICATION HELPERS ---------- */
  const toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* ---------- FLOATING BACK TO TOP BUTTON ---------- */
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

  /* ---------- SCROLL & NAV LINK ACTIVE SPY ---------- */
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

  /* ---------- IST CLOCK ---------- */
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

  function updateThemeUI(isDimSlate) {
    if (isDimSlate) {
      document.body.classList.add("theme-light");
      if (themeIcon) {
        themeIcon.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-1.86 1.86-4.43 3.01-7.26 3.01-5.52 0-10-4.48-10-10 0-2.83 1.15-5.4 3.01-7.26C12.92 3.04 12.46 3 12 3z"/></svg>`;
      }
      if (themeLabel) themeLabel.textContent = "Deep Dark";
    } else {
      document.body.classList.remove("theme-light");
      if (themeIcon) {
        themeIcon.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z"/></svg>`;
      }
      if (themeLabel) themeLabel.textContent = "Dim Slate";
    }
  }

  function initTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      updateThemeUI(true);
    } else if (savedTheme === "dark") {
      updateThemeUI(false);
    } else {
      updateThemeUI(systemPrefersLight.matches);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isCurrentlyDim = document.body.classList.contains("theme-light");
      const nextDim = !isCurrentlyDim;
      updateThemeUI(nextDim);
      localStorage.setItem("theme", nextDim ? "light" : "dark");
      showToast(nextDim ? "Switched to Dim Slate Mode" : "Switched to Deep Dark Mode");
    });
  }

  systemPrefersLight.addEventListener("change", (e) => {
    if (!localStorage.getItem("theme")) {
      updateThemeUI(e.matches);
    }
  });

  initTheme();
})();
