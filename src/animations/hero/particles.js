import { pageY } from "../../scroll/scroller";
import { touchPortrait } from "./touchPortrait";
// ==========================================
// PORTRAIT PARTICLES — ELASTIC REPULSION
// ==========================================

const silhouette = `M0 804 Q54 800 108 774 Q135 761 196 790 L213 770
L221 723 Q209 679 207 632 L189 633 L180 542 Q182 510 198 517
L194 463 L173 393 Q158 349 214 330 Q244 278 342 257
Q373 247 404 268 Q509 264 550 337 Q607 366 566 460
L526 574 Q560 551 529 628 L512 682 L485 675 Q460 724 435 752
L426 799 Q455 805 463 862 L502 877 Q513 889 552 891
Q618 906 721 983 L816 1100 V1295 H0Z`;

const size = 1000;
const cell = 40;
const columns = Math.ceil(size / cell);

// ==========================================
// CUSTOMIZABLE SETTINGS
// ==========================================

// const interactionRadius = 200;
// const repulsionStrength = 145;

// const springStrength = 0.095;
// const friction = 0.83;

// const stationaryRatio = 0.30;
const particleSize = 1;

const inkColor = 43;
const inkOpacity = 0.94;

const clamp = (t) => Math.max(0, Math.min(1, t));

// ==========================================
// LUMINANCE PROCESSING
// ==========================================

function luminanceField(pixels, width, height) {
  const lum = new Float32Array(width * height);
  const stride = width + 1;

  const sum = new Float32Array(stride * (height + 1));

  for (let y = 0; y < height; y++) {
    let row = 0;

    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const k = i * 4;

      const value =
        (pixels[k] * 0.3 + pixels[k + 1] * 0.6 + pixels[k + 2] * 0.1) / 255;

      lum[i] = value;
      row += value;

      const j = (y + 1) * stride + x + 1;

      sum[j] = row + sum[j - stride];
    }
  }

  function mean(x, y, radius) {
    const left = Math.max(0, x - radius);

    const right = Math.min(width, x + radius + 1);

    const top = Math.max(0, y - radius);

    const bottom = Math.min(height, y + radius + 1);

    return (
      (sum[bottom * stride + right] -
        sum[top * stride + right] -
        sum[bottom * stride + left] +
        sum[top * stride + left]) /
      ((right - left) * (bottom - top))
    );
  }

  return { lum, mean };
}

function softEllipse(x, y, cx, cy, rx, ry) {
  const t = clamp(1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2);

  return t * t * (3 - 2 * t);
}

// ==========================================
// PREPARE PORTRAIT
// ==========================================

export function prepare(image, pixelSize = 1200) {
  const scale = pixelSize / size;

  const paper = document.createElement("canvas");

  paper.width = 816;
  paper.height = 1295;

  const source = paper.getContext("2d");

  source.clip(new Path2D(silhouette));

  source.drawImage(image, 0, 0);

  const pixels = source.getImageData(0, 0, 816, 1295).data;

  const { lum, mean } = luminanceField(pixels, 816, 1295);

  let seed = 61;

  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

  const points = Array.from({ length: columns * columns }, () => []);

  const step = Math.max(1.04, 1.15 / scale);

  for (let y = 245; y < 1170; y += step) {
    for (let x = 0; x < 816; x += step) {
      const u = x + random() * step;
      const v = y + random() * step;

      const k = 4 * (Math.floor(v) * 816 + Math.floor(u));

      if (!pixels[k + 3] || u >= 816) continue;

      const ix = Math.floor(u);
      const iy = Math.floor(v);

      const light = lum[k / 4];

      const face = softEllipse(u, v, 356, 590, 205, 242);

      const eyes = Math.max(
        softEllipse(u, v, 288, 526, 94, 59),
        softEllipse(u, v, 435, 552, 94, 59),
      );

      const detail = light - mean(ix, iy, 25);

      const corrected = clamp(
        light ** 0.73 + 0.085 * face + detail * (0.72 + 1.8 * eyes),
      );

      const lift = Math.max(face * 0.85, eyes);

      const originalInk = Math.min(1, (1 - light) * 1.18);

      const ink = originalInk * (1 - lift) + (1 - corrected) * lift;

      const fade = Math.max(
        0,
        (v - 775) / 395,
        (110 - u) / 110,
        (u - 640) / 176,
      );

      if (random() > (0.085 + ink) * (1 - fade ** 2)) {
        continue;
      }

      const mist = Math.max(fade, (u - 450) / 250, (267 - v) / 38, 0);

      const drift =
        115 * mist * random() ** 5 + (random() < 0.019 ? 80 * random() : 0);

      const a = random() * Math.PI * 2;

      const py = v - 143 + drift * Math.sin(a);

      if (py < 0 || py >= size) continue;

      const px = u + 90 + drift * Math.cos(a);

      if (px < 0 || px >= size) continue;

      const diameter =
        step *
        (0.52 + 0.54 * ink + random() * 0.44) *
        (1 - 0.11 * lift) *
        particleSize;

      const jitter = random() - 0.5;

      points[Math.floor(py / cell) * columns + Math.floor(px / cell)].push(
        px,
        py,
        diameter,
        jitter,
      );
    }
  }

  const rows = points.map((row) => Float32Array.from(row));

  const still = document.createElement("canvas");

  still.width = still.height = pixelSize;

  const ctx = still.getContext("2d");

  const imageData = ctx.createImageData(pixelSize, pixelSize);

  for (const row of rows) {
    for (let i = 0; i < row.length; i += 4) {
      dot(
        imageData.data,
        pixelSize,
        row[i] * scale,
        row[i + 1] * scale,
        row[i + 2] * scale,
      );
    }
  }

  ctx.putImageData(imageData, 0, 0);

  return {
    rows,
    still,
    pixelSize,
    scale,
  };
}

// ==========================================
// DRAW PARTICLES
// ==========================================

function dot(data, width, x, y, diameter) {
  if (x < 0 || y < 0 || x + diameter >= width || y + diameter >= width) {
    return;
  }

  const right = x + diameter;
  const bottom = y + diameter;

  for (let v = Math.floor(y); v < bottom; v++) {
    const height = Math.min(v + 1, bottom) - Math.max(v, y);

    for (let u = Math.floor(x); u < right; u++) {
      const alpha = height * (Math.min(u + 1, right) - Math.max(u, x));

      const j = (v * width + u) * 4;

      data[j] = data[j + 1] = data[j + 2] = inkColor;

      data[j + 3] += (255 - data[j + 3]) * alpha * inkOpacity;
    }
  }
}

// ==========================================
// MAIN PARTICLE ENGINE
// ==========================================

export function run(canvas, prepared, animateEntry = true) {
  const { still, rows, pixelSize, scale } = prepared;

  // ==========================================
  // SETTINGS
  // ==========================================

  const radius = 85;
  const strength = 45;
  const spring = 0.095;
  const friction = 0.88;
  const stationaryRatio = 0.45;

  const stage = canvas.parentElement;
  const home = stage.closest(".noir-home");

  canvas.width = canvas.height = pixelSize;

  const ctx = canvas.getContext("2d");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const cloud = ctx.createImageData(pixelSize, pixelSize);

  const grains = new Uint32Array(cloud.data.buffer);

  if (matchMedia("(any-hover: none)").matches || reduced.matches) {
    return touchPortrait(canvas, prepared);
  }

  const controller = new AbortController();

  const listen = (node, event, fn) =>
    node.addEventListener(event, fn, {
      signal: controller.signal,
    });

  // ==========================================
  // CREATE GPU CANVAS
  // ==========================================

  const gpuCanvas = document.createElement("canvas");

  gpuCanvas.width = pixelSize;
  gpuCanvas.height = pixelSize;

  gpuCanvas.setAttribute("aria-hidden", "true");

  Object.assign(gpuCanvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    visibility: "hidden",
  });

  stage.appendChild(gpuCanvas);

  const gl = gpuCanvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: "default",
    failIfMajorPerformanceCaveat: true,
  });

  // Static fallback if WebGL is unavailable.

  // Software rasterizers can stall on hundreds of thousands of point sprites.
  const debug = gl?.getExtension("WEBGL_debug_renderer_info");
  const software = debug && /swiftshader|llvmpipe|software rasterizer/i.test(
    gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  );
  if (!gl || software) {
    gpuCanvas.remove();
    return touchPortrait(canvas, prepared);
  }

  // ==========================================
  // GPU PHYSICS SHADER
  // ==========================================

  const physicsVertex = `#version 300 es

    precision highp float;

    layout(location = 0) in vec4 particle;
    layout(location = 1) in vec4 state;

    uniform vec2 uMouse;
    uniform float uHover;
    uniform float uDt;

    uniform float uRadius;
    uniform float uStrength;
    uniform float uSpring;
    uniform float uFriction;
    uniform float uStationary;

    out vec4 nextState;

    void main() {
      vec2 origin = particle.xy;

      float k = particle.w + 0.5;

      vec2 offset = state.xy;
      vec2 velocity = state.zw;

      if (k < uStationary) {
        nextState = vec4(0.0);
        gl_Position = vec4(0.0);
        return;
      }

      vec2 delta = origin - uMouse;

      float distanceSquared = dot(delta, delta);

      float influence = 0.0;

      if (
        uHover > 0.0 &&
        distanceSquared < uRadius * uRadius * 3.0
      ) {
        influence = exp(
          -2.5 * distanceSquared /
          (uRadius * uRadius)
        ) * uHover;
      }

      vec2 target = vec2(0.0);

      if (influence > 0.001) {
        float angle =
          atan(delta.y, delta.x + 0.00001) +
          sin(k * 123.45) * 1.7;

        float force =
          uStrength *
          (0.35 + k * 0.65) *
          influence;

        target = vec2(
          cos(angle),
          sin(angle)
        ) * force;
      }

      velocity +=
        (target - offset) *
        uSpring *
        uDt;

      velocity *= pow(uFriction, uDt);

      offset += velocity * uDt;

      if (
        influence < 0.001 &&
        length(offset) + length(velocity) < 0.025
      ) {
        offset = vec2(0.0);
        velocity = vec2(0.0);
      }

      nextState = vec4(offset, velocity);

      gl_Position = vec4(0.0);
    }
  `;

  const physicsFragment = `#version 300 es

    precision highp float;

    out vec4 color;

    void main() {
      color = vec4(0.0);
    }
  `;

  // ==========================================
  // GPU RENDERING SHADER
  // ==========================================

  const renderVertex = `#version 300 es

    precision highp float;

    layout(location = 0) in vec4 particle;
    layout(location = 1) in vec4 state;

    uniform float uScale;

    out float vDiameter;

    void main() {
      vec2 position =
        particle.xy + state.xy;

      vec2 clip =
        position / 1000.0 * 2.0 - 1.0;

      gl_Position = vec4(
        clip.x,
        -clip.y,
        0.0,
        1.0
      );

      vDiameter = particle.z * uScale;

      gl_PointSize = max(
        1.0,
        vDiameter + 1.0
      );
    }
  `;

  const renderFragment = `#version 300 es

    precision highp float;

    in float vDiameter;

    out vec4 color;

    void main() {
      vec2 uv = abs(gl_PointCoord - 0.5);

      float pointSize = max(
        1.0,
        vDiameter + 1.0
      );

      vec2 distanceFromCenter =
        uv * pointSize;

      vec2 coverage = clamp(
        vec2(vDiameter * 0.5 + 0.5) -
        distanceFromCenter,
        0.0,
        1.0
      );

      float alpha =
        coverage.x * coverage.y * 0.94;

      float ink = 43.0 / 255.0;

      color = vec4(
        vec3(ink) * alpha,
        alpha
      );
    }
  `;

  // ==========================================
  // SHADER COMPILATION
  // ==========================================

  function compileShader(type, source) {
    const shader = gl.createShader(type);

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);

      gl.deleteShader(shader);

      throw new Error(error);
    }

    return shader;
  }

  function createProgram(vertex, fragment, feedback) {
    const vs = compileShader(gl.VERTEX_SHADER, vertex);

    const fs = compileShader(gl.FRAGMENT_SHADER, fragment);

    const program = gl.createProgram();

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);

    if (feedback) {
      gl.transformFeedbackVaryings(
        program,
        ["nextState"],
        gl.INTERLEAVED_ATTRIBS,
      );
    }

    gl.linkProgram(program);

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program);

      gl.deleteProgram(program);

      throw new Error(error);
    }

    return program;
  }

  let physicsProgram;
  let renderProgram;

  try {
    physicsProgram = createProgram(physicsVertex, physicsFragment, true);

    renderProgram = createProgram(renderVertex, renderFragment, false);
  } catch (error) {
    console.error("Particle WebGL error:", error);

    if (physicsProgram) {
      gl.deleteProgram(physicsProgram);
    }

    gpuCanvas.remove();

    return touchPortrait(canvas, prepared);
  }

  // ==========================================
  // PARTICLE DATA
  // ==========================================

  let totalLength = 0;

  for (const row of rows) {
    totalLength += row.length;
  }

  const particleData = new Float32Array(totalLength);

  let offset = 0;

  for (const row of rows) {
    particleData.set(row, offset);
    offset += row.length;
  }

  const count = totalLength / 4;

  const particleBuffer = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);

  gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.STATIC_DRAW);

  // Two GPU buffers for position and velocity.
  // No per-frame JavaScript particle calculations.

  const stateBuffers = [gl.createBuffer(), gl.createBuffer()];

  const emptyState = new Float32Array(totalLength);

  for (const buffer of stateBuffers) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.bufferData(gl.ARRAY_BUFFER, emptyState, gl.DYNAMIC_COPY);
  }

  // ==========================================
  // VERTEX ARRAY OBJECTS
  // ==========================================

  const vaos = stateBuffers.map((buffer) => {
    const vao = gl.createVertexArray();

    gl.bindVertexArray(vao);

    gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);

    gl.enableVertexAttribArray(0);

    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.enableVertexAttribArray(1);

    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 16, 0);

    gl.bindVertexArray(null);

    return vao;
  });

  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const feedback = gl.createTransformFeedback();

  // ==========================================
  // CACHE UNIFORM LOCATIONS
  // ==========================================

  const uniforms = {};

  [
    "uMouse",
    "uHover",
    "uDt",
    "uRadius",
    "uStrength",
    "uSpring",
    "uFriction",
    "uStationary",
  ].forEach((name) => {
    uniforms[name] = gl.getUniformLocation(physicsProgram, name);
  });

  gl.useProgram(physicsProgram);

  gl.uniform1f(uniforms.uRadius, radius);
  gl.uniform1f(uniforms.uStrength, strength);
  gl.uniform1f(uniforms.uSpring, spring);
  gl.uniform1f(uniforms.uFriction, friction);

  gl.uniform1f(uniforms.uStationary, stationaryRatio);

  const scaleUniform = gl.getUniformLocation(renderProgram, "uScale");

  gl.useProgram(renderProgram);

  gl.uniform1f(scaleUniform, scale);

  gl.viewport(0, 0, pixelSize, pixelSize);

  gl.clearColor(0, 0, 0, 0);

  gl.disable(gl.DEPTH_TEST);

  gl.enable(gl.BLEND);

  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // ==========================================
  // ANIMATION STATE
  // ==========================================

  let readIndex = 0;

  let frame = 0;
  let last = 0;

  let releaseTimer;
  let mouseX = -1000;
  let mouseY = -1000;

  let targetX = -1000;
  let targetY = -1000;

  let hovering = false;
  let formed = false;
  let gpuVisible = false;
  let contextLost = false;

  let releasedAt = 0;

  const start = performance.now();

  let inView = true;
  function wake() {
    if (inView && !document.hidden && !frame && !contextLost) {
      frame = requestAnimationFrame(draw);
    }
  }

  // ==========================================
  // PRESERVE ORIGINAL ENTRY ANIMATION
  // ==========================================

  function formation(t) {
    grains.fill(0);

    const drift = (1 - t) ** 3;

    for (const row of rows) {
      for (let i = 0; i < row.length; i += 20) {
        const x = ((row[i] + drift * (row[i + 3] * 500 + 110)) * scale) | 0;

        const y =
          ((row[i + 1] + drift * (Math.sin(row[i + 3] * 64) * 235 - 80)) *
            scale) |
          0;

        if (x < 0 || x >= pixelSize - 1 || y < 0 || y >= pixelSize - 1)
          continue;

        const k = y * pixelSize + x;

        grains[k] = 0xd82b2b2b;

        if (row[i + 2] * scale > 1.15) {
          grains[k + 1] = 0xc82b2b2b;
        }
      }
    }

    ctx.putImageData(cloud, 0, 0);

    ctx.globalAlpha = clamp((t - 0.2) / 0.8);

    ctx.drawImage(still, 0, 0);

    ctx.globalAlpha = 1;
  }

  // ==========================================
  // GPU PHYSICS UPDATE
  // ==========================================

  function updateGPU(dt) {
    const writeIndex = 1 - readIndex;

    gl.useProgram(physicsProgram);

    gl.uniform2f(uniforms.uMouse, mouseX, mouseY);

    gl.uniform1f(uniforms.uHover, hovering ? 1 : 0);

    gl.uniform1f(uniforms.uDt, dt);

    gl.bindVertexArray(vaos[readIndex]);

    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, feedback);

    gl.bindBufferBase(
      gl.TRANSFORM_FEEDBACK_BUFFER,
      0,
      stateBuffers[writeIndex],
    );

    gl.enable(gl.RASTERIZER_DISCARD);

    gl.beginTransformFeedback(gl.POINTS);

    gl.drawArrays(gl.POINTS, 0, count);

    gl.endTransformFeedback();

    gl.disable(gl.RASTERIZER_DISCARD);

    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);

    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);

    gl.bindVertexArray(null);

    readIndex = writeIndex;
  }

  // ==========================================
  // GPU RENDERING
  // ==========================================

  function renderGPU() {
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(renderProgram);

    gl.bindVertexArray(vaos[readIndex]);

    // All particles rendered in one draw call.

    gl.drawArrays(gl.POINTS, 0, count);

    gl.bindVertexArray(null);
  }

  function showGPU() {
    if (gpuVisible) return;

    gpuCanvas.style.visibility = "inherit";
    canvas.style.visibility = "hidden";

    gpuVisible = true;
  }

  function showStatic() {
    gpuCanvas.style.visibility = "hidden";
    canvas.style.visibility = "inherit";

    gpuVisible = false;

    home?.classList.remove("particle-hover");
  }

  function resetPhysics() {
    for (const buffer of stateBuffers) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

      gl.bufferSubData(gl.ARRAY_BUFFER, 0, emptyState);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    readIndex = 0;
  }

  // ==========================================
  // MAIN ANIMATION LOOP
  // ==========================================

  function draw(now) {
    frame = 0;

    if (contextLost) return;

    const dt = last ? Math.min((now - last) / 16.667, 1.5) : 1;

    last = now;

    // Original portrait formation.

    if (!formed) {
      const t =
        reduced.matches || !animateEntry ? 1 : clamp((now - start) / 950);

      if (t < 1) {
        formation(t);
        wake();
        return;
      }

      formed = true;

      ctx.clearRect(0, 0, pixelSize, pixelSize);

      ctx.drawImage(still, 0, 0);
    }

    if (reduced.matches) {
      hovering = false;

      resetPhysics();
      showStatic();

      last = 0;

      return;
    }

    if (!hovering && !gpuVisible) {
      last = 0;
      return;
    }

    // Smooth cursor movement.

    const smoothing = 1 - Math.pow(0.65, dt);

    mouseX += (targetX - mouseX) * smoothing;

    mouseY += (targetY - mouseY) * smoothing;

    // Everything below runs on the GPU.

    updateGPU(dt);

    renderGPU();

    showGPU();

    // Stop the GPU after elastic recovery.

    if (!hovering && (pageY() > 8 || now - releasedAt > 1400)) {
      resetPhysics();

      showStatic();

      last = 0;

      return;
    }

    wake();
  }

  // ==========================================
  // POINTER EVENTS
  // ==========================================

  function move(e) {
    if (reduced.matches || contextLost || (pageY() > 8 && !stage.closest(".bio-frame"))) return;

    const box = canvas.getBoundingClientRect();

    if (!box.width || !box.height) return;

    targetX = ((e.clientX - box.left) / box.width) * 1000;

    targetY = ((e.clientY - box.top) / box.height) * 1000;

    if (!hovering) {
      mouseX = targetX;
      mouseY = targetY;
    }

    hovering = true;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(release, 540);

    home?.classList.add("particle-hover");

    wake();
  }

  function release() {
    if (!hovering && !gpuVisible) return;

    hovering = false;

    releasedAt = performance.now();

    if (!gpuVisible) {
      home?.classList.remove("particle-hover");
    }

    wake();
  }

  function handleContextLoss(e) {
    e.preventDefault();

    contextLost = true;
    hovering = false;

    cancelAnimationFrame(frame);

    frame = 0;

    ctx.clearRect(0, 0, pixelSize, pixelSize);

    ctx.drawImage(still, 0, 0);

    showStatic();
  }

  function updateVisibility() {
    if (inView && !document.hidden) { wake(); return; }
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    hovering = false;
    clearTimeout(releaseTimer);
    if (formed && gpuVisible && !contextLost) {
      resetPhysics();
      showStatic();
    }
  }
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateVisibility();
  });
  visibility.observe(stage);
  listen(document, "visibilitychange", updateVisibility);
  listen(stage, "pointermove", move);
  listen(stage, "pointerleave", release);
  listen(stage, "pointercancel", release);

  listen(window, "blur", release);
  listen(window, "scroll", () => { if (hovering) release(); });

  listen(reduced, "change", () => {
    release();
    wake();
  });

  listen(gpuCanvas, "webglcontextlost", handleContextLoss);

  wake();

  // ==========================================
  // CLEANUP
  // ==========================================

  return () => {
    clearTimeout(releaseTimer);
    visibility.disconnect();
    controller.abort();

    cancelAnimationFrame(frame);

    gl.deleteProgram(physicsProgram);
    gl.deleteProgram(renderProgram);

    gl.deleteBuffer(particleBuffer);

    stateBuffers.forEach((buffer) => {
      gl.deleteBuffer(buffer);
    });

    vaos.forEach((vao) => {
      gl.deleteVertexArray(vao);
    });

    gl.deleteTransformFeedback(feedback);

    gpuCanvas.remove();

    canvas.style.visibility = "inherit";

    home?.classList.remove("particle-hover");
  };
}
