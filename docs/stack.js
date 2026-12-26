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

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let activeIndex = 0;
  let paused = reducedMotion;
  let timerId = null;

  // Interactive camera tilt state (gentle, clamped)
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let dragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let rafId = null;

  // Store projected plate hitboxes for click-to-select on canvas
  let hitPolygons = [];

  function formatHeadline(raw) {
    // Convert *word* into <em>word</em> safely without innerHTML injection
    const frag = document.createDocumentFragment();
    const parts = raw.split(/(\*[^*]+\*)/g);
    for (const part of parts) {
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        const em = document.createElement("em");
        em.textContent = part.slice(1, -1);
        frag.appendChild(em);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    }
    return frag;
  }

  // Build text slides & clickable step rail
  const items = [];
  const buttons = [];

  layers.forEach((layer, idx) => {
    const item = document.createElement("div");
    item.className = "sf-item";
    item.dataset.active = idx === 0 ? "true" : "false";

    const kicker = document.createElement("div");
    kicker.className = "sf-kicker";
    kicker.textContent = layer.kicker;

    const heading = document.createElement(idx === 0 ? "h2" : "h3");
    heading.appendChild(formatHeadline(layer.head));

    const body = document.createElement("p");
    body.textContent = layer.body;

    const metric = document.createElement("div");
    metric.className = "sf-metric";
    metric.textContent = layer.metric;

    item.append(kicker, heading, body, metric);
    slotEl.appendChild(item);
    items.push(item);

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sf-step";
    btn.setAttribute("aria-current", idx === 0 ? "step" : "false");

    const dot = document.createElement("span");
    dot.className = "sf-dot";
    dot.setAttribute("aria-hidden", "true");

    const num = document.createElement("span");
    num.className = "n";
    num.textContent = layer.num;

    const title = document.createElement("span");
    title.className = "t";
    title.textContent = layer.title;

    btn.append(dot, num, title);
    btn.addEventListener("click", () => {
      setActive(idx, true);
    });
    li.appendChild(btn);
    listEl.appendChild(li);
    buttons.push(btn);
  });

  function updateUI() {
    items.forEach((el, i) => {
      el.dataset.active = i === activeIndex ? "true" : "false";
    });
    buttons.forEach((btn, i) => {
      btn.classList.toggle("on", i === activeIndex);
      btn.classList.toggle("past", i < activeIndex);
      btn.setAttribute("aria-current", i === activeIndex ? "step" : "false");
    });
    if (fillEl) {
      const progress = layers.length > 1 ? activeIndex / (layers.length - 1) : 1;
      fillEl.style.transform = `scaleY(${progress})`;
    }
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.textContent = paused ? "Play tour" : "Pause tour";
    }
  }

  function scheduleTour() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (!paused) {
      timerId = window.setInterval(() => {
        if (document.hidden) return;
        activeIndex = (activeIndex + 1) % layers.length;
        updateUI();
        requestDraw();
      }, 4200);
    }
  }

  function setActive(index, userTriggered) {
    activeIndex = Math.max(0, Math.min(layers.length - 1, index));
    if (userTriggered) {
      paused = true;
    }
    updateUI();
    scheduleTour();
    requestDraw();
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      updateUI();
      scheduleTour();
    });
  }

  // Isometric projection for a 3D diamond plate
  function isoProject(x, y, z, cx, cy, scale) {
    const yaw = 0.785398 + tiltX * 0.22; // ~45deg + subtle drag
    const pitch = 0.52 + tiltY * 0.14;
    const rx = x * Math.cos(yaw) - y * Math.sin(yaw);
    const ry = x * Math.sin(yaw) + y * Math.cos(yaw);
    return {
      x: cx + rx * scale,
      y: cy + ry * Math.sin(pitch) * scale - z * scale,
    };
  }

  function drawPlateGlyph(index, cx, cy, z, scale, isActive) {
    const stroke = isActive ? "#E5A952" : "rgba(180, 190, 206, 0.42)";
    const fill = isActive ? "rgba(229, 169, 82, 0.22)" : "rgba(255, 255, 255, 0.04)";
    ctx.strokeStyle = stroke;
    ctx.fillStyle = fill;
    ctx.lineWidth = isActive ? 1.8 : 1.1;

    const p = (x, y) => isoProject(x, y, z + 0.015, cx, cy, scale);

    if (index === 0) {
      // Play triangle inside frame
      const a = p(-0.22, -0.24);
      const b = p(0.32, 0);
      const c = p(-0.22, 0.24);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (index === 1) {
      // Audio waveform bars + timeline lines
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
      // Branching two-pattern split (Pattern 1 + Pattern 2)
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
        ctx.arc(pt.x, pt.y, isActive ? 4.2 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.fill();
      });
    } else if (index === 3) {
      // SKILL.md document lines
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
      // Reuse check / active grid nodes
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
        ctx.arc(pt.x, pt.y, isActive ? 3.8 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.fill();
      });
    }
  }

  function drawScene() {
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

    // Smoothly approach tilt targets
    tiltX += (targetTiltX - tiltX) * (reducedMotion ? 1 : 0.14);
    tiltY += (targetTiltY - tiltY) * (reducedMotion ? 1 : 0.14);

    const compact = w < 460;
    const cx = compact ? w * 0.44 : w * 0.38;
    const cy = h * 0.54;
    const scale = compact ? Math.min(w * 0.22, h * 0.23, 88) : Math.min(w * 0.22, h * 0.25, 124);
    const half = 0.92;
    const thickness = 0.085;
    const gap = 0.44;
    const totalHeight = (layers.length - 1) * gap;

    hitPolygons = [];

    // Draw from bottom layer (index 4) to top layer (index 0)
    for (let i = layers.length - 1; i >= 0; i--) {
      const isActive = i === activeIndex;
      const baseZ = (layers.length - 1 - i) * gap - totalHeight * 0.5;
      const lift = isActive ? 0.12 : 0;
      const z = baseZ + lift;

      const corners = [
        isoProject(-half, -half, z, cx, cy, scale),
        isoProject(half, -half, z, cx, cy, scale),
        isoProject(half, half, z, cx, cy, scale),
        isoProject(-half, half, z, cx, cy, scale),
      ];
      const botCorners = [
        isoProject(-half, -half, z - thickness, cx, cy, scale),
        isoProject(half, -half, z - thickness, cx, cy, scale),
        isoProject(half, half, z - thickness, cx, cy, scale),
        isoProject(-half, half, z - thickness, cx, cy, scale),
      ];

      // Side bevel faces (front-right & front-left)
      ctx.beginPath();
      ctx.moveTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(botCorners[2].x, botCorners[2].y);
      ctx.lineTo(botCorners[1].x, botCorners[1].y);
      ctx.closePath();
      ctx.fillStyle = isActive ? "rgba(229, 169, 82, 0.24)" : "rgba(255, 255, 255, 0.045)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.lineTo(botCorners[3].x, botCorners[3].y);
      ctx.lineTo(botCorners[2].x, botCorners[2].y);
      ctx.closePath();
      ctx.fillStyle = isActive ? "rgba(229, 169, 82, 0.14)" : "rgba(255, 255, 255, 0.025)";
      ctx.fill();

      // Top face
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      ctx.lineTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.closePath();

      ctx.fillStyle = isActive ? "rgba(26, 29, 38, 0.96)" : "rgba(18, 20, 26, 0.88)";
      ctx.fill();
      ctx.lineWidth = isActive ? 1.6 : 1;
      ctx.strokeStyle = isActive ? "#E5A952" : "rgba(255, 255, 255, 0.14)";
      ctx.stroke();

      // Subtle inner schematic glyph
      drawPlateGlyph(i, cx, cy, z, scale, isActive);

      // Layer callout on right edge (compact number on narrow viewports so it never clips)
      const tagPt = isoProject(half + 0.14, 0, z, cx, cy, scale);
      ctx.font = `500 11.5px "JetBrains Mono", monospace`;
      ctx.fillStyle = isActive ? "#E5A952" : "rgba(167, 175, 190, 0.65)";
      ctx.textBaseline = "middle";
      const label = compact ? layers[i].num : `${layers[i].num} ${layers[i].title}`;
      ctx.fillText(label, tagPt.x + 8, tagPt.y);

      hitPolygons.push({ index: i, corners });
    }

    const moving = Math.abs(targetTiltX - tiltX) > 0.002 || Math.abs(targetTiltY - tiltY) > 0.002;
    if (moving && !reducedMotion) {
      rafId = requestAnimationFrame(drawScene);
    } else {
      rafId = null;
    }
  }

  function requestDraw() {
    if (!rafId) {
      rafId = requestAnimationFrame(drawScene);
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

  let dragMoved = false;

  stageEl.addEventListener("pointerdown", (e) => {
    dragging = true;
    dragMoved = false;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    stageEl.setPointerCapture(e.pointerId);
  });

  stageEl.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    targetTiltX = Math.max(-1, Math.min(1, targetTiltX + dx * 0.006));
    targetTiltY = Math.max(-0.8, Math.min(0.8, targetTiltY + dy * 0.006));
    requestDraw();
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
      // Check top-most rendered polygons first (reverse order of draw)
      for (let k = hitPolygons.length - 1; k >= 0; k--) {
        if (pointInQuad(px, py, hitPolygons[k].corners)) {
          setActive(hitPolygons[k].index, true);
          break;
        }
      }
    }
  });

  stageEl.addEventListener("pointercancel", () => {
    dragging = false;
  });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => requestDraw()).observe(stageEl);
  } else {
    window.addEventListener("resize", requestDraw);
  }

  updateUI();
  scheduleTour();
  requestDraw();
})();
