/* ============================================================
   The living field — raw WebGL, zero dependencies.
   One particle system that morphs through five formations as
   you scroll: waveform (speech), neural network (model training),
   data clusters (data science), knowledge graph (agentic AI),
   generative core (GenAI). No CDN, no library — it always runs.
   ============================================================ */
(() => {
  "use strict";

  const canvas = document.getElementById("field");
  if (!canvas) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 760px)").matches;

  const gl =
    canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }) ||
    canvas.getContext("experimental-webgl");
  if (!gl) { document.body.classList.add("no-3d"); return; }

  /* ---------- shaders ---------- */
  const VERT = `
    attribute vec3 position;
    attribute float aRand;
    attribute vec3 aNet;
    attribute vec3 aData;
    attribute vec3 aGraph;
    attribute vec3 aOrb;
    uniform mat4 uProj, uView;
    uniform float uTime, uPulse, uSize, uHeight, uProgress;
    uniform vec2 uPointer;
    varying float vAmp;
    varying float vFade;

    vec3 rotY(vec3 p, float a) {
      float c = cos(a), s = sin(a);
      return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
    }

    void main() {
      // shape 0 - waveform terrain, computed live from the grid
      vec2 g = position.xz;
      float h1 = sin(g.x * 0.10 + uTime * 0.55) * cos(g.y * 0.085 - uTime * 0.35);
      float h2 = sin(g.x * 0.23 - uTime * 0.90 + g.y * 0.19);
      float h3 = sin((g.x + g.y) * 0.42 + uTime * 1.40 + aRand * 0.15);
      float h  = h1 * 0.55 + h2 * 0.30 + h3 * 0.15;
      vec3 wave = vec3(g.x, h * 2.8, g.y);
      float ampWave = clamp(h * 0.5 + 0.5, 0.0, 1.0);

      // living variants of the other shapes
      vec3 net = aNet + vec3(0.0, 0.16 * sin(uTime * 2.0 + aRand * 6.2831), 0.0);
      float ampNet = 0.22 + 0.68 * pow(0.5 + 0.5 * sin(uTime * 2.2 - aNet.x * 0.22 + aRand * 0.8), 2.0);

      vec3 dat = aData + vec3(0.0, 0.35 * sin(uTime * 0.9 + aRand * 6.2831), 0.0);
      float ampDat = 0.25 + 0.5 * fract(aRand * 0.987) + 0.15 * sin(uTime * 1.5 + aRand * 6.2831);

      vec3 gra = rotY(aGraph, uTime * 0.10);
      float ampGra = 0.22 + 0.6 * (0.5 + 0.5 * sin(uTime * 1.6 - length(aGraph) * 0.25 + aRand));

      vec3 orb = rotY(aOrb, -uTime * 0.07) * (1.0 + 0.05 * sin(uTime * 1.3 + aRand * 3.0)) + vec3(0.0, 0.0, -8.0);
      float ampOrb = 0.28 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.2 + aOrb.y * 0.3 + aRand));

      // scroll-driven morph between formations
      float seg = clamp(uProgress, 0.0, 4.0);
      float fr = fract(seg);
      float f = fr * fr * (3.0 - 2.0 * fr);
      vec3 A = wave;  vec3 B = net;  float aA = ampWave; float aB = ampNet;
      if (seg >= 1.0) { A = net;  B = dat;  aA = ampNet;  aB = ampDat; }
      if (seg >= 2.0) { A = dat;  B = gra;  aA = ampDat;  aB = ampGra; }
      if (seg >= 3.0) { A = gra;  B = orb;  aA = ampGra;  aB = ampOrb; }
      if (seg >= 4.0) { A = orb;  B = orb;  aA = ampOrb;  aB = ampOrb; }
      vec3 pos = mix(A, B, f);
      float amp = clamp(mix(aA, aB, f), 0.0, 1.0);

      // cursor energy - a gaussian pulse that ripples outward
      float d = distance(pos.xz, uPointer);
      float gs = exp(-d * d * 0.0045);
      pos.y += uPulse * gs * (0.9 + 0.5 * sin(uTime * 6.0 - d * 0.45));
      amp = clamp(amp + uPulse * gs * 0.5, 0.0, 1.0);

      pos.y -= 2.0;

      vec4 mv = uView * vec4(pos, 1.0);
      gl_Position = uProj * mv;

      float dist = -mv.z;
      gl_PointSize = min(uSize * (0.7 + amp * 1.7) * (uHeight / dist), 13.0);

      vAmp  = amp;
      vFade = smoothstep(120.0, 30.0, dist);
    }
  `;

  const FRAG = `
    precision mediump float;
    varying float vAmp;
    varying float vFade;

    vec3 magma(float t) {
      vec3 c = mix(vec3(0.10, 0.06, 0.19), vec3(0.42, 0.25, 0.66), smoothstep(0.00, 0.35, t));
      c = mix(c, vec3(0.76, 0.25, 0.49), smoothstep(0.35, 0.60, t));
      c = mix(c, vec3(1.00, 0.48, 0.30), smoothstep(0.60, 0.80, t));
      c = mix(c, vec3(1.00, 0.77, 0.42), smoothstep(0.80, 1.00, t));
      return c;
    }

    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float disc = smoothstep(0.5, 0.12, length(uv));
      float a = disc * vFade * (0.16 + vAmp * 0.5);
      if (a < 0.01) discard;
      gl_FragColor = vec4(magma(vAmp) * a, a);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || "shader compile failed");
    }
    return sh;
  }

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "program link failed");
    }
  } catch (e) {
    document.body.classList.add("no-3d");
    return;
  }
  gl.useProgram(program);

  /* ---------- geometry: base grid + four target shapes ---------- */
  const GW = 130, GD = 84;
  const NX = small ? 120 : 190;
  const NZ = small ? 66 : 104;
  const COUNT = NX * NZ;

  const positions = new Float32Array(COUNT * 3);
  const rand = new Float32Array(COUNT);
  let idx = 0;
  for (let zi = 0; zi < NZ; zi++) {
    for (let xi = 0; xi < NX; xi++) {
      positions[idx * 3 + 0] = (xi / (NX - 1) - 0.5) * GW;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = (zi / (NZ - 1) - 0.5) * GD;
      rand[idx] = Math.random() * 6.28;
      idx++;
    }
  }

  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5);

  function shapeNet(n) {
    const arr = new Float32Array(n * 3);
    const layers = [5, 9, 12, 9, 5];
    const LX = 64;
    const nodes = [], byLayer = [];
    layers.forEach((cnt, li) => {
      const x = -LX / 2 + LX * (li / (layers.length - 1));
      const ring = [];
      for (let k = 0; k < cnt; k++) {
        const ang = (k / cnt) * Math.PI * 2 + li * 0.7;
        const r = 6 + ((k * 37) % 11) * 0.6;
        const nd = { x, y: Math.cos(ang) * r * 0.8, z: Math.sin(ang) * r };
        nodes.push(nd); ring.push(nd);
      }
      byLayer.push(ring);
    });
    const edges = [];
    for (let li = 0; li < layers.length - 1; li++) {
      byLayer[li].forEach((a) => {
        const m = 2 + Math.floor(Math.random() * 2);
        for (let e = 0; e < m; e++) {
          edges.push([a, byLayer[li + 1][Math.floor(Math.random() * byLayer[li + 1].length)]]);
        }
      });
    }
    for (let k = 0; k < n; k++) {
      let x, y, z;
      if (Math.random() < 0.48) {
        const nd = nodes[Math.floor(Math.random() * nodes.length)];
        x = nd.x + gauss() * 1.15; y = nd.y + gauss() * 1.15; z = nd.z + gauss() * 1.15;
      } else {
        const [a, b] = edges[Math.floor(Math.random() * edges.length)];
        const t = Math.random();
        x = a.x + (b.x - a.x) * t + gauss() * 0.32;
        y = a.y + (b.y - a.y) * t + gauss() * 0.32;
        z = a.z + (b.z - a.z) * t + gauss() * 0.32;
      }
      arr[k * 3] = x; arr[k * 3 + 1] = y + 2.0; arr[k * 3 + 2] = z - 6;
    }
    return arr;
  }

  function shapeData(n) {
    const arr = new Float32Array(n * 3);
    const centers = [];
    for (let c = 0; c < 8; c++) {
      centers.push({
        x: (Math.random() - 0.5) * 78, y: (Math.random() - 0.5) * 26,
        z: (Math.random() - 0.5) * 42 - 4,
        s: 2.2 + Math.random() * 3.2, w: 0.4 + Math.random(),
      });
    }
    const totW = centers.reduce((s, c) => s + c.w, 0);
    for (let k = 0; k < n; k++) {
      if (Math.random() < 0.07) {
        arr[k * 3] = (Math.random() - 0.5) * 100;
        arr[k * 3 + 1] = (Math.random() - 0.5) * 36;
        arr[k * 3 + 2] = (Math.random() - 0.5) * 56 - 4;
      } else {
        let r = Math.random() * totW, c = centers[0];
        for (const cc of centers) { r -= cc.w; if (r <= 0) { c = cc; break; } }
        arr[k * 3] = c.x + gauss() * c.s;
        arr[k * 3 + 1] = c.y + gauss() * c.s * 0.7;
        arr[k * 3 + 2] = c.z + gauss() * c.s;
      }
    }
    return arr;
  }

  function shapeGraph(n) {
    const arr = new Float32Array(n * 3);
    const N = 42, nodes = [];
    for (let k = 0; k < N; k++) {
      const t = (k + 0.5) / N, inc = Math.acos(1 - 2 * t), az = k * 2.399963;
      const R = 17 + (Math.random() - 0.5) * 6;
      nodes.push({
        x: R * Math.sin(inc) * Math.cos(az),
        y: R * Math.cos(inc) * 0.8,
        z: R * Math.sin(inc) * Math.sin(az),
      });
    }
    const edges = [];
    nodes.forEach((a) => {
      const near = nodes
        .map((b) => ({ b, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
        .sort((p, q) => p.d - q.d)
        .slice(1, 4);
      near.slice(0, 2 + Math.floor(Math.random() * 2)).forEach((s) => edges.push([a, s.b]));
    });
    for (let k = 0; k < n; k++) {
      if (Math.random() < 0.42) {
        const nd = nodes[Math.floor(Math.random() * nodes.length)];
        arr[k * 3] = nd.x + gauss() * 0.9;
        arr[k * 3 + 1] = nd.y + gauss() * 0.9;
        arr[k * 3 + 2] = nd.z + gauss() * 0.9;
      } else {
        const [a, b] = edges[Math.floor(Math.random() * edges.length)];
        const t = Math.random();
        arr[k * 3] = a.x + (b.x - a.x) * t + gauss() * 0.25;
        arr[k * 3 + 1] = a.y + (b.y - a.y) * t + gauss() * 0.25;
        arr[k * 3 + 2] = a.z + (b.z - a.z) * t + gauss() * 0.25;
      }
    }
    return arr;
  }

  function shapeOrb(n) {
    const arr = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, inc = Math.acos(1 - 2 * t), az = k * 2.399963;
      const R = Math.random() < 0.75 ? 11.0 + gauss() * 0.7 : 11.0 * Math.cbrt(Math.random()) * 0.85;
      arr[k * 3] = R * Math.sin(inc) * Math.cos(az);
      arr[k * 3 + 1] = R * Math.cos(inc) + 1.5;
      arr[k * 3 + 2] = R * Math.sin(inc) * Math.sin(az);
    }
    return arr;
  }

  function attach(name, data, size) {
    const loc = gl.getAttribLocation(program, name);
    if (loc < 0) return;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
  attach("position", positions, 3);
  attach("aRand", rand, 1);
  attach("aNet", shapeNet(COUNT), 3);
  attach("aData", shapeData(COUNT), 3);
  attach("aGraph", shapeGraph(COUNT), 3);
  attach("aOrb", shapeOrb(COUNT), 3);

  const U = {};
  ["uProj", "uView", "uTime", "uPulse", "uSize", "uHeight", "uProgress", "uPointer"]
    .forEach((n) => { U[n] = gl.getUniformLocation(program, n); });

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // premultiplied additive-soft
  gl.clearColor(0.043, 0.039, 0.071, 1);

  /* ---------- tiny matrix math ---------- */
  const FOV = 55 * Math.PI / 180;
  let aspect = 1;
  function perspective(fov, asp, near, far) {
    const f = 1 / Math.tan(fov / 2), m = new Float32Array(16);
    m[0] = f / asp; m[5] = f;
    m[10] = (far + near) / (near - far); m[11] = -1;
    m[14] = (2 * far * near) / (near - far);
    return m;
  }
  // returns the view matrix plus the camera basis (for cursor rays)
  function lookAt(eye, target) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl;
    let xx = 1 * zz - 0 * zy, xy = 0 * zx - 0 * zz, xz = 0 * zy - 1 * zx; // up = (0,1,0)
    let xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    const m = new Float32Array(16);
    m[0] = xx; m[1] = yx; m[2] = zx;
    m[4] = xy; m[5] = yy; m[6] = zy;
    m[8] = xz; m[9] = yz; m[10] = zz;
    m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    m[15] = 1;
    return { m, x: [xx, xy, xz], y: [yx, yy, yz], z: [zx, zy, zz] };
  }

  /* ---------- morph progress & formation label ---------- */
  const labelEl = document.getElementById("shapeLabel");
  const LABELS = [
    "waveform · speech & audio ai",
    "neural network · model training",
    "data clusters · data science",
    "knowledge graph · agentic ai",
    "generative core · genai",
  ];
  let shownLabel = -1;

  let anchors = [];
  function measure() {
    anchors = ["#services", "#experience", "#research", "#contact"]
      .map((s) => { const el = document.querySelector(s); return el ? el.offsetTop : 0; });
  }
  measure();
  window.addEventListener("load", measure);

  const forcedShape = new URLSearchParams(location.search).get("shape");

  function targetProgress() {
    if (forcedShape !== null) return Math.min(4, Math.max(0, parseFloat(forcedShape) || 0));
    const y = window.scrollY + window.innerHeight * 0.55;
    let p = 0;
    for (let k = 0; k < anchors.length; k++) {
      const a = anchors[k];
      const b = k + 1 < anchors.length ? anchors[k + 1] : document.documentElement.scrollHeight;
      if (y < a) break;
      if (y < b) { p = k + Math.min(1, ((y - a) / (b - a)) / 0.6); break; }
      p = k + 1;
    }
    return Math.min(4, p);
  }

  function updateLabel(progress) {
    if (!labelEl) return;
    const i = Math.round(progress);
    if (i !== shownLabel && Math.abs(progress - i) < 0.25) {
      shownLabel = i;
      labelEl.style.opacity = "0";
      setTimeout(() => {
        labelEl.textContent = LABELS[i];
        labelEl.style.opacity = "1";
      }, 250);
    }
  }

  /* ---------- camera, pointer, scroll ---------- */
  const DPR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  let W = 1, H = 1;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspect = W / H;
    gl.uniform1f(U.uHeight, canvas.height * 0.5);
    measure();
  }
  window.addEventListener("resize", resize, { passive: true });

  let parallaxX = 0, parallaxY = 0;
  let camEye = [0, 7.5, 27], camBasis = null;
  let pulse = 0, pointerX = 0, pointerZ = 0;

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / W) * 2 - 1;
    const ny = -(e.clientY / H) * 2 + 1;
    parallaxX = nx; parallaxY = ny;
    if (!camBasis) return;
    // build a ray through the cursor and intersect the field plane (y = 0)
    const tf = Math.tan(FOV / 2);
    const bx = camBasis.x, by = camBasis.y, bz = camBasis.z;
    let dx = bx[0] * nx * tf * aspect + by[0] * ny * tf - bz[0];
    let dy = bx[1] * nx * tf * aspect + by[1] * ny * tf - bz[1];
    let dz = bx[2] * nx * tf * aspect + by[2] * ny * tf - bz[2];
    if (Math.abs(dy) > 0.001) {
      const t = -camEye[1] / dy;
      if (t > 0 && t < 300) {
        pointerX = camEye[0] + dx * t;
        pointerZ = camEye[2] + dz * t;
        pulse = Math.min(1.4, pulse + 0.14);
      }
    }
  }, { passive: true });

  let scrollT = 0;
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollT = max > 0 ? window.scrollY / max : 0;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- render loop ---------- */
  let visible = true;
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; });

  const t0 = performance.now();
  let progress = 0;

  function frame() {
    const t = (performance.now() - t0) / 1000;
    pulse *= 0.965;

    const target = targetProgress();
    if (forcedShape !== null) progress = target;
    else progress += (target - progress) * 0.055;
    updateLabel(progress);

    const s = scrollT;
    camEye = [
      Math.sin(t * 0.05) * 1.4 + parallaxX * 2.2,
      7.5 + s * 6.0 + parallaxY * -1.1,
      27 - s * 9.0,
    ];
    const look = lookAt(camEye, [0, -1.5 - s * 1.5, -14 + s * 7.0]);
    camBasis = look;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uProj, false, perspective(FOV, aspect, 0.1, 400));
    gl.uniformMatrix4fv(U.uView, false, look.m);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uPulse, pulse);
    gl.uniform1f(U.uSize, small ? 0.34 : 0.27);
    gl.uniform1f(U.uProgress, progress);
    gl.uniform2f(U.uPointer, pointerX, pointerZ);
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }

  // first frame is the proof of life — only then swap off the 2D fallback
  try {
    resize();
    frame();
    if (gl.getError() !== gl.NO_ERROR) throw new Error("webgl error");
  } catch (e) {
    document.body.classList.add("no-3d");
    return;
  }
  document.body.classList.add("has-3d");

  if (reducedMotion) {
    if (labelEl) labelEl.textContent = LABELS[0];
    window.addEventListener("resize", frame, { passive: true });
    window.addEventListener("scroll", () => { progress = targetProgress(); frame(); }, { passive: true });
  } else {
    (function loop() {
      if (visible) frame();
      requestAnimationFrame(loop);
    })();
  }
})();
