import * as THREE from "./vendor/three.module.min.js";

const PALETTE = {
  ink: 0x171714,
  paper: 0xfff9eb,
  cream: 0xf2ead4,
  creamWarm: 0xe6dac0,
  red: 0xe5482f,
  yellow: 0xf5ca45,
  blue: 0x30449e,
  blueBright: 0x4b6bff,
  steel: 0xc9c4b6,
  desk: 0x243482,
};

const ENERGY_HEX = {
  1: 0xd7d2c4,
  2: 0xf0b76e,
  3: 0xf5ca45,
  4: 0xe5482f,
  5: 0x4b6bff,
};

/* =====================================================================
 * Cohesive Cel-Shaded / Ink-Outline Neo-Funk 3D Studio Engine (v3.0)
 *   1. Tab 1: SL-1200 MK2 Turntable (User-approved — kept intact!)
 *   2. Tab 2: High-Detail 80s Ghettoblaster Boombox (Zero clipping, fixed studio angle)
 *   3. Tab 4: Interactive 3D Skill Jewel-Case CD & Spinning Disc Showcase
 * ===================================================================== */
let sharedToonGradient = null;
function getToonGradient() {
  if (sharedToonGradient) return sharedToonGradient;
  const data = new Uint8Array([155, 155, 155, 255, 224, 224, 224, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonGradient = tex;
  return tex;
}

const inkLineMat = new THREE.LineBasicMaterial({ color: PALETTE.ink });
const inkOutlineMat = new THREE.MeshBasicMaterial({ color: PALETTE.ink, side: THREE.BackSide });

function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: getToonGradient(), ...opts });
}

function addInkEdges(mesh, threshold = 24) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  mesh.add(new THREE.LineSegments(edges, inkLineMat));
  return mesh;
}

function addInkHull(mesh, thickness = 1.05) {
  const hull = new THREE.Mesh(mesh.geometry, inkOutlineMat);
  hull.scale.setScalar(thickness);
  mesh.add(hull);
  return mesh;
}

function makeRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createStudioDeskFloor(yPos = -0.7, width = 22, depth = 11) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#243582";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(255, 249, 235, 0.11)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, 512, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, yPos, 0.6);
  return floor;
}

function makeRenderer(canvas, container) {
  try {
    const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    r.outputColorSpace = THREE.SRGBColorSpace;
    return r;
  } catch {
    container?.classList.add("no-webgl");
    return null;
  }
}

/* ===== Crisp Risograph Textures (Tab 1 SL-1200) ===== */
function createPosterVinylTexture() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2; const cy = size / 2;

  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  const wedge = (a0, a1, col) => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 495, a0, a1); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
  };
  wedge(-0.6, -0.18, "rgba(255, 249, 235, 0.14)");
  wedge(-0.52, -0.32, "rgba(245, 202, 69, 0.18)");
  wedge(Math.PI - 0.6, Math.PI - 0.18, "rgba(255, 249, 235, 0.12)");
  wedge(Math.PI - 0.5, Math.PI - 0.32, "rgba(48, 68, 158, 0.22)");
  ctx.restore();

  const gaps = [258, 336, 412, 480];
  for (let r = 198; r < 494; r += 6) {
    const isGap = gaps.some((g) => Math.abs(r - g) < 5);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isGap ? "rgba(255,249,235,0.28)" : "rgba(255,249,235,0.09)";
    ctx.lineWidth = isGap ? 3 : 1.6;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 498, 0, Math.PI * 2);
  ctx.strokeStyle = "#fff9eb"; ctx.lineWidth = 6; ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createStrobeDotsTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, 1024, 128);
  for (let x = 10; x < 1024; x += 20) {
    ctx.fillStyle = "#fff9eb"; ctx.beginPath(); ctx.arc(x, 28, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f5ca45"; ctx.beginPath(); ctx.arc(x + 10, 62, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e5482f"; ctx.beginPath(); ctx.arc(x, 98, 3.8, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPitchPlateTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#171714"; ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = "#f5ca45"; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 496);
  ctx.fillStyle = "#f5ca45"; ctx.font = "900 28px Impact, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("PITCH", 128, 48);
  for (let i = 0; i <= 12; i += 1) {
    const y = 84 + i * 32;
    const isCenter = i === 6;
    ctx.fillStyle = isCenter ? "#e5482f" : i % 3 === 0 ? "#f5ca45" : "#fff9eb";
    const w = isCenter ? 46 : i % 3 === 0 ? 34 : 20;
    ctx.fillRect(102 - w, y - 3, w, isCenter ? 7 : 4);
    ctx.fillRect(154, y - 3, w, isCenter ? 7 : 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawLabelCanvas(ctx, size, { streak = 0, bpm = 112, title = "", coverImg = null }) {
  const cx = size / 2; const cy = size / 2;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2); ctx.clip();

  if (coverImg && coverImg.complete && coverImg.naturalWidth > 0) {
    ctx.drawImage(coverImg, 0, 0, size, size);
    if (title) {
      ctx.fillStyle = "#171714"; ctx.fillRect(0, size - 64, size, 64);
      ctx.fillStyle = "#f5ca45"; ctx.font = "900 24px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(title.slice(0, 14), cx, size - 25);
    }
  } else {
    ctx.fillStyle = "#f5ca45"; ctx.fillRect(0, 0, size, size);
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 12; i += 1) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, cx, 0, Math.PI / 12); ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "rgba(229,72,47,0.26)" : "rgba(48,68,158,0.14)"; ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = "#171714"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, cx - 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#171714"; ctx.font = "900 76px Impact, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("LOCK", cx, cy - 52);
    ctx.fillStyle = "#e5482f"; ctx.font = "900 62px Impact, sans-serif";
    ctx.fillText("IN!", cx, cy + 64);
    ctx.fillStyle = "#171714"; ctx.font = "900 22px sans-serif";
    ctx.fillText(streak > 0 ? `⚡ ${streak}D · ${bpm} BPM` : `${bpm} BPM`, cx, cy + 128);
  }
  ctx.strokeStyle = "#171714"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(cx, cy, cx - 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#fff9eb"; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#171714"; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#171714"; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* ===== High-Detail Boombox Textures (Tab 2) ===== */
function createTunerDialTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 192;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = "#f5ca45";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 1008, 176);

  // Subtle cream glass scale band
  ctx.fillStyle = "#22242c";
  ctx.fillRect(26, 26, 972, 140);

  // FM / AM labels
  ctx.fillStyle = "#f5ca45";
  ctx.font = "900 28px Impact, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("FM", 44, 68);
  ctx.fillStyle = "#fff9eb";
  ctx.fillText("AM", 44, 134);

  // STEREO indicator badge
  ctx.fillStyle = "#e5482f";
  ctx.fillRect(852, 38, 128, 36);
  ctx.fillStyle = "#fff9eb";
  ctx.font = "900 22px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("STEREO", 916, 64);

  // Crisp tick marks & frequency numbers
  const freqs = ["88", "92", "96", "100", "104", "108"];
  const xStart = 128;
  const xEnd = 816;
  for (let i = 0; i <= 40; i += 1) {
    const x = xStart + ((xEnd - xStart) * i) / 40;
    const major = i % 8 === 0;
    ctx.strokeStyle = major ? "#f5ca45" : "rgba(255,249,235,0.45)";
    ctx.lineWidth = major ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(x, major ? 66 : 78);
    ctx.lineTo(x, major ? 114 : 104);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff9eb";
  ctx.font = "900 26px Impact, sans-serif";
  ctx.textAlign = "center";
  freqs.forEach((f, idx) => {
    const x = xStart + ((xEnd - xStart) * idx) / (freqs.length - 1);
    ctx.fillText(f, x, 58);
  });

  // AM lower band line
  ctx.strokeStyle = "#e5482f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(xStart, 132);
  ctx.lineTo(xEnd, 132);
  ctx.stroke();

  ctx.fillStyle = "#f2ead4";
  ctx.font = "900 20px sans-serif";
  ctx.fillText("LOCK IN · M90 FUNK SYSTEM", 916, 136);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWooferMeshTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2; const cy = size / 2;

  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, size, size);

  // Acoustic concentric cone corrugations
  for (let r = 82; r < 244; r += 16) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 32 === 0 ? "rgba(245, 202, 69, 0.24)" : "rgba(255, 249, 235, 0.14)";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Fine radial grille struts (classic 80s boombox protective crosshairs)
  ctx.strokeStyle = "rgba(255, 249, 235, 0.22)";
  ctx.lineWidth = 3;
  for (let a = 0; a < 8; a += 1) {
    const rad = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * 76, cy + Math.sin(rad) * 76);
    ctx.lineTo(cx + Math.cos(rad) * 244, cy + Math.sin(rad) * 244);
    ctx.stroke();
  }

  // Perforated honeycomb dots
  ctx.fillStyle = "rgba(255, 249, 235, 0.12)";
  for (let y = 24; y < size; y += 22) {
    for (let x = 24; x < size; x += 22) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > 82 && dist < 236) {
        ctx.beginPath();
        ctx.arc(x + ((y / 22) % 2) * 11, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCassetteWindowTexture() {
  const c = document.createElement("canvas");
  c.width = 768; c.height = 420;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, 768, 420);

  // Cream cassette shell
  ctx.fillStyle = "#f2ead4";
  ctx.fillRect(28, 28, 712, 364);
  ctx.strokeStyle = "#171714";
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, 712, 364);

  // Red & Yellow classic TDK / Maxell stripe
  ctx.fillStyle = "#e5482f";
  ctx.fillRect(34, 34, 700, 92);
  ctx.fillStyle = "#f5ca45";
  ctx.fillRect(34, 126, 700, 26);

  ctx.fillStyle = "#fff9eb";
  ctx.font = "900 44px Impact, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("LOCK IN · C-90", 62, 96);
  ctx.fillStyle = "#f5ca45";
  ctx.textAlign = "right";
  ctx.fillText("CHROME", 706, 94);

  // Dark tape reel window
  ctx.fillStyle = "#171714";
  ctx.fillRect(118, 178, 532, 146);
  ctx.strokeStyle = "#30449e";
  ctx.lineWidth = 6;
  ctx.strokeRect(118, 178, 532, 146);

  // Center magnetic tape window scale ticks
  ctx.fillStyle = "#f5ca45";
  ctx.font = "900 18px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("100   50   0", 384, 312);
  ctx.fillStyle = "#2b2824";
  ctx.fillRect(298, 206, 172, 74);

  // Bottom trapezoid screw housing
  ctx.fillStyle = "#171714";
  ctx.beginPath();
  ctx.moveTo(188, 392);
  ctx.lineTo(222, 344);
  ctx.lineTo(546, 344);
  ctx.lineTo(580, 392);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f5ca45";
  [260, 508].forEach((sx) => {
    ctx.beginPath(); ctx.arc(sx, 368, 9, 0, Math.PI * 2); ctx.fill();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ===== High-Res 1024x1024 Skill CD Cover & Disc Textures (Tab 4) ===== */
function drawSkillCoverCanvas(ctx, size, data) {
  const accent = data.accent || "#e5482f";
  const secondary = data.secondary || "#f5ca45";
  const name = (data.name || "Lock").toUpperCase();
  const zh = data.zh || "经典锁点";
  const icon = data.icon || "L!";
  const cat = (data.category || "LOCKING").toUpperCase();
  const code = data.code || "01/16";
  const mins = Number(data.totalMinutes) || 0;
  const sessions = Number(data.sessions) || 0;
  const lastDate = data.lastDate || "—";
  const rank = data.rank || "NEW";

  // Crisp paper poster base
  ctx.fillStyle = "#fff9eb";
  ctx.fillRect(0, 0, size, size);

  // Subtle halftone dots in upper artwork field
  ctx.fillStyle = "rgba(23, 23, 20, 0.06)";
  for (let y = 140; y < 740; y += 26) {
    for (let x = 40; x < size - 40; x += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top Header Strip (Ink + Gold)
  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, size, 126);
  ctx.fillStyle = "#f5ca45";
  ctx.fillRect(0, 126, size, 16);

  ctx.fillStyle = "#f5ca45";
  ctx.font = "900 40px Impact, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`LOCK IN · DISC ${code}`, 44, 66);

  ctx.fillStyle = "#fff9eb";
  ctx.font = "900 32px Impact, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(cat, size - 44, 66);

  // Bold Geometric Poster Emblem Centerpiece
  ctx.save();
  ctx.translate(size * 0.5, 412);
  // Graphic sunburst wedges
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 235, 0, Math.PI / 12);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? "rgba(245, 202, 69, 0.24)" : "rgba(48, 68, 158, 0.14)";
    ctx.fill();
  }
  ctx.restore();

  // Outer Emblem Disc
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(size * 0.5, 412, 186, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#171714";
  ctx.stroke();

  // Inner Contrasting Ring
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(size * 0.5, 412, 134, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#171714";
  ctx.stroke();

  // Center Bold Symbol
  ctx.fillStyle = secondary === "#171714" ? "#fff9eb" : "#171714";
  ctx.font = "900 132px Impact, 'Noto Sans SC', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(icon, size * 0.5, 418);

  // Mastery Rank Stamp Seal (Top-Right over artwork)
  ctx.save();
  ctx.translate(size - 138, 250);
  ctx.rotate(0.14);
  ctx.fillStyle = rank === "S" ? "#e5482f" : rank === "A" ? "#30449e" : "#171714";
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#fff9eb";
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#171714";
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#f5ca45";
  ctx.font = "900 22px Impact, sans-serif";
  ctx.fillText("RANK", 0, -28);
  ctx.fillStyle = "#fff9eb";
  ctx.font = rank === "NEW" ? "900 44px Impact, sans-serif" : "900 68px Impact, sans-serif";
  ctx.fillText(rank, 0, 20);
  ctx.restore();

  // Title Band (Element English + Chinese)
  ctx.fillStyle = "#171714";
  ctx.font = name.length > 10 ? "900 72px Impact, sans-serif" : "900 88px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name, size * 0.5, 676);

  ctx.fillStyle = "#30449e";
  ctx.font = "900 38px 'Noto Sans SC', sans-serif";
  ctx.fillText(`— ${zh} —`, size * 0.5, 744);

  // Bottom Practice Telemetry Bar (Total Minutes | Sessions | Last Date)
  ctx.fillStyle = "#171714";
  ctx.fillRect(36, 804, size - 72, 180);
  ctx.strokeStyle = "#f5ca45";
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 804, size - 72, 180);

  const cols = [
    { label: "PRACTICE", value: mins >= 60 ? `${(mins / 60).toFixed(1)}H` : `${mins}M`, col: "#f5ca45" },
    { label: "SESSIONS", value: `${sessions}×`, col: "#fff9eb" },
    { label: "LAST LOG", value: lastDate, col: "#e5482f" },
  ];
  const cellW = (size - 72) / 3;
  cols.forEach((col, i) => {
    const x = 36 + cellW * i + cellW * 0.5;
    if (i > 0) {
      ctx.strokeStyle = "rgba(255, 249, 235, 0.25)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(36 + cellW * i, 826);
      ctx.lineTo(36 + cellW * i, 962);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 249, 235, 0.68)";
    ctx.font = "900 24px Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(col.label, x, 850);
    ctx.fillStyle = col.col;
    ctx.font = "900 62px Impact, sans-serif";
    ctx.fillText(col.value, x, 922);
  });

  // Outer Poster Ink Frame
  ctx.strokeStyle = "#171714";
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, size - 18, size - 18);
}

function drawSkillDiscCanvas(ctx, size, data) {
  const cx = size / 2;
  const cy = size / 2;
  const accent = data.accent || "#e5482f";
  const secondary = data.secondary || "#f5ca45";
  const name = (data.name || "Lock").toUpperCase();
  const icon = data.icon || "L!";
  const mins = Number(data.totalMinutes) || 0;
  const sessions = Number(data.sessions) || 0;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 4, 0, Math.PI * 2);
  ctx.clip();

  // Metallic silver CD base
  const grad = ctx.createRadialGradient(cx, cy, 80, cx, cy, cx);
  grad.addColorStop(0, "#fff9eb");
  grad.addColorStop(0.32, "#e8e3d5");
  grad.addColorStop(0.68, "#d4d9e8");
  grad.addColorStop(1, "#b8bfd4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Rainbow diffraction optical sheen wedges
  ctx.save();
  ctx.translate(cx, cy);
  const sheen = [
    [-0.9, -0.5, "rgba(245, 202, 69, 0.45)"],
    [-0.5, -0.18, "rgba(229, 72, 47, 0.35)"],
    [-0.18, 0.14, "rgba(75, 107, 255, 0.38)"],
    [Math.PI - 0.9, Math.PI - 0.5, "rgba(75, 107, 255, 0.4)"],
    [Math.PI - 0.5, Math.PI - 0.15, "rgba(245, 202, 69, 0.42)"],
    [Math.PI - 0.15, Math.PI + 0.18, "rgba(229, 72, 47, 0.32)"],
  ];
  sheen.forEach(([a0, a1, col]) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, cx, a0, a1);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.restore();

  // Fine concentric CD data grooves
  for (let r = 190; r < cx - 26; r += 10) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 40 === 0 ? "rgba(23, 23, 20, 0.18)" : "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = r % 40 === 0 ? 3 : 1.5;
    ctx.stroke();
  }

  // Printed Color Graphic Arc (Top Half Printed Label Style like real 90s Hip-Hop/Funk CD!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 22, -Math.PI * 0.92, -Math.PI * 0.08);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#171714";
  ctx.stroke();
  ctx.restore();

  // Bold Skill Title Printed on Upper Arc
  ctx.fillStyle = "#fff9eb";
  ctx.font = name.length > 10 ? "900 54px Impact, sans-serif" : "900 66px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name, cx, 232);

  // Practice Time Printed on Lower Metallic Area
  ctx.fillStyle = "#171714";
  ctx.font = "900 52px Impact, sans-serif";
  ctx.fillText(`${mins} MIN · ${sessions}×`, cx, size - 216);
  ctx.fillStyle = "#30449e";
  ctx.font = "900 32px Impact, sans-serif";
  ctx.fillText("COMPACT DISC · LOCK IN ARCHIVE", cx, size - 156);

  // Inner Colored Clamping Ring
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#171714";
  ctx.stroke();

  // Center Polycarbonate Ring & Spindle Hole
  ctx.fillStyle = "#fff9eb";
  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#171714";
  ctx.stroke();

  ctx.fillStyle = "#171714";
  ctx.font = "900 46px Impact, sans-serif";
  ctx.fillText(icon, cx, cy - 118);

  ctx.fillStyle = "#171714";
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Outer Edge Ring
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#171714";
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function createEaselPlaqueTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#171714";
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = "#f5ca45";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 84);
  ctx.fillStyle = "#f5ca45";
  ctx.font = "900 42px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LOCK IN · SKILL DISC", 256, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* =====================================================================
 * SCENE 1: Cel-Shaded SL-1200 Turntable (Tab 1 — User-approved, kept intact!)
 * ===================================================================== */
function createTurntableDeck() {
  const stage = document.getElementById("hero3dStage");
  const canvas = document.getElementById("turntableCanvas");
  const toggleBtn = document.getElementById("vinylToggleBtn");
  const toggleText = document.getElementById("vinylToggleText");
  if (!stage || !canvas) return null;

  const renderer = makeRenderer(canvas, stage);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.8, 0.1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, 0.74));
  const sun = new THREE.DirectionalLight(0xfff9eb, 1.32);
  sun.position.set(-4, 9, 6);
  scene.add(sun);

  // Transparent studio canvas on Tab 1 so editorial vinyl poster typography shows cleanly behind the centered 3D SL-1200!
  const rig = new THREE.Group();
  scene.add(rig);

  const deckPaperMat = toonMat(PALETTE.paper);
  const deckCreamMat = toonMat(PALETTE.cream);
  const inkMat = new THREE.MeshBasicMaterial({ color: PALETTE.ink });
  const redMat = toonMat(PALETTE.red);
  const yellowMat = toonMat(PALETTE.yellow);

  const shadowGeo = new THREE.ShapeGeometry(makeRoundedRectShape(4.95, 3.8, 0.24));
  shadowGeo.rotateX(-Math.PI / 2);
  const hardShadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ color: PALETTE.ink, transparent: true, opacity: 0.45 }));
  hardShadow.position.set(0.38, -0.71, 0.24);
  rig.add(hardShadow);

  const deckW = 4.9; const deckD = 3.75;
  const plinthGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(deckW, deckD, 0.22), {
    depth: 0.24, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3,
  });
  plinthGeo.rotateX(Math.PI / 2);
  const plinth = addInkEdges(new THREE.Mesh(plinthGeo, deckPaperMat), 22);
  plinth.position.set(0.18, -0.14, 0);
  rig.add(plinth);

  const lowerGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(deckW - 0.08, deckD - 0.08, 0.18), { depth: 0.18, bevelEnabled: false });
  lowerGeo.rotateX(Math.PI / 2);
  const lower = new THREE.Mesh(lowerGeo, inkMat);
  lower.position.set(0.18, -0.38, 0);
  rig.add(lower);

  const trimGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(deckW + 0.02, deckD + 0.02, 0.22), { depth: 0.05, bevelEnabled: false });
  trimGeo.rotateX(Math.PI / 2);
  const trim = new THREE.Mesh(trimGeo, yellowMat);
  trim.position.set(0.18, -0.38, 0);
  rig.add(trim);

  [[-1.85, -1.45], [2.2, -1.45], [-1.85, 1.45], [2.2, 1.45]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 18), inkMat);
    foot.position.set(fx, -0.62, fz);
    rig.add(foot);
  });

  const platterX = -0.38;
  const platterGroup = new THREE.Group();
  platterGroup.position.set(platterX, 0.02, 0);
  rig.add(platterGroup);

  platterGroup.add(new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.62, 0.22, 56, 1, true),
    new THREE.MeshBasicMaterial({ map: createStrobeDotsTexture() })
  ));
  const rimLine = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.024, 8, 56), inkMat);
  rimLine.rotation.x = Math.PI / 2; rimLine.position.y = 0.11;
  platterGroup.add(rimLine);

  const glowMat = new THREE.MeshBasicMaterial({ color: ENERGY_HEX[4] });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.055, 12, 64), glowMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.set(platterX, -0.075, 0);
  rig.add(glowRing);

  const vinylGroup = new THREE.Group();
  vinylGroup.position.set(platterX, 0.145, 0);
  rig.add(vinylGroup);

  vinylGroup.add(new THREE.Mesh(
    new THREE.CylinderGeometry(1.44, 1.44, 0.04, 56),
    [inkMat, new THREE.MeshBasicMaterial({ map: createPosterVinylTexture() }), inkMat]
  ));

  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512; labelCanvas.height = 512;
  const labelCtx = labelCanvas.getContext("2d");
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelMesh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshBasicMaterial({ map: labelTex }));
  labelMesh.rotation.x = -Math.PI / 2; labelMesh.position.y = 0.024;
  vinylGroup.add(labelMesh);

  const spindle = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.22, 16), yellowMat), 1.18);
  spindle.position.y = 0.1;
  vinylGroup.add(spindle);

  const tonearmBase = new THREE.Group();
  tonearmBase.position.set(1.52, -0.08, -0.96);
  rig.add(tonearmBase);

  const armPlate = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.05, 32), inkMat), 35);
  armPlate.position.y = 0.025; tonearmBase.add(armPlate);
  const vtaRing = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.43, 0.15, 28), yellowMat), 35);
  vtaRing.position.y = 0.11; tonearmBase.add(vtaRing);
  const restPost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.34, 10), inkMat);
  restPost.position.set(0.06, 0.18, 0.92); tonearmBase.add(restPost);

  const armPivot = new THREE.Group();
  armPivot.position.y = 0.34;
  tonearmBase.add(armPivot);

  const yokeRing = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 10, 24), deckPaperMat), 1.14);
  yokeRing.rotation.y = Math.PI / 2; armPivot.add(yokeRing);
  const cwBody = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.32, 18), inkMat), 35);
  cwBody.rotation.x = Math.PI / 2; cwBody.position.set(0, 0.01, -0.34); armPivot.add(cwBody);
  const cwStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.07, 18), yellowMat);
  cwStripe.rotation.x = Math.PI / 2; cwStripe.position.set(0, 0.01, -0.22); armPivot.add(cwStripe);

  const sCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, -0.46),
    new THREE.Vector3(0, 0.01, 0.45),
    new THREE.Vector3(0.11, 0.01, 1.05),
    new THREE.Vector3(0.02, 0.0, 1.55),
    new THREE.Vector3(-0.22, -0.02, 1.92),
  ]);
  armPivot.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 40, 0.034, 12, false), deckPaperMat));
  armPivot.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 40, 0.05, 12, false), inkOutlineMat));

  const headshellGroup = new THREE.Group();
  headshellGroup.position.set(-0.22, -0.02, 1.92);
  headshellGroup.rotation.y = 0.56;
  armPivot.add(headshellGroup);

  const shell = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.065, 0.36), redMat), 20);
  shell.position.set(0, 0.015, 0.2); headshellGroup.add(shell);
  const cart = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.24), inkMat);
  cart.position.set(0, -0.04, 0.21); headshellGroup.add(cart);
  const stylus = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.065, 6), yellowMat);
  stylus.rotation.x = Math.PI; stylus.position.set(0, -0.095, 0.28); headshellGroup.add(stylus);

  const startBtn = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.36), yellowMat), 20);
  startBtn.position.set(-1.76, -0.06, 1.38); rig.add(startBtn);
  [-1.32, -1.1].forEach((bx, idx) => {
    const b = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.12), idx === 0 ? redMat : deckCreamMat), 20);
    b.position.set(bx, -0.07, 1.48); rig.add(b);
  });
  const strobeTower = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.24, 18), inkMat), 35);
  strobeTower.position.set(-1.82, 0.03, 0.88); rig.add(strobeTower);
  const strobePrism = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: PALETTE.red }));
  strobePrism.position.set(-1.7, 0.08, 0.78); rig.add(strobePrism);

  const pitchPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.72), new THREE.MeshBasicMaterial({ map: createPitchPlateTexture() }));
  pitchPlate.rotation.x = -Math.PI / 2; pitchPlate.position.set(2.12, -0.075, 0.62); rig.add(pitchPlate);

  const faderKnob = new THREE.Group();
  faderKnob.position.set(2.12, -0.01, 0.62); rig.add(faderKnob);
  faderKnob.add(addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.24), deckPaperMat), 20));
  const fLine = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.025, 0.045), redMat);
  fLine.position.y = 0.068; faderKnob.add(fLine);

  const targetLamp = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 12), inkMat), 35);
  targetLamp.position.set(1.22, 0.02, 1.36); rig.add(targetLamp);
  const targetBulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), yellowMat);
  targetBulb.position.set(1.19, 0.12, 1.33); rig.add(targetBulb);

  const burstMat = new THREE.MeshBasicMaterial({ color: PALETTE.yellow, transparent: true, opacity: 0 });
  const burstRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.06, 10, 56), burstMat);
  burstRing.rotation.x = Math.PI / 2; burstRing.position.set(platterX, 0.16, 0); rig.add(burstRing);

  let isSpinning = true;
  let streakVal = 0; let bpmVal = 112; let songTitleVal = "";
  let loadedCoverImg = null; let currentCoverUrl = "";
  let spinSpeed = 1.25; let scratchVel = 0; let beatPulse = 0;
  let burstProgress = 1; let btnPressAmt = 0;
  let targetTiltX = 0.04; let targetTiltY = 0;
  let dragging = false; let dragDist = 0; let lastX = 0; let lastY = 0;

  function redrawLabel() {
    drawLabelCanvas(labelCtx, 512, { streak: streakVal, bpm: bpmVal, title: songTitleVal, coverImg: loadedCoverImg });
    labelTex.needsUpdate = true;
  }
  redrawLabel();

  function updateToggleUi() {
    if (!toggleBtn || !toggleText) return;
    toggleBtn.classList.toggle("paused", !isSpinning);
    toggleText.textContent = isSpinning ? "▶" : "❚❚";
  }
  updateToggleUi();

  function toggleSpin() {
    isSpinning = !isSpinning; btnPressAmt = 1; updateToggleUi();
    if (isSpinning) beatPulse = 0.55;
    window.LockInStageBG?.pulseHero?.(isSpinning ? "#f5ca45" : "#e5482f");
    window.LockInLab?.playScratchClick?.(isSpinning);
    if (navigator.vibrate) navigator.vibrate(14);
  }
  toggleBtn?.addEventListener("click", toggleSpin);

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragDist += Math.hypot(dx, dy);
    scratchVel = Math.max(-0.45, Math.min(0.45, scratchVel + dx * 0.022));
    // Gentle clamped studio tilt returning cleanly to square 0° alignment!
    targetTiltY = Math.max(-0.14, Math.min(0.14, targetTiltY + dx * 0.002));
    targetTiltX = Math.max(0.0, Math.min(0.12, targetTiltX + dy * 0.0015));
    if (Math.abs(dx) > 6) window.LockInLab?.playScratchGrain?.(dx);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragDist < 8) toggleSpin();
    targetTiltX = 0.04; targetTiltY = 0;
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // Symmetrical centered editorial framing cleanly between top masthead and bottom sleeve typography!
    const distScale = Math.max(1, 1.72 / aspect);
    camera.position.set(0.18, 5.45 * distScale, 6.75 * distScale);
    camera.lookAt(0.18, -0.32, 0.14);
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  return {
    resize,
    render(dt, t) {
      const targetSpeed = isSpinning ? (bpmVal / 112) * 1.25 : 0;
      spinSpeed += (targetSpeed - spinSpeed) * Math.min(1, dt * 4.5);
      scratchVel *= Math.pow(0.035, dt);
      vinylGroup.rotation.y -= spinSpeed * dt + scratchVel;
      platterGroup.rotation.y -= spinSpeed * dt * 0.98 + scratchVel * 0.65;
      window.LockInStageBG?.setTurntableSpin?.(spinSpeed + scratchVel * 14);

      const normBpm = (bpmVal - 75) / 75;
      faderKnob.position.z = 1.18 - normBpm * 1.12;
      btnPressAmt *= Math.pow(0.002, dt);
      startBtn.position.y = -0.06 - btnPressAmt * 0.036;

      const targetArmY = isSpinning ? -0.38 : 0.14;
      const targetArmX = isSpinning ? 0.06 : -0.09;
      armPivot.rotation.y += (targetArmY - armPivot.rotation.y) * Math.min(1, dt * 6);
      armPivot.rotation.x += (targetArmX - armPivot.rotation.x) * Math.min(1, dt * 6);

      rig.rotation.x += (targetTiltX - rig.rotation.x) * Math.min(1, dt * 6);
      rig.rotation.y += (targetTiltY - rig.rotation.y) * Math.min(1, dt * 6);

      beatPulse *= Math.pow(0.004, dt);
      glowRing.scale.set(1 + beatPulse * 0.04, 1 + beatPulse * 0.04, 1);

      if (burstProgress < 1) {
        burstProgress = Math.min(1, burstProgress + dt * 1.55);
        const ease = 1 - Math.pow(1 - burstProgress, 3);
        const s = 1 + ease * 1.1;
        burstRing.scale.set(s, s, 1); burstRing.position.y = 0.16 + ease * 0.45;
        burstMat.opacity = (1 - burstProgress) * 0.95;
      } else { burstMat.opacity = 0; }
      renderer.render(scene, camera);
    },
    setThemeEnergy(lvl) { glowMat.color.setHex(ENERGY_HEX[lvl] || ENERGY_HEX[4]); },
    setStreak(n) { streakVal = Number(n) || 0; redrawLabel(); },
    setBpm(b) { bpmVal = Math.max(75, Math.min(150, Number(b) || 112)); redrawLabel(); },
    setSongCover(url, title = "") {
      songTitleVal = title || "";
      const clean = String(url || "").trim();
      if (!clean || clean.includes("default-album-cover.webp")) { currentCoverUrl = ""; loadedCoverImg = null; redrawLabel(); return; }
      if (clean === currentCoverUrl && loadedCoverImg) { redrawLabel(); return; }
      currentCoverUrl = clean;
      const img = new Image(); img.crossOrigin = "anonymous";
      img.onload = () => { if (currentCoverUrl === clean) { loadedCoverImg = img; redrawLabel(); } };
      img.onerror = () => { if (currentCoverUrl === clean) { loadedCoverImg = null; redrawLabel(); } };
      img.src = clean;
    },
    pulseBeat(isLock) { beatPulse = isLock ? 1.0 : 0.45; },
    triggerLockBurst() {
      isSpinning = true; btnPressAmt = 1; updateToggleUi();
      burstProgress = 0; scratchVel = 0.28; beatPulse = 1.25;
    },
  };
}

/* =====================================================================
 * SCENE 2: High-Detail 80s Ghettoblaster Boombox (Tab 2)
 * Zero clipping / zero z-fighting, fixed crisp studio framing,
 * FM tuner dial w/ moving needle, 4 knobs, 6 piano keys, twin tweeters,
 * perforated woofer grilles, spinning 3D cassette tape sprockets!
 * ===================================================================== */
function createAudioStage3D() {
  const stage = document.getElementById("audio3dStage");
  const canvas = document.getElementById("audio3dCanvas");
  if (!stage || !canvas) return null;

  const renderer = makeRenderer(canvas, stage);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1.8, 0.1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const sun = new THREE.DirectionalLight(0xfff9eb, 1.32);
  sun.position.set(-3, 7, 8);
  scene.add(sun);

  // Transparent studio canvas so interactive audio-reactive kinetic backdrop shines seamlessly behind the Boombox!
  const boombox = new THREE.Group();
  scene.add(boombox);

  const paperMat = toonMat(PALETTE.paper);
  const creamMat = toonMat(PALETTE.cream);
  const yellowMat = toonMat(PALETTE.yellow);
  const redMat = toonMat(PALETTE.red);
  const steelMat = toonMat(PALETTE.steel);
  const inkMat = new THREE.MeshBasicMaterial({ color: PALETTE.ink });

  // Grounded Hard Print Shadow on studio desk
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.45, 1.55),
    new THREE.MeshBasicMaterial({ color: PALETTE.ink, transparent: true, opacity: 0.42 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.12, -1.15, 0.18);
  boombox.add(shadow);

  // 1. Main Precision Chassis (outer half-width = 2.38, half-height = 1.03, half-depth = 0.55)
  const bodyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(4.68, 1.98, 0.16), {
    depth: 1.02, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3,
  });
  bodyGeo.center();
  boombox.add(addInkEdges(new THREE.Mesh(bodyGeo, paperMat), 24));

  // 2. Red Side Acoustic Cheek Bumpers — strictly OUTSIDE chassis (inner X = 2.39 > 2.38 -> ZERO clipping!)
  [-2.465, 2.465].forEach((sx) => {
    const cap = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.82, 0.96), redMat), 20);
    cap.position.set(sx, 0, 0);
    boombox.add(cap);
  });

  // 4 Solid Rubber Feet resting flush on studio desk (-1.16 to -1.03)
  [[-2.05, -0.34], [2.05, -0.34], [-2.05, 0.34], [2.05, 0.34]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.13, 16), inkMat);
    foot.position.set(fx, -1.095, fz);
    boombox.add(foot);
  });

  // 3. Top Control Deck Plate — cleanly ABOVE chassis (bottom = 1.04 > 1.03 -> ZERO clipping!)
  const topPlate = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.14, 0.92), yellowMat), 20);
  topPlate.position.set(0, 1.11, 0);
  boombox.add(topPlate);

  // 6 Tactile Piano Transport Keys on Top-Center
  const keyColors = [redMat, yellowMat, paperMat, paperMat, paperMat, creamMat];
  for (let i = 0; i < 6; i += 1) {
    const key = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.28), keyColors[i]), 20);
    key.position.set(-0.6 + i * 0.24, 1.23, 0.22);
    boombox.add(key);
  }

  // 4 Machined Rotary Control Knobs (Left pair & Right pair on top deck)
  [-1.92, -1.52, 1.52, 1.92].forEach((kx) => {
    const knob = addInkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 18), inkMat), 32);
    knob.position.set(kx, 1.25, 0.16);
    boombox.add(knob);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18), paperMat);
    cap.position.set(kx, 1.325, 0.16);
    boombox.add(cap);
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 0.08), redMat);
    tick.position.set(kx, 1.33, 0.21);
    boombox.add(tick);
  });

  // Heavy Chrome/Ink Tubular Carry Handle with Sculpted Brackets
  [-1.16, 1.16].forEach((hx) => {
    const mount = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.22), inkMat), 20);
    mount.position.set(hx, 1.24, -0.14);
    boombox.add(mount);
    const post = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.13), steelMat), 20);
    post.position.set(hx, 1.44, -0.14);
    boombox.add(post);
  });
  const handleBar = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.13, 0.16), inkMat), 20);
  handleBar.position.set(0, 1.61, -0.14);
  boombox.add(handleBar);
  const handleGrip = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.145, 0.175), yellowMat);
  handleGrip.position.set(0, 1.61, -0.14);
  boombox.add(handleGrip);

  // 4. Front Faceplate Upper FM/AM Radio Tuner Dial (z = 0.56 -> strictly in front of 0.55!)
  const tunerFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.44, 0.04), inkMat), 20);
  tunerFrame.position.set(0, 0.68, 0.56);
  boombox.add(tunerFrame);

  const tunerDial = new THREE.Mesh(
    new THREE.PlaneGeometry(2.58, 0.36),
    new THREE.MeshBasicMaterial({ map: createTunerDialTexture() })
  );
  tunerDial.position.set(0, 0.68, 0.585);
  boombox.add(tunerDial);

  // Moving Red Radio Tuning Needle (tracks current BPM!)
  const tunerNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.02), redMat);
  tunerNeedle.position.set(0, 0.68, 0.598);
  boombox.add(tunerNeedle);

  // 5. Twin Upper Tweeters (x = ±1.84, y = 0.68)
  [-1.84, 1.84].forEach((tx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.036, 10, 28), yellowMat);
    ring.position.set(tx, 0.68, 0.57);
    boombox.add(ring);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.018, 8, 28), inkMat);
    rim.position.set(tx, 0.68, 0.57);
    boombox.add(rim);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), inkMat);
    disc.position.set(tx, 0.68, 0.565);
    boombox.add(disc);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), redMat);
    dome.scale.z = 0.55;
    dome.position.set(tx, 0.68, 0.575);
    boombox.add(dome);
  });

  // 6. Twin Multi-Ring Woofers (x = ±1.56, y = -0.22) with Perforated Mesh & 4 Corner Hex Bolts
  const wooferTex = createWooferMeshTexture();
  const wooferCones = [];
  const wooferRings = [];
  [-1.56, 1.56].forEach((wx) => {
    // Recessed dark bezel ring
    const outerInk = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.032, 8, 42), inkMat);
    outerInk.position.set(wx, -0.22, 0.575);
    boombox.add(outerInk);

    // Anodized gold acoustic trim ring
    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.056, 12, 42), yellowMat);
    goldRing.position.set(wx, -0.22, 0.58);
    boombox.add(goldRing);
    wooferRings.push(goldRing);

    // 4 Corner Speaker Mounting Hex Screws
    [[0.52, 0.52], [-0.52, 0.52], [0.52, -0.52], [-0.52, -0.52]].forEach(([bx, by]) => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), inkMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(wx + bx, -0.22 + by, 0.57);
      boombox.add(bolt);
    });

    // Pumping Woofer Cone Group
    const cone = new THREE.Group();
    cone.position.set(wx, -0.22, 0.568);
    boombox.add(cone);

    const meshDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ map: wooferTex }));
    cone.add(meshDisc);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 32), creamMat);
    innerRing.position.z = 0.02;
    cone.add(innerRing);

    const dustCap = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), redMat), 1.09);
    dustCap.scale.z = 0.48;
    dustCap.position.z = 0.035;
    cone.add(dustCap);

    wooferCones.push(cone);
  });

  // 7. Center Recessed LED VU Meter Window (strictly between woofers, y = 0.24)
  const vuFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.34, 0.05), inkMat), 20);
  vuFrame.position.set(0, 0.24, 0.565);
  boombox.add(vuFrame);

  const eqBars = [];
  const eqLevels = new Float32Array(8);
  const eqColors = [PALETTE.red, PALETTE.yellow, PALETTE.paper, PALETTE.blueBright];
  for (let i = 0; i < 8; i += 1) {
    const x = -0.56 + i * 0.16;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.0, 0.03), new THREE.MeshBasicMaterial({ color: eqColors[i % 4] }));
    bar.position.set(x, 0.12, 0.6);
    boombox.add(bar);
    eqBars.push(bar);
  }

  // 8. Center Cassette Deck + Real 3D Rotating Sprocket Tape Reels (y = -0.44)
  const deckFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.88, 0.06), inkMat), 20);
  deckFrame.position.set(0, -0.44, 0.568);
  boombox.add(deckFrame);

  const deckSticker = new THREE.Mesh(
    new THREE.PlaneGeometry(1.34, 0.78),
    new THREE.MeshBasicMaterial({ map: createCassetteWindowTexture() })
  );
  deckSticker.position.set(0, -0.44, 0.602);
  boombox.add(deckSticker);

  const tapeReels = [];
  [-0.31, 0.31].forEach((rx) => {
    const reel = new THREE.Group();
    reel.position.set(rx, -0.49, 0.612);
    const hub = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 8, 18), paperMat);
    reel.add(hub);
    for (let t = 0; t < 3; t += 1) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.026, 0.015), yellowMat);
      spoke.rotation.z = (t * Math.PI) / 3;
      reel.add(spoke);
    }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), inkMat);
    hole.position.z = 0.01;
    reel.add(hole);
    boombox.add(reel);
    tapeReels.push(reel);
  });

  // 9. Telescopic Chrome Antenna cleanly framed on rear-right
  const antPivot = new THREE.Group();
  antPivot.position.set(1.94, 1.18, -0.28);
  antPivot.rotation.z = -0.34;
  boombox.add(antPivot);
  const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.14, 10), inkMat);
  antBase.position.y = 0.07;
  antPivot.add(antBase);
  const antRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.72, 10), steelMat);
  antRod.position.y = 0.48;
  antPivot.add(antRod);
  const antTip = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), redMat), 1.22);
  antTip.position.y = 0.85;
  antPivot.add(antTip);

  let bassKick = 0;
  let playActivity = 0;
  let currentBpm = 112;
  const BASE_ROT_Y = 0;
  const BASE_ROT_X = 0.03;
  let targetRotY = BASE_ROT_Y;
  let targetRotX = BASE_ROT_X;
  let dragging = false; let dragDist = 0; let lastX = 0; let lastY = 0;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragDist += Math.hypot(dx, dy);
    // Clamped studio inspection angle so boombox stays crisp & never clips desk!
    targetRotY = Math.max(-0.22, Math.min(0.14, targetRotY + dx * 0.003));
    targetRotX = Math.max(-0.02, Math.min(0.12, targetRotX + dy * 0.002));
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragDist < 8) document.getElementById("beatPlayBtn")?.click();
    targetRotY = BASE_ROT_Y; targetRotX = BASE_ROT_X;
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const distScale = Math.max(1, 1.76 / aspect);
    camera.position.set(0, 0.72 * distScale, 8.2 * distScale);
    camera.lookAt(0, 0.06, 0);
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  return {
    resize,
    setBpm(b) {
      currentBpm = Math.max(75, Math.min(150, Number(b) || 112));
    },
    feedHits(hits, isLock) {
      playActivity = 1.0;
      window.LockInStageBG?.pulseAudio?.(hits, isLock);
      for (let i = 0; i < 8; i += 1) {
        let e = 0;
        if (hits.K && (i === 0 || i === 1 || i === 6 || i === 7)) e += 1.0;
        if (hits.S && i >= 2 && i <= 5) e += 0.95;
        if ((hits.H || hits.O) && i % 2 === 1) e += hits.O ? 0.8 : 0.55;
        if (hits.C) e += 0.65;
        if (e > 0) eqLevels[i] = Math.min(1.0, Math.max(eqLevels[i], e * (0.85 + Math.random() * 0.18)));
      }
      if (hits.K || hits.S) bassKick = Math.max(bassKick, isLock ? 1.05 : 0.68);
    },
    render(dt, t) {
      bassKick *= Math.pow(0.002, dt);
      playActivity *= Math.pow(0.25, dt);

      const swayY = dragging ? targetRotY : targetRotY;
      const swayX = dragging ? targetRotX : targetRotX;
      boombox.rotation.y += (swayY - boombox.rotation.y) * Math.min(1, dt * 7);
      boombox.rotation.x += (swayX - boombox.rotation.x) * Math.min(1, dt * 7);
      boombox.position.y = bassKick * 0.045;
      const s = 1 + bassKick * 0.018;
      boombox.scale.set(s, 1 + bassKick * 0.024, s);

      // FM Tuner needle tracks BPM smoothly
      const normBpm = (currentBpm - 75) / 75;
      const targetNeedleX = -0.92 + normBpm * 1.7;
      tunerNeedle.position.x += (targetNeedleX - tunerNeedle.position.x) * Math.min(1, dt * 8);

      // Pump woofers cleanly along Z
      wooferCones.forEach((c) => {
        c.position.z = 0.568 + bassKick * 0.095;
        const cs = 1 + bassKick * 0.055;
        c.scale.set(cs, cs, 1);
      });
      wooferRings.forEach((r) => { r.scale.set(1 + bassKick * 0.03, 1 + bassKick * 0.03, 1); });

      // Spin cassette tape sprocket hubs
      const reelSpeed = 0.65 + playActivity * 3.8;
      tapeReels.forEach((reel) => { reel.rotation.z -= reelSpeed * dt; });

      // Crisp EQ bars strictly inside recessed dark VU frame (y ∈ [0.11, 0.37])
      for (let i = 0; i < 8; i += 1) {
        eqLevels[i] *= Math.pow(0.015, dt);
        const h = Math.max(0.05, Math.min(0.24, eqLevels[i] * 0.23 + 0.045 + Math.sin(t * 2.5 + i * 0.7) * 0.018));
        eqBars[i].scale.y = h;
        eqBars[i].position.y = 0.11 + h * 0.5;
      }

      renderer.render(scene, camera);
    },
  };
}

/* =====================================================================
 * SCENE 3: Refined 3D Skill Jewel-Case CD & Spinning Disc Showcase (Tab 4)
 * Clicking any Locking element row below dynamically updates the CD
 * sleeve cover & spinning disc with real practice time, sessions & rank!
 * ===================================================================== */
function createSkillCDShowcase3D() {
  const stage = document.getElementById("insights3dStage");
  const canvas = document.getElementById("insights3dCanvas");
  if (!stage || !canvas) return null;

  const renderer = makeRenderer(canvas, stage);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1.8, 0.1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, 0.84));
  const sun = new THREE.DirectionalLight(0xfff9eb, 1.25);
  sun.position.set(-4, 7, 8);
  scene.add(sun);

  // Transparent studio canvas so dynamic skill-colored optical sunburst & Syne ticker shine behind the 3D CD Stand!
  const standRoot = new THREE.Group();
  scene.add(standRoot);

  const paperMat = toonMat(PALETTE.paper);
  const creamMat = toonMat(PALETTE.cream);
  const yellowMat = toonMat(PALETTE.yellow);
  const redMat = toonMat(PALETTE.red);
  const steelMat = toonMat(PALETTE.steel);
  const inkMat = new THREE.MeshBasicMaterial({ color: PALETTE.ink });

  // Grounded hard shadow on studio desk
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.3, 1.5),
    new THREE.MeshBasicMaterial({ color: PALETTE.ink, transparent: true, opacity: 0.42 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.18, -1.07, 0.12);
  standRoot.add(shadow);

  // 1. Heavyweight Studio Display Plinth / Cradle (sits flush on desk y = -1.08)
  const plinth = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.24, 1.18), inkMat), 20);
  plinth.position.set(0.08, -0.96, 0);
  standRoot.add(plinth);

  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.05, 1.22), yellowMat);
  plinthTrim.position.set(0.08, -0.84, 0);
  standRoot.add(plinthTrim);

  // Front Brass/Ink Plaque
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 0.34),
    new THREE.MeshBasicMaterial({ map: createEaselPlaqueTexture() })
  );
  plaque.position.set(-0.48, -0.95, 0.602);
  standRoot.add(plaque);

  // Sculpted Rear Easel Support Lip
  const rearSupport = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.42, 0.12), creamMat), 20);
  rearSupport.position.set(-0.56, -0.65, -0.22);
  rearSupport.rotation.x = -0.14;
  standRoot.add(rearSupport);

  // 2. Dynamic CD Case + Spinning Disc Assembly (tilted back -7° on the easel!)
  const cdRig = new THREE.Group();
  cdRig.position.set(-0.54, 0.14, 0.04);
  cdRig.rotation.x = -0.11;
  standRoot.add(cdRig);

  // Jewel Case Main Body (2.18 W x 1.94 H x 0.18 D)
  const caseFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.18, 1.94, 0.18), paperMat), 20);
  cdRig.add(caseFrame);

  // Left Textured Black/Gold Jewel Case Spine (8 fine grip ribs!)
  const spineBar = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.94, 0.19), inkMat), 20);
  spineBar.position.set(-0.985, 0, 0);
  cdRig.add(spineBar);

  for (let r = 0; r < 8; r += 1) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.025), yellowMat);
    rib.position.set(-0.985, -0.74 + r * 0.21, 0.102);
    cdRig.add(rib);
  }

  // Top & Bottom Translucent-Style Silver Acrylic Trim Rails
  [0.985, -0.985].forEach((ry) => {
    const rail = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.042, 0.21), steelMat), 20);
    rail.position.set(0, ry, 0);
    cdRig.add(rail);
  });

  // High-Res 1024x1024 Dynamic Printed Booklet Cover Canvas
  const coverCanvas = document.createElement("canvas");
  coverCanvas.width = 1024;
  coverCanvas.height = 1024;
  const coverCtx = coverCanvas.getContext("2d");
  const coverTex = new THREE.CanvasTexture(coverCanvas);
  coverTex.colorSpace = THREE.SRGBColorSpace;
  coverTex.anisotropy = 8;

  const coverPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.88),
    new THREE.MeshBasicMaterial({ map: coverTex })
  );
  coverPlane.position.set(0.11, 0, 0.098);
  cdRig.add(coverPlane);

  // Subtle Diagonal Acrylic Gloss Highlight on Jewel Case Lid
  const glossMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 });
  const glossStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 2.3), glossMat);
  glossStrip.rotation.z = -0.36;
  glossStrip.position.set(-0.18, 0.04, 0.106);
  cdRig.add(glossStrip);

  // 3. Half-Ejected Gleaming 3D Skill CD Disc (slides cleanly out to the right!)
  const discGroup = new THREE.Group();
  discGroup.position.set(1.24, 0, -0.02);
  cdRig.add(discGroup);

  const discCanvas = document.createElement("canvas");
  discCanvas.width = 1024;
  discCanvas.height = 1024;
  const discCtx = discCanvas.getContext("2d");
  const discTex = new THREE.CanvasTexture(discCanvas);
  discTex.colorSpace = THREE.SRGBColorSpace;
  discTex.anisotropy = 8;

  const discFaceMat = new THREE.MeshBasicMaterial({ map: discTex });
  const discMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.89, 0.036, 64),
    [inkMat, discFaceMat, discFaceMat]
  );
  discMesh.rotation.x = Math.PI / 2;
  discGroup.add(discMesh);

  // Crisp metallic outer edge bevel & center spindle ring
  const discRim = new THREE.Mesh(new THREE.TorusGeometry(0.895, 0.018, 8, 64), inkMat);
  discGroup.add(discRim);
  const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 8, 32), steelMat);
  clampRing.position.z = 0.02;
  discGroup.add(clampRing);

  // Default initial CD state
  let currentSkillData = {
    name: "Lock",
    zh: "经典锁点",
    icon: "L!",
    category: "FOUNDATION",
    code: "01/16",
    accent: "#e5482f",
    secondary: "#f5ca45",
    totalMinutes: 0,
    sessions: 0,
    lastDate: "—",
    rank: "NEW",
  };

  let discSlideX = 1.24;
  let discTargetX = 1.24;
  let discSpinBoost = 0;
  let casePopY = 0;

  function redrawSkillCD(data, animate = false) {
    currentSkillData = { ...currentSkillData, ...data };
    drawSkillCoverCanvas(coverCtx, 1024, currentSkillData);
    coverTex.needsUpdate = true;
    drawSkillDiscCanvas(discCtx, 1024, currentSkillData);
    discTex.needsUpdate = true;

    if (animate) {
      // Tactile CD eject-pop & spin kick on skill selection!
      discSlideX = 0.42;
      discTargetX = 1.26;
      discSpinBoost = 4.2;
      casePopY = 0.12;
    }
  }
  redrawSkillCD(currentSkillData, false);

  const BASE_ROT_Y = 0;
  const BASE_ROT_X = 0.02;
  let targetRotY = BASE_ROT_Y;
  let targetRotX = BASE_ROT_X;
  let dragging = false; let dragDist = 0; let lastX = 0; let lastY = 0;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, label")) return;
    dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; const dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragDist += Math.hypot(dx, dy);
    // Clamped studio showcase angle — clean & zero clipping!
    targetRotY = Math.max(-0.34, Math.min(0.14, targetRotY + dx * 0.004));
    targetRotX = Math.max(-0.02, Math.min(0.12, targetRotX + dy * 0.0025));
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragDist < 8) {
      // Tap CD to replay eject spin!
      discSlideX = 0.56;
      discSpinBoost = 4.8;
      casePopY = 0.1;
      window.LockInLab?.playScratchClick?.(true);
      if (navigator.vibrate) navigator.vibrate(10);
    }
    targetRotY = BASE_ROT_Y;
    targetRotX = BASE_ROT_X;
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(160, Math.round(rect.height));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const distScale = Math.max(1, 1.74 / aspect);
    camera.position.set(0.06, 0.78 * distScale, 7.05 * distScale);
    camera.lookAt(0.06, -0.02, 0);
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  return {
    resize,
    setSelectedSkillCD: redrawSkillCD,
    replayPop() {
      discSlideX = 0.55;
      discSpinBoost = 3.5;
      casePopY = 0.08;
    },
    render(dt, t) {
      const swayY = dragging ? targetRotY : targetRotY;
      const swayX = dragging ? targetRotX : targetRotX;
      standRoot.rotation.y += (swayY - standRoot.rotation.y) * Math.min(1, dt * 7);
      standRoot.rotation.x += (swayX - standRoot.rotation.x) * Math.min(1, dt * 7);

      discSlideX += (discTargetX - discSlideX) * Math.min(1, dt * 8.5);
      discGroup.position.x = discSlideX;

      casePopY *= Math.pow(0.004, dt);
      cdRig.position.y = 0.14 + casePopY;

      discSpinBoost *= Math.pow(0.06, dt);
      discMesh.rotation.y -= (0.75 + discSpinBoost) * dt;

      renderer.render(scene, camera);
    },
  };
}

/* =====================================================================
 * Unified 3D Coordinator
 * ===================================================================== */
function boot3D() {
  const deck = createTurntableDeck();
  const audioStage = createAudioStage3D();
  const skillCD = createSkillCDShowcase3D();

  let activeTab = "calendar";
  let lastTime = performance.now();
  let rafId = null;

  function loop(now) {
    rafId = null;
    if (document.hidden) return;
    rafId = window.requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now * 0.001;

    if (activeTab === "calendar" && deck) deck.render(dt, t);
    else if (activeTab === "studio" && audioStage) {
      const isCombo = document.getElementById("studio")?.classList.contains("combo-mode");
      if (!isCombo) audioStage.render(dt, t);
    } else if (activeTab === "history" && skillCD) skillCD.render(dt, t);
  }

  function ensureRunning() {
    if (!rafId && !document.hidden) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(loop);
    }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ensureRunning(); });

  // Warm-up single frame for all 3 stages so spring tab sliding never reveals a blank WebGL canvas
  window.requestAnimationFrame(() => {
    const t0 = performance.now() * 0.001;
    deck?.resize(); deck?.render(0.016, t0);
    audioStage?.resize(); audioStage?.render(0.016, t0);
    skillCD?.resize(); skillCD?.render(0.016, t0);
  });
  ensureRunning();

  window.LockIn3D = {
    setActiveTab(tab) {
      activeTab = tab;
      window.LockInStageBG?.setActiveTab?.(tab);
      const tNow = performance.now() * 0.001;
      if (tab === "calendar") { deck?.resize(); deck?.render(0.016, tNow); }
      if (tab === "studio") { audioStage?.resize(); audioStage?.render(0.016, tNow); }
      if (tab === "history") { skillCD?.resize(); skillCD?.replayPop(); skillCD?.render(0.016, tNow); }
      ensureRunning();
    },
    setThemeEnergy: (l) => deck?.setThemeEnergy(l),
    setStreak: (n) => deck?.setStreak(n),
    setBpm: (b) => { deck?.setBpm(b); audioStage?.setBpm(b); },
    setSongCover: (u, title) => deck?.setSongCover(u, title),
    pulseBeat: (isLock) => deck?.pulseBeat(isLock),
    triggerLockBurst: () => deck?.triggerLockBurst(),
    feedAudioHits: (hits, isLock) => audioStage?.feedHits(hits, isLock),
    setSelectedSkillCD: (data, animate) => {
      skillCD?.setSelectedSkillCD(data, animate);
      window.LockInStageBG?.setSkillCDTheme?.(data, animate);
    },
  };

  window.LockInApp?.sync3D?.();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot3D);
} else {
  boot3D();
}
