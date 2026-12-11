/* =========================================================================
 * LOCK IN — 3 Distinct Textured Optical & Material 3D Stage Worlds (v3.5)
 *   - Tab 1 (SL-1200): Midnight Blue Note Vinyl Lounge (risograph film grain,
 *     warm tungsten spotlight cone, airy wide-tracked knock-out Montserrat 900)
 *   - Tab 2 (Boombox): Dark Obsidian Analog Beat Studio (perforated studio
 *     acoustic baffle texture, reactive gold/red volumetric light columns, embers)
 *   - Tab 4 (Skill CD): Element-Tinted Museum Fluted Glass Gallery (fluted glass
 *     refraction, iridescent CD prism caustics, wide-tracked element watermark)
 * ========================================================================= */
(() => {
  const GOLD = "#f5ca45";
  const RED = "#e5482f";

  function hexToRgb(hex) {
    const clean = String(hex || "#f5ca45").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [245, 202, 69];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(rgb, a) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  }

  /* ===== Procedural Fine Film Grain & Acoustic Baffle Material Patterns ===== */
  const filmGrainPatternCanvas = (() => {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const g = c.getContext("2d");
    const img = g.createImageData(160, 160);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = Math.floor(Math.random() * 18); // ultra-fine subtle risograph grain
    }
    g.putImageData(img, 0, 0);
    return c;
  })();

  const acousticBaffleCanvas = (() => {
    // Perforated brushed aluminum / acoustic foam studio wall tile
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 48;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 48, 48);
    // Subtle brushed horizontal sheen lines
    g.fillStyle = "rgba(255, 249, 235, 0.025)";
    for (let y = 0; y < 48; y += 4) g.fillRect(0, y, 48, 1);
    // Staggered studio speaker-mesh micro-perforations
    const pts = [[12, 12], [36, 12], [24, 24], [0, 24], [48, 24], [12, 36], [36, 36]];
    pts.forEach(([px, py]) => {
      g.fillStyle = "rgba(0, 0, 0, 0.42)";
      g.beginPath(); g.arc(px, py, 2.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255, 249, 235, 0.07)";
      g.beginPath(); g.arc(px, py + 1.1, 1.4, 0, Math.PI); g.fill();
    });
    return c;
  })();

  /* ===== Wide-Tracked Character-by-Character Knock-Out Clean Outer Stroke ===== */
  const strokeBuf = document.createElement("canvas");
  const strokeCtx = strokeBuf.getContext("2d");

  function measureTracked(ctx, str, trackPx) {
    let total = 0;
    for (let i = 0; i < str.length; i += 1) {
      total += ctx.measureText(str[i]).width + trackPx;
    }
    return total;
  }

  function drawTracked(ctx, str, x0, y, trackPx, mode) {
    let x = x0;
    for (let i = 0; i < str.length; i += 1) {
      const ch = str[i];
      if (mode === "stroke") ctx.strokeText(ch, x, y);
      else ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + trackPx;
    }
  }

  function drawCleanTrackedOutlineRow(ctx, w, yPos, text, fontSize, scrollX, color, lineWidth = 1.65, trackRatio = 0.075, dpr = 2) {
    const sx = 1.12;
    const sy = 0.88;
    const bandH = Math.ceil(fontSize * 1.48);
    const needW = Math.ceil(w * dpr);
    const needH = Math.ceil(bandH * dpr);
    if (strokeBuf.width !== needW || strokeBuf.height !== needH) {
      strokeBuf.width = Math.max(1, needW);
      strokeBuf.height = Math.max(1, needH);
    }

    strokeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    strokeCtx.clearRect(0, 0, w, bandH);
    strokeCtx.save();
    strokeCtx.scale(sx, sy);
    strokeCtx.font = `900 ${fontSize}px "Montserrat", "Noto Sans SC", system-ui, sans-serif`;
    strokeCtx.textBaseline = "middle";
    strokeCtx.lineJoin = "round";
    strokeCtx.lineCap = "round";
    strokeCtx.miterLimit = 2;

    const trackPx = fontSize * trackRatio;
    const scaledW = w / sx;
    const midY = (bandH * 0.5) / sy;
    const unitW = Math.max(120, measureTracked(strokeCtx, text, trackPx));
    const offset = -(((scrollX / sx) % unitW) + unitW) % unitW;

    // Pass 1: Outer stroke
    strokeCtx.globalCompositeOperation = "source-over";
    strokeCtx.strokeStyle = color;
    strokeCtx.lineWidth = lineWidth * 2;
    for (let x = offset - unitW; x < scaledW + unitW; x += unitW) {
      drawTracked(strokeCtx, text, x, midY, trackPx, "stroke");
    }

    // Pass 2: Knock out interior -> razor-clean outer contour, crisp balanced spacing!
    strokeCtx.globalCompositeOperation = "destination-out";
    strokeCtx.fillStyle = "#000";
    for (let x = offset - unitW; x < scaledW + unitW; x += unitW) {
      drawTracked(strokeCtx, text, x, midY, trackPx, "fill");
    }
    strokeCtx.restore();
    strokeCtx.globalCompositeOperation = "source-over";

    ctx.drawImage(strokeBuf, 0, 0, needW, needH, 0, yPos - bandH * 0.5, w, bandH);
  }

  function drawTrackedFilledRow(ctx, w, yPos, text, fontSize, scrollX, color, trackRatio = 0.075) {
    const sx = 1.12;
    const sy = 0.88;
    ctx.save();
    ctx.scale(sx, sy);
    ctx.font = `900 ${fontSize}px "Montserrat", "Noto Sans SC", system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    const trackPx = fontSize * trackRatio;
    const scaledW = w / sx;
    const unitW = Math.max(120, measureTracked(ctx, text, trackPx));
    const offset = -(((scrollX / sx) % unitW) + unitW) % unitW;
    for (let x = offset - unitW; x < scaledW + unitW; x += unitW) {
      drawTracked(ctx, text, x, yPos / sy, trackPx, "fill");
    }
    ctx.restore();
  }

  /* ===== Organic Multi-Depth Luminous Particles ===== */
  function createParticles(count, w, h, warmRatio = 0.45) {
    return Array.from({ length: count }, (_, i) => {
      const layer = i % 3;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * (5 + layer * 7),
        vy: -(4 + Math.random() * (7 + layer * 8)),
        r: layer === 0 ? 5 + Math.random() * 8 : layer === 1 ? 2.0 + Math.random() * 2.5 : 0.9 + Math.random() * 1.3,
        alpha: layer === 0 ? 0.08 + Math.random() * 0.09 : layer === 1 ? 0.16 + Math.random() * 0.22 : 0.32 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        twinkle: 1.2 + Math.random() * 2.4,
        warm: Math.random() < warmRatio,
        layer,
      };
    });
  }

  function stepAndDrawParticles(ctx, list, w, h, dt, t, px, py, boost = 0, tintRgb = [245, 202, 69]) {
    const pointerX = px * w;
    const pointerY = py * h;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const p of list) {
      const speedMul = 1 + boost * (1.2 + p.layer * 0.8);
      p.x += (p.vx + Math.sin(t * 0.65 + p.phase) * 5) * dt * speedMul;
      p.y += p.vy * dt * speedMul;

      const dx = p.x - pointerX;
      const dy = p.y - pointerY;
      const d2 = dx * dx + dy * dy;
      if (d2 < 8500 && d2 > 4) {
        const force = (1 - d2 / 8500) * 34 * dt;
        p.x += (dx / Math.sqrt(d2)) * force;
        p.y += (dy / Math.sqrt(d2)) * force;
      }

      if (p.y < -18) { p.y = h + 16; p.x = Math.random() * w; }
      if (p.x < -18) p.x = w + 16;
      if (p.x > w + 18) p.x = -16;

      const twinkle = 0.6 + 0.4 * Math.sin(t * p.twinkle + p.phase);
      const a = Math.min(0.92, p.alpha * twinkle * (1 + boost * 0.7));
      const rgb = p.warm ? tintRgb : [255, 249, 235];
      const rad = p.r * (1 + boost * 0.24);
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.1);
      grad.addColorStop(0, rgba(rgb, a));
      grad.addColorStop(0.42, rgba(rgb, a * 0.42));
      grad.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function stepSoftPulses(ctx, pulses, dt) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      const rp = pulses[i];
      rp.age += dt;
      if (rp.age >= rp.life) { pulses.splice(i, 1); continue; }
      const u = rp.age / rp.life;
      const ease = 1 - Math.pow(1 - u, 3);
      const rad = rp.r + (rp.maxR - rp.r) * ease;
      const a = Math.pow(1 - u, 1.8) * 0.44;
      const grad = ctx.createRadialGradient(rp.x, rp.y, Math.max(1, rad - 28), rp.x, rp.y, rad + 12);
      grad.addColorStop(0, rgba(rp.rgb, 0));
      grad.addColorStop(0.68, rgba(rp.rgb, a));
      grad.addColorStop(1, rgba(rp.rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rad + 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function applyFilmGrain(ctx, w, h, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(filmGrainPatternCanvas, "repeat");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function setupStage(canvas, stage, particleCount = 38) {
    if (!canvas || !stage) return null;
    const ctx = canvas.getContext("2d");
    const st = {
      canvas, stage, ctx,
      w: 400, h: 260, dpr: 1,
      px: 0.5, py: 0.45, tx: 0.5, ty: 0.45,
      active: false,
      pulses: [],
      particles: createParticles(particleCount, 400, 260),
    };
    const resize = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      st.w = r.width;
      st.h = r.height;
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(st.w * st.dpr);
      canvas.height = Math.round(st.h * st.dpr);
    };
    resize();
    new ResizeObserver(resize).observe(stage);

    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      st.tx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      st.ty = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
      st.active = true;
    });
    stage.addEventListener("pointerdown", (e) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      st.tx = x / Math.max(1, r.width);
      st.ty = y / Math.max(1, r.height);
      st.pulses.push({ x, y, r: 10, maxR: Math.max(st.w, st.h) * 0.54, age: 0, life: 0.85, rgb: [245, 202, 69] });
      if (st.pulses.length > 6) st.pulses.shift();
    });
    stage.addEventListener("pointerleave", () => { st.tx = 0.5; st.ty = 0.45; st.active = false; });
    st.resize = resize;
    return st;
  }

  function bootStageBackdrops() {
    const hero = setupStage(document.getElementById("heroBgCanvas"), document.getElementById("hero3dStage"), 38);
    const audio = setupStage(document.getElementById("audioBgCanvas"), document.getElementById("audio3dStage"), 36);
    const insights = setupStage(document.getElementById("insightsBgCanvas"), document.getElementById("insights3dStage"), 40);

    let activeTab = "calendar";
    let rafId = null;
    let lastMs = performance.now();

    let heroSpinSpeed = 1.0;
    let heroMarqueeX = 0;
    let heroPulse = 0;

    let audioBass = 0;
    let audioEnergy = 0;
    const audioColLevels = new Float32Array(12);

    let cdTitle = "LOCK";
    let cdMeta = "880 MIN · RANK S";
    let cdAccentRgb = hexToRgb(RED);
    let cdSecondaryRgb = hexToRgb(GOLD);
    let cdMarqueeX = 0;
    let cdBurst = 0;

    /* =====================================================================
     * WORLD 1 (Tab 1 黑胶首屏): Midnight Blue Note Vinyl Lounge
     * Deep velvety midnight-cobalt + warm overhead tungsten spotlight cone
     * + fine risograph film grain + SINGLE airy wide-tracked kinetic band!
     * ===================================================================== */
    function drawHero(dt, t) {
      if (!hero) return;
      const { ctx, w, h, dpr } = hero;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      hero.px += (hero.tx - hero.px) * Math.min(1, dt * 5);
      hero.py += (hero.ty - hero.py) * Math.min(1, dt * 5);
      heroPulse *= Math.pow(0.02, dt);

      // Rich deep velvet midnight-cobalt gradient (dramatic vignette depth, NOT flat blue!)
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
      bg.addColorStop(0, "#2f46a8");
      bg.addColorStop(0.44, "#1e2e78");
      bg.addColorStop(0.82, "#111947");
      bg.addColorStop(1, "#0a0e29");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft Volumetric Overhead Warm Tungsten Studio Wash (smooth radial feather, NO sharp cone edges!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const washX = w * (0.34 + hero.px * 0.32);
      const wash = ctx.createRadialGradient(washX, -18, 12, washX, h * 0.34, w * 0.72);
      wash.addColorStop(0, `rgba(255, 240, 198, ${(0.24 + heroPulse * 0.16).toFixed(3)})`);
      wash.addColorStop(0.45, `rgba(245, 202, 69, ${(0.11 + heroPulse * 0.12).toFixed(3)})`);
      wash.addColorStop(1, "rgba(245, 202, 69, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      // Soft crimson-gold warm turntable back-rim glow
      const rim = ctx.createRadialGradient(w * 0.48, h * 0.54, 12, w * 0.48, h * 0.54, w * 0.48);
      rim.addColorStop(0, `rgba(229, 72, 47, ${(0.16 + heroPulse * 0.18).toFixed(3)})`);
      rim.addColorStop(0.55, `rgba(245, 202, 69, ${(0.08 + heroPulse * 0.1).toFixed(3)})`);
      rim.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Subtle architectural warm table horizon reflection below plinth
      const horizonY = h * 0.69;
      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      floorGrad.addColorStop(0, "rgba(255, 249, 235, 0.05)");
      floorGrad.addColorStop(0.08, "rgba(10, 14, 40, 0.24)");
      floorGrad.addColorStop(1, "rgba(8, 10, 26, 0.56)");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // 3-Row Opposing Kinetic Typography (balanced 0.075 tracking, crisp clean knock-out strokes!)
      heroMarqueeX = (heroMarqueeX + dt * 34 * heroSpinSpeed) % 3600;
      drawCleanTrackedOutlineRow(ctx, w, h * 0.27, "LOCK IN  ·  GROOVE ARCHIVE  ·  ", 44, heroMarqueeX, "rgba(255, 249, 235, 0.28)", 1.6, 0.075, dpr);
      drawTrackedFilledRow(ctx, w, h * 0.50, "PRESS THE BEAT  ·  33⅓ RPM  ·  ", 34, -heroMarqueeX * 0.68, "rgba(245, 202, 69, 0.13)", 0.075);
      drawCleanTrackedOutlineRow(ctx, w, h * 0.73, "FUNK SESSION  ·  KEEP LOCKING  ·  ", 42, heroMarqueeX * 0.54, "rgba(255, 249, 235, 0.20)", 1.5, 0.075, dpr);

      // Organic warm dust motes dancing inside the tungsten spotlight cone
      stepAndDrawParticles(ctx, hero.particles, w, h, dt, t, hero.px, hero.py, heroPulse, [245, 202, 69]);
      stepSoftPulses(ctx, hero.pulses, dt);

      // Authentic risograph film grain finish
      applyFilmGrain(ctx, w, h, 0.9);
    }

    /* =====================================================================
     * WORLD 2 (Tab 2 Boombox): Dark Obsidian Analog Beat Studio
     * Deep brushed charcoal-obsidian + micro-perforated acoustic studio wall
     * + live reactive vertical gold/red volumetric stage light pillars + embers!
     * ===================================================================== */
    function drawAudio(dt, t) {
      if (!audio) return;
      const { ctx, w, h, dpr } = audio;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      audio.px += (audio.tx - audio.px) * Math.min(1, dt * 5);
      audio.py += (audio.ty - audio.py) * Math.min(1, dt * 5);
      audioBass *= Math.pow(0.012, dt);
      audioEnergy *= Math.pow(0.08, dt);

      // Deep Brushed Obsidian Studio Wall (totally distinct from Tab 1's Midnight Cobalt!)
      const bg = ctx.createRadialGradient(w * (0.35 + audio.px * 0.3), h * 0.44, 14, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, audioBass > 0.15 ? "#2e2824" : "#22242c");
      bg.addColorStop(0.55, "#16171d");
      bg.addColorStop(1, "#0c0d11");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perforated Acoustic Studio Foam / Brushed Metal Wall Texture
      ctx.save();
      const baffle = ctx.createPattern(acousticBaffleCanvas, "repeat");
      if (baffle) {
        ctx.fillStyle = baffle;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();

      // 12 Soft Volumetric Studio Light Columns rising softly behind the Boombox (audio-reactive!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cols = 12;
      const colW = w / cols;
      for (let i = 0; i < cols; i += 1) {
        audioColLevels[i] *= Math.pow(0.025, dt);
        const idle = 0.16 + 0.1 * Math.sin(t * 1.4 + i * 0.72);
        const prox = Math.exp(-Math.pow(((i + 0.5) / cols - audio.px) * 4.2, 2)) * (audio.active ? 0.28 : 0);
        const lvl = Math.min(1, Math.max(idle + prox, audioColLevels[i]));
        const colH = h * (0.28 + lvl * 0.62);
        const x = i * colW;
        const isWarm = i === 2 || i === 3 || i === 8 || i === 9;
        const rgb = isWarm ? [229, 72, 47] : [245, 202, 69];

        const g = ctx.createLinearGradient(0, h, 0, h - colH);
        g.addColorStop(0, rgba(rgb, 0.24 * lvl + audioBass * 0.18));
        g.addColorStop(0.55, rgba(rgb, 0.08 * lvl));
        g.addColorStop(1, rgba(rgb, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, h - colH, colW - 4, colH);
      }

      // Twin Warm Amber & Signal-Red Woofer Studio Backlights
      [w * 0.27, w * 0.73].forEach((sx) => {
        const rad = 74 + audioBass * 66;
        const g = ctx.createRadialGradient(sx, h * 0.54, 4, sx, h * 0.54, rad);
        g.addColorStop(0, `rgba(245, 202, 69, ${(0.24 + audioBass * 0.42).toFixed(3)})`);
        g.addColorStop(0.52, `rgba(229, 72, 47, ${(0.12 + audioBass * 0.26).toFixed(3)})`);
        g.addColorStop(1, "rgba(229, 72, 47, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, h * 0.54, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Subtle glossy obsidian studio desk surface reflection beneath Boombox feet
      const deskY = h * 0.74;
      const deskG = ctx.createLinearGradient(0, deskY, 0, h);
      deskG.addColorStop(0, "rgba(245, 202, 69, 0.09)");
      deskG.addColorStop(0.06, "rgba(0, 0, 0, 0.35)");
      deskG.addColorStop(1, "rgba(0, 0, 0, 0.65)");
      ctx.fillStyle = deskG;
      ctx.fillRect(0, deskY, w, h - deskY);

      // 2-Row Opposing Kinetic Studio Typography behind Boombox (balanced 0.075 tracking!)
      drawCleanTrackedOutlineRow(ctx, w, h * 0.26, "FUNK LAB  ·  M90 SYNTH DECK  ·  ", 42, t * 24, "rgba(255, 249, 235, 0.24)", 1.55, 0.075, dpr);
      drawTrackedFilledRow(ctx, w, h * 0.68, "DROP THE BEAT  ·  LOCK IN  ·  ", 34, -t * 18, "rgba(245, 202, 69, 0.13)", 0.075);

      // Rising warm studio embers reacting to beat hits
      stepAndDrawParticles(ctx, audio.particles, w, h, dt, t, audio.px, audio.py, audioBass * 1.6, [245, 202, 69]);
      stepSoftPulses(ctx, audio.pulses, dt);
      applyFilmGrain(ctx, w, h, 0.7);
    }

    /* =====================================================================
     * WORLD 3 (Tab 4 元素 CD 展台): Museum Fluted Optical Prism Gallery
     * Element-tinted dark jewel mood + crisp fluted architectural glass ribs
     * + iridescent diagonal CD prism caustic sweep + wide-tracked element word!
     * ===================================================================== */
    function drawInsights(dt, t) {
      if (!insights) return;
      const { ctx, w, h, dpr } = insights;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      insights.px += (insights.tx - insights.px) * Math.min(1, dt * 5);
      insights.py += (insights.ty - insights.py) * Math.min(1, dt * 5);
      cdBurst *= Math.pow(0.018, dt);

      // Deep dark jewel-case gallery mood tinted richly by the selected Locking element!
      const gx = w * (0.56 + (insights.px - 0.5) * 0.28);
      const gy = h * (0.44 + (insights.py - 0.5) * 0.22);
      const bg = ctx.createRadialGradient(gx, gy, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.92);
      bg.addColorStop(0, rgba(cdAccentRgb, 0.52 + cdBurst * 0.28));
      bg.addColorStop(0.46, "#171d40");
      bg.addColorStop(1, "#090c1a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Crisp Fluted Architectural Glass Refraction Columns (signature prism gallery material!)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const ribs = 18;
      const ribW = w / ribs;
      for (let i = 0; i < ribs; i += 1) {
        const x = i * ribW;
        const nx = (i + 0.5) / ribs;
        const dist = Math.abs(nx - insights.px);
        const shimmer = Math.pow(Math.max(0, 1 - dist * 1.55), 2.0);
        const wave = 0.5 + 0.5 * Math.sin(nx * Math.PI * 4 - t * 0.55);
        const a = (0.02 + shimmer * 0.1 + wave * 0.024) * (1 + cdBurst * 0.65);

        const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
        g.addColorStop(0, "rgba(255, 255, 255, 0)");
        g.addColorStop(0.28, `rgba(255, 249, 235, ${(a * 0.95).toFixed(4)})`);
        g.addColorStop(0.55, rgba(cdSecondaryRgb, a * 0.72));
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, ribW, h);
      }

      // Iridescent Diagonal CD Optical Prism Caustic Sweep behind the spinning disc!
      const sweepX = w * (0.32 + insights.px * 0.48) + Math.sin(t * 0.4) * 26;
      const prism = ctx.createLinearGradient(sweepX - 115, 0, sweepX + 115, h);
      prism.addColorStop(0, "rgba(255, 255, 255, 0)");
      prism.addColorStop(0.32, `rgba(92, 230, 255, ${(0.08 + cdBurst * 0.1).toFixed(3)})`);
      prism.addColorStop(0.5, rgba(cdSecondaryRgb, 0.14 + cdBurst * 0.14));
      prism.addColorStop(0.68, rgba(cdAccentRgb, 0.11 + cdBurst * 0.12));
      prism.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = prism;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // 3-Row Dynamic Element-Name Opposing Kinetic Typography (balanced 0.075 tracking!)
      cdMarqueeX = (cdMarqueeX + dt * 28) % 3600;
      drawCleanTrackedOutlineRow(ctx, w, h * 0.26, `${cdTitle}  ·  ${cdMeta}  ·  `, 42, cdMarqueeX, "rgba(255, 249, 235, 0.26)", 1.55, 0.075, dpr);
      drawTrackedFilledRow(ctx, w, h * 0.50, "COMPACT DISC  ·  LOCKING ARCHIVE  ·  ", 32, -cdMarqueeX * 0.64, rgba(cdSecondaryRgb, 0.14), 0.075);
      drawCleanTrackedOutlineRow(ctx, w, h * 0.74, `${cdTitle}  ·  STUDIO EDITION  ·  `, 40, cdMarqueeX * 0.52, "rgba(255, 249, 235, 0.18)", 1.45, 0.075, dpr);

      stepAndDrawParticles(ctx, insights.particles, w, h, dt, t, insights.px, insights.py, cdBurst * 1.4, cdSecondaryRgb);
      stepSoftPulses(ctx, insights.pulses, dt);
      applyFilmGrain(ctx, w, h, 0.85);
    }

    function loop(now) {
      rafId = null;
      if (document.hidden) return;
      rafId = window.requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;
      const t = now * 0.001;

      if (activeTab === "calendar") drawHero(dt, t);
      else if (activeTab === "studio") {
        const st = document.getElementById("studio");
        const isFull = st?.classList.contains("combo-mode") || st?.classList.contains("craft-mode");
        if (!isFull) drawAudio(dt, t);
      } else if (activeTab === "history") drawInsights(dt, t);
    }

    function ensureRunning() {
      if (!rafId && !document.hidden) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) ensureRunning(); });
    ensureRunning();

    window.LockInStageBG = {
      setActiveTab(tab) {
        activeTab = tab;
        if (tab === "calendar") hero?.resize();
        if (tab === "studio") audio?.resize();
        if (tab === "history") insights?.resize();
        ensureRunning();
      },
      setTurntableSpin(speed) {
        heroSpinSpeed = Number.isFinite(speed) ? speed : 0;
      },
      pulseHero(colorHex = GOLD) {
        heroPulse = 1.0;
        if (hero) {
          hero.pulses.push({ x: hero.w * 0.5, y: hero.h * 0.48, r: 18, maxR: hero.w * 0.58, age: 0, life: 0.85, rgb: hexToRgb(colorHex) });
        }
      },
      pulseAudio(hits, isLock) {
        audioEnergy = 1.0;
        for (let i = 0; i < 12; i += 1) {
          let e = 0;
          if (hits?.K && (i <= 3 || i >= 8)) e += 0.95;
          if (hits?.S && i >= 3 && i <= 8) e += 0.9;
          if (hits?.H || hits?.O) e += 0.35;
          if (e > 0) audioColLevels[i] = Math.min(1, Math.max(audioColLevels[i], e * (0.78 + Math.random() * 0.25)));
        }
        if (hits?.K || hits?.S) {
          audioBass = Math.max(audioBass, isLock ? 1.0 : 0.65);
          if (audio && isLock) {
            audio.pulses.push({ x: audio.w * 0.5, y: audio.h * 0.52, r: 24, maxR: audio.w * 0.62, age: 0, life: 0.72, rgb: hexToRgb(RED) });
          }
        }
      },
      setSkillCDTheme(data, animate = false) {
        if (!data) return;
        cdTitle = String(data.name || "LOCK").toUpperCase();
        cdMeta = `${Number(data.totalMinutes) || 0} MIN · RANK ${data.rank || "NEW"}`;
        cdAccentRgb = hexToRgb(data.accent || RED);
        cdSecondaryRgb = hexToRgb(data.secondary || GOLD);
        if (animate && insights) {
          cdBurst = 1.0;
          insights.pulses.push({
            x: insights.w * 0.58,
            y: insights.h * 0.48,
            r: 20,
            maxR: insights.w * 0.65,
            age: 0,
            life: 0.82,
            rgb: cdSecondaryRgb,
          });
        }
      },
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootStageBackdrops);
  } else {
    bootStageBackdrops();
  }
})();
