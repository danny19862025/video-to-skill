/* Interactive 5-Layer Isometric Pipeline Stage
   Animation rules aligned with gentoo-gui-installer / Agent Layer Stack (MIT):
   - Word-by-word masked headline reveal (.w > .wi) with on / out / off transitions
   - Two-half-step damped spring physics per plate (lift & highlight)
   - Gentle camera sway + mouse pointer parallax + drag-to-tilt
   - Subtle isometric floor grid & traveling vertical signal pulses between plates
   - Continuous rail progress fill + hover preview + click pin + keyboard arrows */
(() => {
  "use strict";

  const dataEl = document.getElementById("pipeline-data");
  const slotEl = document.getElementById("sf-slot");
  const listEl = document.getElementById("sf-list");
  const fillEl = document.getElementById("sf-fill");
  const pauseBtn = document.getElementById("sf-pause");
  const stageEl = document.getElementById("sf-stage");
  const canvas = document.getElementById("sf-canvas");

  if (!dataEl || !slotEl || !listEl || !canvas) return;

  let layers = [];
  try {
    layers = JSON.parse(dataEl.textContent || "{}").layers || [];
  } catch {
    return;
  }
  if (!layers.length) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = layers.length;
  const INTERVAL = 5.0; // seconds per tour stop

  // Two-half-step damped spring helper (matching gentoo-gui-installer stack.js)
  function spring(x, v, to, k, c, dt) {
    const h = dt * 0.5;
    for (let s = 0; s < 2; s++) {
      v += (-k * (x - to) - c * v) * h;
      x += v * h;
    }
    return [x, v];
  }

  // Build masked word spans safely (no raw HTML injection)
  function buildWordMask(text) {
    const frag = document.createDocumentFragment();
    let wordIndex = 0;
    const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
    for (const part of parts) {
      const isEm = part.startsWith("*") && part.endsWith("*") && part.length > 2;
      const content = isEm ? part.slice(1, -1) : part;
      const tokens = content.split(/(\s+)/);
      for (const tok of tokens) {
        if (!tok) continue;
        if (/^\s+$/.test(tok)) {
          frag.appendChild(document.createTextNode(tok));
          continue;
        }
        const outer = document.createElement("span");
        outer.className = "w";
        const inner = document.createElement("span");
        inner.className = "wi";
        inner.style.setProperty("--i", String(wordIndex++));
        if (isEm) {
          const em = document.createElement("em");
          em.textContent = tok;
          inner.appendChild(em);
        } else {
          inner.textContent = tok;
        }
        outer.appendChild(inner);
        frag.appendChild(outer);
      }
    }
    return frag;
  }

  // Build slides + diamond-bead rail controls
  const items = [];
  const buttons = [];

  layers.forEach((layer, idx) => {
    const item = document.createElement("div");
    item.className = "sf-item";
    item.dataset.state = idx === 0 ? "on" : "off";
    item.setAttribute("aria-hidden", idx === 0 ? "false" : "true");

    const kicker = document.createElement("div");
    kicker.className = "sf-kicker fade";
    kicker.style.setProperty("--d", "0");
    kicker.textContent = layer.kicker;

    const heading = document.createElement(idx === 0 ? "h2" : "h3");
    heading.appendChild(buildWordMask(layer.head));

    const body = document.createElement("p");
    body.className = "fade";
    body.style.setProperty("--d", "1");
    body.textContent = layer.body;

    const metric = document.createElement("div");
    metric.className = "sf-metric fade";
    metric.style.setProperty("--d", "2");
    metric.textContent = layer.metric;

    item.append(kicker, heading, body, metric);
    slotEl.appendChild(item);
    items.push(item);

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sf-step";
    btn.setAttribute("aria-pressed", "false");

    const beadSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    beadSvg.setAttribute("class", "sf-bead");
    beadSvg.setAttribute("width", "13");
    beadSvg.setAttribute("height", "13");
    beadSvg.setAttribute("viewBox", "0 0 13 13");
    beadSvg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6.5 1.2 L11.8 6.5 L6.5 11.8 L1.2 6.5 Z");
    beadSvg.appendChild(path);

    const num = document.createElement("span");
    num.className = "n";
    num.textContent = layer.num;

    const title = document.createElement("span");
    title.className = "t";
    title.textContent = layer.title;

    btn.append(beadSvg, num, title);

    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        state.hover = idx;
        syncTextState();
      }
    });
    btn.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") {
        state.hover = null;
        syncTextState();
      }
    });
    btn.addEventListener("focus", () => {
      if (btn.matches(":focus-visible")) {
        state.hover = idx;
        syncTextState();
      }
    });
    btn.addEventListener("blur", () => {
      state.hover = null;
      syncTextState();
    });
    btn.addEventListener("click", () => {
      pinLayer(idx);
    });
    btn.addEventListener("keydown", (e) => {
      const map = {
        ArrowDown: (idx + 1) % N,
        ArrowRight: (idx + 1) % N,
        ArrowUp: (idx - 1 + N) % N,
        ArrowLeft: (idx - 1 + N) % N,
        Home: 0,
        End: N - 1,
      };
      if (e.key === "Escape") {
        state.locked = null;
        state.paused = false;
        syncTextState();
      } else if (map[e.key] != null) {
        e.preventDefault();
        buttons[map[e.key]].focus();
      }
    });

    li.appendChild(btn);
    listEl.appendChild(li);
    buttons.push(btn);
  });

  // State: hover beats locked (pinned) beats auto-tour cycle
  const state = {
    cycle: 0,
    hover: null,
    locked: null,
    paused: reducedMotion,
    shownItem: 0,
    tourElapsed: 0,
  };

  function shownIndex() {
    return state.hover ?? state.locked ?? state.cycle;
  }

  function isHeld() {
    return state.paused || state.locked != null || state.hover != null;
  }

  function syncTextState() {
    const q = shownIndex();
    if (q !== state.shownItem) {
      items.forEach((el, i) => {
        el.dataset.state = i === q ? "on" : i === state.shownItem ? "out" : "off";
        el.setAttribute("aria-hidden", i !== q ? "true" : "false");
      });
      state.shownItem = q;
    }
    buttons.forEach((btn, i) => {
      btn.classList.toggle("on", i === q);
      btn.classList.toggle("past", i < q);
      btn.setAttribute("aria-pressed", String(state.locked === i));
      if (i === q) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });
    if (pauseBtn) {
      const effectivelyPaused = state.paused || state.locked != null;
      pauseBtn.setAttribute("aria-pressed", String(effectivelyPaused));
      pauseBtn.textContent = effectivelyPaused ? "Play tour" : "Pause tour";
    }
    if (reducedMotion && fillEl) {
      fillEl.style.transform = `scaleY(${N > 1 ? q / (N - 1) : 1})`;
    }
  }

  function pinLayer(idx) {
    if (state.locked === idx) {
      state.locked = null;
      state.paused = false;
    } else {
      state.locked = idx;
      state.cycle = idx;
      state.tourElapsed = 0;
    }
    syncTextState();
    if (reducedMotion) drawFrame(0, 0);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      if (state.locked != null) {
        state.locked = null;
        state.paused = false;
      } else {
        state.paused = !state.paused;
      }
      syncTextState();
    });
  }

  // Per-plate spring states for lift & highlight intensity
  const plateLift = layers.map((_, i) => ({ x: i === 0 ? 1 : 0, v: 0 }));
  const plateHot = layers.map((_, i) => ({ x: i === 0 ? 1 : 0, v: 0 }));

  // Camera tilt (drag + pointer parallax)
  let dragTiltX = 0;
  let dragTiltY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let camX = 0;
  let camY = 0;
  let dragging = false;
  let dragMoved = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let hitPolygons = [];

  function isoProject(x, y, z, cx, cy, scale, yaw, pitch) {
    const rx = x * Math.cos(yaw) - y * Math.sin(yaw);
    const ry = x * Math.sin(yaw) + y * Math.cos(yaw);
    return {
      x: cx + rx * scale,
      y: cy + ry * Math.sin(pitch) * scale - z * scale,
    };
  }

  function drawPlateGlyph(index, cx, cy, z, scale, yaw, pitch, hot) {
    const r = Math.round(180 + (229 - 180) * hot);
    const g = Math.round(190 + (169 - 190) * hot);
    const b = Math.round(206 + (82 - 206) * hot);
    const alpha = 0.36 + 0.64 * hot;
    const stroke = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    const fill = `rgba(${r},${g},${b},${(0.04 + 0.18 * hot).toFixed(3)})`;
    ctx.strokeStyle = stroke;
    ctx.fillStyle = fill;
    ctx.lineWidth = 1.1 + 0.7 * hot;

    const p = (x, y) => isoProject(x, y, z + 0.015, cx, cy, scale, yaw, pitch);

    if (index === 0) {
      const a = p(-0.22, -0.24);
      const bPt = p(0.32, 0);
      const c = p(-0.22, 0.24);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(bPt.x, bPt.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (index === 1) {
      const bars = [-0.4, -0.2, 0, 0.2, 0.4];
      const heights = [0.16, 0.34, 0.46, 0.28, 0.18];
      bars.forEach((bx, idx) => {
        const h = heights[idx];
        const t1 = p(bx, -h);
        const t2 = p(bx, h);
        ctx.beginPath();
        ctx.moveTo(t1.x, t1.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.stroke();
      });
    } else if (index === 2) {
      const root = p(-0.46, 0);
      const mid = p(-0.08, 0);
      const topBranch = p(0.42, -0.32);
      const botBranch = p(0.42, 0.32);
      ctx.beginPath();
      ctx.moveTo(root.x, root.y);
      ctx.lineTo(mid.x, mid.y);
      ctx.lineTo(topBranch.x, topBranch.y);
      ctx.moveTo(mid.x, mid.y);
      ctx.lineTo(botBranch.x, botBranch.y);
      ctx.stroke();
      [root, topBranch, botBranch].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.8 + 1.4 * hot, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.fill();
      });
    } else if (index === 3) {
      [-0.3, -0.1, 0.1, 0.3].forEach((row, rIdx) => {
        const len = rIdx === 0 ? 0.36 : rIdx === 3 ? 0.2 : 0.48;
        const l1 = p(-0.44, row);
        const l2 = p(-0.44 + len * 1.7, row);
        ctx.beginPath();
        ctx.moveTo(l1.x, l1.y);
        ctx.lineTo(l2.x, l2.y);
        ctx.stroke();
      });
    } else {
      const pts = [
        p(-0.32, -0.32), p(0.32, -0.32),
        p(-0.32, 0.32), p(0.32, 0.32),
        p(0, 0),
      ];
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[4].x, pts[4].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.moveTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[4].x, pts[4].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.stroke();
      pts.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5 + 1.3 * hot, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.fill();
      });
    }
  }

  function drawFrame(timeSec, dt) {
    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const active = shownIndex();

    // Advance auto-tour & continuous rail progress fill
    if (!reducedMotion && !isHeld() && !document.hidden) {
      state.tourElapsed += dt;
      if (state.tourElapsed >= INTERVAL) {
        state.tourElapsed = 0;
        state.cycle = (state.cycle + 1) % N;
        syncTextState();
      }
    }

    if (fillEl && !reducedMotion) {
      const frac = isHeld()
        ? (N > 1 ? active / (N - 1) : 1)
        : (active + Math.min(state.tourElapsed / INTERVAL, 1) * (active < N - 1 ? 1 : 0)) / Math.max(N - 1, 1);
      fillEl.style.transform = `scaleY(${Math.max(0, Math.min(1, frac)).toFixed(4)})`;
    }

    // Update damped springs for each plate
    for (let i = 0; i < N; i++) {
      const target = i === active ? 1 : 0;
      if (reducedMotion) {
        plateLift[i].x = target;
        plateHot[i].x = target;
      } else {
        [plateLift[i].x, plateLift[i].v] = spring(plateLift[i].x, plateLift[i].v, target, 140, 18, dt);
        [plateHot[i].x, plateHot[i].v] = spring(plateHot[i].x, plateHot[i].v, target, 120, 19, dt);
      }
    }

    // Subtle living camera sway (±5 deg) + pointer parallax (±3 deg) + drag
    const sway = reducedMotion ? 0 : Math.sin(timeSec * 0.45) * 0.085;
    const goalX = dragTiltX + ptrX * 0.06;
    const goalY = dragTiltY + ptrY * 0.04;
    camX += (goalX - camX) * (reducedMotion ? 1 : Math.min(1, dt * 8));
    camY += (goalY - camY) * (reducedMotion ? 1 : Math.min(1, dt * 8));

    const yaw = 0.72 + sway + camX * 0.24;
    const pitch = 0.54 + camY * 0.14;

    const compact = w < 460;
    const cx = compact ? w * 0.44 : w * 0.38;
    const cy = h * 0.55;
    const scale = compact ? Math.min(w * 0.22, h * 0.23, 88) : Math.min(w * 0.22, h * 0.25, 122);
    const half = 0.92;
    const thickness = 0.085;
    const gap = 0.44;
    const totalHeight = (N - 1) * gap;

    // Subtle isometric floor grid beneath the bottom plate
    const floorZ = -totalHeight * 0.5 - 0.36;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
    ctx.lineWidth = 1;
    for (let g = -1.6; g <= 1.61; g += 0.4) {
      const a1 = isoProject(g, -1.6, floorZ, cx, cy, scale, yaw, pitch);
      const a2 = isoProject(g, 1.6, floorZ, cx, cy, scale, yaw, pitch);
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(a2.x, a2.y);
      ctx.stroke();

      const b1 = isoProject(-1.6, g, floorZ, cx, cy, scale, yaw, pitch);
      const b2 = isoProject(1.6, g, floorZ, cx, cy, scale, yaw, pitch);
      ctx.beginPath();
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();
    }

    hitPolygons = [];

    // Draw plates bottom-to-top (index N-1 down to 0)
    for (let i = N - 1; i >= 0; i--) {
      const hot = Math.max(0, Math.min(1, plateHot[i].x));
      const lift = plateLift[i].x * 0.14;
      const baseZ = (N - 1 - i) * gap - totalHeight * 0.5;
      const z = baseZ + lift;

      const corners = [
        isoProject(-half, -half, z, cx, cy, scale, yaw, pitch),
        isoProject(half, -half, z, cx, cy, scale, yaw, pitch),
        isoProject(half, half, z, cx, cy, scale, yaw, pitch),
        isoProject(-half, half, z, cx, cy, scale, yaw, pitch),
      ];
      const botCorners = [
        isoProject(-half, -half, z - thickness, cx, cy, scale, yaw, pitch),
        isoProject(half, -half, z - thickness, cx, cy, scale, yaw, pitch),
        isoProject(half, half, z - thickness, cx, cy, scale, yaw, pitch),
        isoProject(-half, half, z - thickness, cx, cy, scale, yaw, pitch),
      ];

      // Traveling signal pulses between plates (3 subtle vertical rails)
      if (!reducedMotion && i > 0) {
        const ports = [[-0.52, -0.52], [0, -0.58], [0.52, -0.52]];
        ports.forEach(([px, py], pIdx) => {
          const zStart = baseZ + 0.02;
          const zEnd = baseZ + gap - thickness;
          const p0 = isoProject(px, py, zStart, cx, cy, scale, yaw, pitch);
          const p1 = isoProject(px, py, zEnd, cx, cy, scale, yaw, pitch);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          const phase = ((timeSec * 0.55 + pIdx * 0.33 + i * 0.19) % 1);
          const pulseZ = zEnd - phase * (zEnd - zStart);
          const pt = isoProject(px, py, pulseZ, cx, cy, scale, yaw, pitch);
          ctx.fillStyle = `rgba(229, 169, 82, ${(0.22 + 0.45 * Math.sin(phase * Math.PI)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Front-right & front-left beveled edges
      ctx.beginPath();
      ctx.moveTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(botCorners[2].x, botCorners[2].y);
      ctx.lineTo(botCorners[1].x, botCorners[1].y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${Math.round(255 + (229 - 255) * hot)},${Math.round(255 + (169 - 255) * hot)},${Math.round(255 + (82 - 255) * hot)},${(0.045 + 0.21 * hot).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.lineTo(botCorners[3].x, botCorners[3].y);
      ctx.lineTo(botCorners[2].x, botCorners[2].y);
      ctx.closePath();
      ctx.fillStyle = `rgba(${Math.round(255 + (229 - 255) * hot)},${Math.round(255 + (169 - 255) * hot)},${Math.round(255 + (82 - 255) * hot)},${(0.025 + 0.12 * hot).toFixed(3)})`;
      ctx.fill();

      // Top plate face
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      ctx.lineTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.closePath();

      const bgR = Math.round(18 + 9 * hot);
      const bgG = Math.round(20 + 10 * hot);
      const bgB = Math.round(26 + 13 * hot);
      ctx.fillStyle = `rgba(${bgR},${bgG},${bgB},${(0.88 + 0.09 * hot).toFixed(3)})`;
      ctx.fill();
      ctx.lineWidth = 1 + 0.65 * hot;
      ctx.strokeStyle = hot > 0.05
        ? `rgba(${Math.round(255 + (229 - 255) * hot)},${Math.round(255 + (169 - 255) * hot)},${Math.round(255 + (82 - 255) * hot)},${(0.15 + 0.85 * hot).toFixed(3)})`
        : "rgba(255, 255, 255, 0.14)";
      ctx.stroke();

      drawPlateGlyph(i, cx, cy, z, scale, yaw, pitch, hot);

      // Right-edge layer label (compact number on narrow viewports so it never clips)
      const tagPt = isoProject(half + 0.14, 0, z, cx, cy, scale, yaw, pitch);
      ctx.font = `500 11.5px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(${Math.round(167 + (229 - 167) * hot)},${Math.round(175 + (169 - 175) * hot)},${Math.round(190 + (82 - 190) * hot)},${(0.62 + 0.38 * hot).toFixed(3)})`;
      ctx.textBaseline = "middle";
      const label = compact ? layers[i].num : `${layers[i].num} ${layers[i].title}`;
      ctx.fillText(label, tagPt.x + 8, tagPt.y);

      hitPolygons.push({ index: i, corners });
    }
  }

  function pointInQuad(px, py, quad) {
    let inside = false;
    for (let i = 0, j = quad.length - 1; i < quad.length; j = i++) {
      const xi = quad[i].x, yi = quad[i].y;
      const xj = quad[j].x, yj = quad[j].y;
      const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  stageEl.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragMoved = false;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    stageEl.setPointerCapture(e.pointerId);
  });

  stageEl.addEventListener("pointermove", (e) => {
    const rect = stageEl.getBoundingClientRect();
    if (dragging) {
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      dragTiltX = Math.max(-1, Math.min(1, dragTiltX + dx * 0.006));
      dragTiltY = Math.max(-0.8, Math.min(0.8, dragTiltY + dy * 0.006));
      if (reducedMotion) drawFrame(0, 0);
    } else if (e.pointerType === "mouse") {
      ptrX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      ptrY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    }
  });

  stageEl.addEventListener("pointerleave", () => {
    ptrX = 0;
    ptrY = 0;
  });

  stageEl.addEventListener("pointerup", (e) => {
    if (dragging) {
      dragging = false;
      if (stageEl.hasPointerCapture(e.pointerId)) {
        stageEl.releasePointerCapture(e.pointerId);
      }
    }
    if (!dragMoved) {
      const rect = stageEl.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (let k = hitPolygons.length - 1; k >= 0; k--) {
        if (pointInQuad(px, py, hitPolygons[k].corners)) {
          pinLayer(hitPolygons[k].index);
          break;
        }
      }
    }
  });

  stageEl.addEventListener("pointercancel", () => {
    dragging = false;
  });

  // Only animate while stage is near viewport to save battery/CPU
  let inView = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
      },
      { rootMargin: "120px 0px" }
    ).observe(stageEl);
  }

  let lastTs = performance.now();
  function tick(ts) {
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    if (inView && !document.hidden) {
      drawFrame(ts / 1000, dt);
    }
    requestAnimationFrame(tick);
  }

  syncTextState();
  drawFrame(0, 0);
  canvas.classList.add("ready");

  if (!reducedMotion) {
    requestAnimationFrame(tick);
  } else if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => drawFrame(0, 0)).observe(stageEl);
  }
})();
